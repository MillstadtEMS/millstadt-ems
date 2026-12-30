// The cabinet is painted in playfield millimetres scaled to 540 × 960.
// Fixed enamel, print, chrome and wood are baked at display density. All
// hit geometry, including the wireform paths, comes from the simulation.
const TAU=Math.PI*2, ink='#080c11', silver='#d7e3eb', gold='#ffd059', cream='#fff8dd';
const themes=[
  ['#e6f719','#00e8ce','#19373b','CODE 3','HOSPITAL','EMS BAY','ROSC','HEART'],
  ['#ff5625','#ffd439','#52181b','WORKING FIRE','SUPPLY','FIREHOUSE','SHUTTLE','ALARM'],
  ['#21c8ff','#ff3d55','#14274b','NIGHT PATROL','ROUTE 163','POLICE','PURSUIT','RADAR'],
  ['#8deab0','#ffc644','#164443','ALL CALL','ROCKET PARK','MILLSTADT','ALL CALL','STORM'],
];
const unitNames=['3935','pumper','police-suv','3926','3919','police-cruiser','3935-front'];
const seals=['ems','fire','police'];
let revision=0, cache;
function picture(file) {
  if(typeof Image==='undefined')return null;
  const img=new Image();
  img.onload=()=>{revision++};
  img.src='./art/'+file;
  return img;
}
const star=picture('star.webp');
const badges=seals.map(name=>picture(name+'.png')), trucks=unitNames.map(name=>picture(name+'.webp'));
if(typeof document!=='undefined')document.fonts?.addEventListener?.('loadingdone',()=>{revision++});
function blit(c,image,x,y,w,h) {
  if(!image?.naturalWidth)return;
  h=h??(w*image.naturalHeight/image.naturalWidth);
  c.drawImage(image,x-w/2,y-h/2,w,h);
}
function gradient(g,colors) {
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
const lin=(c,x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),colors);
const radial=(c,x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
const metal=(c,x,y,u,v)=>lin(c,x,y,u,v,'#111923','#a2b6be','#fbffff','#7d919f','#273644','#657581','#eff7f9','#455666');
function rect(c,x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h)}
function disk(c,x,y,r,color) {c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function dot(c,x,y,r,color,on) {
  disk(c,x,y,r+1.5,ink);
  disk(c,x,y,r,color);
  if(!on)disk(c,x,y,r,'#06091199');
  else disk(c,x,y,r*.63,'#fffbd6');
  disk(c,x-r*.19,y-r*.35,r*.23,'#ffffffa0');
}
function line(c,x,y,u,v,width,color) {
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function path(c,d,color,edge,w=1) {
  const p=typeof d==='string'?new Path2D(d):d;
  if(color){c.fillStyle=color;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
}
function text(c,s,x,y,size,color,max=500,font='Barlow',stroke=0) {
  c.textAlign='center';c.textBaseline='middle';c.font=(font==='Racing'?'400 ':'800 ')+size+'px '+font+', sans-serif';
  if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(s,x,y,max)}
  c.fillStyle=color;c.fillText(s,x,y,max);
}
function bolt(c,x,y,r=5) {
  disk(c,x,y+1,r+1,ink);disk(c,x,y,r,metal(c,x-r,y-r,x+r,y+r));
  line(c,x-.4*r,y+.45*r,x+.4*r,y-.45*r,1.4,ink);
}
function mount(c,x,y,w,h) {
  rect(c,x-3,y-2,w+6,h+7,ink);rect(c,x-2,y-2,w+4,h+4,metal(c,x,y-1,x,y+h+1));rect(c,x,y,w,h,'#090e13');
}
function starburst(c,x,y,n,r,r2,color,stroke) {
  const p=new Path2D();
  for(let i=0;i<=n*2;i++){
    const a=i*TAU/(n*2),v=(i%2?r2:r);
    p.lineTo(x+Math.sin(a)*v,y-Math.cos(a)*v);
  }
  path(c,p,color,stroke,2);
}
function townTower(c,x,y,scale) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  for (let i=-1;i<=1;i++){
    line(c,18*i,6,24*i,61,3,'#2b343d');line(c,18*i,6,24*i,61,1.3,'#ecefe7');
    if(i!==1){line(c,18*i,12,24*(i+1),59,1,silver);line(c,18*(i+1),12,24*i,59,1,silver)}
  }
  path(c,'M-23-26L0-47L23-26V5Q20 13 0 24Q-20 13-23 5Z',metal(c,-38,0,21,0),ink,1.8);
  path(c,'M-28-25Q0-33 28-25L0-47Z','#8e2a1d',ink);
  path(c,'M-25 4Q0-2 25 4',null,ink,2);
  text(c,'VILLAGE OF',0,-19,6,ink,31);
  text(c,'Millstadt',0,-10,11,'#801d19',39,'Racing');
  dot(c,0,-48,1.9,'#ff2020',true);c.restore();
}
function street(c,x,y,u,v,w,paint) {
  for(const [a,b] of [[w+10,ink],[w+6,paint],[w,'#2b343b'],[w-6,'#172024']])line(c,x,y,u,v,a,b);
  c.setLineDash([11,12]);line(c,x,y,u,v,2.5,gold);c.setLineDash([]);
}
function routeSign(c,x,y,number) {
  c.save();c.translate(x,y);
  path(c,'M-17 -18H17V9L0 19L-17 9Z',silver,ink,2);
  rect(c,-15,-16,30,10,ink);
  text(c,'ILLINOIS',0,-11,9,cream,25);
  text(c,number,0,3,17,ink,27);
  c.restore();
}
function townBlock(c,x,y,width,roof) {
  c.save();c.translate(x,y);
  path(c,'M0 4L'+width+' 4V30H0Z','#07121a');rect(c,0,0,width,25,roof);
  rect(c,1,5,width-2,19,'#11191c');rect(c,0,0,width,4,'#ffe3a6');
  for(let u=4;u<=width-8;u+=8){rect(c,u,9,5,12,gold);rect(c,u,12,5,1,ink)}
  for(let u=0;u<width;u+=4)rect(c,u,4,3,6,u%8?roof:silver);
  c.restore();
}
function square(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.rotate(-.53);rect(c,-w/2,-h/2,w,h,color);c.restore();
}
function playPrint(c,t,l) {
  const [accent,alt,tone]=themes[t];
  rect(c,0,0,540,960,radial(c,250,414,486,tone,ink));
  // Screen-printed rays and halftone, deliberately broken at the chrome perimeter.
  for(let i=0;i<48;i++){
    c.save();c.translate(250,590);c.rotate(i*TAU/48);
    path(c,'M0 0L-14 -520L30 -570Z',accent+'10');c.restore();
  }
  if(t===0) {
    for(let y=110;y<841;y+=14)line(c,15,y,500,y,1,'#6bebc622');
    for(let x=20;x<490;x+=14)line(c,x,125,x,833,1,'#6bebc622');
    c.save();c.globalAlpha=.32;blit(c,star,204,339,297);c.restore();
    path(c,'M20 401H141L153 377L166 410L195 309L214 467L232 386L246 401H464',null,'#82ffde87',4);
    // Landing pad and yellow-black clearance marks.
    disk(c,386,319,60,'#0e1923');disk(c,386,319,54,cream);disk(c,386,319,49,'#26363e');
    text(c,'H',386,335,46,cream);
    for(let i=0;i<14;i++){
      const a=TAU*i/14;dot(c,386+57*Math.cos(a),319+57*Math.sin(a),2.6,accent,i%2);
    }
    path(c,'M151 510C175 506 196 433 136 423Q81 415 84 463',null,ink,7);
    path(c,'M151 510C175 506 196 433 136 423Q81 415 84 463',null,'#e2ce41',3);
    path(c,'M153 491C186 543 274 558 268 488Q261 452 214 451',null,ink,8);
    path(c,'M153 491C186 543 274 558 268 488Q261 452 214 451',null,'#9a3f29',3);
    for(let i=0;i<2;i++){
      c.save();c.translate(188+i*35,466+i*6);c.rotate(i?.19:-.21);
      mount(c,-13,-17,26,38);rect(c,-10,-12,20,21,'#4c5357');rect(c,-8,-9,16,15,'#a6aa9e');
      path(c,'M4-10L-5 0H-1L-3 6L6-4H2Z',ink);rect(c,-8,13,16,4,i?'#ec4423':accent);c.restore();
    }
    text(c,'DEFIB',184,430,15,accent,50,'Barlow',4);
    for(let i=0;i<14;i++)path(c,'M'+(146+14*i)+' 187l9-14h8l-9 14Z',accent+'a0');
  } else if(t===1) {
    for(let y=142;y<580;y+=19)for(let x=(y%2?-25:1);x<493;x+=54)
      rect(c,x,y,51,17,y%3?'#de56221e':'#f786291e');
    for(let j=0;j<4;j++){
      const x=88+j*99,y=175+[103,34,71,43][j];
      rect(c,x,y,99,543-y,'#220f14');rect(c,x-3,y-8,105,8,'#872514');rect(c,x-4,y-11,107,3,'#dd7b41');
      for(let b=0;b<3;b++)for(let v=y+11;v<507;v+=49){
        const u=x+9+29*b;
        rect(c,u,v,21,34,lin(c,u,v,u,v+34,'#1b171b','#8a2b16','#e25416'));
        rect(c,u+9,v,3,34,ink);rect(c,u,v+12,21,3,ink);
      }
    }
    for(let i=0;i<18;i++) {
      c.save();c.translate(23+i*26,550);c.scale(1,.5+Math.sin(i*34)**2);
      path(c,'M-20 0 Q-71-43 -9-110 Q-29-74 3-55 Q38-95 39-144 Q71-66 10 0Z','#f4521ca0');
      path(c,'M-13 0Q-17-40 4-51Q-7-12 34-69L12 0Z','#fcc12c9f');c.restore();
    }
    c.save();c.translate(123,463);c.rotate(-.95);
    rect(c,0,-20,280,41,'#1c070895');
    for(let i=0;i<2;i++)line(c,0,-18+36*i,280,-18+36*i,6,'#d08451');
    for(let i=0;i<14;i++)line(c,20*i+10,-18,20*i+10,18,5,'#b86837');
    c.restore();
    for(const x of [119,215,313,408]) {
      const y=x===119?287:321;
      for(let i=0;i<4;i++)rect(c,x-28,y+i*6,89,1,'#cf56213d');
    }
    text(c,'HOSE',320,456,17,gold,50,'Barlow',4);
  } else if(t===2) {
    c.save();c.lineCap='butt';
    street(c,-20,172,515,477,67,alt);street(c,421,99,108,630,94,accent);
    c.restore();
    for(let i=0;i<8;i++)rect(c,215+i*9,370,5,19,'#e2efe5ab');
    for(let j=0;j<6;j++) {
      const x=170+j*30,y=463-j*51;
      for(const i of [-1,1])square(c,x+36*i,y+20*i,4,8,'#fff1ab');
    }
    routeSign(c,369,460,'163');routeSign(c,175,238,'158');
    for(let i=0;i<4;i++){
      c.beginPath();c.arc(309,338,33+i*26,3.9,5.64);c.strokeStyle='#bcebff57';c.lineWidth=2;c.stroke();
    }
    c.save();c.translate(163,314);c.rotate(.54);text(c,'SLOW',0,0,22,'#f5ead18c',52);c.restore();
    for(let i=0;i<40;i++) {
      const x=63+(i*147)%379,y=140+(i*21)%365;
      line(c,x,y,x-4,y+17,.8,'#cafaff48');
    }
    for(let i=0;i<20;i++)for(let j=0;j<3;j++)if((i+j)%2)rect(c,130+i*12,555+j*12,12,12,'#fff3');
  } else {
    for(let i=0;i<130;i++){
      const x=16+i*101%428,y=138+i*147%443;
      rect(c,x,y,20,17,'#61786045');rect(c,x+4,y+3,14,7,'#141b1f');
    }
    c.save();c.lineCap='butt';street(c,6,342,485,342,53,cream);street(c,253,125,253,620,61,cream);
    street(c,63,549,412,155,40,cream);c.restore();
    text(c,'W. WASH.',185,343,12,cream,54,'Barlow',3);text(c,'E. WASH.',316,343,12,cream,55,'Barlow',3);
    c.save();c.translate(251,197);c.rotate(-Math.PI/2);text(c,'N. JEFFERSON',0,0,13,cream,73,'Barlow',3);c.restore();
    disk(c,126,215,44,'#275c3e');disk(c,126,215,32,'#ae7043');
    path(c,'M108 215L126 196L145 215L126 234Z','#286647',cream);
    for(let i=0;i<4;i++){
      townBlock(c,297+28*i,368,26,['#b04d3a','#447874','#d96732','#657f87'][i]);
      townBlock(c,67+31*i,263,29,['#69826a','#b64a25','#856d48','#d6743a'][i]);
    }
    routeSign(c,190,390,'158');routeSign(c,321,427,'163');
    text(c,'ROCKET',128,241,12,cream,48,'Barlow',3);
    townTower(c,361,242,.44);
    for(let i=0;i<2;i++)for(let j=0;j<6;j++){
      const x=133+11*j+166*i,y=470+5*Math.sin(j*156+i);
      rect(c,x-2,y,4,12,ink);
      for(let k=0;k<3;k++)path(c,'M'+(x-11+k*2)+' '+(y-7*k)+'h'+(22-k*4)+'l'+(-11+k*2)+' -16Z',k===2?'#9dbb68':k===1?'#61853f':'#324c2f',ink,.7);
    }
  }
  for(let y=135;y<793;y+=6) for(let x=20;x<480;x+=6)if(x<95||x>405||y<202||y>517)
     disk(c,x+(y%4?2:0),y,.86,'#fff1');
  // Printed varnish grain. Seeded so the finish remains fixed across reloads.
  let seed=581971;
  for(let i=0;i<6200;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    rect(c,18+seed%461,125+(seed>>>12)%670,1+(seed>>>30),.9,seed&256?'#fff1':'#0002');
  }
  // Two long strips of lacquer under the apron and the inlanes.
  for(const side of [0,1]) {
    c.save();if(side){c.translate(500,0);c.scale(-1,1)}
    path(c,'M18 795V535L51 585V748L174 817L149 944Z','#0c141f',accent,2);
    path(c,'M24 574L51 609V735L24 769Z','#233346',silver);
    for(let i=0;i<3;i++)path(c,'M26 '+(691+i*16)+'l12 9 12-9v8l-12 9-12-9Z',alt);
    const tip=l.walls.find(a=>a.kind==='sling');
    const heel=l.walls.find(a=>a.kind==='guide'&&a.x===tip.x&&a.y===tip.y);
    const insert=new Path2D();
    insert.moveTo(tip.x,tip.y);insert.lineTo(tip.x2,tip.y2);insert.lineTo(heel.x2,heel.y2);insert.closePath();
    path(c,insert,lin(c,82,612,148,735,alt,accent),ink,4);
    path(c,'M109 642L150 695L109 670Z',ink);
    for(let i=0;i<3;i++)dot(c,116+9*i,662+i*9,2.8,accent,i%2);
    c.save();c.translate(78,705);c.rotate(-Math.PI/2);if(side)c.scale(1,-1);
    text(c,'INLANE',0,1,13,silver,51);c.restore();
    path(c,'M0 803L147 955H0Z',tone);
    for(let i=0;i<4;i++)path(c,'M4 '+(842+i*29)+'l89 92h-17L4 '+(859+i*29)+'Z',accent);
    c.restore();
  }
  rect(c,482,249,40,699,lin(c,480,0,523,0,'#0d1114','#414349','#13161a','#18212a','#060b11'));
  for(let i=0;i<23;i++)line(c,485,322+21*i,490+i%4*2,322+21*i,1.5,silver);
  c.save();c.translate(503,489);c.rotate(-Math.PI/2);text(c,'DISTRICT  39',0,0,21,accent,135,'Racing',2);c.restore();
  for(let i=0;i<4;i++)path(c,'M492 '+(620+i*21)+'l11-9 10 9v7l-10-8-11 8Z',accent);
  c.save();c.beginPath();c.rect(15,110,512,799);c.clip();
  path(c,'M12 186L139 111L0 554V181ZM270 110H317L49 903H20Z','#ffffff07');
  c.restore();
}

// Head of the table, with a row of miniature bays on a physical shelf.
function shelf(c,t){
  const [accent,alt]=themes[t];
  const skyline=lin(c,0,0,0,107,ink,t===1?'#c93b14':t===3?'#67817b':'#435066','#161b22');
  rect(c,0,0,540,126,skyline);
  for(let i=0;i<35;i++){
    const y=9+(i*37%13)*3;
    rect(c,16*i,y,18,106-y,ink);
    for(let j=0;j<4;j++)if((i+j)%3)rect(c,16*i+3+(j%2)*7,y+5+8*Math.floor(j/2),4,5,gold+'98');
  }
  rect(c,0,95,540,23,lin(c,0,95,0,118,'#7a878f','#343c41','#15191b'));
  for(let i=0;i<40;i++)path(c,'M'+i*14+' 116l7-7h8l-7 7Z',accent);
  if(t!==3) {
    const color=['#b5b4a6','#aa372a','#728499'][t];
    rect(c,14,25,133,72,color);
    for(let i=0;i<12;i++)line(c,14,29+i*6,147,29+i*6,.8,'#0005');
    rect(c,9,15,142,25,ink);rect(c,9,15,142,3,accent);
    text(c,themes[t][5],81,28,16,cream,112);
    for(const x of [21,84])mount(c,x,46,56,51);
    if(t===0){
      mount(c,170,17,199,76);
      for(let j=0;j<15;j++)line(c,178+12*j,24,178+12*j,90,1,'#23695266');
      for(let j=0;j<5;j++)line(c,174,30+j*13,358,30+j*13,1,'#23695266');
      text(c,'II',186,32,14,alt);
      text(c,'BPM',342,78,11,alt);
      rect(c,401,34,113,61,'#677b86');rect(c,397,29,121,19,'#fff6ce');
      text(c,'EMERGENCY',458,39,15,'#bb1214',115);
      for(let i=0;i<4;i++)rect(c,404+i*28,53,24,41,lin(c,402,56,420,88,'#caeaff','#3f6172',ink));
    }
    if(t===1){
      for(let i=0;i<3;i++){
        const x=344+i*57,y=16+i*7;
        rect(c,x,y,55,78,'#6f3527');rect(c,x-2,y+1,59,5,'#d09870');
        for(let j=0;j<6;j++)rect(c,x+6+j%3*15,y+12+Math.floor(j/3)*27,12,21,'#25171a');
      }
    }
    if(t===2){
      mount(c,192,13,139,77);text(c,'BALL SPEED',261,27,14,gold);
      text(c,'MPH',306,70,14,gold);
      for(let i=0;i<3;i++){rect(c,349+i*37,11,29,78,'#132129');rect(c,354+i*37,16,19,66,'#091018')}
    }
  }else {
    for(let i=0;i<3;i++){
      const x=11+126*i;
      rect(c,x,30,121,68,['#7e7b69','#922a23','#495d76'][i]);
      rect(c,x-2,20,125,22,ink);rect(c,x-2,19,125,3,themes[i][0]);
      text(c,['AMBULANCE','FIREHOUSE','POLICE'][i],x+61,32,15,cream,103);
      mount(c,x+9,47,103,51);
    }
    townTower(c,462,49,.95);
  }
  for(let i=0;i<40;i++){
    rect(c,15+i*13,103,7,1,'#fff6');rect(c,13+i*13,104,8,1,'#0007');
  }
  line(c,2,119,537,119,6,ink);
  line(c,2,118,537,118,2,cream);
}
function steel(c,p,w,light) {
  c.save();c.translate(2,6);path(c,p,null,'#000a',w+6);c.restore();
  path(c,p,null,'#050b11',w+3);path(c,p,null,'#516171',w);
  path(c,p,null,'#b3c6ce',w*.72);path(c,p,null,'#344452',w*.45);
  c.save();c.translate(-w*.18,-w*.18);path(c,p,null,light||'#fcffff',1.75);c.restore();
}
function hardware(c,l,t) {
  const [accent,alt,tone,title]=themes[t];
  path(c,'M10 125H146A133 133 0 0 0 10 255Z M394 125H526V255A132 132 0 0 0 394 125Z',ink);
  const rails=new Path2D(),guides=new Path2D();
  for(const a of l.walls){
    if(!['rail','guide'].includes(a.kind))continue;
    const p=a.kind==='rail'?rails:guides;
    p.moveTo(a.x,a.y);p.lineTo(a.x2,a.y2);
  }
  steel(c,rails,8);steel(c,guides,10,accent);
  for(const a of l.walls){
    if(a.kind==='post'){disk(c,a.x,a.y,8,ink);disk(c,a.x,a.y,7,accent);bolt(c,a.x,a.y,5)}
    if(a.kind==='guide'&&a.y<600)for(const key of ['','2'])bolt(c,a['x'+key],a['y'+key],4);
  }
  // Printed marquee, department wordmarks and the original fleet illustrations.
  c.save();c.translate(250,601);c.rotate(-.067);
  path(c,'M-141-37L-64-59L0-51L72-61L137-27L96 49L0 99L-105 42Z',lin(c,0,-51,0,93,tone,ink,tone),ink,7);
  path(c,'M-125-27L0-65L120-23L94 48L0 90L-94 45Z',null,accent,2.5);
  for(let i=0;i<3;i++){
    const y=14*i;
    path(c,'M-149 '+(y-16)+'l53 10 14 18-58-14Z M149 '+(y-16)+'l-53 10-14 18 58-14Z',i===1?alt:accent,ink,2);
  }
  if(t!==3) {
    const x=t===1?37:t===2?51:40;
    blit(c,trucks[t],-x,t===2?-31:-41,t===2?187:203);
    path(c,'M20 -70L128 -70L126 3L20 6Z',ink+'b5');
    blit(c,badges[t],75,-33,104);
  } else {
    blit(c,trucks[1],-65,-34,142);blit(c,trucks[2],65,-30,139);blit(c,trucks[0],0,-27,138);
  }
  path(c,'M-117 3L119 3L102 54H-103Z',lin(c,0,5,0,52,'#343537','#181e24',ink),accent,3);
  text(c,title,0,34,t===0?55:49,'#000',205,'Racing',4);
  text(c,title,0,28,t===0?55:49,lin(c,0,9,0,52,'#fff',cream,accent),205,'Racing');
  c.restore();
  for(const side of [0,1]){
    const x=side?407:94;
    path(c,'M'+(x-18)+' 753h36l-18 11Z',alt,ink,1);
  }
  path(c,'M173 688L328 688L309 720H191Z',ink,accent,1.5);
  text(c,themes[t][6]+'  MULTIBALL',250,704,15,cream,129);
  // Shooter lane entrance extension, bottom apron, service panel and coin bolts.
  rect(c,0,912,540,48,lin(c,0,912,0,960,'#8898a3','#191f26',ink,'#28343d'));
  path(c,'M0 946L104 881H399L479 925V960H0Z',lin(c,0,881,0,959,'#55616d','#101820',ink),silver,1.6);
  path(c,'M54 947L110 891H388L444 947Z',ink,accent,2.5);
  text(c,'DISTRICT 39',250,916,30,cream,155,'Racing');
  text(c,'M I L L S T A D T   •   I L L I N O I S',250,937,11,accent,200);
  for(let i=0;i<2;i++){
    const x=i?370:130;
    if(t!==3)blit(c,badges[t],x,918,50);else blit(c,badges[i?2:1],x,918,50);
    bolt(c,i?445:54,920,6);
  }
  for(const x of [0,526]){
    rect(c,x,0,14,960,metal(c,x,0,x+13,0));
    for(let i=0;i<6;i++)bolt(c,x+7,17+i*184);
  }
}
function ramp(c,r,t) {
  const ps=r.points;
  const accent=r.secret?'#8dff7c':themes[t][0], rails=[new Path2D(),new Path2D()],bed=new Path2D(),ties=new Path2D();
  let spacing=-1;
  for(let i=0;i<ps.length;i++){
    const p=ps[i],a=ps[Math.max(0,i-1)],b=ps[Math.min(ps.length-1,i+1)];
    const d=Math.hypot(b.x-a.x,b.y-a.y),x=(a.y-b.y)/d,y=(b.x-a.x)/d;
    bed.lineTo(p.x,p.y);
    for(let j=0;j<2;j++){const r=j?15:-15;rails[j].lineTo(p.x+x*r,p.y+y*r)}
    if(p.s>spacing) {
      ties.moveTo(p.x-x*17,p.y-y*17);ties.lineTo(p.x+x*17,p.y+y*17);spacing=p.s+38;
    }
  }
  c.save();c.lineCap='butt';
  c.save();c.translate(4,11);path(c,bed,null,'#0005',34);c.restore();
  path(c,bed,null,accent+'27',30);path(c,ties,null,'#080e17',6);path(c,ties,null,'#b5c0c3',2);
  for(const p of rails)steel(c,p,5);
  for(let i=4;i<ps.length-2;i+=13){
    const p=ps[i],q=ps[i+1];
    const d=Math.hypot(q.x-p.x,q.y-p.y),u=(p.y-q.y)/d,v=(q.x-p.x)/d;
    for(const dir of [-1,1])bolt(c,p.x+15*dir*u,p.y+15*dir*v,3.5);
  }
  c.restore();
  const p=ps[0];mount(c,p.x-33,p.y+11,66,16);
  text(c,r.secret?'SECRET':(t===3&&r.index?'DOWNTOWN':themes[t][4]),p.x,p.y+19,13,accent,62);
  for(const x of [-17,17])bolt(c,p.x+x,p.y,4);
}
function backing(c,m,s){
  const t=s.table;
  const density=Math.min(2,Math.max(1,c.canvas.width/540));
  const same=cache&&cache.t===t&&cache.density===density&&cache.revision===revision;
  if(same&&cache.secret===!!m.secret)return cache;
  function layer(paint) {
    const canvas=document.createElement('canvas');canvas.width=540*density;canvas.height=960*density;
    const g=canvas.getContext('2d');g.scale(density,density);g.lineJoin=g.lineCap='round';paint(g);return canvas;
  }
  const base=same?cache.base:layer(g=>{playPrint(g,t,m.layout);shelf(g,t);hardware(g,m.layout,t)});
  const wires=same&&cache.plain&&!m.secret?cache.plain:layer(g=>{for(const r of m.layout.ramps)if(!r.secret||m.secret)ramp(g,r,t)});
  cache={base,wires,t,density,revision,plain:m.secret?(same?cache.plain:null):wires,secret:!!m.secret};return cache;
}

// Moving scenery is synchronized to the simulation clock, never wall time.
function beacons(c,x,y,t,w=14) {
  for(const k of [-1,1]){
    const on=Math.floor(t*7)%2===(k===1?1:0),color=k<0?'#ff2523':'#249fff',u=x+k*w/2;
    if(on)disk(c,u,y,22,radial(c,u,y,22,color+'ee',color+'00'));
    rect(c,u-w*.35,y-1,w*.7,3,on?'#fff':color);
  }
}
function helicopter(c,x,y,t) {
  c.save();c.translate(x,y);
  line(c,-33,2,2,1,3,silver);line(c,-34,2,-36,-7,3,'#ee5330');
  path(c,'M-14 0Q-12-10 6-9Q19-8 22 2Q19 8 1 7Q-8 8-14 0Z',silver,ink);
  path(c,'M6-7Q15-7 19 0H7Z',ink);line(c,-7,4,17,4,2,'#f22');
  for(const a of [-7,10])line(c,a,6,a+2,10,1,silver);
  line(c,-13,10,15,10,2,silver);line(c,-1,-8,-1,-12,3,silver);
  line(c,-30,-12,26,-12,2,'#ffffff77');
  const u=32*Math.sin(t*37);line(c,-u,-12,u,-12,1.5,cream);
  dot(c,-34,-6,1.3,'#ff534a',t%1>.5);c.restore();
}
function blaze(c,x,y,t,h){
  c.save();c.translate(x,y);c.scale(.78,h);
  c.globalAlpha=.72;
  for(let i=0;i<4;i++){
    const f=(t*.58+i*.23)%1;
    disk(c,6*Math.sin(i*24+t)+9*f,-21-42*f,8+f*8,'rgba(166,171,176,'+(.7-f*.65)+')');
  }
  c.globalAlpha=1;
  for(let i=0;i<3;i++){
    c.save();c.scale(1-.27*i,.94+Math.sin(t*12+9*i)*.17-.27*i);
    path(c,'M0 1Q-23-1-8-24Q-5-10-1-18Q-12-34 6-45Q-2-30 11-23Q24-4 0 1Z',['#ee2309','#ff8100','#fff39c'][i]);c.restore();
  }
  c.restore();
}
function stage(c,m,s) {
  const t=s.table,time=s.time,open=Math.max(0,Math.min(1,s.doors||0)),hit=s.lights||{};
  if(t!==3) {
    for(let k=0;k<2;k++) {
      const x=21+k*63;
      rect(c,x+2,47,52,46,lin(c,0,47,0,93,'#14191d',themes[t][2]));
      if(k===0)blit(c,trucks[s.livery===t+3?s.livery:t===0?6:t],x+29,72,50);
      const y=46+45*(1-(k?open:.9));
      rect(c,x,46,56,y-46,lin(c,x,46,x+56,46,'#546270','#b7c4be','#8b9ea3'));
      for(let j=51;j<y;j+=6)line(c,x,j,x+56,j,.7,'#1b2831');
      rect(c,x,y,56,3,ink);
      dot(c,x+28,43,2.4,open?'#56f871':'#ff4327',true);
    }
    beacons(c,43,59,time,6);
  }
  if(t===0){
    const phase=time*106%143;
    c.lineWidth=2.3;c.strokeStyle='#61ffc2';c.beginPath();
    for(let i=0;i<143;i++){
      const p=(i+113)%69;
      const v=p<19?0:p<26?-Math.sin((p-19)*Math.PI/7)*3:p<31?0:p<34?(p-31)*3:p<37?9-(p-34)*11:p<40?-24+(p-37)*13:p<43?15-(p-40)*5:p<52?0:p<65?-Math.sin((p-52)*Math.PI/13)*6:0;
      const x=175+i,y=58+v;
      if(i>=phase&&i<=phase+6)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.stroke();text(c,'92',341,50,33,'#68ffc6',35);
    const x=145-open*32;line(c,x,86,x+21,98,1.7,gold);line(c,x,98,x+21,86,1.7,gold);
    rect(c,x-3,81,28,5,cream);line(c,x-3,87,x+24,87,2.4,'#ed5a2a');
    disk(c,x,98,2,ink);disk(c,x+20,98,2,ink);
    helicopter(c,439+Math.sin(.98*time)*31,19+Math.cos(time)*5,time);
  } else if(t===1) {
    for(let i=0;i<5;i++)blaze(c,353+i*35,61+11*(i%2),time+i,.9-.58*open);
    const u=190+open*14+Math.sin(time)*4;
    blit(c,trucks[1],u+32,67,149);beacons(c,u-4,41,time);
    c.save();c.translate(u+58,49);c.rotate(-.12-open*.17-.028*Math.cos(time));
    const n=86+open*53;rect(c,0,-4,n,9,'#4d1011');rect(c,0,-5,n,2,silver);rect(c,0,4,n,2,silver);
    for(let i=0;i<n-8;i+=8)line(c,i,-4,i+7,4,1.7,'#ef3624');c.restore();
    if(hit.target||open>.01){
      path(c,'M267 46Q352-32 423 55',null,'#55cbff',4);path(c,'M267 46Q352-32 423 55',null,cream,1);
    }
  } else if(t===2) {
    text(c,String(Math.round(s.radar||0)).padStart(2,'0'),251,59,48,gold,82);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)dot(c,363+i*37,28+j*22,8,['#f33931','#ffb531','#27f876'][j],(i+Math.floor(time*.69))%3===j);
    const x=486+Math.sin(time)*9;helicopter(c,x,31,time);
    const p=244+Math.sin(time*.9)*166;
    path(c,'M'+x+' 38L'+(p-34)+' 392L'+(p+34)+' 392Z','#fff5be21');
    disk(c,p,392,34,'#fff6b527');
  }else {
    for(let i=0;i<3;i++){blit(c,trucks[s.livery===i+3?s.livery:i],71+126*i,74,99);beacons(c,48+126*i,54,time+i*.53,9)}
    if(s.wizard||/tornado|storm|lightning/i.test(s.mission||'')){
      for(let i=0;i<17;i++)line(c,383+i*1.6+5*Math.sin(time*6+i*.4),21+5*i,437-i*1.4+5*Math.sin(time*6+i*.4),21+5*i,5,'#d1dde493');
      if(time%1.9<.13)path(c,'M418 7L382 43L401 40L367 79L430 29L405 33Z',cream);
    }
  }
  if(t<3)beacons(c,[155,165,199][t],[521,540,536][t],time,13);
  else for(let j=0;j<3;j++)beacons(c,[152,218,313][j],[565,544,535][j],time+j*.3,7);
}
function pop(c,a,t,s){
  const {x,y,r,index}=a,dept=t===3?index%3:t;
  const [accent,alt]=themes[dept],on=a.flash>0,dy=on?3:0;
  c.save();c.translate(x,y);
  disk(c,3,7,r+4,'#000a');disk(c,0,0,r+2,ink);disk(c,0,0,r+1,metal(c,-r,-r,r,r));
  disk(c,0,0,r-2,ink);disk(c,0,0,r-4,on?cream:alt);
  disk(c,0,-3+dy,r-5,ink);c.translate(0,-5+dy);
  disk(c,0,0,r-6,radial(c,-5,-10,29,cream,accent,on?cream:'#461e10'));
  disk(c,0,0,17,ink);
  if(dept===0) {
    path(c,'M-13 0H-7L-5-5L-2 4L1-11L4 8L7 0H13',null,on?cream:alt,2.3);
  }else if(dept===1) {
    rect(c,-8,-10,16,20,'#db2616');rect(c,-12,-5,24,9,'#ef2d16');
    for(const x of [-12,10])rect(c,x,-6,3,11,'#efcf95');
    for(const y of [-11,7])rect(c,-10,y,20,3,'#ebaf71');
    disk(c,0,0,5,metal(c,-4,-5,4,3));
  }else {
    // Traffic reflectors, separate from the department wordmark.
    const color=['#ff4946','#ffbd23','#51ea94'][index%3];
    disk(c,0,0,13,radial(c,-3,-5,14,cream,color,'#370a12'));
    for(let j=-2;j<3;j++)rect(c,-8,j*3,16,1,'#0003');
  }
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    disk(c,19*Math.cos(a),19*Math.sin(a),1.25,(i+Math.floor(s.time*8))%4===1||on?cream:'#13090499');
  }
  c.restore();
}
function paddle(c,a,t) {
  const {x,y,x2,y2,r}=a,accent=themes[t][0],rubber=t===1?'#bf141d':'#cf230f';
  line(c,x+2,y+7,x2+2,y2+7,2*r+6,'#000b');
  line(c,x,y+2,x2,y2+2,2*r+3,ink);line(c,x,y,x2,y2,2*r+1,rubber);
  line(c,x,y-2,x2,y2-2,2*r-5,lin(c,x,y-9,x2,y2+7,'#d5d7c9','#fffcea','#f6eeb5','#fff'));
  line(c,x,y-6,x2,y2-6,2,'#fff');
  c.save();c.translate(x,y-2);c.rotate(a.angle);
  path(c,'M13-4H63L80 0L63 4H13Z',ink);path(c,'M23-2H63L69 0L63 2H20Z',accent);
  for(let j=0;j<2;j++)path(c,'M'+(75+8*j)+'-5l7 5-7 5h5l7-5-7-5Z',rubber);
  bolt(c,0,0);c.restore();
}
function cue(c,x,y,active,time,accent) {
  if(!active)return;
  c.save();c.translate(x,y+Math.cos(8*time)*2);
  path(c,'M-10 5L0-6L10 5H5V12H-5V5Z',Math.sin(time*9)>0?cream:accent,ink,1.7);
  c.restore();
}
function parts(c,m,s){
  const l=m.layout,t=s.table,ct=s.cue,time=s.time,[accent,alt]=themes[t];
  for(const a of l.walls) {
    const {x,y,x2,y2}=a;
    if(a.kind==='sling'){
      line(c,x,y,x2,y2,13,ink);line(c,x,y,x2,y2,10,a.flash?cream:alt);
      line(c,x,y-2,x2,y2-2,3,cream);bolt(c,x,y);bolt(c,x2,y2);
      cue(c,x+(a.index?-68:68),y+65,ct==='sling',time,alt);
    }
    if(a.kind==='gate'&&!m.balls.some(b=>b.shooter&&!b.ready)){
      line(c,x,y,x2,y2,7,ink);line(c,x,y,x2,y2,4,gold);bolt(c,x,y);
    }
  }
  for(const a of l.bumpers){pop(c,a,t,s);cue(c,a.x,a.y+35,ct==='bumper',time,accent)}
  for(const a of l.locks){
    const {x,y,r}=a;
    disk(c,x,y,r+5,ink);disk(c,x,y,r+3,metal(c,x,y-r,x,y+r));disk(c,x,y,r,'#000');
    text(c,'LOCK',x,y+1,14,accent,34);
    for(let i=0;i<6;i++){const k=i*TAU/6+time*2;disk(c,x+16*Math.cos(k),y+16*Math.sin(k),1.4,a.flash?cream:alt)}
    cue(c,x,y+30,ct==='lock',time,accent);
  }
  for(const a of l.spinners) {
    const {x,y,r}=a;
    disk(c,x,y,r+1,'#0009');line(c,x-r,y,x+r,y,5,silver);
    for(const i of [-1,1])bolt(c,x+i*r,y);
    c.save();c.translate(x,y);c.rotate(a.angle);starburst(c,0,0,8,20,13,alt,ink);
    disk(c,0,0,13,ink);text(c,'SPIN',0,1,11,cream,23);c.restore();
    cue(c,x,y+27,ct==='spinner',time,accent);
  }
  for(const a of l.targets){
    const {x,y,index}=a;
    c.save();c.translate(x,y);c.rotate([-.39,.42,0,0][t]);
    rect(c,-14,1,28,13,ink);rect(c,-12,5,24,5,'#546474');
    if(!a.down) {
      rect(c,-14,-13,28,24,ink);rect(c,-12,-11,24,21,lin(c,0,-13,0,11,cream,accent,alt));rect(c,-11,-10,22,3,cream);
      if(t===0)path(c,'M3-8L-7 1H-1L-4 9L7-2H1Z',ink);
      if(t===1)path(c,'M0-8Q-13 8 0 8Q13 8 0-8Z','#0079a0',cream,1);
      if(t===2)blit(c,trucks[index%2?2:5],0,0,27);
      if(t===3)blit(c,badges[index],0,0,22);
    }else if(a.flash)rect(c,-12,6,24,4,cream);
    c.restore();cue(c,x+(t===0?20:t===1?-20:0),y+(t===0||t===1?6:20),!a.down&&(ct==='bank'||ct==='target'),time,alt);
  }
  for(const f of m.flippers)paddle(c,f,t);
  for(const x of [78,422])cue(c,x,649,ct==='inlane',time,alt);
  const y=848+m.power*51;
  for(let i=0;i<11;i++){
    const v=y+(919-y)*i/11;
    line(c,495,v,509,v+2,3.5,metal(c,494,0,510,0));
  }
  rect(c,490,y-1,24,7,metal(c,490,0,514,0));
  if(t===0)blit(c,trucks[6],502,y+20,29);
  rect(c,484,910,36,46,ink);rect(c,488,913,28,38,lin(c,486,0,518,0,'#5b0911','#ff4849','#8d171c'));
  path(c,'M493 931L502 940L511 931M493 923L502 932L511 923',null,cream,3);
  for(let i=0;i<7;i++)dot(c,502,793-i*12,3.7,i>4?alt:accent,m.power>(i+.1)/7);
}

// Unlit wrap rotates independently under a fixed area light and a chrome rim.
export function drawBall(c,livery,x,y,r,angle=0) {
  const id=livery%6||0;
  const paint=['#30353b','#b30b17','#0b121c','#fff8ed','#bd1523','#e1e7ee'][id];
  const trim=['#f8ff10','#fff3c0','#e1efff','#11294b','#fff3d0','#222a34'][id];
  c.save();c.translate(x,y);c.scale(r/20,r/20);
  disk(c,0,0,20.5,ink);disk(c,0,0,19.9,metal(c,-15,-18,14,15));
  disk(c,0,0,18,paint);
  c.save();c.beginPath();c.arc(0,0,18,0,TAU);c.clip();c.rotate(angle);
  path(c,'M-22-7H-13L-5 2H7L14-6H24V3L5 14H-5L-23 0Z',trim,id%3===2?'#556979':gold,1.6);
  if(id%3===0)rect(c,-25,9,50,15,id===0?trim:paint);
  disk(c,0,-2,12.5,'#050b16ae');blit(c,badges[id%3],0,-3,23);
  if(r>=15)text(c,['3935','3910','MPD','3926','3919','MPD'][id],0,10,6,cream,16,'Barlow',2);
  c.restore();
  disk(c,0,0,18,radial(c,-4,-6,25,'#fff6','#fffff905','#06152b25','#010407ad'));
  path(c,'M-15-6Q-10-19 5-16L-4-11Q-11-10-15-6Z','#ffffffec');
  path(c,'M2 17Q11 15 16 5Q14 18 2 17Z',silver);
  disk(c,-8,-11,2.4,'#fff');disk(c,10,-8,1.4,'#fff');c.restore();
}
function marble(c,b,s) {
  const {x,y,r,angle,z}=b;
  disk(c,x+1+3*z,y+3+9*z,r+2,'#000a');
  disk(c,x,y,r+2.3,'#fffee0');
  drawBall(c,s.livery,x,y,r+z*.8,angle);
}
export function draw(c,m,s) {
  const {base,wires}=backing(c,m,s),[accent,alt]=themes[s.table];
  c.save();c.lineJoin=c.lineCap='round';c.drawImage(base,0,0,540,960);
  stage(c,m,s);c.drawImage(wires,0,0,540,960);parts(c,m,s);
  for(const a of m.layout.ramps) {
    if(a.secret&&!m.secret)continue;
    const start=a.points[0];
    cue(c,start.x,start.y+42,s.cue==='ramp'||a.secret,s.time,accent);
    const on=a.flash||a.secret||s.cue==='ramp';
    if(on)for(let i=0;i<5;i++) {
      const p=a.points[Math.floor((i+s.time*1.9)%5/5*a.points.length)];dot(c,p.x,p.y,2.8,a.secret?'#8dff7c':accent,true);
    }
  }

  for(const side of [0,1]){
    const x=side?464:36;
    for(let j=0;j<5;j++)dot(c,x,608+j*14,4.3,j%2?accent:alt,(j+Math.floor(s.time*6))%5===0||s.wizard);
    for(let j=0;j<8;j++){
      const a=.53+j*.116;
      dot(c,side?392+145*Math.cos(a):148-145*Math.cos(a),255-145*Math.sin(a),3.3,j%2?accent:alt,(j+Math.floor(s.time*5))%4===0||s.wizard);
    }
  }
  for(let j=0;j<5;j++)dot(c,204+j*23,731,5.6,accent,(j+.2)/5<=s.progress||s.wizard);
  for(let j=0;j<3;j++)dot(c,229+j*21,757,5.3,alt,s.locked>j||s.wizard);
  text(c,s.tilt?'TILT':s.wizard?'ALL CALL':s.combo>1?'×'+s.combo:'LOCK',250,779,20,s.tilt?'#ff4422':accent,79,'Barlow',3);
  text(c,s.save>0?'BALL SAVE':'DRAIN',250,863,14,s.save>0?accent:'#9aa6ab',70,'Barlow',2);
  for(const x of [203,297])dot(c,x,862,4.4,accent,s.save>0);
  if(s.wizard||m.active>1){
    const band=Math.floor(s.time*7);
    for(let i=0;i<24;i++){
      const x=27+i*21.06;
      dot(c,x,107,3.2,themes[Math.floor(i/8)][0],(i+band)%4!==0);
    }
    for(let i=0;i<9;i++) {
      const phase=(i/9+s.time*.56)%1;
      const x=30+phase*438;
      starburst(c,x,684+Math.sin(phase*TAU)*16,4,5,2,phase>.5?accent:alt);
    }
  }
  // Balls are last in the pass so print, wires and inserts never hide them.
  for(const b of m.balls)if(!b.ramp)marble(c,b,s);
  for(const b of m.balls)if(b.ramp)marble(c,b,s);
  c.restore();
}
