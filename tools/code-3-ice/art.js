import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {X,Z,LINE,POST,clamp} from './sim.js';
export const gold='#ffdc21',ink='#0a1425',white='#f8fdff';
const dark='#172437',red='#e9263c',steel='#8da4bb';
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,14,10),cylinder=new T.CylinderGeometry(.5,.5,1,16);
const paint=new Map(),up=new T.Vector3(0,1,0);
function mat(color){
  if(typeof color!=='string')return color;
  if(!paint.has(color))paint.set(color,new T.MeshStandardMaterial({color,roughness:.67}));
  return paint.get(color);
}
function add(parent,obj,x=0,y=0,z=0){
  obj.position.set(x,y,z);parent.add(obj);return obj;
}
function part(parent,g,c,x,y,z,w=1,h=1,d=1){
  const m=add(parent,new T.Mesh(g,mat(c)),x,y,z);
  m.scale.set(w,h,d);return m;
}
const block=(p,c,...dims)=>part(p,cube,c,...dims);
const ball=(p,c,...dims)=>part(p,sphere,c,...dims);
const tube=(p,c,...dims)=>part(p,cylinder,c,...dims);
const joint=(p,...v)=>add(p,new T.Group(),...v);
function bar(p,c,a,b,width,rect=false){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),m=part(p,rect?cube:cylinder,c,...a,width,v.length(),width);
  m.position.addScaledVector(v,.5);m.quaternion.setFromUnitVectors(up,v.normalize());return m;
}
// Batch each rigid assembly once, leaving the joints free to animate.
const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.64});
function batch(parent){
  const data=[];
  parent.updateWorldMatrix(true,true);
  const inverse=parent.matrixWorld.clone().invert();
  for(const o of [...parent.children]){
    if(!o.isMesh||o.material.map||o.material.transparent||o.material===solid||!o.material.isMeshStandardMaterial)continue;
    const geo=o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld)),n=geo.attributes.position.count;
    const attr=new T.Float32BufferAttribute(new Float32Array(n*3),3);
    for(let k=0;k<n;k++)attr.setXYZ(k,...o.material.color.toArray());
    geo.setAttribute('color',attr);data.push(geo);
    parent.remove(o);
  }
  if(data.length)part(parent,mergeGeometries(data),solid,0,0,0);
}
function draw(w,h,fn){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  fn(el.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}
function decal(p,map,x,y,z,w,h){
  return part(p,new T.PlaneGeometry(),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,w,h,1);
}
function label(text,c=white,bg=null){
  return draw(384,160,(a,w,h)=>{
    if(bg){a.fillStyle=bg;a.fillRect(0,0,w,h)}
    a.fillStyle=c;a.font='800 146px Barlow, sans-serif';a.textAlign='center';a.fillText(text,w/2,131,w-15);
  });
}
export function kit(team,type){
  const [a,b,c]=team.colors;
  return type===1?[white,a,b]:type===2?[b,a,c]:[a,b,c];
}
export const numberColor=c=>new T.Color(c).getHSL({}).l>.43?ink:white;
export function crestURL(team){
  return window.CODE3_LOGOS?.[team.id] || (window.CODE3_CABINET?'':'/assets/logos/'+team.id+'.png');
}
function jerseyMap(team,base){
  const map=draw(384,384,(ctx)=>{
    ctx.textAlign='center';ctx.fillStyle=numberColor(base);
    ctx.font='800 152px Barlow, sans-serif';ctx.fillText(team.abbr,192,245,370);
  }),src=crestURL(team);
  if(src){
    const img=new Image();
    img.onload=()=>{
      const a=map.image.getContext('2d'),scale=374/Math.max(img.width,img.height);
      a.clearRect(0,0,384,384);
      if(team.id==='millstadt-ems'&&numberColor(base)===ink){a.fillStyle=dark;a.fillRect(0,0,384,384)}
      a.drawImage(img,192-img.width*scale/2,192-img.height*scale/2,img.width*scale,img.height*scale);
      map.needsUpdate=true;
    };
    img.src=src;
  }
  return map;
}
function athlete(p,team,type,i,crest){
  const goalie=i%4===3,[base,trim,flash]=kit(team,type),skin=['#d99963','#94593d','#ffc892','#bd744d','#f0b585','#67382a','#cb8c54','#c47949'][i];
  const root=joint(p),pivot=joint(root,0,1.22,0),body=joint(pivot);
  const jersey=new T.CylinderGeometry(.69,.52,1.02,10);
  part(body,jersey,base,0,.48,0,1,1,.76);
  ball(body,base,0,.89,.01,1.53,.52,1.04);
  tube(body,trim,0,.125,0,1.13,.15,.87);
  tube(body,flash,0,.25,0,1.17,.059,.90);
  tube(body,trim,0,1.1,0,.84,.11,.79);
  ball(body,ink,0,1.16,0,.72,.35,.68);
  const front=decal(body,crest,0,.632,.506,.827,.827);
  front.rotation.x=.12;
  const num=decal(body,label(['39','12','87','01','17','24','09','30'][i],numberColor(base)),0,.59,-.506,1.51,.75);
  num.rotation.y=Math.PI;
  const head=joint(body,0,1.435,.115);
  ball(head,skin,0,-.02,.047,.91,.899,.936);
  block(head,skin,0,-.178,.316,.6,.355,.352);
  ball(head,skin,0,-.085,.52,.15,.124,.12);
  block(head,ink,0,-.215,.497,.258,.049,.025).rotation.z=.075;
  for(const s of [-1,1]){
    block(head,white,.172*s,.01,.502,.186,.092,.029);
    block(head,ink,.145*s,.005,.52,.064,.086,.027);
    block(head,ink,.17*s,.09,.51,.252,.062,.048).rotation.z=.23*s;
    block(head,ink,.38*s,-.126,.283,.055,.36,.112).rotation.x=-.31;
  }
  const helmet=type===1?white:base;
  ball(head,helmet,0,.246,-.027,1.12,.89,1.19);
  tube(head,helmet,0,.158,-.016,1.107,.149,1.188);
  block(head,helmet,0,.166,.513,.78,.131,.246);
  for(const s of [-1,1]){
    ball(head,helmet,.46*s,.035,0,.202,.425,.43);
    ball(head,ink,.557*s,.046,.018,.021,.11,.114);
    block(head,trim,.23*s,.589,0,.074,.023,.46);
    block(head,ink,.173*s,.505,.346,.129,.062,.065).rotation.x=-.56;
  }
  if(goalie){
    for(const x of [-.32,-.11,.11,.32])bar(head,steel,[x,.136,.62],[x,-.383,.529],.035);
    for(const y of [-.07,-.213,-.354])block(head,steel,0,y,.607+y*.23,.81,.035,.042);
  }else{
    const visor=new T.MeshStandardMaterial({color:'#91dffc',transparent:true,opacity:.26,roughness:.14});
    block(head,visor,0,.01,.56,.867,.25,.07);
  }
  const legs=[],arms=[];
  ball(pivot,ink,0,-.115,-.046,1.17,.58,.82);
  for(const s of [-1,1]){
    const leg=joint(pivot,.302*s,-.19,0);legs.push(leg);
    block(leg,ink,0,-.128,.082,.475,.59,.58).rotation.x=-.38;
    block(leg,trim,.211*s,-.146,.033,.052,.46,.105).rotation.x=-.38;
    tube(leg,base,0,-.574,.123,.392,.554,.406).rotation.x=.24;
    tube(leg,trim,0,-.585,.134,.405,.133,.418).rotation.x=.24;
    tube(leg,flash,0,-.694,.091,.404,.056,.42);
    if(goalie){
      block(leg,white,0,-.496,.35,.53,.897,.281);
      for(const y of [-.22,-.36,-.5,-.65])block(leg,y===-.36?trim:base,0,y,.495,.51,.070,.02);
    }
    block(leg,ink,0,-.837,.152,.365,.219,.682);
    block(leg,'#a9c4d5',0,-.969,.14,.085,.093,.679);
    block(leg,white,0,-.779,.421,.22,.065,.11);
    const arm=joint(body,s*.626,.903,.034);arms.push(arm);
    ball(arm,base,.062*s,-.15,0,.55,.72,.612);
    tube(arm,base,.094*s,-.359,.03,.46,.484,.48);
    tube(arm,trim,.091*s,-.410,.024,.466,.15,.50);
    tube(arm,flash,.09*s,-.519,.027,.48,.061,.51);
    const handX=s===1?.069:-.099;
    bar(arm,base,[.091*s,-.538,.039],[handX,-.759,.38],.378);
    block(arm,ink,handX,-.724,.375,.437,.359,.444);
    block(arm,trim,handX,-.698,.591,.395,.121,.02);
    for(let j=0;j<3;j++)block(arm,dark,handX,-.775+j*.098,.628,.363,.083,.13);
    if(goalie)ball(arm,white,handX,-.745,.536,.61,.694,.425);
    batch(arm);batch(leg);
  }
  const stick=joint(pivot,0,0,0);
  bar(stick,ink,[-1.095,.79,.81],[1.046,-1.138,1.31],.091,true);
  bar(stick,trim,[-.15,-.063,1.04],[.25,-.42,1.122],.104,true);
  block(stick,ink,.655,-1.092,1.439,.904,.185,.13).rotation.y=.27;
  block(stick,'#475565',.387,-1.083,1.506,.33,.193,.149).rotation.y=.27;
  batch(stick);batch(body);batch(head);batch(pivot);
  const shadow=part(root,new T.CircleGeometry(1,24),new T.MeshBasicMaterial({transparent:true,color:'#102a4b',opacity:.29,depthWrite:false}),0,.032,0,1.16,.766,1);
  shadow.rotation.x=-Math.PI/2;
  return {root,pivot,body,legs,arms,stick,head,shadow};
}
function ice(){
  return draw(3072,1536,(a,w,h)=>{
    a.scale(w/(X*2),h/(Z*2));a.translate(X,Z);
    a.fillStyle='#ddf5fe';a.fillRect(-X,-Z,2*X,2*Z);
    const line=(x,y,u,v,c,width)=>{a.strokeStyle=c;a.lineWidth=width;a.beginPath();a.moveTo(x,y);a.lineTo(u,v);a.stroke()};
    const circle=(x,z,r,c,width,fill=false)=>{
      a.beginPath();a.arc(x,z,r,0,Math.PI*2);
      if(fill){a.fillStyle=c;a.fill()}else{a.strokeStyle=c;a.lineWidth=width;a.stroke()}
    };
    const r='#df405f',b='#3886cf';
    for(const s of [-1,1]){
      a.fillStyle='#83d3ef';a.beginPath();a.arc(s*LINE,0,3.48,Math.PI*.5*s,Math.PI*1.5*s,s<0);a.fill();a.strokeStyle=r;a.lineWidth=.105;a.stroke();
      line(s*LINE,-Z,s*LINE,Z,r,.109);line(s*8.6,-Z,s*8.6,Z,b,.355);
      for(const t of [-1,1]){
        const x=s*17.25,z=t*6.46;
        circle(x,z,3.88,r,.11);circle(x,z,.44,r,0,true);
        circle(s*6.56,z,.3,r,0,true);
        for(const k of [-1,1])for(const l of [-1,1]){
          line(x+k*.58,z+l*.44,x+k*1.53,z+l*.44,r,.095);
          line(x+k*.58,z+l*.44,x+k*.58,z+l*1.18,r,.098);
          line(x+k*.35,z+l*3.85,x+k*.35,z+l*4.38,r,.095);
        }
      }
    }
    line(0,-Z,0,Z,r,.28);
    for(let z=-Z;z<Z;z+=.57)line(0,z,0,z+.22,white,.112);
    circle(0,0,4.24,b,.145);circle(0,0,3.91,'#86b4cc',.047);
    a.save();a.rotate(-.13);a.font='italic 900 2.21px Turbo, sans-serif';a.textAlign='center';
    a.fillStyle='#215379';a.fillText('CODE 3',0,.005,6.12);a.font='italic 900 3.26px Turbo, sans-serif';a.fillText('ICE',0,2.38,5.05);a.restore();
    let seed=563;const random=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let j=0;j<4700;j++){
      const x=random()*54-27,y=random()*26-13,angle=random()*6.28;
      line(x,y,x+Math.cos(angle)*3.8,y+Math.sin(angle)*3.8,j%3?'#ffffff56':'#5f93b519',random()*.048);
    }
    for(let j=0;j<7;j++){
      const x=j*8-25,y=9*Math.cos(j*9);
      const g=a.createRadialGradient(x,y,0,x,y,8);
      g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00');
      a.fillStyle=g;a.fillRect(x-8,y-8,16,16);
    }
  });
}
function rink(world){
  const stage=joint(world),walls=joint(stage),glass=new Map();
  const floor=decal(stage,ice(),0,0,0,X*2,Z*2);
  floor.material.transparent=false;floor.material.depthWrite=true;floor.rotation.x=-Math.PI/2;
  const panels=new T.MeshBasicMaterial({color:'#8ee3fa',transparent:true,opacity:.18,depthWrite:false});
  const trim=new T.MeshBasicMaterial({color:'#57d8ff'});
  const panel=(x,z,angle,width,id)=>{
    const front=z>11;
    const strip=(c,y,h,d)=>{const b=block(walls,c,x,y,z,width+.016,h,d);b.rotation.y=-angle;return b};
    strip(white,.61,1.24,.19);strip('#ffb511',.127,.225,.212);strip(red,1.23,.103,.235);
    const g=strip(panels,2.31,2.08,.045);
    if(id)glass.set(id,g);
    if(!front){
      strip(trim,3.36,.046,.064);
      block(walls,steel,x+Math.cos(angle)*width/2,2.28,z+Math.sin(angle)*width/2,.049,2.09,.049);
    }
  };
  for(const s of [-1,1]){
    for(let i=0;i<15;i++)panel(-22+(i+.5)*44/15,s*Z,0,44/15,'z,'+s+','+(i+1));
    for(let i=0;i<6;i++)panel(s*X,-8+(i+.5)*16/6,Math.PI/2,16/6,'x,'+s+','+(i+1));
    for(const t of [-1,1])for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/16;
      panel(s*(22+5*Math.cos(a)),t*(8+5*Math.sin(a)),Math.atan2(t*Math.cos(a),-s*Math.sin(a)),.985);
    }
    for(const j of [-1,1]){
      bar(walls,red,[s*LINE,0,j*POST],[s*LINE,2,j*POST],.166);
      bar(walls,red,[s*LINE,2,j*POST],[s*(LINE+1.55),1.76,j*POST],.123);
      for(let n=0;n<=6;n++)bar(walls,steel,[s*(LINE+n*.26),0,j*POST],[s*(LINE+n*.26),1.86,j*POST],.036);
    }
    bar(walls,red,[s*LINE,2,-POST],[s*LINE,2,POST],.158);
    for(let n=0;n<=18;n++)bar(walls,steel,[s*(LINE+1.55),0,-POST+n*POST/9],[s*(LINE+1.55),1.81,-POST+n*POST/9],.047);
    for(let n=0;n<=6;n++)bar(walls,n===6?red:steel,[s*(LINE+1.55),n*.29,-POST],[s*(LINE+1.55),n*.29,POST],.046);
  }
  const text=['MILLSTADT EMS','CODE 3   /   ICE','DISTRICT 39','CODE 3   /   ICE','MILLSTADT EMS'];
  text.forEach((txt,i)=>decal(stage,label(txt,i%2?red:'#193257'),(i-2)*8.8,.712,-12.88,6.1,.776));
  batch(walls);
  const stands=joint(stage);
  const crowd=draw(2048,512,(a,w,h)=>{
    a.fillStyle=ink;a.fillRect(0,0,w,h);
    for(let j=0;j<10;j++)for(let k=0;k<94;k++){
      const x=k*22+(j%2)*11,y=j*52+Math.random()*14;
      a.fillStyle=['#a2725a','#855e53','#d3a87c','#825f54'][k%4];a.fillRect(x-6,y-2,13,18);
      a.fillStyle=Math.random()<.16?white:ink;a.fillRect(x-6,y-4,13,6);
      a.fillStyle=[ink,'#124565','#53647c','#8d263d','#29415c','#dfa620','#b4cee0','#0b253c','#324154'][Math.random()*9|0];
      a.fillRect(x-9,y+16,20,33);a.fillRect(x-12,y+21,26,18);
      if(k%4===0){a.fillStyle='#ffffff60';a.fillRect(x-9,y+25,20,5)}
      if(Math.random()<.14){a.fillRect(x-16,y-6,6,31);a.fillRect(x+12,y-6,6,31)}
    }
  });
  for(const s of [-1,1]){
    block(stands,ink,0,s>0?-1.24:1.21,s*19,72,2.5,11);
    const row=decal(stands,crowd,0,3.855,s*18.73,72,12.7);
    row.rotation.x=s*.92;
    if(s>0){row.rotation.x=-Math.PI/2;row.position.set(0,.12,20);row.scale.y=13;}
    const end=decal(stands,crowd,s*32,3.855,0,40,12.7);
    end.rotation.order='YXZ';end.rotation.y=-s*Math.PI/2;end.rotation.x=-.92;
  }
  batch(stands);
  return glass;
}

export const markers=['#ffdf14','#ff533c','#3cffbc','#7cdcff'];
function icon(n){
  const map=draw(120,94,(a)=>{
    a.beginPath();a.moveTo(6,5);a.lineTo(114,5);a.lineTo(114,63);a.lineTo(75,63);a.lineTo(60,86);a.lineTo(45,63);a.lineTo(6,63);a.closePath();
    a.lineWidth=7;a.strokeStyle=ink;a.stroke();a.fillStyle=markers[n];a.fill();
    a.fillStyle=ink;a.textAlign='center';a.font='900 italic 49px Turbo, sans-serif';a.fillText('P'+(n+1),60,51);
  });
  return new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}));
}
export class Arena{
  constructor(canvas){
    this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
    this.renderer.setClearColor('#081526');
    this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(40,1,.12,175);
    this.glass=rink(this.scene);
    add(this.scene,new T.HemisphereLight('#fffaff','#a2cdf7',1.96));
    add(this.scene,new T.DirectionalLight('#fff7ed',2.16),-14,26,12);
    add(this.scene,new T.DirectionalLight('#91e4fc',1.15),14,12,-22);
    this.biscuit=tube(this.scene,'#030609',0,.151,0,.67,.24,.67);
    this.locator=part(this.scene,new T.RingGeometry(.45,.535,24),new T.MeshBasicMaterial({color:'#ff4521'}),0,.029,0);
    this.locator.rotation.x=-Math.PI/2;
    this.spot=new T.Sprite(new T.SpriteMaterial({depthTest:false,depthWrite:false,map:draw(96,96,a=>{
      a.fillStyle='#ff502c';a.beginPath();a.arc(48,48,47,0,Math.PI*2);a.fill();
      a.fillStyle=ink;a.beginPath();a.arc(48,48,39,0,Math.PI*2);a.fill();
      a.fillStyle=white;a.beginPath();a.ellipse(43,31,18,6,-.13,0,Math.PI*2);a.fill();
    })}));this.scene.add(this.spot);this.spot.renderOrder=17;
    this.icons=markers.map((_,n)=>add(this.scene,icon(n)));
    this.rings=markers.map(c=>{const r=part(this.scene,new T.RingGeometry(1.08,1.33,30),new T.MeshBasicMaterial({color:c}),0,.065,0);r.rotation.x=-Math.PI/2;return r});
    this.sparks=new T.InstancedMesh(new T.TetrahedronGeometry(.97),new T.MeshBasicMaterial(),320);
    this.sparks.frustumCulled=false;this.scene.add(this.sparks);this.bits=[];this.obj=new T.Object3D();
    this.center=0;this.aim=0;this.zoom=1;this.shake=0;
    this.bench=joint(this.scene);this.resize();
  }
  resize(){
    const w=innerWidth,h=innerHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,2050/w));
    this.renderer.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
  }
  dress(teams,kits){
    this.bench.traverse(o=>{
      if(o.material?.map){o.material.map.dispose();o.material.dispose()}
      if(o.geometry&&![cube,cylinder,sphere].includes(o.geometry))o.geometry.dispose();
    });
    this.bench.clear();
    const maps=teams.map((t,s)=>jerseyMap(t,kit(t,kits[s])[0]));
    this.skaters=Array.from({length:8},(_,i)=>athlete(this.bench,teams[i>>2],kits[i>>2],i,maps[i>>2]));
    this.bits=[];this.center=0;this.aim=0;this.zoom=1;
  }
  burst(x,y,z,n,palette,power=1){
    for(let k=0;k<n && this.bits.length<320;k++){
      const rnd=()=>Math.random()-.5;
      this.bits.push({x,y,z,dx:rnd()*power*10,dy:Math.random()*power*7,dz:rnd()*power*10,
        color:new T.Color(palette[k%palette.length]),size:.075+Math.random()*.176*power,t:.22+Math.random()*.33*power});
    }
  }
  effect(e){
    if(e.type==='glass'){this.burst(e.x,2,e.z,85,['#66bfff','#eaffff','#88dff2'],1.7);this.shake=.29}
    if(e.type==='hit'){this.burst(e.x,1.6,e.z,24,[white,gold,'#f26c14'],1.15);this.shake=.16}
    if(e.type==='goal')this.burst(e.x,1.4,e.z,135,[gold,'#ef3025',white],2.1);
  }
  render(v,dt){
    const b=v.puck,cam=this.cam,ratio=cam.aspect,events=v.duel,close=v.mode==='replay';
    if(events){
      for(let s=0;s<2;s++)if(events.mash[s]!==this.hits?.[s]&&events.mash[s]>0){
        this.burst((s?-1:1)*.46,2.53,.39,9,[gold,white,'#ff6430'],.61);
        this.shake=.07;
      }
      this.hits=[...events.mash];
    }else this.hits=null;
    const multi=Object.keys(v.slots).length>1;
    // Track all local players and the puck. Widen for multiplayer breakaways.
    const focus=Object.values(v.slots).map(i=>v.players[i].x);
    const left=Math.min(b.x,...focus),right=Math.max(b.x,...focus);
    const target=events?0:close?b.x:multi?(left+right)/2:b.x*.8+focus[0]*.2;
    const width=events?6:close?14:Math.max(multi?39:33,right-left+15);
    const distance=Math.max(events?10.45:close?27:42,(width+2)/(.66*ratio));
    const maxX=close?22:Math.max(0,29-distance*ratio*.245);
    const smooth=1-Math.exp(-dt*6);
    this.center+=(clamp(target,-maxX,maxX)-this.center)*smooth;
    this.aim+=((events?0:close?b.z*.86:b.z*.265)-this.aim)*smooth;
    this.zoom+=(distance-this.zoom)*(this.zoom===1?1:smooth);
    const tilt=events?.17:close?.53:.88;
    const elevation=this.zoom*Math.sin(tilt),depth=this.zoom*Math.cos(tilt);
    this.shake=Math.max(0,this.shake-dt);
    const noise=()=>this.shake*(Math.random()-.5)*2.8;
    cam.position.set(this.center+noise(),elevation+noise()+(events?1.6:0),depth+this.aim);
    cam.lookAt(this.center,events?1.45:.44,this.aim);
    for(const [key,g] of this.glass)g.visible=!v.broken.some(a=>String(a)===key);
    for(const p of v.players){
      const m=this.skaters[p.i],speed=Math.min(1,Math.hypot(p.vx,p.vz)/9);
      const side=p.side? -1:1,dueling=events?.pair.includes(p.i);
      m.root.visible=!events||dueling;
      if(!m.root.visible)continue;
      const stride=Math.cos(p.stride)*speed;
      const down=dueling?events.result===1-p.side:p.down;
      const skater=p.k!==3;
      m.root.position.set(dueling?-1.08*side:p.x,0,dueling?0:p.z);
      const facing=dueling?1.25*side:Math.atan2(p.dx,p.dz);
      const delta=facing-m.root.rotation.y;
      m.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*20);
      m.pivot.rotation.set(down?1.38:0,0,down?.22:skater?stride*.09:0);
      m.pivot.position.y=down?.59:1.22+Math.abs(stride)*.061;
      m.body.rotation.x=dueling?.08:.128+speed*.16;
      m.body.rotation.y=dueling?Math.sin(events.mash[p.side]*2)*.41:(p.swing?Math.sin(p.swing*12)*-.82:-.12);
      m.head.rotation.x=-m.body.rotation.x*.78;
      m.legs.forEach((leg,i)=>{
        const k=i?1:-1;
        leg.rotation.set(skater?k*stride*.51:.13,0,k*(skater?.11+Math.max(0,k*stride)*.39:.32+p.save*2));
        const punch=dueling&&events.mash[p.side]>0&&events.mash[p.side]%2===i;
        m.arms[i].rotation.set(dueling?(punch?-1.57:-.64):(i?-.05:-.61)-p.swing,0,k*(skater?.01:.45+p.save));
      });
      m.stick.visible=!dueling&&!down;
      m.stick.rotation.y=p.swing?-Math.sin(p.swing*15)*1.1:p.dodge?.7:0;
      if(dt>0&&!down&&!events&&speed>.4){
        if(p.boost||v.fire===p.side)this.burst(p.x-p.dx, .31,p.z-p.dz,3,v.fire===p.side?['#ff5e06',gold,'#f93009']:['#67ccff',white],.62);
        if(Math.abs(stride)>.61)this.burst(p.x,.12,p.z,2,[white,'#bbecff'],.32);
      }
    }
    for(let k=0;k<4;k++){
      const p=v.players[v.slots[k]],icon=this.icons[k],ring=this.rings[k];
      icon.visible=ring.visible=!!p&&!events;
      if(!icon.visible)continue;
      const scale=clamp(this.zoom/44,.72,1.68);
      icon.position.set(p.x,3.78,p.z);icon.scale.set(2.05*scale,1.61*scale,1);icon.renderOrder=20;
      ring.position.set(p.x,.052,p.z);
    }
    this.biscuit.visible=this.locator.visible=this.spot.visible=!events;
    this.spot.position.set(b.x,.195,b.z);this.spot.scale.setScalar(clamp(this.zoom/49,.66,1.4));
    this.biscuit.position.set(b.x,.18,b.z);this.locator.position.set(b.x,.043,b.z);
    this.bits=this.bits.filter(q=>q.t>0);
    this.sparks.count=this.bits.length;
    this.bits.forEach((q,i)=>{
      q.x+=q.dx*dt;q.y=Math.max(.05,q.y+q.dy*dt);q.z+=q.dz*dt;q.t-=dt;q.dy-=dt*18;
      this.obj.position.set(q.x,q.y,q.z);this.obj.rotation.set(q.t*12,q.dx,q.t*5);
      this.obj.scale.setScalar(q.size*clamp(q.t*6,0,1));this.obj.updateMatrix();
      this.sparks.setMatrixAt(i,this.obj.matrix);this.sparks.setColorAt(i,q.color);
    });
    this.sparks.instanceMatrix.needsUpdate=true;if(this.sparks.instanceColor)this.sparks.instanceColor.needsUpdate=true;
    this.renderer.render(this.scene,cam);
  }
  dispose(){
    this.scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
    this.renderer.dispose();
  }
}
