"""Real WebRTC DataChannel loopback emulation. No ICE servers, signaling service,
or external requests. Two peer endpoints in the same Chromium browser process:
not a physical-device LAN certification."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import os, json

root=Path(__file__).parent
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("D39_CHROMIUM"),args=["--no-sandbox","--disable-dev-shm-usage"])
    page=browser.new_page()
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    result=page.evaluate("""async()=>{
      const {createNearbyInvite,answerNearbyInvite,createNearbyHost,createNearbyClient}=await import('/nearby-lan.mjs');
      const {createCrewSession}=await import('/crew-session.mjs');
      const session=createCrewSession({service:"fire",playerCount:4,unitId:"3910"});
      const room="offline-crew-test",build="test-build";
      const inputs=[],states=[];
      const host=createNearbyHost({session,room,build,onInput:(id,input)=>inputs.push({id,input})});
      async function until(fn,ms=12000){let end=performance.now()+ms;while(!fn()&&performance.now()<end)await new Promise(r=>setTimeout(r,25));if(!fn())throw Error("Timed out");}
      const links=[];
      for(const slot of ["P2","P3","P4"]){
        const invite=await createNearbyInvite({room,slot,build});
        const remote=await answerNearbyInvite(invite.offer,{build});
        await invite.accept(remote.answer);
        const channel=await remote.channel;
        await until(()=>invite.channel.readyState==="open"&&channel.readyState==="open");
        host.attach(slot,invite.channel);
        let client=createNearbyClient({channel,slot,room,build,onState:(state)=>states.push({slot,revision:state.revision,crew:state.players.length})});
        client.input({gas:0});await until(()=>session.snapshot().players.find(p=>p.id===slot).armed);
        client.input({gas:Number(slot.slice(1))/4});
        links.push({invite,remote,client});
      }
      for(const l of links)l.client.heartbeat();await new Promise(r=>setTimeout(r,100));host.tick();await until(()=>inputs.filter(x=>x.input.gas>0).length===3&&new Set(states.map(x=>x.slot)).size===3);
      const result={peerCount:host.remoteCount,inputs:inputs.filter(x=>x.input.gas>0),states,iceServers:links.map(l=>l.invite.peer.getConfiguration().iceServers.length)};
      for(const l of links){l.client.close();l.invite.close();l.remote.close();}
      host.close();return result;
    }""")
    assert result["peerCount"]==3
    assert {i["id"] for i in result["inputs"]}=={"P2","P3","P4"}
    assert all(n==0 for n in result["iceServers"])
    assert all(s["crew"]==4 for s in result["states"])
    print("PASS direct WebRTC 3 peer links, zero ICE servers, four-member shared state and separate inputs",json.dumps(result),flush=True)
    browser.close()
finally: server.shutdown()
