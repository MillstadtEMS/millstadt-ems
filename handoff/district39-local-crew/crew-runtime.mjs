import {crewViewports,renderCrewViews} from "./split-screen.mjs";

// Adapt the canonical game simulation to a single shared crew. Native shells,
// browsers, and console renderers can bind the same crew/session rules. The
// game world owns physics, nearby interactions, collision checks and zones.
export function createCrewRuntime({session,world,router,renderer,scene,cameraFor,localSlots,layout="stacked",onView=()=>{}}){
  if(!world||typeof world.step!=="function"||typeof world.unitState!=="function")throw Error("A shared game world adapter is required");
  const remote=new Map(),viewModes=new Map();
  let closed=false;
  const player=id=>session.snapshot().players.find(p=>p.id===id);
  function remoteInput(id,input){
    if(closed)return;
    if(player(id)?.device!=="nearby:"+id)return;
    remote.set(id,input);
  }
  function tick(delta){
    if(closed)return;
    delta=Math.max(0,Math.min(.1,Number.isFinite(delta)?delta:0));
    const state=session.snapshot(),local=router?.sample()??new Map();
    // A remote peer cannot replace a local player's assigned input.
    const inputFor=id=>player(id)?.device==="nearby:"+id?remote.get(id):local.get(id);
    const inputs=state.players.map(p=>{const current=player(p.id),armed=Boolean(current?.connected&&current?.armed);return {id:p.id,seat:p.seat,location:p.location,armed,input:armed?(inputFor(p.id)??{}):{}};});
    const driver=session.snapshot().unit.driverId;
    const controls=session.drive(driver,inputFor(driver)??{});
    // ONE physics tick for the entire crew. Each on-foot player moves
    // independently. Passenger controls are aimed at their own camera/tools.
    world.step({delta,unitId:state.unit.id,driver,controls,players:inputs,state:session.snapshot()});
    const unit=world.unitState(state.unit.id);
    if(unit)session.vehicleUpdate(unit);
    for(const p of session.snapshot().players)if(p.location!=="unit"){
      const location=world.playerZone?.(p.id);if(location)session.playerUpdate({id:p.id,location});
    }
    world.syncCrew?.(session.snapshot());
  }
  function intent(id,verb,target){
    const p=player(id),s=session.snapshot();
    if(closed||!p?.connected||!p.onDuty)return {ok:false,error:"Crew member unavailable"};
    let result;
    switch(verb){
      case "accept-call": result=session.acceptCall(id);break;
      case "change-view": {
        const mode=viewModes.get(id)==="first"?"third":"first";viewModes.set(id,mode);onView(id,mode);return {ok:true,mode};
      }
      case "exit":
        if(!world.canExit?.(id,s.unit.id))return {ok:false,error:"Cannot leave apparatus here"};
        result=session.leaveUnit(id);if(result.ok)world.exitUnit?.(id,s.unit.id);break;
      case "board":
        if(!world.canBoard?.(id,s.unit.id,target))return {ok:false,error:"Move beside your crew's apparatus"};
        result=session.boardUnit(id,target??p.seat);if(result.ok)world.boardUnit?.(id,s.unit.id,session.snapshot().players.find(q=>q.id===id).seat);break;
      case "interact": {
        // Never trust a remote "task complete" value. Resolve the game
        // interaction/range from the host's current character and world state.
        const completed=world.interact?.({id,target,crew:s});
        if(completed?.taskId&&completed.confirmed===true)result=session.finishTask(id,completed.taskId,{worldConfirmed:true});
        else return {ok:false,error:"No available interaction"};
        break;
      }
      case "next-duty": result=["responding","transport","returning"].includes(s.phase)?session.arrive(id):session.advance(id);break;
      case "swap-driver": result=session.swapDriver(id,target);break;
      case "lights": result=session.setWarning(id,{lights:!s.unit.lights});break;
      case "siren": result=session.setWarning(id,{siren:!s.unit.siren});break;
      case "radio": world.radio?.(id,s.call);result={ok:true};break;
      default:return {ok:false,error:"Unknown crew action"};
    }
    if(result?.ok)world.syncCrew?.(session.snapshot());
    return result;
  }
  function render(width,height){
    if(closed||!renderer||!cameraFor)return;
    const slots=typeof localSlots==="function"?localSlots():localSlots??session.snapshot().players.filter(p=>!p.device?.startsWith("nearby:")).map(p=>p.id);
    if(!slots.length)return;
    const cameras=slots.map(id=>cameraFor(id,viewModes.get(id)??"third"));
    const viewports=crewViewports(width,height,cameras.length,{twoLayout:layout});
    renderCrewViews({renderer,scene,cameras,viewports,beforeView:i=>world.beforeView?.(slots[i]),afterView:i=>world.afterView?.(slots[i])});
  }
  function suspend(){router?.releaseAll();session.disarmAll();remote.clear();}
  function close(){suspend();closed=true;}
  return {tick,render,intent,remoteInput,suspend,close};
}
