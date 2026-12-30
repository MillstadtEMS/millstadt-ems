import {R, targets, dt, clamp} from './physics.js';
import {ballTexture} from './livery.js';

const tau = 2 * Math.PI, cream = '#ffefd0', amber = '#ffc54c';
let c;
function path(pts, fill, edge, size = 1) {
  c.beginPath();
  pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = size; c.stroke(); }
}
function box(x,y,w,h,r,fill,edge,size=1) {
  c.beginPath(); c.roundRect(x,y,w,h,r);
  c.fillStyle = fill; c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = size; c.stroke(); }
}
function oval(x,y,w,h,fill,edge,size=1) {
  c.beginPath(); c.ellipse(x,y,w,h,0,0,tau);
  if (fill) { c.fillStyle=fill; c.fill(); }
  if (edge) { c.strokeStyle=edge; c.lineWidth=size; c.stroke(); }
}
function fade(x,y,u,v,...colors) {
  const g = c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
function vert(y,v,...colors) { return fade(0,y,0,v,...colors); }
function label(str,x,y,size,color=cream,font='Barlow',edge='',lw=3) {
  c.save();
  c.textAlign='center'; c.textBaseline='middle';
  c.font=size+'px '+font+', sans-serif';
  if(edge) { c.lineJoin='round'; c.strokeStyle=edge; c.lineWidth=lw; c.strokeText(str,x,y); }
  c.fillStyle=color; c.fillText(str,x,y);
  c.restore();
}
function screw(x,y,r=4) {
  oval(x,y+1,r+1,r+1,'#0b0908');
  oval(x,y,r,r,vert(y-r,y+r,'#fff4db','#665e52','#c2b7a4'));
  path([[x-r*.6,y+r*.4],[x+r*.6,y-r*.4]],null,'#4d4136',1.4);
}
function star(x,y,r,col) {
  path(Array.from({length:10},(_,i)=>[x+Math.sin(i*tau/10)*r*(i%2?.43:1),y-Math.cos(i*tau/10)*r*(i%2?.43:1)]),col);
}
function chrome(y,h) {
  return vert(y,y+h,'#3f3933','#ebdece','#fff9e8','#756e69','#202024','#cbb9aa','#655e58');
}
function mirror(fn) {
  for (const s of [1,-1]) { c.save(); c.scale(s,1); fn(); c.restore(); }
}
function marquee() {
  box(-251,9,502,161,26,'#130e0b','#030304',6);
  box(-248,8,496,157,24,chrome(8,157),'#85786e',2);
  box(-242,14,484,145,20,vert(14,159,'#ff613b','#b42119','#540708','#851109'),'#2c1414',3);
  box(-234,21,468,131,15,'#660807','#e5b06e',2);
  box(-228,26,456,119,12,vert(26,145,'#252627','#090d0e'),'#150d0b',2);
  mirror(()=>{
    for(let j=0;j<3;j++) {
      const x = 157-j*2, y=41+j*8;
      path([[x,y],[214-j*7,y],[210-j*7,y+4],[x,y+4]],amber);
    }
    star(174,53,9,'#ffc040');
    for(const y of [30,139]) screw(232,y,3);
    path([[72,84],[72,135]],null,'#484137',2);
  });
  label('RESCUE ROLL',0,56,45,'#9d2013','Racing','#0d0906',6);
  label('RESCUE ROLL',0,53,45,vert(36,70,'#fffff3','#ffe6a0','#ffa621'),'Racing');
  path([[-210,77],[210,77]],null,'#554635',1.8);
}
function scoreboard({totals,turn,index,best,mode,seat}) {
  const paired = mode !== 'solo';
  const names = mode==='wifi' ? (seat===0?['YOU','RIVAL']:['RIVAL','YOU']) : ['PLAYER 1','PLAYER 2'];
  for (let i=0;i<3;i++) {
    const x = (i-1)*145;
    const active = paired && (turn===0?i===0:i===2);
    const title = [paired?names[0]:'SCORE','BALL',paired?names[1]:'BEST'][i];
    const value = [totals[0],Math.min(9,index+1)+' / 9',paired?totals[1]:best][i];
    label(title,x,92,18,active?amber:'#e8dcc5');
    label(i===1?value:String(value).padStart(3,'0'),x,118,40,i===1?cream:paired&&!active?'#e4dbc8':amber);
    if(active) path([[x-51,111],[x-42,118],[x-51,125]],amber);
  }
}
function rail() {
  // Curved steel tubing and a recessed diamond guard on each side of the cabinet.
  const outline=[[215,141],[260,148],[318,575],[408,1020],[250,1020],[244,602]];
  path(outline,'#180d09','#050505',8);
  c.save(); c.clip();
  for (let i=-240;i<600;i+=14) {
    path([[i,140],[i+240,620]],null,'#504945',2);
    path([[i,140],[i-240,620]],null,'#403d3b',2);
  }
  c.restore();
  path([[254,148],[313,576],[395,1010]],null,'#a9a097',7);
  path([[251,148],[310,576],[392,1010]],null,'#343130',4);
  path([[221,145],[239,152],[288,580],[381,1020],[312,1020],[234,588]],'#650e0a','#2a1310',5);
  path([[229,158],[279,580],[362,1015]],null,'#ee4225',9);
  path([[226,158],[276,580],[359,1015]],null,'#ffbf64',3);
  path([[212,153],[239,584],[318,1015]],null,'#09090a',10);
  path([[214,153],[241,584],[320,1015]],null,'#cec2ae',3);
  for(let i=0;i<10;i++) {
    const x=232+i*4.7, y=179+i*40.8;
    box(x-5,y-10,10,21,4,'#421b0c','#300800',2);
    box(x-3,y-8,6,16,3,vert(y-8,y+8,'#ffeeb4','#ffae21','#ffdc85'));
  }
}
function deck(y) { return 593-y*369; }
function span(y) { return 476-49*y; }
function cup(t) {
  const x=t.x*span(t.y), y=deck(t.y)-9, w=span(t.y)*t.r, h=t.r*369;
  const premium=t.score===100;
  oval(x,y+17,w+4,h+6,'#020307b3');
  oval(x,y+9,w+1,h+3,fade(x-w,0,x+w,0,'#5b4834','#d2bf96','#977e5d','#5b4739','#c9bca3'));
  oval(x,y+4,w+1,h+3,'#291608');
  oval(x,y,w+3,h+3,vert(y-h,y+h,'#fefafa','#ab8969','#fff2c3','#b09777'));
  oval(x,y,w-1,h-1,premium?'#ffb42e':'#f9edcb');
  oval(x,y,w-6,h-6,vert(y-h,y+h,'#312116','#afa483','#2d201a'));
  oval(x,y+4,w-8,h-11,premium?'#7d130d':'#06090b','#20160f',3);
  oval(x,y+6,w-11,h-14,premium?'#9e190d':'#101013',premium?'#ee7333':'#564333',1.5);
  label(t.score,x,y+5,premium?37:39,premium?'#ffdf76':'#ffefd3','Barlow','#210f08',2);
}
function board() {
  path([[-209,148],[209,148],[238,597],[-238,597]],vert(148,597,'#1a1716','#412620','#2a2220','#18191b'),'#080704',9);
  c.save(); c.clip();
  for(let y=152;y<600;y+=6) for(let x=-240+(y%12);x<240;x+=7)
    oval(x,y,1.35,1.2,'#00000065');
  c.restore();
  mirror(rail);
  const u=targets.at(-1), arc=[];
  const end=Math.asin((u.cut-u.y)/u.r);
  for(let i=0;i<=128;i++) {
    const a=-end+(Math.PI+end*2)*i/128;
    const y=u.y-u.r*Math.sin(a);
    arc.push([span(y)*u.r*Math.cos(a), deck(y)-7]);
  }
  c.lineCap='round';
  for(const [dy,width,ink] of [[16,20,'#080403'],[9,17,'#8a7863'],[3,15,'#d4b793'],[0,12,'#ffecd3'],[0,6,'#fff9e7']])
    path(arc.map(([x,y])=>[x,y+dy]),null,ink,width);
  mirror(()=>{
    for(const y of [332,484]) {
      const x = y===332?124:206;
      star(x,y,11,'#ce8f43');
      star(x,y,6,'#ffce78');
      for (let j=0;j<3;j++)
        path([[x-26+j*4,y+18+j*5],[x+26-j*4,y+18+j*5]],null,'#c43c21',2.5);
    }
    path([[74,469],[120,469],[112,474],[74,474]],'#ba301c');
    path([[74,478],[104,478],[96,483],[74,483]],'#eee0c3');
    path([[74,487],[91,487],[83,492],[74,492]],'#ba301c');
  });
  targets.slice(0,5).forEach(cup);
  oval(0,480,47,28,'#15110f','#a98966',3);
  label('20',0,479,42);
  box(-190,547,380,44,21,'#0a0908','#997651',3);
  box(-179,551,358,34,16,'#000');
  label('10',0,567,38);
}
function maple() {
  // Board grain is seeded so resizing and changing turns leave it in place.
  let seed=39;
  function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }
  path([[-251,611],[251,611],[337,1010],[-337,1010]],'#bc7840');
  c.save(); c.clip();
  for(let i=-6;i<6;i++) {
    const a = i*42, b = i*56;
    path([[a,610],[a+42,610],[b+56,1010],[b,1010]],['#bb7138','#d29252','#bd7435','#cc8743','#cd8240','#d59756'][Math.floor(rand()*6)],'#995d2b',1);
    for(let k=0;k<110;k++) {
      const p=rand(), s=rand()*1.5, dy=rand()*390, l=rand()*210+25;
      path(Array.from({length:18},(_,j)=>{
        const y=dy+j*l/18;
        return [(i+p)*(42+14*y/400)+s*Math.sin(y/52+s*8),610+y];
      }),null,rand()<.47?'#4c210d2b':'#fff1af33',rand()*1.1+.25);
    }
  }
  box(-340,610,680,410,0,fade(-318,0,318,0,'#481d08aa','#fdbb6833','#fff2ad48','#ffbb4533','#441907aa'));
  box(-340,610,680,410,0,vert(611,1010,'#210e07a6','#ffd88459','#ffffff00','#ffc66226','#44170544'));
  mirror(()=>{
    path([[189,610],[253,1010]],null,'#6a321a',3);
    path([[195,610],[261,1010]],null,'#fbd999',2);
    for (const [x,y] of [[62,718],[120,739],[177,760]]) {
      path([[x,y-12],[x+8,y+6],[x,y+1],[x-8,y+6]],'#653418');
    }
    for(let k=1;k<=5;k++) oval(k*41,862,3.5,2.5,'#773919');
  });
  c.restore();
  box(-252,590,504,27,8,chrome(590,27),'#110c08',2);
  box(-249,596,498,14,3,'#1c1615');
  mirror(()=>{
    for(let i=0;i<11;i++) {
      const x=112+11*i;
      path([[x,597],[x+6,597],[x+12,609],[x+6,609]],'#efab3b');
    }
    screw(240,603,4);
  });
  label('M I L L S T A D T   •   I L',0,603,15,'#edd9af');
  mirror(()=>{
    path([[242,586],[312,566],[416,1005],[318,1005]],'#22130e','#090909',6);
    path([[277,578],[306,571],[408,1005],[349,1005]],vert(579,1000,'#aa170f','#f64b33','#a4120e','#c12414'),'#5c120b',4);
    path([[271,588],[345,1009]],null,'#ffd7a1',5);
    path([[279,587],[355,1009]],null,'#ec9627',3);
    path([[245,601],[330,1012]],null,'#93897b',7);
    path([[243,602],[328,1012]],null,'#fff1d6',2);
    for(let i=0;i<4;i++) screw(296+i*27,600+i*119,5+i*.5);
    for(let i=0;i<3;i++){
      const x=325+i*5, y=775+i*22;
      path([[x-13,y],[x+1,y-9],[x+20,y],[x+22,y+12],[x+3,y+3],[x-11,y+12]],'#ffe8a8');
    }
  });
}

// Shade each texel on an actual rotating sphere. Cache its tangent frame,
// reflections and rim lighting. No GPU or external runtime is needed.
const maps=[], spheres=new Map();
function globe(side) {
  if (spheres.has(side)) return spheres.get(side);
  const el=document.createElement('canvas');
  el.width=el.height=side;
  const ctx=el.getContext('2d'), pixels=ctx.createImageData(side,side), grid=[];
  for(let j=0;j<side;j++)for(let i=0;i<side;i++) {
    const x=(2*i+1)/side-1, y=(2*j+1)/side-1, z2=1-x*x-y*y;
    if(z2<0)continue;
    const z=Math.sqrt(z2);
    const shine=Math.pow(Math.max(0,-x*.42-y*.54+z*.726),60)*120+
      Math.pow(Math.max(0,x*.65-y*.70+z*.29),85)*88+25*(1-z)**3;
    const light=.51+.55*Math.max(0,z*.8-y*.58-x*.15)+.12*(1-z);
    grid.push([4*(j*side+i),x,y,z,light,shine]);
  }
  const g={el,ctx,pixels,grid};
  spheres.set(side,g);
  return g;
}
export function sphere(skin,spin=0,tilt=0,side=168) {
  if(!maps[skin]) maps[skin]=ballTexture(skin).getContext('2d').getImageData(0,0,1024,512).data;
  const src=maps[skin], {el,ctx,pixels,grid}=globe(side), data=pixels.data;
  const a=Math.cos(spin), b=Math.sin(spin), d=Math.cos(tilt), e=Math.sin(tilt);
  for(const [pos,x,y,z,light,shine] of grid) {
    const sx=x*d-z*e, sz=z*d+x*e;
    const u=(512+Math.atan2(sx,sz*a-y*b)*1024/tau)&1023;
    const v=clamp(Math.floor(256+Math.asin(clamp(y*a+sz*b,-1,1))*1024/tau),0,511);
    const idx=4*(v*1024+u);
    for(let k=0;k<3;k++) data[pos+k]=src[idx+k]*light+shine;
    data[pos+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  return el;
}
function lane(t) {
  const k = t/1.96;
  return {w: 624-137*k, y: 908-220*k-83*(k**8), radius: 48-26*k};
}
function guide(aim,power,aiming) {
  c.save();
  c.translate(0,854);
  c.rotate(Math.atan2(aim*.224,220));
  if(aiming) {
    const h=64+power*.14;
    box(-10,-h,20,h,8,'#291c11b5');
    box(-6,-h,12,h,6,vert(-h,0,'#ffed86','#fff6dd'));
    path([[-21,-h+2],[0,-h-23],[21,-h+2]],cream,'#482512',3);
  } else {
    for(let i=0;i<3;i++) {
      const y=-95+i*22;
      path([[-23,y],[0,y-13],[23,y],[23,y+10],[0,y-2],[-23,y+10]],'#fff1bb','#70401d',1.6);
    }
  }
  c.restore();
  if(aiming) {
    // Keep the power gauge out from underneath the player's finger.
    box(175,684,27,195,10,'#341908','#fff0ac',2);
    const fill=179*power/1000;
    if(fill>1)box(181,871-fill,15,fill,5,vert(692,871,'#ff5539','#ffba24','#fff3c1'));
    for(const p of [.37,.60,.88]) {
      const py=871-179*p;
      path([[196,py],[206,py]],null,cream,2);
    }
    box(141,884,94,37,9,'#261910');
    label(Math.round(power/10)+'%',188,902,26,'#ffe3a0');
  }
}
export function renderer(canvas) {
  const base=document.createElement('canvas');
  function resize() {
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=base.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=base.height=Math.round(canvas.clientHeight*dpr);
    c=base.getContext('2d');
    c.setTransform(base.width/860,0,0,base.height/1000,base.width/2,0);
    board(); maple(); marquee();
  }
  resize();
  function paint(ui) {
    c=canvas.getContext('2d');
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    c.drawImage(base,0,0);
    c.setTransform(canvas.width/860,0,0,canvas.height/1000,canvas.width/2,0);
    scoreboard(ui);
    const {flight,elapsed,aim,power,aiming}=ui;
    let x=0,y=858,r=48,spin=0,tilt=0,shadow=908,alpha=1;
    if(flight) {
      const f=flight.frames[Math.min(Math.floor(elapsed/dt),flight.frames.length-1)];
      spin=f.spin; tilt=f.x*7;
      if(f.lane) {
        const pos=lane(f.y);
        x=f.x*pos.w; r=pos.radius; shadow=pos.y; y=shadow-r*.95;
      } else {
        x=f.x*span(f.y); r=R*span(f.y);
        shadow=deck(f.y); y=shadow-135*f.h;
      }
      alpha=clamp(1-(elapsed-flight.drain)/.155,0,1);
      r*=alpha;
    } else if(ui.mine) guide(aim,power,aiming);
    if(alpha>0 && (flight||ui.mine)) {
      c.save(); c.globalAlpha=alpha;
      const shade=c.createRadialGradient(x,shadow,0,x,shadow,r*1.5);
      shade.addColorStop(0,'#150b0699'); shade.addColorStop(1,'#150b0600');
      c.translate(x,shadow); c.scale(1,.27); c.translate(-x,-shadow);
      oval(x,shadow,r*1.55,r*1.55,shade);
      c.restore();
      c.drawImage(sphere(flight?.shot.skin??ui.skin,spin,tilt,flight?96:192),x-r,y-r,2*r,2*r);
    }
    if(flight&&elapsed>=flight.drain) {
      const p=elapsed-flight.drain;
      const lift=Math.min(1,p*6);
      c.save();
      c.translate(0,748-lift*38); c.scale(.85+lift*.15,.85+lift*.15);
      const color=flight.score===100?'#ffce34':cream;
      const left=flight.score===100?'BULLSEYE':flight.hits.some(h=>h.kind==='bank')?'BANK SHOT':'';
      if (left) label(left,0,-44,29,amber,'Barlow','#261610',6);
      label(flight.score?'+'+flight.score:'MISS',0,0,66,color,'Racing','#351a10',8);
      if (flight.score>=50 && !ui.reduce) for (let i=0;i<26;i++) {
        const a=i*tau/26, v=75+(i%6)*16;
        star(Math.sin(a)*v*lift,-Math.cos(a)*v*lift+p*p*290,6*(1-p),i%2?'#fdf0bc':'#c01c12');
      }
      c.restore();
    }
  }
  return {resize,paint};
}
