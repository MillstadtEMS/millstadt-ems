import {wave} from './waves.mjs'
export const WIDTH=420, HEIGHT=300, PLAYER_Y=280
export const tools=['Soap','Ice','Water']
export const clamp=(value,min,max)=>Math.min(max,Math.max(min,value))
export const powers=['Siren blast','Fire truck','Police escort']
export function start(count=1,level=1){
  const layout=wave(level)
  const g={theme:layout.theme,streak:0,comboTime:0,turbo:0,volley:0,score:0,lives:3,level,elapsed:0,waveTime:0,pickups:[],escort:0,freeze:0,spray:null,cleared:0,players:[],enemies:[],shots:[],drops:[],shields:[],events:[],
    direction:1,nextDrop:2,scope:null,nextScope:4,protection:0,result:null}
  for(let p=0;p<count;p++)g.players.push({x:count===1?210:140+p*140,tool:0,cool:0})
  const boss=layout.boss
  const rows=boss?2:level<4?3:4
  if(boss){
    const kind=[0,1,2,0,1,2,0,0][layout.theme],max=3*Math.min(14,5+level/5)
    g.enemies.push({x:210,y:53,kind,hits:0,boss,max})
  }
  for(let row=0;row<rows;row++)for(let col=0;col<7;col++){
    const offset=level===1?0:level+Math.floor(col/(level<4?3:2))
    const shape=layout.pattern==='diamond'&&row>1?27-layout.offsets[col]:layout.offsets[col]
    const y=(boss?111:45)+35*row+shape
    if(layout.pattern==='diamond'&&row===2&&Math.abs(col-3)>1)continue
    if(layout.pattern==='heart'&&row===rows-1&&Math.abs(col-3)>1)continue
    g.enemies.push({x:78+44*col,y,kind:([1,2,0,2][row]+offset)%3,hits:0,max:3})
  }
  g.total=g.enemies.length
  for(let i=0;i<5;i++)
    g.shields.push({x:58+i*76,y:230,kind:i%2,hp:i%2?5:3,max:i%2?5:3})
  return g
}
export function advance(g,correct){
  const next=start(g.players.length,g.level+1)
  next.score=g.score;next.lives=g.lives+(correct?1:0)
  next.players.forEach((p,i)=>{p.tool=g.players[i].tool})
  return next
}
export function hit(g,e,tool,assisted=false){
  const good=tool===e.kind
  e.hits+=good?3:1
  if(e.hits>=e.max){
    // Three fast matches launch a finite burst. Assisted clears cannot
    // charge their own bonus, and the team shares one streak in co-op.
    if(!assisted&&!g.turbo){
      g.streak=good?g.streak+1:0
      g.comboTime=3.5
      if(g.streak===3){
        g.events.push({type:'turbo',x:e.x,y:e.y,kind:e.kind})
        g.streak=0;g.turbo=4.5
      }
    }
    const points=e.boss?1000:good?(g.turbo?200:100):50
    g.score+=points
    if(!e.boss&&++g.cleared%6===3){
      const kind=(g.level-1+Math.floor(g.cleared/6))%3
      g.pickups.push({x:e.x,y:e.y,kind})
    }
    g.enemies.splice(g.enemies.indexOf(e),1)
    g.events.push({type:'pop',x:e.x,y:e.y,kind:e.kind,label:'+'+points})
  }else{
    if(e.boss&&e.hits>=e.max/2&&!e.enraged){
      e.enraged=true
      g.nextDrop=Math.min(g.nextDrop,.45)
      g.events.push({type:'rush',x:e.x,y:e.y,kind:e.kind})
    }
    g.events.push({type:'bump',x:e.x,y:e.y,kind:e.kind})
  }
}
function shots(g,dt){
  for(let i=g.shots.length-1;i>=0;i--){
    const b=g.shots[i]
    b.y-=dt*252;b.x+=(b.vx||0)*dt
    const target=g.enemies.find(e=>Math.abs(b.x-e.x)<(e.boss?29:15)&&Math.abs(b.y-e.y)<(e.boss?28:15))
    if(target)hit(g,target,b.kind,b.assisted)
    else if(g.scope&&Math.abs(b.x-g.scope.x)<19&&Math.abs(b.y-g.scope.y)<12){
      g.score+=500;g.scope=null
      g.events.push({type:'bonus',x:b.x,y:b.y,label:'+500'})
    }else if(b.y>-8&&b.x>-8&&b.x<WIDTH+8)continue
    g.shots.splice(i,1)
  }
}
export function collect(g,kind,x){
  if(kind===0)g.freeze=5
  if(kind===1)g.spray={x,time:1.25,next:0}
  if(kind===2)g.escort=8
  g.events.push({type:'power',kind,x,y:PLAYER_Y-21})
}
function support(g,dt){
  g.freeze=Math.max(0,g.freeze-dt)
  g.escort=Math.max(0,g.escort-dt)
  for(let i=g.pickups.length-1;i>=0;i--){
    const b=g.pickups[i]
    b.y+=dt*55
    const p=g.players.find(p=>Math.abs(b.x-p.x)<30&&Math.abs(b.y-PLAYER_Y)<17)
    if(p)collect(g,b.kind,p.x)
    else if(b.y<HEIGHT+13)continue
    g.pickups.splice(i,1)
  }
  const jet=g.spray
  if(jet){
    jet.time-=dt;jet.next-=dt
    if(jet.next<=0){
      jet.next=.33
      for(const e of [...g.enemies])if(Math.abs(e.x-jet.x)<(e.boss?48:32))hit(g,e,e.kind,true)
      g.drops=g.drops.filter(b=>Math.abs(b.x-jet.x)>32)
    }
    if(jet.time<=0)g.spray=null
  }
}
function hazards(g,dt,rng){
  if((g.nextDrop-=dt)<=0&&g.enemies.length){
    const leader=g.enemies[0].boss?g.enemies[0]:null
    const source=leader&&g.volley%2===0?leader:g.enemies[Math.floor(rng()*g.enemies.length)]
    const vx=g.level>=5&&g.volley%3===2?g.direction*26:0
    g.drops.push({x:source.x,y:source.y+7,kind:source.kind,vx})
    if(source.boss){
      const spread=leader.enraged?40:18
      for(const d of [-1,1])g.drops.push({x:source.x+d*22,y:source.y,kind:source.kind,vx:spread*d})
    }else if(g.level>=3&&g.volley%(g.level<12?4:2)===1){
      const other=g.enemies.find(e=>Math.abs(e.x-source.x)>78)
      if(other)g.drops.push({x:other.x,y:other.y,kind:other.kind,vx:-vx})
    }
    g.volley++
    g.nextDrop=(Math.max(.56,1.24-(g.level-1)*.052)+rng()*.42)*(leader?.enraged ? .72 : 1)
  }
  for(let i=g.drops.length-1;i>=0;i--){
    const b=g.drops[i]
    b.y+=dt*Math.min(150,87+(g.level-1)*3)
    b.x+=(b.vx||0)*dt
    if(b.x<6||b.x>WIDTH-6)b.vx=-(b.vx||0)
    const shield=g.shields.find(s=>s.hp&&Math.abs(b.x-s.x)<(s.kind?19:13)&&Math.abs(b.y-s.y)<10)
    if(shield){
      shield.hp--
      g.events.push({type:'bump',x:b.x,y:b.y,kind:b.kind})
    }else if(g.players.some(p=>Math.abs(p.x-b.x)<23&&Math.abs(b.y-PLAYER_Y)<12)){
      if(g.protection<=0&&!g.escort){
        g.lives--;g.protection=2;g.streak=0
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
  g.turbo=Math.max(0,g.turbo-dt)
  if((g.comboTime-=dt)<=0)g.streak=0
  g.players.forEach((p,i)=>{
    const input=inputs[i]
    p.x=clamp(p.x+input.move*dt*185,21,WIDTH-21)
    p.cool=Math.max(0,p.cool-dt)
    if(input.fire&&!p.cool){
      p.cool=g.turbo ? .16 : .21
      for(const vx of (g.turbo?[-48,0,48]:[0]))g.shots.push({x:p.x,y:PLAYER_Y-10,kind:p.tool,vx,assisted:g.turbo>0})
      g.events.push({type:'shoot',kind:p.tool})
    }
  })
  if((g.nextScope-=dt)<=0){
    g.scope={x:-13,y:13};g.nextScope=13
  }
  if(g.scope&&(g.scope.x+=dt*78)>WIDTH+16)g.scope=null
  shots(g,dt)
  support(g,dt)
  if(!g.enemies.length){g.result='clear';return}
  if(g.freeze)return
  g.waveTime+=dt
  const dx=g.direction*dt*(27+Math.min(51,(g.level-1)*2.7)+(g.total-g.enemies.length)*1.1+(g.enemies[0].enraged?10:0))
  const turn=g.enemies.some(e=>e.x+dx<(e.boss?38:17)||e.x+dx>WIDTH-(e.boss?38:17))
  if(turn)g.direction*=-1
  for(const e of g.enemies){
    if(turn)e.y+=12
    else e.x+=dx
    if(e.y>=PLAYER_Y-(e.boss?38:21))g.result='lost'
  }
  hazards(g,dt,rng)
}
