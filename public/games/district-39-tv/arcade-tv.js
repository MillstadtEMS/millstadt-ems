// Frame-level remote support. The original keyboard and Gamepad API handlers
// remain authoritative during gameplay. Only fill gaps for the five-way remote.
(() => {
  'use strict';
  const slug=location.pathname.split('/').pop().split('.')[0];
  const jump=slug==='scene-safe'||slug==='stand-clear';
  const epi=slug==='epi-route',escape=slug==='escape-the-ambulance';
  const keys={13:'Enter',23:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',41:'Enter',166:'Back',461:'Back',10009:'Back',27:'Back'};
  const injected=new WeakSet(),held=new Map();
  let visible=true,padFrame=0,previous='wait';
  function relay(e,key,code){
    const next=new KeyboardEvent(e.type,{key,code,repeat:e.repeat,cancelable:true,bubbles:true});
    injected.add(next);
    const target=document.activeElement||document.body;
    const unhandled=target.dispatchEvent(next);
    // A remapped numeric OK has no default browser click. Some cabinets
    // deliberately leave Enter to a focused button (e.g. The Q Word).
    if(unhandled&&key==='Enter'&&e.type==='keydown'&&!e.repeat&&target===document.activeElement&&
       target.matches('button:not(:disabled),a[href]'))target.click();
  }
  function reset(){
    for(const [key,code] of held.values())relay({type:'keyup'},key,code);
    held.clear();previous='wait';
  }
  const controls=(root=document)=>Array.from(root.querySelectorAll('button:not(:disabled),a[href]')).filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden'&&!b.closest('[inert]'));
  function input(e){
    if(injected.has(e)||e.metaKey||e.altKey||e.ctrlKey)return;
    const key=keys[e.keyCode]||({GoBack:'Back',BrowserBack:'Back',Escape:'Back',Return:'Enter',Select:'Enter',OK:'Enter'}[e.key])||e.key;
    const eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
    if(!visible||document.hidden){eat();return}
    if(key==='Back'){
      eat();
      if(e.type==='keydown'&&!e.repeat&&parent!==window){
        reset();
        parent.postMessage('district39:exit',location.protocol==='https:'?location.origin:'*');
      }
      return;
    }
    if(key!=='Enter'&&!key?.startsWith('Arrow'))return;
    // Preserve each physical key's original mapping until release, even if
    // a race finishes, a pause opens or the app is suspended in between.
    if(e.type==='keyup'){
      const pair=held.get(key);held.delete(key);
      if(!pair){eat();return}
      if(pair[0]!==e.key||pair[1]!==e.code){eat();relay(e,...pair)}
      return;
    }
    if(e.repeat&&(!held.has(key)||key==='Enter')){eat();return}
    function remap(value,code){
      eat();held.set(key,[value,code]);relay(e,value,code);
    }
    const active=document.activeElement;
    if(slug==='siren-run'){
      const screen=document.querySelector('[data-game=siren-run]')?.dataset.screen;
      // Siren Run uses Right for gas, Left for brake and Space for jump.
      // Up duplicates gas on keyboards. Give remotes a way to jump instead.
      if(screen==='drive'&&key==='ArrowUp')return remap(' ','Space');
      if(screen&&screen!=='drive'&&!(screen==='home'&&(key==='ArrowLeft'||key==='ArrowRight'))){
        const items=controls(document.querySelector('[role=dialog]')||document);
        const preferred=items.find(b=>b.hasAttribute('data-nav')&&/^(drive|resume|retry)$/i.test(b.textContent.trim()));
        const start=items.includes(active)?active:preferred||items[0];
        if(start){
          eat();
          if(key==='Enter')start.click();
          else items[(items.indexOf(start)+(/Left|Up/.test(key)?-1:1)+items.length)%items.length].focus();
          return;
        }
      }
    }
    if(epi||escape||jump){
      const modal=document.querySelector('dialog[open],[role=dialog]');
      const items=controls(modal||document);
      const preferred=items.find(b=>b.matches('[data-play],[data-first]'))||
        items.find(b=>/^(play|start|go|resume|continue|play again|try again)$/i.test(b.innerText.trim()));
      if(escape&&key==='Enter'&&(items.includes(active)||preferred)){
        eat();if(!e.repeat)(items.includes(active)?active:preferred).click();return;
      }
      if((epi||jump)&&(preferred||modal)&&items.length){
        const primary=preferred||items[0],start=items.includes(active)?active:primary;
        eat();
        if(key==='Enter'){if(!e.repeat)start.click()}
        else items[(items.indexOf(start)+(/Left|Up/.test(key)?-1:1)+items.length)%items.length].focus();
        return;
      }
    }
    if(jump&&key==='Enter'){
      if(active?.tagName==='BUTTON')active.blur();
      return remap(' ','Space');
    }
    if(epi&&(key==='ArrowUp'||key==='ArrowDown')){
      return remap(key==='ArrowUp'?'q':'e',key==='ArrowUp'?'KeyQ':'KeyE');
    }
    if(epi&&key==='Enter'&&active?.tagName==='BUTTON')active.blur();
    if(slug==='kart-rush'&&key==='Enter'&&document.body.dataset.page==='race'&&!document.querySelector('#modal:not([hidden])')){
      return remap('e','KeyE');
    }
    if(key!==e.key||key!==e.code)return remap(key,key);
    held.set(key,[key,key]);
  }
  window.addEventListener('keydown',input,true);
  window.addEventListener('keyup',input,true);
  if(escape){
    // Escape the Ambulance starts its own reader at mount or on connection.
    // A held launch button can temporarily mask an already connected pad at
    // mount. Wake that reader once the parent forwards a neutral sample.
    let connected=false;
    window.addEventListener('gamepadconnected',()=>{connected=true});
    window.addEventListener('message',e=>{
      if(connected||!visible||document.hidden||parent===window||e.source!==parent||
         (location.protocol==='https:'&&e.origin!==location.origin))return;
      const sample=e.data?.d39pad;
      if(!Array.isArray(sample)||sample.length!==21||!sample.every(v=>Number.isFinite(v)&&Math.abs(v)<=.25))return;
      let pad;
      try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false&&p.mapping==='standard')}
      catch{return}
      if(pad)window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:pad}));
    });
  }
  // These two keyboard-only games lack a Gamepad reader. Use their original
  // key actions. Every other cabinet already owns and polls its controller.
  function poll(){
    if(jump&&visible&&!document.hidden&&!padFrame&&navigator.getGamepads)
      padFrame=requestAnimationFrame(read);
  }
  function read(){
    padFrame=0;
    if(!visible||document.hidden)return;
    let pad;
    try{pad=Array.from(navigator.getGamepads()||[]).find(p=>p&&p.connected!==false&&p.mapping==='standard')}
    catch{return}
    // frame.js intentionally returns no native pad until A is released.
    // Continue checking even when this is the frame's first observation.
    poll();
    if(!pad){previous='wait';return}
    const down=i=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>=.5;
    const key=down(1)?'Back':down(0)?'Enter':
      down(14)||pad.axes[0]<-.55?'ArrowLeft':down(15)||pad.axes[0]>.55?'ArrowRight':
      down(12)||pad.axes[1]<-.55?'ArrowUp':down(13)||pad.axes[1]>.55?'ArrowDown':'';
    if(key&&!previous){
      for(const type of ['keydown','keyup'])
        (document.activeElement||document.body).dispatchEvent(new KeyboardEvent(type,{key,code:key,bubbles:true,cancelable:true}));
    }
    previous=key;
  }
  window.addEventListener('district39lifecycle',event=>{
    visible=event.detail?.active!==false;reset();poll();
  });
  window.addEventListener('blur',reset);
  window.addEventListener('pagehide',reset);
  window.addEventListener('gamepaddisconnected',reset);
  document.addEventListener('visibilitychange',()=>{reset();poll()});
  document.addEventListener('DOMContentLoaded',()=>{
    poll();
    const style=document.createElement('style');
    style.textContent='button:focus-visible,a:focus-visible{outline:4px solid #ffe15b!important;outline-offset:2px!important;box-shadow:0 0 0 6px #09304e!important}';
    document.head.appendChild(style);
  });
})();
