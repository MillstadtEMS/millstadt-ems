// Apple installs its GameController reader only in the main window. A child
// can still use the system API when available, but never both pads at once.
(()=>{
  if(window.parent===window)return;
  const origin=window.location.origin;
  let readSystem,forwarded=null,active=true,armed=false,installed=false;
  let parentActive=true,frozen=false,disposed=false;
  try{readSystem=navigator.getGamepads?.bind(navigator)}catch{}
  function systemPad(){
    try{
      return Array.from(readSystem?.()||[]).find(p=>p&&p.connected!==false&&p.mapping==='standard');
    }catch{return null}
  }
  function notify(type,pad){
    const event=new Event(type);
    Object.defineProperty(event,'gamepad',{value:pad});
    window.dispatchEvent(event);
  }
  function reset(){
    const old=forwarded;
    forwarded=null;armed=false;
    if(old&&!systemPad())notify('gamepaddisconnected',{...old,connected:false});
  }
  function read(){
    if(!active||document.hidden)return [];
    const native=systemPad();
    if(!native)return forwarded?[forwarded]:[];
    // A selected the game. Wait for release even if this frame can access
    // a controller directly before its first message from the parent.
    if(!armed){
      if(native.buttons.some(b=>b?.pressed||b?.value>.2)||native.axes.some(v=>Math.abs(v)>.25))return [];
      armed=true;
    }
    return [native];
  }
  try{
    Object.defineProperty(navigator,'getGamepads',{value:read,configurable:true});
    installed=true;
  }catch{} // Preserve lifecycle messages if a browser locks the native API.
  function receive(values){
    if(!installed)return;
    if(!active||document.hidden||values===null)return reset();
    if(!Array.isArray(values)||values.length!==21)return;
    for(let i=0;i<21;i++){
      if(!Number.isFinite(values[i])||values[i]<(i<4?-1:0)||values[i]>1)return;
    }
    const connected=!!forwarded;
    forwarded={id:'District 39 controller',index:0,connected:true,mapping:'standard',
      timestamp:performance.now(),axes:values.slice(0,4),
      buttons:values.slice(4).map(value=>({value,pressed:value>=.5,touched:value>0}))};
    if(!connected&&!systemPad())notify('gamepadconnected',forwarded);
  }
  // A failed script still fires the parent iframe's load event. Keep a
  // working host exit if a game cannot start, or loses its rendering context.
  let failed=false;
  function status(ok){
    if(disposed)return;
    failed||=!ok;
    window.parent.postMessage({d39playable:!failed},origin||'*');
  }
  window.addEventListener('error',event=>{
    if(event.target===window||event.target?.tagName==='SCRIPT')status(false);
  },true);
  document.addEventListener('webglcontextlost',()=>status(false),true);
  window.addEventListener('load',()=>status(true),{once:true});
  window.district39ArcadeReady=()=>!failed&&!disposed;
  function activity(){
    const next=parentActive&&!document.hidden&&!frozen&&!disposed;
    if(next===active)return;
    active=next;
    reset();
    window.dispatchEvent(new CustomEvent('district39lifecycle',{detail:{active}}));
  }
  // A rejected web lock or a delayed WebKit permission transition can finish
  // after the host paused. Let the game check the current state at commit time.
  window.district39ArcadeActive=()=>active&&!disposed;
  window.district39ArcadeDispose=()=>{
    if(disposed)return;
    disposed=true;
    activity();
    // Keep references across unmount. The old frame's full-sized backing
    // stores otherwise compete with the next cartridge until collection.
    const surfaces=Array.from(document.querySelectorAll?.('canvas')||[]);
    window.dispatchEvent(new Event('district39arcadeexit'));
    for(const canvas of surfaces){
      // An OffscreenCanvas transferred to a worker cannot be resized here.
      try{canvas.width=1;canvas.height=1}catch{}
    }
  };
  // Custom-scheme documents can have opaque origins. Require this specific
  // parent window in every case and verify the HTTPS origin when available.
  window.addEventListener('message',e=>{
    if(e.source!==window.parent||(origin&&e.origin!==origin))return;
    if(e.data?.d39dispose===true){
      window.district39ArcadeDispose();
      window.parent.postMessage({d39disposed:true},origin||'*');
    }else if(disposed)return;
    else if(typeof e.data?.d39activity==='boolean'){
      parentActive=e.data.d39activity;
      activity();
    }else if(e.data?.d39pad!==undefined)receive(e.data.d39pad);
  });
  function sleep(){frozen=true;activity()}
  function wake(){frozen=false;activity()}
  document.addEventListener('visibilitychange',activity);
  document.addEventListener('freeze',sleep);
  document.addEventListener('resume',wake);
  window.addEventListener('pagehide',event=>{
    if(event.persisted)sleep();
    else window.district39ArcadeDispose();
  });
  window.addEventListener('pageshow',wake);
  activity();
  window.addEventListener('gamepaddisconnected',()=>{forwarded=null;armed=false});
})();
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&e.shiftKey&&!e.repeat){
    e.preventDefault();e.stopImmediatePropagation();
    parent.postMessage("district39:exit",window.location.origin);
  }
},true);

// These two cartridges consume taps and keyboard edges only. The TV remote
// adapter already translates their gamepads, so leave it as the sole reader.
(()=>{
  const file=window.location?.pathname?.split('/').pop();
  if(window.parent===window||!['scene-safe.html','stand-clear.html'].includes(file))return;
  document.addEventListener('DOMContentLoaded',()=>{
    if(document.querySelector('script[src$="arcade-tv.js"]'))return;
    let frame=0,previous=null;
    const active=()=>window.district39ArcadeActive()&&!document.hidden;
    function reset(){
      if(frame)cancelAnimationFrame(frame);
      previous=null;
      frame=active()?requestAnimationFrame(read):0;
    }
    function read(){
      frame=0;
      if(!active())return;
      frame=requestAnimationFrame(read);
      let pad;
      try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard'&&p.connected!==false)}
      catch{previous=null;return}
      if(!pad){previous=null;return}
      const down=i=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>=.5;
      const key=down(1)?'Back':down(9)?'p':down(0)?' ':
        down(14)||pad.axes[0]<-.55?'ArrowLeft':down(15)||pad.axes[0]>.55?'ArrowRight':
        down(12)||pad.axes[1]<-.55?'ArrowUp':down(13)||pad.axes[1]>.55?'ArrowDown':'';
      // A held menu press must not start a game. Allow a left-to-right
      // change on consecutive frames because Stand Clear alternates sides.
      if(previous===null&&key||previous===key)return;
      previous=key;
      if(!key)return;
      if(key==='Back'){window.parent.postMessage("district39:exit",window.location.origin);return}
      const code=key===' '?'Space':key==='p'?'KeyP':key;
      for(const type of ['keydown','keyup'])
        window.dispatchEvent(new KeyboardEvent(type,{key,code,bubbles:true,cancelable:true}));
    }
    window.addEventListener('district39lifecycle',reset);
    window.addEventListener('gamepaddisconnected',reset);
    reset();
  },{once:true});
})();
