import {ink,white,yellow,stamp,titleWord,ribbon} from './pixels.mjs'
import {medic} from './medic.mjs'
import {bugs,tools,colors,shields,scope} from './sprites.mjs'
import {town,stars,glint,weather} from './millstadt.mjs'
import {crown,helpers,drawSupport} from './support.mjs'
import {WIDTH,HEIGHT,PLAYER_Y} from './sim.mjs'

const germ=titleWord('GERM',true), invaders=titleWord('INVADERS',false), banner=ribbon()
const frame=(t,i=0)=>Math.floor(t*3+i)%17===15?2:Math.floor(t*3+i)%2
function label(ctx,text,x,y,color=white,size=14){
  ctx.font=size+'px Arcade';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.lineJoin='round'
  ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y)
}
export function scene(w,h,road=h-35,theme=0){
  return {w,h,road,theme,bg:town(w,h,road,theme),points:[0,5,7].includes(theme)?stars(w,road-106):[]}
}
export function sky(ctx,view,t){
  ctx.drawImage(view.bg,0,0)
  for(const [x,y,b,a] of view.points){
    ctx.globalAlpha=.67+.3*Math.sin(t*2+a)
    glint(ctx,x,y,b>4.74?3:b>4?1:0,b>4.75?'#ffec8a':b>3.4?'#fff':'#95c8ff')
  }
  ctx.globalAlpha=1
  weather(ctx,view,t,view.theme)
}
export function layout(w,h){
  const narrow=w<h, scale=Math.min(1.1,(w-16)/invaders.width)
  const y=narrow?Math.max(116,Math.min(h*.28,h-282)):h*.267
  return {narrow,scale,y,sub:y+41*scale,menu:y+65*scale+(narrow?13:0)}
}
export function marquee(ctx,v,t,cover=false){
  const {w,h}=v,{narrow,scale,y,sub}=layout(w,h),mid=w/2
  const s=scale
  sky(ctx,v,t)
  const small=w<535
  const pos=small?[[.103,y-50*s,.69],[.895,y-50*s,.7],narrow&&y>99*s?[.5,y-98*s,.84]:[.91,h-54,.76]]:
    [[.186,y+7,1.54],[.785,y-27,1.02],[.842,y+58,1.25]]
  pos.forEach(([x,by,z],i)=>{
    const fx=w*x,fy=by+Math.sin(t*2+i*2.7)*4
    stamp(ctx,bugs[i][frame(t,i*2)],fx,fy,z*s,.12*Math.sin(t*1.7+i)+[.14,-.16,-.11][i])
    glint(ctx,Math.round(fx-z*s*31),Math.round(fy-10),3,yellow)
    glint(ctx,Math.round(fx+z*s*26),Math.round(fy+23),2,white)
  })
  stamp(ctx,germ,mid,y-45*s,s)
  stamp(ctx,invaders,mid,y,s)
  stamp(ctx,banner,mid,sub+2*s,s)
  if(cover){
    label(ctx,'AMBULANCE DEFENSE',mid,sub,white,18*s)
    stamp(ctx,bugs[1][1],w*.27,h*.54,1,-.18)
  }
  const size=cover?289:Math.min(narrow?187:185,(h-12-(v.menuBottom||h-135))*1.64)
  medic(ctx,mid,h-11-size*.297,Math.max(80,size),t)
  for(const k of [-1,1])if(!narrow)stamp(ctx,shields[0],mid+k*(size/2+18),h-24,1)
}
export function drawGame(ctx,view,t,g,effects){
  sky(ctx,view,t)
  const {w,h}=view
  const sx=w/WIDTH,sy=h/HEIGHT,s=Math.min(sx,sy*1.25),portrait=h>w,detail=portrait?1.35:1
  const X=o=>o.x*sx,Y=o=>o.y*sy
  ctx.fillStyle='#07193b40';ctx.fillRect(0,h*.63,w,h*.37)
  if(g.scope){
    stamp(ctx,scope,X(g.scope),Y(g.scope),s)
    glint(ctx,X(g.scope)-19*s,Y(g.scope),2,yellow)
  }
  for(const e of g.enemies){
    const x=X(e),y=Y(e)+Math.sin(g.waveTime*4+e.x*.07)*s
    if(e.boss){
      const bossSize=s*(portrait?1.25:1)*(g.theme===7?1.13:1)
      const color=e.enraged?'#ff775a':yellow
      stamp(ctx,bugs[e.kind][frame(g.waveTime,e.kind)],x,y,1.17*bossSize)
      stamp(ctx,crown,x,y-24*bossSize,bossSize)
      ctx.fillStyle=ink;ctx.fillRect(x-28*s,y+28*bossSize,56*s,5*s)
      ctx.fillStyle=color;ctx.fillRect(x-27*s,y+28*bossSize+s,54*s*(1-e.hits/e.max),3*s)
      label(ctx,e.boss,Math.min(w-43,Math.max(x,43)),Math.max(8,y-36*bossSize),color,Math.max(12,12*s))
    }else{
      stamp(ctx,bugs[e.kind][frame(g.waveTime,e.kind)],x,y,.58*s*detail)
      for(let i=0;i<e.hits;i++)glint(ctx,x+(i*6-3)*s,y-12*s,2,'#fff')
    }
  }
  for(const b of g.shields)if(b.hp){
    const x=X(b),y=Y(b)
    stamp(ctx,shields[b.kind],x,y,s*detail)
    ctx.fillStyle=ink;ctx.fillRect(x-11*s,y+9*s*detail,22*s,4*s)
    ctx.fillStyle=b.hp===1?'#ff7744':'#8cf054';ctx.fillRect(x-10*s,y+10*s*detail,20*s*b.hp/b.max,2*s)
  }
  for(const b of g.shots)stamp(ctx,tools[b.kind],X(b),Y(b),.75*s*detail)
  for(const b of g.drops){
    const x=X(b),y=Y(b)
    ctx.fillStyle=ink;ctx.fillRect(x-5*s,y-5*s,10*s,10*s)
    ctx.fillStyle=colors[b.kind];ctx.fillRect(x-4*s,y-4*s,8*s,8*s)
    ctx.fillRect(x-2*s,y-8*s,4*s,5*s)
    ctx.fillStyle=ink;ctx.fillRect(x-3*s,y-2*s,2*s,3*s);ctx.fillRect(x+s,y-2*s,2*s,3*s)
  }
  drawSupport(ctx,g,w,h,s,sx,sy)
  g.players.forEach((p,i)=>{
    const x=X(p),y=sy*PLAYER_Y
    if(g.turbo){
      for(let j=-1;j<=1;j++)glint(ctx,x+Math.sin(j*2+g.elapsed*8)*29*s,y-10*s+Math.cos(j*2+g.elapsed*8)*7*s,2,yellow)
    }
    if(g.escort>0)stamp(ctx,helpers[2],x+(x<w/2?45:-45)*s,y+2*s,.84*s)
    if(g.protection>0||g.escort){
      ctx.strokeStyle='#5aeaff';ctx.lineWidth=2;ctx.beginPath()
      ctx.ellipse(x,y,29*s*detail,19*s*detail,0,0,Math.PI*2);ctx.stroke()
    }
    const rigWidth=Math.min(55*s*detail,64*sy)
    const rigX=Math.max(rigWidth*.5,Math.min(x,w-rigWidth*.5))
    const toolY=y-.28*rigWidth-4*s
    medic(ctx,rigX,y,rigWidth,g.elapsed+i*.45,p.x/4)
    stamp(ctx,tools[p.tool],x,toolY,.67*s*detail)
    if(g.players.length>1)label(ctx,'P'+(i+1),x+(i?12:-12)*s,toolY,i?'#66faff':yellow,11*s)
  })
  for(const fx of effects){
    const x=X(fx),y=Y(fx),age=g.elapsed-fx.time
    ctx.globalAlpha=Math.min(1,Math.max(0,2-age*3))
    const count=fx.type==='turbo'?22:8
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count,d=s*(3+age*(count===22?130:46))
      glint(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d,Math.max(1,s*2-age*3),i%2?white:colors[fx.kind]||yellow)
    }
    if(fx.label)label(ctx,fx.label,x,Math.max(10,y-age*28),yellow,Math.max(12,15*s))
  }
  ctx.globalAlpha=1
}
