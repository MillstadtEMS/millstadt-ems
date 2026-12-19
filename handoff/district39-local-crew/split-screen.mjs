// One shared world and renderer, independently addressed cameras.
// Rectangles use bottom-left WebGL coordinates; UI can use the derived top.
export function crewViewports(width,height,count,{twoLayout="stacked"}={}){
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<4||height<4||!Number.isInteger(count)||count<1||count>4)throw RangeError("Invalid screen or player count");
  const w=Math.floor(width/2),h=Math.floor(height/2);
  const rects=count===1?[[0,0,width,height]]:count===2?(twoLayout==="side-by-side"?[[0,0,w,height],[w,0,width-w,height]]:[[0,h,width,height-h],[0,0,width,h]]):count===3?[[0,h,width,height-h],[0,0,w,h],[w,0,width-w,h]]:[[0,h,w,height-h],[w,h,width-w,height-h],[0,0,w,h],[w,0,width-w,h]];
  return rects.map(([x,y,width,height],i)=>({slot:i+1,x,y,width,height,aspect:width/height}));
}

export function renderCrewViews({renderer,scene,cameras,viewports,beforeView,afterView}){
  if(cameras.length!==viewports.length)throw Error("Each player requires an independent camera");
  const savedAuto=renderer.autoClear;
  renderer.autoClear=false;renderer.setScissorTest(true);
  try{
    for(let i=0;i<viewports.length;i++){
      const r=viewports[i],camera=cameras[i];
      if(!camera)throw Error("Missing local player camera "+r.slot);
      renderer.setViewport(r.x,r.y,r.width,r.height);
      renderer.setScissor(r.x,r.y,r.width,r.height);
      camera.aspect=r.aspect;camera.updateProjectionMatrix?.();
      beforeView?.(i,camera);
      try{renderer.clear(true,true,true);renderer.render(scene,camera);}
      finally{afterView?.(i,camera);}
    }
  }finally{
    renderer.setScissorTest(false);renderer.autoClear=savedAuto;
    const w=Math.max(...viewports.map(r=>r.x+r.width)),h=Math.max(...viewports.map(r=>r.y+r.height));
    renderer.setViewport(0,0,w,h);
  }
}

// Use one existing input-reader instance per player. A controller is bound to
// exactly one slot; no use of "first active gamepad" across all cameras.
export function createLocalInputRouter({session,makeReader,readGamepads=()=>navigator.getGamepads?.()??[],readKeyboard=()=>({}),readTouch=()=>({})}){
  const readers=new Map(),connected=new Map(),devices=new Map();
  const neutral=i=>!(Number(i.gas)>.06||Number(i.reverse)>.06||Math.abs(Number(i.steer)||0)>.10||i.brake);
  function sample(){
    const result=new Map();
    for(const p of session.snapshot().players){
      if(devices.get(p.id)!==p.device){devices.set(p.id,p.device);connected.delete(p.id);readers.delete(p.id);}
      if(!p.device)continue;
      let value;
      if(p.device.startsWith("pad:")){
        const index=Number(p.device.slice(4)),pad=Array.from(readGamepads()).find(q=>q&&q.index===index&&q.connected!==false&&q.mapping==="standard");
        const has=Boolean(pad);
        if(connected.has(p.id)&&connected.get(p.id)!==has){session.setConnected(p.id,has);readers.delete(p.id);}
        if(!connected.has(p.id)&&p.connected!==has)session.setConnected(p.id,has);
        connected.set(p.id,has);
        if(!pad)continue;
        if(!readers.has(p.id))readers.set(p.id,makeReader());
        value=readers.get(p.id).read([pad],undefined);
      }else if(p.device==="keyboard")value=readKeyboard(p.slot);
      else if(p.device.startsWith("touch:"))value=readTouch(Number(p.device.slice(6)));
      else continue; // nearby peers enter the host through the network adapter
      if(!value)continue;
      const current=session.snapshot().players.find(q=>q.id===p.id);
      if(!current.armed){if(neutral(value)&&value.ready!==false)session.arm(p.id,true);else continue;}
      if(value.ready===false)continue;
      result.set(p.id,value);
    }
    return result;
  }
  function releaseAll(){for(const r of readers.values())r.disarm?.();session.disarmAll();}
  return {sample,releaseAll};
}
