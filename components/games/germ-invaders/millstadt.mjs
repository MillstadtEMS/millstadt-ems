import {tile,ink,white,random} from './pixels.mjs'

// Rebuild the village at native pixel resolution on resize only.
export function town(w,h,road){
  const rng=random(39), int=n=>Math.floor(rng()*n)
  const porch=road-5
  return tile(w,h,({r,line,poly,oval,ctx})=>{
    r(0,0,w,h,'#101940')
    const sky=['#172456','#1c3066','#243b78','#304787','#425190','#655d9d','#906aab','#c678a3','#f29299','#ffa886','#ffd28d']
    sky.forEach((c,i)=>{
      const y=road-166+i*12
      r(0,y,w,h,c)
      for(let j=0;j<w/5;j++)r(int(w),y-int(3),1+int(6),1,c)
    })
    for(let j=0;j<w/33;j++){
      const x=int(w),y=road-74-int(59),b=int(44)+19
      for(let i=0;i<5;i++){
        const z=int(5)
        r(x-int(b),y+i*3,b+int(b),1+z,i===4?'#ffadb0':i===3?'#ed95ae':'#ab78ae')
      }
    }
    for(let layer=0;layer<2;layer++){
      for(let x=-8;x<w;){
        const b=9+int(24),y=road-34-int(layer?31:46),c=layer?'#3b4170':'#795e8c'
        r(x,y,b,90,c);r(x+2,y-4,7,4,c);if(int(3)===0)r(x+4,y-15,1,15,c)
        r(x,y,2,45,layer?'#594b79':'#ae7395')
        for(let i=4;i<b-2;i+=5)for(let j=4;j<34;j+=6)if(int(3))r(x+i,y+j,2,3,int(2)?'#fca985':'#ffd58d')
        x+=b+int(4)
      }
    }
    function tree(x,y,size){
      r(x-2,y-size,5,size,'#101f3e')
      for(let i=0;i<12;i++){
        const X=Math.round(x+int(size)-size/2),Y=Math.round(y-size+int(size*.56)-size*.25),b=3+int(size*.36)
        oval(X,Y,b,b,'#102749')
        oval(X,Y-3,b,b-1,'#13506a')
        oval(X-1,Y-5,b-2,b-2,'#227682')
        r(X-2,Y-b-3,4,2,'#39a79f')
      }
    }
    for(let x=0;x<w;x+=10)tree(x,road-4,20+int(16))
    function tower(x,y){
      const beams='#2b3557'
      for(const d of [-1,1]){
        line(x+10*d,y+23,x+17*d,porch,3,beams)
        line(x+11*d,y+27,x-15*d,y+53,1,beams)
        line(x+14*d,y+53,x-17*d,porch,1,beams)
      }
      r(x-2,y+21,5,porch-y-21,beams);r(x-13,y+52,29,2,beams)
      r(x,y-12,1,13,beams);r(x-1,y-13,3,2,'#ff6d57')
      poly([x-21,y+3,x,y-8,x+21,y+3],beams);poly([x-16,y+2,x,y-6,x+6,y+2],'#89abc6')
      r(x-18,y+3,37,19,beams);oval(x,y+21,18,7,beams)
      oval(x-1,y+20,16,6,'#7285ad');r(x-16,y+4,33,17,'#9ab9d0');r(x-15,y+4,23,17,'#c9dadb')
      r(x-15,y+4,4,17,'#fcf3d7');r(x-21,y+20,43,2,beams)
      ctx.textAlign='center';ctx.font='9px Arcade';ctx.fillStyle='#2d4162';ctx.fillText('MILLSTADT',x,y+15,32)
    }
    tower(Math.floor(w*.84),porch-(w<330?69:87))
    function shop(x,y,b,kind){
      const c=['#8f3d50','#46416a','#ad4c41','#386280'][kind]
      r(x-2,y-2,b+4,porch-y+3,ink);r(x,y,b,porch-y,c)
      r(x,y,b,3,'#e48571');r(x-2,y+3,b+4,3,'#291f41')
      for(let i=0;i<35;i++)r(x+int(b-3),y+6+int(porch-y-7),3,1,int(2)?'#683b55':'#ce735c')
      for(let j=x+4;j<x+b-6;j+=11){
        r(j-1,y+9,9,13,ink);r(j,y+10,7,10,int(3)?'#ffb058':'#6578a2')
        r(j+3,y+10,1,10,'#773452');r(j,y+14,7,1,'#773452');r(j-1,y+21,9,1,'#ffa484')
      }
      r(x+3,porch-17,b-6,17,ink)
      for(let j=x+5;j<x+b-7;j+=8){
        r(j,porch-14,6,11,'#ef8253');r(j,porch-14,6,7,'#ffcc74');r(j,porch-14,6,3,'#ffeca0')
      }
      for(let j=0;j<b;j+=4)r(x+j,porch-20,4,5,j%8?'#fff1b7':'#d7374a')
      r(x,porch-15,b,2,'#5f2141')
    }
    for(let x=w-40;x>w*.85;x-=47)shop(x,porch-44-int(12),44,int(4))
    const x=Math.floor(w*.13)-35,y=porch-49
    shop(x-49,y+8,44,1)
    r(x-2,y-2,74,52,ink);r(x,y,70,49,'#a44943')
    for(let j=0;j<70;j++)r(x+int(67),y+int(47),3,1,int(2)?'#d86648':'#833947')
    r(x-1,y,72,3,'#ffd7a3');r(x,y+3,70,2,'#742639')
    r(x+20,y+6,30,11,ink)
    ctx.font='13px Arcade';ctx.textAlign='center';ctx.fillStyle=white;ctx.fillText('EMS',x+35,y+15)
    for(let i=0;i<2;i++){
      const a=x+5+32*i
      r(a-1,y+19,28,30,'#e99b77');r(a,y+20,26,29,ink);r(a+2,y+22,22,26,'#cf4142')
      for(let j=0;j<7;j++)r(a+2,y+23+4*j,22,1,'#8d3040')
      for(let j=0;j<3;j++){r(a+3+7*j,y+29,6,6,ink);r(a+4+7*j,y+30,4,3,'#ffe58a')}
    }
    for(const a of [x-6,x+77,w*.76,w*.89,w*.99])tree(Math.round(a),porch,26+int(9))
    r(0,porch,w,5,'#737c9c');r(0,porch,w,2,'#b4b6ce')
    for(let i=0;i<w;i+=17)r(i,porch,1,5,'#424d77')
    for(const a of [Math.floor(w*.25),Math.floor(w*.75)]){
      r(a,porch-32,2,33,ink);r(a-2,porch-4,6,5,ink)
      r(a-3,porch-36,8,8,ink);r(a-2,porch-35,6,6,'#ffaa51')
      r(a-1,porch-35,4,5,'#fffcd3');r(a-2,porch-37,6,2,ink);r(a,porch-39,2,2,ink)
    }
    r(0,road,w,h,'#222e54');r(0,road,w,3,ink)
    r(0,road+7,w,1,'#8d7791')
    for(let i=0;i<w;i+=32)r(i,road+24,19,2,'#fabe66')
    for(let j=0;j<2*w;j++)r(int(w),road+int(h-road),int(5)+1,1,int(2)?'#374473':'#172447')
  })
}
export function stars(w,h){
  const rng=random(935)
  return Array.from({length:Math.round(w*h/1300)},()=>[Math.floor(rng()*w),Math.floor(rng()*h),rng()*5,rng()*10])
}
export function glint(ctx,x,y,k,c){
  ctx.fillStyle=c;ctx.fillRect(x-k,y,k*2+1,1);ctx.fillRect(x,y-k,1,k*2+1)
  if(k>2)ctx.fillRect(x-1,y-1,3,3)
}

