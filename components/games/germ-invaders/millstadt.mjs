import {tile,ink,white,random} from './pixels.mjs'

// Each palette is a set of solid pixel inks. Keep the playable sky quieter
// than the skyline, so a tool or falling germ stands out on every shift.
const palettes=[
  { // Sunset
    sky:['#101940','#172456','#1c3066','#243b78','#304787','#425190','#655d9d','#906aab','#c678a3','#f29299','#ffa886','#ffd28d'],
    cloud:['#ab78ae','#ed95ae','#ffadb0'],town:['#795e8c','#ae7395','#3b4170','#594b79'],leaf:['#102749','#13506a','#227682','#39a79f']
  },
  { // Sunrise
    sky:['#423452','#654260','#8e4e69','#ba5970','#e67473','#f99171','#ffab72','#ffbf77','#ffd28d','#ffdf9c','#ffe7b6','#fff2c7'],
    cloud:['#f9957e','#ffbb87','#ffd597'],town:['#ad6c68','#fe9868','#623f5b','#9e5456'],leaf:['#362f48','#434b53','#826047','#dda260']
  },
  { // Spring rain
    sky:['#183044','#1e3e54','#264b60','#32586d','#456c7b','#547f8b','#67959b','#79adac','#8ac2ba','#a1cec4','#c3ded2','#d0e5d5'],
    cloud:['#425e73','#4f6e82','#628797'],town:['#477481','#6e959b','#2a475b','#425768'],leaf:['#102a45','#0a5558','#188070','#6ab08a']
  },
  { // Fair day
    sky:['#22577e','#27698c','#2c779b','#3587a9','#499cb8','#62b3c5','#84c8d0','#98d6d8','#aee0da','#c5e9da','#d9ecd5','#ffedbb'],
    cloud:['#b8e1df','#e0eddb','#fff4d3'],town:['#518699','#93b9ab','#395477','#637b8c'],leaf:['#113748','#0e6556','#379755','#9ac954']
  },
  { // Autumn
    sky:['#383149','#4c3950','#644353','#834b51','#ab5c50','#cb744e','#db914b','#eca44e','#f9b861','#ffca71','#ffdf85','#ffe5a9'],
    cloud:['#b4604e','#e47749','#f89054'],town:['#974e44','#c7784a','#542f43','#783d42'],leaf:['#532338','#a63a29','#e46527','#ffc049']
  },
  { // Moonrise
    sky:['#070c28','#0b1331','#0e1939','#132446','#203051','#2a3c61','#394c70','#475e7d','#577892','#77a3ac','#99cabe','#c4dfce'],
    cloud:['#243959','#304765','#405d7b'],town:['#324668','#4a6988','#152746','#2b3d5b'],leaf:['#081531','#0b3049','#164d62','#488283']
  },
  { // First snow
    sky:['#29425e','#374f6a','#3e5e78','#466c86','#597e96','#6c8ead','#86aabc','#a1c2d0','#bcd4d8','#d2e2e7','#dde9ee','#f2f6ff'],
    cloud:['#88a6bf','#aac2d8','#ccdfed'],town:['#6f8bab','#a4bfd7','#395271','#577196'],leaf:['#163457','#275571','#7ba9bd','#e2f5fc']
  },
  { // Winter lights
    sky:['#061d2a','#0a2738','#0c3444','#104152','#19565d','#276d6c','#3b827c','#499690','#71b1a0','#9ed3b2','#c7dfb3','#f8e49c'],
    cloud:['#106064','#187979','#329886'],town:['#235467','#438086','#122e46','#25516a'],leaf:['#042b3e','#08524f','#367370','#c0e2d5']
  }
]
const lights=['#ffd277','#fa5770','#65e8ac','#82c8ff']

function landmarks({oval,line,r},w,road,theme){
  const x=Math.round(w*.28), y=road-93
  if(theme===1||theme===4){
    const sun=theme===1?'#fff5ba':'#ffda73'
    oval(x,y,28,28,sun)
    for(let k=0;k<3;k++)r(x-30+k*8,y-5+k*6,43,1+k,theme===1?'#ffd790':'#f39a4b')
    for(const [dx,dy] of [[35,-30],[50,-24],[49,-37]]){
      line(x+dx-4,y+dy-2,x+dx,y+dy,1,'#603c52')
      line(x+dx,y+dy,x+dx+4,y+dy-2,1,'#603c52')
    }
  }
  if(theme===5){
    oval(x,y-16,20,20,'#98bac4');oval(x-2,y-18,18,18,'#dfeddb')
    for(const [dx,dy,b] of [[-10,-14,5],[-3,-6,2],[6,-25,3],[11,-21,2]])oval(x+dx,y+dy,b,b,'#bad7d5')
  }
  if(theme===3){
    const cx=Math.floor(w*.66),cy=road-85
    oval(cx,cy,29,29,'#57758b');oval(cx,cy,27,27,'#8fc7d2')
    for(const d of [-1,1])line(cx,cy,cx+d*14,cy+48,3,'#48567d')
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,bx=cx+Math.round(Math.cos(a)*28),by=cy+Math.round(Math.sin(a)*28)
      line(cx,cy,bx,by,1,'#57758b')
      r(bx-3,by-2,7,6,'#48567d');r(bx-2,by-1,5,4,i%2?'#e36159':'#eabd57');r(bx-2,by-1,5,1,'#ffedac')
    }
    oval(cx,cy,5,5,'#b64850');oval(cx,cy,3,3,'#ffdd79')
  }
}

// Rebuild the village at native pixel resolution on resize or theme change.
export function town(w,h,road,theme=0){
  const {sky,cloud,town:city,leaf}=palettes[theme]||palettes[0]
  const snow=theme===6||theme===7
  const rng=random(39+theme*439), int=n=>Math.floor(rng()*n)
  const porch=road-5
  return tile(w,h,({r,line,poly,oval,ctx})=>{
    r(0,0,w,h,sky[0])
    sky.slice(1).forEach((c,i)=>{
      const y=road-166+i*12
      r(0,y,w,h,c)
      for(let j=0;j<w/5;j++)r(int(w),y-int(3),1+int(6),1,c)
    })
    for(let j=0;j<w/33;j++){
      const x=int(w),y=road-74-int(59),b=int(44)+19
      for(let i=0;i<5;i++){
        const z=int(5)
        r(x-int(b),y+i*3,b+int(b),1+z,cloud[i===4?2:i===3?1:0])
      }
    }
    landmarks({r,line,oval},w,road,theme)
    for(let layer=0;layer<2;layer++){
      for(let x=-8;x<w;){
        const b=9+int(24),y=road-34-int(layer?31:46),c=city[layer*2]
        r(x,y,b,90,c);r(x+2,y-4,7,4,c);if(int(3)===0)r(x+4,y-15,1,15,c)
        r(x,y,2,45,city[layer*2+1])
        for(let i=4;i<b-2;i+=5)for(let j=4;j<34;j+=6)if(int(3))r(x+i,y+j,2,3,int(2)?'#fca985':'#ffd58d')
        if(snow)r(x,y,b,2,theme===6?'#cce7f1':'#75aeb3')
        x+=b+int(4)
      }
    }
    function tree(x,y,size){
      r(x-2,y-size,5,size,'#101f3e')
      for(let i=0;i<12;i++){
        const X=Math.round(x+int(size)-size/2),Y=Math.round(y-size+int(size*.56)-size*.25),b=3+int(size*.36)
        oval(X,Y,b,b,leaf[0])
        oval(X,Y-3,b,b-1,leaf[1])
        oval(X-1,Y-5,b-2,b-2,leaf[2])
        r(X-2,Y-b-3,4,2,leaf[3])
        if(snow)r(X-2,Y-b-2,Math.max(3,b),2,'#ddf3fa')
        if(theme===7&&i>6)r(X,Y,2,2,lights[(i+X)&3])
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
      if(snow)r(x-1,y-2,b+2,4,'#dcf4ff')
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
    if(snow){
      r(x-1,y-2,72,4,'#e1f4fb')
      for(let j=0;j<7;j++)r(x+j*10+2,y+2,4,2+j%3,'#bce2ec')
    }
    if(theme===3||theme===7){
      for(const dx of [0,35,70])r(x+dx,y-7,1,7,ink)
      for(let j=0;j<=70;j++){
        const dy=Math.round(4*Math.abs(Math.sin(j*Math.PI/35)))-6
        r(x+j,y+dy,1,1,ink)
        if(j%5===0){
          const c=lights[(j/5)&3]
          r(x+j-1,y+dy+1,3,2,c)
          if(theme===3)r(x+j,y+dy+3,1,2,c)
        }
      }
    }
    for(const a of [x-6,x+77,w*.76,w*.89,w*.99])tree(Math.round(a),porch,26+int(9))
    r(0,porch,w,5,'#737c9c');r(0,porch,w,2,'#b4b6ce')
    for(let i=0;i<w;i+=17)r(i,porch,1,5,'#424d77')
    if(snow)r(0,porch,w,3,'#e5f8ff')
    if(theme===7){
      // Light strings hanging over the tree line between the street lamps.
      const span=Math.floor(w/8)
      for(let i=0;i<span*4;i++){
        const a=Math.floor(w*.25)+i
        const b=porch-35+Math.round(8*Math.abs(Math.sin(i*Math.PI/span)))
        r(a,b,1,1,ink)
        if(i%5===0)r(a,b+1,2,2,lights[(i/5)&3])
      }
    }
    if(theme===2)for(let j=0;j<w;j+=20)r(j,porch,12,2,'#91c5c7')
    for(const a of [Math.floor(w*.25),Math.floor(w*.75)]){
      r(a,porch-32,2,33,ink);r(a-2,porch-4,6,5,ink)
      r(a-3,porch-36,8,8,ink);r(a-2,porch-35,6,6,'#ffaa51')
      r(a-1,porch-35,4,5,'#fffcd3');r(a-2,porch-37,6,2,ink);r(a,porch-39,2,2,ink)
    }
    r(0,road,w,h,'#222e54');r(0,road,w,3,ink)
    r(0,road+7,w,1,'#8d7791')
    for(let i=0;i<w;i+=32)r(i,road+24,19,2,'#fabe66')
    for(let j=0;j<2*w;j++)r(int(w),road+int(h-road),int(5)+1,1,int(2)?'#374473':'#172447')
    if(theme===2)for(const a of [.25,.75]){
      for(let j=0;j<8;j++)r(Math.round(w*a)+int(9)-6,road+3+j*3,4+int(8),1,j<3?'#d0a277':'#877679')
    }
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


// Small, low-contrast marks behind all hit targets. Positions are analytic so
// resizing or pausing doesn't reset a particle system or allocate new sprites.
export function weather(ctx,view,t,theme){
  if(!theme||theme===1||theme===3)return
  const {w,h,road=h-Math.round(h*.115)}=view
  const rain=theme===2,autumn=theme===4,flies=theme===5
  const count=Math.floor(w*road/(rain?1800:autumn?4900:flies?6200:2550))
  ctx.save()
  for(let i=0;i<count;i++){
    const p=i*2.4,phase=p+t*.9
    const speed=(rain?74:autumn?15:9)*(1+(i%7)*.12)
    const x=Math.floor((i*153.7+8+t*(rain?22:4)+Math.cos(phase)*(rain?1:7))%(w+14))-7
    if(flies){
      ctx.globalAlpha=.4+.32*Math.sin(phase*2)
      ctx.fillStyle='#f6ef8a'
      ctx.fillRect(x,Math.floor(road-48-(i*29%57)+Math.sin(phase)*7),2,1)
      continue
    }
    const y=Math.floor((i*i*11.39+speed*t)%road)
    ctx.globalAlpha=autumn ? .56 : rain ? .28 : .48
    ctx.fillStyle=autumn?(i%2?'#ffa743':'#dc6943'):'#e1f7ff'
    const s=rain||i%4?1:2
    ctx.fillRect(x,y,autumn?2:s,rain?3:s)
    if(rain)ctx.fillRect(x+1,y+3,1,2)
    if(autumn)ctx.fillRect(x+(Math.sin(phase*3)>0?1:-1),y+1,2,1)
  }
  ctx.restore()
}
