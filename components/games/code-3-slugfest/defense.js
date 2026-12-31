import {bags,mound} from './field.js'

// All positions are metres relative to home plate. The same clock drives the
// umpire, the animation and a replay, even when the LAN skips a frame.
export const lineup=[mound,[-16,-21],[-9.5,-31.5],[9.5,-31.5],[16,-21],[-38,-71],[0,-88],[38,-71],[0,1.45]]
export const position=['P','3B','SS','2B','1B','LF','CF','RF','C']
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export const bearing=([x,z],[u,v])=>Math.atan2(u-x,v-z)
export const point=(p,r=p.distance)=>[Math.sin(p.angle)*r,-Math.cos(p.angle)*r]
export const gold=p=>p.attempt>=.64&&p.attempt<=.96
export const strong=p=>p.type==='ground'?gold(p):p.throwAt>=.30&&p.throwAt<=.73
export const flightTime=type=>({blast:2.52,wall:2.43,dive:1.64,gap:1.96,pop:1.79,ground:1.12})[type]
const nearest=(q,ids)=>ids.reduce((i,j)=>distance(q,lineup[j])<distance(q,lineup[i])?j:i)

export function defense(p,outs){
  const ground=p.type==='ground',gap=p.type==='gap',fly=p.type==='pop'||p.type==='dive'
  const target=point(p),infield=[1,2,3,4],outfield=[5,6,7]
  const lead=nearest(target,ground||fly?infield:outfield)
  const pickup=p.type==='dive'?point(p,p.distance+18):gap?point(p,Math.min(p.wall-2,p.distance+9)):target
  const thrower=p.type==='dive'?nearest(pickup,outfield):lead
  // The middle infielder on the other side covers second. The pitcher
  // covers first when the first baseman has to range away from the bag.
  const second=lead===2||lead===1?3:lead===3||lead===4?2:p.angle>0?2:3
  const cover=[8,lead===4?0:4,second,lead===1?2:1,8]
  const force=ground&&!!(p.from&1)
  const turn=force&&outs<2
  const bag=ground?(force?2:1):gap?3:2
  const cut=gap?(second===2?3:2):null
  const cutPoint=gap?between(pickup,bags[3],.57):null
  return {lead,pickup,thrower,cover,turn,bag,cut,cutPoint}
}

// Run-phase timestamps in game seconds. A clean transfer means a quicker
// release and a harder throw. Long throws use a cutoff and a second arm.
export function race(p){
  const {pickup:q,bag,turn,cutPoint}=p.defense
  const ground=p.type==='ground',quick=strong(p),gap=p.type==='gap'
  const pickup=ground?0:gap?.99:1.08
  const release=pickup+(quick?.34:ground?.74:.83)
  const speed=quick?35:27
  const arrive=release+Math.max(.23,distance(q,cutPoint||bags[bag])/speed)
  const flight=flightTime(p.type)
  const leadRunner=(p.turbo?2.10:2.42)-flight
  const pivot=turn&&arrive<leadRunner
  const relay=cutPoint||pivot?arrive+(quick?.27:.45):null
  const finish=relay==null?arrive:relay+distance(cutPoint||bags[2],bags[pivot?1:bag])/speed
  const tag=ground?finish:finish+.22
  const runner=(ground?(p.turbo?2.48:2.90):gap?(p.turbo?5.98:4.62):(p.turbo?4.21:2.6))-flight
  const end=Math.max(tag,runner,ground?leadRunner:0)+.055
  return {pickup,release,arrive,relay,finish,tag,runner,leadRunner,pivot,end}
}
