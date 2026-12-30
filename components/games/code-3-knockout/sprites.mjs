// Two temporary corner sprites. The portraits and the ring use the same
// palettes, wrist wraps and gloves. No department marks are baked into them.
import {surface,rect,poly,star,colors,ink,paper,sun,text} from './ink.mjs'
const skins={
  fire:['#532133','#9d3e36','#d96943','#ff9b60','#ffcc87','#ffe1a2'],
  police:['#3d1d2c','#6c3032','#a84c37','#da7546','#ffac62','#ffd28b']
}
const memo=new Map()
function stamp(g,id,w,h,x,y,s,flip,paint){
  if(!memo.has(id)){
    const tmp=surface(w,h)
    paint(tmp);memo.set(id,tmp.canvas)
  }
  g.save()
  g.translate(Math.round(x),Math.round(y))
  g.scale(flip?-1:1,1)
  g.drawImage(memo.get(id),0,0,Math.round(w*s),Math.round(h*s))
  g.restore()
}
function glove(g,team,x,y,s,flip,front=false){
  stamp(g,'mit'+team+front,36,40,x,y,s,flip,t=>{
    const [a,b,c,d,e]=colors[team]
    const p=(...v)=>poly(t,...v)
    p(ink,0,11,4,5,13,0,27,0,34,6,36,17,34,24,29,29,29,36,11,40,7,37,6,30,1,24)
    p(a,2,12,6,6,14,2,26,2,32,7,34,17,32,23,27,28,27,35,11,38,8,29,3,22)
    p(b,2,13,7,6,14,2,25,2,32,7,33,16,27,23,15,27,9,25,3,21)
    p(c,4,12,9,6,15,3,26,3,31,7,32,14,28,18,19,22,10,22,5,19)
    p(d,7,10,14,4,25,4,29,7,30,11,26,9,19,9,12,14,6,15)
    p(e,12,9,16,5,23,5,24,7,17,7,14,10)
    rect(t,26,7,2,2,paper)
    if(!front){
      p(a,3,17,8,13,13,13,18,19,18,25,12,29,7,28)
      p(c,3,17,8,14,12,15,16,20,15,23,10,25,5,24)
      p(d,4,18,9,14,14,17,10,17,6,21)
    }else p(d,6,17,8,19,20,20,24,18,18,22,10,22)
    p(ink,7,29,18,29,28,25,27,29,10,32)
    p('#98b4bb',9,31,18,31,27,28,27,34,12,37)
    p(paper,12,32,20,31,27,29,27,32,17,35,13,35)
    rect(t,18,31,5,4,a);rect(t,19,31,3,3,c)
  })
}
export function portrait(g,team,x,y,s=2){
  const red=team==='fire'
  stamp(g,'corner'+team,98,96,x,y,s,red,t=>{
    const [a,b,c,d,e,f]=skins[team],m=colors[team]
    const p=(...v)=>poly(t,...v)
    // Far wrist, neck, silhouetted singlet and the near shoulder.
    p(ink,51,96,72,61,86,69,83,96)
    p(c,62,96,73,65,84,70,78,96)
    glove(t,team,67,38,.82,false)
    p(ink,0,58,12,50,24,47,30,37,45,40,53,52,66,63,70,96,0,96)
    p(a,0,61,25,49,32,37,45,41,53,55,62,63,67,96,0,96)
    p(c,0,61,26,49,33,38,38,47,31,52,46,65,53,65,61,59,65,78,0,93)
    p(d,10,56,26,50,30,52,25,55,36,57,26,61,12,61)
    p(b,31,46,37,42,52,55,54,63,46,60)
    p(d,39,56,46,62,54,65,58,62,59,77,50,74)
    p(m[0],0,61,14,53,26,47,31,47,48,63,55,67,59,64,57,57,65,64,72,96,0,96)
    p(m[2],0,63,24,49,30,49,47,65,55,69,61,67,63,63,69,96,0,96)
    p(m[4],25,50,30,48,39,57,53,67,59,67,55,70,48,68)
    p(m[1],13,58,29,51,39,63,48,74,36,88,0,95)
    p(m[3],15,55,26,51,33,55,37,60,29,57)
    p(ink,0,61,10,56,23,57,33,63,43,78,49,84,41,96,0,96)
    p(c,0,64,10,58,21,59,31,64,42,80,44,96,0,96)
    p(b,0,80,10,68,21,66,26,71,32,70,35,74,27,73,16,78,13,87,0,92)
    p(d,1,64,11,58,20,60,27,63,29,67,21,65,11,66,3,72)
    p(e,4,63,12,59,21,61,15,61,7,65)
    p(a,0,94,9,88,15,81,20,76,31,74,23,80,20,89,26,87,35,88,41,96,0,96)
    p(d,17,87,23,81,32,77,36,77,41,85,31,82)
    // Profile, including the brow ridge and jaw.
    p(ink,19,22,26,7,40,3,52,5,61,14,61,24,59,29,65,36,61,39,60,44,58,46,58,51,54,55,43,54,34,49,29,41,22,38)
    p(a,25,19,43,9,57,15,59,24,57,29,63,36,59,38,57,44,56,50,53,53,43,52,35,47,30,38,24,37)
    p(c,32,19,52,13,58,20,58,25,56,30,60,36,56,37,56,43,53,50,47,50,40,46,34,39)
    p(d,43,20,58,19,58,25,55,30,59,35,54,36,51,40,55,48,50,50,44,46,46,41,39,36,40,31)
    p(e,49,22,57,21,58,25,54,28,49,26)
    p(e,44,32,53,33,49,36,44,37,41,35)
    p(c,45,38,50,36,53,40,50,41)
    p(f,56,30,62,35,59,36,56,35)
    p(a,51,35,56,37,60,36,56,39,52,38)
    p(ink,47,42,52,41,59,41,57,44,54,44,51,43,49,44)
    p(paper,50,42,58,42,56,43,51,43)
    rect(t,53,45,3,1,e)
    p(a,37,25,48,26,56,29,54,33,48,33,42,30)
    p(paper,45,28,54,29,55,32,50,32)
    rect(t,51,29,3,3,ink);rect(t,53,29,1,1,paper)
    p(ink,40,24,46,24,55,28,59,26,57,29,51,30)
    p(b,36,26,40,30,38,37,33,37,30,32)
    p(ink,33,30,28,25,23,28,24,35,30,40,35,38)
    p(d,32,31,28,27,25,29,26,34,31,38,34,37)
    p(b,27,30,29,29,32,33,30,33,31,36,27,34)
    if(red){
      p(ink,17,31,16,22,12,21,18,16,15,14,23,10,21,6,33,6,38,1,45,4,57,1,55,6,64,7,60,15,56,19,43,19,36,28,35,33,29,24,24,28,23,35,19,39)
      p('#8e3123',18,23,23,14,20,14,27,11,26,8,35,9,39,4,46,7,54,4,51,9,61,9,55,16,40,17,35,26,28,21,22,27,21,34)
      p('#ee742f',21,19,28,13,33,13,29,9,39,10,41,6,46,10,55,10,51,13,37,15)
      p('#ffc361',30,11,39,11,36,14,27,15)
      p(ink,53,37,59,38,60,42,53,41,48,44,42,42,47,40,49,38)
      p('#903b28',52,37,57,38,58,40,53,39,48,42,46,42,50,38)
      p(a,39,42,45,47,51,50,56,48,56,52,53,54,43,52)
    }else{
      p(ink,20,33,15,26,15,17,18,13,17,10,22,9,24,5,29,6,32,2,37,3,42,0,46,3,52,2,55,5,59,5,62,11,58,19,40,18,35,28,35,33,31,28,26,25,23,31)
      p('#213559',18,21,21,13,29,12,29,9,35,10,38,6,42,8,46,5,49,8,56,7,57,12,46,14,21,23)
      p('#405778',24,13,33,8,37,10,31,11,29,14)
      rect(t,43,8,5,2,'#405778')
      p(a,34,39,40,43,42,48,49,51,55,50,54,53,43,52,37,47)
    }
    p(ink,17,20,39,13,58,12,61,15,61,21,43,21,30,25,22,29,17,27)
    p(m[2],17,21,36,15,58,13,60,15,60,19,42,20,23,27,18,26)
    p(m[3],20,21,38,15,58,13,59,16,40,17,23,23)
    p(m[4],28,19,41,14,55,14,39,16)
    star(t,49,17,sun)
    p(ink,23,96,35,83,53,73,69,89,64,96)
    p(d,30,96,41,83,53,78,66,89,59,96)
    p(e,34,94,43,84,52,81,47,86)
    glove(t,team,39,53,1.06,false)
  })
}

function jersey(g,team,back){
  stamp(g,'jersey'+team+back,100,143,-50,0,1,false,t=>{
    const [a,b,c,d,e]=skins[team],m=colors[team]
    const p=(...v)=>poly(t,...v)
    p(ink,6,33,18,18,36,11,38,3,62,3,64,11,83,18,94,33,82,57,79,80,87,106,12,106,21,80,17,57)
    p(c,9,33,19,20,38,12,39,6,61,6,62,12,81,20,91,33,79,55,76,82,23,82,21,57)
    p(b,21,29,44,38,50,63,56,37,82,26,76,79,24,79)
    p(d,14,29,21,21,39,13,42,19,30,26,43,29,47,35,24,30)
    p(e,21,21,34,15,30,20)
    p(a,37,12,63,11,67,17,57,27,50,31,40,26)
    p(d,59,26,65,16,77,21,80,27,70,25)
    p(ink,27,16,33,14,38,27,49,36,61,27,66,14,73,16,70,37,82,51,79,81,21,81,18,51,29,36)
    p(m[2],27,17,33,15,37,28,50,35,62,28,66,15,73,17,69,37,80,51,76,81,24,81,20,51,31,37)
    p(m[1],22,52,30,43,33,58,45,63,68,60,51,68,77,63,76,82,24,82)
    p(m[3],30,17,34,27,37,41,50,45,36,45,32,51,33,36)
    p(m[0],73,48,79,51,76,81,46,81,67,74,52,74,71,67)
    p(paper,31,16,33,15,38,27,50,34,61,27,66,15,68,16,63,29,50,37,36,29)
    p(m[4],26,18,28,17,32,37,21,51,20,49,29,37)
    if(!back){
      // Simple star stands in for the supplied trunk and jersey badge.
      star(t,64,46,paper)
      text(t,team==='fire'?'FIRE':'PD',49,53,1,paper)
    }else{
      text(t,team==='fire'?'FIRE':'POLICE',50,47,1,paper)
      star(t,50,61,paper)
    }
    rect(t,23,79,54,11,ink)
    rect(t,23,81,54,7,paper);rect(t,23,85,54,2,m[3])
    rect(t,43,80,14,9,m[0]);star(t,50,85,sun)
    // Wide stance, continuing under the foreground player when they slip.
    for(const i of [-1,1]){
      t.save()
      t.translate(50,0);t.scale(i,1)
      p(ink,1,102,33,102,44,143,10,143)
      p(b,4,104,31,104,41,143,13,143)
      p(c,7,114,28,112,35,137,25,140,13,137)
      p(ink,0,101,32,97,38,117,4,122)
      p(m[1],0,101,31,101,35,115,5,120)
      p(paper,5,116,34,112,35,115,5,120)
      p(m[3],20,101,30,101,33,112,25,114)
      t.restore()
    }
    p(m[1],23,90,77,90,83,106,16,106)
    p(m[3],24,90,33,90,25,106,18,106)
    p(m[0],38,90,40,98,64,91,58,101,70,98,78,106,31,106)
    star(t,69,97,paper)
  })
}
function head(g,team,x,y,back,hit){
  stamp(g,'face'+team+back+hit,48,47,x-24,y,1,false,t=>{
    const [a,b,c,d,e,f]=skins[team],m=colors[team],red=team==='fire'
    const p=(...v)=>poly(t,...v)
    p(ink,4,12,12,4,34,4,44,13,43,21,48,22,46,31,42,33,40,38,31,46,17,46,8,38,6,33,2,31,0,22,5,21)
    rect(t,2,23,43,6,c)
    p(a,7,12,41,12,40,31,37,38,30,44,18,44,10,37,7,30)
    p(c,7,14,40,14,38,32,30,40,19,41,10,33)
    p(d,8,18,33,16,35,28,29,34,27,39,19,39,12,32)
    const hair=red?'#773126':'#1c3048'
    p(ink,4,23,2,15,5,11,3,8,11,6,13,2,20,3,27,0,30,3,39,2,38,5,44,6,42,10,46,14,43,25,38,23,37,14,12,15,9,24)
    p(hair,5,18,8,12,7,9,15,9,16,5,22,6,27,3,30,6,36,4,34,8,41,8,39,12,43,15,40,21,38,16,10,17,7,21)
    p(red?'#e96928':'#385881',9,11,18,7,18,9,26,5,30,7,24,10)
    if(back){
      p(ink,6,18,42,18,40,32,36,39,29,40,28,38,19,40,14,38,10,38,7,30)
      p(hair,7,17,38,17,36,30,30,36,28,33,19,36,13,32)
    }else{
      for(const i of [-1,1]){
        t.save()
        t.translate(24,0);t.scale(i,1)
        p(b,1,23,13,20,13,26,8,30,4,29)
        p(ink,1,24,10,19,15,20,11,23,2,26)
        if(!hit){
          p(paper,3,26,12,23,11,27,5,28)
          rect(t,5,24,3,4,ink);rect(t,5,25,1,1,paper)
        }else p(ink,2,26,10,24,12,26,3,28)
        p(e,6,29,13,27,10,31)
        t.restore()
      }
      p(a,19,30,24,26,29,30,25,32,22,32)
      p(f,21,29,23,24,25,29)
      p(ink,15,36,19,33,30,33,33,37,29,39,20,39)
      rect(t,19,35,11,2,paper)
      if(red){
        p('#632226',10,34,18,32,23,31,29,32,37,34,34,37,29,34,20,34,14,37)
        rect(t,20,40,9,2,hair)
      }else rect(t,20,40,8,1,c)
    }
    p(ink,4,13,22,10,44,13,43,21,24,18,5,21)
    p(m[2],4,14,24,11,44,14,43,19,24,17,4,19)
    p(m[3],5,14,24,11,39,14,23,14,5,17)
    star(t,24,15,sun)
  })
}

function arm(g,team,side,x,y,extended){
  const [,b,c,d,e]=skins[team]
  g.save()
  g.scale(side,1)
  x*=side
  const elbow=Math.round(46+(x-45)*.4),elbowY=Math.max(44,Math.round(62+(y-26)*.36))
  poly(g,ink,30,18,40,17,50,22,elbow+13,elbowY-5,elbow+8,elbowY+10,elbow-9,elbowY+12,elbow-17,elbowY-6,35,37)
  poly(g,b,31,20,40,19,48,23,elbow+11,elbowY-5,elbow+7,elbowY+8,elbow-8,elbowY+10,elbow-15,elbowY-5,34,34)
  poly(g,c,31,20,39,19,47,23,50,36,46,40,38,37,33,41,34,32)
  poly(g,d,31,20,39,19,46,23,48,30,41,26,35,28,34,36)
  poly(g,e,34,20,40,20,45,23,39,22,34,24)
  poly(g,ink,x-11,y+3,x+11,y+2,elbow+10,elbowY,elbow+4,elbowY+10,elbow-9,elbowY+10,elbow-16,elbowY+2)
  poly(g,c,x-9,y+4,x+9,y+4,elbow+8,elbowY,elbow+3,elbowY+7,elbow-8,elbowY+8,elbow-14,elbowY+1)
  poly(g,d,x-9,y+4,x,y+7,elbow-7,elbowY+4,elbow-13,elbowY)
  poly(g,b,x+7,y+4,x+9,y+4,elbow+8,elbowY,elbow+3,elbowY+7,elbow-7,elbowY+8,elbow+2,elbowY+1)
  const scale=1+extended*.46
  glove(g,team,x-18*scale,y-20*scale,scale,false,extended>.35)
  g.restore()
}

const layer=surface(200,260)
export function fighter(g,f,cx,cy,back,time,scale){
  const {pose,age,duration,team,side,target,guard}=f
  const hit=pose==='hit', tell=pose==='tell', swing=pose==='punch'||pose==='power'
  const ease=(n,t)=>Math.min(1,n/t)
  const ramp=swing?(pose==='power'?10:6):7
  const motion=Math.min(ease(age,ramp),duration?ease(duration-age,ramp+2):1)
  const sway=Math.round(2*Math.sin(time*.09))
  const offset=(hit?-side*10:pose==='dodge'?side*51:tell?side*7:swing?-side*5:0)*motion
  const drop=pose==='down'?ease(age,19):pose==='rise'?1-ease(age,duration):0
  const bend=pose==='duck'?41*motion:pose==='dodge'?9*motion:0
  const bounce=Math.round(1.6*Math.sin(time*.148+(back?2:0)))
  const t=layer
  t.clearRect(0,0,200,260)
  t.save()
  t.translate(100,110)
  const shoulder=Math.round(sway+offset*.25)
  t.translate(shoulder,0)
  jersey(t,team,back)
  head(t,team,Math.round(offset*.32),-27+bounce+(hit?3:0),back,hit)
  const drawArm=i=>{
    let x=40,y=back?5:21
    const active=i===side
    if(!back&&guard){x=guard==='head'?25:22;y=guard==='head'?9:50}
    if(!back&&!guard&&pose==='idle'){x=47;y=43}
    if(pose==='block'){x=14;y=-9}
    if(tell&&active){x=48+12*motion;y=target==='head'?-8:42}
    if(swing&&active){
      x-=motion*29
      y+=(back?(target==='head'?-75:-33):(target==='head'?34:75))*motion
    }
    if(hit||drop){x=54;y=38}
    arm(t,team,i,Math.round(i*x),Math.round(y+bounce),active&&swing?motion:0)
    if(tell&&active){
      star(t,i*x,y-30,sun,2)
      rect(t,i*x-1,y-45,3,5,paper)
    }
  }
  drawArm(side===-1?1:-1);drawArm(side===-1?-1:1)
  t.restore()
  // Composite a complete fighter in one blit. This keeps skin and sleeves
  // from showing through one another, even when the boxer is translucent.
  g.save()
  if(back)g.globalAlpha=.58
  const fall=drop*(back?113:125)
  g.drawImage(t.canvas,Math.round(cx+offset-100*scale),Math.round(cy+bend+bounce+fall-110*scale),Math.round(200*scale),Math.round(260*scale))
  g.restore()
}
