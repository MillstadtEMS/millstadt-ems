import {createBout,press,tick} from './sim.mjs'
import {createInput} from './input.mjs'
import {createAudio} from './audio.mjs'
import {action,backdrop,poster,ribbon} from './ring.mjs'
import {rect,poly,strip,text,shadow,star,paper,ink,ice,sun,mint,night} from './ink.mjs'

const KEY='mems.knockout.v1'
const $=id=>document.getElementById(id)
const canvas=$('ring'),g=canvas.getContext('2d',{alpha:false}),pad=$('pad')
const audio=createAudio(),input=createInput(onPress,()=>{audio.play('select');layout()})
const moves={lp:'LEFT PUNCH',rp:'RIGHT PUNCH',ko:'KO PUNCH',up:'AIM HEAD',left:'DODGE LEFT',right:'DODGE RIGHT',down:'BLOCK / DUCK',pause:'PAUSE'}
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
let team='police',mode='menu',returnMode='menu',selected=0,bout=null,fx=null
let W,H,cx,compact,touch,muted=false,scores=[],saved=true,active=true,disposed=false
let time=0,lastTime=0,bank=0,initials=['A','A','A'],cursor=0,typed=0,buttons=[],lastScore=null
let touchMode=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const touchKeys=[...pad.querySelectorAll('button')]
try{
  const data=JSON.parse(localStorage.getItem(KEY))
  muted=data?.muted===true
  if(Array.isArray(data?.scores))scores=data.scores.filter(s=>/^[A-Z]{3}$/.test(s?.name)&&Number.isSafeInteger(s.score)&&s.score>=0).slice(0,5)
}catch{saved=false}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify({muted,scores}));saved=true}catch{saved=false}
}
function sound(){
  audio.sync(active&&!document.hidden&&!muted&&!disposed,mode==='play')
}
function exit(){
  audio.sync(false,false)
  // This standalone page runs outside the Next router. The cabinet packer replaces this navigation.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')
}
function change(next){
  input.reset()
  mode=next
  selected=0
  bank=0
  lastTime=0
  layout()
  sound()
}
function back(){
  if(input.capturing){input.cancel();return}
  switch(mode){
    case 'menu':exit();break
    case 'controls':change(returnMode);break
    case 'play':change('paused');break
    case 'paused':change('play');break
    case 'entry':change('result');break
    default:change('menu')
  }
}
function start(){
  bout=createBout(team)
  fx=null
  lastScore=null
  audio.unlock()
  change('play')
}
function controls(){returnMode=mode;change('controls')}
function toggle(){muted=!muted;save();sound();layout()}
function record(){
  lastScore={name:initials.join(''),score:bout.score}
  scores.push(lastScore)
  scores.sort((a,b)=>b.score-a.score)
  scores=scores.slice(0,5)
  save()
  change('scores')
}
function choose(side){team=side;selected=0;layout()}
function cycle(i,d){
  cursor=i;typed=0
  initials[i]=letters[(letters.indexOf(initials[i])+d+26)%26]
}
function add(id,name,x,y,w,h,run,draw,nav=true){
  const el=document.createElement('button')
  const index=buttons.filter(b=>b.nav).length
  el.id=id;el.setAttribute('aria-label',name)
  if(id==='police'||id==='fire')el.setAttribute('aria-pressed',String(team===id))
  el.style.cssText='left:'+100*x/W+'%;top:'+100*y/H+'%;width:'+100*w/W+'%;height:'+100*h/H+'%'
  function focus(){if(nav&&!input.capturing)selected=index}
  el.onfocus=focus
  el.onpointermove=e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))focus()}
  el.onclick=()=>{
    if(input.capturing&&id!=='cancel')return
    focus();run();audio.play('select')
  }
  $('buttons').appendChild(el)
  buttons.push({id,nav,el,run,paint:()=>draw(nav&&selected===index)})
}
function button(id,s,x,y,w,h,k,run,primary=false){
  add(id,s,x,y,w,h,run,focus=>{
    const on=focus||(primary&&selected===0)
    const c=on?sun:paper
    strip(g,x-2,y,w+4,h+3,ink,8)
    strip(g,x,y,w,h,focus?paper:on?'#d36723':'#4d7791',8)
    strip(g,x+2,y+2,w-4,h-4,on?sun:night,7)
    if(on)strip(g,x+2,y+h-6,w-5,4,'#f79c2b',2)
    const baseline=y+(h-7*k)/2-1
    text(g,s,x+w/2,baseline,k,on?ink:c,'center',k===2?1:0,k===2?.35:0)
    if(focus){
      const left=x+(w-s.length*6*k)/2-9,mid=y+h/2
      poly(g,ink,left,mid-4,left+5,mid,left,mid+4)
    }
  })
}
function tools(){
  add('exit',mode==='menu'?'Back to arcade':'Back',2,1,compact?42:58,23,back,()=>{
    strip(g,4,4,compact?32:53,15,ink)
    shadow(g,compact?'←':'← ARCADE',compact?20:30,8,1,ice)
  },false)
  add('sound',muted?'Turn on sound':'Mute sound',W-38,0,36,24,toggle,()=>{
    const x=W-23
    strip(g,x-12,3,30,17,ink)
    rect(g,x-4,9,5,6,paper)
    poly(g,paper,x,9,x+5,5,x+5,18,x,14)
    if(!muted){rect(g,x+7,9,1,5,ice);rect(g,x+10,7,1,9,ice)}
    else{text(g,'X',x+10,8,1,'#ff7850')}
  },false)
}
function gameButtons(){
  add('pause','Pause fight',0,compact?43:51,44,30,back,()=>{
    strip(g,5,compact?45:53,29,17,ink)
    for(const n of [15,21])rect(g,n,compact?49:57,3,9,paper)
  },false)
  add('sound',muted?'Turn on sound':'Mute sound',W-44,compact?43:51,44,30,toggle,()=>{
    strip(g,W-37,compact?45:53,32,17,ink)
    text(g,muted?'OFF':'SND',W-21,compact?50:58,1,muted?'#ff7850':paper)
  },false)
}
function menu(){
  const y=compact?234:193,w=compact?145:161
  for(const id of ['police','fire']){
    const x=id==='police'?(compact?9:18):W-w-(compact?9:18)
    add(id,id==='police'?'Choose Millstadt PD, Dash Mercer':'Choose Millstadt Fire, Hank Flint',
      x,compact?110:48,w,y-(compact?110:48)+41,()=>choose(id),()=>ribbon(g,x,y,w,id,id===team),false)
  }
  button('start','FIGHT',cx-69,compact?296:216,138,compact?37:32,2,start,true)
  if(compact){
    button('controls','CONTROLS',16,347,137,31,1,controls)
    button('scores','HIGH SCORES',166,347,138,31,1,()=>change('scores'))
  }else{
    button('controls','CONTROLS',49,249,112,26,1,controls)
    button('scores','HIGH SCORES',W-161,249,112,26,1,()=>change('scores'))
  }
  tools()
}
function layout(){
  const vw=document.body.clientWidth,vh=document.body.clientHeight
  compact=vw/vh<1.21
  W=compact?320:512;cx=W/2
  H=compact&&mode==='menu'?394:288
  touch=touchMode&&mode==='play'
  pad.hidden=!touch
  pad.className=(compact?'below ':'')+team
  const bottom=touch&&compact?pad.offsetHeight:0
  const scale=Math.min(vw/W,(vh-bottom)/H)
  document.querySelector('main').style.width=vw+'px'
  $('stage').style.cssText='width:'+Math.round(W*scale)+'px;height:'+Math.round(H*scale)+'px'
  if(canvas.width!==W||canvas.height!==H){
    canvas.width=W;canvas.height=H
  }
  g.imageSmoothingEnabled=false
  canvas.setAttribute('aria-label',mode==='menu'?'Choose a corner. Left for Police, right for Fire. Enter or punch to fight.':mode==='play'?bout.player.name+' versus '+bout.cpu.name:'Code 3 Knockout '+mode)
  $('status').textContent=''
  $('buttons').replaceChildren()
  buttons=[]
  const top=(id,title,y,fn)=>button(id,title,cx-99,y,198,29,1,fn)
  if(mode==='menu')menu()
  else if(mode==='play')gameButtons()
  else if(mode==='paused'){
    top('resume','RESUME',82,back);top('controls','CONTROLS',123,controls)
    top('mute',muted?'SOUND OFF':'SOUND ON',164,toggle)
    top('leave','END FIGHT',205,()=>change('menu'))
  }else if(mode==='scores')top('menu','BACK TO RING',231,()=>change('menu'))
  else if(mode==='controls'){
    Object.entries(moves).forEach(([a,name],i)=>{
      const y=54+i*18
      add('map-'+a,'Map '+name,cx-131,y-5,262,18,()=>{input.capture(a);layout()},focus=>{
        rect(g,cx-131,y-5,262,17,focus?sun:i%2?night:ink)
        text(g,name,cx-122,y,1,focus?ink:paper,'left')
        text(g,input.label(a,'key'),cx+15,y,1,focus?ink:ice)
        text(g,input.label(a,'pad'),cx+96,y,1,focus?ink:mint)
      })
    })
    button('defaults','RESET',cx-126,247,112,26,1,()=>{input.defaults();layout()})
    button('done','DONE',cx+12,247,112,26,1,back)
    if(input.capturing){
      for(const b of buttons)b.el.disabled=true
      add('cancel','Cancel binding',cx-75,154,150,33,()=>input.cancel(),()=>{
        rect(g,cx-143,92,286,101,ink)
        rect(g,cx-143,92,286,2,sun)
        rect(g,cx-143,191,286,2,sun)
        text(g,moves[input.capturing],cx,105,2,sun)
        text(g,'PRESS A KEY OR MOVE A CONTROL',cx,135)
        strip(g,cx-75,155,150,26,night)
        text(g,'CANCEL',cx,164,1,paper)
      },false)
    }
  }else if(mode==='result'){
    if(bout.score>0&&(scores.length<5||bout.score>scores[4].score)){
      top('enter','ENTER INITIALS',147,()=>{
        initials=['A','A','A'];cursor=typed=0;change('entry')
      })
    }
    top('rematch','REMATCH',184,start);top('menu','CHANGE CORNERS',221,()=>change('menu'))
  }else if(mode==='entry'){
    for(let i=0;i<3;i++)for(const d of [1,-1]){
      const x=cx+64*(i-1),y=d===1?77:159
      add('letter-'+i+(d>0?'-up':'-down'),(d===1?'Next':'Previous')+' letter '+(i+1),
        x-29,y,58,32,()=>cycle(i,d),()=>text(g,d===1?'↑':'↓',x,y+7,2,cursor===i?sun:paper),false)
    }
    top('save','SAVE SCORE',227,record)
  }
}
function onPress(a,held){
  if(!active||document.hidden||disposed)return
  if(a==='back')return back()
  if(mode==='play'){
    if(a==='pause'||a==='accept')return back()
    press(bout,a,held)
    return
  }
  audio.unlock()
  if(mode==='entry'){
    if(a==='up'||a==='down')cycle(cursor,a==='up'?1:-1)
    if(a==='left'||a==='right'){cursor=(cursor+(a==='left'?2:1))%3;typed=0}
    if(a==='accept'||a==='ko')record()
    if(a==='lp'||a==='rp'){if(cursor<2)cursor++;else record()}
    return
  }
  if(mode==='menu'&&(a==='left'||a==='right')){
    choose(a==='left'?'police':'fire');audio.play('select');return
  }
  if(a==='pause'&&mode==='paused')return back()
  if(a==='ko'&&mode!=='menu'&&mode!=='result')return back()
  const list=buttons.filter(b=>b.nav)
  if(['accept','lp','rp','ko','pause'].includes(a)){
    list[selected]?.run()
  }else{
    const delta=a==='down'||a==='right'?1:-1
    selected=(selected+delta+list.length)%list.length
  }
  audio.play('select')
}
function drawMenu(){
  poster(g,W,H,time)
  if(!compact){
    rect(g,0,211,W,77,ink)
    rect(g,0,237,166,2,'#205689');rect(g,W-166,237,166,2,'#9d2a2a')
    strip(g,cx-72,187,144,20,ink)
    shadow(g,'← PICK A SIDE →',cx,194,1,paper)
    text(g,touchMode?'TAP A CORNER':'ENTER OR PUNCH',cx,261,1,ice)
  }else{
    rect(g,0,243,W,H-243,ink)
    text(g,'← PICK A SIDE →',cx,282,1,paper)
  }
}
function panel(){
  const heading={paused:'TIME OUT',controls:'CONTROLS',scores:'HIGH SCORES',result:bout?.winner==='draw'?'DRAW':bout?.winner==='player'?'YOU WIN!':'GOOD BOUT!',entry:'YOUR INITIALS'}
  backdrop(g,W,H,false,time)
  rect(g,cx-151,6,302,276,ink)
  for(const y of [8,277]){rect(g,cx-147,y,147,2,'#228dde');rect(g,cx,y,147,2,'#ef4537')}
  shadow(g,heading[mode],cx,mode==='controls'?17:30,mode==='controls'?2:3,sun,'center',1,.5)
  if(mode==='controls'){
    text(g,'CHOOSE TO REMAP',cx-122,38,1,paper,'left')
    text(g,'KEY',cx+15,38,1,ice);text(g,'GAMEPAD',cx+96,38,1,mint)
    text(g,'PUNCH TO BODY  /  HOLD UP FOR HEAD',cx,199)
    text(g,'HOLD DOWN TO BLOCK  /  TAP TWICE TO DUCK',cx,211)
    text(g,'DODGE THE TELL, THEN PUNCH TO COUNTER',cx,223,1,sun)
    text(g,'CHARGE KO WITH CLEAN HITS',cx,235,1,mint)
  }else if(mode==='scores'){
    text(g,saved?'ON THIS DEVICE':'THIS SESSION ONLY',cx,66,1,ice)
    if(!scores.length)text(g,'FINISH A BOUT TO POST A SCORE',cx,130,1,paper)
    scores.forEach((s,i)=>{
      const y=87+i*26,col=s===lastScore?mint:i===0?sun:paper
      if(i===0)star(g,cx-113,y+7,sun)
      text(g,(i+1)+'  '+s.name+'  '+String(s.score).padStart(6,'0'),cx,y,2,col)
    })
  }else if(mode==='entry'){
    for(let i=0;i<3;i++){
      const x=cx+(i-1)*64
      text(g,initials[i],x,114,5,i===cursor?sun:paper)
      rect(g,x-18,153,36,2,i===cursor?sun:paper)
    }
    text(g,window.parent===window&&!input.connected?'TYPE INITIALS  /  ENTER TO SAVE':'↑ ↓ LETTER   ← → MOVE   KO SAVE',cx,203,1,ice)
  }else if(mode==='result'){
    text(g,bout.winner==='draw'?'EVEN ON POINTS':(bout.winner==='cpu'?bout.cpu:bout.player).name+' BY '+bout.method,cx,72)
    text(g,'POINTS  '+bout.player.points+' - '+bout.cpu.points,cx,92,1,ice)
    text(g,'SCORE '+String(bout.score).padStart(6,'0'),cx,114,2,mint)
  }
  if(mode==='paused')text(g,'ROUND '+bout.round,cx,61)
}
function frame(now){
  if(disposed)return
  requestAnimationFrame(frame)
  if(!active||document.hidden)return
  input.poll()
  const step=1000/60
  bank+=lastTime?Math.min(150,now-lastTime):step
  lastTime=now
  // Browsers round timestamps. Keep the accumulated remainder (including
  // small negatives) so 16.6 ms steps render without skipping a display frame.
  const threshold=step-1
  if(bank<threshold)return
  while(bank>=threshold){
    bank-=step
    if(mode!=='paused')time++
    if(mode!=='play')continue
    if(fx&&!--fx.life)fx=null
    tick(bout,input.held)
    for(const event of bout.events){
      audio.play(event.type)
      if(['tired','hit','guard','power','counter'].includes(event.type))fx={...event,life:17}
    }
    bout.events.length=0
    if(bout.phase==='end')change('result')
  }
  if(mode==='menu')drawMenu()
  else if(mode==='play'){
    action(g,bout,W,H,time,fx,touch,input)
    if(touch){
      $('punches').classList.toggle('ready',bout.ko===100)
      for(const b of touchKeys)b.classList.toggle('on',input.held.has(b.dataset.move))
    }
    const msg=bout.hint||(bout.counter?'Counter!':bout.phase==='count'?'Count '+bout.count:'Round '+bout.round)
    if($('status').textContent!==msg)$('status').textContent=msg
  }else panel()
  for(const b of buttons)b.paint()
}
function pause(){
  input.reset()
  if(mode==='play')change('paused')
  if(mode==='controls')layout()
  audio.sync(false,false)
}
window.district39Back=back
window.addEventListener('district39lifecycle',e=>{
  active=e.detail?.active!==false
  if(active)sound();else pause()
})
window.addEventListener('district39arcadeexit',()=>{disposed=true;input.destroy();audio.destroy()})
for(const e of ['blur','pagehide'])window.addEventListener(e,pause)
for(const e of ['focus','pageshow'])window.addEventListener(e,sound)
document.addEventListener('visibilitychange',()=>document.hidden?pause():sound())
window.addEventListener('resize',layout)
window.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('keydown',e=>{
  audio.unlock()
  // In a cabinet, letter keys may be wired directly to the three buttons.
  if(mode!=='entry'||window.parent!==window||e.metaKey||e.ctrlKey||e.altKey)return
  if(/^[a-z]$/i.test(e.key)){
    e.preventDefault()
    if(!e.repeat){
      initials[cursor]=e.key.toUpperCase()
      typed=Math.min(3,typed+1)
      cursor=Math.min(cursor+1,2)
    }
  }else if(e.key==='Backspace'){
    e.preventDefault()
    if(typed<3)cursor=Math.max(0,cursor-1)
    typed=Math.max(0,typed-1)
    initials[cursor]='A'
  }
},true)
window.addEventListener('pointerdown',e=>{
  audio.unlock()
  if(e.pointerType==='touch'&&!touchMode){touchMode=true;if(mode==='play')layout()}
},true)
for(const b of touchKeys){
  b.onpointerdown=e=>{
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    input.touch(b.dataset.move,true,e.pointerId)
  }
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>input.touch(b.dataset.move,false,e.pointerId)
}
layout()
sound()
requestAnimationFrame(frame)
