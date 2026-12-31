// Each entrant sees the same ten pitches in the same order. The sequence lives
// in the controller, never in LAN snapshots. No team ratings or random bonuses.
import { wallDistance } from './field.js'
const sequence=[0,6,1,3,8,5,2,4,7,0]
export const balls=sequence.length
export const pitchFor=n=>sequence[n]
export const distanceFeet=metres=>Math.round(metres/.3048)
export function standings(derby){
  return [...derby.rounds].sort((a,b)=>b.hr-a.hr||b.best-a.best||b.total-a.total)
}
export function tied(a,b){return !!b&&a.hr===b.hr&&a.best===b.best&&a.total===b.total}
export function initDerby(s){
  const rounds=s.config.entrants.map((team,seat)=>({seat,team,hr:0,best:0,total:0,shots:[]}))
  s.derby={rounds,index:0}
  s.phase='change'
}
export const round=s=>s.derby.rounds[s.derby.index]
export function switchHitter(s){
  if(++s.derby.index>=s.derby.rounds.length){
    s.derby.index--
    return false
  }
  s.config.teams[0]=round(s).team
  s.hot[0]=0
  s.pitchCount=0
  s.lineup[0]=0
  return true
}
export function derbyHit(s){
  const delta=s.swing==null?1:s.swing-s.speed
  const error=Math.abs(delta)
  if(error>.184)return null
  const angle=Math.max(-.705,Math.min(.705,delta*5.4))
  const wall=wallDistance(angle)
  // A clean launch can reach 500 feet. Outer contact still sends the ball
  // into the field, where the fence is farther away in center than at the lines.
  const power=1-Math.min(1,Math.pow(error/.184,1.45))
  const distance=35+power*(s.hot[0]>=3?122:113)
  const out=distance>wall+3.6
  return {type:out?'blast':'gap',angle,distance,wall,n:out?4:0,from:0,swing:s.swing,
    attempt:null,turbo:0,caught:false,batNum:0,pitNum:0,derby:true,
    exitMph:Math.round(54+power*58),launch:Math.round(14+power*17)}
}
export function settle(s){
  const rec=round(s),p=s.play,hr=p?.type==='blast'
  const feet=p?distanceFeet(p.distance):0
  rec.shots.push(hr?feet:0)
  s.hot[0]=hr?s.hot[0]+1:0
  if(hr){
    rec.hr++
    rec.total+=feet
    rec.best=Math.max(rec.best,feet)
    s.highlight='flight'
  }
  s.call=hr?'Home run · '+feet+' ft':p?'Short of the fence':s.swing==null?'No swing':'Swing and a miss'
  s.lineText=p?p.exitMph+' mph off the bat  ·  '+p.launch+'° launch  ·  '+feet+' ft':s.swing==null?'Every pitch counts.':s.swing<s.speed?'Too early. Wait for white.':'Too late. Start your swing sooner.'
}
