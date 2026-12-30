import {draw,drawBall} from './art.js';
import {tables,liveries,labels,achievements,rank,unlocked,record,restore,schedule} from './rules.js';
import {session} from './game.js';
import {machineAudio} from './sound.js';
import {createNetwork} from './network.js';
import {controls} from './controls.js';

const $=id=>document.getElementById(id);
const write=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
const fmt=n=>Math.trunc(n).toLocaleString('en-US');
const art=n=>'./art/'+n+'.webp';
const keys=['music','effects','voices','emergency'],views=['Overhead','Player angle','Follow ball','Competition','Portrait'];
const prefs={music:.5,effects:.7,voices:.72,emergency:.45,slope:6.5,camera:0,motion:false};
let table=0,livery=0,career=restore(),saved=true;
try{
  career=restore(localStorage.getItem('fp-records-v1'));
  const data=JSON.parse(localStorage.getItem('fp-options-v1')||'{}');
  for(const key of keys)if(Number.isFinite(data[key])&&data[key]>=0&&data[key]<=1)prefs[key]=data[key];
  if(Number.isInteger(data.camera)&&views[data.camera])prefs.camera=data.camera;
  if(Number.isFinite(data.slope)&&data.slope>=4&&data.slope<=10)prefs.slope=data.slope;
  if(Number.isInteger(data.table)&&tables[data.table])table=data.table;
  if(Number.isInteger(data.livery)&&liveries[data.livery]&&unlocked(career,data.livery))livery=data.livery;
}catch{saved=false}
function store(){
  try{
    localStorage.setItem('fp-options-v1',JSON.stringify({...prefs,livery,table}));
    localStorage.setItem('fp-records-v1',JSON.stringify(career));saved=true;
  }catch{saved=false}
}
let game,calendar,competition,screen='',clock=0,last=0,disposed=false,dirty='',score=-1,renderAt=-1,active=window.district39ArcadeActive?.()!==false;
const audio=machineAudio(prefs);
const net=createNetwork({start:(i,seed)=>{table=i;start(1,null,seed)},exit:home});
const playing=()=>document.body.dataset.view==='play'&&!screen&&!net.blocked&&!game.done&&active&&!document.hidden;
const input=controls({playing,net,prefs,pause,back,home:()=>!screen&&document.body.dataset.view==='home',
  nudge:(dx,dy)=>game.nudge(dx,dy),launch:()=>{if(playing()&&game.machine.ready)game.machine.launch(.86)},
  pull:()=>game.machine.ready,select:i=>select((table+i+4)%4),wake:audio.open});
const field=$('field'),ctx=field.getContext('2d',{alpha:false}),dmd=$('digits').getContext('2d'),ballCtx=$('marble').getContext('2d');
const artNames=['3935','pumper','police-suv','3926','3919','police-cruiser'];
const card=(action,name,sub='',cls='')=>'<button class="'+cls+'" data-do="'+action+'">'+name+(sub?'<small>'+sub+'</small>':'')+'</button>';
const line=(k,v)=>'<div class="spaced">'+k+'<b>'+v+'</b></div>';
const counts=()=>achievements.filter(a=>career[a.t][a.key]>=a.goal).length;
const modes={day:'Daily challenge',week:'Weekly tournament',month:'Monthly championship'};
const cameras=()=>'<label>Camera<select id="camera">'+views.map((v,i)=>'<option value="'+i+'" '+(prefs.camera===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
function close(){
  screen='';$('shade').hidden=true;$('panel').replaceChildren();input.reset();
  $('home').inert=document.body.dataset.view!=='home';$('game').inert=!$('home').inert;
  last=performance.now();
}
function dialog(id,title,html,allow=true){
  screen=id;input.reset();audio.quiet();$('shade').hidden=false;
  $('home').inert=$('game').inert=true;
  $('panel').innerHTML='<div class="spaced"><small>District 39 &nbsp; / &nbsp; '+tables[table][0]+'</small>'+(allow?card('back','Back','','back'):'')+'</div><h2 id="heading">'+title+'</h2>'+html;
  $('panel').scrollTop=0;
  ($('panel').querySelector('.go')||$('panel').querySelector('button:not(.back)')||$('panel').querySelector('select')||$('panel').querySelector('button'))?.focus({preventScroll:true});
}
function open(id){
  switch(id){
    case 'friends':dialog(id,'Multiplayer',card('wifi','Same Wi-Fi','2–4 devices','go')+'<p>Play head-to-head, take turns, team up or run a bracket.</p><h3>Share this device</h3>'+[2,3,4].map(n=>card('seats'+n,n+' players','Pass after each ball')).join(''));break;
    case 'guide':dialog(id,'How to play','<p>'+tables[table][6]+' Follow the lit arrows in order. Finish two calls or shoot the lock three times for multiball. Ride a ramp during multiball for the jackpot.</p><p>Clear the drop targets to uncover a secret ramp. Three quick nudges tilt the machine. A drain in the first eight seconds gets one save.</p>'+line('Touch','Tap either half to flip')+line('Launch','Pull down and release')+line('Nudge','Swipe in any direction')+line('Flippers','← / → or left / right Shift')+line('Plunger','Hold Space and release')+line('Nudge','A / D or ↑ / ↓')+line('Pause','Escape')+line('Left flipper','L2 / LT or D-pad ←')+line('Right flipper','R2 / RT or D-pad →')+line('Launch','Right stick or A / ×')+line('Nudge','Left stick')+line('Pause / back','Start / B')+'<p>First shot bonus on this table</p><h3>'+labels[['bumper','target','spinner','lock'][table]]+'</h3>');break;
    case 'events':{
      calendar=schedule();
      dialog(id,'Challenges','<p>'+calendar.special+' · '+labels[calendar.eventShot].toLowerCase()+' for 390 extra points. Each contest uses a set draw and slope. Best scores stay on this device.</p>'+Object.entries(modes).map(([k,title])=>card(k,title,'Best · '+fmt(career[table][k][0]===calendar[k]?career[table][k][1]:0))).join(''));break;
    }
    case 'career':{
      const a=career[table],n=counts();
      dialog(id,rank(n)+' · '+n+'/100','<small>Best on this device</small>'+tables.map(([name],i)=>line(name,fmt(career[i].best))).join('')+'<h3>'+tables[table][0]+'</h3>'+line('Games played',a.games)+line('Career score',fmt(a.score))+line('Missions',a.unique+' / 25')+line('Challenge coins',a.coins+' / 5')+line('Jackpots',a.jackpots)+line('Best combo',a.combo+'×')+line('Special event hits',a.event)+'<details><summary>Table achievements</summary>'+achievements.filter(b=>b.t===table).map(b=>line(b.name.split(' · ')[1],(a[b.key]>=b.goal?'✓ ':'')+Math.min(a[b.key],b.goal)+' / '+b.goal+' '+({unique:'different missions',best:'points',skills:'skill shots',multi:'multiballs',bank:'banks',secret:'secret ramps',extras:'extra balls'}[b.key]||b.key))).join('')+'</details>'+(!saved?'<p>Storage unavailable. Records last until this page closes.</p>':''));break;
    }
    case 'settings':{
      dialog(id,'Settings',cameras()+'<label>Table slope &nbsp; <output>'+prefs.slope+'°</output><input data-pref="slope" type="range" min="4" max="10" step=".5" value="'+prefs.slope+'" '+(game&&document.body.dataset.view==='play'?'disabled':'')+'></label>'+keys.map((k,i)=>'<label>'+['Music','Mechanisms','Voices','Emergency effects'][i]+' <output>'+Math.round(prefs[k]*100)+'%</output><input data-pref="'+k+'" type="range" min="0" max="1" step=".01" value="'+prefs[k]+'"></label>').join('')+(window.DeviceMotionEvent?'<label><input type="checkbox" id="motion" '+(prefs.motion?'checked':'')+'> Motion nudging</label>':'')+card('back','Done'));
      $('camera').onchange=e=>{prefs.camera=Number(e.target.value);store()};
      for(const range of $('panel').querySelectorAll('[data-pref]'))range.oninput=()=>{
        const key=range.dataset.pref;prefs[key]=Number(range.value);
        range.previousElementSibling.textContent=key==='slope'?range.value+'°':Math.round(range.value*100)+'%';store()
      };
      if($('motion'))$('motion').onchange=async e=>{
        try{prefs.motion=e.target.checked&&(!DeviceMotionEvent.requestPermission||await DeviceMotionEvent.requestPermission()==='granted')}catch{prefs.motion=false}
        e.target.checked=prefs.motion;
      };
      break;
    }
    case 'rig':dialog(id,'Choose a ball',liveries.map((name,i)=>{
      const ok=unlocked(career,i);
      return '<button class="pick" data-do="rig'+i+'" '+(ok?'':'disabled')+'><img alt="" src="'+art(artNames[i])+'"><span>'+name+(ok?'':'<small>Finish a '+tables[i-3][0]+' mission</small>')+'</span></button>'
    }).join(''));break;
  }
}
function back(){
  if(screen==='paused'){resume();return}
  if(screen==='pass'){resume();return}
  if(screen==='end'){home();return}
  if(screen){close();if(document.body.dataset.view==='play')pause();else $('play').focus({preventScroll:true});return}
  if(playing())pause();else if(!net.visible)exit();
}
function exit(){
  if(window.district39Back)return window.district39Back();
  location.assign('/games');
}
function resume(){close();audio.open()}
function pause(){
  if(screen||document.body.dataset.view!=='play'||game.done)return;
  dialog('paused','Paused',line(game.state.mission,game.state.hint)+card('resume','Resume','','go')+card('settings','Settings')+card('guide','How to play')+card('quit',net.active?'Leave match':'End game'),false);
}
function home(){
  audio.quiet();document.body.dataset.view='home';close();select(table,false);
}
function select(i,change=true){
  table=i;if(change)livery=i===3?0:i;
  document.documentElement.style.setProperty('--hot',tables[i][4]);
  [...$('tables').children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  write('color',liveries[livery]);write('play','Play '+tables[i][0]);
  game=session({table,seed:39,count:1,slope:prefs.slope,calendar:schedule(),audio});
  dirty='';score=-1;store();
}
function turn(){
  dirty='';
  if(game.roster.length>1)dialog('pass','Player '+(game.turn+1),line('Ball',game.p.ball+' / 3')+line('Score',fmt(game.p.score))+card('resume','Ready','','go'),false);
}
function finish(g){
  const old=career[table].best,previous=counts(),locked=liveries.map((_,i)=>unlocked(career,i));
  for(const p of g.roster)record(career,table,p,calendar,competition);
  store();audio.quiet();
  if(net.active){net.update(g.p.score,3,true);return}
  const rows=g.roster.map((p,i)=>({tag:'Player '+(i+1),score:p.score})).sort((a,b)=>b.score-a.score);
  const newHigh=rows[0].score>old;
  const title=rows.length>1?(rows[0].score===rows[1].score?'Tie game':rows[0].tag+' wins'):newHigh?'New high score':'Game over';
  dialog('end',title,rows.map(r=>line(r.tag,fmt(r.score))).join('')+line('Missions completed',g.roster.reduce((n,p)=>n+p.cleared.length,0))+line('New achievements',counts()-previous)+liveries.map((l,i)=>!locked[i]&&unlocked(career,i)?'<p>Unlocked '+l+'</p>':'').join('')+card('again','Play again','','go')+card('home','Choose table'),false);
  if(newHigh){audio.open();audio.say('announcer',6)}
}
function start(count=1,period=null,roomSeed){
  document.body.dataset.view='play';close();audio.open();audio.fx('coin');
  calendar=schedule();competition=period;
  const seed=roomSeed??(period?calendar[period]*39+table:Math.floor(Math.random()*4294967295));
  document.documentElement.style.setProperty('--hot',tables[table][4]);
  game=session({table,count,seed,slope:period||net.active?6.5:prefs.slope,calendar,audio,onTurn:turn,onEnd:finish});
  score=-1;dirty='';
  $('unit').src=art(artNames[livery]);write('unitName',liveries[livery]);write('title',tables[table][0]);
  write('jackpot',tables[table][3]+' jackpot');write('event',period?modes[period]:calendar.special);
  write('special',labels[calendar.eventShot]+' +390');
  audio.say('dispatch',table);
  document.activeElement?.blur();
}
$('tables').innerHTML=tables.map(([name,dept,,,color,rig],i)=>'<button data-table="'+i+'" style="--c:'+color+'"><img src="'+art(rig)+'" alt=""><span><small>'+dept+'</small><b>'+name+'</b></span></button>').join('');
$('play').onclick=()=>start();$('color').onclick=()=>open('rig');$('marble').onclick=$('color').onclick;
$('exit').onclick=exit;$('pause').onclick=pause;
document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b||net.visible)return;
  const {table:i,open:id,do:a}=b.dataset;
  if(i!==undefined)return select(Number(i));
  if(id)return open(id);
  if(!a)return;
  if(a.startsWith('rig')){livery=Number(a.slice(3));close();select(table,false);return}
  if(a.startsWith('seats'))return start(Number(a.slice(5)));
  if(a==='wifi'){close();audio.open();net.open(table);return}
  if(a==='quit'){if(net.active)net.leave();else home();return}
  if(a==='again')return start(game.roster.length,competition);
  if(a in modes)return start(1,a);
  ({resume,back,home}[a]||(()=>open(a)))();
});
// Seven rows of individually lit pixels per digit.
const matrix=['0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e'].map(s=>s.match(/../g).map(n=>parseInt(n,16)));
function digits(n){
  if(n===score)return;score=n;
  const chars=String(score).padStart(8,'0'),w=700/(chars.length*6+1);
  dmd.clearRect(0,0,700,76);
  for(let i=0;i<chars.length;i++)for(let y=0;y<7;y++)for(let x=0;x<5;x++){
    dmd.fillStyle=matrix[chars[i]][y]&(16>>x)?'#ffb841':'#532313';
    dmd.beginPath();dmd.arc(350+(i*6+x-(chars.length*6-2)/2)*w,8+y*10,4.5,0,Math.PI*2);dmd.fill();
  }
  $('digits').setAttribute('aria-label','Score '+fmt(n));
}
function render(dt,menu){
  const {machine:m,state:s,p}=game;
  s.livery=livery;
  if(menu){
    s.time=clock;s.doors=(1+Math.sin(clock))*.5;
    ballCtx.clearRect(0,0,108,108);drawBall(ballCtx,livery,54,54,46,clock*.7);
  }
  const width=Math.max(540,Math.min(1080,Math.round(field.clientWidth*(window.devicePixelRatio||1))));
  if(field.width!==width){field.width=width;field.height=Math.round(width*960/540)}
  ctx.setTransform(width/540,0,0,field.height/960,0,0);
  draw(ctx,m,s);
  $('machine').dataset.camera=menu?'menu':views[prefs.camera];
  const angle=!menu&&prefs.camera===1,follow=!menu&&prefs.camera===2&&m.active===1;
  if(angle){field.style.transformOrigin='center bottom';field.style.transform='perspective(1800px) rotateX(10deg)'}
  else if(follow){
    const b=m.balls[0];field.style.transformOrigin=(b?.x??270)/5.4+'% '+(b?.y??480)/9.6+'%';
    field.style.transform='scale(1.15)';
  }else if(field.style.transform){field.style.transform='';field.style.transformOrigin=''}
  digits(menu?career[table].best:p.score);
  write('ball',menu?'Best':(game.roster.length>1?'P'+(game.turn+1)+' · ':'')+'Ball '+p.ball+' / 3');
  write('notice',menu?tables[table][0]:s.tilt?'Tilt':s.mode||s.mission);
  write('mult',menu?'D39':s.combo+'×');
  write('cue',menu?'Millstadt • Illinois':s.flashTime>0?s.flash:s.tilt?'Flippers off':m.ready?(m.power?'Power '+Math.round(m.power*100)+'%':'Hold and release to launch'):s.hint+(s.save>0?'  ·  Save '+Math.ceil(s.save)+'s':''));
  if(menu)return;
  $('launch').hidden=!m.ready;
  const id=[game.turn,p.ball,p.cursor,p.cleared.length,p.score,s.mode].join('/');
  if(dirty!==id){
    dirty=id;write('incident',s.mission);write('service',tables[s.call.service][1]+' dispatch');
    $('steps').innerHTML=s.call.route.map((k,i)=>'<div class="'+(p.cursor===i?'now':'')+'">'+(p.cursor>i?'✓':(i+1)+'.')+' '+labels[k]+'</div>').join('');
    write('jackvalue',fmt(p.pot));write('ledger',p.locked+' / 3 locks  ·  '+p.cleared.length+(p.cleared.length===1?' call':' calls'));
    $('crew').innerHTML=game.roster.length>1?game.roster.map((q,i)=>'<div class="'+(i===game.turn?'now':'')+'">P'+(i+1)+' &nbsp; '+fmt(q.score)+'</div>').join(''):'';
  }
}
let frozen=false;
function frame(t){
  if(disposed)return;
  const dt=Math.min(.075,Math.max(0,(t-last)/1000));last=t;
  if(active&&!document.hidden){
    clock+=dt;
    const controls=input.read();
    const menu=document.body.dataset.view==='home';
    if(net.blocked&&!frozen){audio.quiet();input.reset();frozen=true}
    if(!net.blocked&&frozen){frozen=false;if(playing())audio.open()}
    if(playing()){
      game.advance(dt,controls);
      if(net.active&&!game.done)net.update(game.p.score,game.p.ball);
    }
    if(!screen&&(!menu&&!net.blocked||t-renderAt>65)){render(dt,menu);renderAt=t}
  }
  requestAnimationFrame(frame);
}
function suspend(){input.reset();if(playing()||!screen&&document.body.dataset.view==='play')pause();audio.quiet()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('blur',()=>{if(!net.visible)suspend()});
window.addEventListener('district39lifecycle',e=>{active=e.detail.active;if(!active)suspend()});
window.addEventListener('district39arcadeexit',()=>{disposed=true;audio.dispose()});
window.addEventListener('pagehide',e=>{suspend();if(!e.persisted){disposed=true;audio.dispose()}});
home();requestAnimationFrame(frame);
