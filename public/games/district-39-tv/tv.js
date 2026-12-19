(() => {
  'use strict';
  const page=location.pathname.split('/').pop().split('.')[0]||'index';
  const game=page==='game',hub=page==='index', turns=page==='turns';
  document.documentElement.classList.add('tv-'+(hub?'home':page));
  const q=(s,root=document)=>root.querySelector(s);
  const open=()=>q('dialog[id^="tv-"][open]')||[...document.querySelectorAll('dialog[open]')].pop();
  const controls=root=>[...root.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary')]
    .filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'&&!x.closest('[inert]')&&x.getAttribute('aria-disabled')!=='true');
  const code={13:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',461:'Back',10009:'Back',27:'Back'};
  const simulated=new WeakSet(),returnFocus=new WeakMap(),held=new Set();
  const targetOrigin=location.protocol==='https:'?location.origin:'*';
  let nativeBack,ready=false,selected='',host=null,foreground=true,quick=null;
  let padFrame=0,device=null,armed=false,previous='',nextRepeat=0,lastSample=null;
  function dispatch(key,type='keydown',repeat=false){
    const ev=new KeyboardEvent(type,{key,code:key.length===1?(/\d/.test(key)?'Digit'+key:'Key'+key.toUpperCase()):key,bubbles:true,cancelable:true,repeat});
    simulated.add(ev);
    const target=document.activeElement||document.body;
    const unhandled=target.dispatchEvent(ev);
    // Synthetic Enter has no browser default. Only supply a click when
    // the underlying game's own handler did not already handle the key.
    if(unhandled&&key==='Enter'&&type==='keydown'&&!repeat&&target===document.activeElement&&
       target.matches('button:not(:disabled),a[href],summary'))target.click();
  }
  function tap(key){dispatch(key);dispatch(key,'keyup')}
  function focus(x){if(!x)return;x.focus({preventScroll:true});x.scrollIntoView({block:'nearest',inline:'nearest'})}
  function click(x){if(x)x.click()}
  function nav(root,key){
    const items=controls(root),old=document.activeElement,i=items.indexOf(old);
    if(!items.length)return;
    if(key==='Enter'){click(i<0?items[0]:old);return}
    if(i<0)return focus(items[0]);
    if((old.type==='range'||old.tagName==='SELECT')&&['ArrowLeft','ArrowRight'].includes(key)){
      const step=key==='ArrowLeft'?-1:1;
      if(old.tagName==='SELECT')old.selectedIndex=Math.max(0,Math.min(old.length-1,old.selectedIndex+step));
      else if(step>0)old.stepUp();else old.stepDown();
      for(const type of ['input','change'])old.dispatchEvent(new Event(type,{bubbles:true}));return;
    }
    const sign=(key==='ArrowLeft'||key==='ArrowUp')?-1:1;
    const horiz=key==='ArrowLeft'||key==='ArrowRight';
    const a=old.getBoundingClientRect();
    let best,score=Infinity;
    for(const item of items){
      if(item===old)continue;
      const b=item.getBoundingClientRect();
      const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
      const along=(horiz?dx:dy)*sign,cross=Math.abs(horiz?dy:dx);
      if(along<5||along<cross*.25)continue;
      const cost=along+cross*2.3;
      if(cost<score){score=cost;best=item}
    }
    focus(best||items[(i+sign+items.length)%items.length]);
  }
  function release(){
    for(const key of held)dispatch(key,'keyup');
    held.clear();
  }
  function show(d,target,opener=document.activeElement){
    release();resetPad();
    if(!d.open){returnFocus.set(d,opener);d.showModal()}
    focus(target||controls(d)[0]);poll();
  }
  function dismiss(d){
    d.close();resetPad();
    const opener=returnFocus.get(d);
    if(opener?.isConnected&&opener!==document.body)focus(opener);
    if(d===quick)activity(foreground);
  }
  function cabinetList(){
    const player=q('#tv-player');
    if(player.open)player.close();
    host?.remove();host=null;
    show(q('#tv-list'),q('[data-slug="'+selected+'"]')||q('[data-slug]'),q('#tv-arcade'));
  }
  function launch(button){
    selected=button.dataset.slug;
    q('#tv-list').close();
    const dlg=q('#tv-player');
    q('#tv-playing').textContent=button.querySelector('strong').textContent;
    const frame=document.createElement('iframe');
    frame.title=q('#tv-playing').textContent;frame.allow='gamepad';frame.src='arcade/'+selected+'.html';
    host=frame;
    frame.onload=()=>{if(host===frame){frame.focus();activity(foreground)}};
    dlg.appendChild(frame);show(dlg,frame);
  }
  function activity(active){
    const event=new CustomEvent('district39lifecycle',{detail:{active:active&&!document.hidden&&!quick?.open}});
    simulated.add(event);window.dispatchEvent(event);
  }
  function lifecycle(event){
    if(!simulated.has(event))foreground=event.detail?.active!==false;
    release();resetPad();
    if(host)host.contentWindow?.postMessage({d39activity:foreground&&!document.hidden},targetOrigin);
    // A native foreground notification must not restart the street engine
    // while the TV controls are still up. The overlay has its own pad reader.
    if(quick?.open&&event.detail?.active)event.stopImmediatePropagation();
    poll();
  }
  function back(){
    release();
    const d=open();
    if(d?.id==='tv-player'){cabinetList();return true}
    if(d?.id.startsWith('tv-')){dismiss(d);return true}
    if(hub){
      if(nativeBack?.())return true;
      if(location.protocol==='https:'&&/Android/i.test(navigator.userAgent))return false;
      show(q('#tv-exit'));return true;
    }
    if(game){
      if(d?.id==='menu'){tap('Escape');return true}
      if(d?.id==='ss-duty'){tap('Escape');return true}
      if(d?.id==='d39-arcade')return nativeBack();
      if(d){tap('Escape');return true}
      // This also returns from station interiors and activities without opening Pause over them.
      return nativeBack?.()||false;
    }
    return nativeBack?nativeBack():false;
  }
  function actions(){
    const dlg=quick=document.createElement('dialog');dlg.id='tv-actions';dlg.setAttribute('aria-labelledby','tv-action-title');
    dlg.innerHTML='<h2 id="tv-action-title">Quick controls</h2><p>Up for gas, Down to brake or reverse, Left and Right to steer.</p><div></div>';
    for(const [name,key] of [['Resume',''],['Interact','e'],['Walk / ride','t'],['Lights','q'],['Siren','y'],['Tone','x'],['Camera','1'],['Vehicles','o'],['Pause','p'],['Map','g'],['Recover','r'],['Home','home']]){
      const b=document.createElement('button');b.textContent=name;
      b.onclick=()=>{dismiss(dlg);if(key==='home')location.replace('index.html');else if(key)tap(key)};
      q('div',dlg).appendChild(b);
    }
    document.body.appendChild(dlg);
  }
  function onKey(e){
    if(!ready||simulated.has(e)||(!e.isTrusted&&e.key==='Escape'&&!e.keyCode)||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=code[e.keyCode]||({Escape:'Back',GoBack:'Back',BrowserBack:'Back',Return:'Enter',Select:'Enter',OK:'Enter'}[e.key])||e.key;
    if(!['Back','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(key))return;
    const consume=()=>{e.preventDefault();e.stopImmediatePropagation()};
    if(!foreground||document.hidden){consume();return}
    if(e.type==='keydown'&&e.repeat&&(key==='Enter'||key==='Back')){consume();return}
    if(key==='Back'){
      consume();if(e.type==='keydown'&&!e.repeat)back();return;
    }
    const d=open();
    if(game&&!d?.id.startsWith('tv-')){
      // Recent web releases have a non-dialog title / local-play layer.
      // Its own reader owns OK and directions, just as the duty panel does.
      if(!d&&key==='Enter'&&!q('#d39-launch:not([hidden])')){
        consume();if(e.type==='keydown'){show(quick);activity(false)}return;
      }
      if(d?.id==='d39-arcade'&&key==='Enter'){
        consume();
        if(e.type==='keydown'){
          const frame=q('iframe',d);
          if(frame)frame.focus();else nav(d,key);
        }
        return;
      }
      if(e.type==='keyup'){
        if(!held.delete(key)){consume();return}
      }else if(!e.repeat)held.add(key);
      else if(!held.has(key)){consume();return}
      if(e.key!==key||e.code!==key){consume();dispatch(key,e.type,e.repeat);return}
      // Let the simulation own driving, station duties, cabinets and the pause stack.
      return;
    }
    if(e.type==='keyup'){consume();return}
    consume();
    if(host)return host.focus();
    menuKey(key,d);
  }
  function menuKey(key,d=open()){
    if(key==='Back')return back();
    if(page==='info'&&!d&&['ArrowUp','ArrowDown'].includes(key)){
      const direction=key==='ArrowUp'?-1:1;
      const r=document.activeElement?.getBoundingClientRect();
      if(r&&document.activeElement.tagName==='SUMMARY'&&document.activeElement.parentElement.open&&direction>0&&document.documentElement.scrollHeight>innerHeight+scrollY+1){
        scrollBy(0,innerHeight*.64);return;
      }
      if(direction<0&&scrollY>0&&r&&r.top<0){scrollBy(0,-innerHeight*.64);return}
    }
    nav(d||document,key);
  }
  // One reader for the TV hub, credits, turn practice and quick controls.
  // During an ordinary drive the native game owns the pad and no TV frame runs.
  function poll(){
    if(!padFrame&&foreground&&!document.hidden&&(!game||quick?.open)&&navigator.getGamepads)
      padFrame=requestAnimationFrame(readPad);
  }
  function resetPad(){
    device=null;armed=false;previous='';nextRepeat=0;
    if(lastSample&&host)host.contentWindow?.postMessage({d39pad:null},targetOrigin);
    lastSample=null;
  }
  function forward(pad){
    // The child uses this fallback only when it cannot read a native controller.
    // Forward a normalized standard layout, never the device name or ID.
    const sample=Array.from({length:21},(_,i)=>{
      const b=pad.buttons[i-4];
      return i<4?Math.max(-1,Math.min(1,pad.axes[i]||0)):Math.max(0,Math.min(1,b?.value??(b?.pressed?1:0)));
    });
    if(lastSample&&lastSample.every((n,i)=>n===sample[i]))return;
    host.contentWindow?.postMessage({d39pad:sample},targetOrigin);lastSample=sample;
  }
  function readPad(now){
    padFrame=0;
    if(!foreground||document.hidden||(game&&!quick?.open))return;
    let pad;
    try{pad=Array.from(navigator.getGamepads()||[]).find(p=>p&&p.connected!==false&&p.mapping==='standard')}
    catch{return resetPad()}
    if(!pad)return resetPad();
    poll();
    if(device!==pad.index){resetPad();device=pad.index}
    if(!armed){
      armed=!pad.buttons.some(b=>b?.pressed||b?.value>.2)&&!pad.axes.some(a=>Math.abs(a)>.25);
      if(!armed)return;
    }
    const down=i=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>=.5;
    if(host){
      if(down(4)&&down(5))cabinetList();
      else forward(pad);
      return;
    }
    const x=pad.axes[0]||0,y=pad.axes[1]||0;
    const stick=Math.abs(x)>Math.abs(y)?(x<-.55?'ArrowLeft':x>.55?'ArrowRight':''):
      (y<-.55?'ArrowUp':y>.55?'ArrowDown':'');
    const key=down(1)||down(8)?'Back':down(0)?'Enter':down(12)?'ArrowUp':down(13)?'ArrowDown':
      down(14)?'ArrowLeft':down(15)?'ArrowRight':stick;
    if(!key){previous='';return}
    const repeat=key===previous;
    if(repeat&&(key==='Back'||key==='Enter'||now<nextRepeat))return;
    previous=key;nextRepeat=now+(repeat?150:400);
    menuKey(key);
  }
  for(const type of ['keydown','keyup'])window.addEventListener(type,onKey,true);
  document.addEventListener('DOMContentLoaded',()=>{
    nativeBack=window.district39Back;window.district39Back=back;
    if(hub){
      q('#tv-help').onclick=()=>show(q('#tv-guide'));
      q('#tv-arcade').onclick=cabinetList;
      q('#tv-leave').onclick=cabinetList;
      for(const btn of document.querySelectorAll('[data-slug]'))btn.onclick=()=>launch(btn);
      for(const btn of document.querySelectorAll('[data-dismiss]'))btn.onclick=()=>dismiss(btn.closest('dialog'));
      q('#tv-yes').onclick=()=>{
        if(window.tizen?.application)return window.tizen.application.getCurrentApplication().exit();
        if(window.webOS?.platformBack)return window.webOS.platformBack();
        q('#tv-exit').close();location.replace('/games');
      };
      for(const tile of document.querySelectorAll('button[data-key],#next'))tile.addEventListener('click',()=>{if(q('#lesson').open)focus(q('#choices button'))});
      q('#choices').addEventListener('click',()=>{if(!q('#next').hidden)focus(q('#next'))});
      window.addEventListener('message',e=>{
        if(host&&e.source===host.contentWindow&&e.data==='district39:exit'&&(location.protocol!=='https:'||e.origin===location.origin))cabinetList();
      });
      focus(q('#play'));
    }else if(game)actions();
    else if(turns){
      const refocus=()=>{if(!open()&&(document.activeElement===document.body||document.activeElement.disabled))focus(controls(q('#content'))[0])};
      new MutationObserver(refocus).observe(q('#content'),{subtree:true,childList:true});refocus();
    }else focus(q('nav a'));
    ready=true;
    window.addEventListener('district39lifecycle',lifecycle,true);
    document.addEventListener('visibilitychange',()=>activity(foreground));
    window.addEventListener('pagehide',()=>{foreground=false;activity(false)});
    window.addEventListener('pageshow',e=>{if(e.persisted){foreground=true;activity(true)}});
    window.addEventListener('blur',()=>{release();resetPad()});
    window.addEventListener('focus',()=>{if(quick?.open)activity(false);poll()});
    window.addEventListener('gamepadconnected',()=>{resetPad();if(quick?.open)activity(false);poll()});
    window.addEventListener('gamepaddisconnected',resetPad);
    poll();
  });
})();
