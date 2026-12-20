// Central Bank / Millstadt History Museum: owner photos IMG_2460–IMG_2491.
// Visible counts and architectural details are photo-supported. Dimensions
// are fitted estimates on the existing map footprint, not a measured survey.
// No imported Three objects: all geometry uses the town artist's shared batch.
const PI=Math.PI, HALF=PI/2;
const C={brick:0x8d5c4b,brickDark:0x71483d,brickLight:0x9d6d58,
  cream:0xeeeede,trim:0xe4e7dd,shadow:0xbabfb6,roof:0x555a57,
  glass:0x293d40,black:0x282d2c,steel:0xaeb8b6,yellow:0xe1bc27,
  concrete:0xaaa99c,curb:0xbfbfb1,teal:0x07564f,white:0xf5f5e9,
  blue:0x13669a,soil:0x51483a,leaf:0x596848};
const columns=[62.2,57.8,53.3,48.8,44.3,39.8,35.3,30.8];
const porchZ=[-4.36,-6.82,-9.55,-12];
const postZ=[-4.25,-6.23,-8.21,-10.19,-12.17];
const islandZ=[-29.65,-33.75,-37.85];

function shade(c,f){return (Math.min(255,Math.round((c>>16)*f))<<16)|
  (Math.min(255,Math.round(((c>>8)&255)*f))<<8)|Math.min(255,Math.round((c&255)*f));}
function plane(a,x,y,z,yaw=0){
  const co=Math.cos(yaw),si=Math.sin(yaw),p=(u,v,w)=>[x+u*co+w*si,y+v,z+w*co-u*si];
  return {p,
    box(u,v,w,b,h,d,c,mat='plain'){a.box(...p(u,v,w),b,h,d,c,mat,yaw);},
    face(pts,c,mat='plain'){a.face(pts.map(t=>p(...t)),c,mat);},
    sign(text,u,v,w,b,h,bg,fg,o={}){a.sign(text,...p(u,v,w),b,h,bg,fg,yaw,o);},
    window(u,v,w,b,h,cols=1,rows=1,trim=C.trim){a.window(...p(u,v,w),b,h,cols,rows,trim,yaw,true);}
  };
}
// A compact shared running-bond swatch keeps individual pale mortar joints
// and mixed bricks visible without tens of thousands of tiny geometry faces.
function brickArt(g,w,h){
  g.fillStyle='#b6b2a3';g.fillRect(0,0,w,h);
  const colors=['#654f49','#7d5547','#9e6a53','#77574a','#97634f','#865540','#a0715b','#5c534b'];
  const bw=w/8,bh=h/8,mx=Math.max(.55,bw*.035),my=Math.max(.48,bh*.085);
  for(let row=0;row<8;row++)for(let col=-1;col<9;col++){
    const u=col*bw-(row%2)*bw/2,v=row*bh;
    const key=((row*374761393+(col+1)*668265263)>>>0)%23;
    g.fillStyle=key<8?colors[key]:'#8d5c4b';g.fillRect(u+mx,v+my,bw-mx,bh-my);
    g.fillStyle='#ffffff10';g.fillRect(u+mx,v+my,bw-mx,.45);
  }
}
function brickSkin(a,x,y,z,width,height,yaw=0){
  const q=plane(a,x,y,z,yaw),nx=Math.max(1,Math.round(width/1.96)),ny=Math.max(1,Math.round(height/.664));
  const tw=width/nx,th=height/ny;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)
    q.sign('Central Bank running-bond masonry',-width/2+(i+.5)*tw,(j+.5)*th,.002,tw,th,C.brick,C.white,{art:brickArt,artWidth:128,painted:true});
}
// Twelve sides and a shallow rounded cap preserve cylindrical silhouettes.
function post(a,x,y,z,r,h,c,n=12){
  const cap=Math.min(r*.66,.075),at=(i,rr,yy)=>[x+rr*Math.cos(i*2*PI/n),yy,z+rr*Math.sin(i*2*PI/n)];
  for(let i=0;i<n;i++){
    const j=i+1,cc=shade(c,.9+.1*Math.cos(i*2*PI/n-.8));
    a.face([at(i,r,y),at(j,r,y),at(j,r,y+h-cap),at(i,r,y+h-cap)],cc);
    a.face([at(i,r,y+h-cap),at(j,r,y+h-cap),at(j,r*.58,y+h-.012),at(i,r*.58,y+h-.012)],cc);
    a.face([at(i,r*.58,y+h-.012),at(j,r*.58,y+h-.012),[x,y+h,z]],c);
  }
}
function column(a,x,y,z,h=3.15){
  a.box(x,y+h/2,z,.255,h,.255,C.trim);
  a.box(x,y+.06,z,.43,.12,.43,C.trim);
  a.box(x,y+.16,z,.355,.09,.355,C.cream);
  a.box(x,y+.225,z,.3,.045,.3,C.trim);
  a.box(x,y+h-.23,z,.34,.07,.34,C.cream);
  a.box(x,y+h-.1,z,.39,.17,.39,C.trim);
  a.box(x,y+h+.025,z,.45,.08,.45,C.cream);
}
function cornice(a,x,y,z,w,d,dentils=true){
  a.box(x,y,z,w,.19,d,C.trim);
  a.box(x,y+.17,z,w+.09,.15,d+.09,C.cream);
  a.box(x,y+.285,z,w+.19,.08,d+.19,C.trim);
  a.box(x,y-.135,z,w+.045,.065,d+.045,C.cream);
  if(dentils){
    if(w>d){for(let t=-w/2+.12;t<w/2;t+=.27)a.box(x+t,y-.08,z-d/2-.026,.135,.17,.105,C.cream);}
    else{for(let t=-d/2+.12;t<d/2;t+=.27)a.box(x+w/2+.026,y-.08,z+t,.105,.17,.135,C.cream);}
  }
}
function sconce(a,x,y,z,yaw){
  const q=plane(a,x,y,z,yaw);
  q.box(0,0,.035,.16,.33,.07,C.black);
  q.box(0,-.01,.085,.13,.21,.08,0xd1d4bd);
  for(const u of [-.045,0,.045])q.box(u,-.01,.13,.009,.2,.007,0xaab29e);
  q.box(0,.126,.09,.16,.037,.12,C.black);
  q.box(0,-.147,.09,.16,.039,.12,C.black);
}
function doorSet(a,x,y,z,w=2.13,h=2.28,yaw=0,trim=C.steel,transom=true){
  const q=plane(a,x,y,z,yaw);
  q.box(0,h/2,-.015,w+.24,h+.18,.075,0x273532);
  q.window(0,h/2,.034,w,h,2,1,trim);
  q.box(0,.2,.133,w-.12,.27,.03,shade(trim,.7));
  for(const u of [-.115,.115])q.box(u,1.08,.18,.035,.56,.055,C.steel);
  if(transom)q.window(0,h+.37,.031,w+.16,.6,1,1,trim);
  return q;
}
function solidDoor(a,x,y,z,yaw,w=.97,h=2.12){
  const q=plane(a,x,y,z,yaw);
  q.box(0,h/2,.025,w+.12,h+.13,.09,C.shadow);
  q.box(0,h/2,.081,w,h,.055,C.trim);
  q.box(w*.34,1.03,.139,.055,.075,.055,C.steel);
  q.box(w*.31,1.02,.16,.12,.027,.035,C.steel);
}
function curb(a,points,height=.14,width=.13,color=C.yellow){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],len=Math.hypot(X-x,Z-z);
    if(!len)continue;
    const y=(a.ground(x,z)+a.ground(X,Z))/2;
    a.box((x+X)/2,y+height/2,(z+Z)/2,len+.018,height,width,color,'plain',-Math.atan2(Z-z,X-x));
  }
}
function groundLine(a,p,q,width=.045,color=0xd6bd58){
  const [x,z]=p,[X,Z]=q, y=(a.ground(x,z)+a.ground(X,Z))/2+.018;
  a.box((x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z),.018,width,color,'plain',-Math.atan2(Z-z,X-x));
}
function dogwood(g,cx,cy,r,color){
  g.save();g.translate(cx,cy);g.strokeStyle=color;g.fillStyle=color;g.lineWidth=r*.065;
  g.beginPath();g.arc(0,0,r,0,2*PI);g.stroke();
  for(let k=0;k<4;k++){
    g.save();g.rotate(k*HALF+PI/4);g.beginPath();
    g.moveTo(-.12*r,-.03*r);g.bezierCurveTo(-.52*r,-.26*r,-.54*r,-.81*r,-.2*r,-.77*r);
    g.quadraticCurveTo(0,-.61*r,.2*r,-.77*r);g.bezierCurveTo(.54*r,-.81*r,.52*r,-.26*r,.12*r,-.03*r);
    g.closePath();g.fill();g.restore();
  }
  g.fillStyle='#07564f';
  for(let k=0;k<7;k++){g.beginPath();g.arc(Math.cos(k*2*PI/7)*r*.14,Math.sin(k*2*PI/7)*r*.14,r*.047,0,2*PI);g.fill();}
  g.restore();
}
function bankArt(g,w,h){
  const fg='#0c514a',r=h*.29;dogwood(g,h*.43,h*.5,r,fg);
  g.fillStyle=fg;g.font='bold '+Math.round(h*.51)+'px Arial, sans-serif';g.textBaseline='middle';g.textAlign='left';
  g.fillText('Central Bank',h*.88,h*.52,w-h*1.03);
}
function greenBankArt(g,w,h){
  const fg='#f3f5e9';
  if(h/w>.36){
    dogwood(g,w/2,h*.27,h*.2,fg);
    g.fillStyle=fg;g.font='bold '+Math.round(h*.245)+'px Arial, sans-serif';
    g.textBaseline='middle';g.textAlign='center';g.fillText('Central Bank',w/2,h*.72,w*.9);
  }else{
    dogwood(g,h*.46,h*.5,h*.31,fg);
    g.fillStyle=fg;g.font='bold '+Math.round(h*.48)+'px Arial, sans-serif';
    g.textBaseline='middle';g.textAlign='left';g.fillText('Central Bank',h*.95,h*.52,w-h*1.03);
  }
}
function brandSign(a,x,y,z,w,h,yaw=0){
  a.sign('Central Bank green wordmark',x,y,z,w,h,C.teal,C.white,yaw,{art:greenBankArt,artWidth:256});
}
function atmArt(g,w,h){
  dogwood(g,h*.43,h*.38,h*.265,'#f3f5e9');
  g.fillStyle='#f3f5e9';g.font='bold '+Math.round(h*.37)+'px Arial, sans-serif';g.textBaseline='middle';g.textAlign='left';
  g.fillText('Central Bank',h*.86,h*.4,w-h*.95);
  g.font=Math.round(h*.155)+'px Arial, sans-serif';g.fillText('Strong roots. Endless possibilities.',h*.86,h*.78,w-h*.95);
}
function museumArt(g,w,h){
  g.strokeStyle='#b7ad8c';g.lineWidth=1.5;g.strokeRect(4,4,w-8,h-8);
  g.fillStyle='#e4ca89';g.textBaseline='middle';g.textAlign='center';
  g.font='bold '+Math.round(h*.28)+'px Georgia';g.fillText('Millstadt',w/2,h*.34,w-16);
  g.font='bold '+Math.round(h*.2)+'px Georgia';g.fillText('HISTORY MUSEUM',w/2,h*.7,w-16);
}
function pushArt(g,w,h){
  g.fillStyle='#f5f5e9';g.textBaseline='middle';g.textAlign='center';
  g.font='bold '+Math.round(h*.28)+'px Arial';g.fillText('PUSH',w/2,h/2,w-6);
}
function atm24Art(g,w,h){
  dogwood(g,w*.5,h*.29,h*.2,'#f3f5e9');
  g.fillStyle='#f3f5e9';g.textBaseline='middle';g.textAlign='center';
  g.font='bold '+Math.round(h*.24)+'px Arial';g.fillText('24 HOUR ATM',w*.5,h*.76,w*.9);
}
function accessibleArt(g,w,h){
  g.strokeStyle='#e7f0ef';g.fillStyle='#e7f0ef';g.lineWidth=w*.055;
  const x=w*.5,y=h*.38;
  g.beginPath();g.arc(x-.12*w,y+.17*h,.19*w,.1,PI*1.82);g.stroke();
  g.beginPath();g.arc(x-.055*w,y-.15*h,.055*w,0,2*PI);g.fill();
  g.beginPath();g.moveTo(x-.055*w,y-.04*h);g.lineTo(x-.055*w,y+.12*h);g.lineTo(x+.12*w,y+.12*h);g.lineTo(x+.22*w,y+.25*h);g.stroke();
  g.beginPath();g.moveTo(x-.055*w,y+.02*h);g.lineTo(x+.13*w,y+.02*h);g.stroke();
  g.font='bold '+Math.round(h*.105)+'px Arial';g.textAlign='center';g.textBaseline='middle';
  g.fillText('ACCESSIBLE',w*.5,h*.78,w*.9);g.fillText('PARKING',w*.5,h*.9,w*.9);
}
function bench(a,x,y,z,yaw){
  const q=plane(a,x,y,z,yaw);
  for(const u of [-.58,.58]){
    q.box(u,.24,.22,.065,.48,.07,C.black);q.box(u,.24,-.2,.065,.48,.07,C.black);
    q.box(u,.49,.02,.065,.08,.62,C.black);q.box(u,.75,-.21,.055,.62,.06,C.black);
  }
  for(let v=-.2;v<=.25;v+=.09)q.box(0,.5,v,1.46,.055,.065,0xb9bdb7);
  for(let v=.65;v<1.01;v+=.11)q.box(0,v,-.22,1.42,.07,.045,0xb9bdb7);
}
function drawEast(f){
  const {w=21.04,d=16.16,h=4.78}=f,x=w/2,base=f.ground(x,-8.18);
  // Overlay only the east elevation; the historic south wing is preserved.
  f.box(x+.017,base+h/2,-d/2,.035,h,d,C.brick,'brick');
  brickSkin(f,x+.039,base,-d/2,d,h,HALF);
  f.box(x+.055,base+h-.18,-d/2,.075,.13,d,C.brickDark,'brick');
  f.box(x+.08,base+h-.46,-d/2,.12,.07,d,C.brickLight,'brick');
  f.box(x+.035,base+h+.045,-d/2,.15,.09,d+.08,0xbfc4ba);
  for(const [near,far] of [[-5.71,0],[-d,-10.29]]){
    const length=far-near,center=(near+far)/2;
    f.box(x-.093,base+h+.307,center,.325,.483,length,C.brick,'brick');
    f.box(x-.093,base+h+.575,center,.4,.113,length+.07,0xbfc4ba);
    f.box(x+.076,base+h+.416,center,.025,.058,length,C.brickDark);
  }
  const wall=plane(f,x+.055,base,-8.18,HALF);
  wall.box(0,1.52,.018,6.68,3.04,.08,C.black);
  wall.window(0,1.5,.073,5.62,2.84,4,2,0x333b39);
  doorSet(f,x+.17,base,-8.18,1.84,2.5,HALF,0x303b37,false);
  for(const z of [-4.59,-11.62]){
    const q=plane(f,x+.087,base,z,HALF);
    q.box(0,1.34,.035,1.06,2.68,.07,C.black);
    q.window(0,1.79,.084,.68,1.02,1,1,C.black);
    q.box(-.34,1.08,.13,.045,.055,.042,C.steel);
  }
  f.box(x+1.31,base+.065,-8.18,2.96,.13,8.5,C.concrete);
  f.box(x+1.29,base+3.16,-8.18,2.95,.11,8.48,C.shadow);
  cornice(f,x+1.29,base+3.43,-8.18,2.91,8.42,true);
  // Inner roof and shallow parapet recess follow the two front photographs.
  f.box(x+.23,base+3.92,-8.18,.45,.45,8.2,0x37403d);
  f.box(x+.25,base+4.16,-8.18,.54,.065,8.24,C.steel);
  for(const z of porchZ)column(f,x+2.37,base,z,3.15);
  for(const z of postZ)post(f,x+2.68,base,z,.083,1.53,C.yellow);
  // Cornice return ends carry the same square dentils as the long face.
  for(const z of [-12.39,-3.97])for(let u=.13;u<2.75;u+=.27)
    f.box(x+u,base+3.35,z,.13,.17,.105,C.cream);
  bench(f,x+.64,base,-6.87,HALF);
  for(const z of [-5.9,-10.6])sconce(f,x+.09,base+2.87,z,HALF);
  f.sign('Millstadt\nHISTORY MUSEUM',x+.1,base+2.92,-2.14,1.72,.74,C.black,0xe4ca89,HALF,{art:museumArt,artWidth:192});
  f.box(x+.26,base+3.46,-2.14,.48,.07,.07,C.black);
  f.box(x+.47,base+3.37,-2.14,.24,.11,.33,C.black);
  f.box(x+.12,base+1.36,-3.34,.1,.61,.43,C.steel);
}

function drawNorth(a){
  const y=a.ground(46,-26.8),z=-25.55;
  a.box(46.195,y+2.39,z-.024,36.59,4.78,.05,C.brick,'brick');
  brickSkin(a,46.195,y,z-.054,36.59,4.78,PI);
  a.box(46.195,y+4.47,z-.055,36.59,.075,.09,C.brickDark,'brick');
  a.box(46.195,y+4.79,z,36.66,.1,.19,0xbfc4ba);
  a.box(46.45,y+.065,-26.91,37.1,.13,2.83,C.concrete);
  // The pavement turns the corner while the blank brick corner stays exposed.
  a.box(66.08,a.ground(66.08,-24.6)+.057,-24.6,3.18,.115,7.22,C.concrete);
  a.box(46.45,y+3.16,-26.59,36.96,.11,2.63,C.shadow);
  cornice(a,46.45,y+3.43,-26.59,36.96,2.63,true);
  for(const x of columns)column(a,x,y,-27.5,3.15);
  for(const x of [60,55,50]){
    a.window(x,y+1.94,z-.046,1.1,1.94,2,2,C.trim,PI,true);
    a.box(x,y+3.01,z-.073,1.28,.13,.12,C.cream);
  }
  const entry=38.0;
  const q=plane(a,entry,y,z-.08,PI);
  q.box(0,1.5,.012,3.17,3.02,.035,0x293b38);
  doorSet(a,entry,y,z-.145,2.08,2.27,PI,C.steel,true);
  for(const u of [-1.27,1.27])q.window(u,1.16,.09,.34,2.27,1,1,C.steel);
  a.box(entry,y+.021,-26.11,2.33,.025,.72,0x303d37);
  for(const x of [36.68,40.12])post(a,x,y,-27.84,.087,.98,C.white);
  for(const x of [36.12,40.47])sconce(a,x,y+2.42,z-.05,PI);
  const push=plane(a,35.83,y,z-.07,PI);
  push.box(0,1.13,.045,.18,.18,.06,C.steel);
  push.sign('PUSH',0,1.13,.081,.14,.10,0x829b9c,C.white,{art:pushArt,artWidth:48});
  solidDoor(a,29.45,y,z-.055,PI,.94,2.18);
  a.box(30.35,y+1.24,z-.085,.4,.67,.08,C.steel);
  for(const i of [2,4])a.sign('Accessible Parking',columns[i],y+1.79,-27.65,.37,.53,C.blue,C.white,PI,{art:accessibleArt,artWidth:64});
  for(const x of [57.8,35.3]){
    a.line([x+.165,y+.16,-27.52],[x+.165,y+3.44,-27.52],.07,C.trim);
    a.line([x+.165,y+.16,-27.52],[x+.165,y+.065,-27.8],.075,C.trim);
  }
  curb(a,[[28.6,-28.33],[35.7,-28.33],[36.1,-28.62],[36.65,-28.78],[39.8,-28.78],[40.36,-28.6],[40.78,-28.33],[41.6,-28.33]]);
  curb(a,[[43.1,-28.33],[52.55,-28.33]]);
  curb(a,[[54.05,-28.33],[64.6,-28.33],[67.67,-28.33],[67.67,-23.25]]);
  // Access aisle ramps are low sloped faces with no wall across the opening.
  for(const x of [42.35,53.3]){
    const b=a.ground(x,-28.85);
    a.face([[x-.72,b+.02,-29.3],[x+.72,b+.02,-29.3],[x+.72,b+.13,-28.33],[x-.72,b+.13,-28.33]],C.concrete);
  }
  // Faded bays and accessible hatching occupy the existing north apron only.
  for(const x of [44.3,48.8,53.3,57.8,62.2])groundLine(a,[x,-28.65],[x,-33.8],.045,0xc9b856);
  for(let z=-29;z>-33.8;z-=.75)groundLine(a,[40.8,z],[43.9,z-.65],.044,0xcbb95b);
  for(const x of [45.7,55.4]){
    const b=a.ground(x,-29.05);
    a.box(x,b+.10,-29.05,1.52,.18,.18,0xd6d6c5);
  }
  // Rear brick continuation, already present in the current map model.
  const by=a.ground(18.01,-22.62);
  a.box(18.01,by+2.32,-22.62,19.78,4.64,5.86,C.brick,'brick');
  a.box(18.01,by+4.65,-22.62,19.9,.11,6.0,0xbfc4ba);
  a.box(18.01,by+4.41,-25.58,19.78,.09,.12,C.brickDark,'brick');
  a.window(24.12,by+1.91,-25.62,2.5,1.72,3,2,C.trim,PI,true);
}

function driveCanopy(a){
  const x=18.73,z=-32.08,y=a.ground(x,z),w=11.55,d=13.79;
  a.box(x,y+4.075,z,w,.51,d,C.cream);
  a.box(x,y+4.37,z,w+.21,.13,d+.21,C.trim);
  a.box(x,y+4.25,z,w+.10,.08,d+.10,0xf1f0e3);
  a.box(x,y+3.87,z,w+.075,.09,d+.075,C.trim);
  // Ceiling grid and lights, all batched rather than individual mesh objects.
  for(let X=x-w/2+.38;X<x+w/2;X+=1.15)a.box(X,y+3.814,z,.012,.014,d-.08,0xa8afa5);
  for(let Z=z-d/2+.38;Z<z+d/2;Z+=1.15)a.box(x,y+3.813,Z,w-.08,.014,.012,0xa8afa5);
  for(const X of [15.8,21.5])for(const Z of [-27.6,-31.7,-35.8])a.box(X,y+3.805,Z,.61,.025,.61,0xe2e5d2);
  for(const row of islandZ){
    a.box(18.73,a.ground(18.73,row)+.095,row,11.9,.19,.48,C.concrete);
    for(const side of [-1,1])curb(a,[[12.78,row+side*.27],[24.68,row+side*.27]],.18,.075,C.yellow);
    for(const X of [12.76,24.7]){
      const b=a.ground(X,row);
      post(a,X,b,row,.27,.18,C.yellow,12);
    }
    for(const X of [14.13,23.33]){
      a.box(X,y+1.95,row,.31,3.9,.31,C.trim);
      a.box(X,y+.15,row,.43,.3,.43,C.cream);
      a.box(X,y+3.67,row,.44,.24,.44,C.cream);
    }
    for(const X of [13.26,24.18])post(a,X,a.ground(X,row)+.12,row,.085,.96,C.white);
    // Static teller terminals and slender tube/service pedestals.
    a.box(18.48,y+.84,row-.12,.48,1.46,.26,0x455350);
    a.box(18.48,y+1.37,row-.27,.41,.37,.06,0xb5c0ba);
    a.box(18.48,y+1.4,row-.309,.26,.18,.019,0x233b3d);
    a.box(18.48,y+.99,row-.302,.22,.12,.045,0xc2cbc3);
    a.line([18.87,y+.24,row],[18.87,y+3.76,row],.075,C.steel);
  }
  for(const side of [-1,1])a.sign('Central Bank photo canopy',x+side*(w/2+.066),y+4.08,z,3.36,.42,C.cream,C.teal,side*HALF,{art:bankArt,artWidth:256,painted:true});
}

function atmKiosk(a){
  const x=18.25,z=-44.575,y=a.ground(x,z),w=4.4,d=3.65,h=3.18;
  a.box(x,y+.085,z,4.9,.17,4.12,C.curb);
  a.box(x,y+h/2,z,w,h,d,C.brick,'brick');
  brickSkin(a,x,y,z-d/2-.012,w,h,PI);
  brickSkin(a,x+w/2+.012,y,z,d,h,HALF);
  a.box(17.71,y+3.23,z,6.13,.16,4.4,C.trim);
  a.box(17.71,y+3.35,z,6.2,.13,4.48,C.roof);
  a.box(17.71,y+3.17,z,6.17,.09,4.45,C.cream);
  // Visible white soffit boards beneath the canopy, not a flat photo plane.
  for(let X=14.77;X<20.72;X+=.17)a.box(X,y+3.142,z,.011,.008,4.34,0xaeb7aa);
  for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2])for(let k=0;k<10;k++){
    const color=k%3===0?C.brickDark:C.brick;
    a.box(X+(X<x?.135:-.135),y+.18+k*.29,Z+(Z<z?.145:-.145),.36,.14,.38,color,'brick');
  }
  // Site layout places the ATM on the north face and the service door east.
  const faceZ=z-d/2-.045,atmX=17.5,q=plane(a,atmX,y,faceZ,PI);
  q.box(0,1.5,.025,1.99,2.93,.08,C.teal);
  q.sign('Central Bank ATM branding',0,2.63,.073,1.86,.59,C.teal,C.white,{art:atmArt,artWidth:224,painted:true});
  q.box(0,1.29,.13,1.02,1.75,.2,C.steel);
  q.box(0,1.3,.244,.86,1.51,.035,0x344745);
  q.box(-.135,1.48,.268,.5,.64,.025,0x627e81);
  q.box(-.135,1.5,.284,.43,.5,.012,0x819997);
  q.sign('Central Bank ATM display',0,2.03,.265,.83,.21,0x387b6a,C.white,{art:atmArt,artWidth:96});
  for(const v of [1.65,1.47,1.29])q.box(.275,v,.286,.08,.025,.021,0xc2c9bb);
  q.box(.253,1.03,.286,.24,.25,.025,C.steel);
  for(let r=0;r<4;r++)for(let c=0;c<3;c++)q.box(.18+c*.068,1.11-r*.06,.305,.043,.033,.009,0x5c6865);
  q.box(-.08,.74,.285,.52,.11,.04,0x1f302f);
  q.box(-.08,.678,.308,.48,.022,.06,C.steel);
  q.box(.285,1.83,.29,.1,.025,.035,0x72b78c);
  // Night box to the left when facing the north ATM elevation.
  const b=plane(a,19.18,y,faceZ,PI);
  b.box(0,1.23,.06,.78,1.01,.13,C.steel);
  b.box(0,1.23,.14,.65,.86,.035,0x455952);
  b.box(0,1.24,.165,.53,.71,.017,0x81938a);
  b.box(0,1.78,.14,.88,.055,.17,C.steel);
  b.box(0,1.48,.179,.43,.024,.02,0xbdc8ba);
  solidDoor(a,x+w/2+.044,y,z-.12,HALF,1.03,2.18);
  const end=plane(a,x+w/2+.1,y,z-.12,HALF);
  end.box(0,2.67,.12,1.58,.74,.25,0x315e55);
  end.sign('24 HOUR ATM',0,2.67,.255,1.43,.65,C.teal,C.white,{art:atm24Art,artWidth:128});
  sconce(a,20.0,y+2.68,faceZ,PI);
  // Photo-supported exterior fixture housing; purely visual scenery.
  a.box(19.2,y+2.92,faceZ-.24,.39,.14,.14,0xc8cfbf,'plain',-.2);
  a.box(19.2,y+2.77,faceZ-.11,.055,.28,.055,C.steel);
  a.box(19.2,y+2.91,faceZ-.32,.13,.08,.025,0x43584f);
  for(const [X,Z] of [[16.12,-46.98],[20.38,-46.53],[21.12,-43.18],[21.12,-45.92]])post(a,X,a.ground(X,Z),Z,.085,1.02,C.white);
}

function lantern(a,x,y,z){
  a.box(x,y,z,.38,.48,.38,0xcfd0b8);
  for(const u of [-.2,.2])for(const v of [-.2,.2])a.box(x+u,y,z+v,.034,.52,.034,C.black);
  a.box(x,y-.25,z,.43,.05,.43,C.black);
  a.box(x,y+.26,z,.48,.05,.48,C.black);
  const p=[[x-.28,y+.28,z-.28],[x+.28,y+.28,z-.28],[x+.28,y+.28,z+.28],[x-.28,y+.28,z+.28]];
  for(let i=0;i<4;i++)a.face([p[i],p[(i+1)%4],[x,y+.44,z]],C.black);
}
function siteLamp(a,x,z,twin=false,decorative=false){
  const y=a.ground(x,z),h=decorative?4.35:7.2;
  post(a,x,y,z,decorative?.075:.068,h,decorative?0x667165:C.steel,10);
  post(a,x,y,z,.22,.32,decorative?C.curb:C.yellow,12);
  if(decorative){
    for(const k of [-1,1]){
      a.line([x,y+h-.15,z],[x+k*.58,y+h+.02,z],.06,0x667165);
      lantern(a,x+k*.58,y+h-.18,z);
    }
  }else for(const k of twin?[-1,1]:[1]){
    a.line([x,y+h-.43,z],[x+k*.7,y+h+.03,z],.065,C.steel);
    a.line([x+k*.7,y+h+.03,z],[x+k*1.35,y+h+.12,z],.065,C.steel);
    a.box(x+k*1.4,y+h+.08,z,.48,.13,.23,0x939f98);
    a.box(x+k*1.4,y+h+.006,z,.38,.025,.15,0xd5d9c7);
  }
}
function exitPlanter(a){
  const x=10.84,z=-38.75,y=a.ground(x,z);
  a.box(x,y+.085,z,1.45,.17,1.26,C.curb);
  a.box(x,y+.18,z,1.25,.035,1.06,C.soil);
  for(const [X,Z,r] of [[10.48,-38.73,.28],[11.14,-38.97,.3]]){
    const p=(i,rad,v)=>[X+rad*Math.cos(i*PI/4),y+v,Z+rad*Math.sin(i*PI/4)];
    for(let i=0;i<8;i++){
      a.face([p(i,r*.8,.2),p(i+1,r*.8,.2),p(i+1,r,.46),p(i,r,.46)],shade(C.leaf,.85+i*.025));
      a.face([p(i,r,.46),p(i+1,r,.46),p(i+1,r*.53,.67),p(i,r*.53,.67)],C.leaf);
      a.face([p(i,r*.53,.67),p(i+1,r*.53,.67),[X,y+.72,Z]],0x6b7855);
    }
  }
}
function apron(a){
  // Existing site paving is retained. Fine joints and stalls add photo detail.
  for(const x of [68.7,73.2,77.7])groundLine(a,[x,-11.5],[x,-31],.017,0x777c71);
  for(const z of [-13,-18,-23,-28])groundLine(a,[67.8,z],[81.8,z],.019,0x777c71);
  for(const z of [-13.3,-17.6,-21.9]){
    groundLine(a,[68.1,z],[73.3,z],.045,0xc8ad4b);
    a.box(68.35,a.ground(68.35,z-.7)+.11,z-.7,.19,.2,1.44,0xd1d0bc);
  }
  for(let z=-22.2;z>-26;z-=.65)groundLine(a,[68.1,z],[70.2,z-.55],.042,0xc7af51);
  // Short irregular cracks: kept in the concrete apron, away from lane centers.
  for(const path of [[[75,-17],[73.8,-17.3],[72.9,-17.12],[71.8,-17.55]],[[78,-24],[76.8,-23.6],[75.5,-23.8]],[[70.8,-29.8],[71.2,-28.8],[70.9,-28.2]]])
    for(let i=1;i<path.length;i++)groundLine(a,path[i-1],path[i],.03,0x666c63);
}
function drawSite(a){
  drawNorth(a);driveCanopy(a);atmKiosk(a);apron(a);
  siteLamp(a,10.84,-38.96,true,true);
  siteLamp(a,33.50,-43.07,false,false);
  siteLamp(a,53.2,-43.22,true,false);
  exitPlanter(a);
}
function rect(x,z,w,d=w){return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];}
function circle(x,z,r,n=8){return Array.from({length:n},(_,i)=>[x+r*Math.cos(2*PI*i/n),z+r*Math.sin(2*PI*i/n)]);}
// Only genuine new solid furniture. Existing roof/island/ATM footprints remain
// in the caller; no collision polygon covers an open drive-through lane.
const obstacles=[
  ...columns.map(x=>rect(x,-27.5,.43)),
  ...porchZ.map(z=>rect(66.86,-9.39+z,.43)),
  ...postZ.map(z=>circle(67.17,-9.39+z,.093)),
  ...[[36.68,-27.84],[40.12,-27.84],[16.12,-46.98],[20.38,-46.53],[21.12,-43.18],[21.12,-45.92]].map(([x,z])=>circle(x,z,.1)),
  ...islandZ.flatMap(z=>[14.13,23.33].map(x=>rect(x,z,.44))),
  ...[[10.84,-38.96],[33.50,-43.07],[53.2,-43.22]].map(([x,z])=>circle(x,z,.22)),
  rect(65.13,-16.26,.62,1.46),rect(10.84,-38.75,1.45,1.26)
];
const evidence={
  provenance:'Owner photographs; dimensions fitted to the existing game footprint. Unseen architecture is not asserted.',
  files:[
    {file:'IMG_2460.jpeg',observed:'Parking facade, four square columns, five cylindrical yellow bollards, blank brick corner and stepped parapet.'},
    {file:'IMG_2462.jpeg',observed:'Front porch dentils, entrance framing, bench, parking stripes and pale wheel stops.'},
    {file:'IMG_2464.jpeg',observed:'Eight long-side columns, three tall windows, two accessible signs, three drive-through lanes and separate ATM kiosk.'},
    {file:'IMG_2468.jpeg',observed:'Silver double entrance, white bollards, gutter/downspout, curved yellow curb and white service door.'},
    {file:'IMG_2470.jpeg',observed:'Recessed double doors and transom, mat, wall fixtures, push pad and entrance curb.'},
    {file:'IMG_2478.jpeg',observed:'ATM kiosk white end door, projecting 24 HOUR ATM sign, soffit and white cylindrical bollards.'},
    {file:'IMG_2479.jpeg',observed:'Teal ATM panel, Central Bank wordmark, dogwood mark, tagline and adjacent silver night box.'},
    {file:'IMG_2483.jpeg',observed:'Brick running bond and projecting corner courses, soffit boards and static exterior fixtures.'},
    {file:'IMG_2490.jpeg',observed:'Drive-through exit, yellow curbs, planting islands, curb ramps and twin lantern.'},
    {file:'IMG_2491.jpeg',observed:'Canopy fascia and signage, support layout, yellow island ends and adjoining masonry.'}
  ],
  counts:{frontColumns:4,frontYellowBollards:5,longSideColumns:8,longSideWindows:3,driveThroughLanes:3},
  siteCoordinates:{units:'metres; x east, z south',canopy:[18.73,-32.08,11.55,13.79],atm:[18.25,-44.575,4.4,3.65],atmFace:'north',serviceDoor:'east'},
  limitations:['No interior modeled.','Absolute dimensions are estimates, fitted to existing map geometry.','No photographic background or car reflections are baked into the scene.','Rear occluded structures are not interpreted as an additional bank story.']
};
export const bankPhoto={drawEast,drawSite,brandSign,obstacles,evidence};
