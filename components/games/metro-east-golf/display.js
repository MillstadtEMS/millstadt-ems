import {yardage} from './radar.js';
import {createRings} from './rings.js';
import * as T from 'three';
import {makeWorld} from './world.js';
import {createGolfer} from './golfer.js';
import {height,pin,clamp,smooth,route,mix,courseID,hole} from './course.js';
import {ground,towards,dist,tick,simulate,ideal} from './physics.js';
const {sin,cos,PI}=Math,V=(...v)=>new T.Vector3(...v);
const $=id=>document.getElementById(id);
const stone=(x,d,y=ground(x,d))=>V(x,y+.092,-d);
const flag=stone(0,pin);
const angleDiff=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
export function createDisplay(){
 const render=new T.WebGLRenderer({antialias:true,canvas:$('scene'),powerPreference:'high-performance',alpha:false});
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
 const chart=yardage();
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.035,570);
 scene.background=new T.Color('#c2e7f9');
 scene.fog=new T.FogExp2('#c2e1ee',.0051);
 let land=new T.Group();scene.add(land);
 let world=makeWorld(land);
 function release(){
  world.dispose();
  const old=new Set();
  land.traverse(o=>{
   if(o.isInstancedMesh||o.isLight)old.add(o);
   if(o.geometry)old.add(o.geometry);
   if(o.material){
    old.add(o.material);if(o.material.map)old.add(o.material.map);
    if(o.material.uniforms?.noiseTex)old.add(o.material.uniforms.noiseTex.value)
   }
  });
  for(const obj of old)obj.dispose?.();
  scene.remove(land);land.clear()
 }
 function changeHole(){
  release();land=new T.Group();scene.add(land);world=makeWorld(land);
  flag.copy(stone(0,pin));lastPath=cache='';particles=null;
  shadow.material.map=world.shadeTex
 }
 const gates=createRings(scene),player=createGolfer(),cpu=createGolfer();
 cpu.dress(1,0);scene.add(player.group,cpu.group);
 const ball=new T.Mesh(new T.SphereGeometry(.088,26,16),new T.MeshPhongMaterial({color:0xffffff,emissive:0x363639,shininess:48}));
 ball.castShadow=true;scene.add(ball);
 const shadow=new T.Mesh(new T.PlaneGeometry(.33,.28).rotateX(-PI/2),new T.MeshBasicMaterial({map:world.shadeTex,transparent:true,depthWrite:false}));scene.add(shadow);
 const guide=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.87}),67);
 guide.frustumCulled=false;scene.add(guide);
 const ring=new T.Mesh(new T.RingGeometry(.83,1,42).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,side:T.DoubleSide}));scene.add(ring);
 const stain=new T.Mesh(new T.RingGeometry(.92,1,42).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xfcffff,transparent:true,opacity:.9,side:T.DoubleSide}));scene.add(stain);stain.visible=false;
 const sparks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),64);
 sparks.frustumCulled=false;scene.add(sparks);
 const trail=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffffcd,transparent:true,opacity:.73,depthWrite:false}),54);
 trail.frustumCulled=false;scene.add(trail);
 const temp=new T.Object3D();
 let particles=null;
 function burst(point,t,colorList=[0xfff022,0xffffff,0x30edba],victory=false){
   particles={point:point.clone(),t,victory};
   for(let j=0;j<64;j++)sparks.setColorAt(j,new T.Color(colorList[j%colorList.length]));
   sparks.instanceColor.needsUpdate=true
 }
 function effects(t){
   sparks.visible=false;
   if(!particles)return;
   const {point,victory}=particles,k=(t-particles.t)/(victory?2.6:.82);
   if(k>1){particles=null;return}
   sparks.visible=true;
   for(let j=0;j<64;j++){
    let p=j*2.4,r=k*(victory?6:1.42)*(.4+.6*(j%7)/7);
    let scale=(victory?.115:.068)*(1-k*.67);
    temp.position.set(point.x+r*sin(p),point.y+k*((victory?16:4)*(.43+.67*(j%5)/5)-(victory?15:5)*k),point.z+r*cos(p));
    temp.scale.set(scale,scale*(victory?1.7:1),scale*.62);temp.rotation.set(p,k*12,k*j);temp.updateMatrix();sparks.setMatrixAt(j,temp.matrix)
   }
   sparks.instanceMatrix.needsUpdate=true;
 }
 function resize(){
   render.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<840?1.65:1.45,Math.sqrt(2550000/(innerWidth*innerHeight))));
   render.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 }
 resize();window.addEventListener('resize',resize);
 const pos3=p=>stone(p.x,p.d,p.y);
 let lastPath='',path,cache='';
 function drawGuide(s,top,t){
  let key=[s.aim,s.x,s.d,s.id,s.spec,s.shape,s.club,s.windX,s.windD].join(',');
  if(lastPath!==key){lastPath=key;path=simulate(s,ideal(s),0)}
  let putt=s.club===7;
  const arcView=!putt&&(s.rush||s.shape||s.spec);
  let n=top||arcView?60:putt?22:23;
  let len=path.track.length-1;
  let obj=new T.Object3D();
  for(let i=0;i<n;i++){
   let f=(i+.52)/n;
   let idx=Math.round(f*len);
   let pt=pos3(path.track[idx]),radius=top?.135:putt?.023:.08;
   if(arcView&&!top){radius=.027+f*.083;}else if(!top&&!putt){
    let dd=.71+f*f*Math.min(44,dist(s.x,s.d)/2.5);
    pt=stone(s.x+sin(s.aim)*dd,s.d+cos(s.aim)*dd);radius=.022*(1+dd*.085);
    pt.y=Math.max(pt.y,ball.position.y+dd*.004)-.016;
   }else if(putt&&!top){
    const dd=dist(s.x,s.d)/2.5*f;
    pt=stone(s.x+sin(s.aim)*dd,s.d+cos(s.aim)*dd);pt.y-=.05;
    radius=clamp(dd*.018+.012,.011,.035);
   }
   obj.position.copy(pt);obj.scale.setScalar(radius*(.94+.18*sin(i-t*6)));obj.updateMatrix();guide.setMatrixAt(i,obj.matrix)
  }
  guide.count=n;guide.instanceMatrix.needsUpdate=true;
  guide.material.color.set(s.spec?0xffed69:s.shape?0x85fffc:0xffffff);
  ring.visible=top;ring.position.copy(pos3(path.track[len]));ring.position.y+=.14;ring.scale.setScalar(top?1.27:1)
 }
 function restCam(s,top){
   const short=s.club===7||dist(s.x,s.d)<12;
   const portrait=cam.aspect<1;
   let offset=angleDiff(s.aim,towards(s.x,s.d)),heading=s.aim-offset*.48;
   if(top){
    let far=dist(s.x,s.d)/2.5;
    const mid=stone(s.x/2,(s.d+pin)/2);mid.y=2.5;mid.x-=sin(heading)*far*.071;mid.z+=cos(heading)*far*.071;
    let back=Math.max(5.0,far*.27);mid.y=Math.max(ground(s.x,s.d),ground(0,pin));
    const axis=towards(s.x,s.d);
    cam.position.copy(mid).add(V(-sin(axis)*back,Math.max(13,far*1.55),cos(axis)*back));
    cam.lookAt(mid);return;
   }
   let back=short?4.88:5.72;
   let side=portrait?.11:.54;
   const ravine=s.x===0&&s.d===0&&!courseID&&hole.num===3;
   let high=short?2.43:ravine?1.84:1.93;
   if(portrait){back=short?5.15:6.06;high=short?3.3:2.31}
   let loc=stone(s.x,s.d);loc.y-=.092;
   cam.position.copy(loc).add(V(-sin(heading)*back+side*cos(heading),high,cos(heading)*back+side*sin(heading)));
   cam.position.y=Math.max(cam.position.y,height(cam.position.x,-cam.position.z)+1.04);
   cam.rotation.order='YXZ';
   let elevation=Math.atan2(cam.position.y-loc.y,back);
   let pitch=short?elevation-(portrait?.106:.146):elevation-(portrait?.129:ravine?.153:.165);
   cam.rotation.set(s.rush&&!portrait?-.068:-pitch,-heading+(portrait?.04:.113),0);
 }
 function moveCam(s,shot,u){
   const path=shot.track,j=Math.min(path.length-1,Math.floor(u/tick)),p=path[j];
   const putt=s.club===7;
   ball.position.copy(pos3(p));
   const prog=j/path.length;
   const look=ball.position.clone();
   const short=dist(s.x,s.d)<12;
   let a=s.aim;
   let h=putt?2.85:short?3.2:4.3;
   let back=(putt?3.4:short?4:8.8);
   let follow=V(-sin(a)*back,h,cos(a)*back);
   let loc=ball.position.clone().add(follow);
   loc.y=Math.max(loc.y,ground(loc.x,-loc.z)+2.1);
   if(putt||short){loc.x+=cos(a)*.78;loc.z+=sin(a)*.78}
   else{
    let k=smooth(.5,.89,prog);
    loc.y+=k*2.56;
    loc.x+=cos(a)*2.56*k;loc.z+=sin(a)*2.56*k;
    look.lerp(pos3(path[path.length-1]),k*.22)
   }
   restCam(s,false);const saved=cam.quaternion.clone();
   const ease=smooth(.055,putt?.36:.61,u);
   cam.position.lerp(loc,ease);cam.lookAt(look);cam.quaternion.slerp(saved,1-ease);
   ball.scale.setScalar(1+smooth(0,.5,u)*(putt?0:.56)*(1-smooth(.72,1,prog)));
   const o=new T.Object3D();
   trail.visible=!putt&&prog<.98;
   if(trail.visible){
    for(let i=0;i<54;i++){
     let k=i/54,idx=Math.max(0,j-k*24);
     o.position.copy(pos3(path[Math.floor(idx)])).lerp(pos3(path[Math.ceil(idx)]),idx%1);
     o.scale.setScalar((1-k)*.118*ease);o.updateMatrix();trail.setMatrixAt(i,o.matrix);
     if(s.spec){
       const pairs=[[0xf92225,0x267aff],[0x36e0ff,0xcbfcff],[0xff9121,0xffde6a],[0x52ffff,0x9a60ff],[0xffffff,0x2498ff],[0x1ff696,0xffdc46],[0x46e5ff,0x1465ff]];
       trail.setColorAt(i,new T.Color(pairs[s.id][Math.floor(i/9+u*10)%2]))
     }
     else trail.setColorAt(i,new T.Color(s.shape?0x40e9f5:0xffffa3))
    }
    trail.instanceMatrix.needsUpdate=trail.instanceColor.needsUpdate=true;
   }
 }
 function draw(s,phase,t,u,shot,top,cpuTurn){
  if(cam.view?.enabled)cam.clearViewOffset();
  let isSwing=phase==='swing',moving=phase==='flight'||phase==='settle',fin=phase==='result';
  const viewTime=phase==='settle'&&shot?shot.track.length*tick:u;
  let actor=cpuTurn?cpu:player;
  player.group.visible=cpu.group.visible=false;
  actor.group.visible=!top&&(!moving||viewTime<.39);
  let stand=stone(s.x,s.d);stand.y-=.092;
  actor.group.position.copy(stand);actor.group.rotation.y=-s.aim;
  actor.update(t,fin?'celebrate':isSwing||moving?'swing':'idle',isSwing?u/.76:moving?.55+viewTime/.76:0,s.club===7,s.club);
  ball.visible=!fin;ball.position.copy(stone(s.x,s.d));ball.scale.setScalar(top?3:1);trail.visible=false;
  cam.fov=top?52:cam.aspect<1?Math.min(74,46/cam.aspect**.52):s.rush?51:40;cam.updateProjectionMatrix();
  guide.visible=!moving&&!fin&&!isSwing;ring.visible=false;
  if(guide.visible)drawGuide(s,top,t);
  if(moving)moveCam(s,shot,viewTime);else restCam(s,top);
  // Animate a quick push toward the ball as the player loads the club.
  if(isSwing&&!top&&!s.rush&&s.club!==7)cam.position.y+=.08*sin(u/.418*PI);
  if(fin){
   const front=stone(s.x,s.d);
   let right=V(cos(s.aim),0,sin(s.aim)),back=V(-sin(s.aim),0,cos(s.aim));
   cam.position.copy(front).addScaledVector(back,3.44).addScaledVector(right,2.48);cam.position.y+=1.43;
   cam.lookAt(front.clone().addScaledVector(right,.86).addScaledVector(back,-.87).add(V(0,1,0)))
  }
  let by=ground(ball.position.x,-ball.position.z);
  shadow.visible=by>0&&ball.position.y>=by;
  shadow.position.copy(ball.position);shadow.position.y=by+.022;shadow.scale.setScalar(1+clamp((ball.position.y-by)/7));
  scene.fog.density=top?.00084:.00445;
  gates.show?.(true);gates.update(t);world.update(t,stand,cam);
  world.stick.visible=!fin&&!(dist(s.x,s.d)<3.25&&!moving)&&!((moving&&ball.position.distanceTo(flag)<.76));
  chart(s,phase,path,ball.position,top);effects(t);
  cam.updateMatrixWorld();
  let goal=flag.clone();goal.y+=world.stick.visible?3.14:.32;
  let screen=goal.project(cam);
  const hide=(s.rush&&!top)||moving||fin||isSwing||screen.z>1||Math.abs(screen.x)>.94||Math.abs(screen.y)>.94;
  $('target').hidden=hide;
  if(!hide){
   let px=clamp((screen.x+1)*innerWidth/2,47,innerWidth-47),py=clamp((1-screen.y)*innerHeight/2,cam.aspect<1?125:96,innerHeight*.69);
   let next=Math.round(px)+','+Math.round(py);
   if(next!==cache){$('target').style.left=px+'px';$('target').style.top=py+'px';cache=next}
  }
  world.reflect(render,scene,cam);render.render(scene,cam)
 }
 function review(s,t,p,shot){
   gates.show?.(false);
   if(cam.view?.enabled)cam.clearViewOffset();
   cam.fov=cam.aspect<1?61:35;cam.updateProjectionMatrix();
   const stand=stone(s.x,s.d);stand.y-=.092;
   player.group.position.copy(stand);player.group.rotation.y=-s.aim;
   player.group.visible=true;cpu.group.visible=shadow.visible=trail.visible=guide.visible=ring.visible=sparks.visible=false;
   world.stick.visible=false;
   player.update(t,'swing',p,s.club===7,s.club);
   const a=s.aim-.55-p*.98,space=cam.aspect<1?Math.max(4.8,2.77/cam.aspect):5.36;
   let focus=stand.clone().add(V(-.79*cos(s.aim),.99,-.79*sin(s.aim)));
   cam.position.copy(focus).add(V(-space*sin(a),.37+.24*sin(PI*p),space*cos(a)));
   cam.lookAt(focus);
   let k=Math.min((shot.track.length-1),Math.floor(Math.max(0,p-.55)*.76/tick));
   ball.visible=true;ball.position.copy(pos3(shot.track[k]));ball.scale.setScalar(1);
   world.update(t,stand,cam);world.reflect(render,scene,cam);render.render(scene,cam);
 }
 function lineup(t,other=false,celebrate=false){
  gates.show?.(false);
  let stand=stone(0,0);stand.y-=.092;
  player.group.visible=!other;cpu.group.visible=other;ball.visible=trail.visible=guide.visible=ring.visible=shadow.visible=sparks.visible=false;
  let model=other?cpu:player;
  model.group.position.copy(stand);model.group.rotation.y=0;
  model.update(t,celebrate?'celebrate':'lineup',0,false);
  let portrait=innerWidth<=innerHeight;
  cam.fov=portrait?49:36;
  cam.position.copy(stand).add(V(2.86,1.65,3.9));
  cam.lookAt(stand.clone().add(V(-.91,1.11,0)));
  cam.setViewOffset(innerWidth,innerHeight,portrait?0:innerWidth*.228,portrait?innerHeight*.215:0,innerWidth,innerHeight);
  world.update(t,stand,cam);world.reflect(render,scene,cam);render.render(scene,cam)
 }
 function flyover(t,u){
   if(cam.view?.enabled)cam.clearViewOffset();
   gates.show?.(false);
   player.group.visible=cpu.group.visible=ball.visible=trail.visible=guide.visible=ring.visible=shadow.visible=sparks.visible=false;
   world.stick.visible=true;$('target').hidden=true;
   const f=smooth(0,1,u),d=mix(-8,pin-8,f),x=route(d),look=Math.min(pin,d+Math.max(14,pin*.18));
   const stand=stone(x,d),target=stone(route(look),look);
   const lift=Math.sin(f*Math.PI);
   cam.position.set(x+3.4*Math.sin(f*6.28)+1.8*f,Math.max(stand.y,target.y)+mix(6,3,f)+lift*Math.min(30,pin*.235),-d);
   target.y+=.79;cam.lookAt(target);cam.fov=cam.aspect<1?68:52;cam.updateProjectionMatrix();
   scene.fog.density=.0038;world.update(t,stand,cam);world.reflect(render,scene,cam);render.render(scene,cam)
 }
 function dispose(){release();gates.dispose();window.removeEventListener('resize',resize);scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});render.dispose();render.forceContextLoss()}
 return {draw,changeHole,flyover,burst,dispose,lineup,review,gates,dress:(i,k)=>player.dress(i,k),setOpponent:i=>cpu.dress(i,0),stone}
}
