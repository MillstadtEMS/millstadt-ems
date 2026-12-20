// Rott N' K9, 115 E Washington St, Millstadt.
// Model fit to seven owner reference photographs; metres, front faces south.
// Existing building 1358 (7.32 x 23.77 m) and approach 52/53 retained.
function rottK9Exterior(t) {
  const {w,d,box,face,panel,line,window:win,sign,ground}=t;
  const white=0xe2e4d8, trim=0xeff0e5, sill=0xc8c9be, cream=0xc1bca5,
    brick=0x704535, dark=0x292d2c, worn=0x414341, black=0x202624, roof=0x353735;
  const L=w/2, bottom=Math.min(-.35,ground(0,0)-.18);
  // Front built with genuine inset opening bands; glass and shutters are not a photo plane.
  function wall(x1,x2,y1,y2,z=0,mat=white,finish="stucco"){
    if(x2>x1&&y2>y1)panel([[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]],mat,finish);
  }
  const doorW=1.09, doorH=2.39, wc=1.98, ww=1.40, wb=1.40, wt=2.77;
  wall(-L,L,bottom,.08);wall(-L,L,wt,5.10);wall(-L,-doorW/2,.08,wb);
  wall(doorW/2,L,.08,wb);
  for(const j of [-1,1]){
    const a=j*wc-ww/2,b=j*wc+ww/2;
    if(j<0){wall(-L,a,wb,wt);wall(b,-doorW/2,wb,wt);}
    else{wall(doorW/2,a,wb,wt);wall(b,L,wb,wt);}
  }
  wall(-doorW/2,doorW/2,doorH,wt);
  // Dark recessed glazing and aluminium door frame, lower horizontal reflection strips.
  box(0,doorH/2,-.105,doorW+.06,doorH,.12,0x181f20);
  box(0,doorH/2,-.027,doorW-.13,doorH-.13,.02,0x26383e,"glass");
  for(const x of [-doorW/2+.04,doorW/2-.04])box(x,doorH/2,.015,.065,doorH,.065,0xc4c7bb);
  for(const y of [.04,doorH-.035,1.13])box(0,y,.019,doorW,.055,.055,0xe0e1d4);
  box(.43,1.04,.052,.035,.28,.05,0xbfc4b9);
  box(0,.07,.065,doorW+.12,.07,.21,sill);
  // Painted masonry door reveal.
  for(const x of [-doorW/2-.07,doorW/2+.07])box(x,doorH/2,.028,.115,doorH+.10,.12,trim);
  box(0,doorH+.07,.03,doorW+.25,.13,.12,trim);
  sign("Rott N' K9 door hours",0,1.55,.035,.53,.58,0x202623,0xe3be64,0,{painted:true,artWidth:104,art(ctx,W,H){
    ctx.fillStyle="#1d2928";ctx.fillRect(0,0,W,H);ctx.strokeStyle="#dbb85d";ctx.lineWidth=2;ctx.strokeRect(3,4,W-6,H-8);
    ctx.fillStyle="#e8c56b";ctx.textAlign="center";ctx.font="bold 15px Arial";ctx.fillText("HOURS",W/2,20);
    // Fine print unreadable in references: do not invent actual business hours.
    for(let i=0;i<5;i++){ctx.fillRect(W*.26,31+i*10,W*.48,1.5);}
    ctx.font="bold 8px Arial";ctx.fillText("ROTT N’ K9",W/2,H-10);
  }});
  box(-.73,1.01,.085,.28,.31,.12,black);
  sign("115",-.73,1.055,.15,.19,.15,black,0xffffff,0,{painted:true,artWidth:80});
  // Two outward-tilting, two-leaf dark wooden shutters, each with real louvers.
  for(const j of [-1,1]){
    const x=j*wc;
    box(x,(wb+wt)/2,-.06,ww,wt-wb,.06,0x202b2c,"glass");
    for(const side of [-1,1])box(x+side*(ww/2+.025),(wb+wt)/2,.017,.105,wt-wb+.18,.08,trim);
    box(x,wt+.045,.014,ww+.18,.10,.08,trim);
    box(x,wb-.065,.09,ww+.18,.10,.24,sill);
    const yt=wt-.035,yb=wb+.055,zt=.095,zb=.35;
    const blade=(xx,yy)=>zt+(yt-yy)/(yt-yb)*(zb-zt);
    for(const side of [-1,1]){
      const cx=x+side*.345, span=.64;
      face([[cx-span/2,yb,zb-.02],[cx+span/2,yb,zb-.02],[cx+span/2,yt,zt-.02],[cx-span/2,yt,zt-.02]],dark);
      for(const edge of [-1,1])line([cx+edge*span/2,yb,zb],[cx+edge*span/2,yt,zt],.077,worn);
      for(let k=0;k<9;k++){
        const y=yb+.065+k*(yt-yb-.11)/8,z=blade(cx,y);
        face([[cx-span/2+.035,y-.047,z+.046],[cx+span/2-.035,y-.047,z+.046],[cx+span/2-.035,y+.055,z+.002],[cx-span/2+.035,y+.055,z+.002]],k%3===0?0x484a46:0x333734);
      }
      for(const y of [yb,yt])line([cx-span/2,y,blade(cx,y)],[cx+span/2,y,blade(cx,y)],.084,worn);
    }
  }
  // Classical white painted brick piers, pilaster moulding, entablature and high parapet.
  for(const j of [-1,1]){
    const x=j*(L-.47);
    box(x,2.1,.035,.76,4.18,.18,white,"brick");
    box(x,2.15,.155,.48,3.12,.12,trim);
    for(const q of [-1,1])box(x+q*.22,2.16,.23,.055,3.11,.045,0xd8dacf);
    box(x,.24,.08,.91,.48,.22,white,"brick");
    box(x,.53,.11,.83,.13,.26,trim);
    box(x,3.70,.13,.78,.13,.30,trim);
    box(x,3.82,.10,.83,.09,.24,sill);
    box(x,4.06,.075,.88,.43,.18,white,"brick");
    box(j*(L-.15),4.83,-.06,.32,.73,.30,white,"brick");
    box(j*(L-.15),5.16,-.06,.39,.19,.41,cream);
  }
  box(0,3.92,.055,w-.84,.18,.19,trim);
  box(0,4.43,.055,w+.22,.16,.34,trim);
  box(0,4.55,.02,w+.13,.085,.24,cream);
  box(0,4.64,-.035,w-.55,.08,.13,0xb0aa90);
  box(0,5.035,-.015,w-.28,.13,.28,trim);
  box(0,5.09,-.09,w-.19,.06,.16,0xc4c5b8);
  // Circular cream dog emblem on its black rectangular backing.
  box(0,3.22,.056,1.84,.69,.07,black);
  const cy=3.23,rad=.51;
  function disk(z,R,col){
    for(let k=0;k<36;k++){let a=k*Math.PI/18,b=(k+1)*Math.PI/18;
      face([[0,cy,z],[Math.cos(a)*R,cy+Math.sin(a)*R,z],[Math.cos(b)*R,cy+Math.sin(b)*R,z]],col);}
  }
  disk(.102,rad+.035,0x292c27);disk(.122,rad,0xf1eedc);
  sign("ROTT N’ K9 • circular logo artwork",0,cy,.126,.72,.72,0xf1eedc,0x2b2c24,0,{painted:true,artWidth:174,art(ctx,W,H){
    ctx.fillStyle="#f1eedc";ctx.fillRect(0,0,W,H);const S=W/174;ctx.save();ctx.scale(S,H/174);
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 18px Georgia";ctx.lineWidth=1.6;
    const word="ROTT N’ K9";for(let i=0;i<word.length;i++){const a=-1.14+i*2.28/(word.length-1);ctx.save();ctx.translate(87+64*Math.sin(a),73-61*Math.cos(a));ctx.rotate(a);ctx.strokeStyle="#745029";ctx.strokeText(word[i],0,0);ctx.fillStyle="#d69c42";ctx.fillText(word[i],0,0);ctx.restore();}
    // Hand-drawn Rottweiler profile, ivory negative spaces and dark coat.
    function shape(col,points){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fill();}
    shape("#252722",[[108,134],[101,118],[120,109],[124,84],[114,58],[101,52],[76,54],[63,65],[52,83],[42,87],[47,99],[66,105],[76,115],[72,139],[89,151],[97,135]]);
    shape("#f1eedc",[[56,78],[64,67],[75,60],[91,58],[79,70],[73,84],[55,86],[46,90],[51,97],[73,95],[85,103],[74,108],[58,103],[72,114],[88,115],[98,108],[91,122],[81,129],[80,138],[87,145],[92,129],[106,127],[109,117],[99,106],[108,94],[105,79],[95,67],[105,61],[114,73],[116,89],[110,102],[124,97],[120,113],[104,121],[111,137],[100,136],[90,153],[77,142],[70,139],[76,119],[63,110]]);
    shape("#242722",[[70,75],[80,70],[90,75],[85,78],[75,79]]);shape("#252722",[[46,86],[57,85],[60,90],[54,93],[46,91]]);
    ctx.fillStyle="#a66c39";ctx.font="bold 12px Georgia";ctx.fillText("EST. 2024",87,160);ctx.restore();
  }});
  // Long dark red-brown masonry on west and east; stepped parapet follows photos.
  // Rear two west windows are narrower and contain inserts/AC units.
  const segments=[[0,5.45,4.99],[5.45,12.7,4.75],[12.7,19.25,4.46],[19.25,d,4.24]];
  for(const j of [-1,1]){
    const x=j*L;
    for(const [a,b,h] of segments){
      panel([[x,bottom,-a],[x,bottom,-b],[x,h,-b],[x,h,-a]],brick,"brick");
      box(x,h-.025,-(a+b)/2,.12,.11,b-a+.03,0x59483d,"brick");
    }
    for(let k=1;k<segments.length;k++){const a=segments[k][0];box(x,(segments[k-1][2]+segments[k][2])/2,-a,.14,segments[k-1][2]-segments[k][2],.11,brick,"brick");}
    // White painted front return and brick foundation vents.
    box(x,2.27,-.11,.11,4.57,.30,white,"brick");
    for(const z of [-3.6,-7.6,-11.4,-15.24,-18.4,-21.1]){
      const y=.23;box(x+j*.045,y,z,.09,.15,.24,0xa6ab9b);
    }
  }
  // Six arched west-side window heads, stone sills, sash and two window ACs.
  const yaw=-Math.PI/2, xx=-L-.015;
  for(const [i,z] of [-3.35,-7.74,-11.74,-15.4,-18.58,-20.56].entries()){
    const W=i>3?.63:.86,H=i>3?1.63:1.93,y=i>3?1.84:2.08;
    win(xx,y,z,W,H,1,2,0xc9cfc3,yaw,true);
    const top=y+H/2, r=W/2+.08;
    // Sampling shallow arch in true brick voussoir geometry.
    for(let k=0;k<11;k++){
      const a=k*Math.PI/11,b=(k+1)*Math.PI/11;
      face([[xx-.085,top+.16*Math.sin(a),z+r*Math.cos(a)],[xx-.085,top+.16*Math.sin(b),z+r*Math.cos(b)],[xx-.085,top+.16*Math.sin(b)+.075,z+(r+.08)*Math.cos(b)],[xx-.085,top+.16*Math.sin(a)+.075,z+(r+.08)*Math.cos(a)]],k%2?0x835443:0x714736,"brick");
    }
    box(xx-.075,y-H/2-.055,z,.18,.12,W+.16,0xb7b8ac);
    if([1,4,5].includes(i)){
      box(xx-.16,y-H/2+.24,z,.28,.36,W*.72,0xb4b9b2,"metal");
      for(let k=0;k<5;k++)box(xx-.31,y-H/2+.135+k*.047,z,.025,.022,W*.59,0x737c76);
    }
  }
  // Roof is low and flat behind the historic false front; no fabricated rear-door detail.
  panel([[-L,bottom,-d],[L,bottom,-d],[L,4.24,-d],[-L,4.24,-d]],brick,"brick");
  panel([[-L,4.02,-d],[L,4.02,-d],[L,4.52,-.10],[-L,4.52,-.10]],roof,"roof");
  // Seven pots, two clipped round shrubs and winter stems based on photos.
  function pot(x,z,r,h,col,kind){
    const y=ground(x,z)+.020, n=12;
    function ring(R,Y,k){let a=k*Math.PI*2/n;return[x+Math.cos(a)*R,Y,z+Math.sin(a)*R];}
    for(let k=0;k<n;k++){
      face([ring(r*.72,y,k),ring(r*.72,y,k+1),ring(r,y+h,k+1),ring(r,y+h,k)],col);
      face([ring(r,y+h,k),ring(r,y+h,k+1),ring(r*.83,y+h+.055,k+1),ring(r*.83,y+h+.055,k)],col);
      face([[x,y+h+.02,z],ring(r*.83,y+h+.02,k),ring(r*.83,y+h+.02,k+1)],0x4b4133);
    }
    if(kind==="round"){
      const R=r*1.42,cy=y+h+R*.67;
      for(let j=0;j<8;j++)for(let k=0;k<12;k++){
        let f=(j,k)=>{let a=j*Math.PI/8,b=k*Math.PI/6;return[x+R*Math.sin(a)*Math.cos(b),cy+R*.86*Math.cos(a),z+R*Math.sin(a)*Math.sin(b)]};
        face([f(j,k),f(j,k+1),f(j+1,k+1),f(j+1,k)],(j+k)%3?0x56553c:0x676448);
      }
    }else for(let k=0;k<9;k++){
      const a=k*2.399,dx=Math.cos(a)*r*.52,dz=Math.sin(a)*r*.52,ht=.15+(k%4)*.12;
      line([x+dx*.35,y+h,z+dz*.35],[x+dx,y+h+ht,z+dz],.022,kind==="dry"?0xa49167:0x777d50);
      if(kind==="dry")line([x+dx,y+h+ht,z+dz],[x+dx+.12,y+h+ht-.055,z+dz+.06],.022,0xb5a278);
    }
  }
  pot(-2.49,.48,.30,.43,0x568f89,"stems");
  pot(-2.04,.60,.20,.26,0x373b33,"stems");
  pot(-1.67,.40,.23,.31,0x5b9893,"stems");
  pot(-1.20,.52,.27,.29,0x3b3931,"round");
  pot(1.21,.52,.27,.29,0x3b3931,"round");
  pot(1.77,.50,.25,.34,0x60988f,"stems");
  pot(2.20,.72,.19,.27,0x675747,"stems");
  pot(2.51,.43,.30,.42,0x60948f,"dry");
  // Small painted wooden Rottweiler cutout beside left planter (not a live dog).
  const dx=-2.88,dz=.39,dy=ground(dx,dz)+.02;
  function dogPoly(c,ps){for(let k=1;k<ps.length-1;k++)face([[dx+ps[0][0],dy+ps[0][1],dz],[dx+ps[k][0],dy+ps[k][1],dz],[dx+ps[k+1][0],dy+ps[k+1][1],dz]],c);}
  dogPoly(0x292c25,[[-.15,0],[.15,0],[.22,.54],[.33,.48],[.26,.72],[.11,.76],[-.02,.84],[-.14,.73]]);
  dogPoly(0x252922,[[-.20,.74],[-.23,.91],[-.14,1.05],[.09,1.05],[.18,.92],[.15,.76],[0,.69]]);
  dogPoly(0xad7c3c,[[-.12,.77],[.11,.77],[.06,.86],[-.09,.86]]);
  dogPoly(0xb38848,[[-.10,.06],[-.045,.06],[-.025,.50],[-.09,.58]]);
  dogPoly(0xb38848,[[.045,.06],[.11,.06],[.11,.47],[.065,.53]]);
  box(dx-.095,dy+.934,dz+.01,.037,.028,.024,0xbd9858);box(dx+.059,dy+.934,dz+.01,.037,.028,.024,0xbd9858);
  box(dx,dy+.775,dz+.013,.24,.036,.022,0x7c332c);
}
var rottK9Site={name:"Rott N’ K9",address:"115 E Washington St",street:"E Washington St",aliases:"rott n k9 rotten k9 pet grooming dog",parts:[{id:1358,front:"S",height:5.1,shape:"flat",shell:false,draw:rottK9Exterior}]};

