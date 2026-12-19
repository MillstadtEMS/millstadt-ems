import test from "node:test";import assert from "node:assert/strict";
import {crewOptions,createCrewSession} from "./crew-session.mjs";
import {crewViewports, renderCrewViews,createLocalInputRouter} from "./split-screen.mjs";
import {createNearbyHost,createNearbyClient} from "./nearby-lan.mjs";
const good=result=>assert.equal(result.ok,true,JSON.stringify(result));
const bad=result=>assert.equal(result.ok,false,JSON.stringify(result));
function newCrew(service,count,roles){
  const s=createCrewSession({service,playerCount:count,roles,unitId:service==="ems"?"M3935":service==="fire"?"3910":"3920"});
  for(const p of s.snapshot().players){good(s.assignDevice(p.id,"pad:"+(p.slot-1)));good(s.arm(p.id,true));}
  return s;
}
function travel(s,location){
  const id=s.snapshot().unit.driverId,unitId=s.snapshot().unit.id;
  good(s.vehicleUpdate({unitId,speed:28,location}));bad(s.arrive(id));
  good(s.vehicleUpdate({unitId,speed:0,location}));good(s.arrive(id));
}
function work(s){
  // Actual world engine acknowledges each virtual interactive task once.
  for(const p of s.snapshot().players.filter(p=>p.connected))if(p.location==="unit")good(s.leaveUnit(p.id));
  for(let i=0;i<20;i++){
    let progress=false;
    for(const p of s.snapshot().players)for(const task of s.availableTasks(p.id)){
      bad(s.finishTask(p.id,task.id));
      const result=s.finishTask(p.id,task.id,{worldConfirmed:true});
      if(result.ok){bad(s.finishTask(p.id,task.id,{worldConfirmed:true}));progress=true;}
    }
    if(!progress)break;
  }
  assert(s.snapshot().call.tasks.every(t=>t.done));
}
function board(s,rear=false){
  for(const p of s.snapshot().players.filter(p=>p.connected))good(s.boardUnit(p.id,rear&&p.id!==s.snapshot().unit.driverId?"patient-compartment":p.seat));
}
function runCall(service,count,roles){
  const s=newCrew(service,count,roles);
  good(s.receiveCall({id:"call-one",title:"Practice call",scene:"scene-A",destination:"hospital-A"}));bad(s.receiveCall({id:"call-two",scene:"scene-B",destination:"hospital-B"}));
  good(s.acceptCall("P1"));bad(s.acceptCall("P1"));
  assert.equal(s.drive("P1",{gas:1,steer:.4}).gas,1);
  if(count>1){s.drive("P2",{gas:0,brake:true});assert.equal(s.controls.gas,1);}
  travel(s,"scene-A");work(s);
  if(service==="ems"&&count===2){board(s);bad(s.advance("P1"));good(s.boardUnit("P2","patient-compartment"));}
  else board(s);
  good(s.advance("P1"));
  if(service==="ems"){
    if(count===2){
      assert.equal(s.snapshot().phase,"transport");
      for(const task of s.availableTasks("P2"))good(s.finishTask("P2",task.id,{worldConfirmed:true}));
    }
    travel(s,"hospital-A");work(s);board(s);good(s.advance("P1"));
  }
  travel(s,"station");work(s);good(s.advance("P1"));
  const st=s.snapshot();assert.equal(st.phase,"complete");assert.equal(st.completedCalls.length,1);
  assert.equal(st.completedCalls[0].id,"call-one");assert(st.completedCalls[0].ledger.length>=3);
  if(count>1){assert(new Set(st.completedCalls[0].ledger.map(e=>e.player)).size>=2);}
  return st;
}
test("counts and exact EMS combinations",()=>{
  assert.deepEqual(crewOptions("ems").roles.map(r=>r.key),["medic","emt","phrn"]);
  assert.deepEqual(crewOptions("police").counts,[1,2]);assert.deepEqual(crewOptions("fire").counts,[1,2,3,4]);
  for(const a of ["medic","emt","phrn"])for(const b of ["medic","emt","phrn"])runCall("ems",2,[a,b]);
  runCall("ems",1,["medic"]);assert.throws(()=>newCrew("ems",3));
});
test("police one/two and fire one to four share one call",()=>{
  for(const n of [1,2])runCall("police",n);
  for(const n of [1,2,3,4])runCall("fire",n);
});
test("shared driver controls, swapped driver, and disconnect cannot latch pedal",()=>{
  const s=newCrew("ems",2,["emt","medic"]);
  good(s.setWarning("P2",{lights:true,tone:"Yelp"}));assert.equal(s.snapshot().unit.tone,"Yelp");
  s.drive("P1",{gas:1});s.drive("P2",{reverse:1});assert.equal(s.controls.gas,1);
  good(s.swapDriver("P1","P2"));assert.equal(s.controls.gas,0);assert.equal(s.drive("P2",{gas:1}).gas,0);
  bad(s.arm("P2",false));good(s.arm("P2",true));assert.equal(s.drive("P2",{gas:.6}).gas,.6);
  good(s.setConnected("P2",false));assert.equal(s.controls.gas,0);
  good(s.takeOverDriver("P1"));assert.equal(s.snapshot().unit.driverId,"P1");assert.equal(s.drive("P1",{gas:1}).gas,0);
  good(s.arm("P1",true));assert.equal(s.drive("P1",{gas:1}).gas,1);
  bad(s.assignDevice("P2","pad:0"));
});
test("cannot teleport, board occupied seats, finish other tasks or finish twice",()=>{
  const s=newCrew("ems",2);
  good(s.receiveCall({id:"1",scene:"S",destination:"H"}));good(s.acceptCall("P1"));
  bad(s.arrive("P1"));travel(s,"S");good(s.leaveUnit("P2"));bad(s.finishTask("P2","equipment",{worldConfirmed:true}));
  good(s.finishTask("P2","patient-contact",{worldConfirmed:true}));bad(s.finishTask("P2","patient-contact",{worldConfirmed:true}));
  good(s.playerUpdate({id:"P2",location:"elsewhere"}));bad(s.boardUnit("P2"));
  good(s.playerUpdate({id:"P2",location:"S"}));bad(s.boardUnit("P2","driver"));good(s.boardUnit("P2"));
});
test("all 1–4 layouts tile odd-size screen with no overlaps; one shared scene render",()=>{
  for(const n of [1,2,3,4]){
    const v=crewViewports(1001,713,n);assert.equal(v.reduce((a,b)=>a+b.width*b.height,0),1001*713);
    for(const a of v)for(const b of v)if(a!==b)assert(!((a.x<b.x+b.width&&b.x<a.x+a.width)&&(a.y<b.y+b.height&&b.y<a.y+a.height)));
    const scene={},renders=[],renderer={autoClear:true,setViewport(){},setScissor(){},setScissorTest(){},clear(){},render(a,b){renders.push({a,b});}};
    const cameras=Array.from({length:n},()=>({updateProjectionMatrix(){}}));
    renderCrewViews({renderer,scene,cameras,viewports:v});assert.equal(renders.length,n);assert(renders.every(r=>r.a===scene));assert.equal(new Set(renders.map(r=>r.b)).size,n);assert(renderer.autoClear);
  }
});
test("one independent reader per controller; disconnected device does not control another slot",()=>{
  const s=newCrew("fire",4);let pads=[0,1,2,3].map(index=>({index,connected:true,mapping:"standard",gas:index/3}));
  const router=createLocalInputRouter({session:s,readGamepads:()=>pads,makeReader:()=>({read([pad]){return {gas:pad.gas,ready:true};}})});
  let inputs=router.sample();assert.equal(inputs.size,4);assert.equal(inputs.get("P4").gas,1);assert.equal(inputs.get("P1").gas,0);
  pads=pads.filter(p=>p.index!==1);inputs=router.sample();assert(!inputs.has("P2"));assert.equal(inputs.get("P3").gas,2/3);
  router.releaseAll();assert(s.snapshot().players.every(p=>!p.armed));
});
class Channel extends EventTarget {
  readyState="open";bufferedAmount=0;pair=null;send(data){this.pair.dispatchEvent(new MessageEvent("message",{data}));}
  close(){if(this.readyState==="closed")return;this.readyState="closed";this.dispatchEvent(new Event("close"));}
}
function pair(){const a=new Channel,b=new Channel;a.pair=b;b.pair=a;return [a,b]}
test("nearby host authority: independent slot, no spoofing, stale input neutralized, timeout",()=>{
  const s=createCrewSession({service:"ems",playerCount:2,unitId:"M3935"});
  let now=1000;const inputs=[],intents=[],states=[];
  const [hc,cc]=pair(),host=createNearbyHost({session:s,room:"crew-room",build:"build",clock:()=>now,onInput:(id,input)=>inputs.push({id,input}),onIntent:(...a)=>intents.push(a)});
  host.attach("P2",hc);
  const client=createNearbyClient({channel:cc,room:"crew-room",slot:"P2",build:"build",onState:state=>states.push(state)});
  host.tick();assert.equal(states.at(-1).players[1].device,"nearby:P2");
  client.input({gas:1});assert.equal(inputs.length,0);client.input({gas:0});client.input({gas:1});assert.equal(inputs.at(-1).id,"P2");assert.equal(inputs.at(-1).input.gas,1);
  const before=inputs.length;
  cc.send(JSON.stringify({v:1,kind:"input",room:"crew-room",build:"build",slot:"P1",seq:50,input:{gas:1}}));assert.equal(inputs.length,before);
  cc.send(JSON.stringify({v:1,kind:"input",room:"crew-room",build:"build",slot:"P2",seq:1,input:{gas:1}}));assert.equal(inputs.length,before);
  assert.equal(client.intent("finish-task","patient"),false);assert.equal(intents.length,0);
  client.intent("interact","equipment");assert.deepEqual(intents,[["P2","interact","equipment"]]);
  now+=300;client.heartbeat();host.tick();assert.equal(inputs.at(-1).input.gas,0);assert.equal(host.remoteCount,1);
  now+=1300;host.tick();assert.equal(host.remoteCount,0);assert.equal(s.snapshot().players[1].connected,false);
  client.close();
});
import {createCrewRuntime} from "./crew-runtime.mjs";
test("world bridge steps a single shared unit exactly once, camera per local player, host-only task validation",()=>{
  const s=newCrew("ems",2);const steps=[],renders=[],viewEvents=[];
  const renderer={autoClear:true,setViewport(){},setScissor(){},setScissorTest(){},clear(){},render(scene,camera){renders.push(camera.id);}};
  let zone="station",valid=false;
  const world={step(data){steps.push(data)},unitState:id=>({unitId:id,speed:0,location:zone}),playerZone:()=>zone,canExit:()=>true,canBoard:()=>true,interact:()=>valid?{confirmed:true,taskId:"patient-contact"}:null};
  const runtime=createCrewRuntime({session:s,world,renderer,scene:{},router:{sample:()=>new Map([["P1",{gas:.8}],["P2",{gas:1}]]),releaseAll(){}},cameraFor:id=>({id}),onView:(...a)=>viewEvents.push(a)});
  runtime.tick(.016);runtime.render(1920,1080);
  assert.equal(steps.length,1);assert.equal(steps[0].unitId,"M3935");assert.equal(steps[0].controls.gas,.8);assert.deepEqual(renders,["P1","P2"]);
  good(s.receiveCall({id:"A",scene:"call",destination:"hospital"}));good(runtime.intent("P1","accept-call"));
  zone="call";runtime.tick(.016);good(runtime.intent("P1","next-duty"));good(runtime.intent("P2","exit"));
  bad(runtime.intent("P2","interact","patient"));valid=true;good(runtime.intent("P2","interact","patient"));
  good(runtime.intent("P2","change-view"));assert.deepEqual(viewEvents,[["P2","first"]]);
  runtime.close();assert.equal(s.controls.gas,0);
});
import {createNearbyInvite,answerNearbyInvite} from "./nearby-lan.mjs";
test("server-free pairing signaling: invitation matches build, slot, room and nonce",async()=>{
  class FakePeer extends EventTarget {
    iceGatheringState="complete";connectionState="new";
    constructor(config){super();assert.deepEqual(config.iceServers,[]);}
    createDataChannel(label,config){return {label,config};}
    async createOffer(){return {type:"offer",sdp:"a=candidate:local-host"}}
    async createAnswer(){return {type:"answer",sdp:"a=candidate:local-guest"}}
    async setLocalDescription(desc){this.localDescription=desc}
    async setRemoteDescription(desc){this.remoteDescription=desc}
    close(){}
  }
  const invite=await createNearbyInvite({room:"R",slot:"P2",build:"A",nonce:"test-nonce",Peer:FakePeer});
  await assert.rejects(answerNearbyInvite(invite.offer,{build:"B",Peer:FakePeer}),/same District/);
  const answer=await answerNearbyInvite(invite.offer,{build:"A",Peer:FakePeer});
  await assert.rejects(invite.accept(JSON.stringify({...JSON.parse(answer.answer),slot:"P3"})),/different crew/);
  await invite.accept(answer.answer);await assert.rejects(invite.accept(answer.answer),/already used/);
  invite.close();answer.close();
});
import {createLanAdmission,createDistrictLanLobby} from "./district-lan.mjs";
const healthy={frameMs:18,simulationMs:6,peerRttMs:35,queuedBytes:0};
test("LAN seats expand with measured capacity, pause when overloaded, keep existing players",()=>{
  const a=createLanAdmission({localPlayers:1,initialLimit:4,validatedCeiling:8,healthySamples:3,cooldownSamples:2});
  assert(!a.reserve("unmeasured"));a.sample(healthy);
  for(let i=0;i<3;i++)assert(a.reserve("guest"+i));
  assert(!a.reserve("extra"));
  for(let i=0;i<3;i++)a.sample(healthy);
  assert.equal(a.status().limit,5);assert(a.reserve("extra"));
  a.sample({...healthy,queuedBytes:70000});assert(!a.status().canJoin);assert.equal(a.status().total,5);
  for(let i=0;i<2;i++)a.sample(healthy);
  assert(!a.status().canJoin);
  a.release("extra");
  for(let i=0;i<3;i++)a.sample(healthy);
  assert(a.status().canJoin);assert(a.reserve("replacement"));assert(!a.reserve("replacement"));
  a.sample({frameMs:10});assert(!a.status().canJoin);
});
test("multi-apparatus LAN grows beyond four without shared player IDs or duplicate units",()=>{
  let now=1000;
  const a=createLanAdmission({initialLimit:4,validatedCeiling:12,healthySamples:3});
  const lobby=createDistrictLanLobby({room:"district",build:"build",admission:a,clock:()=>now});
  const peers=[],inputs=[];
  for(const [crew,service,count,unit] of [["ems","ems",2,"M3935"],["fire","fire",4,"3910"],["police","police",2,"3920"],["mutual","fire",3,"4020"]]){
    const s=createCrewSession({service,playerCount:count,unitId:unit});
    const localSlots=crew==="ems"?["P1"]:[];
    lobby.addCrew({crewId:crew,session:s,localSlots,runtime:{remoteInput(id,input){inputs.push([crew,id,input.gas]);},intent(){}},getWorldSnapshot:()=>({unit})});
    for(const p of s.snapshot().players.filter(p=>!localSlots.includes(p.id))){
      for(let i=0;i<4;i++)lobby.sample(healthy);
      const [h,c]=pair();lobby.attach(crew,p.id,h);
      const states=[];const client=createNearbyClient({channel:c,room:"district/"+crew,slot:p.id,build:"build",onState:(state,world)=>states.push([state,world])});
      client.input({gas:0});client.input({gas:.75});peers.push({h,c,client,states,crew,slot:p.id,unit});
    }
  }
  assert.equal(lobby.status().total,11);assert.equal(peers.length,10);
  assert(inputs.some(x=>x[0]==="fire"&&x[1]==="P1"&&x[2]===.75));
  lobby.tick();
  for(const p of peers)assert.equal(p.states.at(-1)[1].unit,p.unit);
  const before=inputs.length;peers[0].c.send(JSON.stringify({v:1,kind:"input",room:"district/fire",build:"build",slot:"P1",seq:987,input:{gas:1}}));assert.equal(inputs.length,before);
  lobby.sample({...healthy,frameMs:55});assert(!lobby.status().canJoin);assert.equal(lobby.status().total,11);
  lobby.release("fire","P1");assert.equal(lobby.status().total,10);
  now+=1400;lobby.tick();assert.equal(lobby.status().total,1);
  lobby.close();
});
import {pairingFrames,createPairingCollector,sharePairing,waitForNearbyChannel,bindNearbyMobileLifecycle} from "./mobile-link.mjs";
const pairingSignal=(nonce="nonce")=>JSON.stringify({v:1,type:"offer",room:"district/ems",slot:"P2",build:"test",nonce,description:{type:"offer",sdp:"v=0\r\na=candidate:".repeat(200)}});
test("mobile offline pairing frames survive reverse order, duplicate scans, and reject mixed invites",()=>{
  const raw=pairingSignal(),frames=pairingFrames(raw),collector=createPairingCollector();assert(frames.length>1);
  assert(!collector.read(frames.at(-1)).complete);
  assert.equal(collector.read(frames.at(-1)).received,1);
  assert.throws(()=>collector.read(pairingFrames(pairingSignal("other"))[0]),/another invitation/);
  let result;for(const f of [...frames.slice(0,-1)].reverse())result=collector.read(f);
  assert.deepEqual(result,{complete:true,raw});
  const corrupt=[...frames];corrupt[0]=corrupt[0].replace(/.$/,x=>x==="A"?"B":"A");
  assert.throws(()=>corrupt.forEach(f=>collector.read(f)),/Invalid/);
  assert.deepEqual(collector.read(raw),{complete:true,raw});
});
test("mobile share has clipboard and manual fallbacks, cancellation does not send",async()=>{
  const raw=pairingSignal();let copied=null;
  assert.equal(await sharePairing(raw,{share:async()=>{},clipboard:{writeText:async()=>{throw Error("must not copy")}}}),"shared");
  assert.equal(await sharePairing(raw,{share:async()=>{throw Object.assign(Error(),{name:"AbortError"})}}),"cancelled");
  assert.equal(await sharePairing(raw,{share:async()=>{throw Error()},clipboard:{writeText:async x=>{copied=x}}}),"copied");assert.equal(copied,raw);
  assert.equal(await sharePairing(raw,{}),"manual");
});
test("channel open waits safely, times out, and cancels",async()=>{
  const c=new Channel();c.readyState="connecting";const p=waitForNearbyChannel(c,{timeoutMs:100});
  await Promise.resolve();c.readyState="open";c.dispatchEvent(new Event("open"));assert.equal(await p,c);
  await assert.rejects(waitForNearbyChannel(new Promise(()=>{}),{timeoutMs:5}),/timed out/);
  const ctl=new AbortController(),p2=waitForNearbyChannel(new Promise(()=>{}),{signal:ctl.signal});ctl.abort();await assert.rejects(p2,/cancelled/);
});
test("mobile screen sleep releases input, closes peer, and requires neutral before motion",()=>{
  class Doc extends EventTarget{hidden=false}
  const document=new Doc(),window=new EventTarget(),events=[];let gas=1;
  const lifecycle=bindNearbyMobileLifecycle({document,window,intervalMs:60000,readInput:()=>({gas}),client:{heartbeat:()=>events.push("heartbeat"),input:x=>events.push(x),close:()=>events.push("close")},onPaused:()=>events.push("paused")});
  assert.deepEqual(events,["heartbeat"]);gas=0;lifecycle.sample();gas=1;lifecycle.sample();
  document.hidden=true;document.dispatchEvent(new Event("visibilitychange"));lifecycle.sample();
  assert.deepEqual(events,["heartbeat",{gas:0},{gas:1},{},"close","paused"]);
});
test("real packet latency probe uses host clock, missing peer measurements block admission",()=>{
  let now=1000;const s=createCrewSession({service:"ems",playerCount:2,unitId:"M3935"}),[h,c]=pair();
  const host=createNearbyHost({session:s,room:"health",build:"A",clock:()=>now});
  assert.equal(host.networkHealth().peerRttMs,0);
  host.attach("P2",h);assert.equal(host.networkHealth().peerRttMs,null);
  const client=createNearbyClient({channel:c,room:"health",slot:"P2",build:"A"});
  // Simulate a 40 ms round trip measured only on the host.
  const original=c.send.bind(c);c.send=data=>{now+=40;original(data)};
  host.tick();assert.equal(host.networkHealth().peerRttMs,40);
  now+=3100;assert.equal(host.networkHealth().peerRttMs,null);
  client.close();host.close();
});
