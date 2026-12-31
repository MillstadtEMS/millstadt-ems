import { newGame,tick,action,roles } from './sim.js'
import { graphics,stadium,parkViews } from './scene.js'
import { locker } from './locker.js'
import { teams } from './teams.js'
import { controls,labels } from './controls.js'
import { booth } from './sound.js'
import { createArena, arenaCredit } from './arena-audio.js'
import {choice,enterDerby,derbyFinal} from './derby-ui.js'
import { scoreboard } from './hud.js'
const el=id=>document.getElementById(id),panel=el('panel'),overlay=el('overlay'),title=el('title')
const lan=window.slugLAN,sound=booth(createArena('slugfest')),logos=new Map(),view=el('view')
let caption='',returnToHelp=false
let renderer,preview,showBack=false
function returnCanvas(){
  if(view.parentElement===document.body)return
  document.body.insertBefore(view,title)
  view.setAttribute('aria-label','Tuffy Mueth Field, Millstadt, Illinois')
  world?.resize()
}
const cfg={teams:[0,1],kits:[0,0]}
const kitTitles=['Home','Away','Alternate']
let hitters=1
let count=1,screen='title',game=null,world=null,last=0,room=null,audioOn=true,usingPad=false
let disposed=false,active=window.district39ArcadeActive?.()!==false,serial=-1,startAt=0,lastNetwork=0
const btn=(id,name,cls='')=>'<button data-do="'+id+'" class="'+cls+'">'+name+'</button>'
const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
const audioBtn=()=>btn('audio','Sound '+(audioOn?'on':'off'),'audio')
function show(name,html){
  returnCanvas()
  overlay.classList.toggle('tour',name==='tour')
  panel.classList.toggle('match',name==='setup')
  screen=name;overlay.hidden=false;title.inert=true;el("game").inert=true
  panel.innerHTML=html
  const first=(panel.querySelector('button.primary')||panel.querySelector('button,input'))
  first?.focus({preventScroll:true})
  overlay.scrollTop=0
}
let angle=0,parkStart=0
function tour(index=0){
  if(!boot())return
  angle=(index+parkViews.length)%parkViews.length
  parkStart=performance.now()
  title.hidden=true
  show('tour','<div class="vista"><span>Tuffy Mueth Field　/　Millstadt, IL</span><h2>'+parkViews[angle][0]+'</h2></div>'+
    '<div class="viewNav">'+btn('prevAngle','Previous')+btn('nextAngle','Next view','primary')+btn('menu','Back')+'</div>')
}
function menu(){
  returnCanvas()
  lan?.leave();room=null;game=null;screen='title';title.inert=false;sound.hush()
  title.hidden=false;overlay.hidden=true;el('game').hidden=true
  el('mainMenu').firstElementChild.focus({preventScroll:true})
}
function boot(uniforms=false){
  try{
    renderer??=graphics(view)
    if(uniforms)preview??=locker(renderer)
    else world??=stadium(renderer)
    return true
  }
  catch(error){
    console.error('SlugFest renderer could not start',error)
    show('error','<h2>Field unavailable</h2><p>This game needs WebGL 2. Close other 3D apps and reopen the game.</p>'+btn('menu','Back to menu'))
    return false
  }
}
function enter(s){
  returnCanvas()
  if(!boot())return
  loadClubs(s.config)
  if(active)sound.start()
  game=s;serial=-1;screen='play';el('game').inert=false;title.hidden=overlay.hidden=true;el('game').hidden=false
  document.activeElement?.blur();last=performance.now();startAt=last
}
function derby(){
  show('derby',enterDerby(hitters,lan?.canCreate,btn,row))
}
function derbyConfig(n){
  return {teams:[choice[0],cfg.teams[1]],kits:cfg.kits.slice(),entrants:choice.slice(0,n)}
}
function startDerby(){
  if(room){if(room.seat===0)lan.start();return}
  enter(newGame(choice.map((_,i)=>i<hitters),derbyConfig(hitters)))
}
function play(){
  if(room){if(room.seat===0)lan.start();return}
  const fresh=newGame([0,1,2,3].map(n=>n<count),structuredClone(cfg))
  fresh.phase='change'
  enter(fresh)
}
// Source artwork stays separate from the poster and is also used on the mesh.
// Only the selected agencies and the menu brand are decoded on startup.
const files=LOGO_PATHS,requested=new Set()
const homeBrand=teams.find(t=>t.id==='millstadt-ems').logo
function loadMark(file){
  if(!file||requested.has(file)||!files[file])return
  requested.add(file)
  const logo=new Image()
  logo.onload=()=>{
    if(disposed)return
    logos.set(file,logo)
    if(file===homeBrand)for(const id of ['mark','chest','helmet']){
      const img=logo.cloneNode()
      img.alt=id==='mark'?'Millstadt EMS':''
      el(id).replaceChildren(img)
    }
  }
  logo.src=files[file]
}
function loadClubs(config){
  for(const id of [...config.teams,...(config.entrants||[])])loadMark(teams[id].logo)
}
loadMark(homeBrand)
loadClubs(cfg)
function jersey(i){
  const t=teams[cfg.teams[i]],k=t.kits[cfg.kits[i]]
  loadMark(t.logo)
  el('swatch'+i).style.setProperty('--shirt',k.shirt)
  el('swatch'+i).style.setProperty('--trim',k.trim)
  el('swatch'+i).style.setProperty('--pants',k.pants)
  el('stand'+i).style.setProperty('--team',k.shirt)
}
function setup(){
  if(!boot(true))return
  showBack=false
  const options=(items,ix)=>items.map((item,i)=>'<option value="'+i+'" '+(ix===i?'selected':'')+'>'+item+'</option>').join('')
  const side=i=>'<label>'+(i?'Home · P2 / P4':'Away · P1 / P3')+'<select data-team="'+i+'">'+options(teams.map(t=>t.name),cfg.teams[i])+'</select></label>'
  const uniform=i=>'<label class="uniform"><i id="swatch'+i+'"></i><select aria-label="'+(i?'Home':'Away')+' jersey" data-kit="'+i+'">'+options(kitTitles,cfg.kits[i])+'</select></label>'
  show('setup','<div class="matchhead"><h2>Matchup</h2>'+btn('turn','View backs')+'</div><div class="club">'+side(0)+side(1)+'</div>'+
    '<div id="stands"><i id="stand0"></i><i id="stand1"></i></div><div class="club">'+uniform(0)+uniform(1)+'</div>'+
    '<div class="seats"><label>Same-screen players</label><div class="options">'+[1,2,3,4].map(i=>btn('count'+i,i===1?'1P · CPU':i+'P',count===i?'selected':'')).join('')+'</div></div><p id="lineup"></p>'+
    row(btn('menu','Back'),lan?.canCreate?btn('create','Host this matchup'):'',btn('play','Play ball','primary')))
  el('stands').append(view)
  view.setAttribute('aria-label','Uniforms worn by the two starting players')
  jersey(0);jersey(1);lineup()
}
function turn(){
  showBack=!showBack
  panel.querySelector('[data-do="turn"]').textContent=showBack?'View fronts':'View backs'
}
function lineup(){
  el('lineup').textContent=labels.slice(0,count).map((l,i)=>'P'+(i+1)+' '+l.join(' / ')).join('   ·   ')+'   ·   One controller per player. The CPU fills empty positions.'
}
panel.onchange=e=>{
  const {team,kit,derby:seat}=e.target.dataset,i=Number(team??kit)
  if(seat!=null){choice[Number(seat)]=Number(e.target.value);return}
  if(team==null&&kit==null)return
  if(team!=null)cfg.teams[i]=Number(e.target.value)
  if(kit!=null)cfg.kits[i]=Number(e.target.value)
  jersey(i)
}
function help(){
  show('help','<h2>How to play</h2><table><thead><tr><th>Player</th><th>A · Swing</th><th>B · Turbo</th><th>X · Changeup</th></tr></thead><tbody>'+labels.map((l,i)=>'<tr><td>P'+(i+1)+'</td>'+l.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
    '<p><b>Batting</b>　Press A when the needle reaches white. Gold is contact. B sprints on grounders or risks an extra base on hits.</p>'+
    '<p><b>Pitching</b>　Press 1–9 or tap a pitch. A, B and X throw the first row. Hold LB or up for the second row, RB or down for the third. All pitches cross the zone.</p>'+
    '<p><b>Fielding</b>　Time A in gold to dive, climb or turn a grounder into an out. On outfield hits, time B in gold to cut down runners taking an extra base. One try per throw.</p>'+
    '<p><b>Pitch menu</b>　1 Four-seam · 2 Curve · 3 Changeup<br>4 Slider · 5 Slurve · 6 Sweeper<br>7 Two-seam · 8 12–6 curve · 9 Circle change</p>'+
    '<p><b>Teams</b>　P1 and P3 play away. P2 and P4 play home. Partners switch after each batter. The other partner controls the runners or fielders. Each LAN screen uses P1 keys. Pads and USB arcade sticks use the first three buttons. Start or Esc pauses locally.</p>'+
    '<p><b>Five innings</b>　Three consecutive hits or strikeouts heat up your side. A 10-run lead wins after three innings with equal chances. Ties go to extras.</p>'+row(btn('levels','Volume'),btn(game?'pause':'menu','Back','primary')))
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
function connect(create,config=cfg){
  if(!lan)return
  const code=el('code')?.value||''
  if(!boot())return
  show('connect','<h2>Connecting…</h2>'+btn('menu','Cancel'))
  lan.connect({create,code,config},msg=>{
    if(msg.error){menu();network(msg.error);return}
    room=msg;lastNetwork=performance.now()
    if(msg.state){
      if(!game||game.phase==='end'&&msg.state.phase!=='end')enter(msg.state)
      else game=msg.state
      return
    }
    const members=msg.humans.map((ok,i)=>'P'+(i+1)+' '+(ok?'Ready':'CPU')).join('　')
    show('room','<h2>Room <span class="join">'+msg.code+'</span></h2><p>You are P'+(msg.seat+1)+' · '+teams[msg.config.entrants?.[msg.seat]??msg.config.teams[msg.seat%2]].name+(msg.config.entrants?' · Home Run Derby':'')+'</p><p>'+members+'</p>'+
      '<p>Open this address on the same Wi-Fi and enter the code.</p><div class="address"></div>'+
      row(btn('menu','Leave'),msg.seat===0?btn('play','Start game','primary'):'<p>Waiting for host</p>'))
    panel.querySelector('.address').textContent=msg.urls.join('  ')||'No private IPv4 address. Reconnect to Wi-Fi and restart the host.'
  })
}
function finish(){
  if(game.derby){
    show('end',derbyFinal(game,!room||room.seat===0,btn,row))
    el('finalCall').textContent=caption
    return
  }
  const won=game.score[0]>game.score[1]?0:1
  const clubs=game.config.teams.map(i=>teams[i])
  const rows=clubs.map((team,i)=>'<tr><td>'+team.short+'</td>'+game.line[i].map((n,j)=>'<td>'+(i===1&&j===game.line[i].length-1&&game.half%2===0?'X':n)+'</td>').join('')+'<td>'+game.score[i]+'</td><td>'+game.hits[i]+'</td><td>'+game.ks[i]+'</td></tr>')
  show('end','<h2>'+clubs[won].name+' wins!</h2><div>'+game.reason+' · Tuffy Mueth Field</div><p id="finalCall" role="status"></p><div class="scroll"><table><tr><th>Club</th>'+game.line[0].map((_,i)=>'<th>'+(i+1)+'</th>').join('')+'<th>R</th><th>H</th><th>K</th></tr>'+rows.join('')+'</table></div>'+row(btn('menu','Main menu'),!room||room.seat===0?btn('play','Rematch','primary'):'<p>Waiting for the host</p>'))
  el('finalCall').textContent=caption
}
function levels(){
  returnToHelp=screen==='help'
  const tracks={crowd:'Crowd',music:'Music',announcer:'AI announcer',effects:'Game effects'}
  const sliders=Object.entries(tracks).map(([key,name])=>{
    const value=sound.levels[key]
    return '<label for="vol-'+key+'">'+name+'</label><input type="range" id="vol-'+key+'" data-volume="'+key+'" min="0" max="100" step="5" value="'+value+'"><output for="vol-'+key+'">'+value+'%</output>'
  }).join('')
  show('levels','<h2>Sound mix</h2><div class="sliders">'+sliders+'</div>'+row(btn('sample','Play sample'),audioBtn(),btn('closeLevels','Done','primary'))+'<p class="credits"></p>')
  panel.querySelector('.credits').textContent=arenaCredit
  panel.querySelector('[data-volume]').focus({preventScroll:true})
  panel.querySelector('[data-do="sample"]').disabled=!audioOn
  panel.querySelectorAll('input[data-volume]').forEach(input=>{
    input.oninput=()=>{
      sound.volume(input.dataset.volume,Number(input.value))
      input.nextElementSibling.textContent=input.value+'%'
    }
  })
}
function closeLevels(){
  sound.hush()
  if(returnToHelp)help()
  else if(game)pause()
  else menu()
  const parent=returnToHelp||game?panel:title
  parent.querySelector('[data-do="levels"]')?.focus({preventScroll:true})
}
function pause(){
  if(!game)return
  if(screen==='pause'){resume();return}
  sound.hush()
  show('pause','<h2>'+(room?'Room menu':'Paused')+'</h2><p>'+(room?'The LAN game keeps running while the menu is open.':'Tuffy Mueth Field · Millstadt, Illinois')+'</p>'+btn('resume','Resume','primary')+row(btn('help','Controls'),btn('levels','Volume'),audioBtn())+row(btn('menu',room?'Leave room':'End game'),btn('exit','Exit arcade')))
}
function resume(){sound.start();el('game').inert=false;overlay.hidden=true;screen='play';last=performance.now();document.activeElement?.blur()}
function back(){
  if(screen==='title')exit()
  else if(screen==='levels')closeLevels()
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
function pitchSeat(){
  if(game?.phase!=='set'||game.derby)return -1
  const {pitch}=roles(game)
  if(!game.humans[pitch])return -1
  return room?(pitch===room.seat?0:-1):pitch
}
el('mainMenu').firstElementChild.focus({preventScroll:true})
const input=controls({pitchSeat,inGame:()=>screen==='play',send,pause,back,activate,menuRoot:()=>overlay.hidden?title:panel})
const commands={play,tour,prevAngle:()=>tour(angle-1),nextAngle:()=>tour(angle+1),levels,sample:sound.preview,closeLevels,derby,startDerby,againDerby:startDerby,hostDerby:()=>connect(true,derbyConfig(4)),setup,turn,help,exit,pause,menu,resume,lan:()=>network(),create:()=>connect(true),join:()=>connect(false),audio:()=>{
  audioOn=sound.toggle()
  const sample=panel.querySelector('[data-do="sample"]')
  if(sample)sample.disabled=!audioOn
  document.querySelectorAll('.audio').forEach(b=>{
    const label=b.querySelector('span')||b
    label.textContent=audioOn?'Sound on':'Sound off'
    b.classList.toggle('silent',!audioOn)
  })
}}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]')
  if(!button)return
  activate()
  const id=button.dataset.do
  if(id.startsWith('batters')){hitters=Number(id.slice(-1));derby();panel.querySelector('[data-do='+id+']').focus();return}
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
  }else if(screen==='play')sound.start()
}
document.addEventListener('visibilitychange',()=>activity(!document.hidden&&window.district39ArcadeActive?.()!==false))
window.addEventListener('district39lifecycle',e=>activity(!!e.detail?.active))
function dispose(){
  if(disposed)return
  disposed=true;input.dispose();lan?.leave();sound.dispose();preview?.dispose();world?.dispose();renderer?.dispose()
}
window.addEventListener('district39arcadeexit',dispose,{once:true})
window.addEventListener('pagehide',e=>{if(!e.persisted)dispose();else activity(false)})
window.addEventListener('pageshow',e=>{if(e.persisted)activity(!document.hidden&&window.district39ArcadeActive?.()!==false)})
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
  if(screen==='tour'){
    world.render({phase:'tour',config:cfg,t:(now-parkStart)/1000,angle,half:0,hot:[0,0],heatK:[0,0],lineup:[0,0]},now/1000,logos)
    return
  }
  if(screen==='setup'){preview.render(cfg,logos,showBack,now);return}
  if(screen!=='play')return
  if(!room)tick(game,dt)
  sound.mix(game)
  if(serial!==game.serial){
    serial=game.serial;caption=sound.cue(game)
    if(game.phase==='end'){finish();return}
  }
  const display=room?{...game,t:game.t+Math.min(.05,(now-lastNetwork)/1000)}:game
  scoreboard(display,room?.seat,usingPad,logos,caption)
  world.render(display,(now-startAt)/1000,logos)
}
requestAnimationFrame(loop)
