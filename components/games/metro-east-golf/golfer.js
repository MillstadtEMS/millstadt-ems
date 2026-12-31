import badges from './badges.js';
import * as T from 'three';

// Dimensions are in scene units. Origin is at the ball, facing down -Z.
const teams = [
  ['MILLSTADT','EMS','39',0x102547,0xffed00,0x176dbc,0xffba89,0x48251e],
  ['MILLSTADT','FIRE','32',0xc91822,0xedbf5b,0x21171a,0xffbd88,0x9a4522],
  ['MILLSTADT','POLICE','21',0x161933,0xc8d1db,0x911917,0x985233,0x251829],
  ['COLUMBIA','EMS','44',0x134399,0xd7e0ef,0xd75269,0xf3a575,0x803527],
  ['COLUMBIA','POLICE','14',0x14191f,0xbdc8d7,0x2964b0,0xbb7051,0x2e2332],
  ['ST. CLAIR CO.','SHERIFF','07',0x114b37,0xe5c067,0x99282b,0xefab80,0x593b2e],
  ['BELLEVILLE','POLICE','12',0x181925,0xd4d7dc,0xbf8e2e,0x854229,0x211827]
];
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), up=V(0,1,0), tau=Math.PI*2;
const white=0xfffdf8, ink=0x101529, silver=0x9caabc;
const subgroup=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};

// Batch the solid-colored pieces by bone, so trim, curls and laces are cheap.
function sculpt(parent,material) {
  const children=[];
  function add(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const transform=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    geo.applyMatrix4(transform.setPosition(x,y,z));
    children.push([geo,new T.Color(color)]);
  }
  function ball(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=12){
    add(new T.SphereGeometry(1,n,Math.ceil(n*.72)).scale(w,h,d),c,x,y,z,rx,ry,rz);
  }
  function line(c,r,p,n=7){
    const path=new T.CatmullRomCurve3(p.map(a=>V(...a)));
    add(new T.TubeGeometry(path,Math.max(3,p.length*2),r,n,false),c);
  }
  function ring(c,rows,x=0,y=0,z=0,n=20) {
    const v=[],idx=[],shade=[];
    rows.forEach(([h,w,d,dx=0,dz=0,value=1],row)=>{
      for(let j=0;j<n;j++){
        const a=tau*j/n; v.push(dx+w*Math.sin(a),h,dz+d*Math.cos(a));
        shade.push(value);
        const k=(row-1)*n+j,l=(row-1)*n+(j+1)%n;
        if(row) idx.push(k,l,l+n,l+n,k+n,k);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();g.userData.shade=shade;add(g,c,x,y,z);
  }
  // Parametric skin and fabric patches share the same material and bone as
  // the simpler shapes. Per-vertex pigment keeps the texture on the surface.
  function surface(cols,rows,at,flip=false){
    const positions=[],colors=[],idx=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const [x,y,z,c]=at(j/cols,i/rows);
      positions.push(x,y,z);
      colors.push(c.r,c.g,c.b);
      if(i&&j){
        const h=i*(cols+1)+j,l=h-cols-2;
        if(flip)idx.push(l,h,l+1,h,l,h-1);
        else idx.push(l,l+1,h,h,h-1,l);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);geo.computeVertexNormals();add(geo,0xffffff);
  }
  function bake(){
    const v=[],norm=[],col=[],idx=[];
    for(const [g,c] of children){
      const k=v.length/3,p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        v.push(p.getX(i),p.getY(i),p.getZ(i));
        const n=g.attributes.normal;norm.push(n.getX(i),n.getY(i),n.getZ(i));
        const a=g.attributes.color,shade=g.userData.shade?.[i]??1;
        if(a)col.push(a.getX(i),a.getY(i),a.getZ(i));
        else col.push(c.r*shade,c.g*shade,c.b*shade);
      }
      if(g.index) for(const i of g.index.array)idx.push(k+i);
      else for(let i=0;i<p.count;i++)idx.push(k+i);
      g.dispose();
    }
    const g=new T.BufferGeometry();
    for(const [name,data] of [['position',v],['normal',norm],['color',col]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
    g.setIndex(idx);
    const m=new T.Mesh(g,material);m.castShadow=true;parent.add(m);return m;
  }
  return {ball,add,line,ring,surface,bake};
}

function insignia(name,agency,number,id,trim,print,cap) {
  const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;
  const ctx=sheet.getContext('2d');
  function paint(fill,stroke,w=1){
    ctx.lineWidth=w;ctx.lineJoin='round';
    if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
    if(fill){ctx.fillStyle=fill;ctx.fill()}
  }
  function star(n,r,R,offset=0){
    ctx.beginPath();
    for(let j=0;j<2*n;j++){
      const d=j%2?r:R, a=Math.PI*j/n+offset;
      ctx.lineTo(d*Math.sin(a),-d*Math.cos(a));
    }
    ctx.closePath();
  }
  function lettering(s,y,h,color,max=500){
    ctx.font='1000 '+h+'px "Arial Black","Helvetica Neue",Arial,sans-serif';
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,0,y,max);
  }
  ctx.save();ctx.translate(256,256);
  if(agency==='EMS') {
    ctx.beginPath();
    for(let j=0;j<6;j++){
      ctx.rotate(Math.PI/3);
      ctx.lineTo(-62,-213);ctx.lineTo(62,-213);ctx.lineTo(62,-107);
    }
    ctx.closePath();paint('#0a66d0','#071738',48);paint('#0a66d0','#fff',30);
    ctx.fillStyle='#fff';ctx.fillRect(-11,-156,22,310);
    ctx.beginPath();ctx.arc(0,-151,15,0,tau);paint('#fff');
    ctx.beginPath();
    ctx.moveTo(34,-112);ctx.bezierCurveTo(-30,-124,-93,-64,4,-37);
    ctx.bezierCurveTo(91,-11,9,21,-21,40);ctx.bezierCurveTo(-69,69,6,90,23,114);
    paint(null,'#0a66d0',38);paint(null,'white',21);
    ctx.beginPath();ctx.ellipse(36,-110,24,14,.4,0,tau);paint('#fff');
  }else if(agency==='FIRE'){
    ctx.beginPath();
    for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.lineTo(-87,-206);ctx.lineTo(87,-206);ctx.lineTo(56,-110);ctx.lineTo(110,-56)}
    ctx.closePath();paint('#be212c','#33142c',46);paint('#be212c','#ffd25a',22);
    ctx.beginPath();ctx.arc(0,0,89,0,tau);paint('#54142a','#ffca39',12);
    lettering(number,6,110,'#fff',155);
  }else{
    if(agency==='SHERIFF')star(6,120,216);
    else{
      ctx.beginPath();ctx.moveTo(0,-207);ctx.lineTo(176,-156);ctx.quadraticCurveTo(192,104,0,217);
      ctx.quadraticCurveTo(-192,104,-176,-156);ctx.closePath();
    }
    paint('#ffcc53','#152544',46);paint('#ffcc53','white',22);
    ctx.beginPath();ctx.arc(0,0,108,0,tau);paint('#102349');
    star(5,42,92);paint('#ffda60');
  }
  ctx.restore();
  ctx.save();ctx.translate(768,0);
  lettering(number,270,398,cap===0xffed00?'#132345':'#ffffff');
  ctx.restore();ctx.save();ctx.translate(256,512);
  lettering(name,54,76,print);
  lettering(agency,151,130,print);
  lettering(number,347,320,trim);
  ctx.restore();ctx.save();ctx.translate(768,512);
  lettering(agency==='POLICE'?'PD':agency,256,211,print);
  ctx.restore();
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const badge=new Image();
  badge.onload=()=>{
    ctx.clearRect(512,512,512,512);
    const s=506/Math.max(badge.width,badge.height);
    ctx.drawImage(badge,768-badge.width*s/2,768-badge.height*s/2,badge.width*s,badge.height*s);
    map.needsUpdate=true;
  };
  badge.src=badges[id];
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.035});
  return function patch(parent,id,w,h,surface){
    const g=new T.PlaneGeometry(1,1,14,10),pos=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const p=surface(pos.getX(i)*w,pos.getY(i)*h);
      pos.setXYZ(i,...p);uv.setXY(i,(uv.getX(i)+(id%2))/2,(uv.getY(i)+(id<2?1:0))/2);
    }
    g.computeBoundingSphere();
    const m=new T.Mesh(g,material);parent.add(m);
  }
}

function character(group,id,kit) {
  const [name,agency,number,home,bright,alt,skin,hair]=teams[id];
  const base=kit===1?white:kit===2?(id===0?bright:alt):home;
  const trim=kit===1||kit===2&&id===0?home:bright;
  const cap=kit===1?home:base;
  const print=kit===1||kit===2&&id===0?'#132345':'#ffffff';
  const patch=insignia(name,agency,number,id,'#'+trim.toString(16).padStart(6,'0'),print,cap);
  const tint=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68});
  const child=(parent)=>sculpt(parent,mat);
  const root=subgroup(group),torso=subgroup(root,-1.1,.77,0),head=subgroup(root);
  // Each athlete has an individual facial silhouette, brow, expression and hair.
  const pony=id===3, bun=id===6, fade=id===2, cropped=id===4;
  const woman=pony||bun, stubble=id===0||id===2, whiskers=id===1||id===5;
  const jaw=[1.02,1.06,.98,.84,.94,1.07,.87][id];
  const eyes=[0x257b91,0x338463,0x925325,0x208784,0x8f5429,0x617f98,0x9b6637][id];
  const headScale=[.985,1.015,.979,.963,.982,1.018,.963][id];
  head.scale.set(headScale,1,headScale);
  const face=child(head),hairHi=tint(hair,1.54);
  // Row tinting shades under the bill, along the jaw and below the cheekbone.
  const rows=[
    [-.422,.025,.033,0,.094,.61],
    [-.407,.144*jaw,.152,0,.088,.7],
    [-.37,.242*jaw,.251,0,.058,stubble?.67:.82],
    [-.314,.323*jaw,.31,0,.03,stubble?.82:.96],
    [-.227,.372*(.5+.5*jaw),.345,0,.019,.99],
    [-.122,.407,.373,0,.008,1.04],
    [-.049,.418,.387,0,0,1],
    [.075,.423,.39,0,0,.99],
    [.152,.409,.367,0,0,.82],
    [.276,.318,.292,0,0,.67],
    [.36,.001,.001]
  ];

  function contour(profiles,y,x){
    const hi=Math.max(1,profiles.findIndex(v=>v[0]>=y));
    const a=profiles[hi-1],b=profiles[hi],u=(y-a[0])/(b[0]-a[0]);
    const r=a[1]+u*(b[1]-a[1]),z=a[2]+u*(b[2]-a[2]);
    return Math.sqrt(Math.max(0,1-(x/r)**2))*z+(a[4]||0)*(1-u)+(b[4]||0)*u;
  }
  const chin=(x,y)=>contour(rows,y,x);
  const mark=(x,y,dz=.008)=>[x,y,chin(x,y)+dz];
  const {sin,cos,abs,PI,exp}=Math;
  const clip=(v)=>Math.max(0,Math.min(1,v)),ease=(v)=>clip(v)**2*(3-2*clip(v));
  const blend=(a,b,t)=>a+(b-a)*t;
  const skinTone=new T.Color(skin),hairTone=new T.Color(hair);
  const warm=skinTone.clone().multiply(new T.Color(1.12,.57,.57));
  function profile(y){
    const hi=Math.max(1,rows.findIndex(v=>v[0]>=y));
    const a=rows[hi-1],b=rows[hi],u=(y-a[0])/(b[0]-a[0]);
    return [blend(a[1],b[1],u),blend(a[2],b[2],u),blend(a[4]||0,b[4]||0,u),blend(a[5]||1,b[5]||1,u)];
  }
  // Curved cheekbones, softly inset eye sockets, a warm nose and cheek tint,
  // and a fitted five-o'clock shadow. Pigment follows each player's jaw.
  head.name='Head';
  face.surface(72,36,(u,v)=>{
    const a=(u-.5)*tau,y=blend(-.422,.324,v),[w,d,z0,shade]=profile(y);
    const x=w*sin(a),front=clip(cos(a)*2),ax=abs(x);
    const spot=(cx,cy,rx,ry)=>front*exp(-(((ax-cx)/rx)**2+((y-cy)/ry)**2));
    const cheek=spot(.246,-.156,.109,.072),socket=spot(.167,-.04,.109,.083);
    const lower=spot(.0,-.258,.091,.018);
    const brow=spot(.172,.057,.11,.036);
    const underCap=ease((y-.025)/.144);
    const smileLine=spot(.143,-.204,.032,.022);
    const z=z0+d*cos(a)+.011*cheek+.005*brow-.006*socket-.003*smileLine;
    const c=skinTone.clone().lerp(warm,.38*cheek+.23*smileLine+.14*spot(.043,-.14,.09,.063));
    if(stubble){
      const beardTop=-.287+.179*ease((ax-.083)/.34);
      const shadow=ease((beardTop-y+.013)/.064)*(.22+.047*cos(a*29+y*66));
      c.lerp(hairTone,shadow);
    }
    c.multiplyScalar(shade*(1-.156*socket-.136*lower-.23*underCap-.1*smileLine+.043*brow));
    return [x,y,z,c];
  });
  // One continuous fitted haircut, wrapping from the front under the cap to
  // the nape. The boundary traces the temple, the sideburn, then the ear.
  // Both edges overlap their neighbours, including when viewed from below.
  const hairline=[
    [0,.161],[.21,.164],[.5,.159],[.68,.153],[.802,.129],[.866,.102],
    [.886,.073],[.922,.055],[1.023,.04],[1.082,.027],[1.117,-.002],
    [1.161,-.082],[1.188,-.121],[1.265,-.123],[1.307,-.114],[1.332,-.078],
    [1.375,-.045],[1.438,-.024],[1.531,-.014],[1.656,-.015],[1.73,-.036],
    [1.797,-.069],[1.866,-.182],[1.94,-.216],[2.04,-.233],[2.235,-.248],
    [2.6,-.263],[2.872,-.267],[PI,-.271]
  ];
  const short=fade||cropped;
  function cutLine(a){
    const b=abs(a),i=Math.max(1,hairline.findIndex(([angle])=>angle>=b));
    const [x,y]=hairline[i-1],[xx,yy]=hairline[i];
    const back=ease((b-1.73)/.42),temple=ease((b-.8)/.2)*(1-ease((b-1.34)/.19));
    const nape=short?.064:woman?-.019:0;
    const sideDepth=[0,-.048,.022,-.022,.012,.005,-.014][id];
    const sweep=woman?.008:.004;
    return blend(y,yy,(b-x)/(xx-x))+nape*back+sideDepth*temple+
      sweep*(sin(a*7+id*.51)+.42*sin(a*21+id)+.14*cos(47*a))*(.47+.53*back);
  }
  const silverSide=new T.Color(0xb29b84);
  const rim=a=>.151+.034*cos(a);
  function scalp(a,t){
    const cut=cutLine(a),y=blend(cut,rim(a)+.024,t);
    const [w,d,z0]=profile(y);
    const back=ease((abs(a)-1.56)/.98);
    const ad=abs(a),phase=ad*22+id*.36+(woman?4.8:-3.3)*t+.54*sin(t*5+ad*4);
    const grain=.52*sin(phase)+.29*sin(phase*2.1)+.18*sin(phase*4.1);
    const volume=short?.009:woman?.027:.02;
    const crown=ease(t/.27)*(1-ease((t-.63)/.37));
    const pad=blend(-.004,.009,ease(t/.078))+crown*(volume*(.78+.26*grain)+back*(short?.017:.047));
    const c=hairTone.clone();
    if(id===5)c.lerp(silverSide,(1-ease((ad-1.13)/1.04))*(1-ease((t-.16)/.65))*.72);
    if(short)c.lerp(skinTone,(fade?.38:.23)*(1-ease(t/.47)));
    const sheen=exp(-(((t-.51)/.26)**2));
    c.multiplyScalar(.64+.43*sheen+.22*grain+.16*cos(phase*.55)+.08*sin(phase*4.6)-.29*ease((t-.68)/.27));
    return [(w+pad)*sin(a),y,z0+(d+pad)*cos(a),c];
  }
  face.surface(224,14,(u,t)=>scalp((u-.5)*tau,t));
  // Tapered, swept locks have shallow roots and highlighted ridges. Their
  // tips turn back into the cut, avoiding floating strands at an ear.
  for(const side of [-1,1]){
    const n=short?8:15;
    for(let j=0;j<n;j++){
      const start=.934+2.14*(j+.16*sin(j*2.1+id))/n;
      const endT=.8+.055*cos(4*j),tip=.105+.078*(1+cos(j*4.78));
      face.surface(5,7,(u,v)=>{
        const t=blend(tip,endT,v);
        const turn=woman?.24:-.107;
        const arc=Math.sin(PI*v);
        const a=side*Math.min(PI,start+turn*v+.019*sin(v*PI*1.41+j)+(.084+.037*cos(2*j))*(u-.5)*(.13+.87*arc));
        const [x,y,z,c]=scalp(a,t);
        const ridge=Math.sin(PI*u)*arc;
        const height=(short?.006:.012)*ridge-.002;
        return [x+sin(a)*height,y,z+cos(a)*height,c.multiplyScalar(.87+(short?.38:.77)*ridge)];
      },side<0);
    }
  }
  if(pony||bun){
    face.ball(trim,0,.024,-.435,.137,.092,.126);
    if(pony){
      face.ball(hair,0,-.012,-.557,.143,.211,.193,.93);
      for(let j=-2;j<=2;j++){
        const dx=.048*j;
        face.ball(j%2?hairHi:hair,dx,-.181+.017*j,-.678,.094,.24,.117,.38,0,-.24);
        face.ball(j%2?hair:hairHi,dx-.056,-.342+.014*j,-.745,.07,.108,.105,1.1);
      }
    }else{
      face.ball(hair,.007,.045,-.58,.217,.217,.218);
      for(let j=0;j<12;j++){
        const t=tau*j/12;
        face.ball(j%2?hairHi:hair,.161*Math.cos(t),.051+.162*Math.sin(t),-.613,.09,.09,.081);
      }
    }
  }
  // The captain's beard follows the cheek into the sideburn. Its bottom
  // edge rolls under the chin. The officer wears a shorter sculpted goatee.
  if(id===1||fade){
    const width=fade?.65:1.421;
    face.surface(84,20,(u,v)=>{
      const a=width*(u*2-1),b=abs(a);
      const edge=1-ease((b/width-.83)/.17);
      const cheek=-.272-.018*ease(b/.43)+.183*ease((b-.37)/.894);
      const line=fade?-.303-.031*ease(b/.42):cheek+.003*sin(32*a);
      const start=fade?-.408:-.419+.055*ease((b-.78)/.63);
      const ratio=blend(start,line,v),[w,d,z0]=profile(ratio);
      const fiber=.35*sin(51*a+v)+.13*sin(a*122+4*v)+.12*sin(4*v+31*a);
      const swell=sin(v*PI)**.54;
      const rise=edge*ease(v/.13)*(1-ease((v-.78)/.22));
      const fold=1-ease(v/.091);
      const r=(fade?.019:.036)*rise*(.87+.13*fiber)+.006*edge-.004-.019*fold;
      const drop=(fade?.011:.035)*edge*(1-ease(v/.77))*(1-1.26*fold);
      const y=ratio-drop;
      const c=hairTone.clone().multiplyScalar(.49+.57*swell+fiber*.37-.1*ease((v-.91)/.09));
      return [(w+r)*sin(a),y,z0+(d+r)*cos(a),c];
    });
  }
  const blinkers=[];
  const slope=[.029,.035,.034,.024,.017,.028,.032][id];
  for(const side of [-1,1]){
    // A ridged helix with a warm recessed concha and rounded lobe.
    const ear=(r,t,d)=>{
      const z=Math.cos(t),y=Math.sin(t),w=r*z*(.071+.01*y);
      return [side*(.403+d*.81-w*.55),-.111+.111*y*r,-.006+d*.59+w*.83-.012*y];
    };
    face.surface(24,9,(u,v)=>{
      const theta=u*tau,r=v-.18*ease((v-.87)/.13);
      const d=.037+.034*exp(-(((r-.738)/.181)**2))-.114*ease((v-.764)/.236);
      const shade=.61+.44*ease(r/.68)-.24*ease((r-.76)/.24);
      return [...ear(r,theta,d),skinTone.clone().lerp(warm,.53-.3*v).multiplyScalar(shade)];
    },side<0);
    face.line(skin,.011,[ear(.32,-.72,.042),ear(.45,.4,.05),ear(.47,1.4,.049),ear(.4,2.03,.047)]);
    if(woman){
      face.ball(0xffd770,.444*side,-.189,.039,.02,.022,.019);
      face.ball(white,.451*side,-.182,.051,.006,.007,.005);
    }
    const eye=subgroup(head,.167*side,-.049,.356);
    eye.rotation.y=side*.405;blinkers.push(eye);
    eye.scale.x=[1,.97,.97,1.05,.96,1,1.04][id];
    const e=child(eye),gaze=-.013*side+.004;
    const eh=woman?.079:id===4?.059:.067;
    const tear=new T.Color(0xfffafa),iris=new T.Color(eyes);
    const eyeAt=(u,v,dz=0)=>{
      const t=(u-.5)*2;
      const x=t*.093;
      const y=.006*side*t+Math.sin(PI*u)**.56*((v*2-1)*eh+.002-.005*side*t);
      const z=.028-.036*t*t-.018*(y/eh)**2;
      return [x,y,z+dz];
    };
    e.surface(24,12,(u,v)=>{
      const c=tear.clone().multiplyScalar(.75+.25*sin(v*PI)-.21*ease((v-.78)/.22));
      return [...eyeAt(u,v),c];
    });
    // Upper and lower lids frame a curved iris with a dark limbal ring.
    for(const top of [false,true]){
      e.surface(22,4,(u,v)=>{
        const [x,y,z]=eyeAt(u,top?1:0);
        const thickness=(top?(woman?.022:.016):.012)*(.18+.82*sin(PI*u)**.56);
        const d=y+(top?1:-1)*(v-.18)*thickness;
        const c=top?hairTone.clone().multiplyScalar(.32):warm.clone().multiplyScalar(.73);
        return [x,d,z+.002+.004*sin(v*PI)-.004*v,c];
      },!top);
    }
    const pupil=new T.Color(0x11162a);
    e.surface(32,16,(u,v)=>{
      const a=u*tau,r=v;
      const x=gaze+.0485*r*cos(a),y=-.006+.88*eh*r*sin(a);
      const z=.043-.036*(x/.093)**2-.018*(y/eh)**2-.011*r*r;
      const pigment=iris.clone().multiplyScalar((1-.65*sin(a))*(1+.15*sin(13*a)+.1*cos(7*a)));
      const ring=ease((r-.555)/.087)*(1-ease((r-.824)/.11));
      return [x,y,z,pupil.clone().lerp(pigment,ring)];
    },true);
    e.ball(white,gaze-.016,.014,.041,.0125,.014,.0075,0,0,0,10);
    e.ball(white,gaze+.021,-.023,.037,.005,.005,.004,0,0,0,8);
    if(woman)e.surface(8,3,(u,v)=>{
      const x=side*(.06+.057*u),y=.057+.012*u-.026*(1-u)*v;
      return [x,y,.007-.018*u,new T.Color(ink)];
    },side===1);
    e.bake();
    const lift=side<0?.006:0;
    const brow=whiskers?.045:woman?.029:.039;
    face.surface(17,5,(u,v)=>{
      const x=side*(.055+.232*u);
      const thickness=brow*(.1+.9*ease(u/.096))*(1-.9*u**2);
      const arc=.043+lift+slope*.91*sin(PI*u)+.012*u-.01*ease((u-.72)/.28);
      const y=arc+(v-.5)*thickness;
      const c=hairTone.clone().multiplyScalar(.55+.14*v+.046*cos(41*u+v));
      return [...mark(x,y,.005+.011*sin(v*PI)*sin(u*PI)**.31),c];
    },side<0);
    if(id===0||id===3)for(let j=0;j<3;j++){
      face.ball(tint(skin,.56),...mark((.225+.023*j)*side,-.151+.013*(j%2),.004),.006,.006,.006);
    }
  }
  // Nose bridge and a small ridge highlight with two shaded nostril wings.
  face.ball(tint(skin,.98),0,-.095,.385,.041,.084,.044,.29);
  face.ball(skin,0,-.132,.408,.059,.044,.056,0,0,0,17);
  face.ball(tint(skin,1.24),-.012,-.112,.451,.021,.009,.007);
  for(let k of [-1,1])face.ball(tint(skin,.73),.039*k,-.153,.424,.019,.009,.014);
  // Contour the expression to the cheeks so teeth and lips meet cleanly in profile.
  const width=[.131,.145,.116,.129,.123,.14,.135][id];
  const lips=new T.Color(woman?0x9e3537:0x642c29),enamel=new T.Color(0xfff9ed);
  const corners=[.011,.007,.015,.006,.013,.006,.009][id];
  const opening=[.044,.043,.033,.048,.032,.037,.043][id];
  const smile=(u,v,z)=>{
    const t=2*u-1,x=t*width;
    const y=-.232+.029*t*t+corners*t+opening*(v-.5)*sin(PI*u)**.7;
    return mark(x,y,z*(.23+.24*sin(u*PI)**.6));
  };
  face.surface(28,8,(u,v)=>{
    const c=lips.clone().multiplyScalar(.84-.33*sin(v*PI)+.32*(1-v));
    return [...smile(u,v,.008+.006*sin(v*PI)*sin(u*PI)),c];
  });
  face.surface(24,5,(u,v)=>{
    const c=enamel.clone().multiplyScalar(.76+.24*sin(u*PI)-.22*v**3);
    return [...smile(.071+.856*u,.31+.47*v,.017),c];
  });
  if(whiskers)for(const side of [-1,1]){
    face.surface(25,8,(u,v)=>{
      const taper=sin(PI*u)**.44;
      const x=side*(.006+u*(id===1?.186:.181));
      const y=-.185-.013*u+.008*sin(PI*u*2)+
        (id===1?-.098*u**5:.029*u**3)+
        (v-.5)*taper*(id===1?.056:.043);
      const shape=sin(v*PI)*taper;
      const c=hairTone.clone().multiplyScalar(.66+.57*shape+.22*cos(16*u+11*v));
      if(id===5)c.lerp(silverSide,shape*(.27+.42*u));
      return [...mark(x,y,.002+.032*shape),c];
    },side<0);
  }
  face.bake();

  const hat=subgroup(head,0,.151,-.014);
  hat.rotation.x=-.081;
  const capArt=child(hat),hatEdge=kit===1?bright:trim;
  if(id===5){
    capArt.ring(0xcca868,[[0,.448,.44],[.04,.452,.443],[.28,.354,.35],[.315,.32,.32],[.33,.16,.16],[.31,0,0]],0,0,0,32);
    capArt.ring(home,[[.021,.459,.45],[.104,.448,.441]],0,0,0,32);
    capArt.ball(0xd6af72,0,.016,0,.606,.041,.6,0,0,0,32);
  }else{
    capArt.ring(cap,[[.004,.37,.35,0,0,.55],[0,.429,.423,0,0,.69],[.021,.451,.445],[.081,.453,.442],[.154,.439,.43],[.236,.392,.384],[.302,.305,.294],[.355,.174,.17],[.368,.002,.002]],0,0,0,36);
    capArt.ring(hatEdge,[[.007,.447,.442],[.02,.455,.45],[.039,.456,.451]],0,0,0,36);
    for(let j=-2;j<=3;j++){
      const a=j*1.047+.66;
      const pts=[[.04,.453],[.15,.442],[.23,.399],[.303,.304],[.353,.178],[.367,.038]].map(([y,d])=>[d*Math.sin(a),y,d*.983*Math.cos(a)]);
      capArt.line(tint(cap,1.77),.006,pts);
      capArt.ball(tint(cap,.48),.391*Math.sin(a+.33),.22,.391*Math.cos(a+.33),.013,.014,.013);
    }
    capArt.ball(hatEdge,0,.37,0,.052,.029,.05);
    // Rounded two-tone bill; its front edge curls down only at the sides.
    for(const [y,c] of [[.014,hatEdge],[.034,cap]]) {
      const bill=new T.SphereGeometry(1,32,14).scale(.416,.033,.307);
      const p=bill.attributes.position;
      for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)-.48*p.getX(j)**2+.064*p.getZ(j));
      bill.computeVertexNormals();capArt.add(bill,c,0,y,.328);
    }
    patch(hat,1,.206,.147,(x,y)=>{
      const a=-1.315+x/.437,d=.45-.29*y-.92*y*y;
      return [Math.sin(a)*d,.139+y,Math.cos(a)*d];
    });
  }
  patch(hat,0,.277,.275,(x,y)=>{
    const a=x/.421,d=id===5?.423-.35*y:.435-.58*y-1.9*y*y;
    return [Math.sin(a)*d,.184+y,Math.cos(a)*d];
  });
  capArt.bake();

  // The fitted polo has its own profile, with logos wrapped onto its surface.
  const top=child(torso),chest=woman?.304:id===1?.342:.325,waist=woman?.195:.223;
  const fabric=[
    [-.017,.21,.158,0,0,.7],[.055,.234,.171,0,0,.72],
    [.091,.248,.194,0,0,1.04],[.119,.242,.19,0,0,.91],
    [.183,waist,.174,0,0,.94],[.266,waist+.017,.191,0,0,1],
    [.391,chest-.035,.225,0,0,1.03],[.475,chest,.232,0,0,1.04],
    [.535,chest-.011,.21,0,0,.99],[.573,chest-.042,.172,0,0,1],
    [.624,.148,.129,0,0,.8],[.63,.01,.01]
  ];
  top.ring(base,fabric,0,0,0,32);
  top.ring(skin,[[.536,.139,.128,0,0,.58],[.665,.135,.13,0,0,.72],[.749,.139,.135]]);
  top.ring(trim,[[.558,.155,.151],[.604,.178,.165],[.649,.144,.136]]);
  top.ring(base,[[.587,.182,.173],[.632,.162,.15]]);
  // Spline panels follow both radii of the torso where the side seams narrow.
  function rib(rows,color,edge){
    const coords=[],idx=[];
    for(const [y,a0,a1] of rows){
      const hi=fabric.findIndex(r=>r[0]>=y),lo=fabric[hi-1],up=fabric[hi],u=(y-lo[0])/(up[0]-lo[0]);
      const rx=lo[1]*(1-u)+up[1]*u+.004,rz=lo[2]*(1-u)+up[2]*u+.004;
      const start=coords.length/3;
      for(let j=0;j<=6;j++){
        const theta=edge*(a0+(a1-a0)*j/6);
        coords.push(rx*Math.sin(theta),y,rz*Math.cos(theta));
        if(start&&j){
          const k=start+j;
          if(edge>0)idx.push(k-8,k-7,k,k,k-1,k-8);
          else idx.push(k-8,k,k-7,k,k-8,k-1);
        }
      }
    }
    const surface=new T.BufferGeometry();
    surface.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    surface.setIndex(idx);surface.computeVertexNormals();top.add(surface,color);
  }
  const panelColor=kit===1?tint(home,1.24):kit===2?tint(home,.81):tint(base,1.86);
  const piping=kit===1?bright:trim;
  for(const side of [-1,1]){
    rib([[.11,1.06,2.05],[.183,1.11,1.99],[.266,1.21,1.97],[.391,1.15,2.04],[.475,1.01,2.11],[.535,.918,2.13],[.573,.79,2.16]],panelColor,side);
    rib([[.11,1,1.06],[.183,1.03,1.11],[.266,1.1,1.21],[.391,1.1,1.15],[.475,.98,1.01]],piping,side);
    rib([[.11,2.05,2.12],[.183,1.99,2.11],[.266,1.97,2.08],[.391,2.04,2.11],[.475,2.11,2.14]],piping,side);
    // Tailored shoulder seam and folded, triangular collar points.
    top.line(piping,.012,[[side*.128,.59,.146],[side*.196,.572,.135],[side*.265,.533,.107],[side*.283,.500,.108]]);
    const pts=[[.014,.555,.205],[.114,.643,.125],[.174,.59,.113],[.118,.495,.222]];
    const collar=new T.BufferGeometry();
    collar.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([x,y,z])=>[side*x,y,z]),3));
    collar.setIndex(side===1?[0,2,1,0,3,2]:[0,1,2,0,2,3]);
    collar.computeVertexNormals();top.add(collar,trim);
    top.line(kit===1?bright:white,.005,[pts[0],pts[3],pts[2]].map(([x,y,z])=>[side*x,y,z+.003]));
  }
  top.line(panelColor,.021,[[0,.387,.214],[0,.474,.223],[0,.536,.207],[0,.596,.155]]);
  for(let i=0;i<3;i++)top.ball(kit===1?bright:white,0,.4+.051*i,.247-i*i*.001,.01,.01,.007);
  const pants=kit===2?tint(home,.86):tint(home,.59);
  top.ring(pants,[[-.041,.244,.19],[.08,.244,.184]]);
  top.ring(ink,[[.011,.248,.191],[.075,.248,.195]]);
  top.add(new T.BoxGeometry(.106,.068,.026),silver,0,.043,.194);
  top.add(new T.BoxGeometry(.073,.04,.026),home,0,.043,.197);
  top.line(bright,.005,[[-.016,.043,.212],[.015,.043,.212]]);
  for(let j=0;j<5;j++){
    const a=j*1.257+.57;
    top.add(new T.BoxGeometry(.035,.088,.022),tint(home,1.56),.246*Math.sin(a),.044,.19*Math.cos(a),0,a);
  }
  patch(torso,2,.372,.369,(x,y)=>[-x,.336+y,-contour(fabric,.336+y,x)-.006]);
  patch(torso,3,.158,.161,(x,y)=>[x-.134,.386+y,contour(fabric,.386+y,x-.134)+.006]);
  patch(torso,1,.092,.079,(x,y)=>[x+.135,.393+y,contour(fabric,.393+y,x+.135)+.006]);
  top.bake();

  // Two articulated legs, with the hips centered between the feet.
  const pelvis=subgroup(root),seat=child(pelvis),legs=[];
  seat.ring(pants,[[-.16,.115,.112,0,-.03,.71],[-.132,.222,.174,0,-.012,.84],
    [-.067,.257,.209,0,-.008,.96],[-.011,.252,.193],[.051,.242,.186],[.057,.006,.01]],0,0,0,24);
  seat.bake();
  for(const side of [-1,1]){
    const thigh=subgroup(root),shin=subgroup(root),foot=subgroup(root);
    const quad=child(thigh),calf=child(shin),shoe=child(foot);
    quad.ring(skin,[[-.04,.087,.082],[.23,.114,.105],[.66,.117,.112]]);
    quad.ring(pants,[[.106,.09,.091,0,0,.68],[.12,.126,.134,0,0,.79],
      [.165,.143,.143,0,0,.98],[.337,.147,.158,0,0,1.14],[.524,.151,.168,0,0,1.02],
      [.804,.155,.177,side*.017,-.01,.93],[.97,.147,.172,side*.023,-.01,.9],[1.042,.121,.144,side*.029,-.01,.83]]);
    quad.ring(tint(home,1.32),[[.153,.147,.145],[.222,.149,.152]]);
    quad.line(bright,.009,[[-side*.143,.201,.025],[-side*.145,.494,.035],[-side*.131,.79,.042]]);
    quad.line(tint(home,2.23),.009,[[-side*.13,.659,.076],[-side*.114,.794,.101],[-side*.101,.905,.111]]);
    quad.bake();
    calf.ring(skin,[[.024,.071,.07],[.272,.076,.076],[.533,.102,.101,0,-.016],
      [.68,.104,.101,0,-.015],[.87,.094,.093],[1.047,.091,.09]]);
    calf.ball(skin,0,.988,.009,.096,.308,.102,.01,0,0,16);
    calf.ring(white,[[-.082,.083,.077],[.204,.084,.085],[.279,.092,.093],[.34,.093,.092],[.343,.082,.082]]);
    calf.ring(home,[[.214,.092,.093],[.266,.094,.094]]);
    calf.ring(bright,[[.269,.095,.095],[.306,.095,.095]]);
    calf.bake();
    // A sculpted sole, tread blocks, heel cup, two-tone saddle and laced tongue.
    shoe.ring(ink,[[.019,.106,.191,0,.064],[.028,.13,.224,0,.072],[.057,.137,.227,0,.072]]);
    shoe.ring(white,[[.042,.135,.231,0,.074, .76],[.076,.144,.233,0,.074],
      [.105,.139,.226,0,.073],[.14,.126,.198,0,.069],[.162,.093,.153,0,.04],[.166,.001,.001,0,.06]]);
    shoe.ring(bright,[[.055,.142,.234,0,.072],[.072,.145,.235,0,.072]]);
    shoe.ball(home,0,.133,-.05,.122,.077,.121);
    shoe.ball(home,0,.155,.085,.091,.046,.113);
    shoe.ball(white,0,.111,.192,.118,.052,.098);
    for(let j=0;j<3;j++)shoe.line(white,.009,[[-.077,.17-j*.01,.057+j*.038],[0,.202-j*.007,.071+j*.038],[.077,.17-j*.01,.066+j*.038]]);
    for(const edge of [-1,1]){
      shoe.line(home,.022,[[.109*edge,.145,-.058],[.126*edge,.12,.029],[.122*edge,.113,.121],[.095*edge,.123,.187]]);
      shoe.line(bright,.011,[[.111*edge,.144,-.083],[.139*edge,.114,.021],[.138*edge,.128,.089]]);
      for(const z of [-.076,.084,.204])shoe.ball(ink,.076*edge,.015,z,.022,.015,.024,0,0,0,7);
    }
    shoe.line(bright,.011,[[-.047,.152,-.134],[0,.165,-.158],[.047,.152,-.134]]);
    // Pitch around the actual furthest support point of the tread. Precompute
    // the lowest vertex at successive heel angles so the toe stays grounded.
    const sole=shoe.bake().geometry.attributes.position;
    const support=Array.from({length:33},(_,j)=>{
      const c=Math.cos(j*.025),s=Math.sin(j*.025);
      let low=Infinity;
      for(let i=0;i<sole.count;i++)low=Math.min(low,sole.getY(i)*c-sole.getZ(i)*s);
      return -low;
    });
    const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x1c381f,depthWrite:false,transparent:true,opacity:.32}));
    shade.geometry.rotateX(-Math.PI/2);shade.position.y=.008;root.add(shade);
    const angle=Math.PI/2-side*(side<0?.238:.119);
    const contact=V(0,.015,.264);
    const anchor=contact.clone().applyAxisAngle(up,angle).add(V(-1.06,0,.31*side));
    legs.push({side,thigh,shin,foot,shade,anchor,contact,angle,support});
  }
  // A planted toe lets the right heel release toward the target on the finish.
  // The hip follows the spine, the knee tracks forward over the corresponding toe.
  const hipJoint=V(),ankleJoint=V(),kneeJoint=V(),axisLeg=V(),orthLeg=V(),frontLeg=V(),basisLeg=new T.Matrix4();
  function segmentLeg(part,a,b,yaw){
    axisLeg.subVectors(b,a);
    part.position.copy(a);
    part.scale.y=axisLeg.length();
    axisLeg.normalize();
    frontLeg.set(Math.sin(yaw),0,Math.cos(yaw));
    orthLeg.crossVectors(axisLeg,frontLeg).normalize();
    frontLeg.crossVectors(orthLeg,axisLeg);
    part.quaternion.setFromRotationMatrix(basisLeg.makeBasis(orthLeg,axisLeg,frontLeg));
  }
  function poseLegs(load=0,finish=0,putt=false){
    if(putt){load*=.055;finish*=.055}
    pelvis.position.copy(torso.position);
    pelvis.rotation.set(torso.rotation.x*.39,Math.PI/2-.36*load+.738*finish,0,'YXZ');
    for(const {side,thigh,shin,foot,shade,anchor,contact,angle,support} of legs){
      const trail=side===1;
      const lift=trail?.795*finish:.058*load;
      const yaw=angle+(trail?.616*finish:.05*finish);
      foot.rotation.set(lift,yaw,0,'YXZ');
      foot.position.copy(contact).applyQuaternion(foot.quaternion).negate().add(anchor);
      const ix=Math.min(31,Math.max(0,Math.floor(lift*40)));
      foot.position.y=support[ix]+(support[ix+1]-support[ix])*(lift*40-ix);
      shade.rotation.y=yaw;
      shade.position.set(anchor.x-.182*Math.sin(yaw),.008,anchor.z-.182*Math.cos(yaw));
      shade.scale.set(.159,1,.239-.12*lift);
      shade.material.opacity=.3-.18*lift;
      hipJoint.set(-side*.142,-.059,0).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      ankleJoint.set(0,.143,0).applyQuaternion(foot.quaternion).add(foot.position);
      kneeJoint.copy(ankleJoint).lerp(hipJoint,.491);
      kneeJoint.x+=.103+(trail?.018:.057)*load+(trail?.057:-.062)*finish;
      kneeJoint.z+=.023*side+(trail?.029:.071)*load-(trail?.142:.012)*finish;
      segmentLeg(shin,ankleJoint,kneeJoint,yaw);
      segmentLeg(thigh,kneeJoint,hipJoint,.51*yaw+.49*pelvis.rotation.y);
    }
  }
  poseLegs();

  const grip=subgroup(root),tool=child(grip);
  grip.name='Grip';
  // Club local +Y points to the cap of the handle. The heel is the pivot
  // for each interchangeable club head, with the striking face toward -Z.
  const shaftLength=.834;
  const upClub=V(-.536,.837,-.107).normalize();
  const restQ=new T.Quaternion().setFromUnitVectors(up,upClub);
  const axis=V(upClub.y,-upClub.x,0).normalize(), rollAxis=V(0,1,0);
  tool.ring(0x172239,[[-.183,.021,.021],[.159,.027,.027],[.174,.03,.03],[.181,.03,.03],[.184,.001,.001]]);
  for(const y of [-.171,-.146,.137,.162])tool.ring(y<0?trim:0xeaf4ff,[[y,.028,.028],[y+.009,.028,.028]]);
  tool.ring(0x35415c,[[-shaftLength,.014,.014],[-.399,.018,.018],[-.175,.019,.019]]);
  tool.ring(0xcadbe4,[[-shaftLength,.016,.016],[-.41,.019,.019]]);
  tool.ring(0x182942,[[-shaftLength,.022,.022],[-.765,.022,.022],[-.747,.016,.016]]);
  for(const y of [-.744,-.423,-.389])tool.ring(trim,[[y,.019,.019],[y+.012,.019,.019]]);
  tool.bake();
  const socket=subgroup(grip,0,-shaftLength,0);
  socket.quaternion.copy(restQ).invert(); socket.name='Club heel';
  const wood=subgroup(socket),blade=subgroup(socket),putter=subgroup(socket);
  wood.name='Wood';blade.name='Iron';putter.name='Putter';
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.23});
  {
   const b=sculpt(wood,metal);
   b.ball(0x1b2a49,.092,.001,.047,.134,.073,.108,.13,0,0,22);
   b.ball(0x4772ac,.087,.048,.041,.108,.029,.099,0,0,0,18);
   b.ball(0xe1edf9,.093,.001,-.044,.119,.062,.02,-.16,0,0,18);
   b.line(trim,.009,[[-.011,.046,.067],[.077,.057,.12],[.179,.037,.108]]);
   b.line(0xaebdcc,.008,[[.013,-.042,.067],[.089,-.047,.119],[.186,-.028,.088]]);
   b.bake();
  }
  {
   const b=sculpt(blade,metal);
   b.line(0x9fb9c6,.024,[[-.022,.036,.004],[.003,-.008,.003],[.04,-.034,0]]);
   b.ring(0xd5e8f2,[[-.064,.098,.023,.099,.007],[-.045,.122,.032,.1,.004],[-.024,.119,.034,.102,0],[.028,.107,.022,.112,-.014],[.061,.065,.013,.147,-.027],[.064,.002,.001,.147,-.027]],0,0,0,22);
   b.ball(0x4c647f,.117,-.004,.015,.086,.037,.012,-.37,0,.14);
   b.line(0xffd527,.006,[[.042,-.02,.026],[.103,-.021,.035],[.173,.001,.023]]);
   b.line(0xf7feff,.008,[[.014,-.033,.023],[.131,-.044,.037],[.195,-.031,.02]]);
   for(let i=0;i<4;i++)b.line(0x576775,.0028,[[.038,-.03+i*.016,-.036-i*.002],[.112,-.03+i*.016,-.036-i*.002],[.18,-.03+i*.016,-.034-i*.002]]);
   b.bake();
  }
  {
   const b=sculpt(putter,metal);
   b.line(0xd9edfa,.018,[[-.022,.034,.004],[0,-.006,0],[.042,-.012,-.018]]);
   b.add(new T.BoxGeometry(.231,.074,.074),0x304a66,.097,-.026,-.001);
   b.add(new T.BoxGeometry(.225,.059,.015),0xedfaff,.097,-.019,-.039);
   for(let k of [-1,1])b.add(new T.BoxGeometry(.041,.05,.1),0x98b5c9,.097+k*.094,-.027,.052);
   b.add(new T.BoxGeometry(.013,.006,.071),0xffffff,.097,.014,0);
   b.bake();
  }
  // The gloved left hand is higher on the handle. The right palm cups
  // the lead thumb. Knuckles wrap around opposite sides of the same shaft.
  const arms=[];
  for(const s of [-1,1]){
    const lead=s===-1;
    const upper=subgroup(root),fore=subgroup(root),hand=subgroup(grip);
    hand.name=lead?'Left glove':'Right hand';
    upper.name=lead?'Lead arm':'Trail arm';
    const sleeve=child(upper),arm=child(fore),fingers=child(hand);
    const gripColor=lead?white:skin,shade=tint(gripColor,.73);
    // Shoulder → elbow and elbow → wrist. Axial scaling follows the joint solve.
    sleeve.ring(skin,[[.04,.079,.083],[.47,.102,.108],[.68,.106,.101],[.87,.093,.095],[1,.078,.078]]);
    sleeve.ball(skin,0,.983,0,.081,.214,.079);
    sleeve.ring(base,[[-.254,.011,.011],[-.208,.079,.079],[-.099,.118,.12],[.09,.14,.139],[.3,.137,.139],[.605,.12,.122],[.614,.09,.09]]);
    sleeve.ring(trim,[[.431,.132,.134],[.517,.129,.131]]);
    sleeve.ring(white,[[.538,.126,.128],[.567,.125,.127]]);
    sleeve.bake();
    patch(upper,3,.166,.404,(x,y)=>{
      let a=-x/.137;
      return [Math.sin(a)*.143,.195-y,Math.cos(a)*.143]
    });
    arm.ring(skin,[[0,.078,.078],[.16,.093,.092],[.36,.086,.081],[.64,.065,.067],[.866,.057,.057],[1,.052,.052]]);
    arm.ball(skin,0,.96,0,.056,.181,.058);
    if(lead){
      arm.ring(white,[[.784,.069,.068],[1.08,.064,.064]]);
      arm.ring(home,[[.772,.07,.07],[.847,.07,.07]]);
    }else{
      arm.ring(home,[[.6,.073,.078],[.82,.067,.072]]);
      arm.ring(trim,[[.623,.076,.08],[.687,.075,.079]]);
      arm.add(new T.BoxGeometry(.084,.238,.024),0x233653,0,.708,.071);
      arm.add(new T.BoxGeometry(.062,.159,.026),0x89dcf3,0,.708,.074);
    }
    arm.bake();
    // Pad of the palm, four fingers curled from back to front and thumb.
    fingers.ball(gripColor,-.035,.002,s*.032,.055,.07,.046,0,0,-.07*s);
    fingers.ball(gripColor,-.028,.002,s*.056,.049,.064,.023);
    for(let j=0;j<4;j++){
      const y=.042-j*.028,sz=j===3?.86:1;
      fingers.ball(shade,.008,y,.039*s,.044*sz,.016,.023,0,-.1*s,.1*s,10);
      fingers.ball(gripColor,.033,y+.002,.014*s,.025,.0155,.04*sz,.11*s,0,.08*s,10);
      fingers.ball(gripColor,.018,y-.003,-.018*s,.026,.014,.018,.1*s,0,0,10);
    }
    fingers.ball(gripColor,.004,-.017,-.046*s,.024,.055,.021,-s*.16,0,-.42,12);
    if(lead){
      fingers.ball(home,-.042,.012,-.073,.031,.026,.009);
      fingers.ball(trim,-.041,.012,-.08,.019,.014,.006);
    }
    fingers.bake();
    arms.push({s,upper,fore,hand});
  }
  const smooth=(x)=>x*x*(3-2*x),sat=x=>Math.min(1,Math.max(0,x));
  const pose=new T.Matrix4();
  const shoulder=V(),wrist=V(),elbow=V(),pole=V();
  const hinge=new T.Quaternion(),twist=new T.Quaternion();
  const contact=V(-.097,.078,.128).addScaledVector(upClub,shaftLength);
  const backCurve=new T.CatmullRomCurve3([contact.clone(),V(-.565,.828,.283),V(-.711,1.027,.563),V(-.991,1.352,.721),V(-1.277,1.58,.687)]);
  const throughCurve=new T.CatmullRomCurve3([contact.clone(),V(-.551,.852,-.307),V(-.74,1.07,-.639),V(-1.004,1.383,-.767),V(-1.285,1.59,-.762)]);
  const cock=(x)=>x*1.68+1.83*smooth(sat((x-.16)/.84));
  function update(t,phase='idle',swing=0,putt=false,club=2){
    const playing=phase==='swing',cheer=phase==='celebrate',show=phase==='lineup';
    const p=sat(swing);
    // At the top the club lies across the trail shoulder. The wrists release
    // last on the way down, with the heel square at p=.55.
    const load=playing?(p<.36?smooth(p/.36):p<.55?1-((p-.36)/.19)**2:0):0;
    const finish=playing&&p>=.55?1-(1-(p-.55)/.45)**3:0;
    const address=playing?1-smooth(sat(p/.22)):1;
    const turn=putt?(finish-load)*.085:finish-load;
    const tilt=show?.085:cheer?.04:putt?.356:.315-.21*finish-.074*load;
    const breath=playing||cheer?0:.006*Math.sin(t*2.55);
    root.position.y=cheer?.075*Math.max(0,Math.sin(t*7.7)):0;
    torso.rotation.set(tilt,cheer?.84:show?1.04:1.504+turn*(turn>0?1.53:1.43),cheer?-.08:.067+.08*turn,'YXZ');
    torso.position.set(-1.1+(show?.04:0),.77+breath+(putt?-.019:.036*finish-.022*load),turn*-.117);
    poseLegs(load,finish,putt);
    const neck=V(0,.65,0).applyQuaternion(torso.quaternion).add(torso.position);
    head.position.copy(neck).add(V((show||cheer?.016:.093)-.064*finish,.349-.033*tilt,show?.041:.01-.114*load));
    const look=putt?0:smooth(sat((finish-.19)/.81));
    const glance=!playing&&!cheer&&!show?.46*Math.pow(Math.max(0,Math.sin(t*.9-1.5)),6):0;
    head.rotation.set(cheer?-.115:show?-.024:.293-.39*look-.116*glance,.96+(cheer?-.35:show?-.19:1.12*look-.086*load+glance),-.038+.025*Math.sin(1.22*t),'YXZ');
    const blink=(t+.12)%3.66;
    for(const g of blinkers)g.scale.y=Math.min(1,.069+Math.abs(blink-3.512)*12);
    let theta=0;
    if(putt){
      const pendulum=turn*3.68;
      grip.position.copy(contact);
      grip.position.z-=pendulum*.553;
      grip.position.y+=.23*pendulum*pendulum;
      theta=pendulum;
    }else{
      (load>0?backCurve:throughCurve).getPoint(load||finish,grip.position);
      theta=(load>0?-1:1)*cock(load||finish);
    }
    // Rigid shoulder girdle. Let the scapulae move into the turn.
    // Tiny address waggle. Club stays behind the ball on the strike line.
    grip.position.z+=address*(.089+.012*Math.sin(3*t));
    grip.position.x-=address*.049;
    grip.position.y+=breath;
    if(show){grip.position.set(-.64,.876,.007);theta=.14}
    grip.quaternion.setFromAxisAngle(axis,theta).multiply(restQ)
      .multiply(twist.setFromAxisAngle(rollAxis,putt?0:turn*.61));
    if(cheer){
      grip.position.set(-.617,1.248+.05*Math.sin(t*7.7),.32);
      grip.quaternion.setFromAxisAngle(V(0,0,1),2.92+.05*Math.sin(8*t));
    }
    wood.visible=!putt&&club<2;blade.visible=!putt&&club>=2;putter.visible=putt;
    for(const {s,upper,fore,hand} of arms){
      const lead=s<0;
      shoulder.set(-s*.28,.5,.025).applyQuaternion(torso.quaternion).add(torso.position);
      if(!putt){
        const follow=lead?load:finish;
        shoulder.z+=.151*turn*-1*follow;
        shoulder.x-=.072*follow;
        shoulder.y+=.04*follow;
      }
      hand.position.set(0,-.058*s,0);
      if(cheer&&lead) hand.position.set(-.91,1.52+.116*Math.sin(t*7.7),-.68)
        .sub(grip.position).applyQuaternion(hinge.copy(grip.quaternion).invert());
      wrist.set(-.069,lead?.026:.011,s*.036).add(hand.position).applyQuaternion(grip.quaternion).add(grip.position);
      // Each elbow bends in the plane spanned by the arm and its own pole.
      const delta=wrist.clone().sub(shoulder),reach=delta.length();
      delta.normalize();
      pole.set(-.77,-.59,.52*s);
      pole.addScaledVector(delta,-pole.dot(delta)).normalize();
      const bend=putt?.073:lead?.045+.034*load+.12*finish:.104+.129*load+.015*finish;
      elbow.copy(shoulder).lerp(wrist,.495).addScaledVector(pole,Math.min(bend,reach*.45));
      upper.position.copy(shoulder);upper.scale.y=elbow.distanceTo(shoulder);
      const y=elbow.clone().sub(shoulder).normalize();
      const normal=V(0,0,s),x=y.clone().cross(normal).normalize(),z=x.clone().cross(y);
      upper.quaternion.setFromRotationMatrix(pose.makeBasis(x,y,z));
      fore.position.copy(elbow);fore.scale.y=elbow.distanceTo(wrist);
      fore.quaternion.setFromUnitVectors(up,wrist.sub(elbow).normalize());
    }
  }
  return update;
}

export function createGolfer(){
  const group=new T.Group();
  let tick,lastKit=-1,lastId=-1;
  function dress(index=0,kit=0){
    if(index===lastId&&kit===lastKit)return;
    const materials=new Set();
    group.traverse(m=>{if(m.isMesh){m.geometry.dispose();materials.add(m.material)}});
    for(const m of materials){m.map?.dispose();m.dispose()}
    group.clear();lastId=index;lastKit=kit;
    tick=character(group,index,kit);tick(0);
  }
  dress();
  return {group,update:(...args)=>tick(...args),dress};
}
