import * as T from 'three';
import {height,shore,fairDist,teeDist,sandDist,greenDist,pin,edge,seeded,hole,gooseD} from './course.js';
function grain(){
 const n=512,r=seeded(1837),data=new Uint8Array(n*n*4);
 for(let i=0;i<data.length;i+=4){
   data[i]=r()*255;data[i+1]=r()*255;data[i+2]=r()*255;data[i+3]=255;
 }
 const m=new T.DataTexture(data,n,n);m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipMapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;
 return m
}
export function atmosphere(group){
 const sky=new T.Mesh(new T.SphereGeometry(475,36,24),new T.ShaderMaterial({
 uniforms:{noiseTex:{value:grain()},wind:{value:0}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 uniform sampler2D noiseTex;uniform float wind;varying vec3 v;
 float clouds(vec2 p){
  mat2 turn=mat2(.83,-.56,.56,.83);
  float n=0.,gain=.5;
  for(int i=0;i<6;i++){
    n+=gain*texture2D(noiseTex,p/512.).r;
    p=turn*p*2.04+vec2(2.,3.);gain*=.535;
  }
  return n;
 }
 void main(){
  vec3 d=normalize(v);float y=max(0.,d.y);
  vec3 c=mix(vec3(.81,.903,.911),vec3(.118,.436,.817),smoothstep(-.07,.35,y));
  c=mix(c,vec3(.018,.18,.56),smoothstep(.28,.8,y));
  float sun=max(0.,dot(d,normalize(vec3(-.58,.48,-1.))));
  c+=vec3(.46,.38,.29)*pow(sun,9.)+vec3(1.,.96,.72)*pow(sun,400.);
  vec2 uv=vec2(3.44,5.68)*d.xz/(.055+y)+vec2(.018*wind,2.2);
  float n=clouds(uv);
  float cloud=smoothstep(.485,.672,n);
  vec3 light=mix(vec3(.72,.805,.85),vec3(1.06,1.045,1.),smoothstep(.10,.34,y)+.13*sin(uv.x));
  c=mix(c,light,.94*cloud*smoothstep(.014,.116,y));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}));
 sky.renderOrder=10;sky.frustumCulled=false;group.add(sky);return sky
}
export function ground(scene){
 const w=edge*2,h=pin+60,c=pin/2+4,nx=Math.ceil(w*2.35),ny=Math.ceil(h*2.35);
 const geo=new T.PlaneGeometry(w,h,nx,ny);geo.rotateX(-Math.PI/2);geo.translate(0,0,-c);
 const pos=geo.attributes.position,n=pos.count;
 const colors=new Float32Array(n*3).fill(1),data=new Float32Array(n*4);
 for(let i=0;i<n;i++){
   let x=pos.getX(i),d=-pos.getZ(i),y=height(x,d);
   pos.setY(i,y);
   data[i*4]=greenDist(x,d);data[i*4+1]=teeDist(x,d);
   data[i*4+2]=sandDist(x,d);data[i*4+3]=fairDist(x,d)
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.setAttribute('survey',new T.BufferAttribute(data,4));geo.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({map:grain(),vertexColors:true});
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec4 survey; varying vec4 vCut; varying vec3 field;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCut=survey;field=vec3(position.x,-position.z,position.y);');
  s.fragmentShader='varying vec4 vCut; varying vec3 field;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  vec2 p=field.xy;
  vec3 roughness=texture2D(map,p/2048.).rgb-.5;
  float m=texture2D(map,p/6170.).g-.5;
  float fine=texture2D(map,p*vec2(.32,.14)+.031*roughness.xy).r-.5;
  float dust=texture2D(map,p*vec2(.054,.036)).r-.5;
  float pattern=sin(.72*p.y+.18*p.x)*.03+roughness.g*.17+m*.2;
  vec3 grass=mix(vec3(.035,.149,.025),vec3(.205,.44,.046),clamp(.47+2.42*pattern,0.,1.));
  vec2 bands=sin(vec2(p.x+p.y,p.y-p.x)*.63);
  vec2 cut=smoothstep(vec2(-.13),vec2(.13),bands);
  vec3 fair=mix(vec3(.128,.36,.042),vec3(.234,.484,.071),dot(cut,vec2(.62,.38)));
  grass=mix(grass,fair,1.-smoothstep(-.04,.055,vCut.w));
  float stripes=.5+.5*smoothstep(-.07,.07,sin(p.y*1.27+p.x*.69));
  vec3 green=vec3(.332,.596,.114)*(.918+.082*stripes);
  grass=mix(grass,vec3(.119,.316,.047),1.-smoothstep(1.128,1.162,vCut.x));
  grass=mix(grass,green,1.-smoothstep(.995,1.007,vCut.x));
  vec2 teeCut=smoothstep(vec2(-.045),vec2(.045),sin(vec2(1.85*p.x+p.y,1.85*p.y-p.x)));
  grass=mix(grass,vec3(.085,.253,.039),1.-smoothstep(1.075,1.095,vCut.y));
  grass=mix(grass,mix(vec3(.17,.386,.047),vec3(.26,.498,.083),dot(teeCut,vec2(.56,.44))),1.-smoothstep(.998,1.009,vCut.y));
  grass*=1.+roughness.g*.068+fine*.23+dust*.12;
  vec3 sand=vec3(.884,.733,.472)*(1.+fine*.19+dust*.15);
  grass=mix(grass,sand*(1.-.25*smoothstep(.72,.97,vCut.z)),1.-smoothstep(.979,1.008,vCut.z));
  grass=mix(vec3(.212,.171,.089)*(1.+dust*.33),grass,smoothstep(.01,.24+dust*.04,field.z));
  diffuseColor.rgb*=grass;
  `);
 };
 const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;scene.add(mesh);return mesh
}
// A low-resolution mirrored scene is reused until the view changes. Ripples,
// highlights, and goose wakes are animated independently of the reflection.
export function lake(group,swim){
 if(!hole.water.length)return {update(){},reflect(){},dispose(){}};
 const target=new T.WebGLRenderTarget(448,264,{depthBuffer:true});
 const mirror=new T.PerspectiveCamera(),cameraPos=new T.Vector3(1e6,0,0),forward=new T.Vector3(),dir=new T.Vector3(),old=new T.Quaternion();
 const mat=new T.ShaderMaterial({
 uniforms:{mirrorMap:{value:target.texture},t:{value:0},swim:{value:swim},row:{value:gooseD},noiseTex:{value:grain()}},
 vertexShader:`varying vec4 clip;varying vec3 w;
 void main(){w=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position=clip;}`,
 fragmentShader:`
 varying vec4 clip;varying vec3 w;
 uniform sampler2D mirrorMap,noiseTex;uniform float t,row;uniform vec2 swim;
 void main(){
 vec2 uv=clip.xy/clip.w*.5+.5,p=vec2(w.x,-w.z);
 vec3 v=normalize(cameraPosition-w);
 vec2 ripple=texture2D(noiseTex,p*vec2(.0021,.016)+vec2(.0013,.006)*t).rg-.5;
 ripple+=.44*(texture2D(noiseTex,p*vec2(.008,.054)-.004*t).gr-.5);
 vec3 reflection=texture2D(mirrorMap,vec2(uv.x,1.-uv.y)+ripple*vec2(.007,.034)).rgb;
 float f=pow(1.-max(0.,v.y),3.);
 vec3 col=mix(vec3(.024,.142,.131),reflection,.23+.58*f);
 col+=ripple.x*.037;
 vec3 normal=normalize(vec3(ripple.x*.27,1.,ripple.y*.61));
 float spec=pow(max(0.,dot(reflect(-v,normal),normalize(vec3(-.35,.4,-1.)))),154.);
 col+=spec*vec3(.98,.91,.69);
 for(int i=0;i<3;i++){
  vec2 q=p-vec2(swim.x+1.39*float(i),row+.9*float(i));
  float r=length(q*vec2(.85,1.18));
  float back=-q.x*swim.y;
  float wake=abs(abs(q.y)-.22-.29*back+.042*sin(6.*back-4.*t));
  col*=1.-.61*(1.-smoothstep(.16,.62,r));
  col+=vec3(.45)*(1.-smoothstep(.02,.075,wake))*smoothstep(-.1,.3,back)*(1.-smoothstep(.26,2.23,back))*abs(swim.y);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 const water=new T.Mesh(new T.PlaneGeometry(edge*2-1,pin+52).rotateX(-Math.PI/2),mat);
 water.position.z=-pin/2;group.add(water);
 let time=0,last=-10;
 return {update(t){time=t;mat.uniforms.t.value=t},reflect(renderer,scene,cam){
  if(Math.abs(time-last)<.05||old.angleTo(cam.quaternion)<.001&&cameraPos.distanceToSquared(cam.position)<.0003&&Math.abs(time-last)<1.2)return;
  last=time;old.copy(cam.quaternion);cameraPos.copy(cam.position);
  mirror.copy(cam);mirror.position.y*=-1;
  cam.getWorldDirection(dir);dir.y*=-1;
  mirror.up.set(0,1,0);mirror.lookAt(forward.copy(mirror.position).add(dir));
  mirror.updateMatrixWorld();
  water.visible=false;
  const saved=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(target);renderer.render(scene,mirror);renderer.setRenderTarget(saved);
  renderer.shadowMap.autoUpdate=shadows;water.visible=true
 },dispose(){target.dispose()}}
}
export function cartTrail(scene){
 const path=hole.path;
 if(!path?.length)return;
 const pts=[],idx=[],cols=[];
 for(let i=1;i<path.length;i++){
   let [a,b]=path[i-1],[x,d]=path[i];
   let u=x-a,v=d-b,L=Math.hypot(u,v),steps=Math.ceil(L/.58);
   if(L<.1)continue;
   for(let j=0;j<=steps;j++){
    const xx=(a+u*j/steps)/2.5,dd=(b+v*j/steps)/2.5,m=pts.length/3;
    const dry=shore(xx,dd)>.38&&Math.abs(xx)<edge-1&&dd>-13&&dd<pin+18&&greenDist(xx,dd)>1.11&&teeDist(xx,dd)>1.1;
    for(const k of [-.55,-.43,.43,.55]){
     const l=xx+v/L*k,z=dd-u/L*k;
     pts.push(l,height(l,z)+.042,-z);
     if(Math.abs(k)>.5)cols.push(.173,.153,.103);else cols.push(.32,.297,.247)
    }
    if(m&&dry)for(let k=0;k<3;k++){let o=m+k;idx.push(o-4,o-3,o,o-3,o+1,o)}
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(idx);geo.computeVertexNormals();
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 scene.add(m)
}
