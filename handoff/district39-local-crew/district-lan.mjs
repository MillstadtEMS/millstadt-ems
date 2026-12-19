import {createNearbyHost,createNearbyInvite} from "./nearby-lan.mjs";

// A LAN district has multiple apparatus crews. P1–P4 remain crew-local IDs;
// invitations and remote channel assignments are namespaced by crew.
// Start conservatively; grow one spot at a time only on sustained headroom.
// Increase validatedCeiling after representative device/network load tests.
export function createLanAdmission({localPlayers=1,initialLimit=4,validatedCeiling=16,healthySamples=30,cooldownSamples=15}={}){
  if(!Number.isInteger(localPlayers)||localPlayers<1||localPlayers>4||
     !Number.isInteger(validatedCeiling)||validatedCeiling<localPlayers||validatedCeiling>64||
     !Number.isInteger(initialLimit)||initialLimit<localPlayers||initialLimit>validatedCeiling||
     !Number.isInteger(healthySamples)||healthySamples<3||!Number.isInteger(cooldownSamples)||cooldownSamples<1)throw Error("Invalid LAN capacity policy");
  const reservations=new Set();
  let limit=initialLimit,good=0,cooldown=0,ready=false,reason="Measuring host performance";
  const total=()=>localPlayers+reservations.size;
  const status=()=>({total:total(),localPlayers,limit,validatedCeiling,canJoin:ready&&total()<limit,reason});
  // Sample once per second from a rolling window, not once per frame.
  // Use measured p95 frame/simulation duration, p95 peer RTT, and maximum
  // queued bytes across connected channels. Missing measurements pause joins.
  function sample({frameMs,simulationMs,peerRttMs,queuedBytes}={}){
    const measured=[frameMs,simulationMs,peerRttMs,queuedBytes].every(v=>Number.isFinite(v)&&v>=0);
    const healthy=measured&&frameMs<=24&&simulationMs<=10&&peerRttMs<=100&&queuedBytes<=16384;
    const overloaded=!measured||frameMs>35||simulationMs>18||peerRttMs>200||queuedBytes>65536;
    if(overloaded){
      ready=false;good=0;cooldown=cooldownSamples;
      if(measured)limit=Math.max(localPlayers,Math.min(total(),limit-1));
      reason=measured?"Host busy; new joins paused":"Host metrics unavailable";
    }else if(!healthy){ready=false;good=0;reason="Waiting for host headroom";}
    else if(cooldown>0){cooldown--;ready=false;reason="Waiting for host to recover";}
    else{
      ready=true;reason="Host has headroom";good++;
      if(good>=healthySamples){if(total()>=limit&&limit<validatedCeiling)limit++;good=0;}
    }
    return status();
  }
  function reserve(key){
    if(typeof key!=="string"||!key||reservations.has(key)||!status().canJoin)return false;
    reservations.add(key);good=0;return true;
  }
  function release(key){return reservations.delete(key);}
  return {sample,reserve,release,status};
}

export function createDistrictLanLobby({room,build,admission=createLanAdmission(),clock=()=>performance.now()}){
  if(typeof room!=="string"||!room||room.length>64||typeof build!=="string"||!build)throw Error("Missing district LAN identity");
  const crews=new Map(),pending=new Map(),active=new Map();
  const key=(crewId,slot)=>crewId+":"+slot;
  const getCrew=crewId=>{const c=crews.get(crewId);if(!c)throw Error("Unknown crew");return c;};
  function addCrew({crewId,session,runtime,getWorldSnapshot,localSlots=[]}){
    if(!/^[A-Za-z0-9_-]{1,32}$/.test(crewId)||crews.has(crewId)||[...crews.values()].some(c=>c.session.snapshot().unit.id===session.snapshot().unit.id))throw Error("Crew or apparatus already assigned");
    const reserved=new Set(localSlots);
    for(const slot of reserved)if(!session.snapshot().players.some(p=>p.id===slot))throw Error("Unknown local slot");
    if(reserved.size+[...crews.values()].reduce((n,c)=>n+c.reserved.size,0)>admission.status().localPlayers)throw Error("Local screen is full");
    const scopedRoom=room+"/"+crewId;
    const host=createNearbyHost({session,room:scopedRoom,build,allowRemoteDriver:true,clock,
      onInput:(id,input)=>runtime.remoteInput(id,input),onIntent:(id,intent,target)=>runtime.intent(id,intent,target),getWorldSnapshot});
    const crew={session,runtime,host,reserved,scopedRoom};
    crews.set(crewId,crew);
    for(const p of session.snapshot().players)if(!reserved.has(p.id))session.setConnected(p.id,false);
    return crewId;
  }
  function release(crewId,slot){
    const k=key(crewId,slot),invite=pending.get(k),entry=active.get(k);
    pending.delete(k);active.delete(k);
    if(invite){try{invite.close();}catch{}}
    if(entry){try{entry.channel.removeEventListener("close",entry.close);entry.detach();entry.invite?.close();}catch{}}
    return admission.release(k);
  }
  async function invite(crewId,slot,options={}){
    const c=getCrew(crewId),k=key(crewId,slot);
    if(c.reserved.has(slot)||!c.session.snapshot().players.some(p=>p.id===slot)||!admission.reserve(k))throw Error("No safe LAN spot available");
    const marker={createdAt:clock(),close(){}};pending.set(k,marker);
    try{
      const raw=await createNearbyInvite({...options,room:c.scopedRoom,build,slot});
      if(pending.get(k)!==marker){raw.close();throw Error("Pairing reservation expired");}
      raw.createdAt=clock();pending.set(k,raw);return raw;
    }catch(e){if(pending.get(k)===marker)release(crewId,slot);throw e;}
  }
  // Transport-independent entry for native LAN adapters or WebRTC once open.
  function attach(crewId,slot,channel){
    const c=getCrew(crewId),k=key(crewId,slot);
    if(c.reserved.has(slot)||!c.session.snapshot().players.some(p=>p.id===slot)||active.has(k))throw Error("Slot unavailable");
    const pairing=pending.get(k);
    if(pairing&&pairing.channel!==channel)throw Error("Channel does not match the reserved invitation");
    if(!pairing&&!admission.reserve(k))throw Error("No safe LAN spot available");
    try{
      const detach=c.host.attach(slot,channel),close=()=>release(crewId,slot);
      pending.delete(k);active.set(k,{channel,detach,close,invite:pairing,crewId,slot});
      channel.addEventListener("close",close);
      return close;
    }catch(e){release(crewId,slot);throw e;}
  }
  function tick(){
    for(const [k,raw] of pending)if(clock()-raw.createdAt>60000){const [crewId,slot]=k.split(":");release(crewId,slot);}
    for(const c of crews.values())c.host.tick();
    for(const entry of active.values())if(entry.channel.readyState!=="open")release(entry.crewId,entry.slot);
  }
  function sampleHost({frameMs,simulationMs}={}){
    const stats=[...crews.values()].map(c=>c.host.networkHealth());
    const missing=stats.some(s=>s.peerRttMs===null||s.queuedBytes===null);
    return admission.sample({frameMs,simulationMs,peerRttMs:missing?null:Math.max(0,...stats.map(s=>s.peerRttMs)),queuedBytes:missing?null:Math.max(0,...stats.map(s=>s.queuedBytes))});
  }
  function close(){for(const k of [...pending.keys(),...active.keys()]){const [crewId,slot]=k.split(":");release(crewId,slot);}for(const c of crews.values())c.host.close();crews.clear();}
  return {addCrew,invite,attach,release,tick,close,sampleHost,sample:admission.sample,status:admission.status};
}
