import { newGame,tick,action } from './sim.js'
import { stadium } from './scene.js'
import { teams } from './teams.js'
import { controls,labels } from './controls.js'
import { booth } from './sound.js'
import { scoreboard } from './hud.js'
const el=id=>document.getElementById(id),panel=el('panel'),overlay=el('overlay'),title=el('title')
const lan=window.slugLAN,sound=booth(),logos=new Map()
const cfg={teams:[0,1],kits:[0,0]}
const kitTitles=['Home','Away','Alternate']
let count=1,screen='title',game=null,world=null,last=0,room=null,audioOn=true,usingPad=false
let disposed=false,active=window.district39ArcadeActive?.()!==false,serial=-1,startAt=0,lastNetwork=0
const btn=(id,name,cls='')=>'<button data-do="'+id+'" class="'+cls+'">'+name+'</button>'
const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
const audioBtn=()=>btn('audio','Sound '+(audioOn?'on':'off'),'audio')
function show(name,html){
  screen=name;overlay.hidden=false;title.inert=true;el("game").inert=true
  panel.innerHTML=html
  panel.querySelector('button.primary,button,input')?.focus({preventScroll:true})
  overlay.scrollTop=0
}
function menu(){
  lan?.leave();room=null;game=null;screen='title';title.inert=false;sound.hush()
  title.hidden=false;overlay.hidden=true;el('game').hidden=true
  el('mainMenu').firstElementChild.focus({preventScroll:true})
}
function boot(){
  if(world)return true
  try{world=stadium(el('view'));return true}
  catch(error){
    console.error('SlugFest renderer could not start',error)
    show('error','<h2>Field unavailable</h2><p>This game needs WebGL 2. Close other 3D apps and reopen the game.</p>'+btn('menu','Back to menu'))
    return false
  }
}
function enter(s){
  if(!boot())return
  game=s;serial=-1;screen='play';el('game').inert=false;title.hidden=overlay.hidden=true;el('game').hidden=false
  document.activeElement?.blur();last=performance.now();startAt=last
}
function play(){
  if(room){if(room.seat===0)lan.start();return}
  const fresh=newGame([0,1,2,3].map(n=>n<count),structuredClone(cfg))
  fresh.phase='change'
  enter(fresh)
}
function jersey(i){
  const c=el('kit'+i)
  if(!c)return
  const t=teams[cfg.teams[i]],k=t.kits[cfg.kits[i]]
  const g=c.getContext('2d')
  g.clearRect(0,0,200,210)
  g.beginPath()
  for(const [x,y] of [[58,21],[79,17],[100,36],[121,17],[142,21],[196,64],[163,103],[148,90],[155,193],[45,193],[52,90],[37,103],[4,64]])g.lineTo(x,y)
  g.closePath();g.fillStyle=k.shirt;g.fill();g.strokeStyle='#96aabb';g.lineWidth=3;g.stroke()
  g.strokeStyle=k.trim;g.lineWidth=8;g.beginPath();g.moveTo(14,56);g.lineTo(44,92);g.moveTo(186,56);g.lineTo(155,92);g.moveTo(47,182);g.lineTo(153,182);g.moveTo(74,21);g.lineTo(100,45);g.lineTo(126,21);g.stroke()
  const logo=logos.get(t.logo)
  if(logo?.naturalWidth){g.fillStyle='#0e1522';g.fillRect(56,58,88,90);g.drawImage(logo,57,59,86,86)}
  else{g.font='76px Block, Arial';g.fillStyle=k.ink;g.textAlign='center';g.fillText(i?'39':'03',100,135)}
}
for(const [file,url] of Object.entries(LOGO_PATHS)){
  const logo=new Image()
  logo.onload=()=>{logos.set(file,logo);jersey(0);jersey(1)}
  logo.src=url
}
function setup(){
  const options=(items,ix)=>items.map((item,i)=>'<option value="'+i+'" '+(ix===i?'selected':'')+'>'+item+'</option>').join('')
  const side=i=>'<div><label>'+(i?'Home · P2 / P4':'Away · P1 / P3')+'<select data-team="'+i+'">'+options(teams.map(t=>t.name),cfg.teams[i])+'</select></label><div class="homeKit"><canvas id="kit'+i+'" width="200" height="210" aria-hidden="true"></canvas><label>Jersey<select data-kit="'+i+'">'+options(kitTitles,cfg.kits[i])+'</select></label></div></div>'
  show('setup','<h2>Set the matchup</h2><div class="club">'+side(0)+side(1)+'</div><label>Same-screen players</label><div class="options">'+[1,2,3,4].map(i=>btn('count'+i,i===1?'1P · CPU':i+'P',count===i?'selected':'')).join('')+'</div><p id="lineup"></p>'+row(btn('menu','Back'),btn('play','Play ball','primary'))+(lan?.canCreate?btn('create','Host this matchup'):''))
  jersey(0);jersey(1);lineup()
}
function lineup(){
  el('lineup').textContent=labels.slice(0,count).map((l,i)=>'P'+(i+1)+' '+l.join(' / ')).join('   ·   ')+'   ·   One controller per player. The CPU fills empty positions.'
}
panel.onchange=e=>{
  const {team,kit}=e.target.dataset,i=Number(team??kit)
  if(team!=null)cfg.teams[i]=Number(e.target.value)
  if(kit!=null)cfg.kits[i]=Number(e.target.value)
  jersey(i)
}
function help(){
  show('help','<h2>How to play</h2><table><thead><tr><th>Player</th><th>A · Swing</th><th>B · Turbo</th><th>X · Tackle</th></tr></thead><tbody>'+labels.map((l,i)=>'<tr><td>P'+(i+1)+'</td>'+l.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
    '<p><b>Batting</b>　Press A when the needle reaches white. Gold is contact. Tap B before the bag for an extra base. Either side can tackle with X, then tap A to win the dust-up.</p>'+
    '<p><b>Pitching</b>　Throw a fastball with A, curve with B or changeup with X. All pitches cross the zone. Press A inside the gold zone to dive or climb. One try per catch.</p>'+
    '<p><b>Teams</b>　P1 and P3 play away. P2 and P4 play home. Partners switch after each batter. The other partner controls the runners or fielders. Each LAN screen uses P1 keys. Pads and USB arcade sticks use the first three buttons. Start or Esc pauses locally.</p>'+
    '<p><b>Five innings</b>　Three consecutive hits or strikeouts heat up your side. A 10-run lead wins after three innings with equal chances. Ties go to extras.</p>'+btn(game?'pause':'menu','Back','primary'))
}
function network(error=''){
  if(!lan){
    show('lan','<h2>Local network</h2><p>On the host computer, run <b>npm run lan</b> from the SlugFest source folder. Open <b>http://127.0.0.1:39453</b> there to create a room.</p><p>On the same Wi-Fi, open the host’s private address on each other device and enter the six-character code. The host serves a separate copy of the game. This page does not connect to your network.</p><p>Use the host’s HTTP page on trusted Wi-Fi, or configure a trusted certificate for HTTPS and secure WebSockets.</p>'+btn('menu','Back','primary'))
    return
  }
  show('lan','<h2>Local network</h2>'+(lan.canCreate?'<p>'+teams[cfg.teams[0]].name+' at '+teams[cfg.teams[1]].name+'</p>'+row(btn('setup','Set matchup'),btn('create','Host game','primary')):'')+
    '<label>Join code<input id="code" autocomplete="off" autocapitalize="characters" maxlength="6" placeholder="Six characters"></label><p class="err" id="error"></p>'+row(btn('menu','Back'),btn('join','Join room','primary')))
  el('error').textContent=error
  if(!lan.canCreate)el('code').focus()
}
function connect(create){
  if(!lan)return
  const code=el('code')?.value||''
  if(!boot())return
  show('connect','<h2>Connecting…</h2>'+btn('menu','Cancel'))
  lan.connect({create,code,config:cfg},msg=>{
    if(msg.error){menu();network(msg.error);return}
    room=msg;lastNetwork=performance.now()
    if(msg.state){
      if(!game||game.phase==='end'&&msg.state.phase!=='end')enter(msg.state)
      else game=msg.state
      return
    }
    const members=msg.humans.map((ok,i)=>'P'+(i+1)+' '+(ok?'Ready':'CPU')).join('　')
    show('room','<h2>Room <span class="join">'+msg.code+'</span></h2><p>You are P'+(msg.seat+1)+' · '+teams[msg.config.teams[msg.seat%2]].name+'</p><p>'+members+'</p>'+
      '<p>Open this address on the same Wi-Fi and enter the code.</p><div class="address"></div>'+
      row(btn('menu','Leave'),msg.seat===0?btn('play','Start game','primary'):'<p>Waiting for host</p>'))
    panel.querySelector('.address').textContent=msg.urls.join('  ')||'No private IPv4 address. Reconnect to Wi-Fi and restart the host.'
  })
}
function finish(){
  const won=game.score[0]>game.score[1]?0:1
  const clubs=game.config.teams.map(i=>teams[i])
  const rows=clubs.map((team,i)=>'<tr><td>'+team.short+'</td>'+game.line[i].map((n,j)=>'<td>'+(i===1&&j===game.line[i].length-1&&game.half%2===0?'X':n)+'</td>').join('')+'<td>'+game.score[i]+'</td><td>'+game.hits[i]+'</td><td>'+game.ks[i]+'</td></tr>')
  show('end','<h2>'+clubs[won].name+' wins!</h2><div>'+game.reason+' · Tuffy Mueth Field</div><div class="scroll"><table><tr><th>Club</th>'+game.line[0].map((_,i)=>'<th>'+(i+1)+'</th>').join('')+'<th>R</th><th>H</th><th>K</th></tr>'+rows.join('')+'</table></div>'+row(btn('menu','Main menu'),!room||room.seat===0?btn('play','Rematch','primary'):'<p>Waiting for the host</p>'))
}
function pause(){
  if(!game)return
  if(screen==='pause'){resume();return}
  sound.hush()
  show('pause','<h2>'+(room?'Room menu':'Paused')+'</h2><p>'+(room?'The LAN game keeps running while the menu is open.':'Tuffy Mueth Field · Millstadt, Illinois')+'</p>'+btn('resume','Resume','primary')+row(btn('help','Controls'),audioBtn())+row(btn('menu',room?'Leave room':'End game'),btn('exit','Exit arcade')))
}
function resume(){el('game').inert=false;overlay.hidden=true;screen='play';last=performance.now();document.activeElement?.blur()}
function back(){
  if(screen==='title')exit()
  else if(screen==='play'||screen==='pause'||screen==='help'&&game)pause()
  else menu()
}
function exit(){
  lan?.leave();sound.hush()
  if(lan)location.reload()
  else window.leaveSlugFest()
}
function send(i,key,pad,touch=false){
  if(screen!=='play'||!game)return
  usingPad=pad
  if(room){
    if(!touch&&i!==0||touch&&i!==room.seat)return
    lan.action(key,game.serial,game.t)
  }else action(game,i,key)
}
function activate(){sound.unlock()}
const input=controls({inGame:()=>screen==='play',send,pause,back,activate,menuRoot:()=>overlay.hidden?title:panel})
const commands={play,setup,help,exit,pause,menu,resume,lan:()=>network(),create:()=>connect(true),join:()=>connect(false),audio:()=>{
  audioOn=sound.toggle();document.querySelectorAll('.audio').forEach(b=>b.textContent=audioOn?'Sound on':'Sound off')
}}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]')
  if(!button)return
  activate()
  const id=button.dataset.do
  if(id.startsWith('count')){
    count=Number(id.slice(-1));panel.querySelectorAll('.options button').forEach(b=>b.classList.toggle('selected',b===button));lineup()
  }else commands[id]?.()
})
el('actions').addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-seat]')
  if(!b)return
  e.preventDefault();activate();send(Number(b.dataset.seat),b.dataset.key,false,true)
})
document.addEventListener('keydown',e=>{if(e.target.id==='code'&&e.code==='Enter')connect(false)})
window.district39Back=()=>{back();return true}
function activity(foreground){
  active=foreground;input.clear();last=performance.now()
  if(!active){
    sound.hush()
    if(screen==='play'&&!room)pause()
  }
}
document.addEventListener('visibilitychange',()=>activity(!document.hidden&&window.district39ArcadeActive?.()!==false))
window.addEventListener('district39lifecycle',e=>activity(!!e.detail?.active))
function dispose(){
  if(disposed)return
  disposed=true;input.dispose();lan?.leave();sound.dispose();world?.dispose()
}
window.addEventListener('district39arcadeexit',dispose,{once:true})
window.addEventListener('pagehide',e=>{if(!e.persisted)dispose()})
el('view').addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  if(game&&!room)pause()
})
function loop(now){
  if(disposed)return
  requestAnimationFrame(loop)
  const dt=Math.min(.09,Math.max(0,(now-last)/1000));last=now
  if(!active)return
  input.poll()
  if(screen!=='play')return
  if(!room)tick(game,dt)
  if(serial!==game.serial){
    serial=game.serial;sound.cue(game)
    if(game.phase==='end'){finish();return}
  }
  const display=room?{...game,t:game.t+Math.min(.05,(now-lastNetwork)/1000)}:game
  scoreboard(display,room?.seat,usingPad)
  world.render(display,(now-startAt)/1000,logos)
}
requestAnimationFrame(loop)
