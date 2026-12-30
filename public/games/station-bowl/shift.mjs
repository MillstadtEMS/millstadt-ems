// Short local challenges use the same rack coordinates, lane and pins as league play.
// The host sends just the route seed. Points always come from the settled rack.
import {fullRack,laneX} from './physics.mjs'
import {match,opening,clamp} from './match.mjs'

export function today(date=new Date()){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date)
  const part=name=>parts.find(p=>p.type===name).value
  return Number(part('year')+part('month')+part('day'))
}
const mirror=[0,1,3,2,6,5,4,10,9,8,7]
const every=[1,2,3,4,5,6,7,8,9,10]
export function route(seed){
  let state=seed>>>0
  function choose(n){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return Math.floor(state*n/4294967296)
  }
  const list=[]
  function call(name,oil,rule,choices){
    const [rack,targets=rack]=choices[choose(choices.length)]
    const flip=choose(2)===1
    const ids=arr=>arr.map(id=>flip?mirror[id]:id)
    const pins=ids(rack), gold=ids(targets)
    const goal=rule==='clean'?'Gold only · Leave white standing':rule==='curve'?'Hit gold with 25% hook or more':
      rule==='convoy'?'All three balls · Clear the deck':targets===rack?'Clear every gold pin':gold.length>1?'Hit both gold pins':'Hit the gold pin'
    list.push({name,oil,rule,pins,targets:gold,goal})
  }
  call('Bay doors','house','gold',[[every,[1]],[[1,2,3,5,8,9],[1]],[[1,2,3,4,6,7,10],[1]]])
  call('Mutual aid','short','gold',[[[4,7]],[[2,8]],[[3,9]],[[2,4]]])
  call('Cone drill','long','clean',[[[7,10],[7]],[[4,6,10],[4]],[[7,9],[7]],[[2,6],[2]]])
  call('Cross traffic','house','gold',[[[1,2,3,5,8,9],[2,3]],[[2,4,5,7,8],[4,5]],[[1,2,3,4,6],[1,4]]])
  call('Dead man’s curve','dry','curve',[[[4,6],[4]],[[7,8,9,10],[8]],[[3,5,6,9],[3]],[[2,3,4,5,6],[6]]])
  call('All units','house','convoy',[[every]])
  return list
}
export function shift(mode,seed){
  const game=match(mode)
  game.seed=seed
  game.calls=route(seed)
  for(const p of game.players){
    p.streak=p.cleared=p.longest=0
    p.card={frame:1,ball:1,total:0,done:false,frames:game.calls.map(()=>({marks:[],total:null}))}
  }
  setCall(game)
  return game
}
function setCall(game){
  const player=game.players[game.active]
  const call=game.call=game.calls[player.rolls.length]
  game.rack=fullRack().filter(p=>call.pins.includes(p.id))
  player.shot={...opening(player.shot.ballId),oil:call.oil,convoy:call.rule==='convoy'}
}
export function shiftShot(shot,call){
  const convoy=call.rule==='convoy'
  return {...shot,oil:call.oil,convoy,x:clamp(shot.x,convoy?-.15:-.48,convoy?.15:.48),aim:clamp(shot.aim,convoy?-.7:-1,convoy?.7:1)}
}
export function cpuDispatch(game){
  const {targets,rule}=game.call
  const target=game.rack.filter(p=>targets.includes(p.id))
  const x=(Math.random()-.5)*.24, power=.5+Math.random()*.44
  const offset=target.reduce((n,p)=>n+p.x,0)/target.length
  const dist=target.reduce((n,p)=>n-p.z,0)/target.length
  const hook=rule==='curve'?Math.sign(offset||1)*.36:0
  const bias=(Math.random()-.5)*(rule==='convoy'?.19:.25)
  const aim=(offset+bias-laneX({x,aim:0,power,hook,oil:game.call.oil},dist))*18.288/dist
  return shiftShot({x,aim,power,hook,ballId:1},game.call)
}
export function dispatchResult(game,remaining,shot){
  const p=game.players[game.active], {rule,targets}=game.call
  const pins=game.rack.length-remaining.length
  const left=remaining.filter(pin=>targets.includes(pin.id)).length
  const hit=targets.length-left
  const clean=rule!=='clean'||pins===hit
  const curve=rule!=='curve'||Math.abs(shot.hook)>=.25
  const success=!left&&clean&&curve
  p.streak=success?p.streak+1:0
  p.longest=Math.max(p.longest,p.streak)
  if(success)p.cleared++
  const bonus=success?100+25*Math.min(p.streak-1,3):0
  const points=10*(rule==='clean'?hit:pins)+bonus
  const frame=p.card.frames[p.rolls.length]
  p.rolls.push(pins)
  p.card.total+=points
  frame.marks=[success?'✓':'–'];frame.total=points
  p.card.done=p.rolls.length===game.calls.length
  if(!p.card.done)p.card.frame++
  game.seq++
  game.done=game.players.every(player=>player.card.done)
  if(!game.done){
    game.active=(game.active+1)%game.players.length
    setCall(game)
  }
  const title=success?(rule==='convoy'?'All clear!':p.streak>=2?p.streak+' in a row!':'Call cleared!'):
    !clean?'Clipped a cone':!curve?'More hook needed':!pins?'Missed the rack':left===1?'One gold left':left+' gold left'
  return {title,count:pins,success,streak:p.streak,points,
    subtitle:'+'+points+' pts  ·  '+(game.done?'Shift complete':(game.players.length>1?game.players[game.active].title+' · ':'')+game.call.name)}
}
