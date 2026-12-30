const $=id=>document.getElementById(id);
export function controls({playing,net,prefs,pause,back,home,nudge,launch,pull,select,wake}){
  const keys=new Set(),pointers=new Map(),taps=new Set();
  const flipper={ShiftLeft:'left',ArrowLeft:'left',ShiftRight:'right',ArrowRight:'right'};
  const nudges={KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  let last=[],tilted=false,armed=false,shake=0,armedLaunch=false;
  function reset(){keys.clear();taps.clear();pointers.clear();tilted=false;armedLaunch=false;armed=false}
  function buttons(){
    const root=$('shade').hidden?$('home'):$('panel');
    return [...root.querySelectorAll('button:not([disabled]),select,input,summary')].filter(b=>b.getClientRects().length);
  }
  function nav(i){
    const a=buttons(),pos=a.indexOf(document.activeElement);
    if(!a.length)return;
    a[pos<0?0:(pos+i+a.length)%a.length].focus();
  }
  function press(){
    const focus=document.activeElement;
    if(buttons().includes(focus)){
      if(focus.tagName==='SELECT'){focus.selectedIndex=(focus.selectedIndex+1)%focus.length;focus.dispatchEvent(new Event('change'))}
      else focus.click();
    }else if(home())$('play').click();
    else buttons()[0]?.click();
  }
  window.addEventListener('keydown',e=>{
    if(net.visible||e.metaKey||e.altKey||e.ctrlKey)return;
    const k=e.code||e.key;
    if(k==='Escape'){e.preventDefault();if(!e.repeat)back();return}
    if(!playing()){
      if(e.target.matches?.('input,select')&&!['Escape'].includes(k))return;
      if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(k)){
        e.preventDefault();
        if(home()&&['ArrowLeft','ArrowRight'].includes(k)){select(k==='ArrowLeft'?-1:1);$('play').focus({preventScroll:true})}
        else nav(['ArrowLeft','ArrowUp'].includes(k)?-1:1);
      }
      if(k==='Enter'||k==='Space'){e.preventDefault();if(!e.repeat)press()}
      return;
    }
    if(!flipper[k]&&!nudges[k]&&!['Space','Enter','KeyP'].includes(k))return;
    e.preventDefault();if(e.repeat)return;keys.add(k);
    if(k==='KeyP')pause();
    if(k==='Space'||k==='Enter'){wake();armedLaunch=pull()}
    if(flipper[k])taps.add(flipper[k]);
    if(nudges[k])nudge(...nudges[k]);
  });
  window.addEventListener('keyup',e=>{
    const key=e.code||e.key;
    if(keys.has(key)&&(key==='Space'||key==='Enter')&&armedLaunch&&playing())launch();
    keys.delete(key);
  });
  const pad=$('game');
  pad.addEventListener('pointerdown',e=>{
    if(!playing()||e.target.closest('#pause'))return;
    e.preventDefault();wake();pad.setPointerCapture(e.pointerId);
    const rect=$('field').getBoundingClientRect();
    const isLaunch=pull()&&(e.target.id==='launch'||(e.clientX>rect.left+.83*rect.width&&e.clientX<rect.right&&e.clientY>rect.top+.57*rect.height));
    if(isLaunch)armedLaunch=true;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,side:e.clientX<innerWidth/2?'left':'right',plunger:isLaunch,power:true});
  });
  pad.addEventListener('pointermove',e=>{
    const p=pointers.get(e.pointerId);if(!p||!playing())return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(p.plunger){if(Math.abs(dy)>3)p.power=Math.max(.025,Math.min(1,dy/Math.max(45,innerHeight*.12)))}
    else if(!p.nudged&&Math.hypot(dx,dy)>35){p.nudged=true;nudge(dx/36,dy/36)}
  });
  function end(e){
    const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
    if(p?.plunger&&e.type==='pointerup'&&armedLaunch&&playing())launch();
    if(p?.plunger&&e.type!=='pointerup'&&playing())pause();
  }
  for(const k of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(k,end);
  window.addEventListener('devicemotion',e=>{
    const a=e.acceleration;
    if(!a||!prefs.motion||!playing()||performance.now()-shake<550||Math.hypot(a.x,a.y)<11)return;
    shake=performance.now();nudge(a.x/10,-a.y/10);
  });
  window.addEventListener('gamepaddisconnected',()=>{if(playing())pause();reset()});
  function read(){
    // Preserve a quick press even if the key came up between animation frames.
    const held={left:taps.has('left'),right:taps.has('right'),pull:keys.has('Space')||keys.has('Enter')};
    taps.clear();
    for(const key of keys)if(flipper[key])held[flipper[key]]=true;
    for(const p of pointers.values())if(p.plunger)held.pull=p.power;else held[p.side]=true;
    if(held.pull)armedLaunch=false;
    let pad;
    try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false)}catch{}
    if(!pad||net.visible){last=[];return held}
    const d=pad.buttons.map(b=>!!b?.pressed||b?.value>.2),edge=i=>d[i]&&!last[i];
    if(!armed){armed=!d.some(Boolean)&&!pad.axes.some(x=>Math.abs(x)>.35);last=d;return held}
    if(edge(1)||edge(9)){back();last=d;return {}}
    if(!playing()){
      if(edge(0))press();
      else if(edge(12)||edge(13))nav(edge(12)?-1:1);
      else if(edge(14)||edge(15)){
        const dir=edge(14)?-1:1,a=document.activeElement;
        if(home()){select(dir);$('play').focus({preventScroll:true})}
        else if(a?.type==='range'){if(dir===1)a.stepUp();else a.stepDown();a.dispatchEvent(new Event('input'))}
        else nav(dir);
      }
    }else{
      // Standard gamepads map L2/LT and R2/RT to button indices 6 and 7.
      held.left||=!!(d[6]||d[4]||d[14]);
      held.right||=!!(d[7]||d[5]||d[15]);
      if(edge(0)){wake();launch()}
      const [x,y,,stick]=pad.axes;
      if(Math.hypot(x,y)>.72){if(!tilted)nudge(x,y);tilted=true}else tilted=false;
      if(stick>.12)held.pull=stick;
    }
    last=d;return held;
  }
  return {read,reset};
}
