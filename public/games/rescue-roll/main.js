import {clamp} from './physics.js';
import {renderer, sphere} from './draw.js';
import {Match} from './match.js';
import {createLink} from './link.js';
import {manualOnly} from './exchange.js';
import {audio, effect, disposeSound} from './sound.js';

const $=id=>document.getElementById(id), lane=$('lane');
const dialog=document.querySelector('dialog'), rack=[...document.querySelectorAll('.rack button')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const designNames=['Medic 3935','Engine 3910','Police Interceptor'];
let prefs={};
try { prefs=JSON.parse(localStorage.getItem('rr-v1'))||{}; } catch {}
let best=Number.isInteger(prefs.best)?clamp(prefs.best,0,900):0;
let sound=prefs.sound!==false;
const skins=[[0,1,2].includes(prefs.skin)?prefs.skin:0,1];
function save() {
  try { localStorage.setItem('rr-v1',JSON.stringify({best,sound,skin:skins[0]})); } catch {}
}
let game=new Match(),link=null,view=null,active=window.district39ArcadeActive?.()!==false;
let flight=null,elapsed=0,last=0,hit=0,paid=false,pending=null,showing='',quitToArcade=false;
let aim=0,power=0,charge='',started=0,touch=null,dirty=true,disposed=false;
let held=0,gamepad=false,oldPad=[],stick=0;
const current=()=>game.mode==='local'?game.turn:0;
const ready=()=>active&&!dialog.open&&!game.done&&!flight&&game.mine&&!document.hidden;
function update() {
  dirty=true;
  $('sound').setAttribute('aria-pressed',String(sound));
  rack.forEach((b,i)=>b.setAttribute('aria-pressed',String(skins[current()]===i)));
  const friend=game.mode!=='solo';
  $('play').querySelector('span').textContent=friend?'End match':'Play a friend';
  document.querySelector('.friends small').textContent=friend?(game.mode==='local'?'Pass & play':'Wi-Fi match'):'Same Wi-Fi or pass & play';
  const cue=$('cue');
  cue.className=friend?'turn':'';
  cue.hidden=!!flight;
  cue.textContent=charge?'Release to roll':game.mode==='wifi'?(game.mine?'Your roll':'Waiting for rival'):
    game.mode==='local'?'Player '+(game.turn+1)+' · Roll now':
    gamepad?'Aim with stick · Hold A':'Drag up to roll';
  $('live').textContent=game.mode==='solo'?'Score '+game.totals[0]+'. Best '+best:
    'Player 1 '+game.totals[0]+'. Player 2 '+game.totals[1];
  $('live').textContent+='. Ball '+Math.min(game.index+1,9)+' of 9. '+cue.textContent;
}
function design(i) {
  if(flight||dialog.open)return;
  skins[current()]=i;save();effect('rim',.3);update();
  $('live').textContent=designNames[i]+' selected.';
}
function paint() {
  if(!view)return;
  const {mode,seat}=game;
  const before=flight?.board;
  view.paint({mode,seat,turn:before?.turn??game.turn,index:before?.index??game.index,
    totals:before&&!paid?before.totals:game.totals,best,flight,elapsed,aim,power,aiming:!!charge,
    mine:game.mine&&!game.done,skin:skins[current()],reduce});
  dirty=false;
}
function stopCharge(){
  charge='';touch=null;power=0;held=stick=0;
  update();
}
function modal(id,title,mandatory=false) {
  stopCharge();
  showing=id;
  $('heading').textContent=title;
  $('close').hidden=mandatory;
  for(const sheet of dialog.querySelectorAll('section'))sheet.hidden=sheet.id!==id;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $(id).querySelector('button:not([hidden]):not(:disabled),input')?.focus();
}
function dismiss() {
  showing='';
  dialog.close();
  lane.focus({preventScroll:true});
  update();
}
function unlink(){
  const old=link;
  link=null;old?.close();
}
function start(mode='solo',seat=0,round=1) {
  if(mode!=='wifi')unlink();
  game=new Match(mode,seat,round);
  $('invite').value=$('input').value=$('code').textContent='';
  flight=pending=null;aim=0;elapsed=0;
  stopCharge();dismiss();
}
function fail(message) {
  unlink();
  $('problem').textContent=message;
  if(game.mode==='wifi'&&game.done&&!flight) {
    $('again').disabled=true;
    $('record').textContent=message;
    return;
  }
  if(game.mode==='wifi') start();
  modal('failed','Wi-Fi match');
}
function send(data) {
  if(link?.send(data))return true;
  fail('The connection closed. Start a new Wi-Fi match.');
  return false;
}
function play(packet,remote=false) {
  const board={turn:game.turn,index:game.index,totals:[...game.totals]};
  const roll=game.roll(packet,remote);
  if(!roll)return;
  if(game.mode==='wifi'&&!remote&&!send(packet))return;
  flight={...roll,board};paid=false;hit=0;elapsed=0;
  stopCharge();
  effect('roll',packet.shot.power);
}
function release(source) {
  if(charge!==source)return;
  if(!ready())return stopCharge();
  play(game.packet({aim:Math.round(aim),power:Math.round(power),skin:skins[current()]}));
}
function finish() {
  const {totals,cards,mode,seat}=game;
  const won=totals[seat]>totals[1-seat];
  const record=totals[seat]>best;
  best=Math.max(best,totals[seat],mode==='local'?totals[1]:0);
  save();
  const title=mode==='solo'?(record?'New best!':'Round complete'):totals[0]===totals[1]?'Tie game':
    mode==='wifi'?(won?'You win!':'Rival wins'):'Player '+(won?1:2)+' wins!';
  $('lines').replaceChildren();
  cards.forEach((row,i)=>{
    if(!row.length)return;
    const heading=document.createElement('h2'),score=document.createElement('strong');
    heading.textContent=mode==='solo'?'Score':mode==='wifi'?(seat===i?'You':'Rival'):'Player '+(i+1);
    score.textContent=totals[i];heading.append(score);
    const slots=document.createElement('div');
    for(const value of row) {
      const item=document.createElement('span');item.textContent=value;slots.append(item);
    }
    $('lines').append(heading,slots);
  });
  $('record').textContent=mode==='wifi'&&game.votes[1-seat]?'Your rival wants a rematch.':'Best on this device · '+best;
  $('again').textContent=mode==='solo'?'Play again':'Rematch';
  $('again').disabled=false;
  $('change').textContent=mode==='solo'?'Play a friend':'Play solo';
  modal('results',title,true);
}
function packetFromPeer(data) {
  if(game.mode!=='wifi')return;
  if(data.again===game.round && game.done) {
    if(game.replay(data,true)) start('wifi',game.seat,game.round+1);
    else $('record').textContent='Your rival wants a rematch.';
  } else if(game.accepts(data,true)) {
    if(flight)pending??=data;
    else play(data,true);
  }
}
function again() {
  if(game.mode!=='wifi')return start(game.mode,0,game.round+1);
  const data={again:game.round};
  if(!send(data))return;
  if(game.replay(data))return start('wifi',game.seat,game.round+1);
  $('again').disabled=true;
  $('record').textContent='Waiting for your rival to accept…';
}
function modes() {
  unlink();
  $('host').textContent=manualOnly?'Create Wi-Fi invite':'Host on Wi-Fi';
  $('manual').hidden=manualOnly;
  $('pairInfo').textContent=manualOnly?'On the same Wi-Fi, share a full invite and paste the reply.':
    'On the same Wi-Fi, one player hosts and the other enters the six-digit code. Use a full invite to play with an offline cabinet.';
  $('resetInfo').hidden=game.done||!game.count;
  modal('modes','Play a friend');
}
function incoming(prompt,button) {
  $('incoming').hidden=false;
  $('prompt').textContent=prompt;
  $('connect').textContent=button;
  $('input').value='';
  $('input').focus();
}
function create(host) {
  unlink();
  const session=createLink({
    onState:msg=>{if(link===session)$('status').textContent=msg;},
    onOpen:()=>{if(link===session)start('wifi',host?0:1);},
    onClose:msg=>{if(link===session)fail(msg);},
    onMessage:data=>{if(link===session)packetFromPeer(data);}
  });
  link=session;
  return session;
}
async function pairing(role,manual=false) {
  $('incoming').hidden=$('outgoing').hidden=$('code').hidden=true;
  $('status').textContent='Connect both devices to the same Wi-Fi.';
  modal('pair',role==='host'?'Host match':'Join match');
  if(role==='join')return incoming(manualOnly?'Full invite':'Room code or full invite','Join');
  const session=create(true);
  try {
    const result=await session.host({manual});
    if(link!==session||showing!=='pair')return;
    if(/^\d{6}$/.test(result)) {
      $('code').textContent=result;
      $('code').hidden=false;
      $('status').textContent='Have your friend enter this code within two minutes.';
    } else {
      outgoing(result,'Copy invite');
      $('status').textContent='Send this private invite to your friend. Paste their reply below within two minutes.';
      incoming('Reply from your friend','Connect');
    }
  } catch(error){if(link===session)fail(error.message);}
}
function outgoing(text,label) {
  $('outgoing').hidden=false;
  $('invite').value=text;
  $('copy').textContent=label;
}
async function connect() {
  const text=$('input').value.trim();
  if(!text)return $('input').focus();
  $('incoming').hidden=true;
  const reply=!!link;
  const session=link||create(false);
  try {
    $('status').textContent='Connecting…';
    const out=reply?await session.accept(text):await session.join(text);
    if(link!==session||showing!=='pair'||!out)return;
    outgoing(out,'Copy reply');
    $('status').textContent='Send this private reply back to the host to start the match.';
  }catch(error){if(link===session)fail(error.message);}
}
async function copy() {
  try {
    await navigator.clipboard.writeText($('invite').value);
    $('copy').textContent='Copied';
  }catch{
    $('invite').select();
    $('copy').textContent='Select Copy on your device';
  }
}
function exit(){
  unlink();disposeSound();
  // Standalone HTML runs outside the Next router.
  /* eslint-disable @next/next/no-location-assign-relative-destination */
  if(window.district39Back) return window.district39Back();
  location.href='/games';
  /* eslint-enable @next/next/no-location-assign-relative-destination */
}
function leave(toArcade) {
  if(game.mode==='solo')return toArcade?exit():modes();
  quitToArcade=toArcade;
  modal('leave','End match?');
}
function back() {
  if(showing==='results')return exit();
  if(showing==='pair'||showing==='failed')unlink();
  if(dialog.open) {
    if(game.done&&!flight)return start();
    return dismiss();
  }
  leave(true);
}
const actions={
  back,help:()=>modal('how','How to play'),resume:dismiss,close:back,
  sound:()=>{sound=!sound;audio(sound);if(sound)effect('score',20);save();update();},
  play:()=>leave(false),host:()=>pairing('host'),manual:()=>pairing('host',true),
  join:()=>pairing('join'),connect,copy,local:()=>start('local'),
  quit:()=>quitToArcade?exit():start(),stay:dismiss,retry:modes,
  cancel:modes,soloFail:()=>start(),again,change:()=>game.mode==='solo'?modes():start(),exit
};
for(const [id,action] of Object.entries(actions)) $(id).onclick=()=>{
  audio(sound);action();
  if(!dialog.open && id!=='back'&&id!=='exit')lane.focus({preventScroll:true});
};
dialog.addEventListener('cancel',e=>{e.preventDefault();back();});
rack.forEach((button,i)=>{
  const face=button.querySelector('canvas');
  face.getContext('2d').drawImage(sphere(i,0,0,144),0,0);
  button.onclick=()=>{audio(sound);design(i);lane.focus({preventScroll:true});};
});
function drag(e) {
  if(touch?.id!==e.pointerId||charge!=='pointer')return;
  const dx=e.clientX-touch.x, dy=touch.y-e.clientY;
  aim=clamp(dx/touch.width*3350,-1000,1000);
  power=clamp((dy/touch.height-.022)*3145,0,1000);
  dirty=true;
}
lane.addEventListener('pointerdown',e=>{
  if(e.button!==0||!ready()||charge||!e.isPrimary)return;
  audio(sound);
  const rect=lane.getBoundingClientRect();
  lane.setPointerCapture(e.pointerId);
  touch={x:e.clientX,y:e.clientY,id:e.pointerId,width:rect.width,height:rect.height};
  aim=power=0;charge='pointer';update();
});
lane.addEventListener('pointermove',drag);
lane.addEventListener('pointerup',e=>{
  if(touch?.id!==e.pointerId)return;
  drag(e);
  if(touch.y-e.clientY<touch.height*.025)return stopCharge();
  release('pointer');
});
for(const name of ['pointercancel','lostpointercapture'])lane.addEventListener(name,e=>{
  if(touch?.id===e.pointerId)stopCharge();
});
function chargeUp(source) {
  if(charge||!ready())return;
  audio(sound);
  charge=source;started=performance.now();power=0;update();
}
function moveFocus(direction) {
  const list=[...dialog.querySelectorAll('button:not(:disabled),input,textarea')].filter(b=>b.getClientRects().length);
  const index=list.indexOf(document.activeElement);
  list[(index+direction+list.length)%list.length]?.focus();
}
window.addEventListener('keydown',e=>{
  if(!active||e.metaKey||e.altKey||e.ctrlKey)return;
  if(dialog.open) {
    if(e.target===$('input')&&e.key==='Enter'){e.preventDefault();connect();}
    else if(!e.target.matches('input,textarea')&&e.key.startsWith('Arrow')) {
      e.preventDefault();moveFocus(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);
    }
    return;
  }
  if(e.key==='Escape'&&!e.repeat)return back();
  if(e.target.matches('button')&&['Enter',' '].includes(e.key))return;
  if(!ready())return;
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();held=e.key==='ArrowRight'?1:-1;
    if(!e.repeat)aim=clamp(aim+held*20,-1000,1000);
    dirty=true;
  }
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)chargeUp(e.key);}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();if(!e.repeat)design((skins[current()]+(e.key==='ArrowUp'?1:2))%3);
  }
});
window.addEventListener('keyup',e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key))held=0;
  if(e.key===charge)release(e.key);
});
function controls() {
  let pad;
  try {pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard');}catch{}
  if(!pad) {
    if(gamepad){gamepad=false;stick=0;oldPad=[];if(charge==='pad')stopCharge();update();}
    return;
  }
  if(!gamepad){gamepad=true;oldPad=pad.buttons.map(b=>b.pressed);update();}
  const down=pad.buttons.map(b=>b.pressed), edge=i=>down[i]&&!oldPad[i];
  if(edge(1))back();
  else if(dialog.open) {
    if(edge(0))document.activeElement?.click();
    else if(edge(12)||edge(14))moveFocus(-1);
    else if(edge(13)||edge(15))moveFocus(1);
  } else {
    if(edge(9))leave(false);
    if(edge(3))actions.help();
    if(edge(4)||edge(5))design((skins[current()]+(edge(4)?2:1))%3);
    if(edge(0))chargeUp('pad');
    if(!down[0]&&oldPad[0])release('pad');
    stick=down[14]?-1:down[15]?1:Math.abs(pad.axes[0])>.18?pad.axes[0]:0;
  }
  oldPad=down;
}
function tick(now) {
  if(disposed)return;
  const delta=last?Math.min(.08,Math.max(0,(now-last)/1000)):0;
  last=now;
  if(!active||document.hidden)return;
  controls();
  if(ready()&&(stick||held)&&charge!=='pointer'){
    aim=clamp(aim+(held||stick)*delta*745,-1000,1000);dirty=true;
  }
  if(charge && charge!=='pointer') {
    power=1000-Math.abs(1000-(now-started)*.86%2000); dirty=true;
  }
  if(flight && (game.mode==='wifi'||!dialog.open)) {
    // Stretch just the flight over the targets on faster throws, so
    // corner hits and grazing bounces are visible on smaller screens.
    const ramp=flight.hits.find(h=>h.kind==='lip');
    const airborne=elapsed>=(ramp?.time??0) && elapsed<flight.drain;
    elapsed+=delta*(airborne&&!reduce?1-.46*flight.shot.power/1000:1);
    while(hit<flight.hits.length&&elapsed>=flight.hits[hit].time){
      const h=flight.hits[hit++];effect(h.kind,h.intensity);
    }
    if(elapsed>=flight.drain&&!paid){
      paid=true;effect('score',flight.score);
      $('live').textContent=flight.score+' points';
    }
    if(elapsed>=flight.time+.46) {
      flight=null;
      if(game.done)finish();
      else if(pending){const next=pending;pending=null;play(next,true);}
      else { aim=0;update(); }
    }
    dirty=true;
  }
  if(dirty)paint();
  raf=requestAnimationFrame(tick);
}
let raf=0;
function wake(){
  cancelAnimationFrame(raf);last=0;stopCharge();oldPad=[];
  if(active&&!document.hidden&&!disposed){raf=requestAnimationFrame(tick);}
  else audio(false);
}
window.addEventListener('blur',stopCharge);
window.addEventListener('district39lifecycle',e=>{active=e.detail.active;wake();});
document.addEventListener('visibilitychange',wake);
window.addEventListener('district39arcadeexit',()=>{
  disposed=true;unlink();cancelAnimationFrame(raf);disposeSound();
});
window.addEventListener('pagehide',()=>{unlink();disposeSound();});
window.addEventListener('pageshow',e=>{if(e.persisted){if(game.mode==='wifi'||showing==='pair')start();wake();}});
function rebuild(){view?.resize();dirty=true;paint();}
view=renderer(lane);
update();paint();
document.fonts?.ready.then(rebuild);
new ResizeObserver(rebuild).observe(lane);
raf=requestAnimationFrame(tick);
