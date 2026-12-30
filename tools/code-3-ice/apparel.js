import * as T from 'three';
import {knit} from './sweater.js';

// One atlas per player. Torso front and back are 512 × 448 each. Both
// sleeves use the same wrap with a seam facing into the body.
const TAU=Math.PI*2, W=1024,H=768, navy='#14171b',snow='#fdfcf6';
const light=color=>{const c=new T.Color(color);return c.r*.2126+c.g*.7152+c.b*.0722};
const contrast=color=>light(color)>.27?navy:snow;
const fabric=()=>document.createElement('canvas');
function path(a,d,fill,stroke,width=1){
  const p=new Path2D(d);
  if(fill){a.fillStyle=fill;a.fill(p)}
  if(stroke){a.strokeStyle=stroke;a.lineWidth=width;a.stroke(p)}
}
function seams(a,d){
  path(a,d,null,'#05060863',3.3);
  a.setLineDash([3.5,2.6]);path(a,d,null,'#ffffffe0',.92);a.setLineDash([]);
}
function numerals(a,number,x,y,width,height,fg,trim){
  // Fit real rendered glyph bounds so each outlined number centers on the jersey.
  a.save();a.font='800 224px Barlow, sans-serif';a.textBaseline='alphabetic';
  a.textAlign='left';a.lineJoin='round';
  if('letterSpacing' in a)a.letterSpacing='19px';
  const m=a.measureText(number),h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||165;
  a.translate(x,y);a.scale(width/m.width,height/h);
  const u=-m.width/2,v=m.actualBoundingBoxAscent;
  const rim=Math.abs(light(fg)-light(trim))<.34?contrast(fg):trim;
  a.shadowOffsetY=2;a.shadowBlur=3;a.shadowColor='#0008';
  a.strokeStyle=fg;a.lineWidth=18;a.strokeText(number,u,v);
  a.shadowColor='transparent';a.lineWidth=13;a.strokeStyle=rim;a.strokeText(number,u,v);
  a.fillStyle=fg;a.fillText(number,u,v);
  a.setLineDash([3,2]);a.strokeStyle=fg===snow?'#10121666':'#ffffff70';a.lineWidth=1.4;
  a.strokeText(number,u,v);a.restore();
}
function collar(a,base,trim,flash){
  path(a,'M150 9Q167 53 256 121Q345 53 362 9Z',navy);
  const edge='M149 9Q172 56 256 120Q340 56 363 9';
  path(a,edge,null,navy,29);path(a,edge,null,trim,23);path(a,edge,null,flash,6);
  path(a,'M214 48H298L277 100 256 116 235 100Z',base,'#151719',3);
  path(a,'M232 46H280L267 102 256 110 245 102Z','#13161b');
  for(let j=0;j<3;j++){
    const half=34-j*6,y=52+16*j;
    for(const s of [-1,1]){
      const x=256+s*half;
      a.beginPath();a.arc(x,y,5.5,0,TAU);a.fillStyle=navy;a.fill();
      a.strokeStyle='#c5cbd2';a.lineWidth=2;a.stroke();
      const lace='M'+x+' '+y+' L'+(256-s*(half-6))+' '+(y+13);
      path(a,lace,null,'#0b1116a3',7);path(a,lace,null,snow,4);
    }
  }
}
function weave(a){
  const swatch=fabric();swatch.width=8;swatch.height=8;
  const c=swatch.getContext('2d');
  for(const [x,y] of [[1.5,2],[5.5,6]]){
    c.beginPath();c.ellipse(x,y,.95,1.5,.3,0,TAU);c.fillStyle='#06090c37';c.fill();
    c.fillStyle='#ffffff20';c.fillRect(x-1,y+1,2,1);
  }
  return a.createPattern(swatch,'repeat');
}
function sewAtlas(team,colors,number,src){
  const [base,trim,flash]=colors,{yoke,piping,bands}=knit(team,colors);
  const canvas=fabric();canvas.width=W;canvas.height=H;
  const a=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const knitPattern=weave(a),fg=contrast(base),cut=team.cut??0;
  function layBands(d,unit){
    for(const [top,bottom,color] of bands){
      a.save();a.translate(0,(top+bottom)/2*unit);
      path(a,d,null,color,(bottom-top)*unit+.4);a.restore();
    }
  }
  a.fillStyle=base;a.fillRect(0,0,W,H);
  const drop=[86,69,80,105,76,99][cut];
  for(let k=0;k<2;k++){
    a.save();a.translate(k*512,0);a.beginPath();a.rect(0,0,512,448);a.clip();
    const edge='M-2 '+drop+' Q88 '+(drop+15)+' 168 54 L344 54 Q424 '+(drop+15)+' 514 '+drop;
    path(a,edge+'V0H-2Z',yoke);path(a,edge,null,piping,cut===4?18:7);
    if(cut===4)path(a,edge,null,flash,4);
    seams(a,edge);
    const d=cut===3?'M-8 313L256 358 520 313':'M-5 347H517';
    layBands(d,1.95);
    seams(a,'M-5 427H517');seams(a,'M-5 434H517');
    for(const s of [1,-1]){
      a.save();if(s===-1){a.translate(512,0);a.scale(-1,1)}
      const edge='M112 20 Q22 146 51 244 Q60 309 30 446';
      path(a,edge+'H-3V20Z','#04070c21');seams(a,edge);
      const shade=a.createLinearGradient(0,0,123,0);
      shade.addColorStop(0,'#01020545');shade.addColorStop(1,'#060a0d00');
      a.fillStyle=shade;a.fillRect(0,0,123,448);a.restore();
    }
    if(k){
      const name=team.name.toUpperCase();
      a.fillStyle=fg;a.font='800 49px Barlow, sans-serif';a.textAlign='center';
      a.fillText(name,256,133,309);
      numerals(a,number,256,156,236,161,fg,trim);
      path(a,'M142 6Q256 109 370 6',null,trim,16);
    }else{
      collar(a,base,trim,flash);
      // A stitched size tag, kept clear of the agency art.
      a.fillStyle='#d6dadb';a.fillRect(337,409,46,16);
      a.fillStyle=navy;a.font='800 13px Barlow';a.fillText('D39',340,421,25);
      a.fillRect(369,412,10,10);
    }
    a.restore();
  }
  a.save();a.translate(0,448);a.beginPath();a.rect(0,0,640,320);a.clip();
  a.fillStyle=yoke;a.fillRect(0,0,640,78);
  a.fillStyle=piping;a.fillRect(0,74,640,6);
  seams(a,'M0 83H640');
  numerals(a,number,320,99,113,61,fg,trim);
  layBands(cut===3?'M-4 164L320 196 644 164':'M-4 180H644',1.86);
  seams(a,'M0 256H640');seams(a,'M0 294H640');
  a.fillStyle=trim;a.fillRect(0,302,640,18);a.restore();
  a.fillStyle=knitPattern;a.fillRect(0,0,W,H);
  // Start with plain initials. The downloaded artwork is only sampled, never traced.
  a.save();a.beginPath();a.rect(72,121,368,222);a.clip();
  let clean=a.getImageData(72,121,368,222);
  a.fillStyle=fg;a.font='800 117px Barlow, sans-serif';a.textAlign='center';a.fillText(team.abbr,256,266,300);
  a.restore();
  let image;
  if(src){
    image=new Image();
    image.onload=()=>{
      a.putImageData(clean,72,121);clean=null;
      // Account for clear margins on the original 1417px site artwork.
      const scale=team.id==='millstadt-ems'?Math.min(359/image.width,314/image.height):
        Math.min(310/image.width,205/image.height);
      const w=image.width*scale,h=image.height*scale;
      a.save();
      a.shadowColor=fg===snow?'#010306c0':'#050608e0';a.shadowBlur=3;
      a.imageSmoothingQuality='high';
      a.drawImage(image,256-w/2,231-h/2,w,h);
      a.restore();texture.needsUpdate=true;
    };
    image.src=src;
  }
  texture.addEventListener('dispose',()=>{if(image)image.onload=null;image=null;clean=null});
  return new T.MeshStandardMaterial({map:texture,side:T.DoubleSide,roughness:.87});
}
// Samples describe the cut from the hem to the neck and from each cuff up
// over the pads. Small gathers run along seams where the free cloth bunches.
const torso=[
  [0,.662,.558],[.02,.672,.564],[.085,.645,.536],[.17,.629,.499],
  [.25,.613,.482],[.29,.597,.459],[.36,.608,.49],[.49,.633,.496],
  [.62,.664,.509],[.71,.70,.527],[.788,.765,.525],[.868,.783,.486],
  [.921,.746,.445],[.961,.661,.385],[.99,.433,.331],[1,.31,.31]
];
const arm=[
  [0,.19,.186,.34],[.126,.202,.209,.28],[.214,.233,.235,.159],[.268,.252,.248,.093],
  [.306,.238,.235,.071],[.39,.246,.257,.041],[.485,.244,.264,.019],[.555,.255,.274,.018],
  [.607,.275,.279,.007],[.76,.287,.313,0],[.839,.277,.298,0],[.927,.235,.245,0],
  [.976,.152,.168,0],[1,.016,.016,0]
];
function cutMesh(sleeve=0){
  const grid=sleeve?arm:torso,N=sleeve?32:52;
  const pos=[],uv=[],index=[],flow=[],joins=[];
  // Crease folds should cross the sleeve and torso in one continuous strip.
  const rows=grid.flatMap(([t,...section],i)=>{
    const next=grid[i+1];
    if(!next)return [[t,...section]];
    const count=Math.ceil((next[0]-t)*(sleeve?23:30));
    return Array.from({length:count},(_,j)=>[t+(next[0]-t)*j/count,
      ...section.map((v,k)=>v+(next[k+1]-v)*j/count)]);
  });
  for(const [t,rx,rz,elbow] of rows){
    const offset=pos.length/3;
    for(let i=0;i<=N;i++){
      const u=i/N;
      const angle=TAU*u-(sleeve?sleeve*Math.PI/2:Math.PI/2);
      const s=Math.sin(angle),c=Math.cos(angle);
      const warp=Math.cos(angle*3+t*4.6);
      if(sleeve){
        const pull=Math.sin(32*t+warp*1.1)*.009+.005*Math.cos(9*angle-2*t);
        const reach=.096-.044*t;
        pos.push(s*(rx+pull)+reach*sleeve,t*1.028-.807+.008*warp,c*(rz+pull)+elbow);
        uv.push((4+632*u)/W,1-(454+(1-t)*308)/H);
      }else{
        const slack=(1-t)**2;
        const gathers=(.006+.017*slack)*Math.sin(angle*9-5*t)+
          (.012+.014*s*s)*Math.sin(27*t+2.6*warp)*Math.exp(-(((t-.3)*5)**2));
        const y=t*1.277-.118+slack*(.016*warp+.026*c-.019*Math.cos(2*angle));
        pos.push(s*(rx+gathers),y,c*(rz+gathers)+.012);
        // The bottom ripples under acceleration. The yoke stays fixed to
        // the shoulder joints and the chest artwork shares the same vertices.
        flow.push(.041*slack*(1+warp*.44),.031*slack*Math.sin(angle*3),.055*slack*(warp-.3));
        // Project across each half to keep crests legible over the curved chest.
        const side=i>N/2?1:0,half=u*2-side;
        const print=.81*(.5-.5*Math.cos(half*Math.PI))+.19*half;
        uv.push((side*512+3+506*print)/W,1-(6+(1-t)*436)/H);
      }
      const k=offset+i;
      if(offset&&i)index.push(k-N-2,k-N-1,k-1,k-N-1,k,k-1);
    }
    joins.push([offset,offset+N]);
  }
  const g=new T.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  const normal=g.attributes.normal;
  for(const [a,b] of joins){
    const n=new T.Vector3().fromBufferAttribute(normal,a).add(new T.Vector3().fromBufferAttribute(normal,b)).normalize();
    normal.setXYZ(a,n.x,n.y,n.z);normal.setXYZ(b,n.x,n.y,n.z);
  }
  if(flow.length){
    g.morphTargetsRelative=true;
    g.morphAttributes.position=[new T.Float32BufferAttribute(flow,3)];
  }
  return g;
}
export function dressPlayer(body,team,colors,number,src){
  const material=sewAtlas(team,colors,number,src);
  const sweater=new T.Mesh(cutMesh(),material);
  body.add(sweater);
  return {
    addSleeve(arm,sign){arm.add(new T.Mesh(cutMesh(sign),material))},
    move(stride,speed,turn){
      sweater.morphTargetInfluences[0]=.66*stride-.19*speed+.21*Math.sin(turn);
    }
  };
}
