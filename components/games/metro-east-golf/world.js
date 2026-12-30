import * as T from 'three';
import {createStretcher} from './stretcher.js';
import {gooseX,cartX,height,greenDist,shore,fairDist,teeDist,sandDist,seeded,clamp,smooth,mix,pin} from './course.js';
const {sin,cos,PI,abs,round}=Math;
const tau=2*PI;
const rnd=seeded(18289),R=(a,b)=>mix(a,b,rnd()),pick=a=>a[Math.floor(rnd()*a.length)];
function canvas(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function turf(){
 let t=canvas(512,512,(c,w,h)=>{
 c.fillStyle='#eeeeee';c.fillRect(0,0,w,h);
 let data=c.getImageData(0,0,w,h);
 for(let i=0;i<w*h;i++){let l=round(R(220,255));for(let j=0;j<3;j++)data.data[4*i+j]=l}
 c.putImageData(data,0,0);
 for(let i=0;i<24000;i++){
  c.fillStyle=pick(['#fff9','#fff9','#fff8','#60814023','#36492118']);let x=rnd()*w,y=rnd()*h;
  c.beginPath();c.moveTo(x,y);c.lineTo(x+R(-3,3),y-R(.8,4.2));c.lineTo(x+1.7,y+.2);c.fill()
 }
 });
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(21,20);return t;
}
function ground(scene){
 let w=126,h=120,nx=330,ny=314, geo=new T.PlaneGeometry(w,h,nx,ny);
 geo.rotateX(-PI/2);geo.translate(0,0,-45);
 let pos=geo.attributes.position,cols=[],color=new T.Color();
 const warmPatch=new T.Color('#bdda37');
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),d=-pos.getZ(i),t=teeDist(x,d),g=greenDist(x,d),s=sandDist(x,d),sh=shore(x,d);
 let y=height(x,d);pos.setY(i,y);
 const f=fairDist(x,d);
 const stripe=sin(d*1.1+.23*x)<0;
 let col=t<1?(stripe?'#a5e641':'#96dc3c'):t<1.1?'#7dcc34':g<=1?(stripe?'#b6ee55':'#ade64a'):g<1.18?'#73c83c':s<1?'#ffe497':s<1.16?'#97bc37':sh<.55?'#e3b969':sh<1?'#a6cd37':d>43&&f<0?((Math.floor((x+d)/3.7)+Math.floor((x-d)/3.7))%2?'#93dc3f':'#81d63a'):'#4da935';
 color.set(col);
 let patch=sin(x*.62+2)*sin(d*.36)+sin(.21*x-.1*d);
 if(t>1&&g>1.2&&s>1.1&&(f>0||d<43)) color.lerp(warmPatch,clamp(.21*patch+.24));
 let shade=1+.022*patch+R(-.025,.025);
 cols.push(color.r*shade,color.g*shade,color.b*shade);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
 let mat=new T.MeshLambertMaterial({map:turf(),vertexColors:true});
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 field;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n field=vec2(position.x,-position.z);');
   shader.fragmentShader='varying vec2 field;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float rim=length((field-vec2(0.,74.))/vec2(6.6,6.4))+.026*sin(field.x*.65+field.y*.42);
   float trap=min(length((field-vec2(6.5,68.))/vec2(2.9,2.5)),length((field-vec2(4.6,66.6))/vec2(2.7,1.65)));
   float stripe=.5+.5*smoothstep(-.04,.04,sin(field.y*1.1+field.x*.23));
   vec3 green=mix(vec3(.161,.516,.047),vec3(.39,.756,.071)*(.88+.12*stripe),1.-smoothstep(.996,1.004,rim));
   float fringe=1.-smoothstep(1.14,1.26,rim);
   vec3 grain=texture2D(map,vMapUv).rgb;
   vec2 tee=abs((field-vec2(0.,.2))/vec2(5.5,4.2));
   vec2 p3=tee*tee*tee;
   float shape=dot(p3,p3);
   // Two crossed directions of mowing, with a close-cut fringe on the tee.
   vec2 bands=sin(vec2(field.x*2.24+field.y*1.28,field.y*2.24-field.x*1.28));
   vec2 cut=smoothstep(vec2(-.036),vec2(.036),bands);
   vec3 grass=mix(vec3(.212,.565,.041),vec3(.387,.764,.064),.55*cut.x+.45*cut.y);
   grass=mix(grass,vec3(.114,.398,.036),smoothstep(.97,1.05,shape));
   diffuseColor.rgb=mix(diffuseColor.rgb,grass*grain,1.-smoothstep(1.56,1.72,shape));
   diffuseColor.rgb=mix(diffuseColor.rgb,green*grain,fringe);
   vec3 sand=mix(vec3(.25,.5,.046),vec3(.98,.748,.31),1.-smoothstep(.99,1.01,trap));
   sand*=1.-.23*smoothstep(.70,.98,trap)*(1.-smoothstep(1.,1.04,trap));
   diffuseColor.rgb=mix(diffuseColor.rgb,sand*grain,1.-smoothstep(1.1,1.29,trap));
   `);
 };
 let mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;scene.add(mesh);
 return mesh;
}
export function makeWorld(scene){
 scene.background=new T.Color('#a9e4fc');
 scene.fog=new T.FogExp2('#b8e5f4',.0059);
 const sky=new T.Mesh(new T.SphereGeometry(245,48,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`
 varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`
 varying vec3 v;
 void main(){vec3 d=normalize(v); vec3 c=mix(vec3(.63,.93,1.),vec3(.035,.414,1.),smoothstep(-.055,.31,d.y));c=mix(c,vec3(.012,.18,.8),smoothstep(.28,.96,d.y));
 float sun=max(0.,dot(d,normalize(vec3(-.54,.412,-1.))));
 c+=vec3(.6,.48,.21)*pow(sun,12.)+vec3(1.,.93,.58)*pow(sun,170.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));
 sky.renderOrder=-1;scene.add(sky);
 const hemi=new T.HemisphereLight(0xfffdfd,0xc5dfeb,1.78);
 scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff1ce,2.04);sun.position.set(-7,11,5);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.2,far:50});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.016;sun.shadow.bias=-.00022;sun.shadow.radius=2;
 scene.add(sun,sun.target);
 const course=ground(scene);
 const apron=new T.Mesh(new T.PlaneGeometry(450,440).rotateX(-PI/2),new T.MeshLambertMaterial({color:0x599e35}));
 apron.position.y=-2.2;scene.add(apron);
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
  const j0=Math.max(0,Math.floor((45+h/2-d-l)*sd)),j1=Math.min(ny,Math.ceil((45+h/2-d+l)*sd));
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
 // Layered hills and a soft cloud bank.
 for(let i=0;i<50;i++){
 let u=i*tau/50,x=121*sin(u),d=43+108*cos(u);
 puff(x,-2,d,R(16,40),R(10,24),R(19,34),pick([0x457f88,0x419281,0x78b777]));
 }
 for(let i=0;i<22;i++){
 let u=i*tau/22+.12,x=98*sin(u),d=33+101*cos(u),y=R(12,36);
 for(let j=-3;j<=3;j++){
 let s=R(3.8,6.3)*(1-.18*abs(j));
 put('cloud',x+4*j,y+s*.4,d+R(-1,1),s*1.85,s*1.16,s,0xfffdf4,0,0,0,true);
 }
 }
 function tree(x,d,h,conifer=false,detail=true){
 let y=height(x,d)-.25;
 if(y<-.2)return;
 // Leave a gap in the trees for the rescue vehicle on the western bank.
 if(d>34&&d<56&&x<0&&x/(d+5)<-.34&&x/(d+5)>-.55){
  x-=12;d=Math.max(49,d);y=height(x,d)-.25;
 }
 if(d>35&&d<65&&x/d<-.255&&x/d>-.37)h*=.61;
 if(abs(x)>16&&d<15)h*=.8;
 const v=rnd(),hue=v<.2?0:v<.52?1:v<.85?2:3;
 let pal=[[0x31712e,0x6daa29,0x91cd27,0xc1e341],[0x0a6045,0x19923b,0x41b93a,0x89d639],[0x136335,0x398e32,0x69b427,0x9cd82d],[0x427429,0x8cb02a,0xb1d63e,0xd6e743]][hue];
 pole(x,y+h*.26,d,h*.052,h*.53,0x895433);
 if(conifer){
 for(let j=0;j<4;j++){let r=h*(.282-j*.043);put('leaf',x,y+h*(.39+.155*j),d,r,h*.414,r,[0x105d42,0x157b48,0x24934d,0x54af3d][j],0,j*.21)}
 }else{
 let rr=h*.32;
 puff(x,y+h*.66,d,rr*1.2,rr*1.2,rr*1.19,pal[1]);
 if(detail){
 for(let j=0;j<8;j++){
 let u=j*2.4,h1=R(.42,.61),rv=rr*R(.5,.78),cx=x+cos(u)*rr*.78,cd=d+sin(u)*rr*.78;
 puff(cx,y+h*h1,cd,rv,rv*1.1,rv,pal[j%2],0,u);
 if(j<3)pole(x+cos(u)*rr*.28,y+h*.39,d+sin(u)*rr*.28,h*.027,h*.36,0x885133,-.64*sin(u),-.64*cos(u));
 puff(cx-.06*h,y+h*(h1+.18),cd,rv,rv,rv,pal[2+(j%2)],.5,u);
 }
 }
 puff(x-h*.07,y+h*.83,d,rr,rr*.84,rr,pal[2],.26,.5);
 }
 if(detail){
  grassShadow(x+h*.23,d+h*.14,h*.52,h*.39,.54);
  grassShadow(x,d,h*.17,h*.15,.46);
  if(!conifer)for(let i=0;i<8;i++){
   const a=between(0,tau),r=h*between(.063,.106),lift=between(.61,.85);
   puff(x+cos(a)*h*.314-r*.41,y+h*lift,d+sin(a)*h*.337,r,r*.94,r,pal[2+i%2],0,a);
  }
 }
 }
 for(let i=0;i<250;i++){
 let u=rnd()*tau;tree(sin(u)*R(40,61),42+cos(u)*R(55,60),R(6,15),rnd()<.37,false)
 }
 for(let i=0;i<100;i++){
 let x=pick([-1,1])*R(19,38),d=R(-8,99);
 if((d<12&&x>0)||(d>63&&d<89&&x<-9)||shore(x,d)<2)continue;
 tree(x,d,R(4,12),rnd()<.3)
 }
 for(let i=0;i<19;i++)tree(R(-31,31),R(86,97),R(4,10),rnd()<.28);
 for(let [x,d,h,p] of [[-11,3.6,5.5],[-13,7,6],[9,6,7.5],[11,7,8],[14,1,13,1],[-13,41,6,1],[13,46,8],[16,48,10,1],[-15,47,7],[-17,53,7],[-16,62,6,1],[14,74,9],[18,69,11,1],[19,77,13],[-13,83,11]])tree(x,d,h,p);
 // Tufted margins, stones, bank reeds and daisies.
 for(let i=0;i<1650;i++){
 let x=R(-18,18),d=R(-5,12);
 if(teeDist(x,d)<1.05||shore(x,d)<.1)continue;
 let y=height(x,d),h=R(.035,.19),c=pick([0x649c2b,0x91be31,0x9ddc44,0x4e9c20]);
 for(let j=-1;j<=1;j++)put('blade',x+j*.045,y+h*.32,d,.035,h,.02,c,0,0,-j*.4);
 if(rnd()<.11){let r=R(.04,.083);puff(x,y+h,d,r,r*.84,r,pick([0xffed52,0xfffcf1,0xff873e,0xffbc54]))}
 }
 for(let i=0;i<170;i++){
 let x=R(-25,20),d=i%2?8.7+1.8*sin(x*.24):40+3*sin(x*.165)+sin(x*.41);
 if(abs(x)<4)continue;
 if(i%3==0){let r=R(.24,.82);put('rock',x,.02,d,r,r*.67,r*.74,pick([0x8a9da4,0xc5c69e,0x717f78]),0,R(0,3));}
 else for(let j=0;j<4;j++)put('blade',x+R(-.24,.24),.17,d+R(-.21,.21),.08,R(.5,1.6),.14,pick([0x599e43,0x87c637]),0,0,R(-.43,.43));
 }
 for(let i=0;i<110;i++){
 let x=pick([-1,1])*R(6.3,17),d=R(3.8,8.8);
 if(shore(x,d)<1)continue;
 let r=R(.32,1.04);puff(x,height(x,d)+.08,d,r,r*.81,r,pick([0x489738,0x63ac2e,0x8ac531,0x36782b]));shadow(x,d,r*2.4,r*2)
 }
 // Soft drifts of wildflowers and shaded foliage growing between tree trunks.
 for(let i=0;i<116;i++){
   let d=between(43,83),x=(i%2?1:-1)*between(12.8,37);
   if(shore(x,d)<1||(x<0&&d>45&&d<55&&x<-17&&x>-30))continue;
   let h=between(.4,1.26);
   for(let j=0;j<3;j++){
    const xx=x+j*.63*h,yy=height(xx,d);
    puff(xx,yy+h*.29,d,h*.93,h*.82,h*.78,[0x267d42,0x3b9e37,0x7bc330][j]);
   }
   grassShadow(x+h*.56,d,h*2.38,h*1.3,.45);
 }
 // Arched timber bridge along the right edge of the lake.
 for(let j=0;j<66;j++){
 let d=6+j*.53,y=1.82+1.47*sin(j/65*PI),x=14-.064*(d-12);
 box(x,y,d,3,.21,.52,j%2?0xd58d48:0xcf8144);
 for(let k of [-1,1]){
 if(j%3===0){
  pole(x+1.47*k,y*.5+.36,d,.11,y+1.45,0x804126);
  pole(x+1.47*k,y+1.1,d,.118,.14,0xfbe8b5);
 }
 box(x+1.47*k,y+1,d,.13,.125,.59,0xb25e2a);
 box(x+1.36*k,y-.23,d,.24,.36,.59,0x843e1d);
 }
 }
 // Painted water tower.
 let tx=-20.7,td=66;
 for(let k of [-1,1]){
 pole(tx+k*1.72,8.5,td,.2,14,0xf2eee2,0,k*.05);
 pole(tx,9,td,.094,5.9,0xd6e8e5,0,k*.62);
 pole(tx,12.7,td,.094,5.9,0xd6e8e5,0,k*.62)
 }
 pole(tx,10,td,.6,13,0xffffff);
 put('ball',tx,16.3,td,3.29,2.85,3.29,0xfffcf3);
 pole(tx,16.45,td,3.46,1.8,0xffffff);pole(tx,17.31,td,3.5,.16,0x1061aa);
 pole(tx,15.61,td,3.5,.16,0x1765a7);pole(tx,19.3,td,.063,1.32,0xfafafa);
 put('ball',tx,20,td,.2,.2,.2,0xfc4a21);
 function label(x,y,d,w,h,tex,angle=0){
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 m.rotation.y=angle;m.position.set(x,y,-d);scene.add(m);return m;
 }
 label(tx+.86,16.45,td-3.48,5.47,1.25,canvas(512,128,c=>{c.fillStyle='#123869';c.textAlign='center';c.font='1000 82px Arial';c.fillText('MILLSTADT',256,92,493)}),.25);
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
 ambulance(-24.5,51);
 // Clubhouse with open veranda and striped awning.
 for(let j of [-1,0,1]){
 let x=-23+6*j,d=80,y=height(x,d);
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
 let x=k*2.45;put('ball',x,2.86,.11,.152,.148,.152,0x1068de);
 pole(x,2.866,.11,.158,.019,0xe5f7ff);
 pole(x,2.777,.11,.143,.056,0x0d325c);shadow(x+.05,.14,.55,.36);
 put('ball',x-.073,2.96,.038,.029,.024,.026,0xb7e3ff);
 }
 let sx=3.85,sd=4.08,sy=height(sx,sd);
 for(let k of [-1,1])box(sx+k*.56,sy+.51,sd,.11,1.13,.14,0x7e4726);
 box(sx,sy+.95,sd,1.74,1.01,.14,0xffefb9);
 box(sx,sy+.95,sd-.06,1.68,.956,.1,0x092743);
 label(sx,sy+.95,sd-.119,1.65,.89,canvas(576,310,c=>{
 c.fillStyle='#092743';c.fillRect(0,0,576,310);
 c.save();c.translate(288,155);c.transform(1,0,-.12,1,0,0);c.textAlign='center';
 c.font='1000 68px Arial';c.fillStyle='#ffed36';c.fillText('METRO EAST',0,-75,470);
 c.fillStyle='#67e5bd';c.fillRect(-248,-60,496,6);
 c.font='900 47px Arial';c.fillStyle='#fffef0';c.fillText('FIRST RESPONDER',0,-7,500);
 c.fillStyle='#ffeb42';c.font='1000 140px Arial';c.fillText('GOLF',-9,121,460);c.restore();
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
 balloon.position.set(7.65,11.3,-65);scene.add(balloon);
 // Shoreline shallows, wind lines, bridge shadows, sunlight and swimming wakes
 // all share a single water surface with no reflection target or post-process.
 const swim=new T.Vector2();
 const water=new T.Mesh(new T.PlaneGeometry(58,42),new T.ShaderMaterial({uniforms:{t:{value:0},swim:{value:swim}},vertexShader:`
 varying vec2 p;void main(){p=position.xy+vec2(-4.,24.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`
 varying vec2 p;uniform float t;uniform vec2 swim;
 float hash(vec2 k){return fract(sin(dot(k,vec2(17.1,132.7)))*4000.0);}
 void main(){
  float margin=min(min(p.y-8.7-1.8*sin(p.x*.24),40.+3.*sin(p.x*.165)+sin(.41*p.x)-p.y),26.-abs(p.x+4.+sin(p.y*.2)*2.));
  float swell=sin(p.y*2.8+sin(p.x*1.4-t*.82)+t*1.3);
  float ripple=sin(p.y*10.3+p.x*.37+sin(p.x*3.4+t*.6)+t*2.5);
  float front=margin+.085*swell+.04*ripple;
  float band=sin(p.y*.83+.68*sin(p.x*.32+.52*t)-.25*t);
  vec3 col=mix(vec3(.015,.362,.737),vec3(.034,.677,.889),.56+.21*band+.061*swell+.037*ripple);
  col=mix(vec3(.145,.87,.734),col,smoothstep(.35,5.5,front));
  float surf=abs(front-.32-.099*sin(2.*t+p.x*.75));
  col=mix(col,vec3(.66,.988,.945),.77*(1.-smoothstep(.025,.13,surf)));
  float bridgeLine=abs(p.x-14.+.064*(p.y-12.)+.11*swell-.67);
  col*=1.-.44*(1.-smoothstep(1.34,2.04,bridgeLine))*smoothstep(4.,7.,p.y)*(1.-smoothstep(39.6,41.6,p.y));
  vec2 a=p*vec2(.67,3.24);a.x+=sin(a.y*.22+t)*.3;a.y+=.29*sin(a.x*1.7+t);
  float n=hash(floor(a));
  vec2 q=abs(fract(a)-.5);
  float glitter=(1.-smoothstep(.02,.36,length(q*vec2(1.,2.7))))*step(.70,n)*(.5+.49*sin(t*1.75+n*110.));
  col=mix(col,vec3(.93,.994,1.),glitter);
  if(p.y>22.5&&p.y<27.3){
   for(int j=0;j<3;j++){
    vec2 v=p-vec2(swim.x+1.39*float(j),24.+.9*float(j));
    float r=length(v*vec2(.78,1.12));
    col*=1.-.47*(1.-smoothstep(.19,.62,r));
    float arc=abs(r-.47-.042*sin(3.*t+float(j)));
    float back=-v.x*swim.y;
    float V=abs(abs(v.y)-.22-.25*back+.056*sin(6.*back-4.*t));
    float tail=(1.-smoothstep(.016,.07,V))*smoothstep(-.1,.27,back)*(1.-smoothstep(.27,2.4,back))*abs(swim.y);
    float foam=1.-smoothstep(.014,.057,arc);
    col=mix(col,vec3(.78,.99,1.),max(foam*.9,tail*.82));
   }
  }
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`}));
 water.rotation.x=-PI/2;water.position.set(-4,0,-24);scene.add(water);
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
 let flag=new T.Mesh(flagGeo,new T.MeshBasicMaterial({side:T.DoubleSide,map:canvas(256,160,c=>{c.fillStyle='#fa3831';c.fillRect(0,0,256,160);c.fillStyle='#fff';c.textAlign='center';c.font='900 140px Arial';c.fillText('3',120,130)})}));
 stick.add(flag);stick.position.set(0,cupY,-pin);scene.add(stick);
 function update(t,focus,camera){
  let cx=cartX(t);
  stretcher.position.set(cx,height(cx,57),-57);
  stretcher.rotation.z=Math.atan(height(cx+.5,57)-height(cx-.5,57));
  stretcher.rotation.x=Math.atan(height(cx,57.5)-height(cx,56.5));
  glide(t);
  swim.set(gooseX(0,t),Math.tanh(cos(t*.21)*4.2));
  sky.position.copy(camera.position);water.material.uniforms.t.value=t;
  balloon.position.y=13.08+.36*sin(t*.49);balloon.rotation.y=t*.13;
  sun.target.position.copy(focus);sun.position.copy(focus).add(new T.Vector3(-8,11,5));
  let a=flagGeo.attributes.position;
  for(let i=0;i<a.count;i++)a.setZ(i,a.getX(i)*.1*sin(a.getX(i)*6-t*5));a.needsUpdate=true;
  stick.rotation.y=Math.atan2(camera.position.x,camera.position.z+pin);
  for(let i=0;i<flock.length;i++){
   let x=i===0?2.27+.18*sin(t*.42):i===1?-4.45+.31*cos(t*.61):gooseX(i-2,t);
   let d=i===0?2.85:i===1?2.39:24+(i-2)*.9;let g=flock[i];
   g.position.set(x,(i>1?-.14:height(x,d))+.024*sin(t*3.5+i),-d);
   g.rotation.y=(i===0?3.45:i===1?-.31:PI*.5*(1-swim.y))+.2*sin(t*1.1+i);
   g.rotation.z=.045*sin(t*3+i);g.scale.setScalar(i===0?.82:i===1?.74:1.26);
   g.updateMatrix();
   for(let j=0;j<parts.length;j++)feathers.setMatrixAt(i*parts.length+j,unit.matrix.multiplyMatrices(g.matrix,parts[j][0]));
  }
  feathers.instanceMatrix.needsUpdate=true;
 }
 return {update,flock,stick,sun,shadeTex};
}
