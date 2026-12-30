// Pixel primitives. All geometry is stamped at native resolution once, then
// nearest-neighbor scaled so even subpixel movement keeps the edges sharp.
export const ink='#0b1130', white='#fffdf2', yellow='#ffe748'
export function tile(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingEnabled=false
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function line(x,y,X,Y,w,c){
    const steps=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
    for(let i=0;i<=steps;i++)r(x+(X-x)*i/steps,y+(Y-y)*i/steps,w,w,c)
  }
  function oval(x,y,a,b,c){
    for(let j=-b;j<=b;j++){
      const dx=Math.round(a*Math.sqrt(1-j*j/((b+.25)**2)))
      r(x-dx,y+j,dx*2+1,1,c)
    }
  }
  function poly(points,c){
    const ys=points.filter((_,i)=>i%2)
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const xs=[]
      for(let i=0;i<points.length;i+=2){
        const j=(i+2)%points.length, v=points[i+1], V=points[j+1]
        if((v>y)!==(V>y))xs.push(Math.round(points[i]+(y-v)/(V-v)*(points[j]-points[i])))
      }
      xs.sort((a,b)=>a-b)
      for(let i=0;i<xs.length;i+=2)r(xs[i],y,xs[i+1]-xs[i],1,c)
    }
  }
  draw({ctx,r,line,oval,poly})
  return canvas
}
export function stamp(ctx,sprite,x,y,s=1,angle=0){
  const w=sprite.width*s,h=sprite.height*s
  if(angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(sprite,-w/2,-h/2,w,h);ctx.restore()}
  else ctx.drawImage(sprite,x-w/2,y-h/2,w,h)
}
export function random(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}

// Block lettering with a raised face, stepped outline and little shine cuts.
const glyphs={
 G:'0111110/1111111/1100011/1100000/1101111/1100011/1100011/1111111/0111110',
 E:'111111/111111/110000/110000/111110/110000/110000/111111/111111',
 R:'1111110/1111111/1100011/1100011/1111110/1111100/1101110/1100111/1100011',
 M:'110000011/111000111/111101111/111111111/110111011/110010011/110000011/110000011/110000011',
 I:'1111/1111/0110/0110/0110/0110/0110/1111/1111',
 N:'1100011/1110011/1111011/1111011/1111111/1101111/1100111/1100111/1100011',
 V:'1100011/1100011/1100011/1100011/1100011/0110110/0110110/0011100/0011100',
 A:'0011100/0111110/1110111/1100011/1100011/1111111/1111111/1100011/1100011',
 D:'1111100/1111110/1100111/1100011/1100011/1100011/1100111/1111110/1111100',
 S:'0111110/1111111/1100011/1100000/0111110/0000011/1100011/1111111/0111110'
}
export function titleWord(text,green){
  const mx=green?5:4,my=green?5:4,pad=6
  const letters=[...text].map(ch=>glyphs[ch].split('/'))
  const width=letters.reduce((sum,rows)=>sum+rows[0].length*mx+mx+1,-mx-1),height=my*9
  const mask=Array.from({length:height},()=>new Uint8Array(width+2*pad))
  let cursor=pad
  for(const rows of letters){
    for(let y=0;y<height;y++)[...rows[Math.floor(y/my)]].forEach((c,x)=>{
      if(c==='1')mask[y].fill(1,cursor+x*mx,cursor+(x+1)*mx)
    })
    cursor+=rows[0].length*mx+mx+1
  }
  return tile(width+2*pad,height+16,({r})=>{
    const palette=green?['#fbff97','#d8ff4a','#a7fa25','#81e521','#50d23b','#15b16c','#08765a']:['#fff','#fffef0','#fffef0','#dcfcff','#a9eafa','#76c0e6','#3976ac']
    for(const [z,dy,color] of [[5,5,ink],[5,1,ink],[3,5,ink],[3,0,ink],[1,5,green?'#075557':'#23427e'],[1,2,palette[6]],[1,0,green?'#eeff8f':'#ffffff']]){
      mask.forEach((row,y)=>row.forEach((v,x)=>{if(v)r(x-z,y+pad+dy-z,1+2*z,1+2*z,color)}))
    }
    mask.forEach((row,y)=>row.forEach((v,x)=>{
      if(!v)return
      let k=y<height*.22?1:y<height*.49?2:y<height*.78?3:4
      if(!row[x+1]||!mask[y+1]?.[x])k=5
      if(!mask[y+2]?.[x])k=5
      if(!mask[y-2]?.[x]||!row[x-1])k=0
      r(x,pad+y,1,1,palette[k])
    }))
    if(green)for(const x of [pad+mx,pad+8*mx+1,pad+15*mx+2,pad+23*mx+3]){
      r(x+1,pad+1,6,2,white);r(x+1,pad+3,2,2,white)
    }
  })
}
export function ribbon(){
  return tile(232,32,({r,poly})=>{
    for(const side of [1,-1]){
      const points=[1,7,33,7,33,31,1,31,8,19]
      for(let i=0;i<points.length;i+=2)points[i]=116+side*(points[i]-116)
      poly(points,ink)
      poly([5,10,29,10,29,28,5,28,11,19].map((v,i)=>i%2?v:116+side*(v-116)),'#c22246')
    }
    r(18,0,196,27,ink);r(21,3,190,21,'#a21643');r(21,3,190,18,'#ef3345')
    r(21,3,190,2,'#ff8664')
    for(const x of [32,199]){r(x-4,12,9,3,white);r(x-1,9,3,9,white)}
  })
}

