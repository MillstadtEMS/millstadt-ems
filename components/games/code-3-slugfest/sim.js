// The host and the same-screen game use the identical clock and rules.
// Times are seconds. Only completed plate appearances affect streaks.
import {wallDistance} from './field.js'
export const pitches=['Fastball','Curve','Changeup']
export const flightTime=type=>({blast:2.52,wall:2.08,dive:1.64,gap:1.56,pop:1.53})[type]
export const clamp=n=>Math.max(0,Math.min(1,n))
export const inning=s=>Math.floor(s.half/2)+1
export const batting=s=>s.half%2

export function newGame(humans=[true,false,false,false],config={teams:[0,1],kits:[1,0]}){
  return {phase:'set',t:0,serial:0,humans,config,score:[0,0],half:0,strikes:0,outs:0,bases:0,
    hits:[0,0],ks:[0,0],hot:[0,0],heatK:[0,0],lineup:[0,0],line:[[0],[0]],
    call:'Play ball',lineText:'Welcome to Tuffy Mueth Field!',swing:null,play:null,pitchCount:0}
}
function phase(s,p){s.t=0;s.phase=p;s.serial++}
export function roles(s){
  const a=batting(s),d=1-a
  const bat=s.humans[a+2]&&(!s.humans[a]||s.lineup[a]%2)?a+2:a
  const pitch=s.humans[d+2]&&(!s.humans[d]||s.lineup[a]%2)?d+2:d
  const mate=i=>i<2?i+2:i-2
  return {bat,pitch,field:s.humans[mate(pitch)]?mate(pitch):pitch,run:s.humans[mate(bat)]?mate(bat):bat}
}
export function publicState(s){
  // Strip private inputs from the live projection. Never send an unreleased pitch, the CPU's
  // timed inputs, or the defense's future reaction to a LAN client.
  const out={...s};delete out.choice;delete out.cpu
  if(s.phase==='set'||s.phase==='windup'){delete out.speed;delete out.kind}
  return out
}
function windup(s,kind){
  s.choice=kind;s.swing=null;s.play=null;s.highlight=null;s.cpu={};s.pitchCount++
  phase(s,'windup')
}
function release(s){
  s.kind=s.choice
  const d=1-batting(s)
  s.speed=[.76,.94,1.09][s.kind]-(s.heatK[d]>=3?.09:0)
  // Each pitch changes how far ahead of the actual pitch the CPU predicts contact.
  const miss=(Math.random()-.5)*(.41+s.kind*.05)
  s.cpu.swing=Math.random()<.18?null:Math.max(.1,s.speed+miss)
  phase(s,'pitch')
}
function result(s,call,lineText){
  s.call=call;s.lineText=lineText;phase(s,'result')
}
function record(s,n,k=false){
  const a=batting(s),d=1-a
  s.strikes=0;s.lineup[a]++
  s.hot[a]=n?s.hot[a]+1:0
  s.heatK[d]=k?s.heatK[d]+1:0
  if(k)s.ks[d]++
  if(!n){s.outs++;return}
  s.hits[a]++
  // Bits 0..2 are occupied bags. Move everyone together including the batter.
  let mask=((s.bases<<1)|1)<<(n-1)
  s.bases=mask&7
  for(let m=mask>>3;m;m>>=1){s.score[a]+=m&1;s.line[a][inning(s)-1]+=m&1}
}
function contact(s){
  const off=s.swing==null?1:s.swing-s.speed
  const a=batting(s),d=1-a
  const err=Math.abs(off)/(s.hot[a]>=3?1.38:1)*(s.heatK[d]>=3?1.17:1)
  if(err>.184){
    if(++s.strikes===3){
      record(s,0,true)
      result(s,'Strikeout',s.heatK[d]===3?'Three cold Ks. That arm is on fire!':'Grab a seat. That pitch had a curfew!')
    }else result(s,'Strike '+s.strikes,s.swing==null?'Caught looking. Swing when the needle hits white.':off<0?'Too early. Let it come to you.':'Too late. Start a little sooner.')
    return
  }
  const type=err<.029?'blast':err<.057?'wall':err<.099?'gap':err<.153?'dive':'pop'
  const angle=Math.sign(off)*(.035+Math.random()*.21+err*2.48)
  const wall=wallDistance(angle)
  const distance=type==='blast'?wall+12+Math.round(18*(1-err/.029)):type==='wall'?wall:type==='gap'?wall*.77:type==='pop'?28:38+Math.random()*10
  s.play={type,angle,distance,wall,from:s.bases,n:type==='blast'||type==='wall'?4:type==='gap'?2:1,
    swing:s.swing,attempt:null,turbo:0,tackle:[false,false],caught:false,batNum:s.lineup[a],pitNum:s.lineup[d]}
  s.cpu.catch=Math.random()<(type==='wall'?.27:.42)
  s.cpu.tackle=Math.random()<.27;s.cpu.rush=Math.random()<.41
  phase(s,'flight')
}
export function action(s,seat,key,at=s.t){
  if(!s.humans[seat]||!['a','b','x'].includes(key))return
  const {bat,pitch,field,run}=roles(s),p=s.play
  if(s.phase==='set'){
    if(seat===pitch)windup(s,['a','b','x'].indexOf(key))
    else if(seat===bat&&!s.humans[pitch])windup(s,Math.floor(Math.random()*3))
  }else if(s.phase==='pitch'&&seat===bat&&key==='a'&&s.swing==null)s.swing=at
  else if(s.phase==='flight'){
    if(seat===field&&key==='a'&&p.attempt==null)p.attempt=at/flightTime(p.type)
    if(seat===run&&key==='b')p.turbo=1
  }else if(s.phase==='run'){
    if(seat===run&&key==='b'&&at<.84)p.turbo=1
    if((seat===run||seat===field)&&key==='x'&&at<1.18)p.tackle[seat%2]=true
  }else if(s.phase==='brawl'&&(seat===field||seat===run)&&key==='a'){
    const i=seat%2
    if(at-p.last[i]>.07){p.press[i]++;p.last[i]=at}
  }else if(s.phase==='replay'&&key==='a')finishPlay(s)
  else if(s.phase==='change'&&key==='a')phase(s,'set')
}
function complete(s,n,caption,phrase,highlight){
  const p=s.play
  p.earned=n
  record(s,n)
  if(s.hot[batting(s)]===3)phrase='Three hits running. The bats are on fire!'
  s.highlight=highlight
  result(s,caption,phrase)
}
function land(s){
  const p=s.play
  p.caught=p.type==='pop'||(['wall','dive'].includes(p.type)&&p.attempt>=.64&&p.attempt<=.96)
  if(p.caught){
    if(p.type==='pop')complete(s,0,'Fly out','Glove first. Autographs later.',null)
    else if(p.type==='wall')complete(s,0,'Robbed!','He brought a ladder in his back pocket!','flight')
    else complete(s,0,'Diving catch','Grass stains look good on a highlight reel!','flight')
  }else if(p.n===4){
    complete(s,4,((p.from===7?'Grand slam':'Home run')+' · '+Math.round(3.281*(p.distance+(p.type==='wall'?3:0)))+' ft'),
      p.type==='wall'?'That one shaved the fence!':'Somebody check the next ZIP code!','flight')
  }else phase(s,'run')
}
function atBag(s){
  const p=s.play,a=batting(s),d=1-a
  if(p.tackle[a]||p.tackle[d]){
    p.press=[0,0];p.last=[-1,-1]
    phase(s,'brawl')
  }else if(p.turbo)complete(s,p.n+1,p.n===1?'Turbo double':'Turbo triple','Those cleats need a speed limit!',null)
  else complete(s,p.n,p.n===1?'Single':'Double',p.n===1?'A line drive with a delivery receipt!':'Split the gap, take two!',null)
}
function settle(s){
  const p=s.play,a=batting(s),d=1-a
  const points=i=>p.press[i]+(p.tackle[i]?2:0)+(i===a?p.turbo:0)
  p.winner=points(a)>points(d)?a:d
  if(p.winner===a)complete(s,p.n+p.turbo,'Safe!','The dust settles and the runner stays!','brawl')
  else complete(s,0,'Tagged out','A little thunder at the bag!','brawl')
}
function gameOver(s,reason){s.reason=reason;phase(s,'end')}
function finishPlay(s){
  const i=inning(s),bottom=batting(s),diff=s.score[1]-s.score[0]
  if(bottom&&i>=5&&diff>0)return gameOver(s,'Walk-off')
  if(bottom&&i>=3&&diff>=10)return gameOver(s,'Mercy rule')
  if(s.outs<3){s.play=null;s.swing=null;return phase(s,'set')}
  if(i>=3&&(!bottom?diff>=10:Math.abs(diff)>=10))return gameOver(s,'Mercy rule')
  if(i>=5&&(bottom?diff!==0:diff>0))return gameOver(s,'Final')
  s.half++;s.outs=0;s.bases=0;s.strikes=0;s.play=null;s.swing=null
  if(bottom){s.line.forEach(l=>l.push(0))}
  phase(s,'change')
}
export function tick(s,dt){
  if(s.phase==='end')return
  s.t+=dt
  const {bat,pitch,field,run}=roles(s),p=s.play
  switch(s.phase){
    case 'set':
      if(!s.humans[pitch]&&s.t>1.18)windup(s,Math.floor(Math.random()*3))
      break
    case 'windup':if(s.t>=.87)release(s);break
    case 'pitch':
      if(!s.humans[bat]&&s.swing==null&&s.cpu.swing!=null&&s.t>=s.cpu.swing)s.swing=s.cpu.swing
      if(s.t>=s.speed+.186||s.swing!=null&&s.t>=Math.max(s.speed,s.swing)+.065)contact(s)
      break
    case 'flight':{
      const frac=s.t/flightTime(p.type)
      if(!s.humans[field]&&frac>.78&&p.attempt==null)p.attempt=s.cpu.catch?.78:.98
      if(!s.humans[run]&&s.cpu.rush&&frac>.55)p.turbo=1
      if(frac>=1)land(s)
      break
    }
    case 'run':
      if(s.t>.76&&!s.humans[field]&&s.cpu.tackle)p.tackle[field%2]=true
      if(s.t>=1.24)atBag(s)
      break
    case 'brawl':
      for(const who of [run,field])if(!s.humans[who])p.press[who%2]=Math.floor(s.t*3.5)
      if(s.t>=1.65)settle(s)
      break
    case 'result':
      if(s.t>=(s.highlight?1.34:1.08)){
        if(s.highlight)phase(s,'replay')
        else finishPlay(s)
      }
      break
    case 'replay':if(s.t>=2.44)finishPlay(s);break
    case 'change':if(s.t>=2.4)phase(s,'set');break
  }
}
