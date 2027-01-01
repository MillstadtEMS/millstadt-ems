import {paintTower,towerBadge} from './tower.js';
import {cupRivals,setCupRound,prizes} from './cup.js';
import {sweater} from './sweater.js';
import {Match,STEP,clamp} from './sim.js';
import {Arena,kit,markers,numberColor,crestURL,endView} from './art.js';
import {Controls,readPads,controller} from './controls.js';
import {Sound} from './audio.js';
import {createArena,arenaCredit} from './arena-audio.js';
import {mixer} from './mixer.js';

const teams=window.CODE3_TEAMS, cabinet=!!window.CODE3_CABINET;
const $=q=>document.querySelector(q),main=$('main'),hud=$('#hud'),canvas=$('#ice'),sound=new Sound(createArena('ice'));
const mix=mixer(sound,arenaCredit);
const icons={
  cup:'M5 3h14v6a7 7 0 0 1-14 0z M5 5H2v3q0 5 5 5 M19 5h3v3q0 5-5 5 M12 16v5m-5 0h10',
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
const toggle=()=>button('audio',svg(sound.enabled?'sound':'mute')+(sound.enabled?'Sound':'Muted'));
mix.panel.addEventListener('close',()=>{
  const button=main.querySelector('[data-do="audio"]');
  if(button)button.innerHTML=svg(sound.enabled?'sound':'mute')+(sound.enabled?'Sound':'Muted');
});
const panel=(title,body,back='back')=>'<div class="panel"><div class="backdrop">'+poster+'</div><div class="top">'+button(back,svg('left')+' Back')+insignia+toggle()+'</div><h2>'+title+'</h2>'+body+'</div>';
const controls=new Controls(()=>screen==='play',pause,menuKey);
const labels=['Home','Away','Alt'];
const levels=['Rookie','Pro'];
const difficultyHint=level=>level?'Faster rivals with glove contests.':'Slower rivals, easier shots, no glove contests.';
let quickLevel=0;
let screen='menu',lineup=[0,1],uniform=[0,1],count=1,arena,match,lastId=0,disposed=false;
let previous='menu',elapsed=0,room,link,remote={},incoming,round=0,seenRound=-1,waiting=false,lanError='';
let voiceEnd=0,connected=0,active=true,camera=0;
const views=['Action','Wide'];
let cameraNotice=0,cup=null,classic=null;
const sessionStars=[0,0];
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
  // Closing a dialog posts an asynchronous event. End the sample now so
  // an immediate resume cannot inherit the preview's queued stop timer.
  sound.endPreview();
  if(mix.panel.open)mix.panel.close();
  if(value==='play'&&!sound.running)sound.start();
  if(value!=='play'&&value!=='final'&&sound.running)sound.stop();
  screen=document.body.dataset.screen=value;
  controls.reset();main.hidden=value==='play';hud.hidden=!['play','pause','hold'].includes(value);
  main.innerHTML=html;main.scrollTop=0;
  const logo=main.querySelector('.tower');
  if(logo){
    const paint=()=>paintTower(logo.getContext('2d'),0,0,logo.width);
    paint();
    if(document.fonts?.check&&!document.fonts.check('italic 900 33px Turbo'))document.fonts.ready.then(()=>{if(logo.isConnected)paint()});
  }
  for(const img of main.querySelectorAll('.insignia,.poster img')){
    img.onerror=()=>{if(img.classList.contains('insignia'))img.replaceWith('Millstadt EMS');else img.remove()};
  }
  if(value==='play')elapsed=0;
}
function home(){
  if(classic){({lineup,uniform,count}=classic);classic=null;cup=null}
  document.body.classList.remove('family');
  leave();match=null;incoming=null;
  screenTo('menu','<div class="home">'+poster+'<div class="top">'+brand+'<div class="pickerTop">'+(window.iceRoom?'':button('exit',svg('left')+' Arcade'))+' '+toggle()+'</div></div>'+
    '<div class="titleArt"><h1 aria-label="Code 3 Ice" class="wordmark"><b>Code <em>3</em></b><strong>Ice</strong></h1>'+towerBadge()+'</div>'+
    '<div class="actions">'+button('setup','Quick match '+svg('arrow'),'primary')+
    button('cup',svg('cup')+' Tower Cup <span>3 × 39 SEC</span>','option tournament')+
    '<div class="links">'+(cabinet?'':button('lan','LAN play '+svg('lan'),'option'))+button('help','Controls '+svg('pad'),'option')+'</div></div>'+
    '<div class="bottom"><span><i class="stripe"></i>Millstadt, IL &nbsp; / &nbsp; 3 on 3 hockey</span><span id="controllers">1–4 players</span></div></div>');
}
function cupSetup(){
  if(!cup){
    classic={lineup,uniform,count};
    lineup=[lineup[0],0];count=1;uniform=[0,1];
    cup={round:0,level:0,stars:0};
  }
  if(cup.home!==lineup[0]){
    cup.home=lineup[0];cup.round=0;cup.stars=0;
    cup.rivals=cupRivals(teams,cup.home);
  }
  const t=teams[cup.home];
  const path=cup.rivals.map((idx,n)=>{
    const club=teams[idx];
    return '<li><span>'+(n+1)+'</span><img alt="" src="'+crestURL(club)+'">'+club.name+'</li>';
  }).join('');
  const best=sessionStars[cup.level];
  screenTo('cup',panel('Tower <em>Cup</em>',
    '<div class="cupBoard"><div class="cupArt">'+towerBadge()+'<strong>Millstadt</strong><span>Illinois</span></div>'+
    '<div class="ladder"><div class="eyebrow">Your team · Solo</div><div class="name">'+
      button('swap-0',svg('left'),'prev')+'<strong>'+t.name+'</strong>'+button('swap-1',svg('right'),'next')+'</div>'+
    '<ol>'+path+'</ol>'+picker(levels,cup.level,'level')+
    '<p>'+difficultyHint(cup.level)+'</p></div></div>'+
    '<p class="cupHint">Win three 39-second games. Earn bonus stars for a shutout and three passes.'+(best?' &nbsp; Best '+best+'/9 ★':'')+'</p>'+
    button('start','Play round 1 '+svg('arrow'),'primary')));
  for(const el of main.querySelectorAll('.ladder img'))el.onerror=()=>{el.hidden=true};
  for(const el of main.querySelectorAll('[data-do^="swap"]'))el.setAttribute('aria-label',el.classList.contains('prev')?'Previous team':'Next team');
}
function cupEnd(v,line){
  const won=v.winner===0,complete=won&&cup.round===2;
  const stars=prizes(v);
  if(won)cup.stars+=stars.filter(([,earned])=>earned).length;
  sessionStars[cup.level]=Math.max(sessionStars[cup.level],cup.stars);
  const action=complete?'Play again':won?'Next round':'Retry round';
  const prompt=complete?'Tower Cup champions':won?'Up next · '+teams[cup.rivals[cup.round+1]].name:'Try again · Keep your stars';
  screenTo('final',panel(complete?'Cup <em>won!</em>':'Round '+(cup.round+1)+' <em>'+(won?'won!':'lost')+'</em>',
    '<div class="cupResult">'+towerBadge()+'<strong>'+names()[0].name+' &nbsp; '+v.score.join(' – ')+' &nbsp; '+names()[1].name+'</strong>'+
      '<div class="stars">'+stars.map(([name,earned])=>'<span class="'+(earned&&won?'earned':'')+'"><b>'+(earned&&won?'★':'☆')+'</b>'+name+'</span>').join('')+'</div>'+
      '<p>'+prompt+' &nbsp; / &nbsp; '+cup.stars+' of 9 stars</p></div>'+
      '<div class="row">'+button(complete?'again':won?'advance':'start',action,'primary')+button('quit','Main menu','option')+'</div><p class="winCall" role="status"></p>'));
  $('.winCall').textContent=line||'';
}
function help(){
  previous=screen;
  screenTo('help',panel('How to <em>play</em>','<div class="prose"><table><thead><tr><th>Action</th><th>P1</th><th>P2</th><th>Pad / stick</th></tr></thead><tbody>'+
    [['Skate & aim','WASD','Arrows','Left stick / D-pad'],['Shoot / check / mash','Space','Enter','A / ✕ / 1 · Stick flick'],['Pass / switch','E or X','R Shift','B / ○ / 2 · LT'],['Turbo','Shift or Z','/','RT / RB / LB / 5'],['Deke','Q or C','.','X / □ / 3'],['Start fight','F',',','Y / △ / 4'],['Pause','Esc','P','Start / 10'],['Camera','V','V','View / 9']].map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+
    '</tbody></table><p><b>Home attacks '+attack(0)+'.</b> Steer toward either post to aim. Flick the right stick or tap shoot. Pass and tap shoot before the puck arrives for a one-timer.</p>'+
    '<p><b>Rookie</b> gives you time to take the puck and helps aim shots. In Pro or multiplayer, challenge a nearby rival to a glove contest and tap shoot to win. Three unanswered goals set your team on fire.</p>'+
    '<p><b>Tower Cup</b> is a solo run against three local teams. Each win earns a star. Get two more for a shutout and three completed passes. Retry a loss without starting over.</p>'+
    '<p>Quick match has three 3-minute periods. A tie goes to sudden death. P1 and P3 play home. P2 and P4 play away. Press any controller button to connect. Use ↑ ↓ to move, ← → to change teams and Start to play.</p></div>'));
}
function picker(options,selected,action){
  return '<div class="picker">'+options.map((text,i)=>'<button aria-pressed="'+(selected===i)+'" data-do="'+action+'-'+i+'">'+text+'</button>').join('')+'</div>';
}
const attack=(s)=>endView()?(s?'down ↓':'up ↑'):(s?'left ←':'right →');
function setup(selectedSide){
  const current=names(),pads=readPads().length;connected=pads;
  const slots=room?room.slots.length:count;
  const solo=!room&&count===1;
  const first=Math.max(1,count-pads+1);
  const devices=pads?Array.from({length:count},(_,i)=>'P'+(i+1)+' · '+(i+1<first?'Keys':'Pad '+(i+2-first))).join('   /   '):'';
  const info=room?'Room '+room.code+' · '+slots+' of 4 connected':(count>pads+2?'Connect '+(count-pads-2)+' more controller'+(count-pads>3?'s':''):devices||(navigator.getGamepads?'Press a controller button to connect':'Gamepads need a supported browser on HTTPS or localhost'));
  screenTo('setup',panel('Select <em>teams</em>','<div class="versus">'+current.map((t,s)=>{
    const logoColor=kit(t,uniform[s])[0];
    return '<div class="team" style="--accent:'+logoColor+'"><label for="team'+s+'">'+(s?'Away':'Home')+' · '+attack(s)+'</label>'+sweater(t,uniform[s],kit(t,uniform[s]),numberColor(logoColor),s)+
      '<div class="name">'+button('prev-'+s,svg('left'),'prev')+'<select id="team'+s+'" data-side="'+s+'">'+teams.map((item,i)=>'<option value="'+i+'" '+(i===lineup[s]?'selected':'')+'>'+item.name+'</option>').join('')+'</select>'+button('next-'+s,svg('right'),'next')+'</div>'+
      picker(labels,uniform[s],'kit'+s)+'</div>';
  }).join('<b>VS</b>')+'</div><div class="seats">'+(room?'':'<div class="seatGroup"><div class="eyebrow">Players</div>'+picker([1,2,3,4],count-1,'seats')+'</div>')+
    (solo?'<div class="seatGroup difficulty"><div class="eyebrow">Difficulty</div>'+picker(levels,quickLevel,'level')+'</div>':'')+
    '<p>'+(solo?difficultyHint(quickLevel):info)+'</p></div>'+
    '<div class="launch">'+button('start','Drop puck '+svg('arrow'),'primary')+(pads?'<small class="padHelp">↑ ↓ &nbsp; Move &nbsp; · &nbsp; ← → &nbsp; Change &nbsp; · &nbsp; Start &nbsp; Play</small>':'')+'<p id="warning" role="status"></p></div>'));
  for(const e of main.querySelectorAll('[data-logo]')){
    const t=teams.find(item=>item.id===e.dataset.logo),src=crestURL(t);
    if(!src)continue;
    const image=new Image();image.alt=t.name;
    image.onload=()=>{if(e.isConnected)e.replaceChildren(image)};
    image.src=src;
  }
  if(selectedSide!==undefined)$('#warning').textContent=sound.introduce(current,selectedSide);
  for(const el of main.querySelectorAll('select'))el.onchange=()=>{lineup[+el.dataset.side]=+el.value;setup(+el.dataset.side)};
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
      if(!s.view){if(screen!=='lan')lan();return}
      if(s.round!==seenRound){
        lineup=s.lineup;uniform=s.uniform;seenRound=s.round;
        if(!launch(true))return;
      }
      incoming=s.view;
      if(s.paused&&screen==='play'){screenTo('hold',panel('Host <em>paused</em>',button('quit','Leave match')))}
      if(!s.paused&&screen==='hold')screenTo('play');
    }
  },reason=>{leave();match=null;incoming=null;lanError=reason;lan()});
}
function launch(fromNetwork=false){
  if(!room&&count>readPads().length+2){if(!$('#warning'))setup();
    $('#warning').textContent='Press a button on each extra controller or reduce the player count.';return false}
  const rookie=!room&&count===1&&(cup?.level??quickLevel)===0;
  document.body.classList.toggle('family',rookie);
  if(cup)lineup[1]=cup.rivals[cup.round];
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
    if(cup)setCupRound(match,cup.round,cup.level===0);
    else if(rookie)match.setRookie();
  }
  const now=performance.now();
  if(sound.running)sound.stop();
  lastId=0;voiceEnd=now+2450;incoming=null;
  $('#announcer').textContent=sound.begin(names(),now);
  screenTo('play');
  return true;
}
function pause(){
  if(mix.panel.open){mix.panel.close();return}
  if(screen==='play'){
    if(guest()){link?.send({type:'input',input:{x:0,z:0}});screenTo('guestPause',panel('Still <em>live</em>','<p>The host controls the clock.</p><div class="row">'+button('resume','Return','primary')+button('quit','Leave match','option')+'</div>'));return}
    const progress=cup?'<p class="cupPause">Round '+(cup.round+1)+'/3 · '+cup.stars+' stars earned<br>Passes '+Math.min(3,match.totals[0].passes)+'/3 · '+(match.score[1]?'Shutout lost':'Shutout alive')+'</p>':'';
    screenTo('pause',panel('Time <em>out</em>',progress+'<div class="actions">'+button('resume','Resume','primary')+button('camera','Camera · '+views[camera],'option')+button('help','Controls','option')+button('quit','End match','option')+'</div>'));
  }else if(['pause','guestPause'].includes(screen)){
    if(guest()){sound.skip(incoming);lastId=sound.lastId}
    screenTo('play');
  }
}
function end(v,line){
  if(cup)return cupEnd(v,line);
  const t=names();
  const rows=['shots','saves','hits','passes'].map(stat=>'<tr><td>'+v.totals[0][stat]+'</td><td>'+stat.toUpperCase()+'</td><td>'+v.totals[1][stat]+'</td></tr>').join('');
  screenTo('final',panel(t[v.winner].name+' <em>wins</em>','<table class="stats"><tr><th>'+t[0].abbr+'</th><th>Final'+(v.period===4?' · OT':'')+'</th><th>'+t[1].abbr+'</th></tr><tr><td>'+v.score[0]+'</td><td>GOALS</td><td>'+v.score[1]+'</td></tr>'+rows+'</table><div class="row">'+
    (guest()?'':button('start','Rematch','primary'))+button('quit','Main menu','option')+'</div><p class="winCall" role="status"></p>'));
  $('.winCall').textContent=line||'';
}
function back(){
  if(mix.panel.open){mix.panel.close();return}
  if(screen==='help'){if(previous==='pause'){screenTo('play');pause()}else home()}
  else if(screen==='play'||screen==='pause'||screen==='guestPause')pause();
  else if(screen==='menu'){if(cabinet)window.code3Exit?.()}
  else home();
}
function act(id){
  if(!id)return;
  const [cmd,param]=id.split('-'),n=+param;
  switch(cmd){
    case 'audio':mix.open();break;
    case 'exit':
      if(cabinet)window.code3Exit?.();
      // Standalone HTML has no Next router.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      else location.assign('/games');
      break;
    case 'back':back();break;
    case 'setup':setup();break;
    case 'cup':cupSetup();break;
    case 'again':cup.home=-1;cupSetup();break;
    case 'advance':cup.round++;launch();break;
    case 'swap':
      lineup[0]=(lineup[0]+teams.length+(n?1:-1))%teams.length;
      cupSetup();main.querySelector('[data-do="'+id+'"]').focus();break;
    case 'level':
      if(cup){cup.level=n;cupSetup()}
      else{quickLevel=n;setup()}
      main.querySelector('[data-do="'+id+'"]').focus();break;
    case 'seats':count=n+1;setup();break;
    case 'next':case 'prev':
      lineup[n]=(lineup[n]+teams.length+(cmd==='next'?1:-1))%teams.length;
      setup(n);main.querySelector('[data-do="'+id+'"]').focus({preventScroll:true});break;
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
  const rows=(screen==='cup'?['swap-0','level-'+cup.level,'start','back','audio']:['prev-0','kit0-'+uniform[0],'prev-1','kit1-'+uniform[1],'seats-'+(count-1),'level-'+quickLevel,'start','back','audio'])
    .filter(id=>{const el=main.querySelector('[data-do="'+id+'"]');return el&&el.offsetWidth});
  const currentID=current?.dataset?.do?.replace('next-','prev-').replace('swap-1','swap-0');
  let pos=rows.indexOf(currentID);
  if(key==='Enter'&&(pos<0||pos>=rows.indexOf('start')))return false;
  const advance=key==='ArrowDown'||key==='Enter',change=key==='ArrowLeft'||key==='ArrowRight';
  const dir=key==='ArrowLeft'?-1:1;
  if(pos<0)pos=key==='ArrowUp'?rows.indexOf('start'):0;
  else if(!change)pos=(pos+rows.length+(advance?1:-1))%rows.length;
  const cmd=rows[pos];
  let focus=cmd;
  if(change&&cmd==='swap-0'){
    act('swap-'+(dir>0?1:0));
  }else if(change&&cmd.startsWith('prev-')){
    act((dir<0?'prev-':'next-')+cmd.at(-1));
  }else if(change&&/^(level|seats|kit)/.test(cmd)){
    const [id,n]=cmd.split('-'),total=id==='level'?2:id==='seats'?4:3;
    focus=id+'-'+((Number(n)+total+dir)%total);
    act(focus);
  }
  main.querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:false});
  return true;
}
function navigate(key){
  if(mix.panel.open)return mix.navigate(key);
  const buttons=[...main.querySelectorAll('button,a')].filter(el=>el.offsetWidth>0);
  let active=document.activeElement,idx=buttons.indexOf(active);
  if(key==='Escape'){back();return}
  if((screen==='setup'||screen==='cup')&&setupNav(key))return;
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
  if(!mix.panel.open&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'&&e.key!=='Enter'&&e.key!=='Escape'))return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape','Enter'].includes(e.key)){
    e.preventDefault();if(!e.repeat)navigate(e.key);
  }
}
function stamp(sec){
  const t=Math.ceil(sec);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
function scoreboard(v,now){
  const t=names(),name=s=>'<span class="'+(v.fire===s?'hot':'')+'" style="background:'+kit(t[s],uniform[s])[0]+';color:'+numberColor(kit(t[s],uniform[s])[0])+'">'+t[s].abbr+'</span>';
  display($('#score'),name(0)+'<b>'+v.score[0]+'</b><label><i>'+(v.period===4?'OT':cup?'R'+(cup.round+1):'P'+v.period)+'</i>'+stamp(v.time)+'</label><b>'+v.score[1]+'</b>'+name(1));
  $('#score').classList.toggle('clutch',v.period===4||v.period===3&&v.time<=10);
  display($('#power'),Object.entries(v.slots).map(([k,i])=>'<div style="color:'+markers[k]+'">P'+(+k+1)+' <i><b style="background:currentColor;width:'+Math.round(100*v.players[i].energy)+'%"></b></i></div>').join(''));
  $('#roomTag').textContent=now<cameraNotice?views[camera]+' camera':room?room.code+' · P'+(room.slot+1):'';
  for(const e of v.cues)if(e.id>lastId){
    lastId=e.id;arena.effect(e);
  }
  const line=sound.tick(v,now);
  if(line){$('#announcer').textContent=line;voiceEnd=now+2150}
  if(now>voiceEnd)$('#announcer').textContent='';
  let title='',subtitle='';
  if(v.mode==='drop'){
    title=v.period===4?'Sudden death':cup?'Tower Cup · '+(cup.round+1)+'/3':'Face-off';
    subtitle=!room&&count>1?'Home '+attack(0)+'   /   Away '+attack(1):'P'+((room?.slot||0)+1)+'  ·  Attack '+attack((room?.slot||0)%2);
  }
  if(v.mode==='goal'){title=v.fire===v.scorer?'On fire!':'Goal!';subtitle=t[v.scorer].name+'  ·  '+v.score.join(' – ')}
  if(v.mode==='break'){title='End of period '+v.period;subtitle=v.period===3?'Sudden death next':'Next period in '+Math.ceil(v.delay)}
  if(v.mode==='replay'){
    title='Slow motion  /  Replay';
    if(!guest())subtitle='P1 · Shoot to skip';
  }
  if(v.mode==='fight'){
    const [a,b]=v.duel.mash;title='Mash shoot!  '+Math.ceil(v.delay);
    subtitle=t[0].abbr+'  '+a+'  /  '+b+'  '+t[1].abbr;
  }
  if(v.mode==='decision')title=v.duel.result<0?'Draw!':t[v.duel.result].abbr+' takes it!';
  $('#event').className=v.mode;
  display($('#event'),(title?'<h3>'+title+'</h3>':'')+(subtitle?'<p>'+subtitle+'</p>':'')+(v.mode==='fight'?'<div class="meter"><i style="width:'+clamp(50+(v.duel.mash[0]-v.duel.mash[1])*3,2,98)+'%"></i></div>':''));
  const skater=v.slots[room?.slot||0],hasPuck=v.puck.owner===skater,receiving=v.puck.pass===skater;
  const skip=v.mode==='replay'&&!guest();
  display($('[data-key=shoot]'),skip?'Skip':v.duel?'Mash':hasPuck||receiving?'Shoot':'Check');
  display($('[data-key=pass]'),hasPuck?'Pass':'Switch');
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
    if(mix.panel.open)mix.panel.close();
    else if(['play','pause','guestPause'].includes(screen))pause();
    else if(screen==='setup'||screen==='cup')act('start');
    else navigate('Enter');
  }else if(screen==='play'){
    if(view&&!lastButtons.view)switchCamera();
  }else{
    if(screen==='setup'&&pads.length!==connected&&!mix.panel.open)setup();
    for(const [key,pressed] of Object.entries(nav)){
      if(!pressed)continue;
      const repeat=key.startsWith('Arrow')&&(screen==='setup'||mix.panel.open)&&now>repeatAt;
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
  controls.reset();sound.stop();if(screen==='play'&&!guest())pause();
}
// A controller can start a match before the first browser gesture. Retry
// a blocked audio context on the next real keyboard or touch event.
const unlock=()=>{if(sound.running&&sound.ctx?.state!=='running')sound.unlock()};
window.addEventListener('keydown',unlock);
window.addEventListener('pointerdown',unlock);
function wake(){
  if(active&&!disposed&&screen==='play'&&!document.hidden&&guest()){
    sound.skip(incoming);lastId=sound.lastId;sound.start();
  }
}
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
window.addEventListener('pagehide',e=>{sleep();if(room)home();if(!e.persisted&&!disposed)sound.dispose()});
home();requestAnimationFrame(loop);
