import {surface,rect,poly,colors,paper,sun,ice,ink,night,text,shadow,strip,star,label,mint} from './ink.mjs'
import {skyline,tower} from './hometown.mjs'
import {badge} from './badges.mjs'
import {portrait,fighter} from './sprites.mjs'

// Cached bleachers, gantries and ropes. All stadium lights use the same
// fixed swatches so highlights stay legible behind the moving sprites.
const layers=new Map()
function stands(w,h,menu,stage){
  const t=surface(w,h),cx=w/2,top=menu?h-150:114
  let seed=17
  const rand=n=>{seed=(seed*1664525+1013904223)>>>0;return (seed>>>8)%n}
  rect(t,0,0,w,h,ink)
  const sides=[['#0b1b3e','#102c54','#154780','#2372ae','#5bc8fc'],['#28182b','#481c2e','#772234','#ae3432','#ff7953']]
  for(let j=0;j<2;j++){
    const m=sides[j]
    t.save()
    if(j){t.translate(w,0);t.scale(-1,1)}
    const yy=menu?0:31
    poly(t,m[0],0,yy,cx-12,yy,cx,top+40,0,top+40)
    for(let x=0;x<cx-20;x+=10)rect(t,x,top-25+rand(16),8,42,m[1])
    const rig=menu?12:49
    for(let i=0;i<4;i++){
      const x=8+27*i,y=rig+16-i*4
      poly(t,m[1],x,y,x+16,y,x+124,top+56,x+47,top+56)
      poly(t,m[2],x,y,x+8,y,x+78,top+45,x+56,top+45)
    }
    for(let i=0;i<7;i++){
      const x=i*18,y=rig+16-i*3
      rect(t,x,y-3,18,22,night)
      rect(t,x,y-4,18,2,m[3])
      for(let k=0;k<2;k++){
        rect(t,x+1,y+k*9,15,8,m[2])
        for(let d=0;d<2;d++){
          rect(t,x+2+d*7,y+k*9+1,6,6,m[4])
          rect(t,x+3+d*7,y+k*9+2,4,4,paper)
        }
      }
    }
    for(let y=top-22;y<top+36;y+=3){
      const x=rand(cx-10)
      rect(t,x,y,2,2,m[3])
    }
    for(let i=0;i<(menu?7:4);i++){
      const base=top+9*i
      rect(t,0,base,cx,11,m[0])
      for(let x=-5;x<cx;x+=7+rand(6)){
        const y=base-rand(5),z=rand(5),skin=['#93564b','#e28a5c','#774036','#bf775d','#ffbe83'][z]
        const shirt=[m[2],m[3],m[4],m[3],'#ded6b5','#22445a','#c78334'][rand(7)]
        const hair=rand(5)?ink:'#754329'
        rect(t,x-4,y+5,9,6,ink);rect(t,x-3,y+5,7,5,shirt)
        rect(t,x-2,y-1,5,6,hair);rect(t,x-1,y+1,4,4,skin)
        rect(t,x-2,y,5,2,hair)
        if(rand(4)===0)rect(t,x-2,y-1,6,2,shirt)
        if(rand(3)===0)for(const a of [-1,1]){
          rect(t,x+4*a,y+2,2,5,shirt);rect(t,x+5*a,y,2,3,skin)
          rect(t,x+6*a,y-2,2,3,skin)
        }
      }
    }
    t.restore()
  }
  if(!menu){
    t.save()
    t.translate(0,w>380?50:43)
    skyline(t,w,stage)
    t.restore()
    rect(t,0,141,w,32,'#13233a')
    for(let x=cx-210;x<w;x+=90){
      text(t,'MILLSTADT EMS',x,149,1,'#829db3')
      star(t,x+45,152,sun)
    }
    const mat='#3e91ac'
    rect(t,0,166,w,h,mat)
    rect(t,0,167,w,6,'#24668c')
    poly(t,'#52acc4',0,h,75,176,w-75,176,w,h)
    poly(t,'#6fc2cb',w*.22,h,w*.33,176,w*.67,176,w*.78,h)
    for(const i of [-1,1]){
      const x=cx+(cx-34)*i,m=i<0?colors.police:colors.fire
      poly(t,'#25567d',x,164,x+4,164,x+i*78+10,h,x+i*78,h)
      rect(t,x-9,106,18,68,ink)
      rect(t,x-7,108,14,62,m[1]);rect(t,x-7,108,10,62,m[3])
      for(let j=0;j<3;j++){
        const y=116+j*21,c=[colors.fire[2],paper,colors.police[2]][j]
        rect(t,x-12,y-6,24,15,ink);rect(t,x-11,y-5,22,11,m[2])
        rect(t,x-9,y-4,17,3,m[3])
        const endpoint=i<0?0:w
        poly(t,ink,x,y-1,x,y+5,endpoint,y+j*6+9,endpoint,y+j*6+2)
        poly(t,c,x,y,x,y+3,endpoint,y+j*6+7,endpoint,y+j*6+3)
      }
    }
    for(let j=0;j<3;j++){
      const y=116+j*21
      rect(t,34,y-1,w-68,6,ink);rect(t,34,y,w-68,3,[colors.fire[2],paper,colors.police[2]][j])
      rect(t,34,y,w-68,1,[colors.fire[4],paper,colors.police[4]][j])
    }
    // Millstadt EMS referee in a navy uniform and high-visibility stripes.
    const x=cx+(w>390?134:100)
    rect(t,x-11,154,9,33,ink);rect(t,x+2,154,9,33,ink)
    for(const i of [-1,1]){
      rect(t,x+i*8-6,184,13,5,ink);rect(t,x+i*8-5,185,11,2,'#38556a')
      rect(t,x+i*12-3,129,6,23,'#ef9658')
      rect(t,x+i*12-4,128,8,10,night)
      rect(t,x+i*12-4,133,8,2,sun)
    }
    rect(t,x-11,125,22,34,ink);rect(t,x-10,126,20,28,'#194873')
    rect(t,x-10,127,20,2,sun);rect(t,x-8,132,16,12,night)
    text(t,'EMS',x+1,134,1,paper)
    rect(t,x-7,110,14,14,ink);rect(t,x-6,114,12,10,'#ed965b');rect(t,x-5,124,10,2,'#d27547')
    rect(t,x-4,117,2,2,ink);rect(t,x+2,117,2,2,ink);rect(t,x-2,121,4,1,paper)
    rect(t,x-8,108,16,6,night);rect(t,x-9,112,18,2,'#3977a0');rect(t,x-1,109,2,4,paper);rect(t,x-2,110,4,2,paper)
  }
  return t.canvas
}
export function backdrop(g,w,h,menu,time,stage=0){
  const id=w+':'+h+menu+stage
  if(!layers.has(id))layers.set(id,stands(w,h,menu,stage))
  g.drawImage(layers.get(id),0,0)
  if(!menu){
    // A wave travels along both sets of bleachers between camera flashes.
    for(let i=0;i<16;i++){
      const x=46+Math.round((w-92)*i/15)
      const y=121+9*(i%2)
      const rise=Math.round(Math.max(0,Math.sin(time*.078-i*.7))*6)
      const m=x<w/2?colors.police:colors.fire
      const skin=i%3?'#ffa970':'#b86a45'
      for(const side of [-1,1]){
        rect(g,x+side*4,y-rise+2,2,4+rise,m[3])
        rect(g,x+side*4,y-rise,2,3,skin)
      }
      rect(g,x-3,y+4,8,4,m[2])
      rect(g,x-2,y,6,5,ink)
      rect(g,x-1,y+1,4,4,skin)
      rect(g,x-2,y,6,2,m[1])
      rect(g,x-3,y+1,7,1,m[3])
    }
  }
  for(let i=0;i<4;i++){
    const q=Math.floor(time/34)+i*43
    const x=(q*47+13)%w,y=(menu?h-145:111)+(q*17)%(menu?45:30)
    if((Math.floor(time)+i*4)%34<6){
      rect(g,x-2,y,5,1,paper);rect(g,x,y-2,1,5,paper)
    }
  }
}
function crest(g,cx,y){
  for(const i of [-1,1]){
    const x=cx+i*52
    star(g,x,y+4,sun)
    for(let k=0;k<3;k++)rect(g,x+i*(12+k*4),y+3-k,3,1+k*2,sun)
  }
  shadow(g,'MILLSTADT EMS',cx,y,1,paper)
}
function logo(g,cx,y){
  if(!layers.has('logo')){
    const t=surface(268,78)
    function headline(s,k,top,c,shade,bold){
      for(let j=7;j>=0;j--){
        const dx=-Math.round(j/3)
        for(const i of [-2,0,2])text(t,s,134+i+dx,top+j,k,ink,'center',bold,1)
      }
      text(t,s,132,top+5,k,'#8a301c','center',bold,1)
      text(t,s,133,top+3,k,'#da5220','center',bold,1)
      text(t,s,134,top,k,shade,'center',bold,1)
      for(const [n,color] of [[.77,c],[.42,s=== 'KNOCKOUT'?'#ffdf52':paper],[.07,paper]]){
        t.save();t.beginPath();t.rect(0,top,268,Math.ceil(n*k*7));t.clip()
        text(t,s,134,top,k,color,'center',bold,1);t.restore()
      }
    }
    for(let i=0;i<3;i++){
      const d=8*i
      strip(t,21+d,4+i*6,51-d,4,colors.police[3])
      strip(t,196,4+i*6,51-d,4,colors.fire[2])
    }
    headline('CODE 3',3,0,paper,'#a4d4df',2)
    headline('KNOCKOUT',5,27,'#ffbb29','#ff8927',3)
    layers.set('logo',t.canvas)
  }
  g.drawImage(layers.get('logo'),cx-134,y)
}
export function poster(g,w,h,time,blue=0,red=0){
  const cx=w/2,narrow=w<400
  backdrop(g,w,h,true,time)
  const high=narrow?101:44,scale=narrow?1.44:1.95
  const base=narrow?237:208
  for(let i=0;i<3;i++){
    const y=base-56+i*25
    rect(g,0,y-2,w,9,ink);rect(g,0,y,w,4,['#ee3936',paper,'#2065ce'][i])
    rect(g,0,y,w,1,[colors.fire[4],paper,ice][i])
  }
  const bob=Math.round(1.25*Math.sin(time*.076))
  const y=narrow?123:107
  for(const dir of [-1,1]){
    for(let i=0;i<8;i++){
      const u=cx+dir*(34+i*10),v=y+35-Math.round(i*i*.5)
      poly(g,ink,u-6,v,u+6,v,u,v+11)
      poly(g,[paper,'#f13930','#42b6ff'][i%3],u-5,v,u+5,v,u,v+8)
    }
  }
  tower(g,cx,y)
  g.save()
  g.beginPath()
  g.rect(0,0,w,narrow?250:205)
  g.clip()
  portrait(g,'police',0,high+bob,scale,blue)
  portrait(g,'fire',w,high-bob,scale,red)
  g.restore()
  if(narrow)rect(g,cx-74,0,148,25,ink)
  crest(g,cx,narrow?12:8)
  logo(g,cx,narrow?29:22)
  const line=narrow?105:96
  strip(g,cx-70,line-4,140,16,ink)
  shadow(g,'CHARITY FIGHT NIGHT',cx,line,1,paper)
  const mid=narrow?202:167
  g.save()
  g.translate(cx,mid)
  g.scale(.73,.72)
  g.translate(-cx,-mid)
  poly(g,ink,cx-17,mid-38,cx+28,mid-38,cx+10,mid-9,cx+27,mid-9,cx-19,mid+41,cx-11,mid+12,cx-34,mid+12)
  poly(g,'#ef5225',cx-12,mid-33,cx+21,mid-33,cx+4,mid-5,cx+20,mid-5,cx-13,mid+31,cx-5,mid+8,cx-27,mid+8)
  poly(g,sun,cx-9,mid-33,cx+14,mid-33,cx-3,mid-2,cx+11,mid-2,cx-10,mid+24,cx-2,mid+5,cx-23,mid+5)
  for(let i=-2;i<=2;i++)for(const j of [-2,0,2,4])text(g,'VS',cx+i,mid-14+j,4,ink,'center',2,1)
  text(g,'VS',cx,mid-14,4,paper,'center',2,1)
  g.restore()
}
export function ribbon(g,x,y,w,team,selected,f=null){
  const m=colors[team],name=f?.name??(team==='fire'?'HANK FLINT':'DASH MERCER'),cx=Math.round(x+w*.5)
  strip(g,x-2,y-2,w+4,44,ink,11)
  strip(g,x,y,w,39,selected?sun:m[3],11)
  strip(g,x+3,y+2,w-6,35,m[0],10)
  strip(g,x+4,y+3,w-8,21,m[2],6)
  strip(g,x+3,y+17,w-10,7,m[1],2)
  shadow(g,team.toUpperCase(),cx+2,y+5,2,paper,'center',1,.5)
  text(g,name,cx-3,y+27,1,paper)
  if(f)badge(g,f.patch,x+20,y+24,w<150?20:24)
  if(selected){
    strip(g,cx-23,y-12,48,13,sun)
    text(g,'1P',cx,y-9,1,ink)
    for(const i of [-1,1])star(g,cx+i*(team==='fire'?32:44)+3,y+13,sun)
  }
}
function meter(g,x,y,w,h,amount,color,reverse=false){
  rect(g,x-1,y-1,w+2,h+2,ink);rect(g,x,y,w,h,'#374059')
  const amt=Math.round(w*amount/100),left=reverse?x+w-amt:x
  rect(g,left,y,amt,h,color)
  if(h>=5){
    rect(g,left,y,amt,1,paper)
    for(let n=1;n<10;n++)rect(g,x+n*w*.1,y,1,h,night)
  }
}
function hud(g,b,w){
  const cx=w/2
  rect(g,0,0,w,42,ink)
  for(const f of [b.player,b.cpu]){
    const rev=f===b.cpu,m=colors[f.team],x=rev?cx+40:8,width=cx-48
    const start=rev?w-8:8,dir=rev?'right':'left'
    rect(g,x,1,width,2,m[2])
    shadow(g,f.name,start,6,w>380?2:1,paper,dir,w>380?1:0)
    const top=w>380?23:16
    meter(g,x,top,width,7,f.hp,f.hp<25?'#ff6545':m[3],rev)
    meter(g,x,top+10,width,4,f.stamina,mint,rev)
    for(let i=0;i<2;i++)rect(g,rev?x+i*7:x+width-5-i*7,7,5,5,i<f.downs?sun:'#354a61')
  }
  rect(g,0,w>380?39:32,w,11,ink)
  const line=w>380?40:33
  text(g,'STA',8,line,1,mint,'left')
  text(g,'KO',40,line,1,sun,'left')
  meter(g,55,line,cx-95,7,b.ko,sun)
  text(g,'STA',w-8,line,1,mint,'right')
  text(g,'SCORE '+String(b.score).padStart(6,'0'),cx+40,line,1,sun,'left')
  const s=Math.ceil(b.clock/60)
  text(g,'RD '+b.round+'/3',cx,5,1,sun)
  text(g,Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),cx,17,2,s<11?'#ff7543':paper)
  text(g,'1P   CPU',cx,34,1,ice)
}
export function action(g,b,w,h,time,fx,touch,input){
  const cx=w/2
  backdrop(g,w,h,false,time,b.cpu.id)
  badge(g,'EMS',cx+(w>390?134:100),149,11)
  const shake=fx?.type==='power'?Math.round(Math.sin(fx.life*1.4)*fx.life*.23):0
  // Paint the canvas logo under the fighters, clear of the touch controls.
  if(!touch&&w>380){
    badge(g,'EMS',77,222,60)
    strip(g,w-123,209,93,30,'#2a7998')
    text(g,'DISTRICT',w-76,213,1,'#bcffff')
    text(g,'39',w-76,222,2,paper,'center',1,.7)
  }
  const intro=b.phase==='intro'
  const out=b.phase==='count'&&b.cpu.pose==='down'
  fighter(g,intro?{...b.cpu,robe:true}:b.cpu,cx+shake,113,false,time,1.33)
  fighter(g,intro?{...b.player,robe:true}:b.player,cx-8+(out?Math.min(65,b.phaseAge*3):0),199,true,time,1.44)
  if(fx&&['hit','power','counter','guard'].includes(fx.type)){
    const x=cx+fx.side*16,y=(fx.target==='head'?94:159)+(fx.who==='cpu'?84:0)
    for(let i=0;i<9;i++){
      const a=i*6.28/9,r=(18-fx.life)*2+10
      const dx=x+Math.cos(a)*r,dy=y+Math.sin(a)*r
      if(i%3===0)star(g,dx,dy,fx.type==='guard'?ice:sun)
      else rect(g,dx,dy,3,3,paper)
    }
    if(fx.text)label(g,x,y-20+fx.life,fx.text,sun)
  }
  hud(g,b,w)
  const cue=(s,c,y=57,k=2)=>{
    const wid=(String(s).length*6-1)*k+24
    strip(g,cx-wid/2,y-4,wid,7*k+9,ink)
    shadow(g,s,cx,y,k,c,'center',k>1?1:0)
  }
  if(b.phase==='fight'&&b.ko===100&&b.hint)label(g,cx,222,'KO READY!',sun)
  if(b.phase==='fight'&&b.combo>=2){
    const x=w>380&&!touch?74:48,y=touch&&w>380?132:180
    label(g,x,y,b.combo+' HITS  X'+b.multiplier,sun)
    rect(g,x-36,y+9,72,3,ink)
    rect(g,x-36,y+9,72*b.comboTimer/210,2,mint)
  }
  if(b.special)label(g,cx,136,b.special,'#ff9661')
  if(b.phase==='intro'){
    cue('ROUND '+b.round,sun,158,3)
    cue(b.cpu.agency,paper,189,1)
    cue(b.cpu.weakness,ice,208,1)
  }else if(b.phase==='break'){
    cue('TIME!',sun,98,3)
    cue('POINTS  '+b.player.points+' - '+b.cpu.points,paper,131,2)
    cue('ROUND '+(b.round+1)+' IN '+Math.ceil((240-b.phaseAge)/60),mint,159,1)
  }else if(b.phase==='count'){
    cue(!b.down?'UP!':b.count||'DOWN!',sun,91,5)
    if(b.down==='player'){
      cue('MASH PUNCH!',paper,146)
      meter(g,cx-72,169,144,10,100*b.mash/b.needed,mint)
    }else if(b.down)cue('MEDIC COUNT',paper,146,1)
  }else if(b.hint){
    cue(b.hint==='DUCK'?'↓↓ DUCK':b.hint==='DODGE LEFT'?'← DODGE LEFT':'DODGE RIGHT →',sun,56,w>380?2:1)
    const ratio=b.cpu.pose==='tell'?1-b.cpu.age/b.cpu.duration:0
    const y=w>380?76:69
    rect(g,cx-58,y,116,4,ink)
    rect(g,cx-57,y+1,114*ratio,2,sun)
  }else if(b.counter){
    cue('COUNTER!',mint)
    rect(g,cx-48,76,96*b.counter/b.counterMax,3,mint)
  }else if(fx?.type==='tired')cue('REST',sun)
  else if(b.ko===100)cue('KO READY!',sun)
  else if(b.phaseAge<80)cue('FIGHT!',sun)
  else if(b.cpu.guard)cue(b.cpu.guard==='head'?'AIM BODY':'AIM HEAD',paper,58,1)
  if(b.phase==='fight'){
    if(b.player.pose==='block'||b.player.pose==='duck')label(g,cx,221,b.player.pose.toUpperCase(),ice)
    if(!touch&&w>380){
      const key=a=>input.label(a,input.connected?'pad':'key')
      rect(g,0,269,w,19,ink)
      text(g,key('lp')+' / '+key('rp')+'  PUNCH',10,275,1,paper,'left')
      text(g,key('up')+' + PUNCH  HEAD',cx-49,275,1,ice)
      text(g,key('down')+'  BLOCK',w-147,275,1,paper)
      text(g,key('ko')+'  KO',w-12,275,1,sun,'right')
    }
  }
}
