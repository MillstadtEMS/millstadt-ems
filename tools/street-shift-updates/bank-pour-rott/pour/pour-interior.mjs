import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const room={width:10.4,depth:17.4,height:3.36,front:{x:0,z:8.7},side:{x:5.2,z:-6.45}};
const C={walnut:0x39251c,woodEdge:0x6d4730,cedar:0x956344,brass:0xb89b59,cream:0xddd3bb,ink:0x151a19,stone:0xc7c0ae,burgundy:0x592a35};
export const interiorViews={
 entrance:{x:0,z:7.5,yaw:0,label:'The shop'},
 wine:{x:-2.8,z:3.8,yaw:Math.PI/2,label:'Wine collection'},
 reserve:{x:1.2,z:-5.8,yaw:0,label:'Private reserve'},
 humidor:{x:-2.4,z:-2.6,yaw:0,label:'Walk-in humidor'},
 counter:{x:2.8,z:-1.8,yaw:0,label:'Service counter'}
};
function canvasTexture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function random(seed=347){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
export function createPourInteriorScene(){
 const scene=new T.Scene();scene.background=new T.Color(0x171c19);scene.fog=new T.Fog(0x201e18,22,43);
 const root=new T.Group();root.name='Pour Decisions • designed interior';scene.add(root);
 const materials=[],geometries=[],textures=[];
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.65,metalness:0,...extra});materials.push(m);return m;};
 const tex=(w,h,fn)=>{const t=canvasTexture(w,h,fn);textures.push(t);return t;};
 const walnutTex=tex(256,256,(g,w,h)=>{g.fillStyle='#5d3e2c';g.fillRect(0,0,w,h);const r=random(19);for(let j=0;j<150;j++){g.strokeStyle=j%3?'#26191125':'#b0845428';g.lineWidth=.4+r()*1.4;g.beginPath();let y=r()*h;g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.02+j)*2+r());g.stroke();}});
 walnutTex.wrapS=walnutTex.wrapT=T.RepeatWrapping;
 const floorTex=tex(512,512,(g,w,h)=>{g.fillStyle='#a89c82';g.fillRect(0,0,w,h);const r=random(37);for(let y=0;y<h;y+=128)for(let x=0;x<w;x+=128){g.fillStyle=['#b6ac99','#c4baa7','#bcb19d','#c9beac'][Math.floor(r()*4)];g.fillRect(x+1,y+1,126,126);for(let k=0;k<180;k++){g.fillStyle=r()>.5?'#ffffff0e':'#443b3010';g.fillRect(x+r()*128,y+r()*128,2,1);}}});
 floorTex.wrapS=floorTex.wrapT=T.RepeatWrapping;floorTex.repeat.set(3.2,5.5);
 const walnut=mat(0xc4a589,{map:walnutTex,roughness:.66}),cedar=mat(0xb88b62,{map:walnutTex}),dark=mat(C.ink),brass=mat(C.brass,{metalness:.72,roughness:.29}),cream=mat(C.cream),stone=mat(C.stone,{roughness:.35}),floor=mat(0xffffff,{map:floorTex,roughness:.7}),glass=mat(0xb8d4cb,{transparent:true,opacity:.17,roughness:.13,metalness:.05,depthWrite:false}),glow=mat(0xffd6a0,{emissive:0xffd196,emissiveIntensity:.55,roughness:.45}),leather=mat(0x61402f,{roughness:.83}),burgundy=mat(C.burgundy),black=mat(0x101614);
 const unitBox=new T.BoxGeometry(1,1,1);geometries.push(unitBox);
 function box(x,y,z,w,h,d,m,ry=0,parent=root){const mesh=new T.Mesh(unitBox,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=ry;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function cylinder(x,y,z,r,h,m,n=12,parent=root){const g=new T.CylinderGeometry(r,r,h,n);geometries.push(g);const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 const obstacles=[];function obstacle(name,x,z,w,d){obstacles.push({name,x,z,w,d});}
 function label(text,x,y,z,w,h,{color='#eadbb5',bg='#272820',font='Georgia',size=.28,yaw=0,align='center'}={}){
  const texture=tex(512,Math.max(64,Math.round(512*h/w)),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';const lines=text.split('\n'),lh=H/lines.length;g.font=`${Math.round(lh*size*2.1)}px ${font}`;lines.forEach((s,i)=>g.fillText(s,align==='center'?W/2:16,(i+.5)*lh,W-24));});
  const m=mat(0xffffff,{map:texture,roughness:.8});const g=new T.PlaneGeometry(w,h);geometries.push(g);const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.rotation.y=yaw;root.add(mesh);return mesh;
 }
 function wallPanel(x,z,w,h,d,m=cream){return box(x,h/2,z,w,h,d,m);}
 box(0,-.08,0,10.4,.16,17.4,floor);
 // Door openings are actual gaps in the room shell.
 wallPanel(-3.1,8.7,4.2,3.36,.16);wallPanel(3.1,8.7,4.2,3.36,.16);box(0,3.04,8.7,2,.64,.16,cream);
 wallPanel(-5.2,0,.16,3.36,17.4);wallPanel(0,-8.7,10.4,3.36,.16);
 wallPanel(5.2,1.585,.16,3.36,14.23);wallPanel(5.2,-8.05,.16,3.36,1.3);box(5.2,3.02,-6.45,.16,.68,1.9,cream);
 box(-5.10,.43,0,.08,.86,17.1,walnut);
 box(5.10,.43,1.585,.08,.86,14.23,walnut);box(5.10,.43,-8.05,.08,.86,1.3,walnut);
 box(0,.43,-8.6,10.2,.86,.08,walnut);
 for(const x of [-3.1,3.1])box(x,.43,8.6,4.16,.86,.08,walnut);
 // Flush floor border, tall wall skirting and ceiling coffers.
 for(const x of [-4.92,4.92])box(x,.008,0,.018,.012,17.0,brass);
 for(const z of [-8.42,8.42])box(0,.008,z,9.86,.012,.018,brass);
 box(-5.08,.09,0,.07,.18,17.2,dark);box(5.08,.09,1.585,.07,.18,14.23,dark);box(5.08,.09,-8.05,.07,.18,1.3,dark);
 box(0,3.42,0,10.6,.18,17.6,dark);
 for(const x of [-3.7,0,3.7])box(x,3.29,0,.12,.15,17.3,walnut);
 for(const z of [-7.4,-3.7,0,3.7,7.4])box(0,3.29,z,10.35,.15,.13,walnut);
 for(const x of [-5.03,5.03])box(x,3.17,0,.1,.07,17.15,glow);
 // Entrance: tinted side glazing and a real walkable clear door opening.
 for(const x of [-1.03,1.03])box(x,1.39,8.64,.065,2.78,.13,brass);
 box(0,2.81,8.64,2.15,.08,.13,brass);box(0,2.99,8.68,1.96,.28,.025,glass);
 label('POUR DECISIONS',0,2.56,8.49,1.72,.26,{color:'#c9af74',bg:'#202720',size:.32,yaw:Math.PI});
 label('EXIT',0,2.98,8.48,.38,.16,{color:'#dde6bd',bg:'#305840',font:'Arial',size:.4,yaw:Math.PI});
 box(0,.015,7.95,2.1,.03,1.1,burgundy);
 label('EXIT',5.07,2.95,-6.45,.4,.17,{color:'#dce5bd',bg:'#305840',font:'Arial',size:.4,yaw:-Math.PI/2});
 // One instanced batch per bottle finish: coloured glass, gold collars, labels.
 const bodyGeo=new T.CylinderGeometry(.062,.067,.25,10),neckGeo=new T.CylinderGeometry(.023,.026,.13,8),capGeo=new T.CylinderGeometry(.025,.025,.026,8),labelGeo=new T.CylinderGeometry(.0677,.0677,.12,10,1,true);
 geometries.push(bodyGeo,neckGeo,capGeo,labelGeo);
 const bottleTones=[0x2f492b,0x53603a,0x866029,0x5d2d23,0x253b35,0xb49b6e];
 const bottles=bottleTones.map(()=>[]),collars=[],bottleLabels=[];
 const rand=random(882);
 function bottle(x,base,z,scale=1,style=0){const sy=scale*(.85+rand()*.24),sx=scale*(.87+rand()*.15);bottles[style%6].push({x,z,base,sx,sy});collars.push({x,z,base,sx,sy});bottleLabels.push({x,z,base,sx,sy});}
 const dummy=new T.Object3D();
 function instance(geo,m,rows,part){const mesh=new T.InstancedMesh(geo,m,rows.length);for(let i=0;i<rows.length;i++){const a=rows[i];dummy.position.set(a.x,a.base+(part==='neck'?.285:part==='cap'?.362:.125)*a.sy,a.z);dummy.scale.set(a.sx,a.sy,a.sx);dummy.rotation.set(0,0,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;root.add(mesh);return mesh;}
 function shelfBay(x,z,w,h,depth,yaw=0,kind=0){const group=new T.Group();group.position.set(x,0,z);group.rotation.y=yaw;root.add(group);box(0,h/2,0,w,h,.10,walnut,0,group);for(const u of [-w/2,w/2])box(u,h/2,.25,.08,h,depth,walnut,0,group);for(const y of [.22,.82,1.42,2.02,2.62]){if(y>h)continue;box(0,y,.27,w,.065,depth,walnut,0,group);box(0,y+.022,depth/2+.26,w,.022,.024,brass,0,group);if(y>2.1)continue;for(let u=-w/2+.16;u<w/2-.1;u+=.17){const p=new T.Vector3(u,y+.035,.28).applyAxisAngle(new T.Vector3(0,1,0),yaw).add(new T.Vector3(x,0,z));bottle(p.x,p.y,p.z,.99,kind+Math.round((u+w/2)*4));}}
  box(0,h-.08,.11,w-.1,.05,.04,glow,0,group);return group;
 }
 // Tall wine wall and warm arched reserve niches.
 for(const z of [5.1,2.5,-.1]){shelfBay(-4.96,z,2.3,2.75,.5,Math.PI/2,0);obstacle('wine shelves',-4.66,z,.6,2.38);}
 label('THE WINE COLLECTION',-4.88,2.99,2.45,6.9,.26,{yaw:Math.PI/2,size:.25});
 for(const x of [.8,2.4,4.0]){shelfBay(x,-8.48,1.44,2.78,.48,0,2);obstacle('reserve shelves',x,-8.18,1.5,.6);}
 label('P R I V A T E   R E S E R V E',2.42,3.01,-8.42,4.7,.28,{size:.25});
 // Two freestanding, low walnut gondolas keep long sightlines through the shop.
 for(const [x,z] of [[-2.25,1.15],[2.15,1.15]]){
  box(x,.11,z,1.24,.22,3.35,walnut);box(x,.83,z,.11,1.5,3.25,walnut);obstacle('bottle display island',x,z,1.34,3.45);
  for(const y of [.35,.86,1.37]){box(x,y,z,1.18,.07,3.3,walnut);for(const side of [-1,1]){box(x+side*.59,y+.03,z,.018,.018,3.25,brass);for(let zz=z-1.43;zz<z+1.5;zz+=.22)bottle(x+side*.33,y+.04,zz,.96,side>0?2:0);}}
  for(const zz of [z-1.66,z+1.66]){box(x,.82,zz,1.23,1.42,.07,walnut);label(x<0?'CELLAR SELECTION':'SPIRITS & RYE',x,1.19,zz+(zz>z?.042:-.042),1.1,.20,{yaw:zz>z?0:Math.PI,font:'Arial',size:.27});}
 }
 // Circular stone feature table with brass base and selected bottles.
 cylinder(2.65,.47,6.2,.34,.92,brass);cylinder(2.65,.97,6.2,.86,.09,stone,40);obstacle('round display table',2.65,6.2,1.72,1.72);
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;bottle(2.65+Math.sin(a)*.51,1.02,6.2+Math.cos(a)*.51,1.16,i%6);}bottle(2.65,1.02,6.2,1.3,2);
 // Leather seating at the front corner, away from the primary walking aisle.
 function chair(x,z,yaw){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);box(0,.27,0,.74,.44,.75,leather,0,g);box(0,.67,.31,.78,.6,.17,leather,0,g);for(const u of [-.43,.43])box(u,.49,0,.14,.48,.8,leather,0,g);for(const u of [-.3,.3])for(const zz of [-.27,.27])box(u,.09,zz,.06,.18,.06,brass,0,g);obstacle('leather lounge chair',x,z,1.0,1.0);}
 chair(-3.82,6.75,Math.PI*.05);chair(-3.55,4.95,Math.PI*.87);cylinder(-3.47,.36,5.92,.36,.06,walnut,28);cylinder(-3.47,.18,5.92,.06,.35,brass);obstacle('lounge table',-3.47,5.92,.74,.74);
 // Service counter: stone top, brass rails, inset maroon frontage and display.
 box(3.02,.54,-3.83,3.3,1.08,.9,walnut);box(3.02,1.12,-3.83,3.44,.12,1.04,stone);box(3.02,.59,-3.35,2.9,.64,.035,burgundy);box(3.02,.25,-3.31,2.92,.028,.045,brass);
 box(4.31,.54,-2.96,.72,1.08,1.5,walnut);box(4.31,1.12,-2.96,.87,.12,1.63,stone);obstacle('service counter',3.02,-3.83,3.44,1.04);obstacle('counter return',4.31,-2.96,.87,1.63);
 box(3.55,1.27,-3.83,.12,.26,.18,dark);box(3.55,1.47,-3.76,.44,.30,.045,dark);box(3.55,1.47,-3.73,.39,.25,.008,mat(0x647f71,{emissive:0x223c30}));
 label('POUR DECISIONS',2.66,.67,-3.319,1.9,.21,{color:'#dfc594',bg:'#592a35',font:'Georgia',size:.28});
 for(const x of [1.8,2.1,2.4])bottle(x,1.19,-3.84,1.1,2);
 // Glass-fronted cedar humidor room at the rear left, with a hinged door.
 box(-.57,1.56,-6.4,.12,3.12,4.32,walnut);box(-2.86,3.10,-4.13,4.7,.18,.19,walnut);
 const doorLeft=-3.15,doorWidth=1.48;
 for(const [x,w] of [[-4.19,2.02],[-1.115,1.0]]){
  box(x,1.55,-4.13,w,2.97,.035,glass);box(x,.13,-4.13,w,.21,.09,walnut);
  for(const u of [-w/2,w/2])box(x+u,1.55,-4.13,.055,3.05,.08,brass);
  obstacle('humidor glass partition',x,-4.13,w,.13);
 }
 obstacle('humidor side wall',-.57,-6.4,.15,4.32);
 const door=new T.Group();door.position.set(doorLeft,0,-4.13);root.add(door);
 box(doorWidth/2,1.51,0,doorWidth-.06,2.94,.03,glass,0,door);for(const x of [.025,doorWidth-.025])box(x,1.51,0,.05,3.02,.065,brass,0,door);for(const y of [.06,2.99])box(doorWidth/2,y,0,doorWidth,.045,.07,brass,0,door);box(doorWidth-.16,1.34,.07,.034,.47,.035,brass,0,door);
 label('T H E   H U M I D O R',-2.87,2.79,-4.07,3.9,.32,{color:'#e2c992',bg:'#352d23',size:.3});
 label('CEDAR COLLECTION',-2.87,2.43,-4.07,2.35,.16,{color:'#e0ccb0',bg:'#352d23',font:'Arial',size:.28});
 box(-2.87,.012,-6.38,4.42,.023,4.23,cedar);for(let x=-4.92;x<-.65;x+=.19)box(x,.028,-6.4,.008,.008,4.18,walnut);
 // Dark timber backing keeps the narrow cedar joints warm and continuous.
 box(-5.057,1.53,-6.4,.024,3.04,4.32,walnut);
 box(-.635,1.53,-6.4,.024,3.04,4.32,walnut);
 box(-2.85,1.53,-8.602,4.38,3.04,.028,walnut);
 // Cedar slats on the three humidor walls.
 for(let z=-8.47;z<-4.29;z+=.18){box(-5.03,1.53,z,.035,3.02,.165,cedar);box(-.665,1.53,z,.035,3.02,.165,cedar);}
 for(let x=-4.94;x<-.66;x+=.18)box(x,1.53,-8.57,.165,3.02,.035,cedar);
 const cigarGeo=new T.CylinderGeometry(.014,.014,.15,7),cigarMat=mat(0x775036),cigarRows=[];geometries.push(cigarGeo);
 function cigarBox(x,y,z,yaw=0){box(x,y+.035,z,.34,.07,.24,walnut,yaw);box(x,y+.075,z,.32,.012,.22,cedar,yaw);for(let i=0;i<9;i++){const px=x+(i-4)*.031*Math.cos(yaw),pz=z-(i-4)*.031*Math.sin(yaw);cigarRows.push({x:px,y:y+.095,z:pz,yaw});}box(x,y+.15,z-.12,.34,.25,.018,cedar,yaw);}
 for(const x of [-4.72,-.98]){for(const y of [.47,1.08,1.69,2.3]){box(x,y,-6.43,.58,.055,3.78,cedar);box(x+(x<-3?.29:-.29),y+.03,-6.43,.02,.025,3.78,brass);for(let z=-8.02;z<-4.7;z+=.5)cigarBox(x,y+.03,z,Math.PI/2);}obstacle('humidor cedar shelves',x,-6.43,.62,3.86);}
 for(const y of [.48,1.10,1.72,2.34]){box(-2.85,y,-8.28,3.64,.06,.48,cedar);for(let x=-4.33;x<-1.2;x+=.46)cigarBox(x,y+.035,-8.23);}obstacle('humidor back shelves',-2.85,-8.28,3.68,.54);
 const cigars=new T.InstancedMesh(cigarGeo,cigarMat,cigarRows.length);for(let i=0;i<cigarRows.length;i++){const c=cigarRows[i];dummy.position.set(c.x,c.y,c.z);dummy.rotation.set(Math.PI/2,0,c.yaw);dummy.scale.set(1,1,1);dummy.updateMatrix();cigars.setMatrixAt(i,dummy.matrix);}cigars.castShadow=true;root.add(cigars);
 const dialGeo=new T.CylinderGeometry(.085,.085,.025,32);geometries.push(dialGeo);const dial=new T.Mesh(dialGeo,brass);dial.rotation.x=Math.PI/2;dial.position.set(-.84,2.24,-4.03);root.add(dial);label('68',-.84,2.24,-4.011,.10,.08,{bg:'#dccfb1',color:'#28251e',font:'Arial',size:.43});
 // Lighting fixtures: warm pendants, cabinet strips and a soft entrance wash.
 const lightGeo=new T.TorusGeometry(.37,.025,8,32);geometries.push(lightGeo);
 for(const z of [5.35,1.9,-1.6,-6.3]){const ring=new T.Mesh(lightGeo,brass);ring.rotation.x=Math.PI/2;ring.position.set(.05,2.96,z);root.add(ring);cylinder(.05,3.17,z,.015,.37,brass,8);cylinder(.05,2.94,z,.33,.025,glow,32);}
 for(const x of [-4.56,-1.13])box(x,2.66,-6.46,.035,.03,3.7,glow);
 for(let i=0;i<bottleTones.length;i++){const m=mat(bottleTones[i],{roughness:.24,metalness:.11});instance(bodyGeo,m,bottles[i],'body');instance(neckGeo,m,bottles[i],'neck');}
 instance(capGeo,brass,collars,'cap');instance(labelGeo,cream,bottleLabels,'label');
 // Merge static opaque fittings by material; keep moving glass and instanced
 // merchandise separate. Detailed shelves do not require hundreds of draws.
 root.updateMatrixWorld(true);
 const batches=new Map(),removals=[];
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return;let p=o;while(p){if(p===door)return;p=p.parent;}const key=o.material.uuid;if(!batches.has(key))batches.set(key,{material:o.material,list:[]});batches.get(key).list.push(o.geometry.clone().applyMatrix4(o.matrixWorld));removals.push(o);});
 for(const o of removals)o.parent.remove(o);
 for(const {material,list} of batches.values()){const g=mergeGeometries(list,false);for(const p of list)p.dispose();geometries.push(g);const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=true;root.add(m);}
 const hemi=new T.HemisphereLight(0xe8dcbd,0x403124,1.25);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffe1b4,1.65);sun.position.set(2,5,7);sun.target.position.set(-1,0,-4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:12,bottom:-12,near:.1,far:24});sun.shadow.normalBias=.018;scene.add(sun,sun.target);
 for(const [x,z,power,color] of [[0,3,17,0xffd49d],[-2.8,-6.3,11,0xffcc8c],[2.2,-6.3,12,0xffdcac]]){const l=new T.PointLight(color,power,9,2);l.position.set(x,2.75,z);scene.add(l);}
 let open=false,amount=0;
 const interactive=[{id:'humidor',x:-2.4,z:-3.78,radius:2.15,label:'Open humidor',info:'Cedar-lined cabinets, cigar boxes and a warm glass-front display.'},{id:'reserve',x:2.4,z:-7.3,radius:1.6,label:'Private reserve',info:'A backlit reserve wall with walnut shelving and brass details.'},{id:'wine',x:-4.0,z:2.5,radius:1.5,label:'Wine collection',info:'A full-height wine wall and low displays with clear walking aisles.'},{id:'counter',x:2.65,z:-2.5,radius:1.5,label:'Service counter',info:'Stone counter, maroon inset panels, brass trim and a bottle display.'}];
 function blocked(x,z,r=.23){
  if(x<-4.96+r||x>4.96-r||z<-8.47+r||z>8.46-r)return true;
  const hit=o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r;
  if(obstacles.some(hit))return true;
  return amount<.7&&hit({x:doorLeft+doorWidth/2,z:-4.13,w:doorWidth,d:.10});
 }
 function tick(dt){const target=open?1:0;amount+=(target-amount)*Math.min(1,dt*9);door.rotation.y=amount*1.48;}
 function toggleHumidor(){open=!open;return open;}
 function setHumidor(value){open=!!value;amount=open?1:0;door.rotation.y=amount*1.48;}
 function dispose(){for(const g of new Set(geometries))g.dispose();for(const m of new Set(materials))m.dispose();for(const t of new Set(textures))t.dispose();}
 return {scene,root,room,obstacles,interactive,blocked,tick,toggleHumidor,setHumidor,humidorOpen:()=>open,dispose,starts:{main:{x:0,z:7.55,yaw:0},side:{x:4.35,z:-6.45,yaw:Math.PI/2}},counts:{bottles:collars.length,cigars:cigarRows.length},designNote:'Custom interior requested by the owner; exterior photographs do not show the real shop interior.'};
}
