// Pour Decisions: owner photos IMG_2492–IMG_2511. All draw functions below
// receive a WORLD-coordinate town artist. drawSite owns the complete exterior;
// the two retained map parts use shell:false, without local draw callbacks.
// Footprints use the existing map. Unmeasured facade/site details are estimates.
const PI=Math.PI,H=PI/2;
const C={brick:0x965f4d,mortar:0xbab2a1,cream:0xe7e5d7,trim:0xd5d5c5,
  roof:0x62665d,gutter:0x413f36,wood:0x6c5e43,woodDark:0x4b4637,
  glass:0x263b38,metal:0xaeb5ab,steel:0x747d74,concrete:0xb4b4a0,
  asphalt:0x52564b,yellow:0xd8bc37,red:0x853e3c,black:0x272d28,
  wine:0x782c3e,gold:0x9b986a,green:0x496249};
export const config={
  name:'Pour Decisions',units:'metres; x east, z south',renderMode:'world-site',
  parts:[{id:1183,front:'E',shell:false},{id:2169,front:'E',shell:false}],
  main:{west:-28.34,east:-17.36,north:-70.55,south:-52.25,eave:5.38,ridge:9.0},
  wing:{west:-17.37,east:-13.70,north:-63.23,south:-53.16,eave:3.01,ridge:6.48},
  entry:{door:[-20.8,-70.60],outside:[-20.8,-73.9],inside:[-20.8,-69.25],facing:'N',width:1.05},
  accessibleEntry:{door:[-28.40,-54.9],outside:[-31.3,-54.9],facing:'W'},
  sign:{x:-11.5,z:-75.5,placement:'photo-inferred lawn position'},
  divider:{z:-45.49,x:[-37.45,-30.16,-22.87,-15.58,-8.29],width:1.8,depth:.7,height:.8},
  dumpster:{x:-27.6,z:-46.35,w:2.7,d:1.5,replaceExistingBin:[-27.6,-44.85]},
  photoFiles:['IMG_2492.jpeg','IMG_2493.jpeg','IMG_2494.jpeg','IMG_2495.jpeg','IMG_2501.jpeg','IMG_2502.jpeg','IMG_2503.jpeg','IMG_2508.jpeg','IMG_2509.jpeg','IMG_2511.jpeg']
};
function plane(a,x,y,z,yaw=0){
  const co=Math.cos(yaw),si=Math.sin(yaw),p=(u,v,w)=>[x+u*co+w*si,y+v,z+w*co-u*si];
  return {p,
    box(u,v,w,b,h,d,c,mat='plain'){a.box(...p(u,v,w),b,h,d,c,mat,yaw);},
    face(ps,c,mat='plain'){a.face(ps.map(t=>p(...t)),c,mat);},
    sign(text,u,v,w,b,h,bg,fg,o={}){a.sign(text,...p(u,v,w),b,h,bg,fg,yaw,o);},
    window(u,v,w,b,h,cols=1,rows=1,trim=C.cream){a.window(...p(u,v,w),b,h,cols,rows,trim,yaw,true);}
  };
}
function rect(x,z,w,d=w){return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];}
function rod(a,p,q,d,c){a.line(p,q,d,c);}
function brickArt(g,w,h){
  g.fillStyle='#bab2a1';g.fillRect(0,0,w,h);const bw=w/8,bh=h/8;
  const colors=['#8e5949','#a16e55','#77564a','#9b634f','#72564b','#a16b53','#62534a'];
  for(let r=0;r<8;r++)for(let c=-1;c<9;c++){
    g.fillStyle=colors[(r*13+(c+1)*17)%colors.length];
    g.fillRect(c*bw-(r%2)*bw/2+.75,r*bh+.7,bw-.85,bh-.9);
  }
}
function masonry(a,x,y,z,width,height,yaw){
  const q=plane(a,x,y,z,yaw),nx=Math.max(1,Math.round(width/2)),ny=Math.max(1,Math.round(height/.68));
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)q.sign('Pour brick field',-width/2+(i+.5)*width/nx,(j+.5)*height/ny,.003,width/nx,height/ny,C.brick,C.cream,{art:brickArt,artWidth:112,painted:true});
}
function sidingTriangle(a,points){
  a.face(points,C.cream);
  const [p,q,r]=points,h=r[1]-p[1];
  for(let v=.115;v<h;v+=.115){
    const t=v/h,l=p.map((n,i)=>n+(r[i]-n)*t),u=q.map((n,i)=>n+(r[i]-n)*t);
    rod(a,l,u,.011,0xb7b8ac);
  }
}
function gable(a,x,y,z,w,d,rise,axis='z'){
  const at=(u,v,t)=>axis==='z'?[x+u,y+v,z+t]:[x+t,y+v,z+u];
  const span=axis==='z'?w:d,len=axis==='z'?d:w,half=span/2,run=len/2;
  for(const side of [-1,1]){
    const corners=[at(side*half,0,-run),at(side*half,0,run),at(0,rise,run),at(0,rise,-run)];
    a.panel(corners,C.roof,'roof');rod(a,at(side*half,0,-run),at(side*half,0,run),.13,C.gutter);
  }
  rod(a,at(0,rise,-run),at(0,rise,run),.10,C.roof);
  for(const end of [-1,1]){
    sidingTriangle(a,[at(-half,0,end*run),at(half,0,end*run),at(0,rise,end*run)]);
    for(const side of [-1,1])rod(a,at(side*half,0,end*run),at(0,rise,end*run),.13,C.cream);
  }
}
function sash(a,x,y,z,w,h,yaw,cols=2){a.window(x,y,z,w,h,cols,2,C.cream,yaw,true);}
function solidDoor(a,x,y,z,yaw,accessible=false){
  const q=plane(a,x,y,z,yaw);q.box(0,1.10,.025,1.14,2.24,.08,C.trim);q.box(0,1.10,.08,1.01,2.12,.055,C.cream);
  q.box(-.34,1.02,.132,.07,.07,.045,0x59625a);
  if(accessible)q.sign('Accessible entrance',0,1.51,.118,.45,.58,C.cream,C.black,{art:accessArt,artWidth:80,painted:true});
}
function glassDoor(a,x,y,z,yaw){
  const q=plane(a,x,y,z,yaw);q.box(0,1.12,.025,1.18,2.3,.08,C.gutter);
  q.window(0,1.12,.081,1.05,2.22,1,1,C.gutter);q.box(-.34,1.06,.18,.035,.5,.05,0xc6bea1);
  q.box(0,.15,.17,1.01,.26,.035,C.black);q.sign('Pour entry hours',0,1.49,.17,.41,.28,0xd6d9c8,0x3b4d42,{art:hoursArt,artWidth:64,painted:true});
}
function hoursArt(g,w,h){g.fillStyle='#526454';for(let i=0;i<5;i++)g.fillRect(w*.14,h*(.17+.13*i),w*(i? .65:.72),h*.035);}
function accessArt(g,w,h){
  g.fillStyle='#3b5175';g.font='bold '+Math.round(h*.11)+'px Arial';g.textAlign='center';g.fillText('ACCESSIBLE',w/2,h*.16,w*.9);g.fillText('ENTRANCE',w/2,h*.3,w*.9);
  g.strokeStyle='#3b5175';g.lineWidth=w*.05;g.beginPath();g.arc(w*.43,h*.69,w*.19,0,PI*1.8);g.stroke();
  g.fillStyle='#3b5175';g.beginPath();g.arc(w*.5,h*.43,w*.05,0,2*PI);g.fill();
  g.beginPath();g.moveTo(w*.5,h*.51);g.lineTo(w*.5,h*.67);g.lineTo(w*.68,h*.67);g.lineTo(w*.77,h*.81);g.stroke();
}
function lamp(a,x,y,z,yaw=0){const q=plane(a,x,y,z,yaw);q.box(0,0,.045,.13,.22,.08,C.gutter);q.box(0,0,.096,.11,.16,.065,0xe0dfc4);}
function trimWall(a,l,r,n,s,y,h){
  a.box((l+r)/2,y+h-.045,n,r-l+.08,.13,.13,C.gutter);a.box((l+r)/2,y+h-.045,s,r-l+.08,.13,.13,C.gutter);
  a.box(l,y+h-.045,(n+s)/2,.13,.13,s-n,C.gutter);a.box(r,y+h-.045,(n+s)/2,.13,.13,s-n,C.gutter);
}
function gutter(a,x,z,y,h){rod(a,[x,y+.12,z],[x,y+h,z],.075,C.gutter);rod(a,[x,y+.12,z],[x-.22,y+.04,z],.075,C.gutter);}
function railing(a,p,q,y,h=.88,color=C.cream){
  const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),n=Math.ceil(len/.18);
  rod(a,[p[0],y+h,p[1]],[q[0],y+h,q[1]],.075,color);rod(a,[p[0],y+.12,p[1]],[q[0],y+.12,q[1]],.055,color);
  for(let i=0;i<=n;i++){const t=i/n;rod(a,[p[0]+dx*t,y+.12,p[1]+dz*t],[p[0]+dx*t,y+h,p[1]+dz*t],.033,color);}
}
function hvac(a,x,y,z,w=.8,d=.7){
  a.box(x,y+.38,z,w,.76,d,0x9b9f90);a.box(x,y+.78,z,w+.04,.06,d+.04,0x7e877b);
  for(let i=-4;i<=4;i++)a.box(x+i*w/11,y+.39,z+d/2+.012,.022,.63,.022,0x4d5e54);
  for(let i=-3;i<=3;i++)a.box(x,y+.39+i*.075,z+d/2+.025,w*.87,.012,.012,0x707c70);
}
function porchMain(a,y){
  const x=-20.8,z=-72.1;
  a.box(x,y+.07,z,5.42,.14,3.12,0xb0b2a4);
  for(const X of [-23.1,-18.5]){a.box(X,y+1.45,-73.2,.44,2.9,.44,C.brick,'brick');a.box(X,y+.10,-73.2,.54,.2,.54,C.concrete);}
  gable(a,x,y+2.91,z,5.57,3.34,1.52,'z');
  a.box(x,y+2.87,z,5.57,.15,3.34,C.cream);
  glassDoor(a,-20.8,y,-70.61,PI);lamp(a,-19.9,y+2.46,-70.60,PI);
  a.box(-20.8,y+.018,-71.13,1.32,.025,.78,0x3f4941);
  a.box(-20.8,y+.06,-73.82,2.0,.11,.38,C.concrete);
}
function accessiblePorch(a,y){
  const x=-29.47,z=-55.13;
  a.box(x,y+.065,z,2.29,.13,4.08,C.concrete);
  for(const Z of [-57.0,-53.28])a.box(-30.48,y+1.22,Z,.14,2.44,.14,C.cream);
  a.box(x,y+2.48,z,2.54,.12,4.34,C.cream);gable(a,x,y+2.55,z,2.62,4.42,.76,'x');
  a.box(-28.375,y+1.12,-55.12,.085,2.24,3.84,C.cream,'siding');
  solidDoor(a,-28.44,y,-54.9,-H,true);sash(a,-28.46,y+1.19,-56.43,.63,1.50,-H,1);
  railing(a,[-30.49,-55.9],[-30.49,-53.28],y+.12,.84);
  railing(a,[-30.49,-53.28],[-28.45,-53.28],y+.12,.84);
  railing(a,[-30.49,-57.0],[-28.45,-57.0],y+.12,.84);
  // Ramp is on the north end, leaving the west parking circulation open.
  a.face([[-30.62,y+.03,-58.0],[-28.43,y+.03,-58.0],[-28.43,y+.14,-57.0],[-30.62,y+.14,-57.0]],C.concrete);
  lamp(a,-28.48,y+2.30,-55.15,-H);
}
function stair(a,y){
  const west=-28.0,east=-20.15,north=-52.40,south=-51.38,rise=2.94,count=17;
  for(let i=0;i<count;i++){
    const width=(east-west)/count,xx=west+(i+.5)*width,top=(i+1)*rise/count;
    a.box(xx,y+top-.045,(north+south)/2,width+.025,.09,south-north,C.wood);
    a.box(xx+width/2-.027,y+top-rise/count/2,south-.014,.055,rise/count,.07,C.woodDark);
  }
  for(const z of [north+.05,south-.05]){
    rod(a,[west,y+.06,z],[east,y+rise-.04,z],.15,C.woodDark);
    rod(a,[west,y+.93,z],[east,y+rise+.93,z],.075,C.wood);
    for(let i=0;i<=22;i++){const t=i/22;rod(a,[west+(east-west)*t,y+rise*t,z],[west+(east-west)*t,y+rise*t+.92,z],.045,C.wood);}
  }
  a.box(-18.72,y+rise-.08,(north+south)/2,2.85,.16,south-north,C.wood);
  railing(a,[-20.15,south],[-17.37,south],y+rise,.94,C.wood);
  railing(a,[-17.37,north],[-17.37,south],y+rise,.94,C.wood);
  for(const x of [-20.1,-17.52])a.box(x,y+rise/2,south-.08,.13,rise,.13,C.woodDark);
  solidDoor(a,-18.74,y+rise,-52.19,0,false);
}
export function drawMain(a){
  const p=config.main,y=a.ground(-22.85,-61.4),x=(p.west+p.east)/2,z=(p.north+p.south)/2,w=p.east-p.west,d=p.south-p.north;
  a.box(x,y+p.eave/2,z,w,p.eave,d,C.brick,'brick');trimWall(a,p.west,p.east,p.north,p.south,y,p.eave);
  masonry(a,p.west-.008,y,z,d,p.eave,-H);masonry(a,x,y,p.north-.008,w,p.eave,PI);masonry(a,x,y,p.south+.008,w,p.eave,0);
  gable(a,x,y+p.eave,z,w+.32,d+.32,p.ridge-p.eave,'z');
  for(const Z of [-64.15,-58.36])gable(a,-26.71,y+p.eave,Z,3.66,4.03,1.89,'x');
  const windows=[[-68.05,.79,1.45],[-64.15,.75,1.24],[-61.75,.85,1.65],[-58.36,.81,1.55],[-54.61,2.36,1.58]];
  for(const [Z,ww,hh] of windows)sash(a,p.west-.045,y+4.18,Z,ww,hh,-H,ww>2?3:2);
  sash(a,p.west-.045,y+1.51,-68.05,1.51,1.35,-H,2);
  sash(a,p.west-.045,y+1.46,-65.5,1.81,1.13,-H,2);
  for(const X of [-26.08,-22.99])sash(a,X,y+4.14,p.south+.047,2.24,1.61,0,3);
  sash(a,-24.9,y+4.12,p.north-.047,1.55,1.57,PI,2);
  sash(a,-25.73,y+1.54,p.north-.047,1.34,1.46,PI,2);
  for(const Z of [p.north-.08,p.south+.08])sash(a,x,y+7.0,Z,.50,1.12,Z<z?PI:0,1);
  for(const [X,Z] of [[p.west-.10,p.north+.12],[p.west-.10,-62.5],[p.west-.10,p.south-.12],[p.east+.08,p.south-.1]])gutter(a,X,Z,y,p.eave);
  // Main-entry chimney and three restrained roof vents.
  a.box(-18.19,y+4.36,-70.68,.72,8.72,.65,C.brick,'brick');a.box(-18.19,y+8.76,-70.68,.85,.14,.79,C.concrete);
  for(const Z of [-66.5,-60.6,-55.9])rod(a,[-24.35,y+7.98,Z],[-24.35,y+8.53,Z],.065,C.cream);
  porchMain(a,y);accessiblePorch(a,y);stair(a,y);
  // Exterior walk-in cooler and compact compressor above it.
  a.box(-29.63,y+1.15,-61.2,2.53,2.3,3.3,0xd4d7cb,'metal');
  a.box(-29.63,y+.08,-61.2,2.7,.16,3.44,C.concrete);
  hvac(a,-29.57,y+2.31,-61.05,1.05,.87);
  rod(a,[-30.2,y+2.8,-60.86],[-30.2,y+1.92,-60.86],.065,C.black);
  rod(a,[-30.2,y+1.92,-60.86],[-28.4,y+1.92,-60.86],.065,C.black);
  a.box(-28.5,y+1.72,-59.26,.3,.26,.52,0x363e36);
  // Smaller ice chest by main portico, facing the west parking lot.
  a.box(-29.03,y+.79,-68.2,1.24,1.58,1.29,0xe5e8dc);
  a.sign('Pour Home City Ice',-29.67,y+.56,-68.2,1.11,.49,0xe8eddf,0x137da3,-H,{art:iceArt,artWidth:96,painted:true});
  a.sign('Pour ice chest top',-29.68,y+1.19,-68.2,.94,.54,0xe8eddf,0x334741,-H,{art:icePoster,artWidth:80,painted:true});
  a.box(-28.66,y+1.97,-69.28,.34,.38,.43,C.cream);
  a.sign('Pour parking only',-28.47,y+1.55,-66.91,.28,.43,0xeeeeDF,0x683f3f,-H,{art:parkingArt,artWidth:64,painted:true});
  a.sign('Pour neon window',-25.73,y+1.53,p.north-.135,.97,.66,0x29423c,0xe6d9b7,PI,{art:neonArt,artWidth:96,painted:true});
  for(const X of [-22.2,-20.8])hvac(a,X,y,-51.82,.86,.63);
  for(const Z of [-69.15,-63.1])lamp(a,p.west-.05,y+2.63,Z,-H);
  // Low stacked landscaping blocks beneath the west windows.
  for(let Z=-69.7;Z<-64.7;Z+=.54)a.box(p.west-.12,y+.17,Z,.31,.34,.50,0x6e7465,'stone');
}
export function drawWing(a){
  const p=config.wing,y=a.ground(-15.53,-58.2),x=(p.west+p.east)/2,z=(p.north+p.south)/2,w=p.east-p.west,d=p.south-p.north;
  a.box(x,y+p.eave/2,z,w,p.eave,d,C.brick,'brick');gable(a,x,y+p.eave,z,w+.25,d+.25,p.ridge-p.eave,'x');
  sash(a,x,y+1.58,p.south+.046,2.25,1.62,0,3);
  trimWall(a,p.west,p.east,p.north,p.south,y,p.eave);
}
function iceArt(g,w,h){g.fillStyle='#187da5';g.fillRect(0,0,w,h);g.fillStyle='#eff3e7';g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.round(h*.32)+'px Arial';g.fillText('Home City Ice',w/2,h*.49,w*.95);g.font=Math.round(h*.22)+'px Arial';g.fillText('❄   ICE   ❄',w/2,h*.82,w*.8);}
function icePoster(g,w,h){g.fillStyle='#344b46';g.textAlign='center';g.font='bold '+Math.round(h*.38)+'px Georgia';g.fillText('Lite',w*.61,h*.40,w*.68);g.fillStyle='#d6b376';g.fillRect(w*.15,h*.43,w*.11,h*.45);g.fillRect(w*.19,h*.28,w*.035,h*.2);}
function parkingArt(g,w,h){g.fillStyle='#6e4141';g.textAlign='center';g.font='bold '+Math.round(h*.14)+'px Arial';['POUR','DECISIONS','PARKING','ONLY','↔'].forEach((t,i)=>g.fillText(t,w/2,h*(.18+i*.16),w*.9));}
function neonArt(g,w,h){g.textAlign='center';g.fillStyle='#db6f62';g.font='italic '+Math.round(h*.34)+'px cursive';g.fillText('Coors',w/2,h*.40,w*.92);g.fillStyle='#a8c9e1';g.font='bold '+Math.round(h*.24)+'px Arial';g.fillText('LIGHT',w/2,h*.68,w*.83);}
function logoArt(g,w,h){
  const cx=w/2,cy=h*.47,r=h*.37;g.strokeStyle='#a19e72';g.lineWidth=h*.012;g.beginPath();
  for(let i=0;i<=84;i++){const t=i*2*PI/84,rr=r*(i%3===1?.91:1);const x=cx+Math.cos(t)*rr,y=cy+Math.sin(t)*rr;i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();g.stroke();
  g.beginPath();g.arc(cx,cy,r*.81,0,2*PI);g.stroke();
  g.fillStyle='#7d2d43';g.textAlign='center';g.textBaseline='middle';g.font='italic '+Math.round(h*.42)+'px cursive';g.fillText('Pour',cx,h*.42,w*.86);
  g.fillStyle='#414740';g.font=Math.round(h*.093)+'px Arial';g.fillText('D E C I S I O N S',cx,h*.65,w*.65);
  g.font=Math.round(h*.08)+'px Arial';g.fillText('W I N E · S P I R I T S · G A M I N G',cx,h*.9,w*.93);
}
function contactArt(g,w,h){g.textAlign='center';g.textBaseline='middle';g.fillStyle='#929369';g.font=Math.round(h*.4)+'px Arial';g.fillText('618-476-6086',w/2,h*.30,w*.9);g.fillStyle='#444841';g.font=Math.round(h*.27)+'px Arial';g.fillText('pourdecisionswsg.com',w/2,h*.77,w*.94);}
function sign(a){
  const {x,z}=config.sign,y=a.ground(x,z),q=plane(a,x,y,z,PI);
  for(const u of [-1.37,1.37])q.box(u,1.65,-.08,.16,3.3,.18,C.black);
  q.box(0,2.33,-.06,2.92,1.93,.19,C.black);q.box(0,1.02,-.06,2.92,.8,.19,C.black);
  q.sign('Pour Decisions logo',0,2.33,.05,2.69,1.7,0xe7e5d6,C.wine,{art:logoArt,artWidth:176,painted:true});
  q.sign('Pour Decisions contact',0,1.02,.05,2.69,.60,0xe7e5d6,C.black,{art:contactArt,artWidth:160,painted:true});
  a.box(x,y+.08,z,3.18,.16,.7,0x757464);
  for(const u of [-.39,.39]){q.box(u,.21,.3,.11,.25,.1,C.black);q.box(u,.33,.31,.17,.12,.15,0xc0b781);}
  a.box(x+1.95,y+1.5,z,.045,3,.045,C.gutter);
  const flag=plane(a,x+1.95,y,z,PI);
  flag.face([[0,.5,0],[.73,.73,.07],[.65,2.9,.09],[0,3.1,0]],0x314f6c);
  flag.sign('OPEN banner',.34,1.77,.11,.52,1.73,0x314f6c,0xf0ead9,{art:openArt,artWidth:48,painted:true});
}
function openArt(g,w,h){g.fillStyle='#eee6d5';g.textAlign='center';g.font='bold '+Math.round(w*.7)+'px Arial';['O','P','E','N'].forEach((t,i)=>g.fillText(t,w/2,h*(.2+i*.23),w*.85));}
function paint(a,p,q,width=.055,color=C.yellow){const dx=q[0]-p[0],dz=q[1]-p[1],x=(p[0]+q[0])/2,z=(p[1]+q[1])/2; a.box(x,a.ground(x,z)+.016,z,Math.hypot(dx,dz),.016,width,color,'plain',-Math.atan2(dz,dx));}
function lot(a){
  const {divider,dumpster}=config;
  for(const x of divider.x){const y=a.ground(x,divider.z);a.box(x,y+.4,divider.z,1.8,.8,.7,C.concrete);a.box(x,y+.83,divider.z,1.3,.10,.57,0xc4c2aa);}
  const x=divider.x[0],z=divider.z,y=a.ground(x,z);a.box(x,y+.97,z,.07,.6,.07,C.gutter);
  a.sign('DO NOT ENTER',x,y+1.15,z+.39,.58,.65,0xcfcfc0,0xb61d30,0,{art:noEntryArt,artWidth:64,painted:true});
  const b=a.ground(dumpster.x,dumpster.z);
  a.box(dumpster.x,b+.76,dumpster.z,dumpster.w,1.52,dumpster.d,C.red);
  a.box(dumpster.x,b+1.57,dumpster.z,dumpster.w+.12,.14,dumpster.d+.13,0x343d35);
  for(let i=0;i<12;i++)a.box(dumpster.x-dumpster.w/2+.1+i*.23,b+1.66,dumpster.z,.055,.06,dumpster.d+.08,0x232d25);
  a.box(dumpster.x,b+.82,dumpster.z+.79,1.1,.37,.16,0x733633);
  a.sign('Dumpster caution',dumpster.x,b+.88,dumpster.z+.88,.65,.13,0xb8b05f,C.black,0,{art:cautionArt,artWidth:64,painted:true});
  for(const X of [dumpster.x-1,dumpster.x+1])a.box(X,b+.09,dumpster.z,.10,.18,1.2,C.black);
  for(const Z of [-69.2,-66.2,-63.2,-60.2])paint(a,[-33.5,Z],[-28.8,Z]);
  for(let Z=-57.9;Z<-53.1;Z+=.64)paint(a,[-33.25,Z],[-30.9,Z+.55]);
  paint(a,[-33.3,-58.0],[-33.3,-53.05]);paint(a,[-30.8,-58.0],[-30.8,-53.05]);
  // Yellow wheelchair stencil assembled from simple strokes in the asphalt.
  const cx=-32.0,cz=-59.45;for(let i=0;i<13;i++){const t=i*PI/6,s=(i+1)*PI/6;paint(a,[cx+.34*Math.cos(t),cz+.34*Math.sin(t)],[cx+.34*Math.cos(s),cz+.34*Math.sin(s)],.06);}
  paint(a,[cx+.03,cz-.57],[cx+.03,cz-.06],.07);paint(a,[cx+.03,cz-.06],[cx+.47,cz-.06],.07);paint(a,[cx+.47,cz-.06],[cx+.61,cz+.29],.07);
  // Direction arrow stays inside the lot, away from the preserved service path.
  const gy=a.ground(-31.5,-51.05)+.021;
  a.face([[-32.25,gy,-51.13],[-30.9,gy,-51.13],[-30.9,gy,-51.32],[-30.1,gy,-51.05]],C.yellow);
  a.face([[-32.25,gy,-50.97],[-30.9,gy,-50.97],[-30.9,gy,-50.78],[-30.1,gy,-51.05]],C.yellow);
}
function cautionArt(g,w,h){g.fillStyle='#292d23';g.textAlign='center';g.font='bold '+Math.round(h*.6)+'px Arial';g.fillText('CAUTION',w/2,h*.75,w*.9);}
function noEntryArt(g,w,h){g.fillStyle='#bd2434';g.beginPath();g.arc(w/2,h/2,Math.min(w,h)*.45,0,2*PI);g.fill();g.fillStyle='#f1f0df';g.fillRect(w*.11,h*.44,w*.78,h*.12);g.textAlign='center';g.font='bold '+Math.round(h*.14)+'px Arial';g.fillText('DO NOT',w/2,h*.29,w*.8);g.fillText('ENTER',w/2,h*.79,w*.8);}
export function drawSite(a){drawMain(a);drawWing(a);sign(a);lot(a);}
export const obstacles=[
  ...[-23.1,-18.5].map(x=>rect(x,-73.2,.54)),
  ...[-57.0,-53.28].map(z=>rect(-30.48,z,.18)),
  rect(-30.49,-54.59,.10,2.64),rect(-29.47,-53.28,2.1,.1),rect(-29.47,-57.0,2.1,.1),
  rect(-29.63,-61.2,2.7,3.44),rect(-29.03,-68.2,1.24,1.29),
  rect(-22.685,-51.89,10.63,1.02),
  ...config.divider.x.map(x=>rect(x,config.divider.z,1.8,.7)),
  rect(config.dumpster.x,config.dumpster.z,2.82,1.63),
  ...[-1.37,1.37].map(u=>rect(config.sign.x-u,config.sign.z,.18))
];
export const evidence={
  photos:config.photoFiles,
  observed:{stories:2,westCrossGables:2,westUpperWindowOpenings:5,entrances:['north brick-pier portico','west accessible porch'],southStair:'straight exterior timber flight to upper landing',brand:'Pour Decisions; Wine · Spirits · Gaming'},
  mapAnchors:{main:1183,wing:2169},
  estimates:['Unmeasured facade spacings and roof details fitted to the footprint.','Sign lawn placement and divider/dumpster placement inferred from photos and existing site layout.','No interior evidence in these photographs.'],
  interiorScope:'The separately implemented premium liquor/cigar interior is a user-requested creative interpretation.',
  integrationNotes:['Use shell:false on both parts and only drawSite as the world callback.','Replace/suppress existing green Circle K bin at[-27.6,-44.85] when adding this red dumpster.','Preserve existing Central Bank work and the service centerline x≈-35.1 / south z≈-49.8.']
};
