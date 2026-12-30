import {makeLane} from './lane.mjs'
import {fullRack,createShot,laneX} from './physics.mjs'
import {setupLan,hasInvite} from './lan.mjs'
import {match,record,clamp,computerShot,readRack,readShot} from './match.mjs'
import {LaneAudio} from './sounds.mjs'

const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const laneCanvas=$('#lane'),dialog=$('#panel'),content=$('#content'),notice=$('#notice')
const ballNames=['Medic 3935','Engine 3911','Millstadt Police']
const hint=$('#hint'),intro=hint.innerHTML, audio=new LaneAudio()
const current=()=>game.players[game.active]
const ownTurn=()=>game.mode==='lan'?!!peer&&game.active===(peer.role==='host'?0:1):
  game.mode!=='cpu'||game.active===0
const available=()=>lane&&state==='aim'&&ownTurn()&&!dialog.open&&!frozen
const storageKey='station-bowl-v1'
let best=0, muted=false
try{
  const prefs=JSON.parse(localStorage.getItem(storageKey))
  best=clamp(Number(prefs?.best)||0,0,300);muted=prefs?.muted===true
}catch{/* A cabinet can block persistent storage. */}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({best,muted}))}catch{/* Optional. */}
}
function mix(){
  audio.mute(muted||document.hidden||frozen||(dialog.open&&!peer))
}
function sound(){
  mix()
  $('#sound').classList.toggle('silent',muted)
  $('#sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound')
}
let lane,game=match('solo'),state='loading',sim=null,peer=null,cancelSetup
let fired,drag,dirty=true,disposed=false,frozen=false,last=0,elapsed=0,stopped=false
let settled,peerReady=false,round=0,remoteRematch=false,localRematch=false

function add(el,tag,text,cls=''){
  const item=document.createElement(tag)
  item.textContent=text;item.className=cls;el.append(item)
  return item
}
function frameRow(root,card){
  root.replaceChildren()
  card.frames.forEach((frame,index)=>{
    const cell=add(root,'span','','cell'+(index+1===card.frame&&!card.done?' active':''))
    add(cell,'b',index+1)
    add(cell,'i',frame.marks.join(' '))
    add(cell,'span',frame.total??'')
  })
}
function scorecard(){
  const {card,title}=current()
  $('#score').textContent=card.total
  $('#player').textContent=title
  frameRow($('#frames'),card)
  $('#card').setAttribute('aria-label','Scorecard. '+title+', '+card.total+' points. Frame '+card.frame+', ball '+card.ball)
  $('#frameNo').textContent='Frame '+card.frame
  $('#ballNo').textContent='Ball '+card.ball
  const versus=$('#versus')
  versus.hidden=game.players.length===1
  $('#wifi').classList.toggle('paired',!!peer)
  $('#wifi span').textContent=peer?(peer.role==='host'?' · P1':' · P2'):' play'
  versus.textContent=game.players.map((p,i)=>(game.mode==='cpu'&&i?'CPU':'P'+(i+1))+'  '+p.card.total).join('   ·   ')
  const pins=$('#pinmap')
  pins.replaceChildren()
  const standing=new Set(game.rack.map(p=>p.id))
  pins.setAttribute('aria-label','Pins standing: '+Array.from(standing).join(', '))
  for(const row of [[7,8,9,10],[4,5,6],[2,3],[1]]){
    const line=add(pins,'div','')
    for(const id of row)add(line,'i','',standing.has(id)?id===1?'standing focus':'standing':'')
  }
}
function sliders(){
  const shot=state==='roll'?fired:current().shot
  const hook=Math.round(shot.hook*100),power=Math.round(shot.power*100)
  $('#speed').textContent=(10+shot.power*12).toFixed(1)+' mph'
  $('#spin').textContent=!hook?'Straight':Math.abs(hook)+'% '+(hook<0?'L':'R')
  $('#hook').value=hook;$('#power').value=power
  for(const [id,a,b] of [['hook',Math.min(50,50+hook/2),Math.max(50,50+hook/2)],['power',0,power]]){
    $('#'+id).style.setProperty('--track','linear-gradient(90deg,#51616a '+a+'%,#ffca45 '+a+'% '+b+'%,#51616a '+b+'%)')
  }
  $('#design').textContent=ballNames[shot.ballId]
  for(const el of all('#balls button'))el.setAttribute('aria-pressed',Number(el.dataset.id)===shot.ballId)
  dirty=true
}
function controls(){
  const active=state==='aim'&&ownTurn()
  for(const el of all('#aim button,footer button,footer input'))el.disabled=!active
  $('#aim').hidden=!active
  $('#hint').hidden=state!=='aim'
  $('#hint').className=active?'':'wait'
  if(active)hint.innerHTML=intro
  else hint.textContent=current().title+' is up'
  const label=state==='roll'?'Rolling':state==='reveal'?'Pins down':active?'Bowl':state==='done'?'Game over':current().title
  $('#bowl span').textContent=label
  $('#bowl').setAttribute('aria-label',label)
  sliders()
}
function draw(){
  const shot=sim?fired:current().shot
  lane.draw({shot,sim,rack:game.rack,ballId:shot.ballId,aiming:state==='aim'?laneX:null})
  dirty=false
}
function ready(){
  sim=drag=settled=null;peerReady=false;elapsed=0
  $('#result').hidden=true
  state=game.done?'done':'aim'
  scorecard();controls()
  if(game.done){
    for(const p of game.players)if(p.title!=='CPU')best=Math.max(best,p.card.total)
    save();showScores()
  }
}
function disconnect(){
  const old=peer;peer=null
  if(old){old.channel.onclose=old.channel.onmessage=null;old.close()}
}
function newGame(mode,connection=null){
  hidePanel()
  if(connection!==peer)disconnect()
  peer=connection;round=0;game=match(mode);audio.stop()
  localRematch=remoteRematch=false
  ready()
}
function hidePanel(){
  cancelSetup?.();cancelSetup=null
  if(dialog.open)dialog.close()
  mix()
  drag=null
}
function panel(title,template){
  cancelSetup?.();cancelSetup=null
  drag=null
  $('#heading').textContent=title
  content.replaceChildren()
  if(template)content.append($('#'+template).content.cloneNode(true))
  if(!dialog.open)dialog.showModal()
  mix()
  dialog.scrollTop=0
}
function option(label,action,cls='primary'){
  const el=add(content,'button',label,cls)
  el.onclick=action
  return el
}
function changeMode(mode){
  const start=()=>mode==='lan'?pair():newGame(mode)
  if(game.done||(!game.seq&&state==='aim'&&!peer))return start()
  panel('Leave this game?')
  add(content,'p',peer?'This ends the Wi-Fi connection.':'A new game clears this scorecard.')
  option('Continue',start)
  option('Keep bowling',hidePanel,'secondary')
}
function menu(){
  panel('Game menu','menuOptions')
  if(peer){
    const who=peer.role==='host'?1:2
    add(content,'p','Wi-Fi connected · You are Player '+who)
    option('Finish on one device',lost,'secondary')
  }
  content.querySelectorAll('[data-mode]').forEach(el=>{
    el.onclick=()=>el.dataset.mode==='help'?help():changeMode(el.dataset.mode)
  })
}
function help(){
  panel('How to play','instructions')
  option('Back to lane',hidePanel)
}
function showScores(){
  panel(game.done?'Final scores':'Scorecard')
  if(game.done){
    const high=Math.max(...game.players.map(p=>p.card.total))
    const winners=game.players.filter(p=>p.card.total===high)
    add(content,'div',game.players.length===1?high+' / 300':winners.length===1?winners[0].title+' wins!':'Tie game','medal')
  }
  for(const p of game.players){
    const h=add(content,'h2',p.title)
    add(h,'b',String(p.card.total))
    frameRow(add(content,'div','','score-row'),p.card)
  }
  if(best)add(content,'p','Best on this device · '+best)
  if(!game.done||state!=='done'){
    add(content,'p','A strike or spare counts once its bonus rolls are in.')
    option('Back to lane',hidePanel)
  } else {
    const next=option(localRematch?'Waiting for opponent…':remoteRematch?'Accept rematch':'Play again',()=>{
      if(!peer)return newGame(game.mode)
      localRematch=true;send('rematch');rematch()
    })
    next.disabled=localRematch
    option('Game menu',menu,'secondary')
  }
}
function rematch(){
  if(!game.done)return
  if(localRematch&&remoteRematch){
    round++;localRematch=remoteRematch=false
    hidePanel();game=match('lan');ready()
  } else showScores()
}
function pair(){
  if(peer)newGame('solo')
  panel('Wi-Fi play')
  cancelSetup=setupLan(content,connection=>{
    newGame('lan',connection)
    connection.channel.onclose=lost
    connection.channel.onmessage=receive
  })
}
function lost(){
  if(!peer)return
  const waiting=state==='submitted'
  disconnect()
  game.mode='2'
  scorecard()
  if(waiting)ready()
  if(state==='sync')ready()
  controls()
  panel('Lane disconnected')
  add(content,'p','You can keep the scores and take turns here, or start a new game.')
  option('Continue on this device',hidePanel)
  option('New game',()=>newGame('solo'),'secondary')
}
function send(type,fields={}){
  if(!peer)return
  try{peer.channel.send(JSON.stringify({type,round,seq:game.seq,...fields}))}
  catch{lost()}
}
function receive(e){
  if(!peer||typeof e.data!=='string'||e.data.length>2400)return
  let m
  try{m=JSON.parse(e.data)}catch{return}
  if(!m||m.round!==round||m.seq!==game.seq)return
  if(m.type==='rematch'&&game.done){remoteRematch=true;rematch();return}
  const shot=readShot(m.shot)
  if(peer.role==='host'){
    if(m.type==='request'&&game.active===1&&state==='aim'&&shot)launch(shot)
    if(m.type==='ready'&&(state==='reveal'||state==='sync')){
      peerReady=true
      if(state==='sync')advance()
    }
  }else if(m.type==='roll'&&shot&&((state==='aim'&&game.active===0)||(state==='submitted'&&game.active===1))){
    launch(shot)
  }else if(m.type==='result'&&state==='roll'&&!settled){
    const pins=readRack(m.remaining,game.rack)
    if(pins&&typeof m.gutter==='boolean')settled={remaining:pins,gutter:m.gutter}
  }else if(m.type==='advance'&&state==='sync')ready()
}
function advance(){
  if(!peer)return ready()
  if(peer.role==='host'&&peerReady){send('advance');ready();return}
  if(peer.role==='guest')send('ready')
  state='sync';elapsed=0
}
function bowl(){
  if(!available())return
  const shot={...current().shot}
  if(peer?.role==='guest'){
    state='submitted';elapsed=0;controls()
    send('request',{shot})
  }else launch(shot)
}
function launch(shot){
  drag=null
  if(peer?.role==='host')send('roll',{shot})
  fired=shot;current().shot={...shot}
  sim=createShot(shot,game.rack)
  state='roll';elapsed=0;stopped=false;settled=null
  controls();audio.roll(shot.power)
}
function reveal({remaining,gutter}){
  if(peer?.role==='host')send('result',{remaining,gutter})
  const result=record(game,remaining,gutter)
  state='reveal';elapsed=0
  $('#result strong').textContent=result.title
  $('#result span').textContent=result.subtitle
  $('#result').hidden=false
  if(['X','/'].includes(result.mark))audio.celebrate()
  if(dialog.open&&$('#heading').textContent==='Scorecard')showScores()
}
function tick(dt){
  elapsed+=dt
  if(state==='roll'){
    // Follow the release, slow briefly as the pocket is hit, then clear deadwood.
    const z=-sim.ball.z
    const factor=z<16?1.12:(z<19.7&&!sim.gutter) ? .72 : 1.6
    sim.step(dt*factor)
    if(!stopped&&(z>=18.85||sim.done)){audio.stop();stopped=true}
    for(const hit of sim.hits.splice(0))audio.hit(hit)
    dirty=true
    if(sim.done){
      if(peer?.role!=='guest')reveal(sim)
      else if(settled)reveal(settled)
      else if(elapsed>22)lost()
    }
  }else if(state==='reveal'&&elapsed>1.45)advance()
  else if(state==='aim'&&!dialog.open&&game.mode==='cpu'&&game.active===1&&elapsed>.96)launch(computerShot(game))
  else if((state==='submitted'||state==='sync')&&elapsed>25)lost()
}
function edit(fields){
  if(!available())return
  const shot=current().shot
  Object.assign(shot,fields)
  shot.aim=clamp(shot.aim,-1,1)
  shot.hook=clamp(shot.hook,-1,1)
  shot.x=clamp(shot.x,-.48,.48)
  shot.power=clamp(shot.power,0,1)
  sliders()
}
const aim=dx=>edit({aim:Math.round((current().shot.aim+dx)*1000)/1000})
const move=dx=>edit({x:current().shot.x+dx})
const spin=dh=>edit({hook:current().shot.hook+dh})
const power=dp=>edit({power:current().shot.power+dp})
function listen(){
  $('#menu').onclick=menu;$('#card').onclick=showScores;$('#help').onclick=help
  $('#wifi').onclick=()=>peer?menu():changeMode('lan')
  $('.close').onclick=hidePanel
  dialog.oncancel=e=>{e.preventDefault();hidePanel()}
  dialog.onclick=e=>{if(e.target===dialog&&e.clientX!==0){
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hidePanel()
  }}
  $('#sound').onclick=()=>{muted=!muted;sound();if(!muted)audio.unlock();save()}
  $('#power').oninput=e=>edit({power:e.target.value/100})
  $('#hook').oninput=e=>edit({hook:e.target.value/100})
  for(const el of all('#balls button'))el.onclick=()=>edit({ballId:Number(el.dataset.id)})
  $('#bowl').onclick=bowl
  $('#left').onclick=()=>aim(-.02);$('#right').onclick=()=>aim(.02)
  laneCanvas.onpointerdown=e=>{
    if(!available()||!e.isPrimary||e.button!==0)return
    laneCanvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,release:e.offsetY>laneCanvas.clientHeight*.60,shot:{...current().shot}}
  }
  laneCanvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const dx=(e.clientX-drag.x)/Math.min(laneCanvas.clientWidth*.74,laneCanvas.clientHeight)
    if(drag.release)edit({x:drag.shot.x+dx})
    else edit({aim:drag.shot.aim+dx*1.42})
  }
  laneCanvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const dy=(drag.y-e.clientY)/laneCanvas.clientHeight,dx=e.clientX-drag.x
    if(dy>.14&&dy*laneCanvas.clientHeight>Math.abs(dx)){
      const speed=dy*1000/Math.max(80,e.timeStamp-drag.t)
      edit({power:clamp((speed-.28)/2.4,0,1),x:drag.shot.x,
        aim:drag.shot.aim+clamp(dx/(dy*laneCanvas.clientHeight)*.66,-.85,.85)})
      bowl()
    }
    drag=null
  }
  laneCanvas.onpointercancel=laneCanvas.onlostpointercapture=()=>{drag=null}
  window.addEventListener('keydown',key)
  window.addEventListener('pointerdown',()=>{if(!muted)audio.unlock()},{passive:true})
  window.addEventListener('resize',()=>{dirty=true})
  laneCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);notice.textContent='Restoring the lane…';notice.hidden=false})
  laneCanvas.addEventListener('webglcontextrestored',()=>{notice.hidden=true;pause(false);dirty=true})
}
function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey||dialog.open||frozen)return
  if(!muted)audio.unlock()
  if(e.key==='Escape'&&e.shiftKey)return
  if(e.key==='Escape'||e.key==='m')return menu()
  if(e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return
  if(e.code==='Space'&&e.target.matches('button:focus-visible')&&e.target.id!=='bowl')return
  const keys={ArrowLeft:()=>aim(-.02),ArrowRight:()=>aim(.02),ArrowUp:()=>power(.025),ArrowDown:()=>power(-.025),
    KeyA:()=>move(-.03),KeyD:()=>move(.03),KeyQ:()=>spin(-.04),KeyE:()=>spin(.04),
    Digit1:()=>edit({ballId:0}),Digit2:()=>edit({ballId:1}),Digit3:()=>edit({ballId:2}),Space:()=>{if(!e.repeat)bowl()}}
  if(keys[e.code]){e.preventDefault();keys[e.code]()}
}
let pressed=[],armed=false
function gamepad(dt){
  let pad
  try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.mapping==='standard')}catch{return}
  if(!pad){armed=false;return}
  const buttons=pad.buttons.map(b=>b.pressed)
  const tapped=i=>buttons[i]&&!pressed[i]
  if(!armed)armed=!buttons.some(Boolean)
  else if(dialog.open){
    if(tapped(1)||tapped(9))hidePanel()
    else {
      const items=all('dialog button:not(:disabled),dialog a').filter(el=>el.offsetHeight)
      const delta=(tapped(13)||tapped(15)?1:0)-(tapped(12)||tapped(14)?1:0)
      if(delta)items[(items.indexOf(document.activeElement)+items.length+delta)%items.length]?.focus()
      if(tapped(0)&&items.includes(document.activeElement))document.activeElement.click()
    }
  }else if(tapped(9))menu()
  else if(available()){
    const [a,,h]=pad.axes
    if(Math.abs(a)>.18)aim(a*dt*.68)
    if(Math.abs(h)>.18)spin(h*dt*.9)
    if(buttons[14]||buttons[15])move((buttons[14]?-1:1)*dt*.5)
    if(buttons[12]||buttons[13])power((buttons[12]?1:-1)*dt*.5)
    if(tapped(2))edit({ballId:(current().shot.ballId+1)%3})
    if(tapped(0)){audio.unlock();bowl()}
  }
  pressed=buttons
}
function pause(value){
  frozen=value;last=0;armed=false;drag=null
  if(frozen)audio.stop()
  mix()
}
function dispose(){
  if(disposed)return
  disposed=true;cancelSetup?.();disconnect();audio.close();lane?.dispose()
}
function frame(now){
  if(disposed)return
  const dt=last?Math.min((now-last)*.001,.1):0;last=now
  if(!frozen&&!document.hidden){
    gamepad(dt)
    if(!dialog.open||peer)tick(dt)
    if(dirty)draw()
  }
  requestAnimationFrame(frame)
}
async function init(){
  lane=await makeLane(laneCanvas,fullRack)
  lane.swatches(all('#balls canvas'))
  listen();sound();ready();draw();notice.hidden=true
  window.addEventListener('district39arcadeexit',dispose)
  window.addEventListener('district39lifecycle',e=>pause(!e.detail.active))
  window.addEventListener('pagehide',e=>e.persisted?pause(true):dispose())
  window.addEventListener('pageshow',()=>pause(false))
  document.addEventListener('visibilitychange',()=>{last=0;drag=null;mix()})
  if(hasInvite())pair()
  requestAnimationFrame(frame)
}
init().catch(err=>{
  console.error(err)
  notice.textContent='The 3D lane couldn’t start. Check that WebGL 2 is enabled.'
  notice.style.pointerEvents='auto'
  const retry=add(notice,'button','Try again','primary')
  retry.onclick=()=>location.reload()
  notice.append($('#menuOptions').content.querySelector('a').cloneNode(true))
})
