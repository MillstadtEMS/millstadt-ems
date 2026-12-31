// Forty seconds on focus mitts. As in a bout, timing and display animation
// advance in 60 Hz steps. A punch is judged on its rising edge.
import { roster } from './roster.mjs'
import { backdrop } from './ring.mjs'
import { fighter } from './sprites.mjs'
import { rect, poly, text, shadow, star, strip, surface, ink, paper, ice, mint, night, sun, colors } from './ink.mjs'

const SECOND=60, LENGTH=40*SECOND, INTRO=4*SECOND
const settings={
  rookie:  {start:180, minimum:111, step:9},
  classic: {start:132, minimum:78, step:8},
  pro:     {start:94, minimum:48, step:6}
}
const empty=new Set()
const medals=[5,12,20]
function cue(b,type,word=''){
  b.events.push({type,who:'player',side:b.side,target:b.target,text:word})
}

export function createRush(team='police',playerIndex=0,difficulty='classic'){
  if(team!=='police'&&team!=='fire')throw new TypeError('Unknown team')
  if(!Number.isInteger(playerIndex)||!roster[team][playerIndex])throw new RangeError('Unknown fighter')
  if(!Object.hasOwn(settings,difficulty))throw new TypeError('Unknown difficulty')
  const player={...roster[team][playerIndex],pose:'idle',age:0,duration:0,side:0,target:null}
  return {
    player,cpu:{name:'COACH RIO',pose:'idle',id:player.id},difficulty,phase:'intro',phaseAge:0,
    round:1,clock:LENGTH,score:0,combo:0,bestCombo:0,clean:0,misses:0,stars:0,
    ko:0,bonus:0,powerHits:0,side:0,target:null,span:0,left:0,delay:0,
    feedback:'',award:0,feedbackAge:0,seed:39,bag:[],events:[],
    hint:'Match the lit mitt. Hold up for high punches. Punch alone for low punches.'
  }
}

// Every bag trains all four punches. The first four start with body blows
// and introduce the up modifier, then the sequence mixes without repeats.
function next(b){
  if(!b.bag.length){
    b.bag=[3,2,1,0]
    if(b.side){
      for(let i=3;i>0;i--){
        b.seed=(Math.imul(1664525,b.seed)+1013904223)>>>0
        const j=Math.floor(b.seed/4294967296*(i+1))
        const t=b.bag[i]
        b.bag[i]=b.bag[j]
        b.bag[j]=t
      }
      const last=Number(b.side>0)+(b.target==='head'?2:0)
      if(b.bag[3]===last)b.bag.reverse()
    }
  }
  const n=b.bag.pop(),mode=settings[b.difficulty]
  b.side=n%2===0?-1:1
  b.target=n<2?'body':'head'
  b.span=Math.max(mode.minimum,mode.start-mode.step*Math.floor(b.clean/4))
  b.left=b.span
  b.feedback=''
  b.award=0
  const hand=b.side<0?'left':'right'
  b.hint=(b.target==='head'?'Hold up and punch '+hand+' high.':'Punch '+hand+' low.')+
    (b.bonus?' KO bonus ready.':'')
}
function begin(b){
  b.phase='fight'
  b.phaseAge=0
  cue(b,'bell')
  next(b)
}
function miss(b,reason){
  b.combo=0
  b.misses++
  b.delay=21
  b.feedbackAge=0
  b.feedback=reason
  b.hint=reason
  cue(b,'guard')
}

export function pressRush(b,action,held=empty){
  const ko=action==='ko'
  if(!ko&&action!=='lp'&&action!=='rp')return
  if(b.phase==='intro'){
    if(b.phaseAge>=24)begin(b)
    return
  }
  if(b.phase!=='fight'||b.delay||(ko&&!b.bonus))return
  const side=ko?b.side:action==='lp'?-1:1
  const target=ko?b.target:held.has('up')?'head':'body'
  Object.assign(b.player,{side,target,pose:ko?'power':'punch',special:ko,age:0,duration:ko?25:16})
  cue(b,'swing')
  if(side!==b.side)return miss(b,b.side<0?'TRY LEFT':'TRY RIGHT')
  if(target!==b.target)return miss(b,b.target==='head'?'HOLD UP':'RELEASE UP')

  b.combo++
  b.bestCombo=Math.max(b.bestCombo,b.combo)
  b.delay=b.player.duration
  b.feedbackAge=0
  if(ko){
    b.bonus--
    b.powerHits++
    b.award=300
    b.feedback='POWER!'
    cue(b,'power')
  }else{
    const quick=b.span-b.left<=Math.min(36,b.span*.4)
    b.clean++
    b.award=100+Math.min(10,b.combo-1)*10+(quick?50:0)
    b.feedback=quick?'QUICK!':'NICE!'
    cue(b,'hit')
    if(b.clean%5===0){
      b.bonus++
      b.feedback='KO READY!'
      cue(b,'ready')
    }
    if(b.clean===medals[b.stars]){
      b.stars++
      cue(b,'cheer')
    }
  }
  b.score+=b.award
  b.ko=b.bonus?100:(b.clean%5)*20
  b.hint=b.feedback+' Plus '+b.award+' points.'
}

export function tickRush(b){
  if(b.phase==='end')return
  b.phaseAge++
  if(b.phase==='intro'){
    if(b.phaseAge>=INTRO)begin(b)
    return
  }
  b.clock--
  if(b.clock===0){
    b.phase='end'
    b.phaseAge=0
    b.hint='Time! '+b.clean+' matches and '+b.stars+' stars.'
    cue(b,'bell')
    cue(b,'end')
    return
  }
  const p=b.player
  if(p.pose!=='idle'&&++p.age>=p.duration){
    Object.assign(p,{pose:'idle',side:0,special:false,age:0,duration:0,target:null})
  }
  if(b.delay){
    b.feedbackAge++
    if(--b.delay===0)next(b)
  }else if(--b.left===0)miss(b,'NEXT MITT')
}

// Coach Rio wears the green corner jacket and carries two leather focus
// mitts. Rasterize the static cels once at the same resolution as the ring.
const cels=new Map()
function cel(g,key,width,height,x,y,paint){
  if(!cels.has(key)){
    const t=surface(width,height)
    t.translate(width/2,height/2)
    paint(t)
    cels.set(key,t.canvas)
  }
  g.drawImage(cels.get(key),Math.round(x-width/2),Math.round(y-height/2))
}
const forest='#0a3945',sea='#076465',jade='#17a58a',foam='#6ff4bc',
  leather='#672730',copper='#b05636',orange='#f18d4d',gold='#ffbb29',
  grey='#788ba5',silver='#bed9dd',white='#ffffff'
function jacket(t){
  const p=(...v)=>poly(t,...v)
  for(const i of [-1,1]){
    t.save();t.scale(i,1)
    p(ink,10,31,39,40,44,79,46,111,17,111,12,75)
    p(night,15,35,34,42,41,80,43,110,20,110)
    p(forest,34,47,39,57,44,110,39,110)
    p(jade,35,50,37,52,42,108,40,108)
    t.restore()
  }
  p(ink,-30,8,30,8,43,64,-43,64)
  p(night,-27,10,27,10,34,64,4,48,-5,42,-7,60,-38,64)
  p(ink,-10,-62,-24,-57,-39,-53,-48,-44,-55,-18,-39,-8,-34,23,34,23,39,-8,55,-18,48,-44,39,-53,24,-57,10,-62)
  p(forest,-10,-59,-32,-53,-45,-44,-52,-19,-35,-12,-32,20,32,20,35,-12,52,-19,45,-44,32,-53,10,-59)
  p(sea,-32,-52,-9,-58,9,-58,32,-52,36,-38,29,-17,32,-9,27,6,2,13,-27,8,-32,-5,-28,-12,-35,-23)
  p(jade,-23,-55,19,-55,29,-51,30,-37,25,-24,6,-16,1,-20,-19,-17,-30,-31,-31,-48)
  p(ink,-18,-56,0,-63,18,-56,11,-39,0,-44,-11,-39)
  p(sun,-17,-55,-12,-59,0,-51,12,-59,17,-55,9,-43,0,-48,-9,-43)
  p(foam,-26,-52,-21,-55,-26,-43,-25,-34,-30,-41)
  for(const i of [-1,1]){
    t.save()
    t.scale(i,1)
    p(jade,33,-51,43,-44,47,-32,37,-34)
    p(paper,20,-55,30,-53,42,-46,46,-38,29,-49,22,-50)
    p(gold,46,-34,50,-27,41,-25,36,-28)
    p(sea,8,-14,29,-24,27,-17)
    p(ink,15,-54,17,-53,12,-25,1,-4,0,-6,10,-26)
    p(silver,14,-52,15,-52,10,-27,0,-6,9,-27)
    t.restore()
  }
  rect(t,-17,-38,34,13,forest)
  text(t,'COACH',0,-35,1,paper)
  p(ink,-4,-8,3,-8,5,-4,10,-3,10,1,3,1,2,3,-5,3,-6,-3)
  rect(t,-4,-6,6,6,gold);rect(t,2,-2,6,2,sun);rect(t,-3,-6,4,2,paper)
  rect(t,-2,-3,2,2,copper)
  rect(t,-32,12,64,4,ink);rect(t,-29,13,58,1,jade)
  rect(t,-31,17,62,2,sea)
}
function coachHead(t){
  const p=(...v)=>poly(t,...v)
  p(ink,-22,-15,-16,-22,16,-22,22,-15,22,-4,26,-3,26,5,22,11,19,11,17,17,9,25,-9,25,-17,17,-19,11,-22,11,-26,5,-26,-3,-22,-4)
  p(leather,-21,-2,21,-2,24,0,23,5,18,10,14,18,-14,18,-18,10,-23,5,-24,0)
  p(copper,-17,-15,17,-15,17,12,9,21,-9,21,-17,12)
  p(orange,-16,-11,11,-11,15,5,10,11,-11,11,-16,5)
  p('#ffbf76',-14,3,-11,2,-6,5,-13,6)
  for(const i of [-1,1]){
    t.save()
    t.scale(i,1)
    p(grey,17,-16,21,-13,20,1,18,0,17,9,14,4)
    p(silver,16,-13,20,-9,19,-2,17,-4,16,2)
    p(ink,3,-5,10,-8,14,-6,13,-4,10,-5,4,-2)
    p(paper,4,-2,11,-3,13,1,5,2)
    p(copper,7,4,15,2,12,5)
    p(ink,0,7,7,6,14,10,14,13,4,11)
    p(silver,0,6,7,7,13,10,7,9,5,11,0,9)
    t.restore()
  }
  p(ink,-10,11,0,10,10,11,6,17,0,18,-6,17)
  p(paper,-8,11,8,11,5,14,-5,14)
  p(silver,-16,10,-11,16,-4,18,4,18,11,16,16,10,15,16,8,23,-8,23,-15,16)
  p(paper,-15,13,-7,19,4,19,-1,22,-7,21)
  p(leather,-4,5,0,-3,5,5,0,8)
  p(orange,-3,4,0,-3,3,5,0,6)
  rect(t,-2,3,3,2,'#ffcb8c')
  // A short striped visor leaves his eyes visible even between cues.
  p(ink,-23,-12,-20,-23,-10,-30,10,-30,20,-23,23,-12,26,-8,21,-6,15,-9,0,-11,-15,-9,-21,-6,-26,-8)
  p(copper,-20,-14,-18,-22,-9,-28,9,-28,18,-22,20,-14)
  p(gold,-19,-14,-17,-21,-8,-28,7,-28,15,-22,18,-14)
  p(sun,-16,-18,-13,-24,-7,-28,0,-26,-5,-16)
  p(forest,-10,-15,-6,-28,6,-28,10,-15)
  star(t,0,-21,paper)
  p(ink,-23,-12,-12,-16,12,-16,23,-12,20,-9,0,-12,-20,-9)
  p(jade,-23,-10,-12,-14,11,-14,23,-10,19,-10,0,-12,-19,-10)
  rect(t,-11,-14,15,1,foam)
}
function mitt(t,lit){
  const p=(...v)=>poly(t,...v)
  const edge=lit?orange:'#274866',rim=lit?gold:'#42698b',face=lit?sun:'#7896ab'
  p(ink,-22,-13,-12,-24,11,-24,21,-14,22,5,14,18,12,27,-12,27,-14,18,-22,7)
  p(edge,-20,-12,-11,-22,10,-22,19,-13,20,4,12,17,11,24,-10,24,-12,17,-20,6)
  p(rim,-18,-10,-10,-21,8,-21,18,-12,17,4,10,16,-10,16,-18,5)
  p(ink,-17,-10,-10,-18,9,-18,17,-10,17,5,10,14,-9,14,-17,6)
  p(face,-14,-9,-8,-16,8,-16,14,-9,14,4,8,11,-8,11,-14,4)
  p(lit?paper:silver,-13,-11,-8,-16,8,-16,10,-13,-7,-13,-13,-6)
  p(ink,-12,15,-6,17,9,17,13,15,11,21,-11,21)
  rect(t,-5,18,10,2,lit?paper:grey)
  if(!lit)star(t,0,-2,'#42698b',2)
}
function coach(g,b,cx,time){
  const bob=Math.round(1.6*Math.sin(time*.11)),intro=b.phase==='intro'
  const hit=b.award>0&&b.delay,age=b.feedbackAge
  const recoil=hit?Math.sin(Math.min(1,age/b.player.duration)*Math.PI):0
  const headX=cx+Math.round(2*Math.sin(time*.06)-4*recoil*b.side)
  cel(g,'jacket',116,224,cx,186+bob,jacket)
  cel(g,'head',54,64,headX,113+bob,coachHead)
  for(const s of [-1,1]){
    const x=headX+8*s
    if(time%157<5||recoil>.9)rect(g,x-4,113+bob,8,2,ink)
    else{
      rect(g,x-2+b.side,110+bob,4,5,ink)
      rect(g,x-2+b.side,111+bob,1,1,white)
    }
  }
  for(const s of [-1,1]){
    const active=intro?Math.floor(b.phaseAge/60)%2===(s>0?1:0):s===b.side
    const high=intro?b.phaseAge>=120:b.target==='head'
    const y=(active?(high?119:169):156)+bob-(active?Math.round(6*recoil):0)
    const dx=active?60-Math.round(10*recoil):54
    const x=cx+dx*s
    // Bend both elbows and shoulders with the height of the drill.
    const elbow=Math.round(188+bob+(y-169)*.48)
    g.save()
    g.translate(cx,0);g.scale(s,1)
    poly(g,ink,32,152,48,145,61,elbow-6,59,elbow+5,49,elbow+10,37,elbow+6)
    poly(g,copper,35,154,46,151,58,elbow-4,56,elbow+4,46,elbow+7,39,elbow+3)
    poly(g,orange,39,154,45,153,52,elbow-1,46,elbow+4,41,elbow+1)
    poly(g,ink,dx-11,y+13,dx+11,y+14,60,elbow+5,53,elbow+10,44,elbow+6)
    poly(g,copper,dx-8,y+14,dx+9,y+14,58,elbow+4,53,elbow+8,46,elbow+5)
    poly(g,orange,dx-8,y+14,dx+4,y+14,53,elbow+5,48,elbow+4)
    g.restore()
    if(active){
      const step=Math.round(Math.sin(time*.23)*2)
      for(let i=-1;i<=1;i++){
        const a=x+s*(26+step),z=y+i*14
        poly(g,sun,a,z-3,a+s*(12-i*i*3),z+7*i,a,z+3)
        rect(g,a,z-1,2,2,paper)
      }
      if(!hit&&time%35<24)star(g,x-16,y-18,white,2)
    }
    cel(g,active?'lit':'rest',48,56,x,y,t=>mitt(t,active))
    if(active)text(g,s<0?'L':'R',x,y-9,2,ink,'center',2)
  }
}

// Centered on (x,y). Unfilled stars stay visible on the practice ribbon.
export function medal(g,x,y,stars,scale=1){
  const bright=[grey,orange,silver,sun][stars],base=[night,copper,grey,'#dd731d'][stars]
  g.save()
  g.translate(Math.round(x),Math.round(y));g.scale(scale,scale)
  for(const i of [-1,1]){
    const m=i<0?colors.police:colors.fire
    g.save();g.scale(i,1)
    poly(g,ink,4,-25,25,-25,13,-1,-5,-1)
    poly(g,m[1],5,-23,22,-23,12,-4,-2,-4)
    poly(g,m[3],6,-23,19,-23,10,-8,-1,-8)
    poly(g,paper,11,-23,14,-23,5,-8,2,-8)
    g.restore()
  }
  function disc(r,c){
    const d=Math.round(r*.48)
    poly(g,c,-d,4-r,d,4-r,r,4-d,r,4+d,d,4+r,-d,4+r,-r,4+d,-r,4-d)
  }
  disc(21,ink);disc(19,base);disc(17,bright);disc(14,ink);disc(12,night)
  rect(g,-7,-14,14,2,paper)
  rect(g,-7,19,14,1,bright)
  for(let i=0;i<3;i++){
    const cx=(i-1)*9,y=i===1?1:6
    star(g,cx,y+1,ink)
    star(g,cx,y,i<stars?bright:'#395372')
  }
  if(stars)star(g,14,-9,paper)
  g.restore()
}
function status(g,b,w,top){
  const cx=w/2,wide=w>380,seconds=Math.ceil(b.clock/SECOND),danger=seconds<=5
  const left=wide?17:8,right=w-left
  rect(g,0,0,w,top,ink)
  rect(g,0,top-3,w,2,colors[b.player.team][2])
  strip(g,cx-48,0,96,top-2,night)
  text(g,'MITT RUSH',left,6,1,ice,'left')
  text(g,String(b.score).padStart(6,'0'),left,18,2,sun,'left',1,.35)
  if(wide)text(g,b.player.name,left,37,1,paper,'left')
  text(g,'0:'+String(seconds).padStart(2,'0'),cx,5,3,danger?colors.fire[3]:paper,'center',1)
  text(g,b.clean+' HITS',cx,wide?34:30,1,mint)
  text(g,'COMBO '+b.combo,right,6,1,paper,'right')
  text(g,b.bonus?'KO X'+b.bonus:'KO',right,17,1,b.bonus?sun:ice,'right')
  const n=b.bonus?5:b.clean%5
  for(let i=0;i<5;i++){
    const x=right-80+i*16
    strip(g,x,27,15,6,i<n?sun:'#2d4565',2)
    if(i<n)rect(g,x+2,27,12,1,paper)
  }
  if(wide)text(g,'BEST '+b.bestCombo,right,37,1,ice,'right')
}
function banner(g,cx,top,headline,subtitle,color,fraction=0){
  const width=Math.max(162,headline.length*12+20,subtitle.length*6+18)
  strip(g,cx-width/2,top-1,width,33,ink)
  text(g,headline,cx,top+2,2,color,'center',1,.35)
  text(g,subtitle,cx,top+20,1,paper)
  if(fraction>0){
    const span=width-18
    rect(g,cx-span/2,top+30,span,2,forest)
    rect(g,cx-span/2,top+30,span*fraction,2,fraction<.24?orange:mint)
  }
}
function tutorial(g,b,cx,top,key){
  const seconds=Math.ceil((INTRO-b.phaseAge)/SECOND)
  banner(g,cx,top,'MATCH MITTS','40 SECS WITH '+b.cpu.name,sun)
  strip(g,cx-112,193,224,84,ink,8)
  strip(g,cx-105,195,211,2,jade)
  text(g,'LOW',cx-92,204,1,mint,'left')
  text(g,key('lp')+' OR '+key('rp')+' ALONE',cx+92,204,1,paper,'right')
  text(g,'HIGH',cx-92,217,1,mint,'left')
  text(g,'HOLD '+key('up')+' + PUNCH',cx+92,217,1,paper,'right')
  text(g,'5 MATCHES BANK A KO',cx,233,1,sun)
  text(g,key('ko')+' HITS EITHER MITT FOR +300',cx,245,1,paper)
  strip(g,cx-86,258,172,14,sea)
  text(g,'PUNCH TO START   '+seconds,cx,261,1,paper)
}
const touchKeys={lp:'L',rp:'R',ko:'KO',up:'HEAD'}
const keys={lp:'Z',rp:'X',ko:'C',up:'UP'}
function prompt(g,b,cx,top,bottom,key){
  const high=b.target==='head',left=b.side<0,hand=key(left?'lp':'rp')
  if(!b.delay){
    const cue=(left?'← LEFT ':'RIGHT ')+(high?'HIGH':'LOW')+(left?'':' →')
    banner(g,cx,top,cue,high?'HOLD '+key('up')+' + '+hand:'PRESS '+hand+' ALONE',sun,b.left/b.span)
  }else{
    const feedback=b.feedback.replace('UP',key('up'))
    const detail=b.award?'+'+b.award+' POINTS':high?'HOLD '+key('up')+' + '+hand:'PRESS '+hand+' ALONE'
    banner(g,cx,top,feedback,detail,b.award?mint:orange)
  }
  const y=bottom-31,bonus=b.bonus>0
  strip(g,cx-86,y,172,31,ink)
  for(let i=0;i<3;i++)star(g,cx-63+12*i,y+9,i<b.stars?sun:grey)
  text(g,b.stars===3?'ALL STARS!':medals[b.stars]-b.clean+' TO NEXT STAR',cx+18,y+6,1,paper)
  const leftToKO=5-b.clean%5
  text(g,bonus?'PRESS '+key('ko')+' FOR +300':leftToKO+(leftToKO===1?' MATCH':' MATCHES')+' TO KO',cx,y+19,1,bonus?sun:ice)
}
function sparks(g,b,cx){
  const age=b.feedbackAge-(b.player.special?8:4)
  if(age<0||!b.delay||!b.award)return
  const x=cx+51*b.side,y=b.target==='head'?115:165
  for(let i=0;i<10;i++){
    const a=i*Math.PI*.2+.1,r=15+age*2+i%3*3
    const px=x+r*Math.cos(a),py=y+r*Math.sin(a)
    if(i%2)star(g,px,py,i===5?paper:sun,b.player.special?2:1)
    else rect(g,px,py,3,3,white)
  }
  shadow(g,'+'+b.award,cx+99*b.side,y-12-age,2,mint,'center',1)
}
export function drawRush(g,b,W,H,time,touch,input){
  const key=action=>touch?touchKeys[action]:input?.label(action,input.connected?'pad':'key')||keys[action]
  const cx=W/2,top=W>380?50:43,p=b.player
  backdrop(g,W,H,false,time,b.player.id)
  coach(g,b,cx,time)
  // Step into the selected mitt. Reach the target on the fighter sprite's
  // contact frame, then plant both feet for the next cue.
  const contact=p.special?10:6
  const step=p.duration?Math.sin(Math.PI*.5*Math.min(p.age/contact,(p.duration-p.age)/(p.duration-contact))):0
  fighter(g,p,cx+p.side*44*step,207,true,time,1.30)
  sparks(g,b,cx)
  status(g,b,W,top)
  if(b.phase==='intro')tutorial(g,b,cx,top,key)
  else if(b.phase==='fight')prompt(g,b,cx,top,H,key)
}
