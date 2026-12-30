import {createInput} from './input.mjs'
import {soundEngine} from './audio.mjs'
import {tools,bugs} from './sprites.mjs'
import {chapters} from './waves.mjs'
import {sanitize,question,qualifies} from './rounds.mjs'
import {helpers} from './support.mjs'
import {start,advance,powers,tick,clamp,tools as names,WIDTH,HEIGHT} from './sim.mjs'
import {scene,layout,marquee,drawGame} from './render.mjs'

const $=id=>document.getElementById(id), canvas=document.querySelector('canvas')
const ctx=canvas.getContext('2d',{alpha:false})
const sound=soundEngine(), storage='mems.germin.v1'
const icons={
  levels:'M2 1h2v14H2zM4 2h6v2h5v7h-5V9H4z',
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
for(const id of ['solo','duo','levels','help','scores','exit','pause','full'])$(id).insertAdjacentHTML('afterbegin',icon(id))
let muted=false,records=[]
try{
  const data=JSON.parse(localStorage.getItem(storage)||'{}')
  muted=data.muted===true
  records=sanitize(data.scores)
}catch{ /* Private browsing can disable device storage. */ }
function save(){try{localStorage.setItem(storage,JSON.stringify({muted,scores:records}))}catch{ /* Session scores still work. */ }}
let mode='home',g=null,items=[],choice=0,view,scale=1,top=0,width=0,left=0,epoch=0,effects=[]
let pickedLevel=1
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
  view=scene(w,h,g?h-Math.round(h*.115):undefined,g?.theme||0)
  if(!g){
    const dim=layout(w,h)
    $('ribbon').style.top=dim.sub*scale+'px'
    css.setProperty('--sub',18*dim.scale*scale+'px')
    $('home').style.top=dim.menu*scale+'px'
    if(mode==='home')view.menuBottom=$('home').getBoundingClientRect().bottom/scale+6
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
  if(mode==='levels'&&items.length===41){
    const chapter=chapters[Math.floor(choice/5)]
    $('zone').textContent=chapter?chapter[0]+(choice%5===4?' • '+chapter[5]:''):'Gold numbers are boss levels'
  }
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
  items=['solo','duo','levels','help','scores'].map($)
  $('picked').textContent='LEVEL '+String(pickedLevel).padStart(2,'0')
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
function levels(){
  panel('levels','CHOOSE A LEVEL','<div id="map"></div><p id="zone"></p>',[['BACK',menu]])
  const grid=$('map'),backButton=items.pop()
  for(let level=1;level<=40;level++){
    const b=document.createElement('button')
    b.textContent=String(level).padStart(2,'0')
    b.setAttribute('aria-label','Level '+level)
    b.className=level%5?'stage':'stage boss'
    b.onclick=()=>{pickedLevel=level;menu()}
    grid.append(b);items.push(b)
  }
  items.push(backButton);mark(pickedLevel-1)
}
function help(){
  const tips=['Germs','Fever bugs','Flame critters'].map((name,i)=>'<div>'+picture(bugs[i][0])+name+'<b>'+['Soap bubbles','Ice packs','Water'][i]+'</b>'+picture(tools[i])+'</div>').join('')
  panel('help','HOW TO PLAY','<p>Clear the wave before it reaches town. Match the tool for one hit. Any other tool takes three.</p><p>Match three quickly for double points and triple shots!</p><div class="list">'+tips+'</div><p>Dodge falling germs behind cones and barricades. Hit the gold stethoscope for 500 points.</p>',[['POWER-UPS',powerHelp],['CONTROLS',controls],['BACK',menu]])
}
function powerHelp(){
  const list=['Freeze the wave','Spray one column','Shield your team'].map((tip,i)=>'<div>'+picture(helpers[i])+powers[i]+'<b>'+tip+'</b></div>').join('')
  panel('powers','POWER-UPS','<p>Catch the gold-framed helpers with your ambulance.</p><div class="list">'+list+'</div><p>Watch for a crowned boss every fifth level. Match its tool to drain the meter faster.</p><p>Answer a safety question between waves for a bonus life.</p>',[['BACK',help]])
}
function controls(){
  panel('controls','CONTROLS','<p>P1 &nbsp; Arrows to move, Space to shoot, 1–3 or X for tools.</p><p>P2 &nbsp; A / D to move, F to shoot, G for tools. Share lives and points.</p><p>Touch &nbsp; Drag to move and shoot, or use the buttons.</p><p>Gamepad / stick &nbsp; Move left or right. A / button 1 shoots. X / button 2 switches tools.</p><p>P or Start pauses. M toggles sound.</p>',[['BACK',help],['MAIN MENU',menu]])
}
function scores(){
  const rows=records.map((e,i)=>'<div>'+(i+1)+'. &nbsp; '+e.name+'<b>'+e.score+'</b></div>').join('')
  panel('scores','HIGH SCORES',rows?'<div class="list">'+rows+'</div>':'<p>Play a round to set the first score on this device.</p>',[['BACK',menu]])
}
function resume(){screen('play');$('boost').textContent='';updateHud()}
function pause(){
  if(mode==='play')panel('pause','PAUSED','<p>Level '+g.level+' &nbsp; • &nbsp; '+g.score+' points</p>',[['RESUME',resume],['RESTART',()=>begin(g.players.length)],['MAIN MENU',menu]])
}
function begin(count){
  sound.unlock();g=start(count,pickedLevel);effects=[];hudCache=''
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
  if(g.level>1)announce(g.enemies[0].boss||chapters[g.theme][0])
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
let draft,cursor,teamSize
function showOver(){
  panel('over','ACHOO!','<p>The town catches the sniffles!</p><p>Level '+g.level+' &nbsp; • &nbsp; '+g.score+' points</p>',[['TRY AGAIN',()=>begin(teamSize)],['MAIN MENU',menu]])
}
function showScore(){
  draft=['A','A','A'];cursor=0
  const step=n=>'<button class="letterStep" aria-label="'+(n>0?'Next':'Previous')+' letter">'+icon(n>0?'left':'right')+'</button>'
  const letters=draft.map((ch,i)=>'<div>'+step(1)+'<span aria-label="Letter '+(i+1)+'">'+ch+'</span>'+step(-1)+'</div>').join('')
  panel('entry','HIGH SCORE!', '<p>The town catches the sniffles!</p><p>'+g.score+' points &nbsp; • &nbsp; Level '+g.level+'</p><p>Pick three letters for this device.</p><div id="letters">'+letters+'</div>',[
    ['SAVE SCORE',()=>{
      records=sanitize([...records,{name:draft.join(''),score:g.score}])
      save();showOver()
    }],['SKIP',showOver]
  ])
  Array.from($('letters').children).forEach((col,i)=>{
    const [up,letter,down]=col.children
    up.onclick=()=>changeLetter(i,1);down.onclick=()=>changeLetter(i,-1)
    letter.onclick=()=>{cursor=i;paintDraft()}
  })
  paintDraft()
}
function paintDraft(){
  Array.from($('letters').children).forEach((col,i)=>{
    col.classList.toggle('edit',cursor===i);col.children[1].textContent=draft[i]
  })
  items.forEach((btn,i)=>btn.classList.toggle('selected',cursor===i+3))
}
function changeLetter(index,amount){
  cursor=index
  draft[index]=String.fromCharCode(65+(draft[index].charCodeAt(0)-65+26+amount)%26)
  sound.cue('select');paintDraft()
}
function initials(key){
  if(/^letter[A-Z]$/.test(key)){
    if(cursor>2)cursor=0
    draft[cursor++]=key.at(-1)
  }else if(key==='back'){showOver();return true}
  else if(key==='left'||key==='right')cursor=(cursor+(key==='left'?4:1))%5
  else if(key==='up'||key==='down'){
    if(cursor>2)cursor=cursor===3?4:3
    else changeLetter(cursor,key==='up'?1:-1)
  }else if(key==='start'||key==='fire'){
    if(cursor>2){items[cursor-3].click();return true}
    cursor++
  }
  paintDraft()
  return true
}
function quiz(){
  const q=question(g.level)
  const respond=i=>{
    const good=i===q.correct
    sound.cue(good?'clear':'select')
    panel('answer',good?'+1 LIFE!':'KEEP GOING!','<p>'+q.text+'</p><p class="correct">'+q.answer+'</p>',[['LEVEL '+(g.level+1),()=>{
      g=advance(g,good);effects=[];hudCache='';resume()
      announce(g.enemies[0].boss||'Level '+g.level)
    }]])
  }
  panel('quiz','LEVEL '+g.level+' CLEAR!', '<p>Safety bonus &nbsp; • &nbsp; Earn one life</p><p>'+q.text+'</p>',q.choices.map((answer,i)=>[answer,()=>respond(i)]))
}
let bannerUntil=0
function announce(text){
  $('callout').textContent=text
  bannerUntil=g.elapsed+1.45
}
function finish(){
  teamSize=g.players.length
  if(g.result==='clear'){sound.cue('clear');quiz()}
  else{
    sound.cue('ouch')
    if(qualifies(records,g.score))showScore()
    else showOver()
  }
}
function exit(){
  sound.sync(false,false)
  // This standalone document runs outside the Next router. The offline packer replaces this exit.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')
}
function back(){
  if(mode==='play')pause()
  else if(mode==='pause')resume()
  else if(mode==='home')exit()
  else if(mode==='controls'||mode==='powers')help()
  else if(mode==='entry')showOver()
  else if(mode==='quiz'||mode==='answer')return true
  else menu()
  return true
}
function action(key,i=0){
  if(!active||document.hidden)return
  if(key==='mute'){muted=!muted;save();audio();return}
  if(mode==='entry')return initials(key)
  if(key.startsWith('letter'))return false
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
    const dy=key==='up'?-1:key==='down'?1:0
    let next=choice+(key==='up'||key==='left'?-1:1)
    if(mode==='levels'&&dy){
      const columns=getComputedStyle($('map')).gridTemplateColumns.split(' ').length
      next=choice===40?(dy>0?0:40-columns):choice+columns*dy
      if(next>39||next<0)next=40
    }
    if(mode==='home'&&dy&&innerWidth>=innerHeight){
      next=dy>0?[2,4,0,0,1][choice]:[2,4,0,1,1][choice]
    }
    mark(next);sound.cue('select')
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
    if(!g)marquee(ctx,view,reduced.matches ? .4 : now)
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
          if(event.type==='turbo')announce('TRIPLE SHOT!')
          else if(event.type==='rush')announce('Boss rush!')
          else if(event.type==='power')announce(powers[event.kind]+'!')
          if(event.type!=='shoot')effects.push({...event,time:g.elapsed})
          sound.cue(event.type,event.kind)
        }
        g.events.length=0
        effects=effects.filter(e=>g.elapsed-e.time<.7)
        if(g.elapsed>=bannerUntil&&$('callout').textContent)$('callout').textContent=''
        const boost=[g.turbo?'2x • Triple '+Math.ceil(g.turbo)+'s':g.streak?'Match '+g.streak+'/3':'',g.freeze?'Freeze '+Math.ceil(g.freeze)+'s':'',g.escort?'Shield '+Math.ceil(g.escort)+'s':''].filter(Boolean).join('   ')
        if($('boost').textContent!==boost)$('boost').textContent=boost
        updateHud()
        if(g.result)finish()
      }
      drawGame(ctx,view,now,g,effects)
    }
  }
  requestAnimationFrame(frame)
}
$('solo').onclick=()=>begin(1);$('duo').onclick=()=>begin(2);$('help').onclick=help;$('scores').onclick=scores
$('levels').onclick=levels;$('exit').onclick=exit;$('sound').onclick=()=>action('mute');$('pause').onclick=pause
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
document.addEventListener('fullscreenchange',()=>$('full').setAttribute('aria-label',document.fullscreenElement?'Leave full screen':'Full screen'))
document.addEventListener('pointerover',e=>{
  const i=items.indexOf(e.target.closest('button'))
  if(i!==-1&&e.pointerType==='mouse'&&mode!=='entry')mark(i)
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
$('medic').addEventListener('load',resize)
requestAnimationFrame(frame)
