import {score, isSplit} from './scoring.mjs'
import {fullRack,laneX} from './physics.mjs'
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export const opening=(id=0)=>({x:0,aim:0,power:.65,hook:0,ballId:id})
export function match(mode) {
  const count=Number(mode)||(mode==='solo'?1:2)
  const players=Array.from({length:count},(_,i)=>({
    title:i===1&&mode==='cpu'?'CPU':'Player '+(i+1),
    rolls:[],card:score(),shot:opening(i%3)
  }))
  return {players,mode,active:0,rack:fullRack(),seq:0,done:false}
}
export function record(game,remaining,gutter) {
  const player=game.players[game.active], frame=player.card.frame
  const count=game.rack.length-remaining.length
  player.rolls.push(count)
  const card=player.card=score(player.rolls)
  const mark=card.frames[frame-1].marks.at(-1)
  const end=card.frame!==frame||card.done
  let title=count===1?'1 pin':count+' pins'
  if(mark==='X'){
    let run=0
    for(const mark of card.frames.flatMap(f=>f.marks).reverse()){
      if(mark!=='X')break
      run++
    }
    title=run===1?'Strike!':run===2?'Double!':run===3?'Turkey!':run===12?'Perfect game!':run+' in a row!'
  }else if(mark==='/')title='Spare!'
  else if(gutter)title='Gutter ball'
  else if(!end&&isSplit(remaining))title=remaining.length===2&&remaining.some(p=>p.id===7)&&remaining.some(p=>p.id===10)?'7–10 split':'Split'
  else if(count===0)title='Miss'
  game.seq++
  game.done=game.players.every(p=>p.card.done)
  if(end&&!game.done)game.active=(game.active+1)%game.players.length
  game.rack=card.fresh||end?fullRack():remaining
  const next=game.players[game.active]
  const subtitle=game.done?'Final scores':end&&game.players.length>1?next.title+' is up':
    !end&&!card.fresh?remaining.length+' standing':'Frame '+next.card.frame+'  ·  Ball '+next.card.ball
  return {title,subtitle,mark,count}
}
export function computerShot(game) {
  const random=(a,b)=>a+Math.random()*(b-a)
  const power=random(.42,.93),x=random(-.32,.32)
  const hook=-x*random(.6,1.7)
  const rack=game.rack
  const target=rack.length===10?(x>=0?.075:-.075):
    rack.reduce((front,p)=>p.z>front.z?p:front).x
  const bias=random(-.15,.15)
  const aim=clamp(target+bias-laneX({x,aim:0,power,hook},18.288),-.95,.95)
  return {x,power,hook,aim,ballId:1}
}

// The host owns each turn. A guest can only propose one shot for their
// current roll. Both clients animate it, then use the host's settled rack to
// avoid compounding small rigid-body differences across browser engines.
export function readShot(value){
  if(!value||typeof value!=='object')return null
  const {x,aim,hook,power,ballId}=value
  if(![x,aim,hook,power].every(Number.isFinite)||Math.abs(x)>.5||Math.abs(aim)>1||
    Math.abs(hook)>1||power<0||power>1||![0,1,2].includes(ballId))return null
  return {x,aim,hook,power,ballId}
}
export function readRack(value,prior){
  if(!Array.isArray(value)||value.length>prior.length)return null
  const ids=new Set(prior.map(p=>p.id)), pins=[]
  for(const pin of value){
    if(!pin||!ids.delete(pin.id)||!Number.isFinite(pin.x)||!Number.isFinite(pin.z)||
      Math.abs(pin.x)>.527||pin.z< -19.44||pin.z> -15.2)return null
    pins.push({id:pin.id,x:pin.x,z:pin.z})
  }
  return pins
}
