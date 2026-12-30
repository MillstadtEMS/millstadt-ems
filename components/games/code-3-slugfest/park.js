import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {bags,local,mound,fence,lights} from './field.js'
import trees from './trees.webp'
import clay from './clay.webp'
export {bags}
export function canvasMap(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
}
// Cut a second row of crowns from the existing tree panorama. The mask is
// made once, when the bundled art decodes. No textures are rebuilt per frame.
function canopy(image){
  const map=canvasMap(2048,312,(c,w,h)=>{
    c.drawImage(image,0,image.height*.54,image.width,image.height*.46,0,0,w,h)
    const pixels=c.getImageData(0,0,w,h),data=pixels.data
    // Preserve fine leaf tips along the upper silhouette. Underneath, back
    // gaps with a second swath of dense foliage from lower in the same image.
    const cover=new Uint8Array(w)
    for(let y=0;y<h*.65;y++){
      for(let x=0;x<w;x++){
        const i=(y*w+x)*4
        if(data[i+1]-data[i+2]>17&&cover[x]<8)cover[x]++
      }
      // Average adjacent branches so a lone leaf cannot form a vertical seam.
      let sum=0
      for(let j=0;j<8;j++)sum+=cover[j]
      for(let x=0;x<w;x++){
        if(x>0)sum+=(cover[x+7]||0)-(cover[x-8]||0)
        const i=(y*w+x)*4,green=data[i+1],blue=data[i+2]
        const leaf=Math.max(0,Math.min(1,(green-blue-9)/14))
        const depth=Math.min(1,sum/(6*Math.min(15,x+8,w-x+7)))
        data[i+3]=255*Math.max(leaf,depth)*Math.min(1,y/9)
        if(leaf<1){
          const under=((h-1-Math.floor((h*.65-y)*.48))*w+(x+691)%w)*4
          for(let k=0;k<3;k++)data[i+k]=leaf*data[i+k]+(1-leaf)*data[under+k]
        }
      }
    }
    c.putImageData(pixels,0,0)
  })
  map.wrapS=T.MirroredRepeatWrapping;map.repeat.x=6;map.offset.x=.57
  return map
}

// Local coordinates in metres. All scuffs and chalk dust are baked into
// one translucent decal rather than many coplanar meshes or particles.
function boxWear(rnd){
  return canvasMap(1024,1024,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/4,h/4)
    function stain(x,z,rx,rz,color,angle=0){
      c.save();c.translate(x,z);c.rotate(angle);c.scale(rx,rz)
      const fade=c.createRadialGradient(0,0,0,0,0,1)
      fade.addColorStop(0,color);fade.addColorStop(1,'transparent')
      c.fillStyle=fade;c.fillRect(-1,-1,2,2);c.restore()
    }
    function stroke(x,z,dx,dz,width,color){
      c.beginPath();c.moveTo(x,z);c.lineTo(x+dx,z+dz)
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    function lime(x,z,angle,length){
      c.save();c.translate(x,z);c.rotate(angle)
      stroke(0,0,length,0,.066,'#eed6b598')
      // Narrow, unevenly deposited passes through the chalk wheel.
      for(let i=0;i<length;i+=.009){
        const half=.024+rnd()*.005
        c.fillStyle=rnd()<.12?'#f3ddbecf':'#fffbedfb'
        c.fillRect(i,-half,.011,2*half)
        for(let j=0;j<7;j++){
          const y=(rnd()-.5)*.106,r=.002+rnd()*.006
          c.fillStyle=j%3?'#fff2d9a7':'#743f243e'
          c.fillRect(i+.009*rnd(),y,r,r)
        }
      }
      c.restore()
    }
    for(const sign of [-1,1]){
      // The batter's cleats scrape forward and pivot the rear foot.
      const x=.85*sign
      stain(x,-.14,.78,1.36,'#67321a72')
      stain(x+.08,.09,.61,1.21,'#e5a57460')
      for(const z of [-.46,.3]){
        stain(x,z,.43,.34,sign>0?'#4a231950':'#4a23197d')
        for(let i=0;i<25;i++){
          const u=x+(rnd()-.5)*.46,v=z+(rnd()-.5)*.36
          c.save();c.translate(u,v);c.rotate(sign*(rnd()-.65)*1.24)
          for(let j=0;j<5;j++){
            const y=(rnd()-.5)*.103,d=.03+rnd()*.18
            stroke(-.09,y,d,0,.006+rnd()*.009,'#50271762')
            stroke(-.09,y+.009,d,0,.005,'#ffbd814e')
          }
          c.restore()
        }
      }
      for(const a of [.36,1.28])lime(sign*a,-1.245,Math.PI/2,2.11)
      for(const z of [-1.22,.84])lime(sign*.36,z,sign>0?0:Math.PI,.92)
      for(let j=0;j<36;j++){
        const a=sign*(.31+rnd()*1.05),z=(rnd()>.55?-.98:.59)+(rnd()-.5)*.63
        stain(a,z,.045+.09*rnd(),.018+.04*rnd(),'#a96240a6',rnd()-.5)
      }
    }
    for(let i=0;i<8800;i++){
      const a=(rnd()-.5)*3.45,b=(rnd()-.5)*3.12,r=.001+.008*rnd()
      c.fillStyle=i%4?'#3c1e127a':'#ffd6ab90';c.fillRect(a,b,r*1.6,r)
    }
    stain(0,0,.45,.41,'#4425189e')
  })
}

export function ballpark(scene){
  let seed=39
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function add(g,m,x=0,y=0,z=0){
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);scene.add(mesh);return mesh
  }
  const repeat=(tex,n)=>{tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.repeat.set(n,n);return tex}
  const loader=new T.TextureLoader()
  // A continuous, irregular tree line sits behind the surveyed wall.
  // Using a single ring avoids card seams when following a ball to the fence.
  const grove=new T.CylinderGeometry(143,143,20,144,1,true)
  const crown=grove.attributes.position
  for(let i=0;i<crown.count;i++){
    const x=crown.getX(i),z=crown.getZ(i),a=Math.atan2(x,z)
    const radius=143+4*Math.sin(a*7)+3*Math.cos(a*9+.29)
    const h=17+.95*Math.sin(a*15)+2*Math.cos(a*6+.6)+3.4*Math.sin(a*11)
    crown.setXYZ(i,x*radius/143,crown.getY(i)>0?h:-.36,z*radius/143)
  }
  const leaves=new T.MeshBasicMaterial({side:T.BackSide,transparent:true,depthWrite:false,color:0xdef1ce})
  const belt=add(grove,leaves,0,0,-12);belt.visible=false
  const sky=loader.load(trees,t=>{
    leaves.map=canopy(t.image);leaves.needsUpdate=true;belt.visible=true
  })
  sky.colorSpace=T.SRGBColorSpace;sky.wrapS=T.MirroredRepeatWrapping;sky.repeat.x=4;sky.offset.x=.55
  const panorama=new T.CylinderGeometry(182,182,104,128,1,true)
  add(panorama,new T.MeshBasicMaterial({map:sky,side:T.BackSide,color:0xfffcf6,fog:false}),0,38,-12)
  scene.background=new T.Color('#407da6')
  scene.fog=new T.FogExp2('#d4dfdc',.0019)
  const sun=new T.DirectionalLight(0xffe0ae,2.9)
  sun.position.set(26,18.5,2)
  sun.target.position.set(0,0,-9)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70})
  sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018;sun.shadow.bias=-.00016
  scene.add(sun,sun.target,new T.HemisphereLight(0xd3e9ff,0xeab58f,1.72))
  const grass=canvasMap(1024,1024,(c,w,h)=>{
    c.fillStyle='#508239';c.fillRect(0,0,w,h)
    for(let i=0;i<3800;i++){
      c.fillStyle=rnd()>.5?'#203b1b10':'#dfe7750b'
      c.beginPath();c.ellipse(w*rnd(),h*rnd(),35*rnd(),24*rnd(),0,0,7);c.fill()
    }
    for(const color of ['#cade6a3b','#49692644','#13290f48','#83a73b38']){
      c.fillStyle=color
      for(let i=0;i<48000;i++)c.fillRect(rnd()*w,rnd()*h,rnd()*2+1,rnd()*6)
    }
  })
  const grassMat=new T.MeshLambertMaterial({map:repeat(grass,42),vertexColors:true})
  function turf(g,infield){
    const v=g.attributes.position,colors=[]
    const width=infield?3.15:6.4
    const stripe=t=>Math.tanh(3.5*Math.cos(Math.PI*t/width))
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),z=v.getZ(i)
      const u=(-x-z)*Math.SQRT1_2,b=(x-z)*Math.SQRT1_2
      const a=.91+.104*stripe(u)+.056*stripe(b)
        +.033*Math.sin(x*.82+z*.19)+.044*rnd()
      // Cool shade gathers under the poles and trees beyond the wire.
      const distance=Math.min(fence[3][0]-u,fence[4][1]-b,
        (fence[3][0]+fence[3][1]-u-b)*Math.SQRT1_2)
      const shade=Math.min(1,Math.max(0,(3-distance)/6))*(.32+.1*Math.sin(.33*x+z*.23))
      colors.push(a*(.95-shade),a*(1-.81*shade),a*(.98-.42*shade))
      g.attributes.uv.setXY(i,x/410,z/410)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    add(g,grassMat).receiveShadow=true
  }
  turf(new T.PlaneGeometry(410,410,170,170).rotateX(-Math.PI/2),false)
  const sand=repeat(loader.load(clay),1)
  sand.colorSpace=T.SRGBColorSpace;sand.anisotropy=8
  const dirt=new T.MeshLambertMaterial({map:sand,color:0xf0e0d1})
  function patch(points,y,material=dirt){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
    const v=g.attributes.position
    for(let i=0;i<v.count;i++)g.attributes.uv.setXY(i,v.getX(i)/4.6,v.getZ(i)/4.6)
    add(g,material,0,y,0).receiveShadow=true
  }
  function circle(x,z,r){return Array.from({length:80},(_,i)=>[x+Math.sin(i*Math.PI/40)*r,z+Math.cos(i*Math.PI/40)*r])}
  const chalk=new T.MeshLambertMaterial({color:0xfdf9ef,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  function strip(a,b,w,y,m){
    const dx=b[0]-a[0],dz=b[1]-a[1],d=w*.5/Math.hypot(dx,dz)
    const offset=(p,s)=>[p[0]+s*dz*d,p[1]-s*dx*d]
    patch([offset(a,1),offset(a,-1),offset(b,-1),offset(b,1)],y,m)
  }
  const skin=[]
  for(let i=0;i<=80;i++){
    const a=(i/80-.5)*2.63
    skin.push([mound[0]+27.8*Math.sin(a),mound[1]-27.8*Math.cos(a)])
  }
  skin.push(local(1.12,22.13),local(1.12,1.23),local(22.02,1.23))
  patch(skin,.005)
  // Preserve the central grass quadrilateral, including the sod in front of the rubber.
  turf(new T.PlaneGeometry(20.90,20.90,56,56).rotateX(-Math.PI/2)
    .rotateY(Math.PI/4).translate(mound[0],.009,mound[1]),true)
  patch(circle(0,0,3.33),.012)
  const hill=new T.CylinderGeometry(.97,2.88,.24,64,6)
  const pos=hill.attributes.position
  for(let i=0;i<pos.count;i++){
    const t=pos.getY(i)/.24+.5
    pos.setY(i,.24*t*t*(3-2*t)-.12)
    hill.attributes.uv.setXY(i,pos.getX(i)/4.6,pos.getZ(i)/4.6)
  }
  hill.computeVertexNormals()
  add(hill,dirt,mound[0],.133,mound[1]).receiveShadow=true
  strip([mound[0]-.31,mound[1]],[mound[0]+.31,mound[1]],.15,.257,chalk)
  for(const sign of [-1,1]){
    const t=sign>0?bags[1]:bags[3]
    patch(circle(t[0],t[1],2.25),.012)
    strip([0,0],t,1.04,.014,dirt)
    strip([sign*1.25,-1.25],[t[0]*3.78,t[1]*3.78],.10,.021,chalk)
  }
  const wear=new T.MeshLambertMaterial({map:boxWear(rnd),transparent:true,depthWrite:false})
  add(new T.PlaneGeometry(4,4).rotateX(-Math.PI/2),wear,0,.019,0).receiveShadow=true
  // Recessed dark edging and a scuffed, chalk-white rubber face.
  const plate=[[-.215,-.214],[.215,-.214],[.215,0],[0,.215],[-.215,0]]
  patch(plate.map(([x,z])=>[x*1.07,z*1.07]),.023,new T.MeshLambertMaterial({color:0x392f26}))
  const rubber=canvasMap(256,256,c=>{
    c.fillStyle='#f8f6ef';c.fillRect(0,0,256,256)
    for(let i=0;i<2200;i++){
      c.fillStyle=i%3?'#673a1b24':'#ad653742'
      c.fillRect(256*rnd(),256*rnd(),rnd()*3,rnd()*2)
    }
    for(let i=0;i<90;i++){
      c.fillStyle='#ac6f4d24';c.fillRect(256*rnd(),256*rnd(),1+rnd()*24,1+rnd())
    }
  })
  const white=new T.MeshLambertMaterial({map:repeat(rubber,1)})
  const face=new T.ShapeGeometry(new T.Shape(plate.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
  for(let i=0;i<face.attributes.position.count;i++){
    const v=face.attributes.position
    face.attributes.uv.setXY(i,.5+v.getX(i)/.43,.5+v.getZ(i)/.43)
  }
  add(face,white,0,.03,0).receiveShadow=true
  for(const [x,z] of bags.slice(1,4)){
    const base=add(new T.BoxGeometry(.46,.095,.46),white,x,.064,z)
    base.rotation.y=Math.PI/4;base.castShadow=base.receiveShadow=true
  }
  const batch=[]
  function piece(g,c){
    const geo=g.index?g.toNonIndexed():g
    const color=new T.Color(c),rgb=new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));batch.push(geo)
  }
  function beam(a,b,w,h,c){
    const p=new T.Vector3(...a),d=new T.Vector3(...b).sub(p),center=p.addScaledVector(d,.5)
    const g=new T.BoxGeometry(w,h,d.length()).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.normalize()))
    piece(g.translate(...center.toArray()),c)
  }
  const gray=0x888e89,iron=0x404b4b,yellow=0xffc126
  const P=([u,v],h=0)=>{const [x,z]=local(u,v);return [x,h,z]}
  const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
  const post=(q,h,w=.092,c=gray)=>beam(P(q),P(q,h),w,w,c)
  const rail=(a,b,y,w,c)=>beam(P(a,y),P(b,y),w,w,c)
  const mesh=canvasMap(128,128,c=>{
    c.strokeStyle='#354438';c.lineWidth=4
    for(let i=-128;i<=128;i+=32)for(const sign of [1,-1]){
      c.beginPath();c.moveTo(i,0);c.lineTo(i+128*sign,128);c.stroke()
    }
  })
  const nets=[]
  function chain(path,h){
    path.forEach((q,i)=>{
      if(!i)return
      const a=path[i-1],length=Math.hypot(q[0]-a[0],q[1]-a[1]),n=Math.ceil(length/3.76)
      for(let j=0;j<=n;j++)post(mix(a,q,j/n),h+.04,h>4?.135:.091)
      rail(a,q,h,.084,path===fence&&i===5||h<1.6?yellow:gray)
      rail(a,q,.09,.052,iron)
      if(h>4)rail(a,q,h/2,.056,gray)
      const g=new T.PlaneGeometry(length,h)
      const [x,,z]=P(a),[u,,v]=P(q)
      g.rotateY(-Math.atan2(v-z,u-x)).translate((x+u)/2,h*.5,(z+v)/2)
      for(let j=0;j<4;j++)g.attributes.uv.setXY(j,g.attributes.uv.getX(j)*length*1.6,g.attributes.uv.getY(j)*h*1.6)
      nets.push(g)
    })
  }
  chain(fence,2.55)
  chain([[4.52,-7.87],[-8.28,-7.87],[-12.68,-3.57],[-12.68,7.43]],5.12)
  chain([[7.52,-11.27],[22.42,-11.27]],1.5)
  for(const [a,b,h] of [[9.23,17.95,1.8],[19.65,29.51,1.5],[31.23,70.33,2.55]])chain([[-11.98,a],[-11.98,b]],h)
  // Slightly different sun-faded panels between the center-field posts.
  const panelColor=[0x28503c,0x284d39,0x264936,0x2b4f39,0x264937]
  for(let i=0;i<=5;i++){
    const q=mix(fence[3],fence[4],i/5)
    if(i)beam(P(mix(fence[3],fence[4],(i-1)/5),1.84),P(q,1.84),.068,3.04,panelColor[i-1])
    post(q,3.42,.14)
  }
  for(const h of [.32,3.36])rail(fence[3],fence[4],h,.086,iron)
  for(const q of lights){
    post(q,15.56,.21,gray)
    const [x,,z]=P(q),a=Math.atan2(x,z+26)
    const pt=(k,y,off=0)=>[x+k*Math.cos(a)-off*Math.sin(a),y,z-k*Math.sin(a)-off*Math.cos(a)]
    beam(pt(-1.3,15.56),pt(1.3,15.56),.12,.12,iron)
    for(const sign of [-1,1])beam(pt(0,14.81),pt(sign*.94,15.54),.059,.059,iron)
    for(const k of [-1.14,-.38,.38,1.14]){
      beam(pt(k,15.56),pt(k,15.94),.09,.09,gray)
      beam(pt(k,16.05,-.24),pt(k,15.92,.14),.48,.47,iron)
      beam(pt(k,15.92,.14),pt(k,15.91,.17),.43,.42,0xfffce9)
    }
  }
  const inner=[[.14,-11.56],[-7.39,-11.56],[-12.36,-6.55],[-12.36,1.05]],outer=[[.14,-18.05],[-10.13,-18.05],[-18.89,-9.29],[-18.89,1.05]]
  for(let i=0;i<4;i++){
    post(inner[i],5.36,.14,iron);post(outer[i],4.68,.14,iron)
    if(!i)continue
    const edge=(t,u)=>mix(mix(inner[i-1],inner[i],u),mix(outer[i-1],outer[i],u),t)
    // Tapered sheet-metal bays bridge the widening fan of support columns.
    const corners=[P(edge(0,0),5.36),P(edge(0,1),5.36),P(edge(1,1),4.68),P(edge(1,0),4.68)]
    const roof=new T.BufferGeometry()
    roof.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3,0,2,1,0,3,2].flatMap(n=>corners[n]),3))
    roof.setAttribute('uv',new T.BufferAttribute(new Float32Array(24),2))
    roof.computeVertexNormals()
    piece(roof,0x8d867c)
    for(let j=0;j<=19;j++)beam(P(edge(0,j/19),5.36),P(edge(1,j/19),4.68),.047,.062,0x685e56)
    rail(inner[i-1],inner[i],5.27,.19,0x645149)
    rail(outer[i-1],outer[i],4.61,.19,0x645149)
    for(const end of [0,1])beam(P(edge(0,end),5.24),P(edge(1,end),4.56),.14,.2,iron)
    for(let j=0;j<8;j++){
      let t=.16+.096*j
      const seat=.34+.238*j
      beam(P(edge(t,0),seat),P(edge(t,1),seat),.34,.082,0x99836a)
      beam(P(edge(t,0),seat-.26),P(edge(t,1),seat-.26),.82,.095,0x6b655c)
      // Small groups along the real seating rows. Leave both aisles open.
      for(let k=1;k<=9;k++){
        if(rnd()>.29||j===7)continue
        const scale=.84+.22*rnd(),lean=rnd()*.17,offset=(rnd()-.5)*.03
        const point=(u,h,s=0)=>P(edge(t+(u-lean*h)/7,k/10+s/8+offset),seat+scale*h)
        const shirt=[0x862526,0x1f3657,0xf5ece0,0xeb9237,0x305743,0x35496b][Math.floor(rnd()*6)]
        const face=[0x8a573d,0xda9067,0xc4885c,0xf2c59b][Math.floor(rnd()*4)]
        const oval=(pt,x,y,z,c)=>piece(new T.SphereGeometry(1,7,5).scale(x,y,z).translate(...pt),c)
        oval(point(0,.345),.21,.358,.2,shirt)
        oval(point(-.05,.793),.137,.166,.14,face)
        oval(point(-.04,.89),.15,.09,.15,[0x352d2a,0x623c24,0x181c20,0xc18954][Math.floor(rnd()*4)])
        if(rnd()>.54)oval(point(-.065,.923),.165,.073,.172,shirt)
        const cheering=rnd()<.23
        for(const sign of [-1,1]){
          const m=sign*.114
          beam(point(0,.105,m),point(-.4,.063,m),.16,.159,0x263345)
          beam(point(-.4,.09,m),point(-.425,-.271,m),.132,.144,0x25324a)
          beam(point(-.425,-.29,m),point(-.59,-.29,m),.15,.097,0xe8e0cd)
          const elbow=cheering?point(-.1,.71,m*2.3):point(-.14,.234,m*2)
          const hand=cheering?point(-.09,.98,m*2.5):point(-.37,.206,m)
          beam(point(-.015,.53,m*1.6),elbow,.124,.138,shirt)
          beam(elbow,hand,.094,.092,face)
        }
      }
    }
    beam(P(outer[i-1],1.39),P(outer[i],1.39),.118,2.78,0xc6b69b)
    patch([inner[i-1],inner[i],outer[i],outer[i-1]].map(p=>local(...p)),.016,new T.MeshLambertMaterial({color:0xaa9e8a}))
    for(let j=1;j<=3;j++)post(edge(1,j/4),4.69,.103,iron)
    for(const h of [2.79,4.24])rail(outer[i-1],outer[i],h,.085,iron)
  }
  for(const [u,v,s] of [[-15.55,22.27,1],[7.8,-9.27,0]]){
    const pt=(x,z)=>s?[u+z,v+x]:[u+x,v+z]
    for(const j of [-1,1])for(const k of [-1,1])post(pt(4.15*j,.68*k),2.8,.11,iron)
    for(let j=-5;j<=5;j++)rail(pt(-4.35,j*.181),pt(4.35,j*.181),2.8,.19,0x999995)
    rail(pt(-4.35,0),pt(4.35,0),.46,.34,0xa49983)
    for(const x of [-4,4])post(pt(x,0),.45,.13,iron)
    const bleacher=s?[ -14.96,14.12 ]:[10.2,-13.77]
    const edge=(x,z)=>s?[bleacher[0]-z,bleacher[1]+x]:[bleacher[0]+x,bleacher[1]-z]
    for(let i=0;i<4;i++){
      const ledge=.4+i*.23,z=i*.53
      beam(P(edge(-3.25,z),ledge),P(edge(3.25,z),ledge),.32,.077,0xbec0bd)
      for(const x of [-3,0,3])post(edge(x,z),ledge,.064,iron)
    }
    patch([edge(-3.6,-.95),edge(3.6,-.95),edge(3.6,2.5),edge(-3.6,2.5)].map(pt=>local(...pt)),.008,new T.MeshLambertMaterial({color:0xa99e89}))
  }
  // Green and rust lanes beyond the stand, with overhead cables and netting.
  for(const [start,color] of [[-28.91,0x38563a],[-33.51,0x99513c]]){
    patch([local(.52,start),local(-17.72,start),local(-17.72,start-4.6),local(.52,start-4.6)],.013,new T.MeshLambertMaterial({color}))
    for(let j=0;j<=4;j++){
      const u=.52-4.56*j
      rail([u,start],[u,start-4.6],3.75,.069,iron)
    }
  }
  for(const v of [-28.91,-33.51,-38.11])chain([[.52,v],[-17.72,v]],3.73)
  for(const u of [.52,-17.72])chain([[u,-28.91],[u,-38.11]],3.73)
  const chainMat=new T.MeshBasicMaterial({map:repeat(mesh,1),side:T.DoubleSide,transparent:true,opacity:.57,depthWrite:false})
  add(mergeGeometries(nets),chainMat)
  const structure=add(mergeGeometries(batch),new T.MeshLambertMaterial({vertexColors:true}))
  structure.receiveShadow=structure.castShadow=true
  for(const g of [...batch,...nets])g.dispose()
}
