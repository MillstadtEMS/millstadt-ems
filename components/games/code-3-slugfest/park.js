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
export function ballpark(scene){
  let seed=39
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function add(g,m,x=0,y=0,z=0){
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);scene.add(mesh);return mesh
  }
  const repeat=(tex,n)=>{tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.repeat.set(n,n);return tex}
  const loader=new T.TextureLoader()
  const sky=loader.load(trees)
  sky.colorSpace=T.SRGBColorSpace;sky.wrapS=T.MirroredRepeatWrapping;sky.repeat.x=4;sky.offset.x=.7
  add(new T.CylinderGeometry(182,182,104,128,1,true),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false}),0,45,-12)
  scene.background=new T.Color('#4383ac')
  scene.fog=new T.FogExp2('#ece7d4',.003)
  const sun=new T.DirectionalLight(0xffecc5,2.5)
  sun.position.set(22,21,1)
  sun.target.position.set(0,0,-10)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70})
  sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.025;sun.shadow.bias=-.0002
  scene.add(sun,sun.target,new T.HemisphereLight(0xe1eeff,0xe7c9aa,1.63))
  const grass=canvasMap(1024,1024,(c,w,h)=>{
    c.fillStyle='#537b30';c.fillRect(0,0,w,h)
    for(let i=0;i<3800;i++){
      c.fillStyle=rnd()>.5?'#203b1b13':'#dfe77512'
      c.beginPath();c.ellipse(w*rnd(),h*rnd(),35*rnd(),24*rnd(),0,0,7);c.fill()
    }
    for(let i=0;i<260000;i++){
      c.fillStyle=['#cada624a','#4a631b76','#13290f55','#829f3249'][i%4]
      c.fillRect(rnd()*w,rnd()*h,rnd()*2+1,rnd()*7)
    }
  })
  const ground=new T.PlaneGeometry(410,410,205,205).rotateX(-Math.PI/2)
  const v=ground.attributes.position,colors=[]
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),z=v.getZ(i),a=.9+.052*Math.sin((x+z)*.41)+.038*Math.cos((x-z)*.47)+.04*rnd()
    colors.push(a,a,a)
  }
  ground.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const grassMat=new T.MeshLambertMaterial({map:repeat(grass,37),vertexColors:true})
  add(ground,grassMat).receiveShadow=true
  const sand=repeat(loader.load(clay),1)
  sand.colorSpace=T.SRGBColorSpace;sand.anisotropy=8
  const dirt=new T.MeshLambertMaterial({map:sand,color:0xe8d7c8})
  function patch(points,y,material=dirt){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
    const v=g.attributes.position
    for(let i=0;i<v.count;i++)g.attributes.uv.setXY(i,v.getX(i)/4.6,v.getZ(i)/4.6)
    add(g,material,0,y,0).receiveShadow=true
  }
  function circle(x,z,r){return Array.from({length:80},(_,i)=>[x+Math.sin(i*Math.PI/40)*r,z+Math.cos(i*Math.PI/40)*r])}
  const chalk=new T.MeshLambertMaterial({color:0xfffbe8})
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
  patch([local(1.12,1.23),local(22.02,1.23),local(22.02,22.13),local(1.12,22.13)],.009,new T.MeshLambertMaterial({map:repeat(grass.clone(),.415)}))
  patch(circle(0,0,3.33),.012)
  const hill=new T.CylinderGeometry(.97,2.88,.24,64)
  const pos=hill.attributes.position
  for(let i=0;i<pos.count;i++)hill.attributes.uv.setXY(i,pos.getX(i)/5,pos.getZ(i)/5)
  add(hill,dirt,mound[0],.133,mound[1]).receiveShadow=true
  strip([-.31,mound[1]],[.31,mound[1]],.15,.257,chalk)
  for(const sign of [-1,1]){
    const t=sign>0?bags[1]:bags[3]
    strip([0,0],t,1.04,.014,dirt)
    strip([sign*1.28,-1.28],[t[0]*3.78,t[1]*3.78],.10,.021,chalk)
    for(const x of [.36,1.28])strip([x*sign,-1.22],[x*sign,.84],.055,.02,chalk)
    for(const z of [-1.22,.84])strip([.36*sign,z],[1.28*sign,z],.055,.02,chalk)
  }
  patch([[-.215,-.214],[.215,-.214],[.215,0],[0,.215],[-.215,0]],.025,chalk)
  for(const [x,z] of bags.slice(1,4)){
    const base=add(new T.BoxGeometry(.46,.095,.46),chalk,x,.064,z);base.rotation.y=Math.PI/4;base.castShadow=true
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
  beam(P(fence[3],1.84),P(fence[4],1.84),.068,3.04,0x264536)
  for(let i=0;i<=5;i++)post(mix(fence[3],fence[4],i/5),3.42,.14)
  for(const q of lights){
    post(q,15.56,.21,gray)
    const [x,,z]=P(q),a=Math.atan2(x,z+26)
    const pt=(k,y,off=0)=>[x+k*Math.cos(a)-off*Math.sin(a),y,z-k*Math.sin(a)-off*Math.cos(a)]
    beam(pt(-1.3,15.56),pt(1.3,15.56),.12,.12,iron)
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
        const point=(u,h,s=0)=>P(edge(t+u/7,k/10+s/8),seat+h)
        const shirt=[0x862526,0x1f3657,0xf5ece0,0xeb9237,0x305743,0x35496b][Math.floor(rnd()*6)]
        const face=[0x8a573d,0xda9067,0xc4885c,0xf2c59b][Math.floor(rnd()*4)]
        const oval=(pt,x,y,z,c)=>piece(new T.SphereGeometry(1,7,5).scale(x,y,z).translate(...pt),c)
        oval(point(0,.345),.21,.358,.2,shirt)
        oval(point(-.05,.793),.137,.166,.14,face)
        oval(point(-.04,.89),.15,.09,.15,0x352d2a)
        if(rnd()>.54)oval(point(-.065,.923),.165,.073,.172,shirt)
        for(const sign of [-1,1]){
          const m=sign*.114
          beam(point(0,.105,m),point(-.4,.063,m),.16,.159,0x263345)
          beam(point(-.4,.09,m),point(-.425,-.271,m),.132,.144,0x25324a)
          beam(point(-.425,-.29,m),point(-.59,-.29,m),.15,.097,0xe8e0cd)
          beam(point(-.015,.53,m*1.6),point(-.14,.234,m*2),.124,.138,shirt)
          beam(point(-.14,.234,m*2),point(-.37,.206,m),.094,.092,face)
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
