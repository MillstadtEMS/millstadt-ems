import {bags} from './field.js'
import {lineup,between,bearing,distance,point,gold,flightTime} from './defense.js'
import {pitchPoint} from './pitches.js'

const unit=t=>Math.max(0,Math.min(1,t))
const ease=t=>unit(t)**2*(3-2*unit(t))
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*ease(t)
const floor=q=>[q[0],q[2]]
const up=(q,y=0)=>[q[0],y,q[1]]
const offset=([x,z],yaw,side,forward)=>[x+side*Math.cos(yaw)+forward*Math.sin(yaw),z-side*Math.sin(yaw)+forward*Math.cos(yaw)]
// Distances from each actor's origin at the contact keyframes in player.js.
const finger=(q,yaw)=>up(offset(q,yaw,-.288,.856),1.823)
const glove=(q,yaw)=>up(offset(q,yaw,.136,1.144),1.039)
const stretch=(base,yaw)=>offset(base,yaw,.16,.368)
const groundBall=[.135,.36,.115,.04]
function hops(start,end,u,breaks,peaks){
  const q=between(start,end,u)
  for(let i=1;i<breaks.length;i++)if(u<=breaks[i]){
    const v=(u-breaks[i-1])/(breaks[i]-breaks[i-1])
    q[1]=(i===1?start[1]:.068)*(1-v)+(i===breaks.length-1?end[1]:.068)*v+4*v*(1-v)*peaks[i-1]
    break
  }
  return q
}
// The fielder accelerates, rounds the final step and squares up to the play.
function route(from,to,t,end,delay,yaw){
  const length=distance(from,to),move=bearing(from,to)
  const duration=Math.max(.24,Math.min(end-delay,.32+length/9))
  const u=unit((t-delay)/duration),v=u<.15?u*u/.255:u>.85?1-(1-u)**2/.255:(u-.075)/.85
  const q=between(from,to,v)
  const arc=Math.min(1.04,length*.082)*Math.sin(Math.PI*v)
  const angle=turn(turn(bearing(from,bags[0]),move,u*7),yaw,(u-.73)*3.71)
  return {q:offset(q,move,arc,0),yaw:angle,act:u>0&&u<1?'chase':'ready',u:0,lift:0}
}

function runner(p,i,t,hang,r,place,number,side){
  const ground=p.type==='ground',dive=p.type==='dive',flying=p.type==='pop'||p.type==='wall'||dive
  const length=ground||p.caught?1:Math.min(4-i,p.n+p.turbo)
  const run=t-hang
  const start=i?0:.15
  if(t<start)return place(0,side,number,[-.86,0],0,'bat',.5+.5*unit(t/.09))
  let travel
  if(flying&&i&&(p.caught||run<=0)){
    // Take a lead, read the ball and retreat if it is caught.
    const lead=dive?.41:.17
    travel=lead*unit((t-start)/(hang-start))*(1-ease(run/.78))
  }else if(p.caught&&!i){
    travel=Math.min(1,Math.max(0,(t-start)/2.6))
  }else if(p.n===4){
    travel=(t-start)/2.85
  }else{
    const baseTime=ground?(i?2.42:2.90):p.n===2?2.31:2.6
    const pace=ground?baseTime:baseTime-(i?.16:0)
    const read=i&&flying?(dive?.41:.17):Math.max(0,hang-start)/pace
    const boost=p.turbo?Math.max(hang,hang+p.boost):hang
    const before=t<=hang?read*unit((t-start)/(hang-start)):read+(Math.min(t,boost)-hang)/pace
    const finish=ground&&i?r?.leadRunner:r?.runner
    travel=r&&t>boost?before+(length-before)*unit((t-boost)/(hang+finish-boost-(i&&!ground?.14:0))):before
  }
  const n=i+Math.min(length,Math.max(0,travel)),b=Math.min(i+length-1,Math.floor(n))
  const begin=i===0&&b===0?[-.86,0]:bags[b],last=bags[b+1]
  const yaw=bearing(begin,last),end=n>=i+length-.0001
  const slide=r&&((ground&&i===1&&p.defense.bag===2)||(!ground&&!i&&p.turbo))
  const fraction=unit(n-b),v=slide&&b===i+length-1?ease((fraction-.8)/.2):0
  const lane=ground&&!i?.27*ease(fraction):0
  const pos=offset(between(begin,last,fraction),yaw,.056*v-lane,-.816*v)
  let heading=yaw
  if(b+1<i+length)heading=turn(yaw,bearing(last,bags[b+2]),(fraction-.84)*3)
  if(b>i&&fraction<.16)heading=turn(bearing(bags[b-1],begin),yaw,.5+fraction*3.125)
  if(p.caught&&i)heading=turn(yaw,yaw+Math.PI,run/.18)
  if(end&&i+length===4){
    const bodyTime=ground?r.leadRunner:(r?.runner??9)-.14
    if(run>bodyTime+.55)return
    return place(i,side,number,offset(last,yaw,0,Math.max(0,run-bodyTime)*7),yaw,'run')
  }
  if(end&&ground&&!i){
    // Run through the bag. The receiving first baseman stays in fair territory.
    const extra=unit((run-r.runner)/.52)
    return place(i,side,number,offset(last,yaw,-lane,3.6*extra),yaw,extra<1?'run':'lead')
  }
  place(i,side,number,pos,heading,v>0?'slide':end||p.caught&&run>.78?'lead':'run',v)
}

function throwPath(a,b,v){
  const u=unit(v),q=between(a,b,u)
  q[1]+=4*u*(1-u)*Math.min(3.1,.00094*distance(floor(a),floor(b))**2)
  return q
}

function transfer(actor,clock,arrive,release,aim,clip){
  const u=(clock-arrive)/(release-arrive)
  actor.yaw=turn(actor.yaw,bearing(actor.q,aim),u/.46)
  if(u<.35){
    actor.act=clip
    const v=clip==='scoop'?.58:.65
    actor.u=v+unit(u/.35)*(1-v)
  }else{
    actor.act='throw'
    actor.u=unit(.64*(u-.35)/.65)
    if(clock>release+.38)actor.act='ready'
  }
}

// Compute every pose from elapsed game time. No mutable animation state is
// needed to rewind a double play or join a LAN game on a ball in flight.
export function fieldPlay(s,{place,shot,ball,actors,focus,mark,narrow,batNo,a,d}){
  const p=s.play,r=p.race,plan=p.defense,hang=flightTime(p.type)
  const {lead,cover,cut,cutPoint,thrower,pickup,bag}=plan
  const replay=s.phase==='replay',result=s.phase==='result'
  const ground=p.type==='ground',dive=p.type==='dive',wall=p.type==='wall',pop=p.type==='pop',blast=p.type==='blast'
  const finish=hang+(r?.end||0),window=r?Math.min(1.51,r.end+.15):Math.min(1.38,hang*.71)
  const t=replay?finish-window+(window+.15)*s.t/2.44:result?finish+s.t:s.phase==='run'?hang+s.t:s.t
  const u=unit(t/hang),clock=t-hang
  const contact=pitchPoint(s.kind,1)
  const dest=point(p),hit=gold(p),approach=bearing(lineup[lead],dest)
  const reach=wall?3.50:dive?.479:pop?2.087:ground?.135:.07
  const apex=blast?26:wall?18:pop?10:dive?2.25:7
  function arc(v){
    const end=up(dest,reach)
    if(ground)return hops(contact,end,1.32*v-.32*v*v,[0,.27,.67,.89,1],groundBall)
    const q=between(contact,end,v)
    q[1]+=4*v*(1-v)*apex
    return q
  }
  const scoopYaw=bearing(pickup,bags[0])
  const pocket=offset(pickup,scoopYaw,-.048,-.72)
  const cutSpot=cutPoint&&offset(cutPoint,bearing(cutPoint,pocket),-.136,-1.144)
  const from=cutSpot||pocket
  const recvYaw=bearing(bags[bag],from)
  const receive=ground?stretch(bags[bag],recvYaw):offset(bags[bag],bearing(bags[bag-1],bags[bag]),-.68,-.24)
  const target=cutSpot||receive
  const firstYaw=bearing(bags[1],receive),first=stretch(bags[1],firstYaw)
  const fielders=[]
  const goal=point(p,Math.min(p.wall-1,p.distance))
  for(let i=0;i<9;i++){
    const at=lineup[i],base=cover.indexOf(i,1)
    const delay=.083+.023*((i*7)%5)
    let dst,face=dest,arrive=hang+.5
    if(i===thrower&&p.n!==4&&!pop){
      dst=pocket;face=bags[0];arrive=hang+(ground?0:dive?1.08:.99)-.19
    }else if(i===lead){
      if(dive)dst=offset(dest,approach,-.176,-1.272)
      else if(wall)dst=offset(dest,bearing(bags[0],dest),-.192,-.256)
      else if(pop)dst=offset(dest,bearing(dest,bags[0]),-.16,-.416)
      else dst=between(at,goal,.62)
      face=pop?bags[0]:dest
      arrive=hang-(pop?.36:wall?.26:0)
    }else if(i===cut){
      dst=cutSpot;face=pocket;arrive=hang+1.7
    }else if(base>0&&base<4){
      dst=base===bag?receive:base===1&&plan.turn?first:offset(bags[base],bearing(bags[base],goal),.62,.49)
      face=base===bag?from:base===1&&plan.turn?receive:goal
      arrive=ground?hang+.47:hang+1.04
    }else if(i===8){
      dst=between(at,[0,-4.1],p.n===4?.46:.8)
    }else if(i===0){
      dst=between(at,bag===3?[-20,-12]:[19,-13],ground?.3:.64)
    }else{
      // Back up the primary fielder, shading toward the expected rebound.
      dst=between(at,goal,Math.min(.51,(i>4?14:5)/Math.max(1,distance(at,goal))))
      arrive=hang+1.1
    }
    let yaw=bearing(dst,face)
    if(i===cover[bag]&&i!==lead)yaw=recvYaw
    else if(plan.turn&&i===cover[1])yaw=firstYaw
    else if(pop&&i===lead)yaw=bearing(dest,bags[0])
    else if(i===thrower&&p.n<4&&!pop)yaw=scoopYaw
    const actor=route(at,dst,t,arrive,delay,yaw)
    fielders.push(actor)
    if(i===8&&t<.14){actor.act='squat';actor.yaw=Math.PI}
    if(i===lead&&(dive||wall)){
      const attempt=p.attempt!=null&&u>=p.attempt
      const move=attempt?ease((u-Math.max(.72,p.attempt))/(1-Math.max(.72,Math.min(.96,p.attempt)))):0
      const extension=hit?move:.53*move
      actor.yaw=turn(actor.yaw,wall?bearing(bags[0],dest):approach,(u-.72)*4)
      if(attempt&&move>0){
        actor.act=wall?'climb':'dive';actor.u=extension
        if(wall)actor.lift=1.293*extension*(1-ease(clock/.48))
        if(dive&&clock>.095){actor.act='recover';actor.u=unit((clock-.095)/.76)}
        if(wall&&clock>0)actor.u*=1-ease(clock/.5)
      }
    }
    if(i===lead&&pop&&clock>-.43){actor.act='catch';actor.u=unit(.72+clock*1.68)}
    if(i===thrower&&(ground||dive||p.type==='gap')){
      const when=r?.pickup??(ground?0:dive?1.08:.99)
      if(clock>when-.26&&clock<=when){actor.act='scoop';actor.u=.58*unit(1+(clock-when)/.26)}
      if(r&&clock>when)transfer(actor,clock,when,r.release,target,'scoop')
    }
    if(r){
      const pivot=i===cut||i===cover[2]&&r.pivot
      const guard=i===cover[bag]||i===cover[1]&&r.pivot
      if(pivot||guard){
        const when=pivot?r.arrive:r.finish
        if(clock>=when-.31){
          actor.act='receive';actor.u=unit(.65+(clock-when)*2.1)
          if(pivot&&clock>when)transfer(actor,clock,when,r.relay,cutSpot?receive:first,'receive')
          if(!ground&&!pivot&&p.turbo&&clock>when+.10){
            actor.yaw=turn(recvYaw,bearing(receive,offset(bags[bag],bearing(bags[bag-1],bags[bag]),0,-.78)),(clock-when-.10)/.12)
            actor.act='tag'
            actor.u=clock<=r.tag?.65*unit((clock-when-.10)/.12):.65+.35*unit((clock-Math.max(r.tag,r.runner))/.22)
          }
        }
      }
    }
    place(i+4,d,i===0?39:10+i,actor.q,actor.yaw,actor.act,actor.u,actor.lift,
      i===0?.24*(1-unit(distance(moundStart,actor.q)/2)):0,t)
  }
  for(let i=0;i<=3;i++)if(!i||p.from&(1<<(i-1)))runner(p,i,t,hang,r,place,1+(batNo+8-i)%9,a)
  function held(i){
    const actor=fielders[i],b=actors[i+4].body
    const hand=actor.act==='throw'?ease(actor.u/.13):0
    return ball.position.copy(b.glovePoint).lerp(b.throwPoint,hand).multiplyScalar(.8).applyQuaternion(b.quaternion).add(b.position).toArray()
  }
  let path=arc,v=u,active=lead,spot=dest
  if(clock>0&&r){
    path=null;active=thrower;spot=pickup
    if(clock<r.pickup){
      v=unit(clock/r.pickup)
      path=x=>hops(up(dest,reach),up(pickup,.135),1.31*x-.31*x*x,[0,.53,.83,1],[dive?1.56:1.22,.47,.12])
    }else if(clock<r.release)held(thrower)
    else if(clock<r.arrive){
      active=cut??cover[bag];spot=cutPoint||bags[bag]
      v=unit((clock-r.release)/(r.arrive-r.release))
      const start=finger(pocket,bearing(pocket,target)),end=glove(target,cutSpot?bearing(target,pocket):recvYaw)
      path=x=>throwPath(start,end,x)
    }else if(r.relay!=null&&clock<r.relay){
      active=cut??cover[2];spot=cutPoint||bags[2];held(active)
    }else if(clock<r.finish){
      active=cover[r.pivot?1:bag];spot=bags[r.pivot?1:bag]
      v=unit((clock-r.relay)/(r.finish-r.relay))
      const start=finger(target,bearing(target,r.pivot?first:receive)),end=r.pivot?glove(first,firstYaw):glove(receive,recvYaw)
      path=x=>throwPath(start,end,x)
    }else{
      active=cover[r.pivot?1:bag];spot=bags[r.pivot?1:bag];held(active)
    }
  }else if(p.caught&&clock>=0){path=null;held(lead)}
  else if(wall&&clock>0){path=null;ball.position.set(...up(point(p,p.distance+Math.min(3,clock*9)),Math.max(.08,3.5-clock*9)))}
  if(path)ball.position.set(...path(v))
  ball.visible=true
  const q=ball.position.toArray(),base=floor(q)
  const leg=r&&clock>=r.release
  const player=fielders[active]
  const nearby=1-ease((distance(base,player.q)-2.5)/4)
  const deep=blast||wall
  const zoom=ease((u-.49)/.53)
  // Follow from the press box, then close in on the play. A reverse angle
  // in replay makes the runner's foot and the glove readable together.
  let pull=(deep?26:21)-(deep?16:12.4)*zoom
  let yaw=replay?-1.04:-p.angle+.31
  let high=deep?5.3:9.6-6*zoom
  let center=between(q,up(player.q,1),blast?0:.27*zoom*nearby)
  if(r&&clock>0){
    const f=ease(clock/.46)
    const secondLeg=r.relay!=null&&clock>=r.relay
    const playAt=leg?(secondLeg?r.finish:r.arrive):r.pickup
    const inAir=leg&&path?Math.sin(Math.PI*v)**2*Math.min(1,(playAt-(secondLeg?r.relay:r.release))/.82):0
    // Ease out of a close-up before release, never jump the lens when
    // possession changes hands or a cutoff man starts his second throw.
    const close=Math.max(...[r.pickup,r.arrive,r.finish].map(event=>ease(1-Math.abs(clock-event)/.43)))
    const side=replay?-1:1
    const sideAngle=bag===3?-1.28:bag===2?.52:1.04
    const move=turn(-p.angle+.31,sideAngle*side,ease((clock-r.pickup+.21)/1.36))
    yaw=replay?sideAngle*side:move
    high+=(4.4-1.86*close+inAir*4.5-high)*f
    pull+=(10.5-3.76*close+inAir*7-pull)*f
    const focal=between(q,up(player.q,1.02),.28*close*nearby)
    if(clock>=r.finish){
      const target=r.pivot?1:bag
      const runner=actors[target===2&&ground?1:0].body
      const follow=!ground&&!p.turbo?bags[p.n]:[runner.position.x,runner.position.z]
      const at=between(bags[target],follow,Math.min(.39,2.5/Math.max(1,distance(bags[target],follow))))
      const pan=!p.turbo&&!ground?ease((clock-r.finish)/.86):ease((clock-r.finish)/.24)
      center=between(focal,up(!p.turbo&&!ground?follow:at,.86),pan)
    }else center=between(center,focal,f)
  }
  const range=pull*narrow
  shot([center[0]+Math.sin(yaw)*range,Math.max(2.8,center[1]+high*narrow),center[2]+Math.cos(yaw)*range],center,deep?44:40)
  const scale=Math.min(3.25,Math.max(1,range*.135))
  ball.scale.setScalar(path?scale:1)
  if(!blast&&clock<(r?.finish??.02)){
    focus.visible=true;focus.position.set(player.q[0],.052+(active===0?.24*(1-unit(distance(moundStart,player.q)/2)):0),player.q[1])
    mark.visible=distance(base,spot)>1.1
    mark.position.set(spot[0],.054,spot[1]);mark.scale.setScalar(.74+1.2*(1-v))
  }
  return {path,v,t,deep,airborne:u<1}
}
const moundStart=lineup[0]
