// Original cutout foliage. A single branch atlas is painted once per page.
// World-space branch fans stay put as the ball camera flies through the canopy.
import * as T from 'three';

const {PI,cos,sin,max,min}=Math, turn=2*PI;
const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sat=x=>min(1,max(0,x));
let atlas;
function canopyMap(){
 if(!atlas){
  const n=256,rand=random(951733),R=(a,b)=>a+(b-a)*rand();
  atlas=document.createElement('canvas');atlas.width=n*4;atlas.height=n*2;
  const c=atlas.getContext('2d');
  const tint=k=>{
   const v=Math.round(min(255,max(62,k*255)));
   return 'rgb('+v+','+v+','+v+')';
  };
  function stroke(x,y,a,b,width,light){
   c.lineWidth=width;c.strokeStyle=tint(light);c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function blade(x,y,length,width,angle,light){
   c.fillStyle=tint(light);
   const u=cos(angle)*length,v=sin(angle)*length,px=-v*width,py=u*width;
   c.beginPath();c.moveTo(x-u,y-v);
   c.quadraticCurveTo(x+px,y+py,x+u,y+v);
   c.quadraticCurveTo(x-px,y-py,x-u,y-v);c.fill();
  }
  for(let id=0;id<8;id++){
   c.save();c.translate((id%4)*n,Math.floor(id/4)*n);c.beginPath();c.rect(5,5,246,246);c.clip();
   if(id<4){
    // Dense leaves tucked below larger sprays, with little windows between tips.
    const lobes=[];
    for(let j=0;j<23;j++){
     const a=j*2.4+R(-.22,.22),d=Math.sqrt((j+.35)/23)*R(73,92);
     const x=128+cos(a)*d,y=128+sin(a)*d,w=R(26,41);
     lobes.push([x,y,w,a]);
     stroke(128,206,x,y,2.7,.32);
    }
    for(const [x,y,w] of lobes){
     c.fillStyle=tint(R(.51,.75));c.beginPath();c.ellipse(x,y,w*.83,w*.67,R(-1,1),0,turn);c.fill()
    }
    lobes.sort((a,b)=>b[1]-a[1]);
    for(const [x,y,w,a] of lobes){
     const l=R(.59,.85)+.08*cos(2*a);
     for(let j=0;j<89;j++){
      const t=rand()*turn,r=w*Math.sqrt(rand()),dx=cos(t)*r,dy=sin(t)*r*.8;
      blade(x+dx,y+dy,R(4.8,10),R(.58,1.06),t+R(-1,1),l+R(-.12,.19)-dy*.004)
     }
    }
   }else if(id<6){
    // A pine bough, drawn from branch collar at bottom to upward-facing tips.
    for(let j=0;j<13;j++){
     const x=128+R(-28,28),y=218,dx=j===12?0:(j%2?-1:1)*R(46,86),
      dy=-R(96,187),endX=min(219,max(37,x+dx));
     stroke(x,y,endX,y+dy,4,.46);
     for(let k=0;k<19;k++){
      const f=k/19,sx=x+(endX-x)*f,sy=y+f*dy,side=k%2?-1:1;
      const ex=sx+side*R(14,34)*(1.2-.56*f),ey=sy-R(15,34);
      stroke(sx,sy,ex,ey,2,.62);
      for(let i=0;i<20;i++){
       const t=rand();
       blade(sx+(ex-sx)*t,sy+(ey-sy)*t,R(6,13),R(.18,.46),-1.57+side*R(-.25,1.23),.52+.25*f+R(-.16,.23))
      }
     }
    }
   }else{
    // Overlapping curtains of fine pendulous willow shoots.
    for(let j=0;j<42;j++){
     let x=R(22,235),y=R(15,47),b=R(-.55,.55),len=R(104,221);
     for(let s=0;s<len;s+=4){
      const nx=x+b*.55+1.5*cos(j+s*.023);
      stroke(x,y,nx,y+4,1.2,.47);
      blade(x,y,R(6,10),.42,PI/2+(rand()<.5?-1:1)*R(.13,.64),R(.51,.99));
      x=nx;y+=4;
     }
    }
   }
   c.restore();
  }
 }
 const tex=new T.CanvasTexture(atlas);
 // Values are linear leaf brightness, not a photograph.
 tex.colorSpace=T.NoColorSpace;
 return tex
}

const species={
 oak:[['#193f35','#46763c','#98b955'],['#1f472e','#507e35','#a8ba4a'],['#1e4533','#46783a','#86ae4e']],
 elm:[['#204632','#4e853f','#abcd59'],['#254632','#619243','#b5c85e']],
 pine:[['#153431','#336549','#74a36d'],['#143a38','#275c47','#74a96d']],
 willow:[['#2d5636','#749b40','#bad15f']]
};

export function plantTrees(scene,trees,seed=123){
 const rand=random(seed),R=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const bark={p:[],c:[],i:[]},leaves={p:[],c:[],uv:[],i:[]};
 const V=(x,y,z)=>new T.Vector3(x,y,z),sun=V(-8,11,5).normalize();
 for(const tree of trees){
  const {x,y,d,h,detail}=tree,kind=species[tree.kind]?tree.kind:'oak';
  const pine=kind==='pine',willow=kind==='willow',elm=kind==='elm';
  const [low,mid,high]=pick(species[kind]).map(v=>new T.Color(v));
  const tone=R(.88,1.1),barkCol=new T.Color(pick([0x776550,0x72604d,0x806e58,0x665747]));
  const leanX=R(-.056,.056),leanZ=R(-.048,.048),phase=R(0,turn);
  function point(t,a=0,r=0){
   return V(leanX*t+r*cos(a),t,leanZ*t+r*sin(a))
  }
  function add(g,p,c,light){
   g.p.push(x+h*p.x,y+h*p.y,-d+h*p.z);g.c.push(c.r*light,c.g*light,c.b*light)
  }
  // Tapered runs, oriented perpendicular to the actual fork direction.
  function limb(a,b,wa,wb,sides){
   const axis=b.clone().sub(a).normalize(),u=V(1,0,0).cross(axis).normalize(),v=axis.clone().cross(u);
   const base=bark.p.length/3;
   for(let j=0;j<sides;j++){
    const angle=j*turn/sides;
    const radial=V(0,0,0).addScaledVector(u,cos(angle)).addScaledVector(v,sin(angle));
    const l=(.43+.77*max(0,radial.dot(sun)))*R(.84,1.12);
    add(bark,a.clone().addScaledVector(radial,wa),barkCol,l*(a.y<.12?.54:.91));
    add(bark,b.clone().addScaledVector(radial,wb),barkCol,l);
    const q=base+j*2,t=base+((j+1)%sides)*2;
    bark.i.push(q,t,q+1,t,t+1,q+1);
   }
  }
  // Tangent and cross-crown layers. Baked shade follows height, exposure
  // to the sun and distance from the heart of the tree, even from above.
  function fan(pos,width,height,azimuth,tilt,tile,shade){
   const u=V(cos(azimuth),0,-sin(azimuth)),v=V(sin(azimuth)*sin(tilt),cos(tilt),cos(azimuth)*sin(tilt));
   const base=leaves.p.length/3,flip=rand()>.5,l=R(.92,1.09)*tone;
   for(let i=0;i<4;i++){
    const s=i%2,t=i>>1;
    const p=pos.clone().addScaledVector(u,(s-.5)*width).addScaledVector(v,(t-.5)*height);
    const exposure=p.clone().sub(point(p.y)).dot(sun);
    const f=sat((p.y-(pine?.12:.29))*(pine?.87:1.11)+exposure*1.1+shade);
    const color=f<.5?low.clone().lerp(mid,f*2):mid.clone().lerp(high,2*f-1);
    add(leaves,p,color,l*(t?1.11:.82));
    leaves.uv.push((tile%4+(flip?1-s:s))/4,1-(Math.floor(tile/4)+1-t)/2)
   }
   leaves.i.push(base,base+1,base+2,base+1,base+3,base+2)
  }
  const thick=pine?.019:elm?.023:.029,split=pine?.47:elm?.38:R(.21,.32);
  const fork=point(split),sides=detail?9:5;
  if(detail){
   const base=point(.085);
   limb(point(-.045),base,thick*1.68,thick,sides);
   limb(base,fork,thick,thick*.82,sides);
   if(!pine)for(let i=0;i<4;i++)limb(base,point(-.04,phase+i*1.57,thick*3.4),thick*.61,.006,4)
  }else limb(point(-.055),fork,thick*1.23,thick*.8,sides);
  limb(fork,point(pine?.974:.854),thick*.84,.004,detail?6:4);
  if(pine){
   const n=detail?11:8,width=R(.19,.29);
   for(let j=0;j<n;j++){
    const f=j/n,a=phase+j*2.4,r=width*(1-.8*f),t=.21+.735*f;
    for(let i=0;i<(detail?5:3);i++){
     const dir=a+i*turn/(detail?5:3)+R(-.22,.22);
     const tip=point(t+R(-.023,.023),dir,r*.61);
     if(detail&&i<2&&j<5)limb(point(t+.031),tip,.006,.002,3);
     fan(tip,r*R(1.12,1.62),r*.94+.087,PI/2-dir+R(-.35,.35),R(.63,1.18),pick([4,5]),R(-.1,.1));
    }
   }
   for(let j=0;j<3;j++)fan(point(.898),.124,.24,phase+j*1.047,.08,pick([4,5]),.12)
  }else{
   const n=detail?12:8,width=elm?R(.258,.356):R(.305,.39),stretch=R(.86,1.05);
   for(let j=0;j<n;j++){
    const frac=j/(n-1),a=phase+j*2.4+R(-.23,.23);
    const level=(elm?.61:.518)+frac*(elm?.22:.32)+R(-.053,.053);
    const r=width*(.83-.67*frac*frac)*R(.79,1.07);
    const edge=point(level,a,r);edge.z*=stretch;
    if(j<(detail?9:4)){
     const knee=point(split+(.52+R(-.12,.11))*(level-split),a+.17,r*(elm?.26:.45));
     limb(fork,knee,thick*.6,thick*.35,detail?5:3);
     limb(knee,edge,thick*.36,.003,detail?4:3);
     if(detail)limb(knee,point(level-.014,a-.42,r*.98),thick*.28,.002,3)
    }
    const scale=R(.89,1.11)*(elm?.89:1);
    fan(edge,.423*scale,.36*scale,PI/2-a+R(-.35,.35),R(-.7,.14),j%4,R(-.15,.09));
    fan(edge,.37*scale,.407*scale,-a+.26,R(.15,1.18),Math.floor(rand()*4),R(-.19,.08));
    if(detail){
     fan(edge,.353*scale,.32*scale,phase+j*.93,R(1.03,1.67),Math.floor(rand()*4),.023);
     for(let k=0;k<3;k++){
      const branch=a+R(-.76,.76),off=V(.126*cos(branch),R(-.118,.103),.126*sin(branch));
      fan(edge.clone().add(off),R(.176,.299),R(.178,.268),branch,R(-1.15,1.15),Math.floor(rand()*4),R(-.12,.17))
     }
    }
    if(willow&&frac<.72){
     for(let k=0;k<(detail?5:3);k++){
      const b=a+R(-.46,.46),len=R(.27,.54),start=point(level-len*.39,b,r+.058);
      fan(start,.21,len,PI/2-b+R(-.37,.37),R(-.16,.06),pick([6,7]),R(.07,.27))
     }
    }
   }
   for(let j=0;j<5;j++)fan(point(.63),.61,.53,phase+j*2.4,j*.55,j%4,-.21);
  }
 }
 const wind={value:0};
 function upload(g,name,map){
  if(!g.p.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));
  geo.setIndex(g.i);
  const mat=new T.MeshBasicMaterial({vertexColors:true});
  if(map){
   geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));
   mat.map=map;mat.side=T.DoubleSide;mat.alphaTest=.33;mat.alphaToCoverage=true;
   mat.onBeforeCompile=shader=>{
    shader.uniforms.canopyWind=wind;
    shader.vertexShader='uniform float canopyWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float phase = dot(position.xz,vec2(.53,.28))+position.y*.86;
     transformed.xz += vec2(.026,.012)*sin(phase+canopyWind*1.56)
       + vec2(.012,-.009)*sin(phase*2.72+canopyWind*2.18);
    `)
   };
  }
  const mesh=new T.Mesh(geo,mat);mesh.name=name;scene.add(mesh)
 }
 upload(bark,'Bark and branches',null);
 if(leaves.p.length)upload(leaves,'Leaf canopy',canopyMap());
 return t=>{wind.value=t}
}
