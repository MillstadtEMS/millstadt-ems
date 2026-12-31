// Millstadt in 64 scanlines. Six illustrated panoramas, drawn once at the
// native playfield width. No downloaded images, fonts or per-frame paint.
import { surface, rect, poly, text, ink, paper, sun, ice, star } from './ink.mjs'

const cached=new Map()
const rust='#983f37',brick='#ce633d',clay='#fb9b58',glass='#24536e',steel='#94b6ca',
  white='#fbffff',tile='#2e6a75',sea='#49a29e',blue='#1352ab',red='#f13e31',gold='#f49129'
const small={
  A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',
  I:'72227',J:'11152',K:'55655',L:'44447',M:[17,27,21,17,17],N:'57555',O:'25552',P:'65644',
  Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',
  Y:'55222',Z:'71247',1:'26227',2:'61247',3:'61216',5:'74616',6:'34757',9:'75716',"'":'22000'
}
function brush(g){
  const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c)
  const p=(...args)=>poly(g,...args)
  function line(x,y,u,v,c,width=1){
    const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,width,width,c)
  }
  function sign(label,x,y,c){
    let at=x-label.length*2+1-(label.split('M').length-1)
    for(const ch of label){
      const glyph=small[ch],width=ch==='M'?5:3
      if(glyph)for(let i=0;i<5;i++)for(let j=0;j<width;j++){
        if(glyph[i]&(1<<(width-1-j)))r(at+j,y+i,1,1,c)
      }
      at+=width+1
    }
  }
  function oval(x,y,w,h,c){
    for(let j=-h;j<=h;j++){
      const d=Math.round(w*Math.sqrt(1-j*j/(h+.4)**2))
      r(x-d,y+j,d*2+1,1,c)
    }
  }
  return {g,r,p,line,sign,oval}
}

// Tin Man, adapted from the District 39 1931 tower model. The mast, cone
// and gallery are intentionally exaggerated to read on a phone screen.
function tinMan(){
  const {g,r,p,line,sign,oval}=brush(surface(60,64))
  const dark='#17293f',edge='#4c6177',mid='#7795aa',silver='#b9cfd8',shine='#e7f4f2'
  // Rear pair of columns and central riser behind the crossed bracing.
  r(27,34,6,30,dark);r(28,34,4,30,mid);r(28,34,2,30,silver)
  for(let i=46;i<64;i+=6)r(27,i,6,1,edge)
  for(const s of [-1,1]){
    const a=30+s*9,b=30+s*13,x=30+s*19,u=30+s*26
    line(a-1,34,b-1,59,dark,3)
    line(a,34,b,60,silver)
    r(b-2,60,5,2,edge);r(b-2,60,3,1,shine)
    for(let j=0;j<2;j++){
      const y=38+j*12,t=x+s*(j*3+1)
      line(t,y,b,y+10,edge);line(t,y+10,b,y,silver)
      line(t,y,30,y+11,mid);line(t,y+11,30,y,mid)
      line(t,y-1,30,y-1,edge)
      if(j)line(t,y,30,y,silver)
    }
    line(x-2,34,u-2,60,dark,4)
    line(x-1,34,u-1,60,mid,2)
    line(x-1,34,u-1,60,shine)
    r(u-3,61,7,3,dark);r(u-2,61,5,2,silver)
  }
  // Bowl, edge shadow and rolled courses.
  oval(30,34,22,12,dark);oval(30,34,20,11,edge)
  oval(28,34,18,10,mid);oval(26,34,15,8,silver)
  p(shine,13,36,26,39,26,42,19,40)
  r(5,13,50,20,dark)
  r(6,14,48,18,mid);r(8,14,43,18,silver)
  r(11,14,36,18,shine);r(13,14,8,18,white)
  r(6,14,48,2,edge);r(8,16,44,1,silver)
  for(const x of [7,51])for(let j=0;j<4;j++)r(x,18+j*4,2,1,shine)
  sign('VILLAGE OF',29,17,dark)
  // The drum has its own condensed black lettering.
  const lettering=[[17,27,21,21,17,17,17],'7222227','888888f','888888f','788611e','f222222','699f999','e99999e','f222222']
  let pen=8
  for(let j=0;j<lettering.length;j++){
    const w=j===0?5:j===1?3:4
    for(let y=0;y<7;y++){
      const bits=j===0?lettering[j][y]:parseInt(lettering[j][y],16)
      for(let x=0;x<w;x++)if(bits&(1<<(w-1-x)))r(pen+x,24+y,1,1,'#080e16')
    }
    pen+=w+1
  }
  // Access deck, white rail, dish and side ladder.
  r(2,32,56,1,edge)
  for(let x=3;x<=57;x+=4)r(x,33,1,3,edge)
  r(2,35,56,3,dark);r(3,35,54,1,shine);r(4,36,50,1,mid)
  r(4,30,2,5,shine);oval(53,33,2,2,edge);oval(52,33,1,1,white)
  line(9,37,3,58,silver)
  for(let j=0;j<7;j++)r(9-j,38+j*3,3,1,mid)
  // Offset split mast and two separate antennas.
  r(12,1,2,11,edge);r(12,2,1,8,shine);r(12,0,2,2,red)
  r(29,2,1,8,dark);r(31,2,1,8,silver);r(29,6,3,2,edge)
  r(47,6,2,7,dark);r(47,6,1,4,white)
  p(dark,1,14,27,7,33,7,59,14,59,15,1,15)
  p(mid,4,14,29,8,32,8,56,14)
  p(silver,6,14,29,8,36,14)
  p(white,9,14,29,8,20,14)
  for(let i=0;i<5;i++)line(30,8,7+i*11,13,i<2?shine:edge)
  r(1,14,58,1,dark);r(4,14,34,1,silver)
  return g.canvas
}

export function tower(g,x,y,scale=1){
  if(!cached.has('tin'))cached.set('tin',tinMan())
  g.save()
  g.imageSmoothingEnabled=false
  g.drawImage(cached.get('tin'),Math.round(x-30*scale),Math.round(y),Math.round(60*scale),Math.round(64*scale))
  g.restore()
}

// Flat bands are separate sky, cloud, haze, horizon and foliage colors.
const atmospheres=[
  ['#ad4943','#ee6841','#ffa451','#ffd987','#933d3c','#303146','#774337','#d46c32'],
  ['#277fb8','#37acdb','#a5edec','#fffddd','#538a85','#15404a','#317349','#8ab944'],
  ['#197fb1','#3cc0de','#aae9ed','#fffde0','#538fa8','#203e57','#147461','#7fc84d'],
  ['#17355c','#34587b','#c36658','#ffb363','#513c54','#131f36','#22415b','#477061'],
  ['#bd3533','#f96736','#ffae42','#ffe994','#994239','#2c2434','#9f3b2b','#ff872c'],
  ['#0a1631','#102145','#284675','#4c7d9b','#182240','#081427','#13365a','#226084']
]
function tree({r,oval},x,y,size,palette){
  const [, , , , ,base,leaf,tip]=palette
  r(x-1,y,3,60-y,base)
  for(const [dx,dy,k] of [[-5,2,6],[5,2,6],[0,-3,8],[1,4,6]]){
    const a=x+Math.round(dx*size),b=y+Math.round(dy*size),rad=Math.round(k*size)
    oval(a,b,rad,rad,base)
    oval(a-1,b-2,rad-1,rad-2,leaf)
    r(a-3,b-rad,4,1,tip);r(a-5,b-rad+2,4,2,tip)
    r(a,b-2,3,1,tip);r(a+4,b,2,1,base)
  }
}
function horizon(b,w,stage,rand){
  const {r,p,line,oval}=b,palette=atmospheres[stage]
  const [top,sky,haze,cloud,far,base,leaf]=palette
  const day=stage===1||stage===2,night=stage===5
  r(0,0,w,64,top);r(0,12,w,52,sky);r(0,32,w,32,haze)
  const sx=w>400?145:111,sy=day?15:night?14:stage===3?30:27
  const radius=day||night?9:16
  for(let j=-radius;j<=radius;j++){
    if(!day&&!night&&j>4&&j%3===0)continue
    const d=Math.round(Math.sqrt(radius*radius-j*j))
    r(sx-d,sy+j,d*2+1,1,night?ice:j>7?sun:paper)
  }
  if(night){
    oval(sx+4,sy-3,8,8,sky)
    for(let i=0;i<w/4;i++){
      const x=rand(w),y=rand(32)
      r(x,y,1,1,i%3?steel:white)
      if(i%17===0){r(x-1,y,3,1,paper);r(x,y-1,1,3,paper)}
    }
  }else{
    for(let x=-15;x<w;x+=36+rand(36)){
      const y=7+rand(23),n=9+rand(22)
      r(x,y,n+14,2,cloud);r(x+8,y-2,n-2,2,cloud)
      r(x+13,y-4,6,3,cloud);r(x+2,y+2,n,1,haze)
      r(x-8,y+2,6,1,cloud)
    }
    for(let i=0;i<4;i++){
      const x=sx+19+i*7,y=8+rand(12)
      line(x,y,x+2,y+1,base);line(x+2,y+1,x+4,y-1,base)
    }
  }
  for(let x=-8;x<w;x+=8+rand(5)){
    const y=37+rand(11)
    p(far,x-2,y+5,x+6,y,x+14,y+5,x+14,55,x-2,55)
    r(x+9,y,2,5,far)
    if(!day)r(x+3,y+6,2,2,cloud)
  }
  // Church spire above the houses and two layers of treetops.
  const spire=sx-16
  p(far,spire-5,39,spire,19,spire+5,39)
  r(spire-4,35,9,15,far);r(spire-2,36,2,4,base)
  for(let x=0;x<w;x+=6){
    const y=47+rand(7)
    oval(x,y,7,7,base);r(x-3,y-6,6,2,leaf)
  }
  r(0,52,w,12,base)
  for(const x of [7,w>400?36:84,w-130,w-6])tree(b,x,32+rand(10),1+rand(3)/10,palette)
  for(let x=0;x<w;x+=5+rand(10))r(x,56+rand(6),4+rand(7),1,leaf)
}

function windows({r},x,y,n,pitch,w,h,warm=false){
  for(let i=0;i<n;i++,x+=pitch){
    r(x-1,y-1,w+2,h+3,rust);r(x-1,y,w+2,h+1,paper)
    r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,warm?gold:glass)
    r(x+1,y+1,w-3,2,warm?sun:steel)
    r(x,y+Math.floor(h/2),w,1,ink)
  }
}
function roof({r,p},x,y,w,h){
  p(ink,x-3,y,x+9,y-h,x+w-9,y-h,x+w+3,y,x+w+3,y+2,x-3,y+2)
  p(tile,x,y,x+10,y-h+1,x+w-10,y-h+1,x+w,y)
  p(sea,x,y,x+10,y-h+1,x+16,y-h+1,x+9,y)
  p(glass,x+w-14,y-h,x+w-8,y,x+w,y,x+w-9,y-h)
  r(x-1,y,w+2,2,paper);r(x+1,y+2,w-2,1,ink)
}
function flags({p,line},x,y,width,sag){
  const f=i=>Math.round(y+sag*Math.sin(Math.PI*i/width))
  for(let i=0;i<width;i++){
    const top=f(i)
    line(x+i,top,x+i+1,f(i+1),ink)
    if(i%8===2)p([red,paper,blue][Math.floor(i/8)%3],x+i,top+1,x+i+6,top+1,x+i+3,top+7)
  }
}
function park(b){
  const {r,p,sign,line}=b
  // Two-storey brick Community and Senior Center, green hip roof, cupola.
  r(28,36,92,20,rust);r(30,37,88,16,brick)
  windows(b,36,41,7,12,5,10,true)
  roof(b,28,35,92,6)
  r(57,23,41,34,ink);r(59,24,37,31,brick)
  r(91,25,5,29,rust);r(59,27,2,27,clay)
  for(let y=26;y<55;y+=4)for(let x=61+y%8;x<94;x+=8)r(x,y,3,1,rust)
  for(const x of [65,85]){
    r(x-2,28,9,23,glass)
    windows(b,x,28,1,8,5,9,true);windows(b,x,41,1,8,5,10,true)
  }
  roof(b,57,23,41,9)
  r(71,8,13,8,paper);r(73,9,9,5,ink);r(77,9,1,5,paper)
  p(ink,69,9,77,2,86,9);p(tile,71,8,77,3,83,8)
  r(77,2,1,4,sun)
  r(72,40,11,15,paper);r(74,41,7,14,ink);r(75,42,5,6,glass)
  r(71,54,14,2,steel);r(69,56,18,2,paper)
  flags(b,-6,21,61,6)
  tree(b,114,40,1,atmospheres[0])
  for(const x of [10,53]){r(x,45,3,15,ink);r(x+1,45,1,15,clay)}
  r(3,37,57,18,ink);r(4,38,55,16,clay);r(5,39,53,14,tile)
  sign("FIREMEN'S",31,40,paper);sign('PARK',31,47,sun)
  for(const x of [13,47])line(x-3,49,x+3,49,sun)
}
function rocket(b){
  const {r,p,line,sign}=b
  r(0,30,83,24,rust);r(4,32,73,19,brick)
  windows(b,7,37,8,9,5,11)
  r(6,29,78,3,paper);r(19,19,35,32,rust);r(21,20,31,29,brick)
  p(ink,17,21,37,12,56,21);p(paper,18,21,37,13,55,21)
  p(brick,23,21,37,15,50,21)
  text(b.g,'MCS',37,23,1,paper)
  r(24,33,26,4,blue);r(27,37,20,14,paper)
  for(const x of [29,38]){r(x,37,8,14,ink);r(x+1,38,6,7,ice)}
  tree(b,12,34,1,atmospheres[1])
  // Tapered white cage, blue winding stair, red fins, silver slide.
  const cx=85
  for(const s of [-1,1]){
    p(ink,cx+s*8,36,cx+s*18,55,cx+s*18,58,cx+s*6,53)
    p(red,cx+s*8,39,cx+s*17,55,cx+s*8,52)
    r(cx+s*9,17,1,40,ink)
    line(cx+s*9,17,cx+s*3,6,ink)
  }
  r(77,17,17,35,glass);r(84,6,3,50,blue)
  for(let j=0;j<12;j++)r(78+(j*4)%12,24+j*2,5,1,ice)
  for(let x=77;x<94;x+=4){
    r(x,17,1,38,white)
    line(x,17,85+(x-85)/4,6,white)
  }
  for(const y of [17,28,39,51]){
    r(75,y,21,3,ink);r(76,y,19,1,white)
  }
  p(ink,80,7,82,2,85,1,89,3,90,7)
  r(82,4,6,3,red);r(83,3,4,1,clay)
  p(ink,76,28,80,30,53,56,44,56,44,51,50,51)
  for(let y=0;y<3;y++)line(76,29+y,51,52+y,[paper,steel,paper][y])
  r(45,52,8,3,paper)
  for(const x of [102,120]){
    line(x,31,x-5,54,ink,2);line(x,31,x+5,54,steel,2)
  }
  r(100,30,23,3,red)
  for(const x of [108,115])r(x,33,1,16,paper)
  r(107,48,10,2,blue)
  sign('ROCKET PARK',84,58,paper)
}
function pool(b){
  const {r,p,sign,line,oval}=b
  r(17,31,98,19,paper);roof(b,17,30,98,9)
  windows(b,23,35,7,13,7,10)
  r(40,9,47,11,ink);r(41,10,45,9,paper);sign('MILLSTADT',63,12,ink)
  r(56,19,25,9,ink);r(57,19,23,8,tile);sign('POOL',68,20,paper)
  // Silver miniature tipping tower beside the spray pad.
  for(const x of [2,18])line(x,50,x===2?6:14,28,steel,2)
  r(4,18,15,13,glass);r(5,19,13,11,steel);r(6,19,7,11,paper)
  r(5,22,13,4,tile);r(4,17,15,2,steel)
  r(8,14,2,4,glass);r(13,14,2,4,glass);r(9,14,5,1,steel)
  for(let y=47;y<64;y+=4)r(2,y,126,4,['#047eaf','#1bc1d6','#5cdfe4','#179aba','#086e9e'][(y-47)/4])
  for(let j=0;j<23;j++)r(5+j*11%118,49+(j*3)%14,3+j%7,1,j%3?ice:white)
  // Rain ring, spray jets, blue hub, yellow column and tipping bucket.
  for(let i=0;i<22;i++){
    const x=16+i*2
    r(x,26+i%4,1,15+i%7,i%2?white:ice)
    r(x,48+i%3,2,1,paper)
  }
  r(34,22,5,31,gold);r(35,23,2,30,sun);r(32,49,9,4,blue)
  oval(36,22,22,6,ink);oval(36,22,21,5,sea);oval(36,21,18,3,glass)
  r(19,21,37,1,ice);r(33,20,7,4,blue)
  line(95,52,95,33,tile,4);line(97,52,97,33,sea,2)
  for(const x of [85,106])line(96,33,x,23,tile,3)
  line(85,22,108,22,ink,2)
  p(ink,86,13,107,19,99,30,87,26)
  p(red,87,15,105,20,98,28,89,25)
  p(clay,89,16,94,18,93,24,90,23)
  line(86,14,107,20,paper,2)
  for(let i=0;i<4;i++){
    const x=59+i*6
    line(x,51,x+4,38-i%2*4,white,2)
    line(x+4,37-i%2*4,x+9,47,ice)
    r(x+3,33-i%2*4,2,2,white)
  }
  oval(116,55,7,3,red);oval(116,55,4,1,ice)
  for(const x of [112,119])r(x,52,2,6,paper)
}

function station(b){
  const {r,p,sign,oval}=b
  r(0,49,128,15,'#272333');r(0,51,128,2,glass)
  r(6,21,115,30,rust);r(7,21,109,27,brick)
  for(let y=22;y<49;y+=3)for(let x=8+y%5;x<114;x+=9)r(x,y,5,1,rust)
  p(ink,2,21,18,12,110,12,125,21)
  p(glass,6,21,19,13,109,13,121,21)
  r(4,20,119,2,paper);r(5,22,118,2,ink)
  r(39,10,67,11,ink);r(40,11,65,9,paper)
  sign('MILLSTADT EMS',72,13,ink)
  // Cream door surrounds and the three white station shutters.
  for(const [i,unit] of ['3925','3935','3926'].entries()){
    const x=43+i*25
    r(x,27,23,24,ink);r(x+1,28,21,22,paper)
    for(let y=31;y<50;y+=3)r(x+1,y,21,1,steel)
    sign(unit,x+11,31,ink)
    for(let j=0;j<4;j++)r(x+2+j*5,38,4,3,glass)
    r(x+21,25,3,1,sun)
  }
  windows(b,12,28,2,15,9,15,true)
  p(ink,5,35,23,22,41,35);p(paper,7,35,23,24,39,35)
  r(18,33,11,17,ink);r(20,35,7,10,glass)
  for(const x of [10,32])r(x,35,3,15,paper)
  // M3935, lemon body, black diagonal bands and split emergency lights.
  const lemon='#f1f518'
  oval(53,59,36,3,ink)
  p(ink,16,34,60,34,60,38,69,38,77,46,86,48,86,58,15,58)
  p(lemon,18,36,58,36,58,40,69,40,76,47,84,49,84,56,18,56)
  r(19,37,38,1,paper);r(58,40,2,16,ink)
  p(ink,61,41,68,41,75,48,61,48)
  p(ice,62,42,67,42,72,47,62,47)
  r(20,39,36,9,ink);sign('M3935',36,41,lemon)
  r(18,49,66,2,ink)
  p(ink,43,55,52,44,56,44,47,55)
  r(20,52,8,2,paper);r(80,50,5,2,paper)
  r(19,34,6,3,red);r(51,34,6,3,blue);r(61,37,6,3,red)
  r(20,34,3,1,paper);r(53,34,3,1,ice);r(62,37,3,1,paper)
  for(const x of [30,71]){
    oval(x,56,5,5,ink);oval(x,56,3,3,steel);oval(x,56,1,1,ink)
  }
}
function downtown(b){
  const {r,p,sign,line}=b
  for(const [i,top] of [27,16,21,9].entries()){
    const x=i*31+2
    const [wall,trim]=[[brick,sea],[rust,red],[clay,tile],[brick,blue]][i]
    r(x,top,31,55-top,ink);r(x+1,top+2,29,52-top,wall)
    for(let y=top+3;y<52;y+=3)for(let u=x+1+y%5;u<x+27;u+=8)r(u,y,4,1,rust)
    r(x-1,top,33,2,paper);r(x+1,top+3,29,1,ink)
    for(let u=0;u<6;u++)r(x+1+5*u,top+2,2,3,clay)
    if(i)windows(b,x+4,top+7,3,9,5,i===3?12:7,true)
    r(x+3,39,25,14,ink)
    for(let u=0;u<3;u++){
      r(x+4+8*u,41,7,11,glass)
      r(x+4+8*u,42,6,3,u===1?gold:sun)
      r(x+4+8*u,46,2,5,clay)
    }
    p(ink,x-1,42,x+3,34,x+28,34,x+32,42)
    for(let j=0;j<7;j++){
      const a=x+2+4*j
      p(j%2?paper:trim,a,35,a+4,35,a+4,41,a-1,41)
      r(a-1,41,5,1,j%2?steel:trim)
    }
  }
  r(0,53,128,3,'#d89769');r(0,56,128,8,ink)
  for(let x=6;x<124;x+=19)r(x,60,10,1,sun)
  // Suspended three-light signal and the green Laurel street blade.
  line(2,8,60,14,ink);line(60,14,115,7,ink)
  r(49,13,9,20,ink);r(50,14,7,18,gold)
  for(let i=0;i<3;i++)b.oval(53,17+i*6,2,2,[red,ink,ink][i])
  r(52,16,1,1,paper)
  r(88,15,3,43,ink);r(88,16,1,40,steel)
  r(68,12,43,11,ink);r(69,13,41,9,paper);r(70,14,39,7,'#0c6254')
  sign('LAUREL ST',89,15,paper)
  for(const x of [23,114]){
    r(x-1,28,3,29,ink)
    b.oval(x,26,4,6,ink);b.oval(x,26,3,4,sun);b.oval(x-1,25,1,2,paper)
    r(x-3,55,7,2,ink)
  }
}
function lights(b,x,y,h){
  const {r,line}=b
  for(let j=0;j<h;j+=9){
    line(x-3,y+j,x+3,y+j+8,glass)
    line(x+3,y+j,x-3,y+j+8,steel)
  }
  for(const a of [-4,4])r(x+a,y,2,h,steel)
  r(x-15,y-2,32,16,ink)
  r(x-14,y-1,30,14,glass)
  for(let row=0;row<2;row++)for(let col=0;col<5;col++){
    const a=x-13+6*col,d=y+6*row
    r(a,d,5,5,ice);r(a+1,d+1,3,3,white)
  }
}
function finals(b){
  const {g,r,p,line,oval}=b
  for(const x of [20,104]){
    p('#22538a',x-9,17,x+4,17,x+55,60,x+22,60)
    lights(b,x,11,46)
  }
  flags(b,1,29,126,12);flags(b,0,41,128,11)
  // Gold cup held above the grandstand.
  for(const x of [43,81]){
    oval(x,25,10,10,gold);oval(x,24,8,8,sun);oval(x,25,5,6,ink)
  }
  r(59,34,7,13,gold);r(61,35,3,11,paper)
  p(gold,44,13,80,13,77,30,71,37,62,41,53,37,47,30)
  p(sun,46,14,77,14,73,30,67,36,59,37,50,31)
  p(paper,47,16,51,16,53,28,50,26)
  r(42,12,40,5,gold);r(43,12,38,3,sun);r(44,12,30,1,paper)
  text(g,'39',62,21,1,rust,'center',1)
  r(51,44,22,4,gold);r(52,44,18,1,sun)
  r(46,48,32,8,rust);r(48,48,28,5,brick);r(54,49,16,3,sun)
  for(const x of [36,88]){
    star(g,x,8,sun);line(x-2,39,x+2,39,paper);line(x,37,x,41,paper)
  }
}
const landmarks=[park,rocket,pool,station,downtown,finals]
function panorama(w,stage){
  const b=brush(surface(w,64)),{g}=b
  let seed=39+stage
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
  horizon(b,w,stage,rand)
  const tx=w<400?55:77
  if(w>400&&stage<5){
    // Utility line and rooftop silhouettes frame the central action.
    const color=atmospheres[stage][5]
    for(const x of [180,w-163]){
      b.r(x,22,2,36,color);b.r(x-4,25,10,2,color)
      b.r(x-3,23,1,3,color);b.r(x+4,23,1,3,color)
      tree(b,x+12,46,1,atmospheres[stage])
    }
    for(let x=180;x<w-163;x++){
      b.r(x,24+10*Math.sin((x-180)*Math.PI/(w-343)),1,1,color)
    }
  }
  if(stage===5){
    lights(b,12,17,37)
    lights(b,tx+58,19,42)
    flags(b,tx+24,20,w-150-tx,19)
  }
  tower(g,tx,0)
  g.save()
  g.translate(w-128,0)
  landmarks[stage](b)
  g.restore()
  return g.canvas
}
export function skyline(g,w,stage=0){
  if(!Number.isInteger(stage)||!landmarks[stage])stage=0
  const key=w+':'+stage
  if(!cached.has(key))cached.set(key,panorama(w,stage))
  g.drawImage(cached.get(key),0,0)
}
