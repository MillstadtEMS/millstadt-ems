import {tile,ink,white,yellow} from './pixels.mjs'

// Three silly silhouettes remain distinguishable without relying on color.
export const colors=['#99f641','#da90ff','#ff923a']
export const bugs=colors.map((base,k)=>[0,1,2].map(frame=>tile(52,54,({r,oval,line,poly})=>{
  const bounce=frame===1?1:0
  if(k===0){
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9+.09,x=Math.round(26+Math.sin(a)*(21+bounce)),y=Math.round(27-Math.cos(a)*(21+bounce))
      line(x-3,y-3,23,24,7,ink);oval(x,y,4,4,ink)
      line(x-1,y-1,25,26,3,'#30bd67');oval(x,y,2,2,base);r(x-1,y-1,2,1,white)
    }
    oval(26,27,18,18,ink);oval(26,27,16,16,'#13935c');oval(26,25,16,14,'#54d839');oval(25,23,14,12,base)
    oval(20,15,5,2,'#dfff78'); r(19,14,4,2,white)
    for(const [x,y] of [[13,28],[17,35],[32,16],[39,31],[34,36],[25,40]])oval(x,y,1,1,'#29ac54')
  }else if(k===1){
    for(const s of [-1,1]){
      const x=26+16*s
      oval(x+2*s,23-bounce*4,7,5,ink);oval(x+2*s,23-bounce*4,5,3,'#b4eaff')
      oval(x+4*s,31-bounce*4,4,4,ink);oval(x+4*s,31-bounce*4,2,2,'#91cfff')
      line(24,22,x-2,7+bounce,4,ink);oval(x,8+bounce,4,4,ink);oval(x,8+bounce,2,2,'#ff6b9d')
      oval(26+10*s,43-bounce,5,4,ink);oval(26+10*s,43-bounce,3,2,'#9f5dec')
    }
    oval(26,28,18,17,ink);oval(26,28,16,15,'#9049d3');oval(26,25,15,12,base)
    r(15,12,23,7,ink);r(18,8,17,6,ink);r(20,10,13,4,'#e7fcff')
    r(17,14,19,3,'#82dbfd');r(18,14,13,2,white)
    r(21,11,3,2,'#bcedff');r(31,15,2,1,white)
  }else{
    poly([6,33,10,16,15,21,18,14,17,2,28,8+bounce,34,16,36,24,41,14+bounce,46,29,44,38,38,44,14,44],ink)
    oval(26,33,19,15,ink)
    poly([9,32,11,21,16,25,21,13,20,6,27,11+bounce,32,18,35,29,41,20,44,32,39,40,17,43],'#ff5139')
    oval(26,33,16,12,'#ff5139');oval(26,31,14,12,base)
    poly([17,26,25,19,24,12+bounce,29,17,34,31,20,35],base)
    oval(26,35,11,9,'#ffd034')
    r(24,20,3,3,yellow);r(9,8+bounce*2,2,4,base);r(41,5+bounce,3,4,'#ff8639')
  }
  const y=k===0?24:k===1?26:29
  for(const s of [-1,1]){
    const x=26+s*7
    if(frame===2 || (k===2&&s===1)){
      line(x-4,y+1,x,y-2,2,ink);line(x,y-2,x+3,y+1,2,ink)
    }else{
      oval(x,y,5,6,ink);oval(x,y,4,5,white)
      oval(x-s,y+1,2,3,ink);r(x-s-1,y-1,2,2,white)
    }
    r(24+s*12,y+6,4,2,k===2?'#ff5556':'#ff7e90')
  }
  if(k===1){
    r(22,y+7,9,3,ink);r(23,y+8,7,1,white)
    r(26,y+8,1,1,ink);r(37,17,2,4,'#abefff');r(36,19,4,2,'#abefff')
  }else{
    oval(26,y+8,5,4,ink);r(20,y+5,13,2,ink);r(23,y+6,3,2,white)
    r(25,y+10,5,3,'#ff5678');r(26,y+10,3,1,'#ffb3ac')
  }
})))

export const ambulance=[0,1].map(f=>tile(100,48,({ctx,r,oval,poly,line})=>{
  const body='#222f46',steel='#8998ab',light='#d1e4ec',lemon='#f6f420',gold='#d8bd0d'
  r(2,4,58,36,ink);r(4,6,54,23,body);r(4,6,54,1,steel)
  poly([58,12,75,12,84,24,95,26,98,29,98,40,54,40],ink)
  poly([60,14,74,14,82,25,94,27,96,29,96,37,60,37],body)
  r(4,22,54,16,lemon);r(4,22,54,2,ink);r(4,36,54,2,gold)
  poly([60,25,82,25,94,27,96,29,96,37,60,37],lemon)
  poly([62,15,73,15,80,24,62,24],ink);poly([63,16,73,16,78,23,63,23],'#33779c')
  poly([63,16,72,16,65,23,63,23],'#7dd5ed');line(68,22,73,17,1,'#c2f4ff')
  r(60,26,1,12,gold);r(77,26,1,10,gold);r(62,26,4,1,ink)
  r(76,21,4,5,ink);r(77,21,2,3,steel)
  r(81,25,11,2,ink);r(92,29,5,6,ink);r(90,30,4,3,white);r(95,30,2,3,steel)
  r(93,33,3,1,'#e96c16');r(1,36,7,4,ink);r(2,37,5,2,steel);r(91,36,8,4,ink);r(92,37,6,2,light)
  r(61,37,16,2,steel);r(60,10,13,3,ink);r(62,10,5,2,f?'#fff':'#ff224a');r(67,10,5,2,f?'#028bff':white)
  for(const x of [5,27,51]){
    r(x,7,6,4,ink);r(x+1,8,4,2,(f===(x===5?1:0))?'#ff2548':white)
  }
  r(4,26,2,6,'#f64437')
  for(const x of [7,22,38,49,56])r(x,24,1,12,gold)
  for(const x of [25,40,51]){r(x,27,3,2,steel);r(x,27,3,1,ink)}
  for(const x of [4,53])r(x,34,3,1,'#f87824')
  for(const x of [15,69]){
    const y=x===15?16:31
    for(const d of [-1,1])line(x-3,y+d*2,x+2,y-d*2,2,ink)
    r(x-1,y-4,2,9,ink);r(x,y-2,1,5,white)
  }
  ctx.fillStyle=white;ctx.textAlign='center';ctx.font='12px Arcade';ctx.fillText('EMS',37,20)
  ctx.fillStyle=ink;ctx.font='8px Arcade';ctx.fillText('3935',31,34)
  for(const x of [15,84]){
    oval(x,38,9,9,ink);oval(x,38,7,7,'#222638');oval(x,38,5,5,steel);oval(x,38,4,4,light);oval(x,38,3,3,ink)
    r(x-1,37,3,3,steel)
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+f*.79
      r(x+Math.cos(a)*4,38+Math.sin(a)*4,1,1,white)
    }
  }
}))

export const tools=[
 tile(18,18,({r,oval})=>{
   oval(8,9,7,7,ink);oval(8,9,6,6,'#98f8ff');oval(8,9,5,5,'#5cbeff')
   oval(9,8,4,4,'#6de9fb');r(4,6,2,3,white);r(6,5,3,2,white)
   r(10,12,3,2,'#ffb8f8');oval(14,4,3,3,ink);oval(14,4,2,2,'#87d6fc');r(13,3,2,1,white)
 }),
 tile(18,18,({r,line})=>{
   r(1,2,16,14,ink);r(2,3,14,12,'#868aff');r(3,4,12,9,'#5756da');r(2,3,14,1,'#c0f3ff')
   for(const d of [-1,1])line(5,9+d*2,12,9-d*2,1,white)
   r(8,5,2,8,white);r(4,14,2,1,white)
 }),
 tile(18,18,({r,poly,oval})=>{
   poly([2,11,9,0,16,11],ink);oval(9,11,6,6,ink)
   poly([4,11,9,3,14,11],'#3d9dff');oval(9,11,5,5,'#3d9dff')
   oval(9,12,4,3,'#1664ed');r(6,9,2,4,white);r(7,8,2,2,white)
 })]
export const shields=[0,1].map(k=>tile(30,18,({r,poly})=>{
  if(!k){
    poly([6,16,13,1,17,1,24,16],ink);poly([8,16,14,3,16,3,22,16],'#ff7335')
    r(12,7,6,2,white);r(10,12,10,2,white);r(5,15,20,3,ink);r(6,16,18,1,'#ff7230')
  }else{
    for(const x of [5,22]){r(x,3,4,15,ink);r(x+1,6,2,10,'#b5d9fa');r(x-2,16,8,2,ink)}
    r(0,3,30,9,ink);r(1,4,28,6,white)
    for(let x=1;x<26;x+=7)poly([x,10,x+3,4,x+7,4,x+4,10],'#ff6738')
    for(const x of [6,23]){r(x-1,0,4,4,ink);r(x,1,2,2,yellow)}
  }
}))
export const scope=tile(30,22,({r,oval,line})=>{
  for(const [c,w] of [[ink,4],[yellow,2]]){
    const a=w===2?1:0
    for(const x of [2,12]){r(x+a,1+a,w,9,c);r(x===2?x+a:x+a-2,1+a,6-2*a,w,c)}
    line(2+a,8+a,7+a,12+a,w,c);line(7+a,12+a,12+a,8+a,w,c)
    line(7+a,12+a,11+a,17+a,w,c);r(11+a,17+a,10,w,c);line(20+a,17+a,23+a,11+a,w,c)
  }
  oval(25,9,4,4,ink);oval(25,9,3,3,yellow);oval(25,9,1,1,'#eb8e10');r(23,7,2,1,white)
})

