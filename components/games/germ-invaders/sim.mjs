export const WIDTH=420, HEIGHT=300, PLAYER_Y=280
export const tools=['Soap','Ice','Water']
export const clamp=(value,min,max)=>Math.min(max,Math.max(min,value))
export function start(count=1){
  const g={score:0,lives:3,level:1,elapsed:0,players:[],enemies:[],shots:[],drops:[],shields:[],events:[],
    direction:1,nextDrop:2,scope:null,nextScope:4,protection:0,result:null}
  for(let p=0;p<count;p++)g.players.push({x:count===1?210:140+p*140,tool:0,cool:0})
  for(let row=0;row<3;row++)for(let col=0;col<7;col++)
    g.enemies.push({x:78+44*col,y:45+35*row,kind:[1,2,0][row],hits:0})
  for(let i=0;i<5;i++)
    g.shields.push({x:58+i*76,y:230,kind:i%2,hp:i%2?5:3,max:i%2?5:3})
  return g
}
export function hit(g,e,tool){
  const good=tool===e.kind
  e.hits+=good?3:1
  if(e.hits>=3){
    g.score+=good?100:50
    g.enemies.splice(g.enemies.indexOf(e),1)
    g.events.push({type:'pop',x:e.x,y:e.y,kind:e.kind,label:good?'+100':'+50'})
  }else g.events.push({type:'bump',x:e.x,y:e.y,kind:e.kind})
}
function shots(g,dt){
  for(let i=g.shots.length-1;i>=0;i--){
    const b=g.shots[i]
    b.y-=dt*252
    const target=g.enemies.find(e=>Math.abs(b.x-e.x)<15&&Math.abs(b.y-e.y)<15)
    if(target)hit(g,target,b.kind)
    else if(g.scope&&Math.abs(b.x-g.scope.x)<19&&Math.abs(b.y-g.scope.y)<12){
      g.score+=500;g.scope=null
      g.events.push({type:'bonus',x:b.x,y:b.y,label:'+500'})
    }else if(b.y>-8)continue
    g.shots.splice(i,1)
  }
}
function hazards(g,dt,rng){
  if((g.nextDrop-=dt)<=0&&g.enemies.length){
    const source=g.enemies[Math.floor(rng()*g.enemies.length)]
    g.drops.push({x:source.x,y:source.y+7,kind:source.kind})
    g.nextDrop=1.5+rng()*.6
  }
  for(let i=g.drops.length-1;i>=0;i--){
    const b=g.drops[i]
    b.y+=dt*82
    const shield=g.shields.find(s=>s.hp&&Math.abs(b.x-s.x)<(s.kind?19:13)&&Math.abs(b.y-s.y)<10)
    if(shield){
      shield.hp--
      g.events.push({type:'bump',x:b.x,y:b.y,kind:b.kind})
    }else if(g.players.some(p=>Math.abs(p.x-b.x)<23&&Math.abs(b.y-PLAYER_Y)<12)){
      if(g.protection<=0){
        g.lives--;g.protection=2
        g.events.push({type:'ouch',x:b.x,y:b.y,label:'-1'})
        if(!g.lives)g.result='lost'
      }
    }else if(b.y<HEIGHT+5)continue
    g.drops.splice(i,1)
  }
}
// The client limits each step to 1/60 s, even when a browser drops frames.
export function tick(g,dt,inputs,rng=Math.random){
  if(g.result)return
  g.elapsed+=dt;g.protection=Math.max(0,g.protection-dt)
  g.players.forEach((p,i)=>{
    const input=inputs[i]
    p.x=clamp(p.x+input.move*dt*185,21,WIDTH-21)
    p.cool=Math.max(0,p.cool-dt)
    if(input.fire&&!p.cool){
      p.cool=.21
      g.shots.push({x:p.x,y:PLAYER_Y-10,kind:p.tool})
      g.events.push({type:'shoot',kind:p.tool})
    }
  })
  if((g.nextScope-=dt)<=0){
    g.scope={x:-13,y:13};g.nextScope=13
  }
  if(g.scope&&(g.scope.x+=dt*78)>WIDTH+16)g.scope=null
  shots(g,dt)
  if(!g.enemies.length){g.result='clear';return}
  const dx=g.direction*dt*(22+(21-g.enemies.length)*1.35)
  const turn=g.enemies.some(e=>e.x+dx<17||e.x+dx>WIDTH-17)
  if(turn)g.direction*=-1
  for(const e of g.enemies){
    if(turn)e.y+=12
    else e.x+=dx
    if(e.y>=PLAYER_Y-21)g.result='lost'
  }
  hazards(g,dt,rng)
}
