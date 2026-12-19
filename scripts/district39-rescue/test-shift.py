"""Isolated gameplay checks with Chromium. Input and fast game time are simulated."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,mimetypes
ROOT=Path(__file__).resolve().parents[2]/"public/games/district39-rescue"
BASE="https://district39.test/games/district39-rescue/"
def intercept(req):
    name=req.request.url.split("?")[0].split("/")[-1]
    path=ROOT/name
    if path.is_file():
        return req.fulfill(path=str(path),content_type="text/javascript" if name.endswith(".mjs") else mimetypes.guess_type(name)[0])
    return req.abort()
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox","--disable-dev-shm-usage"])
    errors=[]
    for width,height in [(1440,900),(1024,768),(768,1024),(844,390),(390,844),(320,650)]:
        pg=br.new_page(viewport={"width":width,"height":height},has_touch=True)
        pg.on("pageerror",lambda err: errors.append(str(err)))
        pg.route("**/*",intercept)
        pg.add_init_script("""window.pad=Array.from({length:18},()=>({pressed:false})); navigator.getGamepads=()=>[{buttons:pad,axes:[0,0]}];
          window.seq=[];window.cue='';window.speed=1;
          const raf=window.requestAnimationFrame.bind(window);
          let clock=0;
          window.requestAnimationFrame=cb=>raf(()=>{clock+=window.speed;cb(clock);let key=document.querySelector('.pad.flash')?.dataset.pad;
            if(key && key!==window.cue && document.querySelector('h1')?.textContent==='Watch and listen')window.seq.push(key);
            window.cue=key;});
        """)
        pg.goto(BASE+"index.html")
        pg.set_default_timeout(16000)
        def expect(t):pg.get_by_role('heading',name=t,exact=True).wait_for()
        def btn(k):return pg.locator('[data-id="'+k+'"]')
        def click(k):btn(k).tap()
        def fit():
            assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
        def shot(tag):
            if os.environ.get("SHOTS"):pg.screenshot(path=f"/tmp/shift-{width}-{tag}.png",full_page=True)
        expect("Rescue Shift");fit();shot("home")
        pg.evaluate('window.speed=100')
        click('lab');click('study');expect('Anatomy review');fit();shot("review");click("lab")
        click('route-oral');expect("Catch the rhythm");click("air-start");expect("Your turn")
        pattern=pg.evaluate("window.seq")
        assert len(pattern)==4,pattern
        for key in pattern:
            pg.keyboard.press(key)
        expect("Name the landmark");fit();shot("quiz")
        for item in ['epiglottis','arytenoids','false-cords','true-cords']:
            if btn('air-'+item).count():click('air-'+item)
        expect("Placement check");click("air-accept");click("air-fastener");click("air-lock");click("air-recheck")
        expect("Airway secured");click("route-ng");expect("Catch the rhythm");click('back-lab');click('home')
        click("call-tower");click("act-respond")
        for action in ['tower-contact','tower-team','tower-reach','tower-return','clear']:click("act-"+action)
        pg.get_by_text("Next call",exact=True).wait_for();click("home")
        click("call-house");click("act-respond");btn("search").wait_for();fit();shot("house")
        pg.locator("#pause").tap();click("relief");click("home")
        if width in (1440,390):
            click("call-arch");click("act-respond");click("act-request-arch")
            for action in ['lz:0','lz:1','lz:2','care:0']:click("act-"+action)
            click("case-air");pg.evaluate("window.seq=[]");click("air-start");expect("Your turn")
            pattern=pg.evaluate("window.seq");assert len(pattern) in (4,5)
            for key in pattern:
                idx="ABXY".index(key)
                pg.evaluate("i=>window.pad[i].pressed=true",idx);pg.wait_for_timeout(110)
                pg.evaluate("i=>window.pad[i].pressed=false",idx);pg.wait_for_timeout(110)
            expect("Name the landmark")
            for item in ['epiglottis','arytenoids','false-cords','true-cords']:
                if btn('air-'+item).count():click('air-'+item)
            expect("Placement check");click("air-accept");click("air-fastener");click("air-lock");click("air-recheck");click('finish-care')
            click('act-care:2')
            btn('act-handoff').wait_for(timeout=12000);shot('arch');click('act-handoff')
            pg.get_by_text("Next call",exact=True).wait_for();click('home')
            click('lab');click('route-nasal');pg.evaluate('window.seq=[]')
            click("air-start");expect("Your turn")
            for key in pg.evaluate("window.seq"):click("air-"+("B" if key=="A" else "A"))
            for item in ['epiglottis','arytenoids','false-cords','true-cords']:
                if btn('air-'+item).count():click('air-'+item)
            expect("Placement check");click("air-accept");expect('Backup took over')
            assert 'aspiration' in pg.locator('#message').inner_text()
            expect("Rescue airway");click("air-cric");expect("Catch the rhythm");fit();shot("cric")
        print("Passed",width,height,flush=True)
        pg.close()
    br.close()
    assert not errors,errors
