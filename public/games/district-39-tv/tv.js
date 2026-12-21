(() => {
  'use strict';
  const page=location.pathname.split('/').pop().split('.')[0]||'index';
  const game=page==='game',hub=page==='index', turns=page==='turns';
  if(game)window.district39TV=true;
  document.documentElement.classList.add('tv-'+(hub?'home':page));
  const q=(s,root=document)=>root.querySelector(s);
  const open=()=>q('dialog[id^="tv-"][open]')||q('#ss-phone[open]')||q('#te-lab[open]')||[...document.querySelectorAll('dialog[open]')].pop();
  const activeControl=()=>document.activeElement?.shadowRoot?.activeElement||document.activeElement||document.body;
  const controls=root=>[...root.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary')]
    .filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'&&!x.closest('[inert]')&&x.getAttribute('aria-disabled')!=='true');
  const code={13:'Enter',23:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',41:'Enter',166:'Back',461:'Back',10009:'Back',27:'Back'};
  const simulated=new WeakSet(),returnFocus=new WeakMap(),held=new Map();
  const targetOrigin=location.protocol==='https:'?location.origin:'*';
  let nativeBack,ready=false,selected='',host=null,foreground=true,quick=null;
  let padFrame=0,device=null,armed=false,previous='',nextRepeat=0,lastSample=null;
  function dispatch(key,type='keydown',repeat=false,target=activeControl(),shiftKey=false){
    const ev=new KeyboardEvent(type,{key,code:key.length===1?(/\d/.test(key)?'Digit'+key:'Key'+key.toUpperCase()):key,bubbles:true,cancelable:true,composed:true,repeat,shiftKey});
    simulated.add(ev);
    const unhandled=target.dispatchEvent(ev);
    // Synthetic Enter has no browser default. Only supply a click when
    // the underlying game's own handler did not already handle the key.
    if(unhandled&&key==='Enter'&&type==='keydown'&&!repeat&&target===activeControl()&&
       target.matches('button:not(:disabled),a[href],summary'))target.click();
    return unhandled;
  }
  function tap(key,shiftKey=false){
    dispatch(key,'keydown',false,activeControl(),shiftKey);
    dispatch(key,'keyup',false,activeControl(),shiftKey);
  }
  function focus(x){if(!x)return;x.focus({preventScroll:true});x.scrollIntoView({block:'nearest',inline:'nearest'})}
  function click(x){if(x)x.click()}
  function nav(root,key){
    if(hub&&root===document&&window.district39MissionNav?.(key))return;
    const items=controls(root),old=activeControl(),i=items.indexOf(old);
    if(!items.length)return;
    if(key==='Enter'){click(i<0?items[0]:old);return}
    // A text-only dialog (Turn Practice help) may have just a Close button.
    // Scrolling the panel keeps the rest of the instructions reachable.
    if(items.length===1&&root.tagName==='DIALOG'&&root.scrollHeight>root.clientHeight&&
       (key==='ArrowDown'||key==='ArrowUp')){
      root.scrollTop+=(key==='ArrowDown'?1:-1)*Math.max(1,root.clientHeight*.65);return;
    }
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
  function phoneArrow(d,key,e){
    // Let the in-game phone handle its own maps, radios and page controls.
    // A five-way remote has no Tab key, so mirror the pad's sequential focus
    // movement on ordinary screens, including inside the phone's shadow tree.
    if(!dispatch(key,e.type,e.repeat)||e.type!=='keydown')return;
    const root=d.id==='te-lab'?d.firstElementChild?.shadowRoot:d;
    if(!root)return;
    const old=activeControl(),items=controls(root),i=items.indexOf(old);
    if(!items.length)return;
    if((old.type==='range'||old.tagName==='SELECT')&&['ArrowLeft','ArrowRight'].includes(key))return nav(root,key);
    const step=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
    focus(i<0?items.find(el=>el.closest('.screen'))||items[0]:items[(i+step+items.length)%items.length]);
  }
  function release(){
    for(const key of held.values())dispatch(key,'keyup');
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
    if(d?.id==='district39-rescue-player'||d?.id==='d39-med-player')return nativeBack();
    if(d?.id==='tv-player'){cabinetList();return true}
    if(d?.id.startsWith('tv-')){dismiss(d);return true}
    if(hub){
      // The shared hub routes Back at the root to game.html. A TV needs
      // its platform exit there. The visible title link still opens Play.
      if((d||!q('#lessons')?.hidden)&&nativeBack?.())return true;
      // webOSTV.js can provide the system Home / Exit UI. Never show our
      // confirmation on top of it. Standalone webOS builds use window.close
      // after the player confirms the custom dialog, per LG's Back guide.
      if(location.protocol==='file:'&&typeof window.webOS?.platformBack==='function'){
        window.webOS.platformBack();return true;
      }
      show(q('#tv-exit'));return true;
    }
    if(game){
      // Fire interiors use OK to act and all four arrows to move. Back
      // dismisses an open task list first, otherwise offer the extra keys.
      if(d?.id==='call-scene'&&q('#fire-commands #fr-tasks',d)?.hidden){
        specialActions(d);return true;
      }
      if(d?.id==='menu'){tap('Escape');return true}
      if(d?.id==='ss-duty'){tap('Escape');return true}
      if(d?.id==='d39-arcade')return nativeBack();
      if(d){tap('Escape');return true}
      // This also returns from station interiors and activities without opening Pause over them.
      return nativeBack?.()||false;
    }
    return nativeBack?nativeBack():false;
  }
  // A single D-pad can operate both sticks in turn. Use the original engine
  // actions so the remote and a paired controller play the same simulation.
  const specialPanel=()=>q('#uas,#rescue,#ladder-panel:not([hidden])');
  function specialKey(panel,key){
    const mode=panel.dataset.tvMode;
    if(mode==='altitude')return {ArrowUp:' ',ArrowDown:'Shift',ArrowLeft:'q',ArrowRight:'e'}[key];
    if(mode==='rear')return {ArrowUp:'w',ArrowDown:' ',ArrowLeft:'q',ArrowRight:'e'}[key];
    if(mode==='reach')return {ArrowUp:'e',ArrowDown:'q'}[key];
    if(panel.id==='uas'&&mode!=='camera')return {ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[key];
  }
  function specialActions(panel){
    const ladder=panel.id==='ladder-panel',drone=panel.id==='uas',tiller=document.body.classList.contains('tiller-drive');
    const fire=panel.id==='call-scene';
    const choices=[];
    const add=(label,action)=>choices.push([label,action]);
    const mode=(label,id)=>add(label,()=>{panel.dataset.tvMode=id});
    const command=(label,id)=>add(label,()=>click(q('[data-act="'+id+'"]',panel)));
    let hint;
    if(fire){
      // Reuse the mounted game buttons so the scene owns task availability,
      // scoring and exit. Keep Exit in the last column when PPA is unavailable.
      const commands=q('#fire-commands button',panel),ppa=q('#fr-ppa',panel);
      const available=b=>b?.isConnected&&!b.disabled&&!b.closest('[hidden]');
      const offer=(label,b)=>add(label,()=>{
        if(open()===panel&&commands?.isConnected&&available(b))b.click();
      });
      hint='Back to resume. OK performs the current action in the scene.';
      offer('Commands',commands);
      if(available(ppa)){
        offer('PPA · +5s',ppa);
        hint+=' PPA adds fire and five seconds in this game.';
      }else add('Resume');
      offer('Exit scene',q('#cs-leave',panel));
    }else if(drone){
      hint='Move with the arrows. In Lift / turn, Up and Down change height. In Tilt / zoom, Left and Right zoom.';
      command(q('[data-act="take"]',panel).textContent,'take');
      mode('Move','move');mode('Lift / turn','altitude');
      mode('Tilt / zoom','camera');add('Camera',()=>tap('v'));command('Look down / level','snap');
      command('Hover','hold');command('Return','rth');command('Flight mode','mode');
      command('Search','drill');command('Pin','pin');command('Plan route','plan');
      command('Tools','kit');add('Resume');command('Leave','exit');
    }else if(ladder){
      hint='Left and Right rotate. Choose Elevation or Reach for the Up and Down arrows.';
      mode('Elevation','elevation');mode('Reach','reach');
      for(const [label,id] of [['Auto aim','aim'],['Target','target'],['Camera','camera'],['Climb','climb'],['Stow','stow']]){
        const target=q('[data-lift="'+id+'"]',panel);
        if(target&&!target.hidden&&!target.disabled)add(label,()=>target.click());
      }
      add('Resume');
    }else{
      hint=tiller?'Drive with the arrows. In Rear axle, Left and Right steer the back or adjust ladder height. Down brakes.':
        'Start the engine. Choose Lift / turn to change height and heading, or Move to fly and bank with the arrows.';
      mode(tiller?'Drive':'Move','move');mode(tiller?'Rear axle':'Lift / turn',tiller?'rear':'altitude');
      for(const b of panel.querySelectorAll('button[data-tap]')){
        if(!b.hidden&&!b.disabled)add(q('span',b).textContent,()=>b.click());
      }
      if(tiller)for(const [label,key] of [['Lights','l'],['Siren','y'],['Tone','x']])add(label,()=>tap(key));
      add('Resume');
    }
    q('h2',quick).textContent=fire?'Fire scene':drone?'Drone controls':ladder?'Ladder 3919':panel.getAttribute('aria-label');
    q('p',quick).textContent=hint;
    const grid=q('div',quick);grid.replaceChildren();
    for(const [label,act] of choices){
      const b=document.createElement('button');b.textContent=label;
      b.onclick=()=>{dismiss(quick);if(panel.isConnected)act?.()};
      grid.appendChild(b);
    }
    show(quick,null,fire?q('canvas',panel):document.activeElement);activity(false);
  }
  function droneMenu(panel,key){
    const old=activeControl();
    if(old.tagName==='CANVAS'){
      // Place a waypoint, then offer the route controls. Select the map
      // again to pan or add another point.
      dispatch(key);
      if(key==='Enter')focus(q('[data-cmd="in"]',panel));
      return;
    }
    if((old.type==='range'||old.tagName==='SELECT')&&['ArrowLeft','ArrowRight'].includes(key))return nav(panel,key);
    const items=controls(panel);
    const map=q('canvas[tabindex]',panel);
    if(map)items.splice(1,0,map);
    if(!items.length)return;
    if(key==='Enter'){if(items.includes(old))click(old);return}
    const step=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
    const i=items.indexOf(old);focus(i<0?items[0]:items[(i+step+items.length)%items.length]);
  }
  function actions(){
    const dlg=quick=document.createElement('dialog');dlg.id='tv-actions';dlg.setAttribute('aria-labelledby','tv-action-title');
    dlg.innerHTML='<h2 id="tv-action-title"></h2><p></p><div></div>';
    document.body.appendChild(dlg);
  }
  function driveActions(dlg){
    q('h2',dlg).textContent='Quick controls';
    const foot=document.body.classList.contains('on-foot');
    const moves=foot&&q('#foot-moves:not([hidden])');
    q('p',dlg).textContent=foot?'Up or Down to walk, Left or Right to turn.':'Up for gas, Down to brake or reverse, Left and Right to steer.';
    // Use the same encounter target as the touch prompt. At a dock,
    // boarding and fishing must remain two distinct remote actions.
    const cue=q('#road-hint:not([hidden]) #road-near');
    // At a parked bay F steps out. Keep the station action separate from
    // Walk and let an incident or a contextual prompt take priority.
    const station=!foot&&!cue&&!q('#rescue-action:not([hidden])')&&q('#ss-enter:not([hidden])');
    const cast=q('#cast-line:not([hidden])');
    const walk=q('#walk:not([hidden])');
    const tools=foot?[...moves?.querySelectorAll('button:not([hidden])')||[]]
      .map(button=>[button.querySelector('span').textContent,'',button]).concat([['Find rig','c']]):
      [['Lights','2',q('#lights')],['Siren','r'],['Tone','t']];
    const equipment=!foot&&q('#field-action:not([hidden])');
    if(equipment&&equipment.getClientRects().length)tools.push([equipment.textContent,'',equipment]);
    const commands=[['Resume',''],['Interact','f',cue||station],cast?['Cast line','f',cast]:['Walk / ride','f',walk],
      ...tools,['Camera','v'],['Vehicles','o'],['Pause','Escape'],['Dispatch','5'],['Phone','8'],
      ['Apparatus','m',null,true],['Map','m'],['Recover','Backspace'],['Vehicle menu','u'],['Home','home']];
    q('div',dlg).replaceChildren();
    for(const [name,key,target,shift] of commands){
      const b=document.createElement('button');b.textContent=name;
      if(name==='Interact')b.id='tv-interact';
      if(target)b.disabled=target.disabled;
      b.onclick=()=>{
        dismiss(dlg);
        if(target){if(!target.hidden&&!target.disabled)target.click()}
        else if(key==='home')location.replace('index.html');
        else if(key)tap(key,shift);
      };
      q('div',dlg).appendChild(b);
    }
    const label=cue||station||q('#rescue-action:not([hidden]) b')||q('#playground:not([hidden]) #playLabel');
    const action=q('#tv-interact');
    action.textContent=station?station.textContent.split('  ·')[0]:label?.textContent.replace(/^(?:OK|E|F) · | · (?:E|F|OK)$/g,'')||'Interact';
    return label?action:null;
  }
  function showActions(){
    const panel=specialPanel();
    if(panel)return specialActions(panel);
    show(quick,driveActions(quick));activity(false);
  }
  function onKey(e){
    if(!ready||simulated.has(e)||(!e.isTrusted&&e.key==='Escape'&&!e.keyCode)||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=code[e.keyCode]||({Escape:'Back',GoBack:'Back',BrowserBack:'Back',Return:'Enter',Select:'Enter',OK:'Enter'}[e.key])||e.key;
    if(quick?.open&&/^[cp]$/i.test(key)&&q('#call-scene[open] #fire-commands')){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(!['Back','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(key))return;
    const consume=()=>{e.preventDefault();e.stopImmediatePropagation()};
    if(!foreground||document.hidden){consume();return}
    // Some TV key events are consumed here before the game's keyboard
    // reader can see them. A real remote takes the HUD back from an idle pad.
    if(game&&e.type==='keydown'&&!e.repeat&&(e.isTrusted||e.keyCode&&e.key==='Unidentified'))
      window.dispatchEvent(new CustomEvent('district39remote'));
    if(e.type==='keydown'&&e.repeat&&(key==='Enter'||key==='Back')){consume();return}
    // The embedded Rescue Shift owns regular arrows and gamepad input.
    if(page==='rescue-shift'&&!open()){
      if(e.key!==key||key==='Back'){consume();dispatch(key==='Back'?'Escape':key,e.type,e.repeat)}
      return;
    }
    if(key==='Back'){
      consume();if(e.type==='keydown'&&!e.repeat)back();return;
    }
    const d=open();
    if(game&&!d?.id.startsWith('tv-')){
      if(!d){
        const tray=q('#uas-plan:not([hidden]),#uas [data-u="tray"]:not([hidden])');
        if(tray){consume();if(e.type==='keydown')droneMenu(tray,key);return}
      }
      const current=activeControl(),press=e.type==='keydown';
      // A TV sends OK as Enter, including numeric key codes. A checkbox
      // normally activates on Space. Consume both halves to toggle just once.
      if(key==='Enter'&&current.matches('input[type=checkbox]:not(:disabled)')){
        consume();if(press)current.click();return;
      }
      if(d?.id==='menu'&&d.querySelector('.atlas-frame canvas')){
        if(current.matches('.atlas-frame canvas')&&key==='Enter'){
          consume();
          if(press){
            tap('Enter');
            focus(q('[data-at=pin]:not(:disabled),[data-at=start]:not(:disabled)',d)||q('[data-at=in]',d));
          }
          return;
        }
        if(current.matches('[data-at=pin],[data-at=start]')&&key==='ArrowUp'){
          consume();if(press)focus(q('.atlas-frame canvas',d));return;
        }
      }
      // Arrows keep walking normally. OK opens the game's own station
      // action picker, whose Resume and Back keep the player's position.
      if(d?.id==='ss-visit'&&key==='Enter'){
        consume();
        if(press){
          release();
          const retry=q('#ss-retry:not([hidden])',d);
          if(retry)retry.click();else tap('p');
        }
        return;
      }
      if(d?.id==='ss-roster'){
        consume();
        if(press){
          const items=controls(d),i=items.indexOf(current);
          if(key==='Enter')click(items[i]||items[0]);
          else if(items.length)focus(items[(i+(['ArrowLeft','ArrowUp'].includes(key)?-1:1)+items.length)%items.length]);
        }
        return;
      }
      if((d?.id==='te-lab'||d?.id==='ss-phone')&&key.startsWith('Arrow')){
        consume();phoneArrow(d,key,e);return;
      }
      if(d?.id==='menu'&&activeControl().matches('input,select')&&
         (key==='ArrowUp'||key==='ArrowDown'||activeControl().matches('input[type=range],select'))){
        // Ordinary keyboard input keeps arrows in a text field. A remote
        // needs to leave that field and reach the destinations below it.
        consume();dispatch(key,e.type,e.repeat,d);return;
      }
      // Recent web releases have a non-dialog title / local-play layer.
      // Its own reader owns OK and directions, just as the duty panel does.
      if(!d&&key==='Enter'&&!q('#d39-launch:not([hidden])')){
        consume();if(e.type==='keydown')showActions();return;
      }
      if(d?.id==='d39-arcade'&&key==='Enter'){
        consume();
        if(e.type==='keydown'){
          const frame=q('iframe',d);
          if(frame)frame.focus();else nav(d,key);
        }
        return;
      }
      // The air route has no steering axis. Map horizontal keys to altitude
      // while its Lift and Lower buttons exist. Keep the original binding
      // through keyup even if the handoff closes the scene during a hold.
      let mapped=held.get(key);
      if(e.type==='keyup'){
        if(!held.delete(key)){consume();return}
      }else if(!e.repeat){
        const flight=d?.id==='call-scene'&&q('#cs-keys [data-keypress="q"]',d);
        const panel=!d&&specialPanel();
        mapped=panel?specialKey(panel,key)||key:
          flight&&key==='ArrowRight'?'PageUp':flight&&key==='ArrowLeft'?'PageDown':key;
        held.set(key,mapped);
      }else if(!mapped){consume();return}
      if(e.key!==mapped||e.code!==mapped){consume();dispatch(mapped,e.type,e.repeat);return}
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
    if(page!=='rescue-shift'&&!padFrame&&foreground&&!document.hidden&&(!game||quick?.open)&&navigator.getGamepads)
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
    // Some TVs continue polling while a system dialog has focus. Ignore
    // those presses and require neutral on return. A focused game iframe
    // still counts as focus inside this document.
    if(document.hasFocus?.()===false)return resetPad();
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
    // Synchronize Magic Remote focus with the highlighted target, so OK
    // operates the control under the pointer. Never move the viewport on
    // hover or steal focus from gameplay merely because a page loaded.
    let pointerTarget=null;
    document.addEventListener('mousemove',event=>{
      if(!foreground||document.hidden||!ready||!event.isTrusted)return;
      const target=event.target.closest?.('button:not(:disabled),a[href],summary,select:not(:disabled),input:not(:disabled)');
      if(!target||target.closest('[inert],[aria-disabled="true"]')){pointerTarget=null;return}
      if(target===pointerTarget&&target===activeControl())return;
      pointerTarget=target;
      if(target!==activeControl())target.focus({preventScroll:true});
    },{passive:true});
    if(hub){
      q('#tv-help').onclick=()=>show(q('#tv-guide'));
      q('#tv-arcade').onclick=cabinetList;
      q('#tv-leave').onclick=cabinetList;
      for(const btn of document.querySelectorAll('[data-slug]'))btn.onclick=()=>launch(btn);
      for(const btn of document.querySelectorAll('[data-dismiss]'))btn.onclick=()=>dismiss(btn.closest('dialog'));
      q('#tv-yes').onclick=()=>{
        if(window.tizen?.application)return window.tizen.application.getCurrentApplication().exit();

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
    // A Ten-Eight overlay can take focus without blurring the TV window.
    // Drop held directions on both transitions, including altitude keys.
    if(game)window.addEventListener('street-phone-change',()=>{release();resetPad()});
    window.addEventListener('focus',()=>{if(quick?.open)activity(false);poll()});
    window.addEventListener('gamepadconnected',()=>{resetPad();if(quick?.open)activity(false);poll()});
    window.addEventListener('gamepaddisconnected',resetPad);
    poll();
  });
})();
