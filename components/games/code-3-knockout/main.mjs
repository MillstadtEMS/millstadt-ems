import {createRush,tickRush,pressRush,drawRush,medal} from './rush.mjs'
import {progress,award} from './progress.mjs'
import {roster} from './roster.mjs'
import {portrait} from './sprites.mjs'
import {badge} from './badges.mjs'
import {createBout,press,tick} from './sim.mjs'
import {createInput} from './input.mjs'
import {createAudio} from './audio.mjs'
import {action,backdrop,poster,ribbon} from './ring.mjs'
import {colors,rect,poly,strip,text,shadow,star,paper,ink,ice,sun,mint,night} from './ink.mjs'

const KEY='mems.knockout.v1'
const $=id=>document.getElementById(id)
const canvas=$('ring'),g=canvas.getContext('2d',{alpha:false}),pad=$('pad')
const audio=createAudio(),input=createInput(onPress,()=>{audio.play('select');layout()})
const moves={lp:'LEFT PUNCH',rp:'RIGHT PUNCH',ko:'KO PUNCH',up:'AIM HEAD',left:'DODGE LEFT',right:'DODGE RIGHT',down:'BLOCK / DUCK',pause:'PAUSE'}
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
let team='police',mode='menu',returnMode='menu',selected=0,bout=null,fx=null
let W,H,cx,compact,touch,muted=false,scores=[],saved=true,active=true,disposed=false
let time=0,lastTime=0,bank=0,initials=['A','A','A'],cursor=0,typed=0,buttons=[],lastScore=null
const choices={police:0,fire:0}
const formats={ladder:'LADDER',exhibition:'EXHIBITION',rush:'MITT RUSH'}
const levels={rookie:'ROOKIE',classic:'CLASSIC',pro:'PRO'}
const venues=["FIREMEN'S PARK",'ROCKET PARK','MILLSTADT POOL','EMS STATION','LAUREL STREET','TIN MAN FINALS']
let kind='ladder',difficulty='classic',opponent=0,paths=progress()
let stars=0,champ=false,idle=0,demo=0,introduced=false,preview=0
const route=()=>paths[team+'-'+difficulty]
const stop=()=>kind==='ladder'?route().next:opponent
const rival=()=>team==='police'?'fire':'police'
const pick=t=>t===team?choices[t]:kind==='rush'?0:stop()
const finalist=()=>kind==='ladder'&&bout.cpu.id===5
let scoreRush=false
const board=()=>scores.filter(s=>!!s.rush===scoreRush)
let touchMode=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const touchKeys=[...pad.querySelectorAll('button')]
try{
  const data=JSON.parse(localStorage.getItem(KEY))
  paths=progress(data?.paths)
  muted=data?.muted===true
  if(Array.isArray(data?.scores))scores=data.scores.filter(s=>/^[A-Z]{3}$/.test(s?.name)&&Number.isSafeInteger(s.score)&&s.score>=0).slice(0,10)
}catch{saved=false}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify({muted,scores,paths}));saved=true}catch{saved=false}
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
  idle=0
  if(next!=='play')audio.silence()
  if(next==='scores'||next==='result')scoreRush=kind==='rush'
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
function start(rank=stop()){
  bout=kind==='rush'?createRush(team,choices[team],difficulty):createBout(team,choices[team],rank,difficulty)
  stars=0
  champ=false
  fx=null
  lastScore=null
  audio.unlock()
  change('play')
  audio.announce(kind==='rush'?'welcome':'one',true)
}
function finish(){
  if(kind==='rush')stars=bout.stars
  else{
    stars=award(bout,kind==='ladder'?route():null)
    champ=!!stars&&finalist()
    if(stars&&kind==='ladder')save()
  }
  change('result')
  audio.announce(champ?'title':kind==='rush'?'end':!stars?'retry':
    kind==='ladder'&&bout.cpu.id===4?'last':bout.method==='KO'?'ko':'win',true)
}
function voices(event){
  const id=event.type
  if(id==='down'||id==='rise')audio.announce(id,true)
  if(id==='bell'&&bout.phase==='break')audio.announce('bell')
  if(id==='power'||id==='counter')audio.announce(id)
  if(id==='hit'&&event.who==='player'&&bout.combo===3)audio.announce('combo')
  if(id==='ready')audio.announce('charge')
  if(id==='evade'&&bout.counters%5===4)audio.announce('streak')
}
function welcome(){
  if(!introduced&&!muted){audio.announce('welcome',true);introduced=true}
}
function controls(){returnMode=mode;change('controls')}
function toggle(){muted=!muted;save();sound();layout()}
function record(){
  lastScore={name:initials.join(''),score:bout.score,rush:scoreRush}
  scores.push(lastScore)
  scores.sort((a,b)=>b.score-a.score)
  scores=[...board().slice(0,5),...scores.filter(s=>!!s.rush!==scoreRush).slice(0,5)]
  save()
  change('scores')
}
function choose(side){
  const first=!introduced
  team=side;selected=0;layout()
  welcome()
  if(!first)audio.announce(team==='police'?'blue':'red',true)
}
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
  function focus(){
    if(nav&&!input.capturing){
      selected=index
      if(mode==='fighters'&&index<6)preview=index
    }
  }
  el.onfocus=focus
  el.onpointermove=e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))focus()}
  el.onclick=()=>{
    if(input.capturing&&id!=='cancel')return
    idle=0;focus();run();audio.play('select')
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
    if(focus&&w-s.length*6*k>=32){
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
  const y=compact?229:187,w=compact?145:161
  for(const id of ['police','fire']){
    const x=id==='police'?(compact?9:18):W-w-(compact?9:18)
    const f=roster[id][pick(id)]
    add(id,'Choose '+id+' corner',x,compact?110:48,w,y-(compact?110:48)+41,()=>choose(id),
      ()=>ribbon(g,x,y,w,id,id===team,f),false)
  }
  button('start',kind==='rush'?'TRAIN':'FIGHT',cx-66,compact?295:209,132,compact?32:31,2,()=>start(),true)
  for(const [i,[id,title,fn]] of [
    ['fighters','FIGHTERS',()=>{preview=choices[team];change('fighters');selected=preview;welcome()}],
    ['modes','MODES',()=>{change('modes');welcome()}],
    ['controls','CONTROLS',controls],
    ['scores','HIGH SCORES',()=>change('scores')]
  ].entries()){
    const x=compact?14+(i%2)*150:9+i*126,y=compact?333+Math.floor(i/2)*29:255
    button(id,title,x,y,compact?140:115,25,1,fn)
  }
  tools()
}
function fighters(){
  for(const f of roster[team]){
    const i=f.id,x=cx-137+(i%3)*93,y=40+Math.floor(i/3)*63
    add('pick-'+i,'Select '+f.name+' from '+f.agency,x,y,88,59,()=>{
      choices[team]=preview=i
      audio.announce('fighter'+(team==='fire'?6+i:i),true)
      selected=6
    },focus=>{
      const on=i===preview
      rect(g,x,y,88,59,focus?paper:on?sun:colors[team][2])
      rect(g,x+2,y+2,84,55,colors[team][0])
      portrait(g,team,x+(team==='police'?2:86),y+2,.46,i)
      badge(g,f.patch,x+(team==='police'?66:22),y+23,34)
      rect(g,x+2,y+45,84,12,on?sun:ink)
      text(g,f.name,x+44,y+47,1,on?ink:paper)
      if(i===choices[team])star(g,x+(team==='police'?82:6),y+5,sun)
    })
  }
  button('done','DONE',cx-85,244,170,27,1,back)
}
function modes(){
  const choice=(id,title,on,x,y,w,fn)=>{
    button(id,(on?'* ':'')+title,x,y,w,27,1,()=>{fn();layout()})
    $(id).setAttribute('aria-pressed',String(on))
  }
  Object.entries(formats).forEach(([k,title],i)=>choice(k,title,k===kind,cx-141+i*96,43,90,()=>{kind=k}))
  Object.entries(levels).forEach(([k,title],i)=>choice(k,title,k===difficulty,cx-141+i*96,116,90,()=>{difficulty=k}))
  if(kind==='exhibition')for(const d of [-1,1]){
    button(d===1?'opponent':'prev',d===1?'→':'←',cx+d*114-22,181,44,30,2,()=>{
      opponent=(opponent+d+6)%6;layout()
    })
  }
  button('done','DONE',cx-85,241,170,28,1,back)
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
  else if(mode==='fighters')fighters()
  else if(mode==='modes')modes()
  else if(mode==='demo')add('wake','Back to title',0,0,W,H,()=>change('menu'),()=>{})
  else if(mode==='play')gameButtons()
  else if(mode==='paused'){
    top('resume','RESUME',111,back);top('controls','CONTROLS',149,controls)
    top('mute',muted?'SOUND OFF':'SOUND ON',187,toggle)
    top('leave','END FIGHT',225,()=>change('menu'))
  }else if(mode==='scores'){
    top('menu','BACK TO RING',239,()=>change('menu'))
    button('score-mode',scoreRush?'SEE BOXING':'SEE MITT RUSH',cx-99,207,198,26,1,()=>{scoreRush=!scoreRush;layout()})
  }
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
    const advance=kind==='ladder'&&stars&&!champ
    if(advance)top('next','NEXT FIGHT',140,()=>start())
    if(bout.score>0&&(board().length<5||bout.score>board()[4].score)){
      top('enter','ENTER INITIALS',advance?173:156,()=>{
        initials=['A','A','A'];cursor=typed=0;change('entry')
      })
    }
    top('rematch',kind==='rush'?'TRY AGAIN':'REMATCH',advance?206:193,()=>start(bout.cpu.id))
    top('menu','CHANGE CORNERS',advance?239:230,()=>change('menu'))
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
  idle=0
  if(mode==='demo')return change('menu')
  if(a==='back')return back()
  if(mode==='play'){
    if(a==='pause'||a==='accept')return back()
    if(kind==='rush')pressRush(bout,a,held)
    else press(bout,a,held)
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
    if(mode==='fighters'&&['up','down'].includes(a)){
      if(a==='up')selected=selected<3?6:selected===6?4:selected-3
      else selected=selected===6?1:Math.min(6,selected+3)
    }else{
      const delta=a==='down'||a==='right'?1:-1
      selected=(selected+delta+list.length)%list.length
    }
    if(mode==='fighters'&&selected<6)preview=selected
  }
  audio.play('select')
}
function drawMenu(){
  poster(g,W,H,time,pick('police'),pick('fire'))
  rect(g,0,compact?250:205,W,145,ink)
  const info=formats[kind]+(kind==='ladder'?' '+(stop()+1)+'/6':'')+' / '+levels[difficulty]
  if(compact){
    text(g,info,cx,279,1,ice)
    badge(g,'EMS',cx-102,311,32)
    if(route().stars.every(Boolean))star(g,cx+100,310,sun,3)
    else text(g,'1P',cx+101,307,1,sun)
  }else{
    strip(g,cx-74,188,148,16,ink)
    text(g,info,cx,193,1,ice)
    text(g,'← PICK A SIDE →',cx,244,1,paper)
    for(const dir of [-1,1]){
      const x=cx+dir*154
      if(dir===1&&route().stars.every(Boolean))belt(x,240)
      else{
        const count=route().stars.reduce((a,b)=>a+b,0)
        if(dir===1&&count&&kind==='ladder'){
          star(g,x-20,240,sun)
          text(g,count+'/18',x+4,237,1,sun)
        }else{
          for(let i=-1;i<=1;i++)star(g,x+i*16,240,i===0?sun:paper)
        }
      }
    }
  }
}
function belt(x,y){
  rect(g,x-27,y-8,54,16,'#803f22')
  for(const i of [-1,1]){
    rect(g,x+i*20-4,y-5,8,10,sun)
    rect(g,x+i*20-2,y-3,4,6,'#d38f19')
  }
  rect(g,x-14,y-12,28,24,sun)
  rect(g,x-12,y-10,24,20,'#ca6a19')
  rect(g,x-10,y-8,20,16,ink)
  text(g,'39',x,y-3,1,sun)
}
function party(){
  for(let i=0;i<68;i++){
    const x=(i*67+Math.round(Math.sin(i+time*.08)*6)+W)%W
    const y=(i*37+Math.floor(time*(.7+i%5*.22)))%H
    if(Math.abs(x-cx)>144||y<12||y>275)rect(g,x,y,3,i%2?5:2,[sun,paper,'#ff5538',ice,mint][i%5])
  }
}
function panel(){
  const heading={fighters:team.toUpperCase()+' CORNER',modes:'FIGHT NIGHT',paused:'TIME OUT',controls:'CONTROLS',scores:'HIGH SCORES',result:champ?'CHAMPION!':kind==='rush'?'MITT RUSH':bout?.winner==='draw'?'DRAW':bout?.winner==='player'?'YOU WIN!':'GOOD BOUT!',entry:'YOUR INITIALS'}
  backdrop(g,W,H,false,time,stop())
  rect(g,cx-151,6,302,276,ink)
  for(const y of [8,277]){rect(g,cx-147,y,147,2,'#228dde');rect(g,cx,y,147,2,'#ef4537')}
  const tight=['controls','fighters','modes','paused','result'].includes(mode)
  shadow(g,heading[mode],cx,tight?17:30,tight?2:3,sun,'center',1,.5)
  if(mode==='fighters'){
    const f=roster[team][preview]
    text(g,f.agency,cx,170,1,ice)
    text(g,f.quote,cx,185,1,paper)
    text(g,'KO / '+f.signature,cx,201,1,sun)
    text(g,{heavy:'BODY BLOWS',lean:'HEAD JABS',athletic:'DODGES'}[f.build]+' USE LESS STAMINA',cx,219,1,mint)
  }else if(mode==='modes'){
    text(g,{ladder:'WIN SIX FIGHTS TO CLAIM THE BELT',exhibition:'PICK ANY RIVAL FOR A SINGLE BOUT',rush:'40 SECONDS TO MATCH THE LIT MITT'}[kind],cx,81,1,ice)
    text(g,'DIFFICULTY',cx,101,1,sun)
    if(kind==='ladder'){
      const r=route()
      text(g,'NEXT / '+venues[r.next],cx,158,1,paper)
      r.stars.forEach((n,i)=>{
        const x=cx-110+44*i
        text(g,i+1,x,177,2,i===r.next?sun:paper)
        for(let j=0;j<3;j++)star(g,x-10+j*10,201,j<n?sun:'#374b65')
      })
      text(g,r.stars.every(Boolean)?'CHAMPION / PLAY AGAIN FOR MORE STARS':saved?'PROGRESS SAVED ON THIS DEVICE':'THIS SESSION ONLY',cx,220,1,mint)
    }else if(kind==='exhibition'){
      const f=roster[rival()][opponent]
      text(g,f.agency,cx,162,1,ice)
      text(g,f.name,cx,188,2,paper)
      text(g,f.weakness,cx,218,1,sun)
    }else{
      text(g,'HIGH / HOLD UP AND PUNCH',cx,166,1,paper)
      text(g,'LOW / PUNCH ALONE',cx,183,1,paper)
      text(g,'5 HITS BANK A POWER PUNCH',cx,200,1,sun)
      text(g,'EARN STARS AT 5 / 12 / 20 HITS',cx,217,1,mint)
    }
  }
  if(mode==='controls'){
    text(g,'CHOOSE TO REMAP',cx-122,38,1,paper,'left')
    text(g,'KEY',cx+15,38,1,ice);text(g,'GAMEPAD',cx+96,38,1,mint)
    text(g,'PUNCH TO BODY  /  HOLD UP FOR HEAD',cx,199)
    text(g,'HOLD DOWN TO BLOCK  /  TAP TWICE TO DUCK',cx,211)
    text(g,'DODGE THE TELL, THEN PUNCH TO COUNTER',cx,223,1,sun)
    text(g,'CHARGE KO WITH CLEAN HITS',cx,235,1,mint)
  }else if(mode==='scores'){
    text(g,(scoreRush?'MITT RUSH':'BOXING')+' / '+(saved?'ON THIS DEVICE':'THIS SESSION ONLY'),cx,65,1,ice)
    if(!board().length)text(g,'PLAY TO POST YOUR FIRST SCORE',cx,130,1,paper)
    board().forEach((s,i)=>{
      const y=84+i*25,col=s===lastScore?mint:i===0?sun:paper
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
    if(stars)party()
    if(champ)belt(cx-111,26)
    if(kind==='rush'){
      medal(g,cx,65,stars)
      text(g,bout.clean+' MATCHES / '+bout.powerHits+' POWER HITS / '+bout.bestCombo+' STREAK',cx,98,1,ice)
    }else{
      text(g,bout.winner==='draw'?'EVEN ON POINTS':(bout.winner==='cpu'?bout.cpu:bout.player).name+' BY '+bout.method,cx,44)
      text(g,'POINTS  '+bout.player.points+' - '+bout.cpu.points,cx,59,1,ice)
      for(let j=0;j<3;j++)star(g,cx-24+j*24,81,j<stars?sun:'#34455d',2)
      text(g,bout.counters+' COUNTERS  /  BEST COMBO '+bout.bestCombo,cx,97,1,paper)
    }
    text(g,'SCORE '+String(bout.score).padStart(6,'0'),cx,114,2,mint)
  }
  if(mode==='paused'){
    text(g,kind==='rush'?'MITT RUSH':venues[bout.cpu.id]+' / ROUND '+bout.round,cx,45,1,ice)
    text(g,kind==='rush'?'5 HITS BANK A KO':bout.cpu.weakness,cx,64,1,paper)
    text(g,kind==='rush'?'EARN STARS AT 5 / 12 / 20 HITS':'STARS / WIN / 3 COUNTERS / 5 HIT COMBO',cx,84,1,sun)
  }
}
function showcase(){
  const id=demo++%6
  bout=createBout(demo%2?'police':'fire',(id+2)%6,id,'rookie')
  fx=null
  change('demo')
}
function spar(){
  const b=bout
  if(b.phase==='fight'){
    if(b.hint&&b.cpu.duration-b.cpu.age===15)press(b,b.hint==='DODGE RIGHT'?'right':'left')
    if(b.counter&&b.player.pose==='idle')press(b,b.ko===100?'ko':'rp',new Set(['up']))
    if(!b.hint&&!b.counter&&b.phaseAge%71===0)press(b,'lp')
  }
  tick(b)
  if(b.events.length)fx={...b.events[b.events.length-1],life:17}
  b.events.length=0
  if(++idle>1020||b.phase==='end')change('menu')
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
    if(fx&&mode!=='paused'&&!--fx.life)fx=null
    if(mode==='menu'&&++idle>=2100)showcase()
    if(mode==='demo'){spar();continue}
    if(mode!=='play')continue
    if(kind==='rush')tickRush(bout,input.held)
    else{
      tick(bout,input.held)
      if(bout.phase==='intro'&&bout.phaseAge===0)audio.announce(bout.round===2?'two':'three',true)
    }
    for(const event of bout.events){
      audio.play(event.type)
      voices(event)
      if(['tired','hit','guard','power','counter'].includes(event.type))fx={...event,life:17}
    }
    bout.events.length=0
    if(bout.phase==='end')finish()
  }
  if(mode==='menu')drawMenu()
  else if(mode==='demo'){
    action(g,bout,W,H,time,fx,true,input)
    rect(g,0,246,W,42,ink)
    text(g,'DEMO / PRESS ANY BUTTON',cx,259,2,sun)
  }else if(mode==='play'){
    if(kind==='rush')drawRush(g,bout,W,H,time,touch,input)
    else action(g,bout,W,H,time,fx,touch,input)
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
window.addEventListener('gamepaddisconnected',()=>{if(mode==='play')change('paused')})
window.addEventListener('keydown',e=>{
  audio.unlock()
  if(mode==='demo'){e.preventDefault();change('menu');return}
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
