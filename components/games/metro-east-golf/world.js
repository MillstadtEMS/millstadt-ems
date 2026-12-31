import {clubhouse} from './clubhouse.js';
import {atmosphere,ground,lake,cartTrail} from './landscape.js';
import {plantTrees} from './arboretum.js';
import {gooseD,cartD,hole as layout,venue,courseID,edge,route,byPath} from './course.js';
import * as T from 'three';
import {createStretcher} from './stretcher.js';
import {gooseX,cartX,height,greenDist,shore,fairDist,teeDist,seeded,smooth,mix,pin} from './course.js';
const {sin,cos,PI,abs}=Math;
const tau=2*PI;

function canvas(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
export function makeWorld(scene){
 const rnd=seeded(18289+layout.num*1037+courseID),R=(a,b)=>mix(a,b,rnd()),pick=a=>a[Math.floor(rnd()*a.length)];
 const sky=atmosphere(scene);
 const hemi=new T.HemisphereLight(0xeef6ff,0xd5dfc3,1.55);
 scene.add(hemi);
 const sun=new T.DirectionalLight(0xffefd6,2.18);sun.position.set(-7,11,5);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.2,far:50});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.016;sun.shadow.bias=-.00022;sun.shadow.radius=2;
 scene.add(sun,sun.target);
 const course=ground(scene);
 // Blend into rolling farmland beyond the current playable corridor.
 const fields=new T.PlaneGeometry(860,840,144,144);fields.rotateX(-PI/2);fields.translate(0,-3,-pin/2);
 const verts=fields.attributes.position,colors=[];
 for(let i=0;i<verts.count;i++){
   const x=verts.getX(i),d=-verts.getZ(i),rim=Math.max(Math.abs(x)-edge,Math.abs(d-pin/2-4)-pin/2-30);
   const y=smooth(5,32,rim)*(9+sin(x*.039+d*.03)*3.3+sin(x*.089-d*.061)*2.4);
   verts.setY(i,y-3);
   const gloss=.79+.13*sin(x*.042-d*.106)+.08*sin(x*.181)*sin(d*.277);
   colors.push(.124*gloss,.274*gloss,.047*gloss)
 }
 fields.computeVertexNormals();fields.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 scene.add(new T.Mesh(fields,new T.MeshLambertMaterial({vertexColors:true})));
 const groups=new Map(),unit=new T.Object3D(),color=new T.Color();
 const shapes={puff:new T.IcosahedronGeometry(1,1), cloud:new T.SphereGeometry(1,12,8), ball:new T.SphereGeometry(1,20,12), rock:new T.DodecahedronGeometry(1), cone:new T.ConeGeometry(1,1,10), cyl:new T.CylinderGeometry(1,1,1,12),box:new T.BoxGeometry(1,1,1), leaf:new T.CylinderGeometry(.14,1,1,10),blade:new T.ConeGeometry(1,1,3)};
 const lit=new T.MeshLambertMaterial(),bright=new T.MeshBasicMaterial();
 const ornament=seeded(88221),between=(a,b)=>mix(a,b,ornament());
 function put(kind,x,y,d,a,b,c,hex,rx=0,ry=0,rz=0,unlit=false){
 let key=kind+(unlit?'_sun':'');if(!groups.has(key))groups.set(key,{kind,unlit,items:[]});
 unit.position.set(x,y,-d);unit.rotation.set(rx,ry,rz);unit.scale.set(a,b,c);unit.updateMatrix();
 groups.get(key).items.push([unit.matrix.clone(),hex]);
 }
 const box=(...a)=>put('box',...a),puff=(...a)=>put('puff',...a),pole=(x,y,d,r,h,c,ax=0,az=0)=>put('cyl',x,y,d,r,h,r,c,ax,0,az);
 const shadeTex=canvas(64,64,(c)=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#182c1cc0');g.addColorStop(.66,'#152d2260');g.addColorStop(1,'#14291500');c.fillStyle=g;c.fillRect(0,0,64,64)});
 const spots=[];
 // Bake broad ground shadows into the terrain itself to avoid projecting
 // a flat disc across the hills. Small contact shadows use soft stamps.
 function grassShadow(x,d,w,l,alpha){
  const {width,height:h,widthSegments:nx,heightSegments:ny}=course.geometry.parameters;
  const {position:p,color:c}=course.geometry.attributes;
  const sx=nx/width,sd=ny/h;
  const x0=Math.max(0,Math.floor((x-w+width/2)*sx)),x1=Math.min(nx,Math.ceil((x+w+width/2)*sx));
  const j0=Math.max(0,Math.floor((pin/2+4+h/2-d-l)*sd)),j1=Math.min(ny,Math.ceil((pin/2+4+h/2-d+l)*sd));
  for(let j=j0;j<=j1;j++)for(let i=x0;i<=x1;i++){
   const m=j*(nx+1)+i,rr=((p.getX(m)-x)/w)**2+((p.getZ(m)+d)/l)**2;
   if(rr>1)continue;
   const shade=(1-smooth(.25,1,rr))*alpha;
   c.setXYZ(m,c.getX(m)*(1-shade),c.getY(m)*(1-shade*.84),c.getZ(m)*(1-shade*.36));
  }
 }
 function shadow(x,d,w,l){
 let y=height(x,d);if(y<0)return;
 let dx=(height(x+.5,d)-height(x-.5,d)),dz=height(x,d-.5)-height(x,d+.5);
 let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-dx,1,-dz).normalize());
 spots.push(new T.Matrix4().compose(new T.Vector3(x,y+.036,-d),q,new T.Vector3(w,1,l)));
 }
 cartTrail(scene);
 const elm=!!courseID,signature=!elm&&layout.num===3,ninth=elm&&layout.num===9;
 let tx=-30,td=96;
 const trees=[];
 function tree(x,d,h,detail=true,kind){
  if(Math.abs(x)>edge-1||shore(x,d)<.64||fairDist(x,d)<1||greenDist(x,d)<1.65||teeDist(x,d)<1.35)return;
  if(signature&&d>45&&x<0&&Math.abs(x-d*tx/td)<6&&h>8)h=6;
  if(ninth&&x>3&&d>pin-12&&x<33)return;
  if(byPath(x,d,1.39))return;
  if(trees.some(t=>(t.x-x)**2+(t.d-d)**2<(h*.246)**2))return;
  let y=height(x,d);
  if(d>pin+34||d< -26)y=-2;
  trees.push({x,d,h,y,detail,kind:kind||(shore(x,d)<3?'willow':pick(elm?['elm','oak','oak','elm','pine']:['oak','pine','elm','oak','oak','pine']))});
  grassShadow(x+h*.32,d-h*.24,h*.51,h*.42,.53);grassShadow(x,d,h*.21,h*.17,.44);
 }
 // Tall stands outside the landing area, smaller open groves framing the tee.
 for(let i=0;i<178;i++){
   let u=i*tau/178;
   tree((edge-R(3,13))*sin(u),pin/2+(pin/2+R(17,32))*cos(u),R(7,17),false)
 }
 for(let j=0;j<(elm?86:145);j++){
  const d=R(-7,pin+16),x=route(d)+pick([-1,1])*R(elm?13:10.6,elm?39:30);
  if(d<12&&x>0&&x<20||Math.abs(x)<10&&d<pin-1)continue;
  tree(x,d,R(5.5,12.5),j<73);
 }
 for(let i=0;i<(elm?10:19);i++)tree(R(-28,28),pin+R(10,21),R(5,11),true);
 if(signature||ninth){
  for(const [x,d,h,k] of [[-11,7,8,'oak'],[-16,14,11,'elm'],[13,9,9,'oak'],[18,12,13,'elm'],[-15,38,9,'willow'],[16,42,9,'willow'],[-17,61,7,'elm'],[14,62,9,'oak'],[-19,28,10,'pine']])tree(x,d,h,true,k)
 }
 // A distant tree belt closes the horizon through openings between trunks.
 for(let j=0;j<88;j++){
   const d=pin+28+R(1,6),x=R(-edge+1,edge-1);
   tree(x,d,R(6,13),false)
 }
 const sway=plantTrees(scene,trees,39999+layout.num*53+courseID);
 for(const poly of layout.water){
  let p=poly.at(-1);
  for(const q of poly){
   let n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*.98);
   for(let i=0;i<n;i++){
    let x=mix(p[0],q[0],i/n)/2.5,d=mix(p[1],q[1],i/n)/2.5;
    if(abs(x)>edge-2||d< -6||d>pin+18||abs(x)<2.5||sin(x*2+d*.92)<-.4)continue;
    if(rnd()<.12){let r=R(.11,.36);put('rock',x,.012,d,r,r*.67,r*.74,pick([0x7f847d,0xa59976,0x94917b]),0,R(0,3))}
    else for(let j=0;j<7;j++)put('blade',x+R(-.22,.22),.11,d+R(-.2,.2),.023,R(.25,.89),.039,pick([0x5d7732,0xa09237,0x93963b]),0,0,R(-.4,.4))
   }
   p=q
  }
 }
 for(let i=0;i<2300;i++){
   const x=R(-10,10),d=R(-5,13);if(teeDist(x,d)<1.10||shore(x,d)<.35||byPath(x,d,.71))continue;
   const y=height(x,d),h=R(.028,.134);
   for(let j=-1;j<2;j++)put('blade',x+j*.027,y+h*.36,d,.014,h,.02,pick([0x629628,0x9ca944,0x426d22]),0,0,-j*.4)
 }
 // Original local landmarks at the two featured par threes.
 function label(x,y,d,w,h,tex,angle=0){
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 m.rotation.y=angle;m.position.set(x,y,-d);scene.add(m);return m;
 }
 if(signature){
  const level=height(tx,td),y=level+14.7;
  for(let i of [-1,1])for(let j of [-1,1]){
   const x=tx+i*1.82,d=td+j*1.82;
   pole(x,level+6.5,d,.136,14,0xdde2e5);
   for(let k=0;k<3;k++){
    const a=level+k*3.84+2.13;
    pole(tx,a,d,.053,5.27,0xb5bec3,0,i*.76);
    pole(x,a,td,.053,5.27,0xb5bec3,j*.76);
    box(tx,a+1.9,d,3.8,.11,.11,0xefefef);box(x,a+1.9,td,.11,.11,3.8,0xd6e2e4);
   }
  }
  pole(tx,level+6,td,.46,13,0xd5dde2);
  put('ball',tx,y-1.58,td,3.45,2.07,3.45,0xe4e8e7);
  pole(tx,y,td,3.53,4.14,0xfffef0);pole(tx,y+2.04,td,3.72,.18,0x697984);
  pole(tx,y-1.94,td,3.72,.21,0x657884);pole(tx,y+4.14,td,.088,1.1,0xffffff);
  put('cone',tx,y+2.98,td,3.82,1.83,3.82,0x9babb1);
  put('ball',tx,y+4.72,td,.17,.17,.17,0xff4309);
  label(tx+.92,y,td-3.44,5.72,1.25,canvas(512,128,c=>{c.fillStyle='#152740';c.textAlign='center';c.font='900 82px Arial';c.fillText('MILLSTADT',256,92,493)}),.26);
 }
 if(ninth){
  for(let i=0;i<7;i++){
   const x=2.83+i*.55,d=17.3-.12*i;
   label(x,height(x,d)+.4,d,.56,.71,canvas(100,128,c=>{c.font='900 113px Arial';c.fillStyle='#333d41';c.textAlign='center';c.fillText('ELMWOOD'[i],50,112,97)}),-.23)
  }
 }
 // Parked box ambulance on the far bank. All the solid pieces use the same
 // instanced batches as the course. Two small original vinyl panels add type.
 function ambulance(x,d){
  const ground=height(x,d)+.063;
  const lemon=0xffea0a,navy=0x09203b,tire=0x152035,metal=0xb8d0e1,glass=0x22587b;
  const block=(u,y,z,w,h,b,c,rx=0,ry=0,rz=0)=>box(x+u,ground+y,d-z,w,h,b,c,rx,ry,rz);
  const lip=(u,y,z,r,b,c)=>put('cyl',x+u,ground+y,d-z,r,b,r,c,PI/2,0,0);
  // Gravel shoulder, tinted rocker panels and a black step bumper.
  grassShadow(x+.34,d,5.3,2.3,.68);
  block(0,-.27,0,8.38,.47,2.97,0xb6ada1);
  block(-.12,.74,0,6.94,.49,2.18,navy);
  block(-1.46,1.95,0,4.46,2.37,2.38,lemon);
  block(-1.46,3.15,0,4.48,.12,2.4,0xfdf9eb);
  block(-3.79,.65,0,.37,.18,2.36,tire);
  block(1.64,1.19,0,1.73,.99,2.03,lemon);
  block(1.57,2.14,0,1.53,.99,1.91,lemon);
  block(1.53,2.64,0,1.62,.13,2.06,lemon);
  block(2.89,1.24,0,1.42,.87,1.98,lemon);
  block(3.64,.845,0,.22,.42,2.17,tire);
  block(3.68,1.36,0,.12,.61,1.48,navy);
  for(let i=0;i<4;i++)block(3.76,1.15+i*.119,0,.045,.039,1.42,metal);
  block(2.44,2.145,0,.12,.99,1.84,glass,0,0,.43);
  block(1.52,2.77,0,.31,.16,1.64,0xfc3730);
  block(1.52,2.78,0,.35,.17,.44,0xffffff);
  for(let k of [-1,1]){
    block(1.55,2.14,k*.967,1.21,.73,.064,navy);
    block(1.565,2.14,k*1.01,1.05,.614,.03,glass);
    block(1.31,2.225,k*1.03,.21,.41,.02,0x5786a4,0,0,-.47);
    block(1.97,2.025,k*1.12,.27,.36,.198,tire);
    block(1.125,1.53,k*1.038,.26,.058,.045,navy);
    block(1.53,.604,k*1.074,1.67,.118,.266,metal);
    block(3.665,1.434,k*.886,.091,.208,.358,0xfffdf3);
    block(3.675,1.232,k*.889,.092,.114,.352,0xf58833);
    block(-1.46,.85,k*1.195,4.37,.19,.074,metal);
    block(-1.46,1.43,k*1.2,4.46,.24,.062,navy);
    block(-1.46,1.61,k*1.214,4.46,.062,.048,0xee272c);
    for(let u of [-3.28,-1.48,.365]){
     block(u,2.905,k*1.195,.51,.258,.074,navy);
     block(u,2.916,k*1.239,.401,.166,.036,u===-1.48?0xfefefe:0xf02c2b);
    }
    for(let u of [-2.987,-.796]){
     block(u,1.19,k*1.248,.045,.55,.031,0x435576);
     block(u+.18,1.226,k*1.247,.21,.087,.041,0xd0dee2);
    }
    for(let u of [-2.06,2.86]){
     const w=u<0?1.17:1.045;
     lip(u,.579,k*(w-.051),.666,.207,navy);
     lip(u,.524,k*w,.525,.297,tire);
     lip(u,.524,k*(w+.15),.341,.036,metal);
     lip(u,.524,k*(w+.175),.229,.044,0x506178);
     lip(u,.524,k*(w+.201),.136,.042,0xe4eef3);
    }
  }
  for(let k of [-1,1])for(let i=0;i<5;i++){
    block(-3.701,1.16+.386*i,k*.563,.028,.189,1.296,0xf4412e,-k*.445);
  }
  const decal=canvas(768,212,c=>{
   c.textAlign='center';c.fillStyle='#071c39';c.font='900 italic 93px Arial';c.fillText('MILLSTADT',466,99,548);
   c.fillRect(194,111,545,8);c.font='900 italic 82px Arial';c.fillText('EMS  3935',467,195,539);
   c.translate(92,109);
   for(let j=0;j<3;j++){
    c.fillStyle='#064992';c.fillRect(-24,-86,48,172);c.rotate(PI/3)
   }
   c.fillStyle='white';c.fillRect(-5,-56,10,112);
   c.strokeStyle='white';c.lineWidth=7;c.beginPath();c.moveTo(-21,-37);c.bezierCurveTo(37,-24,-35,-1,11,35);c.stroke();
  });
  for(let k of [-1,1])label(x-1.46,ground+2.197,d-1.214*k,4.176,1.075,decal,k<0?PI:0);
 }
 if(signature)ambulance(-19,52);
 // Clubhouse with open veranda and striped awning.
 if(ninth)clubhouse({box,pole,put,shadow,label,grassShadow,canvas,height,pin});
 if(layout.num===18)for(let j of [-1,0,1]){
 let x=-22+6*j,d=pin+9,y=height(x,d);
 box(x,y+1.7,d,6.1,4.2,5,0xffe9b5);
 put('cone',x,y+4.64,d,5.47,2.32,5.49,0x984732,0,PI/4);
 for(let i=-1;i<=1;i++){
 box(x+i*1.56,y+1.7,d-2.51,1.22,2.28,.08,0x36667c);
 box(x+i*1.56,y+1.7,d-2.6,.08,2.3,.09,0xfffae7);
 pole(x+i*1.93,y+1,d-3.6,.095,4.9,0xfff5d8);
 }
 box(x,y+3.3,d-3.1,6.3,.23,2.16,0xb35429,-.35);
 }
 // Blue tee markers, a painted band and a soft turf shadow.
 for(let k of [-1,1]){
 let x=k*2.45,ty=height(0,0)-2.75;put('ball',x,ty+2.86,.11,.152,.148,.152,0x1068de);
 pole(x,ty+2.866,.11,.158,.019,0xe5f7ff);
 pole(x,ty+2.777,.11,.143,.056,0x0d325c);shadow(x+.05,.14,.55,.36);
 put('ball',x-.073,ty+2.96,.038,.029,.024,.026,0xb7e3ff);
 }
 let sx=ninth?4.19:!elm&&layout.num===2?3.03:3.59,sd=4.08,sy=height(sx,sd);
 for(let k of [-1,1]){
  box(sx+k*.76,sy+.68,sd,.125,1.52,.16,0x673f25);
  box(sx+k*.76,sy+1.44,sd,.16,.09,.19,0xad8845)
 }
 box(sx,sy+1.01,sd,1.96,1.09,.166,0x654528);
 label(sx,sy+1.01,sd-.087,1.88,1,canvas(752,400,c=>{
  c.fillStyle=elm?'#192f4b':'#153c32';c.fillRect(0,0,752,400);
  c.strokeStyle='#eac78d';c.lineWidth=5;c.strokeRect(12,12,728,376);
  c.textAlign='center';c.fillStyle='#ffeac4';c.font='bold 76px Georgia';c.fillText(venue.name.toUpperCase(),376,103,655);
  c.fillStyle='#e0c085';c.fillRect(50,136,655,3);
  c.font='bold 190px Georgia';c.fillText(layout.num,172,310,206);
  c.fillRect(302,175,3,161);c.font='900 60px Arial';c.fillStyle='#fffeee';
  c.fillText('PAR  '+layout.par,509,243);c.fillText(layout.yards+'  YDS',509,319);
 }));
 for(let i=0;i<92;i++){
  let x=(i<46?-1:1)*R(3.22,5.35),d=R(4,5.42),y=height(x,d),r=R(.1,.32);
  puff(x,y+.06,d,r*1.42,r,r,pick([0x4c971c,0x45922e,0x2c8746]));
 }
 // Low flowers sit against the sign border, well outside the ball's sight line.
 for(let side of [-1,1]){
  for(let i=0;i<30;i++){
   const x=side*between(3.03,5.05),d=between(3.68,4.16),y=height(x,d);
   const h=between(.115,.315),r=between(.049,.09),u=between(0,PI);
   const c=[0xfff9df,0xffa632,0xff5d54,0xfff7ec,0xf66d99][i%5];
   for(let j=-1;j<2;j++)put('blade',x+j*.036,y+h*.39,d,.064,h*.91,.054,[0x68ad26,0x18783c,0x397f26][j+1],0,0,-j*.67);
   for(let j=0;j<5;j++){
    const a=u+j*tau/5;
    put('rock',x+r*cos(a)*.59,y+h+r*sin(a)*.51,d+r*sin(a)*.21,r*.56,r*.51,r*.26,c,-.44,0,a);
   }
   put('rock',x,y+h+.012,d-r*.24,r*.395,r*.39,r*.28,0xffc430);
  }
  // Narrow tufted natural edge framing the manicured turf.
  for(let i=0;i<118;i++){
   const x=side*between(2.8,5.65),d=between(3.81,4.41),h=between(.03,.23);
   put('blade',x,height(x,d)+h*.39,d,.033,h,.025,i%2?0x97d332:0x47992f,0,0,between(-.7,.7));
  }
 }
 // A striped balloon. Bake all sixteen fabric panels into one vertex-colored mesh.
 const balloon=new T.Group(),canopy=new T.BufferGeometry();
 const pts=[.22,.36,.64,.92,1,1,.89,.64,.29,.001].map((r,i)=>new T.Vector2(r*2.43,[0,.7,1.55,2.75,3.65,4.19,5.05,5.65,6.03,6.1][i]));
 const seams=[],cloth=[],norms=[];
 for(let i=0;i<16;i++){
  const panel=new T.LatheGeometry(pts,4,tau*i/16,tau/16);
  const p=panel.attributes.position,n=panel.attributes.normal;
  color.set([0xf23730,0xff8e16,0xffe32f,0xfffbeb][i%4]);
  for(const j of panel.index.array){
   seams.push(p.getX(j),p.getY(j),p.getZ(j));norms.push(n.getX(j),n.getY(j),n.getZ(j));cloth.push(color.r,color.g,color.b);
  }
  panel.dispose();
 }
 for(const [attr,data] of [['position',seams],['normal',norms],['color',cloth]])canopy.setAttribute(attr,new T.Float32BufferAttribute(data,3));
 balloon.add(new T.Mesh(canopy,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
 let basket=new T.Mesh(new T.BoxGeometry(.88,.7,.88),new T.MeshLambertMaterial({color:0x884827}));basket.position.y=-1.36;balloon.add(basket);
 for(let i of [-1,1]){let m=new T.Mesh(new T.CylinderGeometry(.03,.03,1.3,5),lit);m.position.set(i*.36,-.56,0);balloon.add(m)}
 balloon.position.set(7.3,18,-87);balloon.visible=signature||layout.num===1;scene.add(balloon);
 const swim=new T.Vector2(),water=lake(scene,swim);
 // Depth-safe batches for trees, props and ground contact shadows.
 for(let {kind,unlit,items} of groups.values()){
 const batch=new T.InstancedMesh(shapes[kind],unlit?bright:lit,items.length);
 items.forEach(([m,c],j)=>{batch.setMatrixAt(j,m);batch.setColorAt(j,color.set(c))});
 scene.add(batch);
 }
 const stamps=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,opacity:.7}),spots.length);
 spots.forEach((m,i)=>stamps.setMatrixAt(i,m));scene.add(stamps);
 const stretcher=createStretcher();
 const contact=new T.Mesh(new T.PlaneGeometry(3,1.45).rotateX(-PI/2),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,opacity:.8}));
 contact.position.y=.044;stretcher.add(contact);scene.add(stretcher);
 // All five geese are animated assemblies of the same small sphere.
 const flock=Array.from({length:5},()=>new T.Group()),parts=[];
 function plumage(c,x,y,z,a,b,l,angle=0){
  unit.position.set(x,y,z);unit.scale.set(a,b,l);unit.rotation.set(0,0,angle);unit.updateMatrix();
  parts.push([unit.matrix.clone(),c]);
 }
 plumage(0xfffefa,0,.27,0,.38,.26,.26);
 plumage(0xfff9eb,-.323,.324,0,.173,.089,.16,-.35);
 plumage(0xffffff,.26,.6,0,.107,.377,.109,-.16);
 plumage(0xffffff,.33,.926,0,.156,.16,.162);
 plumage(0xff8923,.496,.906,0,.156,.063,.106);
 plumage(0xd75911,.492,.883,0,.151,.015,.105);
 for(let k of [-1,1]){
  plumage(0xf0ece0,-.04,.26,k*.19,.31,.175,.098,.21);
  plumage(0xfffef6,-.027,.314,k*.224,.24,.127,.072,.18);
  plumage(0x181410,.379,.964,k*.143,.036,.044,.028);
  plumage(0xffffff,.391,.978,k*.165,.012,.014,.009);
  plumage(0xff8221,k*.106,.032,0,.119,.036,.106);
 }
 const feathers=new T.InstancedMesh(new T.SphereGeometry(1,14,9),lit,flock.length*parts.length);
 feathers.castShadow=true;feathers.instanceMatrix.setUsage(T.DynamicDrawUsage);feathers.frustumCulled=false;
 for(let i=0;i<feathers.count;i++)feathers.setColorAt(i,color.set(parts[i%parts.length][1]));
 scene.add(feathers);
 // Broad, banked V silhouettes well above the flight corridor.
 const birdsGeometry=new T.BufferGeometry();
 const wings=new T.BufferAttribute(new Float32Array(3*3*3*2*3),3).setUsage(T.DynamicDrawUsage);
 birdsGeometry.setAttribute('position',wings);
 const birds=new T.Mesh(birdsGeometry,new T.MeshBasicMaterial({color:0x244959,side:T.DoubleSide}));
 birds.frustumCulled=false;scene.add(birds);
 function glide(t){
  let k=0;
  const lead=39*sin(t*.09+.002);
  for(let i=0;i<3;i++){
   const x=lead-1.64*i,y=18+.82*sin(t*.54+i*.33)-.51*i,d=-60+2.35*i;
   const stroke=.105+.232*sin(t*3.12+i*.7);
   for(let j of [-1,1]){
    const a=x+j*.41,b=y+stroke,c=x+j*.89,e=b-.09+.08*sin(t*3.12-1.5+i*.7);
    wings.setXYZ(k++,x,y,d+.19);wings.setXYZ(k++,a,b,d);wings.setXYZ(k++,x,y-.099,d-.17);
    wings.setXYZ(k++,a,b,d);wings.setXYZ(k++,a,b-.112,d-.16);wings.setXYZ(k++,x,y-.099,d-.17);
    wings.setXYZ(k++,a,b,d);wings.setXYZ(k++,c,e,d+.06);wings.setXYZ(k++,a,b-.112,d-.16);
   }
  }
  wings.needsUpdate=true;
 }
 const cupY=height(0,pin);
 const hole=new T.Mesh(new T.CircleGeometry(.135,32).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x162631}));
 hole.position.set(0,cupY+.012,-pin);hole.rotation.z=.035;scene.add(hole);
 const stick=new T.Group();
 for(let i=0;i<6;i++){
 let seg=new T.Mesh(new T.CylinderGeometry(.018,.018,.48,10),new T.MeshBasicMaterial({color:i%2?0xffffff:0x313949}));seg.position.y=.24+.48*i;stick.add(seg);
 }
 let flagGeo=new T.PlaneGeometry(1.24,.82,10,1);flagGeo.translate(.62,2.47,0);
 let flag=new T.Mesh(flagGeo,new T.MeshBasicMaterial({side:T.DoubleSide,map:canvas(256,160,c=>{c.fillStyle='#fa3831';c.fillRect(0,0,256,160);c.fillStyle='#fff';c.textAlign='center';c.font='900 140px Arial';c.fillText(layout.num,126,130,211)})}));
 stick.add(flag);stick.position.set(0,cupY,-pin);scene.add(stick);
 function update(t,focus,camera){
  let cx=cartX(t);
  stretcher.position.set(cx,height(cx,cartD),-cartD);
  stretcher.rotation.z=Math.atan(height(cx+.5,cartD)-height(cx-.5,cartD));
  stretcher.rotation.x=Math.atan(height(cx,cartD+.5)-height(cx,cartD-.5));
  glide(t);
  swim.set(gooseX(0,t),Math.tanh(cos(t*.21)*4.2));
  sky.position.copy(camera.position);sky.material.uniforms.wind.value=t;water.update(t);sway?.(t);
  balloon.position.y=18.08+.36*sin(t*.49);balloon.rotation.y=t*.13;
  sun.target.position.copy(focus);sun.position.copy(focus).add(new T.Vector3(-8,11,5));
  let a=flagGeo.attributes.position;
  for(let i=0;i<a.count;i++)a.setZ(i,a.getX(i)*.1*sin(a.getX(i)*6-t*5));a.needsUpdate=true;
  stick.rotation.y=Math.atan2(camera.position.x,camera.position.z+pin);
  for(let i=0;i<flock.length;i++){
   let x=i===0?2.27+.18*sin(t*.42):i===1?-4.45+.31*cos(t*.61):gooseX(i-2,t);
   let d=i===0?2.85:i===1?2.39:gooseD+(i-2)*.9;let g=flock[i];
   g.position.set(x,(i>1?-.14:height(x,d))+.024*sin(t*3.5+i),-d);
   g.rotation.y=(i===0?3.45:i===1?-.31:PI*.5*(1-swim.y))+.2*sin(t*1.1+i);
   g.rotation.z=.045*sin(t*3+i);g.scale.setScalar(i===0?.63:i===1?.57:gooseD<0?0:1.05);
   g.updateMatrix();
   for(let j=0;j<parts.length;j++)feathers.setMatrixAt(i*parts.length+j,unit.matrix.multiplyMatrices(g.matrix,parts[j][0]));
  }
  feathers.instanceMatrix.needsUpdate=true;
 }
 return {update,flock,stick,sun,shadeTex,reflect:water.reflect,dispose:water.dispose};
}
