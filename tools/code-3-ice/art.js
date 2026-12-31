import {paintTower} from './tower.js';
import {alignStick} from './grip.js';
import {dressPlayer} from './apparel.js';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {X,Z,LINE,POST,clamp} from './sim.js';
export const endView=()=>innerWidth<innerHeight*.82;
export const gold='#ffdc21',ink='#0a1425',white='#f8fdff';
const dark='#172437',red='#e9263c',steel='#8da4bb';
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,14,10),cylinder=new T.CylinderGeometry(.5,.5,1,16);
// Rounded equipment with indexed seams so all rigid parts can still batch.
const padShape=new T.BoxGeometry(1,1,1,4,4,4);
{
  const {position,normal}=padShape.attributes;
  for(let i=0;i<position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(position,i),c=p.clone().clampScalar(-.295,.295);
    const n=p.sub(c).normalize();c.addScaledVector(n,.205);
    position.setXYZ(i,c.x,c.y,c.z);normal.setXYZ(i,n.x,n.y,n.z);
  }
}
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
const pad=(p,c,...dims)=>part(p,padShape,c,...dims);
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
function helmetShell(head,base,trim,number){
  // The stripe UVs and inset vents wrap over the same smooth dome.
  const shell=new T.SphereGeometry(.5,36,24);
  const pos=shell.attributes.position;
  for(let i=0;i<pos.count;i++)if(pos.getY(i)<0){
    const h=pos.getY(i)*2,factor=1-.08*h*h;
    const angle=Math.atan2(pos.getZ(i),pos.getX(i));
    pos.setXYZ(i,Math.cos(angle)*.5*factor,h*.191,Math.sin(angle)*.5*factor);
  }
  shell.computeVertexNormals();
  // Project two continuous stripes across the crown. Vertex colors alone
  // leave a stair-step edge as the spacing of the dome's meridians changes.
  const uv=shell.attributes.uv;
  for(let j=0;j<pos.count;j++)uv.setXY(j,.5+pos.getX(j),.5+pos.getY(j));
  const map=draw(512,256,(a,w,h)=>{
    a.fillStyle=base;a.fillRect(0,0,w,h);
    a.fillStyle=trim;
    for(const start of [.328,.565])a.fillRect(start*w,0,.107*w,.236*h);
    a.fillStyle=ink;a.fillRect(0,.648*h,w,h);
  });
  const finish=new T.MeshStandardMaterial({map,roughness:.31,metalness:.06});
  part(head,shell,finish,0,.246,-.027,1.12,.89,1.19);
  pad(head,base,0,.154,.489,.788,.125,.202);
  const num=decal(head,label(number,numberColor(base)),0,.199,-.627,.521,.203);
  num.rotation.y=Math.PI;
  for(const s of [-1,1]){
    ball(head,base,.46*s,.035,0,.208,.424,.426);
    ball(head,ink,.557*s,.046,.018,.025,.115,.119);
    for(let j=-1;j<=1;j++){
      const z=j*.151-.032;
      const x=.272*s;
      const y=.246+.445*Math.sqrt(1-(x/.56)**2-((z+.027)/.595)**2);
      const vent=ball(head,'#070a0f',x,y,z,.06,.021,.106);
      vent.rotation.set(.19*j,0,-s*.42);
    }
    bar(head,trim,[.551*s,.191,.02],[.516*s,.182,.211],.047);
    bar(head,ink,[.516*s,.156,.201],[.456*s,.155,.296],.046);
    ball(head,steel,.517*s,.157,.203,.035,.058,.061);
  }
}
function athlete(p,team,type,i,crest,shade){
  const goalie=i%4===3,[base,trim,flash]=kit(team,type),skin=['#d99963','#94593d','#ffc892','#bd744d','#f0b585','#67382a','#cb8c54','#c47949'][i];
  const root=joint(p),pivot=joint(root,0,1.22,0),body=joint(pivot);
  const number=['39','12','87','01','17','24','09','30'][i];
  const uniform=dressPlayer(body,team,[base,trim,flash],number,crest);
  tube(body,trim,0,1.151,0,.655,.096,.669);
  ball(body,ink,0,1.166,0,.625,.316,.593);
  const head=joint(body,0,1.495,.111);
  head.scale.setScalar(goalie?.96:.889);
  ball(head,skin,0,-.02,.047,.91,.899,.936);
  pad(head,skin,0,-.163,.286,.655,.425,.433);
  ball(head,skin,0,-.085,.52,.15,.124,.12);
  pad(head,ink,0,-.215,.504,.244,.066,.025).rotation.z=.075;
  pad(head,white,0,-.199,.521,.188,.027,.012).rotation.z=.075;
  bar(head,ink,[-.263,-.345,.32],[.263,-.345,.32],.047);
  for(const s of [-1,1]){
    pad(head,white,.172*s,.01,.504,.19,.122,.033);
    ball(head,ink,.145*s,.005,.525,.079,.101,.035);
    ball(head,white,.13*s,.023,.544,.026,.026,.013);
    block(head,ink,.17*s,.09,.51,.252,.062,.048).rotation.z=.23*s;
    block(head,ink,.38*s,-.126,.283,.055,.36,.112).rotation.x=-.31;
  }
  const helmet=type===1?white:base;
  helmetShell(head,helmet,trim,number);
  if(goalie){
    for(const x of [-.32,-.11,.11,.32])bar(head,steel,[x,.136,.62],[x,-.383,.529],.035);
    for(const y of [-.07,-.213,-.354])block(head,steel,0,y,.607+y*.23,.81,.035,.042);
  }else{
    const visor=new T.MeshStandardMaterial({color:'#91dffc',transparent:true,opacity:.26,roughness:.14});
    const shield=new T.CylinderGeometry(.625,.604,.263,20,1,true,-.833,1.666);
    part(head,shield,visor,0,.013,.002);
  }
  const legs=[],arms=[];
  ball(pivot,ink,0,-.158,-.015,1.13,.527,.789);
  for(const s of [-1,1]){
    const leg=joint(pivot,.302*s,-.19,0);legs.push(leg);
    pad(leg,ink,0,-.153,.044,.484,.528,.528).rotation.x=-.31;
    pad(leg,trim,.238*s,-.167,.05,.022,.41,.113).rotation.x=-.31;
    const sock=(y,h,color,r)=>tube(leg,color,0,y,.121+(y+.57)*.24,r,h,r+.016).rotation.x=.24;
    sock(-.567,.546,base,.396);
    sock(-.506,.046,flash,.405);
    sock(-.588,.091,trim,.41);
    sock(-.668,.042,flash,.405);
    if(goalie){
      pad(leg,white,0,-.496,.35,.53,.897,.281);
      for(const y of [-.22,-.36,-.5,-.65])block(leg,y===-.36?trim:base,0,y,.495,.51,.070,.02);
    }
    pad(leg,ink,0,-.815,.152,.393,.248,.664);
    pad(leg,dark,0,-.849,.39,.379,.164,.302);
    block(leg,'#a9c4d5',0,-.969,.14,.085,.093,.679);
    for(let j=0;j<3;j++)block(leg,white,0,-.764-j*.036,.331+j*.056,.205,.024,.038);
    block(leg,steel,0,-.948,.013,.19,.064,.124);
    block(leg,steel,0,-.948,.308,.19,.064,.124);
    const arm=joint(body,s*.666,.903,.034);arms.push(arm);
    uniform.addSleeve(arm,s);
    const handX=s===1?.069:-.099;
    tube(arm,trim,handX,-.713,.293,.42,.19,.42).rotation.x=-1.07;
    pad(arm,ink,handX,-.724,.375,.437,.359,.444);
    ball(arm,dark,handX+.204*s,-.691,.501,.173,.232,.366);
    block(arm,trim,handX,-.698,.591,.395,.121,.02);
    for(let j=0;j<3;j++)pad(arm,dark,handX,-.775+j*.098,.628,.363,.083,.13);
    if(goalie)ball(arm,white,handX,-.745,.536,.61,.694,.425);
    batch(arm);batch(leg);
  }
  const stick=joint(pivot,0,0,0);
  bar(stick,ink,[-1.095,.79,.81],[.725,-1.129,1.047],.094,true);
  bar(stick,trim,[-.15,-.209,.933],[.16,-.535,.975],.104,true);
  bar(stick,white,[-1.096,.79,.81],[-.854,.539,.84],.121,true);
  block(stick,ink,.31,-1.092,1.053,.931,.185,.127).rotation.y=.1;
  for(let j=0;j<6;j++)block(stick,j%2?steel:white,-.116+j*.057,-1.092,1.095-j*.005,.058,.192,.138).rotation.y=.1;
  batch(stick);batch(body);batch(head);batch(pivot);
  const shadow=decal(root,shade,.18,.029,.24,4.78,3.44);
  shadow.rotation.x=-Math.PI/2;
  return {root,pivot,body,legs,arms,stick,head,shadow,uniform};
}
function ice(){
  return draw(3072,1536,(a,w,h)=>{
    a.scale(w/(X*2),h/(Z*2));a.translate(X,Z);
    const wash=a.createLinearGradient(0,-Z,0,Z);
    for(const [n,c] of [[0,'#a2c5d5'],[.08,'#cee5f3'],[.33,'#e7f6ff'],[.8,'#d2e7f5'],[1,'#b5cedf']])wash.addColorStop(n,c);
    a.fillStyle=wash;a.fillRect(-X,-Z,2*X,2*Z);
    for(let i=0;i<18;i++){
      a.fillStyle=i%2?'#1879ac08':'#ffffff14';a.fillRect(i*3-X,-Z,3,2*Z);
    }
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
    circle(0,0,3.76,'#3156780d',0,true);
    // Decals sit below the skate grooves and reflections, like real
    // under-ice graphics. The two orientations face opposite benches.
    for(const side of [-1,1]){
      a.save();a.translate(0,side*8.45);if(side<0)a.rotate(Math.PI);
      a.globalAlpha=.50;
      paintTower(a,-6.36,-2.14,4.28,true);
      a.fillStyle='#274d70';a.textAlign='center';a.font='italic 900 1.78px Turbo,sans-serif';
      a.fillText('MILLSTADT',4.15,.15,6.82);
      a.font='800 .82px Barlow,sans-serif';a.fillText('★   D I S T R I C T   3 9   ★',4.15,1.19,6.73);
      a.restore();
    }
    let seed=563;const random=()=>((seed=seed*16807%2147483647)/2147483647);
    // Skate arcs, resurfacing strokes and broken-up overhead light reflections.
    for(let j=0;j<980;j++){
      a.lineWidth=.01+random()*.035;a.strokeStyle=j%2?'#ffffff7a':'#19446015';
      const s=random()*6.28;
      a.beginPath();a.arc(random()*60-30,random()*34-17,1+random()*8,s,s+random()*1.3);a.stroke();
    }
    for(let j=0;j<6800;j++){
      const x=random()*54-27,y=random()*26-13,angle=random()*6.28;
      line(x,y,x+Math.cos(angle)*3.8,y+Math.sin(angle)*3.8,j%3?'#ffffff56':'#5f93b519',random()*.048);
    }
    for(let j=0;j<7;j++){
      const x=j*8-25,y=9*Math.cos(j*9);
      const g=a.createRadialGradient(x,y,0,x,y,8);
      g.addColorStop(0,'#ffffff83');g.addColorStop(1,'#ffffff00');
      a.fillStyle=g;a.fillRect(x-8,y-8,16,16);
    }
    for(let row=0;row<3;row++)for(let i=0;i<11;i++){
      const x=-25+i*5+(row%2)*2,y=-9+row*8+Math.sin(i*.8);
      a.save();a.translate(x,y);a.scale(1.7,.51);
      const glow=a.createRadialGradient(0,0,0,0,0,1.6);
      glow.addColorStop(0,'#ffffff73');glow.addColorStop(1,'#ffffff00');
      a.fillStyle=glow;a.fillRect(-2,-2,4,4);
      for(let j=0;j<4;j++){a.fillStyle='#ffffff65';a.fillRect(-.38+j*.205,-.32,.154,.64)}
      a.restore();
    }
    const pixels=a.getImageData(0,0,w,h);
    for(let n=0;n<pixels.data.length;n+=4){
      const d=(random()-.5)*9;
      pixels.data[n]+=d;pixels.data[n+1]+=d;pixels.data[n+2]+=d;
    }
    a.putImageData(pixels,0,0);
    a.globalCompositeOperation='destination-in';
    a.fillStyle=white;a.beginPath();a.roundRect(-X,-Z,X*2,Z*2,5);a.fill();
  });
}
function rink(world){
  const stage=joint(world),walls=joint(stage),glass=new Map();
  const floor=decal(stage,ice(),0,0,0,X*2,Z*2);
  floor.material.transparent=false;floor.material.alphaTest=.5;floor.material.depthWrite=true;floor.rotation.x=-Math.PI/2;
  const host=window.CODE3_TEAMS.find(t=>t.id==='millstadt-ems');
  const centerMark=(a,img)=>{
    a.clearRect(0,0,512,512);
    for(const [r,color] of [[248,white],[241,'#16191e'],[230,'#fcef03'],[225,'#16191e']]){
      a.beginPath();a.arc(256,256,r,0,Math.PI*2);a.fillStyle=color;a.fill();
    }
    if(img)a.drawImage(img,58,58,396,396);
    else{
      a.fillStyle=white;a.font='800 148px Barlow, sans-serif';a.textAlign='center';
      a.fillText(host?.abbr||'ICE',256,308,375);
    }
  };
  const badge=decal(stage,draw(512,512,a=>centerMark(a)),0,.012,0,7.65,7.65);
  badge.rotation.x=-Math.PI/2;badge.material.opacity=.72;badge.renderOrder=-1;
  const url=host&&crestURL(host);
  if(url){
    const image=new Image(),map=badge.material.map;
    image.onload=()=>{centerMark(map.image.getContext('2d'),image);map.needsUpdate=true};
    image.src=url;
  }
  const frost=draw(256,160,(a,w,h)=>{
    const g=a.createLinearGradient(0,0,w,h);
    for(const [n,c] of [[0,'#98ddf762'],[.27,'#bceafe38'],[.32,'#ffffff80'],[.38,'#e0f9ff48'],[.6,'#93c5de55'],[1,'#a2e2ff43']])g.addColorStop(n,c);
    a.fillStyle=g;a.fillRect(0,0,w,h);
    a.fillStyle='#f4fdffc7';a.fillRect(0,0,2,h);a.fillRect(0,0,w,3);
  });
  const panels=new T.MeshBasicMaterial({color:'#c0eafa',map:frost,transparent:true,opacity:.64,depthWrite:false});
  const trim=new T.MeshBasicMaterial({color:'#57d8ff'});
  const panel=(x,z,angle,width,id)=>{
    const front=z>11;
    const strip=(c,y,h,d)=>{const b=block(walls,c,x,y,z,width+.016,h,d);b.rotation.y=-angle;return b};
    const height=front?.32:1.24;
    strip(white,height*.5,height,.19);strip('#ffb511',.109,.192,.212);strip(red,height,.103,.235);
    const g=strip(panels,height+1.02,2.08,.045);
    if(front)g.visible=false;
    if(id&&!front)glass.set(id,g);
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
  const mesh=draw(256,128,(a,w,h)=>{
    a.strokeStyle='#36516ab8';a.lineWidth=3;
    for(let i=-h;i<w+h;i+=16)for(const s of [-1,1]){
      a.beginPath();a.moveTo(i,0);a.lineTo(i+h*s,h);a.stroke()
    }
  });
  for(const s of [-1,1]){
    const top=decal(stage,mesh,s*(LINE+.775),1.895,0,1.55,2*POST);
    top.rotation.x=-Math.PI/2;top.rotation.y=.15*s;
    const back=decal(stage,mesh,s*(LINE+1.55),.89,0,1.78,POST*2);
    back.rotation.y=-s*Math.PI/2;
    back.material.side=T.DoubleSide;
    bar(walls,red,[s*(LINE+1.55),.14,-POST],[s*(LINE+1.55),.14,POST],.12);
    for(const t of [-1,1])bar(walls,red,[s*LINE,.14,t*POST],[s*(LINE+1.55),.14,t*POST],.12);
  }
  const text=['MILLSTADT EMS','CODE 3   /   ICE','DISTRICT 39','CODE 3   /   ICE','MILLSTADT EMS'];
  text.forEach((txt,i)=>decal(stage,label(txt,i%2?red:'#193257'),(i-2)*8.8,.712,-12.88,6.1,.776));
  batch(walls);
  const stands=joint(stage);
  // A continuous bowl avoids gaps and harsh seams at the curved boards.
  const crowd=draw(3072,960,(a,w,h)=>{
    let seed=3939;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    const oval=(x,y,rx,ry,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,rx,ry,0,0,Math.PI*2);a.fill()};
    const rect=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)};
    const palette=['#c93639','#20497f','#5488b4','#16191e','#0b2742','#fcef03','#a6d4ea','#172e56','#f4f6fb','#113552'];
    rect(0,0,w,h,'#0d2037');
    for(let row=0;row<10;row++){
      const start=row*96;
      rect(0,start+60,w,33,'#1c374c');rect(0,start+90,w,6,'#3e5561');
      for(let k=0;k<52;k++){
        const x=k*59+29+(row%2)*6,y=start+21+rnd()*22;
        if(k%13===4){rect(x-29,start+10,59,86,'#4a5768');rect(x-29,start+48,59,4,'#8191a2');continue}
        const shirt=palette[Math.floor(rnd()*palette.length)],skin=['#c98957','#785043','#eebc8b','#e1a66c','#9e6552'][Math.floor(rnd()*5)];
        const cap=rnd()<.55?'#091423':palette[Math.floor(rnd()*palette.length)];
        oval(x,y+37,28,42,'#08182a');
        if(rnd()<.04)continue;
        oval(x,y+45,23,35,shirt);rect(x-21,y+36,42,39,shirt);
        for(const s of [-1,1]){
          const raised=rnd()<.12;
          const ax=x+22*s;
          oval(ax,raised?y+3:y+40,6,raised?29:19,shirt);
          if(raised)oval(ax,y-23,6,7,skin);
          rect(ax-5,raised?y-9:y+47,10,5,'#f8fcffb8');
        }
        rect(x-20,y+57,42,5,'#ffffffaa');
        oval(x,y+4,15,18,skin);oval(x,y-3,16,11,cap);
        if(rnd()<.48)rect(x-16,y,33,4,cap);
        rect(x-9,y+7,4,2,ink);rect(x+5,y+7,4,2,ink);
        if(rnd()<.33){a.textAlign='center';a.fillStyle='#ffffffbf';a.font='800 24px Barlow';a.fillText(['3','39','88','12'][k%4],x,y+45)}
        const shade=a.createLinearGradient(x,y,x,y+79);
        shade.addColorStop(0,'#0d183000');shade.addColorStop(1,'#071328a0');
        rect(x-29,y,58,79,shade);
      }
    }
    const shade=a.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#040c1bbd');shade.addColorStop(.89,'#0a214241');shade.addColorStop(1,'#000e2d59');
    rect(0,0,w,h,shade);
  });
  crowd.wrapS=T.RepeatWrapping;
  const ribbon=draw(1536,64,(a,w,h)=>{
    for(let k=0;k<4;k++){
      rect(k*384,k%2?'#16191e':'#fcef03');
      a.textAlign='center';a.fillStyle=k%2?white:'#16191e';a.font='italic 900 44px Turbo';
      a.fillText(['DISTRICT 39','CODE 3 ICE','MILLSTADT EMS','CODE 3 ICE'][k],192+k*384,48,325);
    }
    function rect(x,c){a.fillStyle=c;a.fillRect(x,0,384,h)}
    for(let i=0;i<w;i+=5){a.fillStyle='#00071345';a.fillRect(i,0,1,h)}
    a.fillStyle='#d6edff';a.fillRect(0,0,w,3);a.fillRect(0,h-3,w,3);
  });
  ribbon.wrapS=T.RepeatWrapping;
  function tier(r0,r1,h0,h1,map,repeats){
    const pos=[],uv=[],indices=[];
    let distance=0,last;
    for(let j=0;j<=4;j++){
      const n=j%4,cx=[22,-22,-22,22][n],cz=[8,8,-8,-8][n];
      for(let k=0;k<=(j===4?0:15);k++){
        const a=(j+k/15)*Math.PI*.5,dx=Math.cos(a),dz=Math.sin(a);
        const x=cx+dx*r0,z=cz+dz*r0;
        // Face the near ribbon toward the camera where the stands flatten.
        // Duplicate the corner between directions so letters never stretch.
        const near=map===ribbon&&j<2;
        const coords=d=>near?[-d,1,-d,0]:[d,0,d,1];
        if(last&&near!==last.near){
          pos.push(...pos.slice(-6));uv.push(...coords(distance));
        }
        const b=pos.length/3;
        if(last)distance+=Math.hypot(x-last.x,z-last.z);
        last={x,z,near};
        // Keep the seating on the near side below the sightline.
        const rise=clamp((9-z)/8,0,1);
        pos.push(x,h0*rise,z,cx+dx*r1,h1*rise,cz+dz*r1);
        uv.push(...coords(distance));
        if(b)indices.push(b-2,b-1,b,b,b-1,b+1);
      }
    }
    for(let i=0;i<uv.length;i+=2)uv[i]=uv[i]*repeats/distance;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
    part(stands,geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}),0,0,0);
  }
  tier(5.08,5.95,.1,1.34,ribbon,6);
  tier(5.95,15,1.34,8.6,crowd,4);
  tier(15,16.4,8.6,10.3,ribbon,8);
  tier(16.4,31,10.3,16,crowd,6);
  tier(31,64,16,23,crowd,10);
  // One draw call for the fans' placards. Lift and tilt each one on a
  // different beat, with a traveling wave on goals and the final rush.
  const poster=draw(192,112,(a,w,h)=>{
    a.fillStyle='#fcf206';a.fillRect(0,0,w,h);
    a.strokeStyle='#16191e';a.lineWidth=6;a.strokeRect(6,6,w-12,h-12);
    a.fillStyle='#14191f';a.font='italic 900 88px Turbo,sans-serif';a.textAlign='center';
    a.fillText('GO!',w/2,86,158);
  });
  const signs=new T.InstancedMesh(new T.PlaneGeometry(1.62,.94),
    new T.MeshBasicMaterial({map:poster}),21);
  signs.frustumCulled=false;signs.instanceMatrix.setUsage(T.DynamicDrawUsage);stands.add(signs);
  const placards=Array.from({length:signs.count},(_,i)=>{
    const row=(i*7)%5;
    const section=Math.floor(i/7),seat=i%7;
    if(section===0)return {x:-20+6.4*seat,z:-15.04-row*.86,y:2.47+row*.72,turn:0};
    const side=section===1?-1:1,dist=(seat%3)*1.27+1.24;
    return {x:(28+dist)*side,z:-7.5+seat*2.42,y:(1.61+dist*.83)*clamp((9-(-7.5+seat*2.42))/8,0,1),turn:-side*1.33};
  });
  return {glass,badge,signs,placards};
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
    this.reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    this.renderer.setClearColor('#081526');
    this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(40,1,.12,400);
    Object.assign(this,rink(this.scene));
    add(this.scene,new T.HemisphereLight('#fffaff','#a2cdf7',1.96));
    add(this.scene,new T.DirectionalLight('#fff7ed',2.16),-14,26,12);
    add(this.scene,new T.DirectionalLight('#91e4fc',1.15),14,12,-22);
    this.trail=decal(this.scene,draw(192,32,(a,w,h)=>{
      const fade=a.createLinearGradient(0,0,w,0);
      fade.addColorStop(0,'#ffffff00');fade.addColorStop(1,'#ffffffc8');
      a.fillStyle=fade;a.beginPath();a.moveTo(0,h/2);a.lineTo(w,0);a.lineTo(w,h);a.fill();
    }),0,.052,0,1,.4);
    this.trail.rotation.order='YXZ';this.trail.rotation.x=-Math.PI/2;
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
    this.center=0;this.aim=0;this.zoom=1;this.shake=0;this.waveTime=0;
    this.bench=joint(this.scene);this.resize();
  }
  resize(){
    const w=innerWidth,h=innerHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,2050/w));
    this.renderer.setSize(w,h,false);
    this.badge.rotation.z=endView()?-Math.PI/2:0;
    if(this.cam.aspect!==w/h)this.zoom=1;
    this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
  }
  dress(teams,kits){
    this.bench.traverse(o=>{
      if(o.material&&o.material!==solid){o.material.map?.dispose();o.material.dispose()}
      if(o.geometry&&![cube,cylinder,sphere,padShape].includes(o.geometry))o.geometry.dispose();
    });
    this.bench.clear();
    const maps=teams.map(crestURL);
    const shades=teams.map((t,s)=>draw(192,128,(a,w,h)=>{
      const cast=(x,y,r,c)=>{
        const g=a.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,c);g.addColorStop(1,'#0e345400');a.fillStyle=g;a.fillRect(0,0,w,h);
      };
      cast(90,64,62,'#123357ad');cast(90,88,50,kit(t,kits[s])[0]+'71');
      cast(76,59,22,'#102845d0');cast(102,59,22,'#102845d0');
    }));
    this.skaters=Array.from({length:8},(_,i)=>athlete(this.bench,teams[i>>2],kits[i>>2],i,maps[i>>2],shades[i>>2]));
    this.bits=[];this.center=0;this.aim=0;this.zoom=1;this.cheer=0;this.shake=0;
  }
  burst(x,y,z,n,palette,power=1){
    for(let k=0;k<n && this.bits.length<320;k++){
      const rnd=()=>Math.random()-.5;
      this.bits.push({x,y,z,dx:rnd()*power*10,dy:Math.random()*power*7,dz:rnd()*power*10,
        color:new T.Color(palette[k%palette.length]),size:.075+Math.random()*.176*power,t:.22+Math.random()*.33*power});
    }
  }
  effect(e){
    if(e.type==='goal')this.cheer=3.6;
    else if(['one','shot','glass','hit','save','steal','block'].includes(e.type))this.cheer=Math.max(this.cheer,1.08);
    if(e.type==='glass'){this.burst(e.x,2,e.z,85,['#66bfff','#eaffff','#88dff2'],1.7);this.shake=.29}
    if(e.type==='hit'){this.burst(e.x,1.6,e.z,24,[white,gold,'#f26c14'],1.15);this.shake=.16}
    if(e.type==='goal'){
      this.burst(e.x,1.4,e.z,135,[gold,'#ef3025',white],2.1);
      for(const side of [-1,1])this.burst(e.x,1.75,side*POST,48,[gold,'#ff7940',white],1.66);
    }
  }
  crowd(v,dt){
    if(!this.reducedMotion.matches)this.waveTime+=dt;
    this.cheer=Math.max(0,this.cheer-dt);
    const late=(v.period===4||v.period===3&&v.time<=10)&&Math.abs(v.score[0]-v.score[1])<=1;
    const level=this.reducedMotion.matches?.2:Math.max(late?.7:0,Math.min(1,this.cheer));
    const obj=this.obj,t=this.waveTime;
    this.placards.forEach(({x,y,z,turn},i)=>{
      const beat=t*3.25+i*5.82,up=Math.sin(t*1.2+i*7.83);
      const energy=clamp(level+.9*up-.34,0,1);
      // Park unused panels behind the seating, never below the glass.
      const size=clamp(energy*4,0,1);
      obj.scale.setScalar(size);
      obj.position.set(x,y+.22+energy*(.53+.17*Math.sin(beat)),z);
      obj.rotation.set(-.47,turn,.16*Math.sin(beat*.78),'YXZ');
      obj.updateMatrix();this.signs.setMatrixAt(i,obj.matrix);
    });
    obj.scale.setScalar(1);
    this.signs.instanceMatrix.needsUpdate=true;
  }
  render(v,dt){
    this.crowd(v,dt);
    const b=v.puck,cam=this.cam,ratio=cam.aspect,events=v.duel,close=v.mode==='replay';
    if(events){
      for(let s=0;s<2;s++)if(events.mash[s]!==this.hits?.[s]&&events.mash[s]>0){
        this.burst((s?-1:1)*.46,2.53,.39,9,[gold,white,'#ff6430'],.61);
        this.shake=.07;
      }
      this.hits=[...events.mash];
    }else this.hits=null;
    const multi=Object.keys(v.slots).length>1;
    // Fit the puck and the local skaters using both axes. Track the action
    // more closely on phones so short passes stay readable in portrait.
    const follow=Object.values(v.slots).map(i=>v.players[i]);
    const xs=[b.x,...follow.map(p=>p.x)],zs=[b.z,...follow.map(p=>p.z)];
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
    const midpoint=(left+right)/2;
    const portrait=Math.min(1,ratio);
    const vertical=endView()&&!events;
    const width=vertical?bottom-top+7:Math.max((multi?34:28)*portrait,right-left+9);
    const base=events?9.5:close?21.5:this.wide?47:multi?37:31;
    let distance=events?Math.max(base,6/ratio):close?Math.max(base,10/ratio):
      vertical?Math.max(this.wide?67:multi?50:43,(right-left+8)*1.49,(width+1)/(.617*ratio)):
      Math.max(base,(bottom-top+9)*1.22,(width+1.5)/(.645*ratio));
    // Keep both P1 and the puck in frame after a long outlet. Wide mode
    // holds the whole rink instead of panning one net out of sight.
    const full=this.wide&&!events&&!close;
    if(full)distance=vertical?Math.max(86,31/(.59*ratio)):Math.max(48,61/(.61*ratio));
    const maxX=events||full?0:close?24:Math.max(0,28-distance*(vertical?.23:ratio*.21));
    const aimX=multi?midpoint:b.x*.64+midpoint*.36;
    const slack=vertical?Math.max(0,distance*.28-(right-left)*.5-4):
      Math.max(0,(distance-Math.max(0,bottom)*.71-3)*.334*ratio-(right-left)*.5-2.4);
    const target=events?0:close?b.x:clamp(aimX+clamp(b.vx*.105,-2.8,2.8),midpoint-slack,midpoint+slack);
    const aimZ=events||full?0:vertical?clamp((top+bottom)*.5+b.vz*.067,-11,11):close?b.z*.83:((top+bottom)*.5)*clamp(1.05-distance*.014,.17,.68);
    const smooth=1-Math.exp(-dt*(events?9:7));
    const fast=(this.mode!==v.mode)&&(events||this.mode==='fight'||this.mode==='decision'||v.mode==='drop'||close);
    const rate=this.zoom===1||fast?1:smooth;
    this.center+=(clamp(target,-maxX,maxX)-this.center)*rate;
    this.aim+=(aimZ-this.aim)*rate;
    this.zoom+=(distance-this.zoom)*(rate===1?1:distance>this.zoom?1-Math.exp(-dt*11):smooth*.74);
    this.mode=v.mode;
    const tilt=events?.16:close?.5:vertical?.966:this.wide?.89:.747;
    const elevation=this.zoom*Math.sin(tilt),depth=this.zoom*Math.cos(tilt);
    this.shake=Math.max(0,this.shake-dt);
    const noise=()=>this.reducedMotion.matches?0:this.shake*(Math.random()-.5)*2.8;
    cam.position.set(this.center+noise()-(vertical?depth:0),elevation+noise()+(events?1.6:0),this.aim+(vertical?0:depth));
    // Introduce the two centers during the existing opening whistle. End
    // the pullback before live play and keep wide and end-on cameras fixed.
    const opening=v.mode==='drop'&&((v.period===1&&v.time===180)||(v.period===3&&v.time===39&&v.score[0]+v.score[1]===0))&&!vertical&&!this.wide&&!this.reducedMotion.matches;
    const u=opening?clamp((v.delay-.38)/.8,0,1):0;
    const intro=u*u*(3-2*u);
    if(intro){
      const distance=Math.max(8.15,9/ratio)+clamp(1.65-v.delay,0,1)*.55;
      cam.position.multiplyScalar(1-intro);
      cam.position.y+=2.25*intro;cam.position.z+=distance*intro;
    }
    cam.lookAt(this.center*(1-intro),events?1.45:.44+1.41*intro,this.aim*(1-intro));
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
      const centerPose=p.k===0?intro:0;
      const facing=dueling?1.25*side:Math.atan2(p.dx,p.dz)-side*1.23*centerPose;
      const delta=facing-m.root.rotation.y;
      if(centerPose)m.root.rotation.y=facing;
      else m.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*20);
      m.uniform.move(stride,speed,delta);
      m.pivot.rotation.set(down?1.38:0,0,down?.22:skater?stride*.09:0);
      m.pivot.position.y=down?.59:1.22+Math.abs(stride)*.061;
      m.body.rotation.x=dueling?.08:skater?.20+speed*.25:.31+p.save*.33;
      m.body.rotation.z=down||dueling?0:clamp(-Math.sin(delta)*speed*.4+stride*.065,-.36,.36);
      m.body.rotation.y=dueling?Math.sin(events.mash[p.side]*2)*.41:(p.swing?Math.sin(p.swing*12)*-.82:-.12);
      m.head.rotation.x=-m.body.rotation.x*.83;
      m.head.rotation.y=dueling||b.owner===p.i?0:(1-centerPose)*clamp(Math.sin(Math.atan2(b.x-p.x,b.z-p.z)-facing)*.5,-.5,.5);
      m.legs.forEach((leg,i)=>{
        const k=i?1:-1;
        leg.rotation.set(skater?k*stride*.51:.13,0,k*(skater?.11+Math.max(0,k*stride)*.39:.32+p.save*2));
        const punch=dueling&&events.mash[p.side]>0&&events.mash[p.side]%2===i;
        m.arms[i].rotation.set(dueling?(punch?-1.57:-.64):(i?-.05:-.61)-p.swing,0,k*(skater?.01:.45+p.save));
      });
      m.stick.visible=!dueling&&!down;
      m.stick.rotation.y=p.swing?-Math.sin(p.swing*15)*1.1:p.dodge?.7:b.owner===p.i?.11*Math.sin(p.stride):-.095;
      alignStick(m,p,dueling,down,centerPose);
      if(dt>0&&!down&&!events&&speed>.4){
        if(p.boost||v.fire===p.side)this.burst(p.x-p.dx, .31,p.z-p.dz,3,v.fire===p.side?['#ff5e06',gold,'#f93009']:['#67ccff',white],.62);
        if(Math.abs(stride)>.61)this.burst(p.x,.12,p.z,2,[white,'#bbecff'],.32);
      }
    }
    for(let k=0;k<4;k++){
      const p=v.players[v.slots[k]],icon=this.icons[k],ring=this.rings[k];
      icon.visible=ring.visible=!!p&&!events&&intro<.32;
      if(!icon.visible)continue;
      const scale=clamp(this.zoom/54,.53,1.7);
      icon.position.set(p.x,vertical?3.46:3.99,p.z+(vertical?(p.side?1:-1)*1.52:0));icon.scale.set(2.05*scale,1.61*scale,1);icon.renderOrder=20;
      ring.position.set(p.x,.052,p.z);
    }
    const speed=Math.hypot(b.vx,b.vz);
    this.trail.visible=!events&&b.owner<0&&speed>15;
    if(this.trail.visible){
      const length=Math.min(speed*.095,4.6);
      this.trail.scale.x=length;this.trail.rotation.y=-Math.atan2(b.vz,b.vx);
      this.trail.position.set(b.x-b.vx/speed*length*.5,.052,b.z-b.vz/speed*length*.5);
      this.trail.material.color.set(b.shot<0?'#107ac3':b.power?'#fa3e00':'#f59f1a');
    }
    this.biscuit.visible=!events;
    this.locator.visible=this.spot.visible=!events&&intro<.32;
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
    this.signs.dispose();this.sparks.dispose();this.renderer.dispose();
  }
}
