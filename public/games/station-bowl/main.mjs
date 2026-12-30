import {makeLane} from './lane.mjs'
import {fullRack,createShot,laneX} from './physics.mjs'
import {setupLan,hasInvite} from './lan.mjs'
import {match,record,clamp,computerShot,readRack,readShot} from './match.mjs'
import {shift,shiftShot,today,dispatchResult,cpuDispatch} from './shift.mjs'
import {poster} from './poster.mjs'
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
let best=0, muted=false,smoothMotion=false, shiftBest=0,dayBest=0,recordDay=today()
const rig=$('#rig').content.querySelector('img')
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
let lastPlay=null,replay=null,heldAim=null
const night=()=>!!game.calls
const onWeb=()=>!window.district39Back
try{
  const prefs=JSON.parse(localStorage.getItem(storageKey))
  shiftBest=clamp(Number(prefs?.shiftBest)||0,0,3000)
  if(prefs?.day===recordDay)dayBest=clamp(Number(prefs?.dayBest)||0,0,3000)
  smoothMotion=prefs?.smoothMotion===true
  best=clamp(Number(prefs?.best)||0,0,300);muted=prefs?.muted===true
}catch{/* A cabinet can block persistent storage. */}
function updateDay(){
  const now=today()
  if(recordDay!==now){recordDay=now;dayBest=0}
}
function save(){
  updateDay()
  try{localStorage.setItem(storageKey,JSON.stringify({best,muted,smoothMotion,shiftBest,dayBest,day:recordDay}))}catch{/* Optional. */}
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
  document.body.classList.toggle('night',night())
  $('#night').setAttribute('aria-pressed',night())
  $('#callName').hidden=!night()
  $('#score').textContent=card.total
  $('#player').textContent=title
  frameRow($('#frames'),card)
  $('#card').setAttribute('aria-label','Scorecard. '+title+', '+card.total+' points. Frame '+card.frame+', ball '+card.ball)
  $('#frameNo').textContent='Frame '+card.frame
  $('#ballNo').textContent='Ball '+card.ball
  if(night()){
    $('#frameNo').textContent='Call '+card.frame+'/6'
    $('#ballNo').textContent=game.call.oil==='dry'?'Dry boards':game.call.oil+' oil'
    $('#callName').textContent=game.call.name
    $('#card').setAttribute('aria-label','Scorecard. '+title+', '+card.total+' points. Call '+card.frame+' of 6')
  }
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
    for(const id of row)add(line,'i','',standing.has(id)?(night()?game.call.targets.includes(id):id===1)?'standing focus':'standing':'')
  }
}
function sliders(){
  const shot=replay?.shot??(state==='roll'?fired:current().shot)
  document.body.classList.toggle('convoy',!!shot.convoy)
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
  heldAim=null
  const active=state==='aim'&&ownTurn()
  for(const el of all('#aim button,footer button,footer input'))el.disabled=!active
  $('#aim').hidden=!active
  $('#hint').hidden=state!=='aim'
  $('#hint').className=active?'':'wait'
  if(replay){hint.hidden=false;hint.textContent='Instant replay  ·  Slow motion'}
  else if(active&&night())hint.textContent=game.call.goal
  else if(active)hint.innerHTML=intro
  else hint.textContent=current().title+' is up'
  const playback=$('#replay')
  playback.hidden=!replay&&(!lastPlay||!!peer||(!active&&state!=='done'))
  playback.querySelector('span').textContent=replay?'Skip':'Replay'
  playback.setAttribute('aria-label',replay?'Skip replay':'Replay last shot')
  playback.title=replay?'Skip replay':'Slow-motion replay · R'
  document.body.classList.toggle('replaying',!!replay)
  const label=replay?'Replaying':state==='roll'?'Rolling':state==='reveal'?'Pins down':active?'Bowl':state==='done'?'Game over':current().title
  $('#bowl span').textContent=label
  $('#bowl').setAttribute('aria-label',label)
  sliders()
}
function draw(){
  const shot=replay?.shot??(sim?fired:current().shot)
  const call=replay?.call??(sim?lastPlay?.call:game.call)
  lane.draw({shot,sim:replay?.sim??sim,rack:game.rack,ballId:shot.ballId,aiming:state==='aim'?laneX:null,
    night:night(),oil:shot.oil,targets:call?.targets??[],zoom:replay?.6:0})
  dirty=false
}
function playBack(){
  if(replay){finishReplay();return}
  if(peer||!lastPlay||dialog.open||(!available()&&state!=='done'))return
  const {shot,rack,call}=lastPlay
  replay={state,shot,call,sim:createShot(shot,rack)}
  replay.sim.step(Math.max(0,(lastPlay.impact??lastPlay.end-1.5)-.66))
  replay.sim.hits.length=0
  drag=null;state='replay';controls()
}
function finishReplay(){
  state=replay.state;replay=null;drag=null;elapsed=0;controls()
  if(state==='done')showScores()
}
function ready(){
  sim=drag=settled=null;peerReady=false;elapsed=0
  $('#burst').replaceChildren()
  $('#result').hidden=true
  state=game.done?'done':'aim'
  scorecard();controls()
  if(game.done){
    updateDay()
    for(const [index,p] of game.players.entries()){
      if(p.title==='CPU'||(peer&&index!==(peer.role==='host'?0:1)))continue
      if(night()){
        shiftBest=Math.max(shiftBest,p.card.total)
        if(game.seed===today())dayBest=Math.max(dayBest,p.card.total)
      }else best=Math.max(best,p.card.total)
    }
    save();showScores()
  }else if(night())audio.dispatch()
}
function disconnect(){
  const old=peer;peer=null
  if(old){old.channel.onclose=old.channel.onmessage=null;old.close()}
}
function newGame(mode,connection=null,seed=0){
  hidePanel()
  if(connection!==peer)disconnect()
  peer=connection;round=0;game=seed?shift(mode,seed):match(mode);audio.stop()
  lastPlay=replay=null
  localRematch=remoteRematch=false
  ready()
}
function hidePanel(){
  cancelSetup?.();cancelSetup=null
  if(dialog.open)dialog.close()
  mix()
  last=0;drag=null
}
function panel(title,template){
  cancelSetup?.();cancelSetup=null
  drag=null
  $('#heading').textContent=title
  content.replaceChildren()
  if(template)content.append($('#'+template).content.cloneNode(true))
  heldAim=null
  if(!dialog.open)dialog.showModal()
  mix()
  dialog.scrollTop=0
  dialog.querySelector('.close')?.focus({preventScroll:true})
}
function option(label,action,cls='primary'){
  const el=add(content,'button',label,cls)
  el.onclick=action
  return el
}
function changeMode(mode,seed=0){
  const start=()=>mode==='lan'?pair():newGame(mode,null,seed)
  if(game.done||(!game.seq&&state==='aim'&&!peer))return start()
  panel('Leave this game?')
  add(content,'p',peer?'This ends the Wi-Fi connection.':'A new game clears this scorecard.')
  option('Continue',start)
  option('Keep bowling',hidePanel,'secondary')
}
function banner(title,tag){
  const strip=add(content,'div','','shift-intro')
  add(strip,'span','Millstadt EMS')
  add(strip,'strong',title)
  add(strip,'small',tag)
  strip.append(rig.cloneNode())
}
function fleetLink(){
  if(!onWeb())return
  const link=add(content,'a','Meet the Millstadt EMS fleet  →','fleet-link')
  link.href='/fleet'
}
function briefing(){
  updateDay()
  panel('Night Shift')
  banner('Lane 39','Six calls · One roll each')
  add(content,'p','Hit the gold pins on five different calls. On the last one, Medic 3935, Fire and Police roll together.','brief')
  if(shiftBest)add(content,'p','Today’s best '+dayBest+'  ·  All-time '+shiftBest,'record')
  const options=add(content,'div','','options')
  const addMode=(label,mode,extra='')=>{
    const button=add(options,'button',label)
    if(extra)add(button,'span',extra)
    button.onclick=()=>changeMode(mode,today())
  }
  addMode('Start shift','solo','Today’s route')
  addMode('Bowl against the computer','cpu')
  const group=add(options,'div','Pass & play','group')
  const players=add(group,'div','')
  for(const count of ['2','3','4'])add(players,'button',count).onclick=()=>changeMode(count,today())
  addMode('Wi-Fi play','lan','Host Night Shift')
  if(night())addMode('Classic ten-pin','solo')
  fleetLink()
}
function menu(){
  panel('Game menu','menuOptions')
  const graphics=content.querySelector('#graphics')
  const label=()=>graphics.querySelector('span').textContent=smoothMotion?'Smooth':'Auto'
  label()
  graphics.onclick=()=>{
    smoothMotion=!smoothMotion
    lane.quality(smoothMotion);label();save();dirty=true
  }
  if(peer){
    const who=peer.role==='host'?1:2
    add(content,'p','Wi-Fi connected · You are Player '+who)
    option('Finish on one device',lost,'secondary')
  }
  content.querySelectorAll('[data-mode]').forEach(el=>{
    el.onclick=()=>el.dataset.mode==='help'?help():el.dataset.mode==='night'?briefing():changeMode(el.dataset.mode)
  })
}
function help(){
  panel('How to play','instructions')
  option('Back to lane',hidePanel)
}
function showScores(){
  panel(game.done?(night()?'Shift complete':'Final scores'):'Scorecard')
  if(game.done){
    const high=Math.max(...game.players.map(p=>p.card.total))
    const winners=game.players.filter(p=>p.card.total===high)
    const title=game.players.length===1?high+(night()?' pts':' / 300'):winners.length===1?winners[0].title+' wins!':'Tie game'
    banner(title,night()?'Night Shift':'Station Bowl')
  }
  for(const p of game.players){
    const h=add(content,'h2',p.title)
    add(h,'b',String(p.card.total))
    frameRow(add(content,'div','','score-row'),p.card)
    if(night())add(content,'p',p.cleared+' of 6 calls cleared  ·  Best streak '+p.longest,'finish')
  }
  if(night()){
    if(shiftBest)add(content,'p','Night Shift best on this device · '+shiftBest,'record')
  }else if(best)add(content,'p','Best on this device · '+best)
  if(!game.done||state!=='done'){
    add(content,'p',night()?'Each pin earns 10 points. Gold only on the cone drill. Clear a call for 100 extra, plus up to 75 for consecutive clears.':'A strike or spare counts once its bonus rolls are in.')
    option('Back to lane',hidePanel)
  } else {
    const next=option(localRematch?'Waiting for opponent…':remoteRematch?'Accept rematch':'Play again',()=>{
      if(!peer)return newGame(game.mode,null,game.seed)
      localRematch=true;send('rematch');rematch()
    })
    next.disabled=localRematch
    if(night()&&!peer)option('New route',()=>newGame(game.mode,null,1+Math.floor(Math.random()*99999998)),'secondary')
    if(!peer&&lastPlay)option('Replay final shot',()=>{hidePanel();playBack()},'secondary')
    if(onWeb()){
      const players=game.players.filter(p=>p.title!=='CPU')
      const player=peer?players[peer.role==='host'?0:1]:players.reduce((a,b)=>a.card.total>=b.card.total?a:b)
      const truck=content.querySelector('.shift-intro img')
      const link=add(content,'a','Save score poster · '+player.card.total+' pts','download')
      link.download='Millstadt-EMS-Station-Bowl.png'
      link.hidden=true
      truck.decode().then(()=>{
        if(!link.isConnected)return
        link.href=poster(game,player,truck).toDataURL('image/png')
        link.hidden=false
      }).catch(()=>link.remove())
    }
    option('Game menu',menu,'secondary')
    fleetLink()
  }
}
function rematch(){
  if(!game.done)return
  if(localRematch&&remoteRematch){
    round++;localRematch=remoteRematch=false
    hidePanel();lastPlay=replay=null;game=night()?shift('lan',game.seed):match('lan');ready()
  } else showScores()
}
function pair(){
  if(peer)newGame('solo')
  panel('Wi-Fi play')
  cancelSetup=setupLan(content,connection=>{
    newGame('lan',connection,connection.seed)
    connection.channel.onclose=lost
    connection.channel.onmessage=receive
  },today())
}
function lost(){
  if(!peer)return
  const waiting=state==='submitted'
  disconnect()
  game.mode='2';localRematch=remoteRematch=false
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
  state='sync';elapsed=0
  if(peer.role==='guest')send('ready')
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
  if(night())shot=shiftShot(shot,game.call)
  lastPlay={shot,rack:game.rack,call:game.call}
  if(peer?.role==='host')send('roll',{shot})
  fired=shot;current().shot={...shot}
  sim=createShot(shot,game.rack)
  state='roll';elapsed=0;stopped=false;settled=null
  controls();audio.roll(shot.power)
}
function burst(count){
  if(reduced?.matches)return
  const box=$('#burst')
  for(let i=0;i<count;i++){
    const part=add(box,'i','')
    const dir=i%2?-1:1
    part.style.cssText='left:'+(50+dir*(14+Math.random()*11))+'%;top:56%;background:'+
      ['#ffca45','#fff4d3','#df472f','#90cbd9'][i%4]+';--x:'+dir*(5+Math.random()*33)+'cqw;--y:-'+
      (10+Math.random()*45)+'cqh;--time:'+(1+Math.random()*.52)+'s'
  }
}
function reveal({remaining,gutter}){
  dirty=true
  if(peer?.role==='host')send('result',{remaining,gutter})
  lastPlay.impact=sim.impactTime;lastPlay.end=sim.time
  const result=night()?dispatchResult(game,remaining,fired):record(game,remaining,gutter)
  state='reveal';elapsed=0
  $('#result strong').textContent=result.title
  $('#result span').textContent=result.subtitle
  $('#result').hidden=false
  if(result.success){audio.clear(result.streak);burst(fired.convoy?65:34)}
  if(['X','/'].includes(result.mark)){audio.celebrate();burst(result.mark==='X'?40:22)}
  if(dialog.open&&$('#heading').textContent==='Scorecard')showScores()
}
function tick(dt){
  elapsed+=dt
  if(heldAim&&available()){
    heldAim.until-=dt
    if(heldAim.until<=0){aim(heldAim.step);heldAim.until+=.068}
  }
  if(replay){
    replay.sim.step(Math.min(.05,dt)*(replay.sim.impactTime==null?.72:.43))
    for(const hit of replay.sim.hits.splice(0))audio.hit({...hit,strength:hit.strength*.62})
    dirty=true
    if(replay.sim.done)finishReplay()
  }else if(state==='roll'){
    // Follow the release, slow briefly as the pocket is hit, then clear deadwood.
    // Use distance down the lane rather than a rebounding ball to ease into
    // impact. Never chase a delayed frame by jumping across the whole pocket.
    const z=sim.travel
    const approach=clamp((z-14.7)/3,0,1)
    const exit=clamp((z-19.1)/3.2,0,1)
    const ease=t=>t*t*(3-2*t)
    const factor=sim.gutter?1.08:1.05-.31*ease(approach)+.62*ease(exit)
    const moving=!sim.done
    // Allow a little more elapsed time on the open lane and after contact.
    // The solver still uses fixed substeps. Keep the pocket legible on slow GPUs.
    const frameLimit=z>=16.4&&z<=19.6?.05:1/12
    if(moving)sim.step(Math.min(frameLimit,dt)*factor)
    if(!stopped&&(z>=18.85||sim.done)){audio.stop();stopped=true}
    for(const hit of sim.hits.splice(0))audio.hit(hit)
    if(moving)dirty=true
    if(sim.done){
      if(peer?.role!=='guest')reveal(sim)
      else if(settled)reveal(settled)
      else if(elapsed>22)lost()
    }
  }else if(state==='reveal'&&elapsed>(night()?1.8:1.45))advance()
  else if(state==='aim'&&!dialog.open&&game.mode==='cpu'&&game.active===1&&elapsed>.96)launch(night()?cpuDispatch(game):computerShot(game))
  else if((state==='submitted'||state==='sync')&&elapsed>25)lost()
}
function edit(fields){
  if(!available())return
  const shot=current().shot
  Object.assign(shot,fields)
  if(night())Object.assign(shot,shiftShot(shot,game.call))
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
  $('#night').onclick=briefing
  $('#replay').onclick=playBack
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
  for(const [button,step] of [[$('#left'),-.02],[$('#right'),.02]]){
    button.onclick=()=>aim(step)
    button.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary||!available())return
      button.setPointerCapture(e.pointerId)
      heldAim={id:e.pointerId,step,until:.33}
    }
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
      if(heldAim?.id===e.pointerId)heldAim=null
    }
  }
  window.addEventListener('blur',()=>{heldAim=drag=null})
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
    KeyR:()=>{if(!e.repeat)playBack()},Digit1:()=>edit({ballId:0}),Digit2:()=>edit({ballId:1}),Digit3:()=>edit({ballId:2}),Space:()=>{if(!e.repeat)bowl()}}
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
  else if(tapped(3))playBack()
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
  frozen=value;last=0;armed=false;drag=heldAim=null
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
    if(!dialog.open||peer){
      if((state==='roll'&&!sim?.done)||replay)lane.sample(dt*1000)
      tick(dt)
    }
    if(dirty)draw()
  }
  requestAnimationFrame(frame)
}
async function init(){
  lane=await makeLane(laneCanvas,fullRack)
  lane.swatches(all('#balls canvas'))
  if(smoothMotion)lane.quality(true)
  listen();sound();ready();draw();notice.hidden=true
  window.addEventListener('district39arcadeexit',dispose)
  window.addEventListener('district39lifecycle',e=>pause(!e.detail.active))
  window.addEventListener('pagehide',e=>e.persisted?pause(true):dispose())
  window.addEventListener('pageshow',()=>pause(false))
  document.addEventListener('visibilitychange',()=>{last=0;drag=null;mix()})
  if(hasInvite())pair()
  else if(location.hash==='#night')briefing()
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
