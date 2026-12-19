// District 39 local couch co-op. One crew, one apparatus and one call ledger.
// The host's existing game world remains authoritative for movement, collisions,
// dispatch locations and interactive task completion. No duplicate simulations.
export const SERVICES = Object.freeze({
  ems: Object.freeze({
    label:"Ambulance", max:2, roles:Object.freeze(["medic","emt","phrn"]),
    defaultRoles:Object.freeze(["medic","emt"]), seats:Object.freeze(["driver","partner","patient-compartment"]),
    assignments:Object.freeze(["driver","patient lead"]),
  }),
  police: Object.freeze({
    label:"Police", max:2, roles:Object.freeze(["officer"]),
    defaultRoles:Object.freeze(["officer","officer"]), seats:Object.freeze(["driver","partner"]),
    assignments:Object.freeze(["driver","scene partner"]),
  }),
  fire: Object.freeze({
    label:"Fire apparatus", max:4, roles:Object.freeze(["firefighter","officer","operator"]),
    defaultRoles:Object.freeze(["operator","officer","firefighter","firefighter"]),
    seats:Object.freeze(["driver","officer","rear-left","rear-right"]),
    assignments:Object.freeze(["driver/operator","officer","firefighter","firefighter"]),
  }),
});
export const ROLE_LABELS=Object.freeze({medic:"Medic",emt:"EMT",phrn:"PHRN",officer:"Officer",firefighter:"Firefighter",operator:"Driver / operator"});
export function crewOptions(service) {
  const spec=SERVICES[service];
  if(!spec)throw new RangeError("Unknown service");
  return {service,label:spec.label,counts:Array.from({length:spec.max},(_,i)=>i+1),roles:spec.roles.map(key=>({key,label:ROLE_LABELS[key]}))};
}
const clone=x=>JSON.parse(JSON.stringify(x));
const err=message=>({ok:false,error:message});
const ok=extra=>({ok:true,...extra});
function finite(value,fallback=0){return Number.isFinite(value)?value:fallback;}
function clamp(value,min,max){return Math.max(min,Math.min(max,finite(value)));}

const TASKS=Object.freeze({
  ems:Object.freeze([
    {id:"scene-check",label:"Scene check",duty:"any"},
    {id:"patient-contact",label:"Patient contact",duty:"lead"},
    {id:"equipment",label:"Bring equipment to the patient",duty:"support"},
    {id:"patient-ready",label:"Prepare patient for transport",duty:"any"},
    {id:"load",label:"Load patient into ambulance",duty:"support",after:["patient-ready","patient-contact","equipment","scene-check"]},
  ]),
  police:Object.freeze([
    {id:"scene-check",label:"Scene check",duty:"any"},
    {id:"contact",label:"Speak with involved persons",duty:"lead"},
    {id:"partner-support",label:"Assist your partner at the scene",duty:"support"},
    {id:"report",label:"Finish shared incident report",duty:"any",after:["scene-check","contact","partner-support"]},
  ]),
  fire:Object.freeze([
    {id:"scene-check",label:"Scene check",duty:"any"},
    {id:"command",label:"Give the incident size-up",duty:"lead"},
    {id:"apparatus",label:"Set up the apparatus",duty:"operator"},
    {id:"equipment",label:"Bring assigned equipment",duty:"support"},
    {id:"incident",label:"Complete the scenario objective together",duty:"any",after:["scene-check","command","apparatus","equipment"]},
    {id:"pack",label:"Return equipment to the apparatus",duty:"any",after:["incident"]},
  ]),
});
const TRANSPORT=Object.freeze([{id:"ride-check",label:"Check on the patient during the ride",duty:"lead"},{id:"transport-note",label:"Record transport update",duty:"lead"}]);
const HANDOFF=Object.freeze([{id:"handoff",label:"Patient handoff",duty:"lead"},{id:"hospital-report",label:"Complete transport report",duty:"support",after:["handoff"]}]);
const RETURN=Object.freeze([{id:"unit-check",label:"Prepare unit for the next response",duty:"any"}]);
export const PHASE_LABELS=Object.freeze({available:"Available",dispatched:"Dispatched",responding:"En route",scene:"On scene",transport:"Transporting",hospital:"At destination",returning:"Returning to service",station:"Unit check",complete:"Call complete"});

function normalizedCrew({service,playerCount,roles,unitId}){
  const spec=SERVICES[service];
  if(!spec)throw new RangeError("Unknown service");
  if(!Number.isInteger(playerCount)||playerCount<1||playerCount>spec.max)throw new RangeError("Invalid crew size");
  if(typeof unitId!=="string"||!unitId.trim())throw new TypeError("A shared unit ID is required");
  if(roles!=null&&(!Array.isArray(roles)||roles.length!==playerCount||roles.some(role=>!spec.roles.includes(role))))throw new RangeError("Invalid crew role");
  return Array.from({length:playerCount},(_,i)=>({
    id:"P"+(i+1),slot:i+1,role:roles?.[i]??spec.defaultRoles[i],seat:spec.seats[i],assignment:spec.assignments[i],
    connected:true,device:null,armed:false,location:"unit",onDuty:true,
  }));
}

export function createCrewSession(config){
  const spec=SERVICES[config.service],players=normalizedCrew(config);
  const state={service:config.service,unit:{id:config.unitId,driverId:"P1",location:"station",speed:0,lights:false,siren:false,tone:"Wail"},players,phase:"available",call:null,completedCalls:[],revision:0};
  let lastControl=Object.freeze({gas:0,brake:0,reverse:0,steer:0});
  function snapshot(){return clone(state);}
  const player=id=>players.find(p=>p.id===id);
  function mutate(extra={}){state.revision++;return ok({state:snapshot(),...extra});}
  function isActive(id){const p=player(id);return p&&p.connected&&p.onDuty;}
  function occupiedBy(seat){return players.find(p=>p.location==="unit"&&p.seat===seat);}
  const stationary=()=>Math.abs(state.unit.speed)<.15;
  function allBoarded(){return players.filter(p=>p.connected&&p.onDuty).every(p=>p.location==="unit");}
  function validDriver(id){return isActive(id)&&state.unit.driverId===id&&player(id).seat==="driver"&&player(id).location==="unit";}
  function clearDrive(){lastControl=Object.freeze({gas:0,brake:0,reverse:0,steer:0});}
  function assignDevice(id,device){
    const p=player(id);if(!p)return err("Unknown player");
    if(device!==null&&(typeof device!=="string"||!device.trim()))return err("Invalid input device");
    if(device!==null&&players.some(other=>other.id!==id&&other.device===device))return err("Device already assigned");
    p.device=device;p.armed=false;if(state.unit.driverId===id)clearDrive();return mutate();
  }
  function setConnected(id,connected){
    const p=player(id);if(!p)return err("Unknown player");
    const next=Boolean(connected);if(next===p.connected)return ok({state:snapshot()});
    p.connected=next;p.armed=false;if(state.unit.driverId===id)clearDrive();return mutate();
  }
  function arm(id,neutral){
    const p=player(id);if(!isActive(id)||p.device===null||!neutral)return err("Release controls before joining");
    p.armed=true;return mutate();
  }
  function disarmAll(){for(const p of players)p.armed=false;clearDrive();return mutate();}
  function leaveUnit(id){
    const p=player(id);if(!isActive(id)||p.location!=="unit")return err("Player is not aboard");
    if(!stationary())return err("Park the unit before leaving");
    if(state.phase==="responding"||state.phase==="transport"||state.phase==="returning")return err("Finish the current driving leg before leaving");
    p.location=state.unit.location;if(id===state.unit.driverId)clearDrive();return mutate();
  }
  function boardUnit(id,seat=player(id)?.seat){
    const p=player(id);if(!isActive(id)||!stationary()||!spec.seats.includes(seat))return err("Cannot board this seat");
    if(p.location!=="unit"&&p.location!==state.unit.location)return err("Player must be beside the shared unit");
    if(seat==="driver"&&id!==state.unit.driverId)return err("Switch drivers while parked");
    if(id===state.unit.driverId&&seat!=="driver")return err("Switch drivers before changing seats");
    const occupant=occupiedBy(seat);if(occupant&&occupant.id!==id)return err("Seat occupied");
    p.seat=seat;p.location="unit";return mutate();
  }
  function swapDriver(requester,target){
    if(!isActive(requester)||!isActive(target)||requester!==state.unit.driverId||target===requester)return err("Driver can request a swap with their crew partner");
    if(!stationary()||state.phase==="responding"||state.phase==="transport"||state.phase==="returning")return err("Park before swapping drivers");
    const a=player(requester),b=player(target);
    if(a.location!=="unit"||b.location!=="unit")return err("Both players must be aboard");
    [a.seat,b.seat]=[b.seat,a.seat];[a.assignment,b.assignment]=[b.assignment,a.assignment];state.unit.driverId=b.id;
    a.armed=b.armed=false;clearDrive();return mutate();
  }
  function takeOverDriver(id){
    const old=player(state.unit.driverId),next=player(id);
    if(!isActive(id)||!old||old.connected||!stationary()||next.location!=="unit"||id===old.id)return err("Stop the apparatus before taking over from a disconnected driver");
    [old.seat,next.seat]=[next.seat,old.seat];[old.assignment,next.assignment]=[next.assignment,old.assignment];
    state.unit.driverId=id;old.armed=next.armed=false;clearDrive();return mutate();
  }
  // World adapter changes the zone only for a character who is already on foot.
  function playerUpdate({id,location}){
    const p=player(id);if(!isActive(id)||p.location==="unit"||typeof location!=="string")return err("Invalid on-foot world update");
    p.location=location;return ok();
  }
  function receiveCall(call){
    if(state.phase!=="available"&&state.phase!=="complete")return err("Crew already has a call");
    if(!call||typeof call.id!=="string"||!call.id.trim()||typeof call.scene!=="string"||!call.scene.trim())return err("A call ID and scene are required");
    if(state.completedCalls.some(c=>c.id===call.id))return err("Call already completed");
    if(state.service==="ems"&&(typeof call.destination!=="string"||!call.destination.trim()))return err("Ambulance calls need a game destination");
    state.call={id:call.id,title:String(call.title??"Dispatch"),scene:call.scene,destination:call.destination??null,tasks:[],ledger:[],acceptedBy:null};
    state.phase="dispatched";return mutate();
  }
  function acceptCall(id){
    if(!isActive(id)||state.phase!=="dispatched")return err("No available call");
    state.call.acceptedBy=id;state.phase="responding";return mutate();
  }
  // This method is fed by the existing physics/mission engine, not by raw
  // key presses. Arrival needs the matching engine zone and a stopped vehicle.
  function vehicleUpdate({unitId,speed,location}){
    if(unitId!==state.unit.id||typeof location!=="string"||!Number.isFinite(speed))return err("Wrong world unit");
    state.unit.speed=speed;state.unit.location=location;return ok();
  }
  function setWarning(id,{lights,siren,tone}={}){
    if(!isActive(id)||player(id).location!=="unit")return err("Only the onboard crew can use unit warnings");
    if(typeof lights==="boolean")state.unit.lights=lights;
    if(typeof siren==="boolean")state.unit.siren=siren;
    if(["Wail","Yelp","Hi-Lo","Manual"].includes(tone))state.unit.tone=tone;
    return mutate();
  }
  function phaseTasks(phase){
    const source=phase==="scene"?TASKS[state.service]:phase==="transport"&&players.filter(p=>isActive(p.id)).length>1?TRANSPORT:phase==="hospital"?HANDOFF:phase==="station"?RETURN:[];
    return source.map(task=>({...task,done:false,by:null}));
  }
  function arrive(id){
    if(!validDriver(id)||!stationary())return err("Driver must stop the correct apparatus");
    const dest=state.phase==="responding"?state.call.scene:state.phase==="transport"?state.call.destination:state.phase==="returning"?"station":null;
    if(dest===null||state.unit.location!==dest)return err("Not at assigned game location");
    if(!allBoarded())return err("Crew must travel together");
    if(state.phase==="transport"&&state.call.tasks.some(t=>!t.done)){
      if(players.filter(p=>isActive(p.id)).length>1)return err("Complete the passenger's transport objectives");
      // A disconnected partner is replaced by a fictional NPC attendant
      // rather than blocking the entire call.
      for(const task of state.call.tasks.filter(t=>!t.done)){task.done=true;task.by="NPC";state.call.ledger.push({phase:"transport",task:task.id,player:"NPC",role:"game assistant"});}
    }
    state.phase=state.phase==="responding"?"scene":state.phase==="transport"?"hospital":"station";
    state.call.tasks=phaseTasks(state.phase);clearDrive();return mutate();
  }
  function eligible(p,task){
    if(!task||!p||!isActive(p.id))return false;
    if(task.duty==="any")return true;
    const active=players.filter(q=>isActive(q.id));
    if(active.length===1)return true; // solo and disconnected-partner fallback
    if(task.duty==="operator")return p.id===state.unit.driverId||p.role==="operator";
    if(task.duty==="lead")return state.service==="fire"?p.role==="officer"||(!active.some(q=>q.role==="officer")&&p.id!==state.unit.driverId):p.assignment==="patient lead"||p.assignment==="scene partner"||!active.some(q=>q.id!==state.unit.driverId);
    if(task.duty==="support")return state.service==="fire"?p.id!==state.unit.driverId||!active.some(q=>q.id!==state.unit.driverId):p.id===state.unit.driverId;
    return false;
  }
  function availableTasks(id){
    const p=player(id);return clone((state.call?.tasks??[]).filter(t=>!t.done&&eligible(p,t)&&(t.after??[]).every(dep=>state.call.tasks.some(d=>d.id===dep&&d.done))));
  }
  // Host confirms that the character completed an actual in-world interaction.
  // A malicious/faulty duplicate button event cannot count the same task twice.
  function finishTask(id,taskId,{worldConfirmed=false}={}){
    const p=player(id);
    const inTransport=state.phase==="transport"&&state.service==="ems"&&p?.location==="unit"&&p.seat==="patient-compartment"&&p.id!==state.unit.driverId;
    if(!worldConfirmed||!isActive(id)||(!inTransport&&(!["scene","hospital","station"].includes(state.phase)||p.location!==state.unit.location)))return err("Complete the task at the proper game location");
    const task=state.call.tasks.find(t=>t.id===taskId);
    if(!task||task.done||!eligible(p,task))return err("Task not assigned or already complete");
    if(!(task.after??[]).every(dep=>state.call.tasks.some(d=>d.id===dep&&d.done)))return err("Finish the preceding task first");
    task.done=true;task.by=id;state.call.ledger.push({phase:state.phase,task:task.id,player:id,role:p.role});return mutate();
  }
  function advance(id){
    if(!isActive(id)||!state.call||!state.call.tasks.length||state.call.tasks.some(t=>!t.done))return err("Crew still has shared tasks to finish");
    if(state.phase==="station"){
      state.completedCalls.push({id:state.call.id,title:state.call.title,service:state.service,ledger:clone(state.call.ledger)});
      state.phase="complete";return mutate();
    }
    if(!validDriver(id)||!stationary()||!allBoarded())return err("Board the shared unit and let its driver continue");
    if(state.phase==="scene"){
      if(state.service==="ems"&&players.some(p=>isActive(p.id)&&p.id!==id&&p.seat!=="patient-compartment"))return err("The onboard partner must ride in the patient compartment");
      state.phase=state.service==="ems"?"transport":"returning";
    }
    else if(state.phase==="hospital")state.phase="returning";
    else return err("No driving leg available");
    state.call.tasks=phaseTasks(state.phase);return mutate();
  }
  function drive(id,input={}){
    const p=player(id);
    if(id!==state.unit.driverId)return Object.freeze({gas:0,brake:0,reverse:0,steer:0});
    if(!validDriver(id)||!p.armed||!allBoarded()||!["available","complete","responding","transport","returning"].includes(state.phase)){clearDrive();return lastControl;}
    // Preserve independent pedals from the trusted per-controller reader.
    // Positive gas/reverse and a digital brake are separate physics signals.
    lastControl=Object.freeze({gas:clamp(input.gas,0,1),reverse:clamp(input.reverse,0,1),brake:input.brake?1:0,steer:clamp(input.steer,-1,1)});
    return lastControl;
  }
  return Object.freeze({snapshot,assignDevice,setConnected,arm,disarmAll,leaveUnit,boardUnit,swapDriver,takeOverDriver,playerUpdate,receiveCall,acceptCall,vehicleUpdate,setWarning,arrive,availableTasks,finishTask,advance,drive,get controls(){return lastControl;}});
}
