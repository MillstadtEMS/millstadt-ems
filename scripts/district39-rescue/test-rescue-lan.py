"""Rescue Shift direct LAN UI, four same-browser WebRTC endpoints. No network
service, no ICE servers. Software-only; not a physical-device LAN guarantee."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[2]/"public/games/district39-rescue"
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox","--disable-dev-shm-usage"])
    ctx=browser.new_context(viewport={"width":390,"height":844},has_touch=True)
    if os.environ.get("D39_MOCK_LAN"):ctx.add_init_script(path=str(Path(__file__).with_name("rescue-lan-test-transport.js")))
    print("Transport:", "simulated ordered local channels" if os.environ.get("D39_MOCK_LAN") else "actual WebRTC candidates",flush=True)
    origin=f"http://127.0.0.1:{server.server_port}"
    def page():
      p=ctx.new_page()
      p.goto(origin+"/shift.css")
      p.evaluate("""async()=>{
        const {setupNearby}=await import('/rescue-lan.mjs');
        const {createRescueWorld}=await import('/rescue-world.mjs');
        const orig=RTCDataChannel.prototype.send;
        window.sent=[];
        RTCDataChannel.prototype.send=function(s){try{window.sent.push({msg:JSON.parse(s),channel:this});if(window.sent.length>100)window.sent.shift()}catch{}return orig.call(this,s)};
        document.body.replaceChildren();const root=document.createElement('div');document.body.append(root);
        window.world=createRescueWorld({seed:42});window.scene=null;window.busy=false;window.commands=[];window.guestUpdates=[];window.messages=[];
        window.read=()=>({scene,actions:scene?world.actions():[],busy});
        window.lan=setupNearby({root,readHost:read,onCommand(id,who){
          commands.push({id,who});const result=world.act(id,{id:who,service:'solo'});scene=result.state;
        },onGuest(data){guestUpdates.push(data);window.shared=data;},onChange(t){messages.push(t);}});
        setInterval(()=>lan.tick(),100);
      }""")
      return p
    host=page()
    guests=[page(),page(),page()]
    def sel(p,action):return p.locator('[data-rescue-lan="'+action+'"]')
    def wait(p,s,timeout=20000):p.wait_for_function(s,timeout=timeout)
    def click(p,name):sel(p,name).click(timeout=20000)
    click(host,"open")
    click(host,"guide")
    assert host.locator(".d39-rn-dialog").inner_text().find("same Wi-Fi") >= 0
    click(host,"back")
    for i,guest in enumerate(guests):
      if i==0:click(host,"host")
      else:click(host,"host")
      offer=sel(host,"offer")
      try:offer.wait_for(timeout=20000)
      except Exception:
        print(host.locator(".d39-rn-dialog").inner_text(),flush=True);raise
      code=offer.input_value()
      click(guest,"open");click(guest,"join")
      sel(guest,"invite").fill(code);click(guest,"create-reply")
      answer=sel(guest,"answer");answer.wait_for(timeout=20000);reply=answer.input_value()
      sel(host,"reply").fill(reply);click(host,"host-connect")
      wait(guest,"()=>lan.guest&&shared?.scene===null")
      wait(host,"()=>lan.connected")
      click(guest,"return")
      print("PASS guest",i+2,"connected / home synchronized",flush=True)
    assert sel(host,"host").count()==0
    click(host,"close")
    host.evaluate("()=>{scene=world.start('house',{reportDelay:12,occupants:1})}")
    for g in guests:wait(g,"()=>shared?.scene?.kind==='house'")
    assert guests[0].evaluate("()=>lan.send('respond')")
    wait(host,"()=>scene.arrived")
    for g in guests:wait(g,"()=>shared?.scene?.arrived")
    assert host.evaluate("()=>commands[0].who")=="Player 2"
    assert guests[1].evaluate("()=>lan.send(shared.actions.find(a=>a.id.startsWith('check:')).id)")
    wait(host,"()=>commands.length===2")
    assert host.evaluate("()=>commands[1].who")=="Player 3"
    # Invalid host snapshot never reaches the guest renderer.
    host.evaluate("""()=>{const p=sent.filter(x=>x.msg.kind==='state').at(-1);
      if(p){const bad=JSON.parse(JSON.stringify(p.msg));bad.seq+=10000;bad.data.scene.fire.rooms[0].label='<img src=x onerror=alert(1)>';p.channel.send(JSON.stringify(bad));}}""")
    host.wait_for_timeout(250)
    for g in guests:assert g.evaluate("()=>!JSON.stringify(shared).includes('<img')")
    # Send controls not present in the shared incident.
    assert not guests[0].evaluate("()=>lan.send('stand-down')")
    # Guest's previously accepted command is stale after a fresh incident (epoch).
    stale=guests[0].evaluate("()=>sent.filter(x=>x.msg.kind==='command').at(-1).msg")
    host.evaluate("()=>{world.standDown();scene=null}")
    for g in guests:wait(g,"()=>shared?.scene===null")
    host.evaluate("()=>{scene=world.start('tower')}")
    for g in guests:wait(g,"()=>shared?.scene?.kind==='tower'")
    guests[0].evaluate("""m=>{const p=sent.filter(x=>x.msg.kind==='command').at(-1);
      p.channel.send(JSON.stringify({...m,seq:999999}));}""",stale)
    host.wait_for_timeout(300)
    assert host.evaluate("()=>commands.length===2&&!scene.arrived")
    host.evaluate("()=>{busy=true}")
    for g in guests:wait(g,"()=>shared?.busy===true")
    assert not guests[2].evaluate("()=>lan.send('respond')")
    host.evaluate("()=>{busy=false}")
    wait(guests[2],"()=>shared?.busy===false")
    assert guests[2].evaluate("()=>lan.send('respond')")
    wait(host,"()=>commands.length===3&&scene.arrived")
    assert host.evaluate("()=>commands[2].who")=="Player 4"
    host.evaluate("()=>lan.disconnect()")
    for g in guests:wait(g,"()=>!lan.guest&&shared===null")
    assert not host.evaluate("()=>lan.connected")
    print("PASS four-device shared scene and EMS/fire actions, private pairing, guest authority, stale incident rejection, invalid controls and snapshot rejection, busy gate, disconnect",flush=True)
    browser.close()
finally:server.shutdown()
