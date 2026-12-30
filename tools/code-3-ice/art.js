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
// A conforming print hugs the tapered sweater and the shoulder pads.
function print(body,map,front){
  const w=front?1.04:1.02,h=front?.78:.68,dir=front?1:-1;
  const geo=new T.PlaneGeometry(w,h,16,14),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i)+.594;
    const chest=.76*Math.sqrt(Math.max(0,(.525+.165*y)**2-x*x));
    const pad=.52*Math.sqrt(Math.max(0,1-(x/.765)**2-((y-.89)/.26)**2))+.01*dir;
    pos.setXYZ(i,x,y,Math.max(chest,pad)+.012);
  }
  geo.computeVertexNormals();
  const inked=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.84});
  const decal=part(body,geo,inked,0,0,0);
  if(!front)decal.rotation.y=Math.PI;
}
function jerseyMap(team,base){
  const map=draw(512,384,(ctx)=>{
    ctx.textAlign='center';ctx.fillStyle=numberColor(base);
    ctx.font='800 152px Barlow, sans-serif';ctx.fillText(team.abbr,256,245,440);
  }),src=crestURL(team);
  if(src){
    const img=new Image();
    img.onload=()=>{
      const a=map.image.getContext('2d'),scale=Math.min(481/img.width,365/img.height);
      a.clearRect(0,0,512,384);
      a.shadowBlur=10;a.shadowColor=numberColor(base)===ink?'#09142c':'#c2deff';
      a.drawImage(img,256-img.width*scale/2,192-img.height*scale/2,img.width*scale,img.height*scale);
      map.needsUpdate=true;
    };
    img.src=src;
  }
  return map;
}
function uniformNumber(number,fg,edge){
  return draw(416,320,(a,w,h)=>{
    a.textAlign='center';a.fillStyle=fg;a.lineJoin='round';
    a.font='800 368px Barlow, sans-serif';
    a.lineWidth=24;a.strokeStyle=fg;a.strokeText(number,w/2,h-40,355);
    a.lineWidth=16;a.strokeStyle=edge;a.strokeText(number,w/2,h-40,355);
    a.fillText(number,w/2,h-40,355);
  })
}
function athlete(p,team,type,i,crest,shade){
  const goalie=i%4===3,[base,trim,flash]=kit(team,type),skin=['#d99963','#94593d','#ffc892','#bd744d','#f0b585','#67382a','#cb8c54','#c47949'][i];
  const root=joint(p),pivot=joint(root,0,1.22,0),body=joint(pivot);
  const cut=team.cut??0,yoke=[trim,base,flash,trim,base,flash][cut];
  const bands=[
    [[0,5,flash],[8,29,trim],[32,37,flash]],
    [[0,10,trim],[13,23,flash],[26,36,trim]],
    [[0,25,trim],[25,33,flash]],[[0,7,flash],[7,29,trim]],
    [[0,7,trim],[13,20,trim],[26,33,trim]],[[0,7,trim],[7,30,flash],[30,37,trim]]
  ][cut];
  const jersey=new T.CylinderGeometry(.69,.52,1.02,24);
  part(body,jersey,base,0,.48,0,1,1,.76);
  ball(body,base,0,.89,.01,1.53,.52,1.04);
  ball(body,yoke,0,.992,.01,1.51,.355,1.04);
  tube(body,trim,0,1.1,0,.84,.11,.79);
  for(const [a,b,c] of bands){
    const y=.209-(a+b)*.0024,r=1.075+y*.33;
    tube(body,c,0,y,0,r,(b-a)*.0048,r*.76);
  }
  for(const s of [-1,1])bar(body,trim,[0,.957,.551],[s*.247,1.136,.271],.062);
  for(let j=0;j<3;j++)bar(body,white,[-.074,.966+j*.033,.565-j*.05],[.074,.966+j*.033,.565-j*.05],.019);
  ball(body,ink,0,1.16,0,.72,.35,.68);
  const number=['39','12','87','01','17','24','09','30'][i],fg=numberColor(base);
  const digits=uniformNumber(number,fg,trim);
  print(body,crest,true);print(body,digits,false);
  const head=joint(body,0,1.435,.115);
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
  ball(head,helmet,0,.246,-.027,1.12,.89,1.19);
  tube(head,helmet,0,.158,-.016,1.107,.149,1.188);
  pad(head,helmet,0,.166,.494,.798,.129,.246);
  for(const s of [-1,1]){
    ball(head,helmet,.46*s,.035,0,.202,.425,.43);
    ball(head,ink,.557*s,.046,.018,.021,.11,.114);
    // Recessed helmet vents and colored rails follow the crown.
    for(let j=-2;j<=2;j++){
      const z=j*.119-.04;
      const at=x=>.246+.445*Math.sqrt(1-(x/.56)**2-((z+.027)/.595)**2);
      block(head,trim,.139*s,at(.139),z,.096,.021,.129).rotation.x=.17*j;
      if(j!==0)ball(head,ink,.28*s,at(.28),z,.056,.017,.092);
    }
    block(head,trim,s*.471,.251,.208,.1,.067,.29).rotation.y=-s*.48;
    block(head,ink,.173*s,.505,.346,.129,.062,.065).rotation.x=-.56;
  }
  if(goalie){
    for(const x of [-.32,-.11,.11,.32])bar(head,steel,[x,.136,.62],[x,-.383,.529],.035);
    for(const y of [-.07,-.213,-.354])block(head,steel,0,y,.607+y*.23,.81,.035,.042);
  }else{
    const visor=new T.MeshStandardMaterial({color:'#91dffc',transparent:true,opacity:.26,roughness:.14});
    const shield=new T.CylinderGeometry(.625,.604,.263,20,1,true,-.833,1.666);
    part(head,shield,visor,0,.013,.002);
  }
  const legs=[],arms=[];
  ball(pivot,ink,0,-.115,-.046,1.17,.58,.82);
  for(const s of [-1,1]){
    const leg=joint(pivot,.302*s,-.19,0);legs.push(leg);
    pad(leg,ink,0,-.128,.082,.499,.61,.6).rotation.x=-.38;
    pad(leg,trim,.249*s,-.146,.075,.024,.433,.136).rotation.x=-.38;
    tube(leg,base,0,-.574,.123,.392,.554,.406).rotation.x=.24;
    tube(leg,trim,0,-.585,.134,.405,.133,.418).rotation.x=.24;
    tube(leg,flash,0,-.694,.091,.404,.056,.42);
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
    const arm=joint(body,s*.626,.903,.034);arms.push(arm);
    ball(arm,base,.062*s,-.15,0,.55,.72,.612);
    ball(arm,yoke,.062*s,.043,0,.52,.398,.584);
    const shoulder=decal(arm,digits,s*.351,-.178,.006,.304,.247);
    shoulder.rotation.y=s*Math.PI/2;
    tube(arm,base,.094*s,-.359,.03,.46,.484,.48);
    for(const [a,b,c] of bands)tube(arm,c,.092*s,-.327-(a+b)*.0034,.029,.487,(b-a)*.0068,.509);
    const handX=s===1?.069:-.099;
    bar(arm,base,[.091*s,-.538,.039],[handX,-.759,.38],.378);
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
  return {root,pivot,body,legs,arms,stick,head,shadow};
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
  const badge=decal(stage,draw(512,512,a=>{
    a.translate(256,256);a.rotate(-.13);a.textAlign='center';a.fillStyle='#225578a2';
    a.font='italic 900 151px Turbo, sans-serif';a.fillText('CODE 3',0,-8,444);
    a.font='italic 900 224px Turbo, sans-serif';a.fillText('ICE',0,159,358);
  }),0,.012,0,7.2,7.2);
  badge.rotation.x=-Math.PI/2;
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
    const palette=['#c93639','#20497f','#5488b4','#4780c6','#0b2742','#e9be41','#a6d4ea','#172e56','#f4f6fb','#113552'];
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
      rect(k*384,k%2?'#013051':'#af2332');
      a.textAlign='center';a.fillStyle=white;a.font='italic 900 44px Turbo';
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
        const x=cx+dx*r0,z=cz+dz*r0,b=pos.length/3;
        if(last)distance+=Math.hypot(x-last.x,z-last.z);
        last={x,z};
        // Keep the seating on the near side below the sightline.
        const rise=clamp((9-z)/8,0,1);
        pos.push(x,h0*rise,z,cx+dx*r1,h1*rise,cz+dz*r1);
        uv.push(distance,0,distance,1);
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
  return {glass,badge};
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
    this.center=0;this.aim=0;this.zoom=1;this.shake=0;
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
    const maps=teams.map((t,s)=>jerseyMap(t,kit(t,kits[s])[0]));
    const shades=teams.map((t,s)=>draw(192,128,(a,w,h)=>{
      const cast=(x,y,r,c)=>{
        const g=a.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,c);g.addColorStop(1,'#0e345400');a.fillStyle=g;a.fillRect(0,0,w,h);
      };
      cast(90,64,62,'#123357ad');cast(90,88,50,kit(t,kits[s])[0]+'71');
      cast(76,59,22,'#102845d0');cast(102,59,22,'#102845d0');
    }));
    this.skaters=Array.from({length:8},(_,i)=>athlete(this.bench,teams[i>>2],kits[i>>2],i,maps[i>>2],shades[i>>2]));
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
    const distance=events?Math.max(base,6/ratio):close?Math.max(base,10/ratio):
      vertical?Math.max(this.wide?67:multi?50:43,(right-left+8)*1.49,(width+1)/(.617*ratio)):
      Math.max(base,(bottom-top+9)*1.22,(width+1.5)/(.645*ratio));
    const maxX=events?0:close?24:Math.max(0,28-distance*(vertical?.23:ratio*.21));
    const aimX=multi?midpoint:b.x*.64+midpoint*.36;
    const target=events?0:close?b.x:aimX+clamp(b.vx*.105,-2.8,2.8);
    const aimZ=events?0:vertical?clamp((top+bottom)*.5+b.vz*.067,-11,11):close?b.z*.83:((top+bottom)*.5)*clamp(1.05-distance*.014,.17,.68);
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
    const noise=()=>this.shake*(Math.random()-.5)*2.8;
    cam.position.set(this.center+noise()-(vertical?depth:0),elevation+noise()+(events?1.6:0),this.aim+(vertical?0:depth));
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
      m.body.rotation.x=dueling?.08:skater?.20+speed*.25:.31+p.save*.33;
      m.body.rotation.z=down||dueling?0:clamp(-Math.sin(delta)*speed*.4+stride*.065,-.36,.36);
      m.body.rotation.y=dueling?Math.sin(events.mash[p.side]*2)*.41:(p.swing?Math.sin(p.swing*12)*-.82:-.12);
      m.head.rotation.x=-m.body.rotation.x*.83;
      m.head.rotation.y=dueling||b.owner===p.i?0:clamp(Math.sin(Math.atan2(b.x-p.x,b.z-p.z)-facing)*.5,-.5,.5);
      m.legs.forEach((leg,i)=>{
        const k=i?1:-1;
        leg.rotation.set(skater?k*stride*.51:.13,0,k*(skater?.11+Math.max(0,k*stride)*.39:.32+p.save*2));
        const punch=dueling&&events.mash[p.side]>0&&events.mash[p.side]%2===i;
        m.arms[i].rotation.set(dueling?(punch?-1.57:-.64):(i?-.05:-.61)-p.swing,0,k*(skater?.01:.45+p.save));
      });
      m.stick.visible=!dueling&&!down;
      m.stick.rotation.y=p.swing?-Math.sin(p.swing*15)*1.1:p.dodge?.7:b.owner===p.i?.11*Math.sin(p.stride):-.095;
      if(dt>0&&!down&&!events&&speed>.4){
        if(p.boost||v.fire===p.side)this.burst(p.x-p.dx, .31,p.z-p.dz,3,v.fire===p.side?['#ff5e06',gold,'#f93009']:['#67ccff',white],.62);
        if(Math.abs(stride)>.61)this.burst(p.x,.12,p.z,2,[white,'#bbecff'],.32);
      }
    }
    for(let k=0;k<4;k++){
      const p=v.players[v.slots[k]],icon=this.icons[k],ring=this.rings[k];
      icon.visible=ring.visible=!!p&&!events;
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
