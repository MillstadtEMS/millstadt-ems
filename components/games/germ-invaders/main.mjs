import {createInput} from './input.mjs'
import {soundEngine} from './audio.mjs'
import {tools,bugs} from './sprites.mjs'
import {start,tick,clamp,tools as names,WIDTH,HEIGHT} from './sim.mjs'
import {scene,layout,marquee,drawGame} from './render.mjs'

const $=id=>document.getElementById(id), canvas=document.querySelector('canvas')
const ctx=canvas.getContext('2d',{alpha:false})
const sound=soundEngine(), storage='mems.germin.v1'
const icons={
  solo:'M5 1h6v6H5zM3 8h10v2h2v5H1v-5h2z',
  duo:'M2 2h5v5H2zM10 2h5v5h-5zM1 8h7v2h1v5H0v-5h1zM10 8h5v2h1v5h-5v-6h-1z',
  help:'M1 2h6v1h2V2h6v11H9v1H7v-1H1zM3 5v1h3V5zM3 8v1h3V8zM10 5v1h3V5zM10 8v1h3V8z',
  scores:'M3 1h10v2h3v5h-2v2h-4v2h3v3H3v-3h3v-2H2V8H0V3h3zM2 5v2h2V5zM12 5v2h2V5z',
  exit:'M8 2v3H6v2h9v3H6v2h2v3H5v-2H3v-2H1V6h2V4h2V2z',
  sound:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v6h-2zM12 2h2v2h2v8h-2v2h-2v-2h2V4h-2z',
  silent:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z',
  full:'M1 1h6v2H3v4H1zM9 1h6v6h-2V3H9zM1 9h2v4h4v2H1zM13 9h2v6H9v-2h4z',
  pause:'M3 2h4v12H3zM9 2h4v12H9z',heart:'M0 3h2V1h4v2h4V1h4v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V8H0z',
  left:'M13 1v14L3 8z',right:'M3 1v14L13 8z'
}
function icon(name){return '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[name]+'"/></svg>'}
const picture=s=>'<img alt="" draggable="false" src="'+s.toDataURL()+'">'
for(const id of ['solo','duo','help','scores','exit','pause','full'])$(id).insertAdjacentHTML('afterbegin',icon(id))
let muted=false,records=[]
try{
  const data=JSON.parse(localStorage.getItem(storage)||'{}')
  muted=data.muted===true
  if(Array.isArray(data.scores))records=data.scores.filter(s=>typeof s?.name==='string'&&/^[A-Z]{3}$/.test(s.name)&&Number.isSafeInteger(s.score)&&s.score>0).slice(0,5).map(({name,score})=>({name,score}))
}catch{ /* Private browsing can disable device storage. */ }
function save(){try{localStorage.setItem(storage,JSON.stringify({muted,scores:records}))}catch{ /* Session scores still work. */ }}
let mode='home',g=null,items=[],choice=0,view,scale=1,top=0,width=0,left=0,epoch=0,effects=[]
let hudCache='',lastTime=0,now=0,active=true
const touch=new Map(),pending=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const input=createInput(window,action)
function resize(){
  const W=innerWidth,H=innerHeight,narrow=W<=H,ratio=Math.min(2,devicePixelRatio||1)
  canvas.width=Math.max(1,Math.round(W*ratio));canvas.height=Math.max(1,Math.round(H*ratio))
  const unit=narrow?Math.min(W/236,H/395):Math.min(H/360,W/350)
  const ui=narrow?Math.min(W/222,H/430):Math.min(H/360,W/350)
  const css=document.documentElement.style
  css.setProperty('--u',ui+'px')
  const safe=Math.max(0,parseFloat(getComputedStyle($('tools')).paddingBottom)||0)
  top=g?Math.max(43,42*ui):0
  if(g&&H<460&&!narrow)top=38
  const rows=narrow&&g?g.players.length:1
  const bar=Math.max(46,rows*(narrow?44:38)*ui)+safe
  css.setProperty('--top',top+'px');css.setProperty('--bar',bar+'px')
  const height=g?Math.max(1,H-top-bar):H
  width=g?Math.min(W,height*2.45):W;left=(W-width)/2
  scale=g?Math.min(height/HEIGHT,width/235):unit
  const w=Math.round(width/scale),h=Math.round(height/scale)
  view=scene(w,h,g?h-Math.round(h*.115):undefined)
  if(!g){
    const dim=layout(w,h)
    $('ribbon').style.top=dim.sub*scale+'px'
    css.setProperty('--sub',18*dim.scale*scale+'px')
    $('home').style.top=dim.menu*scale+'px'
  }
  ctx.imageSmoothingEnabled=false
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#101940';ctx.fillRect(0,0,W,H)
  ctx.setTransform(ratio*width/w,0,0,ratio*height/h,ratio*left,ratio*top)
  touch.clear()
}
function audio(){
  $('sound').innerHTML=icon(muted?'silent':'sound')
  $('sound').setAttribute('aria-label',muted?'Unmute':'Mute')
  $('sound').setAttribute('aria-pressed',String(muted))
  sound.sync(!muted&&active&&!document.hidden,mode==='play')
}
function mark(index){
  if(!items.length)return
  choice=(index+items.length)%items.length
  items.forEach((item,i)=>item.classList.toggle('selected',i===choice))
  if(mode!=='home')items[choice].scrollIntoView({block:'nearest'})
}
function screen(next){
  input.reset();pending.clear();touch.clear();epoch++;mode=next
  document.body.dataset.screen=next
  $('title').hidden=mode!=='home'
  $('hud').hidden=!g
  $('hud').inert=next!=='play'
  $('pause').hidden=next!=='play'
  $('shade').hidden=next==='home'||next==='play'
  $('panel').replaceChildren();items=[];choice=0
  $('callout').textContent=''
  audio();resize()
}
function menu(){
  g=null;effects=[];screen('home')
  items=['solo','duo','help','scores'].map($)
  mark(0)
}
function panel(next,heading,body,actions){
  screen(next)
  const p=$('panel')
  p.innerHTML='<h2 id="heading">'+heading+'</h2>'+body
  for(const [title,fn] of actions){
    const b=document.createElement('button')
    b.textContent=title;b.className='slab'+(items.length?' cyan':'')
    b.onclick=fn;items.push(b);p.append(b)
  }
  mark(0)
}
function help(){
  const tips=['Germs','Fever bugs','Flame critters'].map((name,i)=>'<div>'+picture(bugs[i][0])+name+'<b>'+['Soap bubbles','Ice packs','Water'][i]+'</b>'+picture(tools[i])+'</div>').join('')
  panel('help','HOW TO PLAY','<p>Clear the wave before it reaches town. Match the tool for one hit. Any other tool takes three.</p><div class="list">'+tips+'</div><p>Dodge falling germs behind cones and barricades. Hit the gold stethoscope for 500 points.</p>',[['CONTROLS',controls],['BACK',menu]])
}
function controls(){
  panel('controls','CONTROLS','<p>P1 &nbsp; Arrows to move, Space to shoot, 1–3 or X for tools.</p><p>P2 &nbsp; A / D to move, F to shoot, G for tools. Share lives and points.</p><p>Touch &nbsp; Drag to move and shoot, or use the buttons.</p><p>Gamepad / stick &nbsp; Move left or right. A / button 1 shoots. X / button 2 switches tools.</p><p>P or Start pauses. M toggles sound.</p>',[['BACK',help],['MAIN MENU',menu]])
}
function scores(){
  const rows=records.map((e,i)=>'<div>'+(i+1)+'. &nbsp; '+e.name+'<b>'+e.score+'</b></div>').join('')
  panel('scores','HIGH SCORES',rows?'<div class="list">'+rows+'</div>':'<p>Play a round to set the first score on this device.</p>',[['BACK',menu]])
}
function resume(){screen('play');updateHud()}
function pause(){
  if(mode==='play')panel('pause','PAUSED','<p>Level '+g.level+' &nbsp; • &nbsp; '+g.score+' points</p>',[['RESUME',resume],['RESTART',()=>begin(g.players.length)],['MAIN MENU',menu]])
}
function begin(count){
  sound.unlock();g=start(count);effects=[];hudCache=''
  const toolsNode=$('tools');toolsNode.replaceChildren();toolsNode.classList.toggle('duo',count===2)
  g.players.forEach((p,i)=>{
    const pad=document.createElement('div');pad.className='pad'
    const compact=count>1
    if(compact)pad.innerHTML='<span>P'+(i+1)+'</span>'
    for(const [k,title] of [['left',icon('left')],['right',icon('right')],...names.map((name,j)=>['tool'+j,picture(tools[j])+(compact?'':'<span class="toolName">'+name+'</span>')]),['fire','FIRE']]){
      const b=document.createElement('button')
      b.dataset.action=k
      b.setAttribute('aria-label','P'+(i+1)+' '+(k.startsWith('tool')?names[k.at(-1)]:k))
      b.innerHTML=title
      if(k.startsWith('tool'))b.onclick=()=>action(k,i)
      else{
        if(k==='fire')b.className='tap'
        b.onpointerdown=e=>{
          e.preventDefault();sound.unlock();b.setPointerCapture(e.pointerId)
          touch.set(e.pointerId,{i,k})
          if(k==='fire')pending.add(i)
        }
        b.onlostpointercapture=e=>touch.delete(e.pointerId)
      }
      pad.append(b)
    }
    toolsNode.append(pad)
  })
  resume();sound.cue('select')
}
function updateHud(){
  const code=[g.score,g.lives,g.level,...g.players.map(p=>p.tool)].join('-')
  if(code===hudCache)return
  hudCache=code
  $('score').textContent=String(g.score).padStart(6,'0')
  $('level').textContent=String(g.level).padStart(2,'0')
  $('lives').innerHTML=icon('heart')+'<strong>'+g.lives+'</strong>'
  $('lives').setAttribute('aria-label',g.lives+' lives')
  document.querySelectorAll('.pad').forEach((pad,i)=>{
    for(const btn of pad.querySelectorAll('[data-action^="tool"]')){
      const on=btn.dataset.action==='tool'+g.players[i].tool
      btn.classList.toggle('chosen',on);btn.setAttribute('aria-pressed',String(on))
    }
  })
}
function finish(){
  const clear=g.result==='clear'
  sound.cue(clear?'clear':'ouch')
  panel('over',clear?'LEVEL CLEAR!':'ACHOO!',(clear?'':'<p>The town catches the sniffles!</p>')+'<p>'+g.score+' points</p>',[['TRY AGAIN',()=>begin(g.players.length)],['MAIN MENU',menu]])
}
function exit(){
  sound.sync(false,false)
  if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')
}
function back(){
  if(mode==='play')pause()
  else if(mode==='pause')resume()
  else if(mode==='home')exit()
  else if(mode==='controls')help()
  else menu()
  return true
}
function action(key,i=0){
  if(key.startsWith('letter'))return false
  if(!active)return
  if(key==='mute'){muted=!muted;save();audio();return}
  if(key==='back'){back();return}
  if(mode==='play'){
    if(key==='pause'||key==='start'){pause();return}
    const p=g.players[i]
    if(!p)return
    if(key==='fire')pending.add(i)
    if(['up','down','next','prev'].includes(key)||key.startsWith('tool')){
      p.tool=key.startsWith('tool')?Number(key.at(-1)):(p.tool+(key==='prev'||key==='down'?2:1))%3
      updateHud();sound.cue('switch',p.tool)
    }
  }else if(mode==='pause'&&(key==='pause'||key==='start'))resume()
  else if(['left','right','up','down'].includes(key)){
    mark(choice+(key==='up'||key==='left'?-1:1));sound.cue('select')
  }else if(key==='start'||key==='fire')items[choice]?.click()
}
function drag(e){
  const info=touch.get(e.pointerId)
  if(info?.k==='drag')info.x=clamp((e.clientX-left)*WIDTH/width,0,WIDTH)
}
canvas.onpointerdown=e=>{
  if(mode!=='play')return
  sound.unlock()
  const i=g.players.length===2&&e.clientX>innerWidth/2?1:0
  canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,{i,k:'drag'});pending.add(i);drag(e)
}
canvas.onpointermove=drag
canvas.onlostpointercapture=e=>touch.delete(e.pointerId)
function frame(time){
  const dt=Math.max(.0001,Math.min(.05,(time-lastTime)/1000));lastTime=time
  const before=epoch,states=input.poll(g?.players.length||1)
  if(!document.hidden&&active){
    if(mode==='home'||mode==='play')now+=dt
    if(!g)marquee(ctx,view,reduced.matches?.4:now)
    else{
      if(mode==='play'&&before===epoch){
        for(const {k,i,x} of touch.values()){
          const state=states[i]
          if(k==='drag'){state.move=clamp((x-g.players[i].x)/(185*dt),-1,1);state.fire=true}
          else if(k==='fire')state.fire=true
          else state.move=k==='left'?-1:1
        }
        for(const i of pending)states[i].fire=true
        pending.clear()
        const steps=Math.ceil(dt*60)
        for(let n=0;n<steps;n++)tick(g,dt/steps,states)
        for(const event of g.events){
          if(event.type!=='shoot')effects.push({...event,time:g.elapsed})
          sound.cue(event.type,event.kind)
        }
        g.events.length=0
        effects=effects.filter(e=>g.elapsed-e.time<.7)
        updateHud()
        if(g.result)finish()
      }
      drawGame(ctx,view,now,g,effects)
    }
  }
  requestAnimationFrame(frame)
}
$('solo').onclick=()=>begin(1);$('duo').onclick=()=>begin(2);$('help').onclick=help;$('scores').onclick=scores
$('exit').onclick=exit;$('sound').onclick=()=>action('mute');$('pause').onclick=pause
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
document.addEventListener('fullscreenchange',()=>$('full').setAttribute('aria-label',document.fullscreenElement?'Leave full screen':'Full screen'))
document.addEventListener('pointerover',e=>{
  const i=items.indexOf(e.target.closest('button'))
  if(i!==-1&&e.pointerType==='mouse')mark(i)
})
window.district39Back=back
function suspend(){input.reset();touch.clear();pending.clear();pause();sound.sync(false,false)}
window.addEventListener('blur',suspend)
window.addEventListener('focus',audio)
window.addEventListener('pagehide',suspend)
window.addEventListener('district39arcadeexit',()=>{active=false;suspend()})
window.addEventListener('district39lifecycle',e=>{active=e.detail?.active!==false;if(active)audio();else suspend()})
document.addEventListener('visibilitychange',()=>document.hidden?suspend():audio())
window.addEventListener('resize',resize)
for(const event of ['pointerdown','keydown'])window.addEventListener(event,()=>{sound.unlock();if(mode==='play')audio()},{capture:true})
menu()
document.fonts.ready.then(resize)
requestAnimationFrame(frame)

