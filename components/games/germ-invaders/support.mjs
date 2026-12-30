import {tile,ink,white,yellow,stamp} from './pixels.mjs'
import {glint} from './millstadt.mjs'

export const crown=tile(29,15,({poly,r})=>{
  poly([0,2,8,6,14,0,21,6,29,2,26,15,3,15],ink)
  poly([3,5,8,9,14,3,21,9,26,5,24,13,5,13],yellow)
  r(5,11,19,2,'#f59718');r(13,7,3,4,'#ff4848');r(7,9,2,2,white);r(20,9,2,2,white)
})
export const helpers=[0,1,2].map(k=>tile(35,21,({r,line,oval,poly})=>{
  if(k===0){
    r(7,14,21,5,ink);r(10,6,15,9,ink);r(12,4,11,3,ink)
    r(12,7,11,8,'#eb254a');r(14,6,7,2,'#ff7793')
    r(13,9,3,5,'#ff7963');r(14,8,2,4,white);r(9,16,17,1,'#baf0ff')
    for(const x of [3,27]){
      line(x,8,x+3,8,2,yellow);line(x,12,x+3,12,2,yellow)
    }
    r(16,0,3,3,yellow)
  }else{
    const fire=k===1,body=fire?'#f64340':'#3b68cc'
    r(0,9,34,8,ink);r(1,10,32,5,body)
    poly([4,10,9,4,22,4,29,10],ink);poly([7,9,10,6,21,6,25,9],'#88deff')
    r(15,5,2,4,ink);r(12,2,9,2,ink);r(13,2,4,2,'#ff213c');r(17,2,3,2,'#00beff')
    r(30,11,3,2,yellow);r(1,11,2,2,white)
    if(fire){
      r(0,3,20,12,ink);r(1,6,18,9,body);r(2,3,16,1,white);r(2,6,16,1,white)
      for(let i=2;i<19;i+=4)r(i,3,1,4,white)
      r(1,10,18,2,white);r(21,4,4,2,'#ff4141')
    }else{r(10,10,12,5,white);r(15,10,3,4,'#346ab5');r(14,11,5,2,'#346ab5')}
    for(const x of [7,26]){oval(x,16,4,4,ink);oval(x,16,2,2,'#acc9d6');r(x,16,1,1,white)}
  }
}))
export function drawSupport(ctx,g,w,h,s,sx,sy){
  const t=g.elapsed
  for(const b of g.pickups){
    const x=b.x*sx,y=b.y*sy
    ctx.fillStyle=ink;ctx.fillRect(x-18*s,y-14*s,36*s,28*s)
    ctx.lineWidth=2*s;ctx.strokeStyle=yellow;ctx.strokeRect(x-16*s,y-12*s,32*s,24*s)
    stamp(ctx,helpers[b.kind],x,y,.83*s)
    glint(ctx,x+Math.sin(t*4)*16*s,y+Math.cos(t*4)*12*s,2,white)
  }
  if(g.freeze){
    ctx.fillStyle='#79faff1f';ctx.fillRect(0,0,w,h)
    for(let i=0;i<28;i++)glint(ctx,(i*151)%w,(i*29+t*28)%h,i%3,'#98faff')
  }
  if(g.spray){
    const x=g.spray.x*sx
    ctx.fillStyle='#55deff75';ctx.fillRect(x-28*sx,0,56*sx,h*.9)
    for(let i=0;i<22;i++){
      ctx.fillStyle=i%2?'#f8ffff':'#91f8ff'
      ctx.fillRect(x+Math.sin(i*43)*25*sx,h*.9-((i*31+t*320)%(h*.9)),2*s,16*s)
    }
    stamp(ctx,helpers[1],x,h*.87,s*1.4)
  }
}
