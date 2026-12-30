import {sweater} from './sweater.js';
import {Match,STEP,clamp} from './sim.js';
import {Arena,kit,markers,numberColor,crestURL,endView} from './art.js';
import {Controls,readPads,controller} from './controls.js';
import {Sound} from './audio.js';

const teams=window.CODE3_TEAMS, cabinet=!!window.CODE3_CABINET;
const $=q=>document.querySelector(q),main=$('main'),hud=$('#hud'),canvas=$('#ice'),sound=new Sound();
const icons={
  arrow:'M5 12h14M12 5l7 7-7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
  sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  pad:'M7 5h10q4 0 5 12-1 4-6-1H8q-5 5-6 1Q3 5 7 5z M8 8v5m-2.5-2.5h5m4 1h.2m2.5-2h.2',
  lan:'M8 3h8v6H8z M12 9v4M5 16v-3h14v3 M2 16h6v5H2z M16 16h6v5h-6z'
};
const svg=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[key]+'"/></svg>';
const button=(id,text,cls='small')=>'<button class="'+cls+'" data-do="'+id+'">'+text+'</button>';
const millstadt=teams.find(t=>t.id==='millstadt-ems');
const mark=millstadt&&crestURL(millstadt);
const insignia=mark?'<img class="insignia" src="'+mark+'" alt="Millstadt EMS">':'Millstadt EMS';
const poster='<div class="poster" aria-hidden="true">'+(mark?'<img src="'+mark+'" alt="">':'')+'</div>';
const brand='<div class="brand">'+insignia+'<div>District 39<span>Arcade</span></div></div>';
const mix=$('#mix');
sound.booth.mount($('#levels'));
$('#doneMix').onclick=()=>mix.close();
const toggle=()=>'<span class="mixButtons"><button class="small" data-do="audio" aria-label="Sound '+(sound.enabled?'on':'off')+'">'+
  svg(sound.enabled?'sound':'mute')+'<span>Sound '+(sound.enabled?'on':'off')+'</span></button>'+button('mix','Mix')+'</span>';
const panel=(title,body,back='back')=>'<div class="panel"><div class="backdrop">'+poster+'</div><div class="top">'+button(back,svg('left')+' Back')+insignia+toggle()+'</div><h2>'+title+'</h2>'+body+'</div>';
const controls=new Controls(()=>screen==='play',pause,menuKey);
const labels=['Home','Away','Alt'];
let screen='menu',lineup=[0,1],uniform=[0,1],count=1,arena,match,disposed=false;
let previous='menu',elapsed=0,room,link,remote={},incoming,round=0,seenRound=-1,waiting=false,lanError='';
let voiceEnd=0,connected=0,active=true,camera=0;
const views=['Action','Wide'];
let cameraNotice=0;
function switchCamera(){
  camera=1-camera;
  if(arena)arena.wide=!!camera;
  cameraNotice=performance.now()+1150;
  const el=$('[data-do="camera"]');if(el)el.textContent='Camera · '+views[camera];
}
const guest=()=>room?.slot>0;
const names=()=>lineup.map(i=>teams[i]);
const display=(el,html)=>{if(el._source!==html){el.innerHTML=html;el._source=html}};
function screenTo(value,html=''){
  if(mix.open)mix.close();
  screen=document.body.dataset.screen=value;
  controls.reset();main.hidden=value==='play';hud.hidden=!['play','pause','hold'].includes(value);
  main.innerHTML=html;main.scrollTop=0;
  for(const img of main.querySelectorAll('.insignia,.poster img')){
    img.onerror=()=>{if(img.classList.contains('insignia'))img.replaceWith('Millstadt EMS');else img.remove()};
  }
  if(value==='play')elapsed=0;
}
function home(){
  sound.stop();leave();match=null;incoming=null;
  screenTo('menu','<div class="home">'+poster+'<div class="top">'+brand+'<div class="pickerTop">'+(window.iceRoom?'':button('exit',svg('left')+' Arcade'))+' '+toggle()+'</div></div>'+
    '<h1 aria-label="Code 3 Ice" class="wordmark"><b>Code <em>3</em></b><strong>Ice</strong></h1>'+
    '<div class="actions">'+button('setup','Quick match '+svg('arrow'),'primary')+
    (cabinet?'':button('lan','LAN play '+svg('lan'),'option'))+button('help','Controls '+svg('pad'),'option')+'</div>'+
    '<div class="bottom"><span><i class="stripe"></i>3 on 3 &nbsp; / &nbsp; Arcade hockey</span><span id="controllers">1–4 players</span></div></div>');
}
function help(){
  previous=screen;
  screenTo('help',panel('How to <em>play</em>','<div class="prose"><table><thead><tr><th>Action</th><th>P1</th><th>P2</th><th>Pad / stick</th></tr></thead><tbody>'+
    [['Skate & aim','WASD','Arrows','Left stick / D-pad'],['Shoot / check / mash','Space','Enter','A / ✕ / 1 · Stick flick'],['Pass / switch','E or X','R Shift','B / ○ / 2 · LT'],['Turbo','Shift or Z','/','RT / RB / LB / 5'],['Deke','Q or C','.','X / □ / 3'],['Start fight','F',',','Y / △ / 4'],['Pause','Esc','P','Start / 10'],['Camera','V','V','View / 9']].map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+
    '</tbody></table><p><b>Home attacks '+attack(0)+'.</b> Steer toward either post to aim. Flick the right stick or tap shoot. Pass and tap shoot before the puck arrives for a one-timer.</p>'+
    '<p><b>On defense,</b> turbo into a check near the glass. Start a fight close to a rival and tap shoot to win. Three unanswered goals set your team on fire.</p>'+
    '<p>Three 3-minute periods. A tie goes to sudden death. P1 and P3 play home. P2 and P4 play away. Press any controller button to connect. Use ↑ ↓ to move, ← → to change teams and Start to play.</p></div>'));
}
function picker(options,selected,action){
  return '<div class="picker">'+options.map((text,i)=>'<button aria-pressed="'+(selected===i)+'" data-do="'+action+'-'+i+'">'+text+'</button>').join('')+'</div>';
}
const attack=(s)=>endView()?(s?'down ↓':'up ↑'):(s?'left ←':'right →');
function setup(){
  const current=names(),pads=readPads().length;connected=pads;
  const slots=room?room.slots.length:count;
  const first=Math.max(1,count-pads+1);
  const devices=pads?Array.from({length:count},(_,i)=>'P'+(i+1)+' · '+(i+1<first?'Keys':'Pad '+(i+2-first))).join('   /   '):'';
  const info=room?'Room '+room.code+' · '+slots+' of 4 connected':(count>pads+2?'Connect '+(count-pads-2)+' more controller'+(count-pads>3?'s':''):devices||(navigator.getGamepads?'Press a controller button to connect':'Gamepads need a supported browser on HTTPS or localhost'));
  screenTo('setup',panel('Select <em>teams</em>','<div class="versus">'+current.map((t,s)=>{
    const logoColor=kit(t,uniform[s])[0];
    return '<div class="team" style="--accent:'+logoColor+'"><label for="team'+s+'">'+(s?'Away':'Home')+' · '+attack(s)+'</label>'+sweater(t,uniform[s],kit(t,uniform[s]),numberColor(logoColor),s)+
      '<div class="name">'+button('prev-'+s,svg('left'),'prev')+'<select id="team'+s+'" data-side="'+s+'">'+teams.map((item,i)=>'<option value="'+i+'" '+(i===lineup[s]?'selected':'')+'>'+item.name+'</option>').join('')+'</select>'+button('next-'+s,svg('right'),'next')+'</div>'+
      picker(labels,uniform[s],'kit'+s)+'</div>';
  }).join('<b>VS</b>')+'</div><div class="seats">'+(room?'':'<div class="eyebrow">Players</div>'+picker([1,2,3,4],count-1,'seats'))+'<p>'+info+'</p></div>'+
    '<div class="launch">'+button('start','Drop puck '+svg('arrow'),'primary')+(pads?'<small class="padHelp">↑ ↓ &nbsp; Move &nbsp; · &nbsp; ← → &nbsp; Change &nbsp; · &nbsp; Start &nbsp; Play</small>':'')+'<p id="warning" role="status"></p></div>'));
  for(const e of main.querySelectorAll('[data-logo]')){
    const t=teams.find(item=>item.id===e.dataset.logo),src=crestURL(t);
    if(!src)continue;
    const image=new Image();image.alt=t.name;
    image.onload=()=>{if(e.isConnected)e.replaceChildren(image)};
    image.src=src;
  }
  for(const el of main.querySelectorAll('select'))el.onchange=()=>{lineup[+el.dataset.side]=+el.value;setup()};
  main.querySelectorAll('.name button').forEach((el,i)=>el.setAttribute('aria-label',(i%2?'Next':'Previous')+(i<2?' home':' away')+' team'));
}
function lan(){
  let content;
  if(!window.iceRoom)content='<p><b>Host on a computer.</b> Download and unzip the game. With Node.js 22 or newer installed, open Start-Mac.command or Start-Windows.cmd.</p>'+
    '<p>Open the address shown in that window. Choose LAN play and create a match. Friends on the same Wi-Fi open the network address and enter your six-character code.</p>'+
    '<p class="note">The public HTTPS page can’t connect directly to a plain local socket. Use the local copy on every device. Controllers on other devices may need trusted HTTPS.</p>'+
    '<div class="row"><a href="lan-host.zip" class="primary" download>Download LAN game</a></div>';
  else if(room)content='<h2>'+room.code+'</h2><p class="note">P'+(room.slot+1)+' · '+(room.slot%2?'Away':'Home')+' · '+room.slots.length+' of 4 connected</p><p class="note">Waiting for the host to drop the puck.</p>';
  else content='<div class="row">'+button('create','Host match','primary')+'</div><p class="note">Or join a match on this network</p><div class="row"><input aria-label="Join code" placeholder="CODE" id="code" maxlength="6" spellcheck="false" autocomplete="off">'+button('join','Join','option')+'</div>';
  screenTo('lan',panel('LAN <em>play</em>','<div class="prose">'+content+'<p id="warning" role="alert"></p></div>'));
  $('#warning').textContent=lanError;lanError='';
}
function leave(){link?.close();link=null;room=null;remote={};waiting=false;seenRound=-1}
function connect(code){
  if(waiting)return;
  if(code!==undefined&&!/^[a-z0-9]{6}$/i.test(code.trim())){$('#warning').textContent='Enter the six characters shown by the host.';return}
  waiting=true;$('#warning').textContent='Connecting…';
  link=window.iceRoom(code,e=>{
    if(e.type==='room'){
      room=e;waiting=false;
      for(const k of Object.keys(remote))if(!e.slots.includes(+k))delete remote[k];
      match?.setSlots(room.slots);
      if(['setup','lan'].includes(screen)){if(guest())lan();else setup()}
    }else if(e.type==='input'){
      const previous=remote[e.slot],pressed=previous?.pressed||{};
      for(const key of ['shoot','pass','fight','deke'])if(e.input[key]&&!previous?.[key])pressed[key]=true;
      remote[e.slot]={...e.input,pressed,stamp:performance.now()};
    }
    else if(e.type==='state'&&guest()){
      const s=e.state;
      if(!s.view){if(screen!=='lan'){sound.stop();lan()}return}
      if(s.round!==seenRound){
        lineup=s.lineup;uniform=s.uniform;seenRound=s.round;
        if(!launch(true))return;
        // A guest can join mid-period. Do not replay the previous five plays.
        sound.lastId=s.view.cues.at(-1)?.id??0;
      }
      incoming=s.view;
      if(screen==='guestPause'||document.hidden)sound.lastId=incoming.cues.at(-1)?.id??sound.lastId;
      if(s.paused&&screen==='play'){sound.pause();screenTo('hold',panel('Host <em>paused</em>',button('quit','Leave match')))}
      if(!s.paused&&screen==='hold'){sound.resume();screenTo('play')}
    }
  },reason=>{sound.stop();leave();match=null;incoming=null;lanError=reason;lan()});
}
function launch(fromNetwork=false){
  if(!room&&count>readPads().length+2){if(!$('#warning'))setup();
    $('#warning').textContent='Press a button on each extra controller or reduce the player count.';return false}
  try{
    arena??=new Arena(canvas);
    arena.dress(names(),uniform);
  }catch(error){
    console.error(error);if(room)leave();
    screenTo('error',panel('Rink unavailable','<p>Enable WebGL 2 in this browser to play.</p>'));return false;
  }
  controls.bind(room?1:count,readPads());
  if(!fromNetwork){
    round++;match=new Match(room?.slots||Array.from({length:count},(_,i)=>i));
  }
  incoming=null;screenTo('play');
  $('#announcer').textContent=sound.start(names());
  voiceEnd=performance.now()+4300;
  return true;
}
function pause(){
  if(screen==='play'){
    sound.pause();
    if(guest()){link?.send({type:'input',input:{x:0,z:0}});screenTo('guestPause',panel('Still <em>live</em>','<p>The host controls the clock.</p><div class="row">'+button('resume','Return','primary')+button('quit','Leave match','option')+'</div>'));return}
    screenTo('pause',panel('Time <em>out</em>','<div class="actions">'+button('resume','Resume','primary')+button('camera','Camera · '+views[camera],'option')+button('help','Controls','option')+button('quit','End match','option')+'</div>'));
  }else if(['pause','guestPause'].includes(screen)){sound.resume();screenTo('play')}
}
function end(v,line){
  const t=names();
  const rows=['shots','saves','hits','passes'].map(stat=>'<tr><td>'+v.totals[0][stat]+'</td><td>'+stat.toUpperCase()+'</td><td>'+v.totals[1][stat]+'</td></tr>').join('');
  screenTo('final',panel(t[v.winner].name+' <em>wins</em>','<p id="victoryCall" aria-live="polite"></p><table class="stats"><tr><th>'+t[0].abbr+'</th><th>Final'+(v.period===4?' · OT':'')+'</th><th>'+t[1].abbr+'</th></tr><tr><td>'+v.score[0]+'</td><td>GOALS</td><td>'+v.score[1]+'</td></tr>'+rows+'</table><div class="row">'+
    (guest()?'':button('start','Rematch','primary'))+button('quit','Main menu','option')+'</div>'));
  $('#victoryCall').textContent=line;
}
function back(){
  if(mix.open){mix.close();return}
  if(screen==='help'){if(previous==='pause'){screenTo('play');pause()}else home()}
  else if(screen==='play'||screen==='pause'||screen==='guestPause')pause();
  else if(screen==='menu'){if(cabinet)window.code3Exit?.()}
  else home();
}
function act(id){
  if(!id)return;
  sound.unlock();
  const [cmd,param]=id.split('-'),n=+param;
  switch(cmd){
    case 'audio':
      sound.toggle();$('.mixButtons').outerHTML=toggle();$('[data-do="audio"]').focus();break;
    case 'mix':mix.showModal();break;
    case 'exit':
      if(cabinet)window.code3Exit?.();
      // Standalone HTML has no Next router.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      else location.assign('/games');
      break;
    case 'back':back();break;
    case 'setup':setup();break;
    case 'seats':count=n+1;setup();break;
    case 'next':case 'prev':
      lineup[n]=(lineup[n]+teams.length+(cmd==='next'?1:-1))%teams.length;
      setup();main.querySelector('[data-do="'+id+'"]').focus({preventScroll:true});break;
    case 'kit0':case 'kit1':uniform[+cmd[3]]=n;setup();break;
    case 'start':launch();break;
    case 'help':help();break;
    case 'lan':lan();break;
    case 'create':connect();break;
    case 'join':connect($('#code').value);break;
    case 'resume':pause();break;
    case 'camera':switchCamera();break;
    case 'quit':home();break;
  }
}
main.addEventListener('click',e=>act(e.target.closest('button')?.dataset.do));
$('#pause').onclick=pause;window.district39Back=back;
// Each setup row has one active option. Rebuilds keep focus on that row.
function setupNav(key){
  const current=document.activeElement;
  const rows=['prev-0','kit0-'+uniform[0],'prev-1','kit1-'+uniform[1],'seats-'+(count-1),'start','back','audio','mix']
    .filter(id=>{const el=main.querySelector('[data-do="'+id+'"]');return el&&el.offsetWidth});
  const currentID=current?.dataset?.do?.replace('next-','prev-');
  let pos=rows.indexOf(currentID);
  if(key==='Enter'&&(pos<0||pos>=rows.indexOf('start')))return false;
  const advance=key==='ArrowDown'||key==='Enter',change=key==='ArrowLeft'||key==='ArrowRight';
  const dir=key==='ArrowLeft'?-1:1;
  if(pos<0)pos=key==='ArrowUp'?rows.indexOf('start'):0;
  else if(!change)pos=(pos+rows.length+(advance?1:-1))%rows.length;
  const cmd=rows[pos];
  let focus=cmd;
  if(change&&cmd.startsWith('prev-')){
    act((dir<0?'prev-':'next-')+cmd.at(-1));
  }else if(change&&/^(seats|kit)/.test(cmd)){
    const [id,n]=cmd.split('-'),total=id==='seats'?4:3;
    focus=id+'-'+((Number(n)+total+dir)%total);
    act(focus);
  }
  main.querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:false});
  return true;
}
function mixNav(key){
  if(key==='Escape'||key==='Enter'){mix.close();return}
  const inputs=[...mix.querySelectorAll('input,button')],active=document.activeElement;
  const pos=inputs.indexOf(active);
  if(active.type==='range'&&(key==='ArrowLeft'||key==='ArrowRight')){
    active.value=Number(active.value)+(key==='ArrowRight'?5:-5);
    active.dispatchEvent(new Event('input',{bubbles:true}));return;
  }
  const direction=key==='ArrowUp'||key==='ArrowLeft'?-1:1;
  inputs[(pos+inputs.length+direction)%inputs.length].focus();
}
function navigate(key){
  if(mix.open)return mixNav(key);
  const buttons=[...main.querySelectorAll('button,a')].filter(el=>el.offsetWidth>0);
  let active=document.activeElement,idx=buttons.indexOf(active);
  if(key==='Escape'){back();return}
  if(screen==='setup'&&setupNav(key))return;
  if(key==='Enter'){
    if(active.id==='code')return act('join');
    if(idx!==-1)return active.click();
    return (main.querySelector('.primary')||buttons[0])?.click();
  }
  if(idx===-1){(main.querySelector('.primary')||buttons[0])?.focus();return}
  const d=key==='ArrowUp'||key==='ArrowLeft'?-1:1;
  buttons[(idx+buttons.length+d)%buttons.length]?.focus();
}
window.addEventListener('keydown',e=>{
  if(screen==='play'&&e.code==='KeyV'&&!e.repeat&&!e.metaKey&&!e.ctrlKey)switchCamera();
});
function menuKey(e){
  if(mix.open&&['ArrowUp','ArrowDown','Escape','Enter'].includes(e.key)){
    e.preventDefault();mixNav(e.key);return;
  }
  if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'&&e.key!=='Enter'&&e.key!=='Escape')return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape','Enter'].includes(e.key)){
    e.preventDefault();if(!e.repeat)navigate(e.key);
  }
}
function stamp(sec){
  const t=Math.ceil(sec);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
function scoreboard(v,now){
  const t=names(),name=s=>'<span class="'+(v.fire===s?'hot':'')+'" style="background:'+kit(t[s],uniform[s])[0]+';color:'+numberColor(kit(t[s],uniform[s])[0])+'">'+t[s].abbr+'</span>';
  display($('#score'),name(0)+'<b>'+v.score[0]+'</b><label><i>'+(v.period===4?'OT':'P'+v.period)+'</i>'+stamp(v.time)+'</label><b>'+v.score[1]+'</b>'+name(1));
  display($('#power'),Object.entries(v.slots).map(([k,i])=>'<div style="color:'+markers[k]+'">P'+(+k+1)+' <i><b style="background:currentColor;width:'+Math.round(100*v.players[i].energy)+'%"></b></i></div>').join(''));
  $('#roomTag').textContent=now<cameraNotice?views[camera]+' camera':room?room.code+' · P'+(room.slot+1):'';
  const line=sound.update(v,e=>arena.effect(e));
  if(line){$('#announcer').textContent=line;voiceEnd=now+1900}
  if(now>voiceEnd)$('#announcer').textContent='';
  let title='',subtitle='';
  if(v.mode==='drop'){
    title=v.period===4?'Sudden death':'Face-off';
    subtitle=!room&&count>1?'Home '+attack(0)+'   /   Away '+attack(1):'P'+((room?.slot||0)+1)+'  ·  Attack '+attack((room?.slot||0)%2);
  }
  if(v.mode==='goal'){title=v.fire===v.scorer?'On fire!':'Goal!';subtitle=t[v.scorer].name+'  ·  '+v.score.join(' – ')}
  if(v.mode==='break'){title='End of period '+v.period;subtitle=v.period===3?'Sudden death next':'Next period in '+Math.ceil(v.delay)}
  if(v.mode==='replay')title='Slow motion  /  Replay';
  if(v.mode==='fight'){
    const [a,b]=v.duel.mash;title='Mash shoot!  '+Math.ceil(v.delay);
    subtitle=t[0].abbr+'  '+a+'  /  '+b+'  '+t[1].abbr;
  }
  if(v.mode==='decision')title=v.duel.result<0?'Draw!':t[v.duel.result].abbr+' takes it!';
  $('#event').className=v.mode;
  display($('#event'),(title?'<h3>'+title+'</h3>':'')+(subtitle?'<p>'+subtitle+'</p>':'')+(v.mode==='fight'?'<div class="meter"><i style="width:'+clamp(50+(v.duel.mash[0]-v.duel.mash[1])*3,2,98)+'%"></i></div>':''));
  $('[data-key=shoot]').textContent=v.duel?'Mash':v.players[v.puck.owner]?.side===(room?.slot||0)%2||v.puck.pass>=0?'Shoot':'Check';
  return line;
}
let repeatAt=0;
function menuPads(pads,now){
  const states=pads.map(controller);
  const down=f=>states.some(f);
  const nav={Enter:down(p=>p.shoot),Escape:down(p=>p.pass),ArrowUp:down(p=>p.z<-.55),
    ArrowDown:down(p=>p.z>.55),ArrowLeft:down(p=>p.x<-.55),ArrowRight:down(p=>p.x>.55)};
  const pauseDown=down(p=>p.pause),view=pads.some(p=>p.buttons?.[8]?.pressed);
  if(screen==='menu'){
    const status=$('#controllers');
    display(status,pads.length?svg('pad')+' '+pads.length+' connected · A to select':'1–4 players');
  }
  document.body.classList.toggle('padActive',!!pads.length&&controls.seats[0]!=null);
  if(pauseDown&&!lastButtons.pause){
    if(mix.open)mix.close();
    else if(['play','pause','guestPause'].includes(screen))pause();
    else if(screen==='setup')act('start');
    else navigate('Enter');
  }else if(screen==='play'){
    if(view&&!lastButtons.view)switchCamera();
  }else{
    if(screen==='setup'&&!mix.open&&pads.length!==connected)setup();
    for(const [key,pressed] of Object.entries(nav)){
      if(!pressed)continue;
      const repeat=key.startsWith('Arrow')&&(mix.open||screen==='setup')&&now>repeatAt;
      if(!lastButtons[key]||repeat){
        navigate(key);repeatAt=now+(lastButtons[key]?155:390);
        break;
      }
    }
  }
  lastButtons={...nav,pause:pauseDown,view};
}
let last=performance.now(),sent=0,lastButtons={},lastInput='';
function loop(now){
  if(disposed)return;
  requestAnimationFrame(loop);
  const dt=Math.min(.12,(now-last)/1000);last=now;
  if(!active||document.hidden)return;
  const pads=readPads();
  menuPads(pads,now);
  if(screen==='play'){
    const seats=controls.sync(pads);
    const canSend=now-sent>=11;
    const input=controls.sample(room?1:count,pads,guest()?canSend:elapsed+dt>=STEP,endView());
    if(guest()){
      const next=JSON.stringify(input[0]);
      if(now-sent>130||next!==lastInput&&canSend){link.send({type:'input',input:input[0]});sent=now;lastInput=next}
    }else{
      if(room){
        for(const [key,data] of Object.entries(remote))if(now-data.stamp<450){
          input[key]={...data,...data.pressed};
          if(elapsed+dt>=STEP)data.pressed={};
        }
      }else match.setSlots(seats);
      elapsed+=dt;
      while(elapsed>=STEP){match.step(input);elapsed-=STEP}
    }
    const v=guest()?incoming:match.view();
    if(v){
      arena.render(v,dt);const line=scoreboard(v,now);
      if(v.mode==='final')end(v,line);
    }
  }
  if(room&&!guest()&&now-sent>=48){
    link.send({type:'state',state:{lineup,uniform,round,paused:['pause','help'].includes(screen),view:match?.view()}});
    sent=now;
  }
}
function sleep(){
  controls.reset();
  if(screen==='play'&&!guest())pause();
  else sound.pause();
}
function wake(){if(active&&!document.hidden&&screen==='play')sound.resume()}
window.addEventListener('blur',sleep);
window.addEventListener('focus',wake);
let lastEnd=endView();
window.addEventListener('resize',()=>{
  arena?.resize();
  if(screen==='setup'&&lastEnd!==endView())setup();
  lastEnd=endView();
});
window.addEventListener('district39lifecycle',e=>{active=e.detail.active;if(!active)sleep();else wake()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep();else wake()});
window.addEventListener('district39arcadeexit',()=>{disposed=true;leave();sound.dispose();arena?.dispose()});
window.addEventListener('pagehide',e=>{sleep();if(room)home();if(!e.persisted)sound.dispose()});
home();requestAnimationFrame(loop);
