"""Browser menu QA; mocked game adapter and pairing transport, not hardware or real LAN."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes, os
ROOT=Path(__file__).parent
ORIGIN="https://district39.test/"
FIXTURE='''<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="menu"></div>
<script type="module">
import {installLanMenu} from "./lan-menu.mjs";
window.events=[];const fake={raw:"pairing-code",frames:["frame1"], cancel(){events.push("cancel")}};
window.lan=installLanMenu({menuRoot:document.querySelector("#menu"),build:"test-build",
getHostOptions:()=>[{label:"M3935 · Medic partner",crewId:"ems",slot:"P2",lobby:{}}],
hostPairing:async options=>({...fake,connect:async code=>{events.push("host-connect:"+code);return ()=>events.push("detach")}}),
guestPairing:async options=>({...fake,connect:async cb=>{events.push("guest-connect");return {close(){events.push("guest-close")}}}}),
onHostConnected:()=>events.push("host-connected"),onGuestConnected:()=>{events.push("guest-connected");lan.close()},
share:async raw=>"copied"});
lan.open();
</script>'''
def route(r):
    name=r.request.url.split("/")[-1]
    if name=="fixture.html":
        return r.fulfill(status=200,content_type="text/html",body=FIXTURE)
    p=ROOT/name
    if p.is_file():
        return r.fulfill(path=str(p),content_type="text/javascript" if p.suffix==".mjs" else (mimetypes.guess_type(p.name)[0] or "text/plain"))
    return r.abort()
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
    for width,height in [(1440,900),(1024,768),(768,1024),(390,844),(844,390)]:
        page=br.new_page(viewport={"width":width,"height":height},has_touch=width<1100)
        errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        page.route(ORIGIN+"**",route)
        page.goto(ORIGIN+"lan-menu-preview.html")
        page.locator("#d39-lan-dialog").wait_for()
        page.wait_for_function("()=>document.querySelector('#d39-lan-dialog').open && getComputedStyle(document.querySelector('#d39-lan-dialog')).backgroundColor==='rgb(13, 25, 34)'")
        # Need no overflow in content and all interactive navigation reachable.
        for label in ["Play nearby","Setup guide","Compatibility","Troubleshooting","FAQ","Host game","Join game"]:
            page.locator(".lan-nav").get_by_role("button",name=label,exact=True).click()
            assert page.locator(".lan-content").evaluate("(el)=>el.scrollWidth<=el.clientWidth+2"),(width,label)
        page.locator(".lan-nav").get_by_role("button",name="Troubleshooting").click()
        page.locator("#lan-search").fill("hotspot")
        assert page.locator("#lan-issues details:visible").count()>0
        page.locator("#lan-search").fill("xyzzzzzz")
        assert page.get_by_text("No matching problem.").is_visible()
        page.locator(".lan-nav").get_by_role("button",name="Play nearby").click()
        if (width,height) in [(1440,900),(390,844)]:
            page.screenshot(path=str(ROOT/f"lan-menu-{width}.png"))
        page.get_by_role("button",name="Back to menu").click()
        assert not page.locator("#d39-lan-dialog").is_visible()
        page.get_by_role("button",name="Local Area Network (LAN)").click()
        assert page.locator("#d39-lan-dialog").is_visible()
        page.evaluate("lanMenu.gamepad('down')")
        assert page.evaluate("document.querySelector('#d39-lan-dialog').contains(document.activeElement)")
        page.evaluate("lanMenu.gamepad('back')")
        assert not page.locator("#d39-lan-dialog").is_visible()
        assert not errors,errors
        page.close()
        print("PASS responsive layout and navigation",width,height,flush=True)
    # Complete host and guest UI flow using explicitly mocked pairing functions.
    p=br.new_page(viewport={"width":390,"height":844},has_touch=True)
    p.route(ORIGIN+"**",route);p.goto(ORIGIN+"fixture.html");p.locator("#d39-lan-dialog").wait_for()
    p.locator(".lan-nav").get_by_role("button",name="Host game").click()
    p.get_by_role("button",name="Generate invitation").click()
    p.locator("#lan-code").wait_for();assert p.locator("#lan-code").input_value()=="pairing-code"
    p.get_by_role("button",name="Share or copy code").click();assert "Code copied" in p.locator(".lan-status").inner_text()
    p.get_by_role("button",name="Connect guest").click();assert "Paste the complete guest reply" in p.locator(".lan-status").inner_text()
    p.locator("#lan-reply").fill("reply-code");p.get_by_role("button",name="Connect guest").click()
    p.get_by_role("heading",name="Connected").wait_for();assert p.evaluate("events") == ["host-connect:reply-code","host-connected"]
    p.get_by_role("button",name="Return to game").click();assert p.evaluate("events") == ["host-connect:reply-code","host-connected"]
    p.get_by_role("button",name="Local Area Network (LAN)").click()
    p.locator(".lan-nav").get_by_role("button",name="Join game").click()
    p.locator("#lan-invite").fill("invitation-code");p.get_by_role("button",name="Create reply").click()
    p.locator("#lan-code").wait_for();p.get_by_role("button",name="Wait for host").click()
    p.locator("#d39-lan-dialog").wait_for(state="hidden")
    assert p.evaluate("events") == ["host-connect:reply-code","host-connected","guest-connect","guest-connected"]
    p.get_by_role("button",name="Local Area Network (LAN)").click()
    p.locator(".lan-nav").get_by_role("button",name="Host game").click();p.get_by_role("button",name="Generate invitation").click()
    p.get_by_role("button",name="Cancel pairing").click()
    assert p.evaluate("events.at(-1)")=="cancel"
    print("PASS mocked host+guest handshake UI, ownership handoff, cancellation, copy and validation",flush=True)
    br.close()
