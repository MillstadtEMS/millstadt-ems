import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const bags=[[0,0],[15,-15],[0,-30],[-15,-15],[0,0]]
export function canvasMap(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}
export function ballpark(scene){
  let seed=32
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function add(g,m,x,y,z){
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);scene.add(mesh);return mesh
  }
  const basic=color=>new T.MeshBasicMaterial({color})
  const mat=map=>new T.MeshBasicMaterial({map})
  const ground=canvasMap(2048,2048,(c,w,h)=>{
    c.translate(w/2,h*.63);c.scale(12,12)
    c.fillStyle='#408d49';c.fillRect(-90,-110,180,180)
    for(let i=-8;i<8;i++){
      c.fillStyle=i%2?'#50a74e':'#64b456';c.fillRect(i*10,-100,10,115)
    }
    c.save();c.rotate(.78);c.fillStyle='#10363015'
    for(let i=-10;i<10;i+=2)c.fillRect(i*10,-130,10,210)
    c.restore()
    function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
    const dirt='#c17342', light='#e69a5a', white='#fff4d7'
    circle(0,0,70,'#0000')
    c.strokeStyle=dirt;c.lineWidth=4;c.beginPath();c.arc(0,0,66,0,Math.PI*2);c.stroke()
    c.beginPath();c.arc(0,-14,23,Math.PI*.94,Math.PI*2.06);c.lineTo(0,4);c.fillStyle=dirt;c.fill()
    c.save();c.translate(0,-15);c.rotate(Math.PI/4);c.fillStyle='#65ac50';c.fillRect(-9,-9,18,18);c.restore()
    circle(0,-15,2.75,dirt); circle(0,-15,2.2,light)
    c.fillStyle=white;c.fillRect(-.45,-15,.9,.23)
    for(const [x,z] of bags.slice(0,4)){circle(x,z,3.6,dirt);circle(x,z,2.6,light)}
    for(let i=0;i<160000;i++){
      c.fillStyle=i%2?'#52231818':'#ffeba81c'
      c.fillRect(rnd()*150-75,rnd()*85-75,rnd()*.3,.12)
    }
    c.strokeStyle=white;c.lineWidth=.14
    for(const sign of [-1,1]){
      c.beginPath();c.moveTo(sign*1.9,-1.9);c.lineTo(sign*48,-48);c.stroke()
      c.strokeRect(.52*sign,-1.16,1.36*sign,2.35)
    }
    c.fillStyle=white;c.beginPath();c.moveTo(-.43,-.4);c.lineTo(.43,-.4);c.lineTo(.43,.12);c.lineTo(0,.49);c.lineTo(-.43,.12);c.fill()
  })
  add(new T.PlaneGeometry(2048/12,2048/12),mat(ground),0,0,-2048*.13/12).rotation.x=-Math.PI/2
  const sky=canvasMap(2048,768,(c,w,h)=>{
    let g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#04779d');g.addColorStop(.69,'#64d6e1');g.addColorStop(1,'#ffedbb')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<32;j++){
      const x=rnd()*w,y=240+rnd()*470
      c.fillStyle='#fff6da'
      for(let k=0;k<8;k++){
        const r=rnd()*29+10;c.beginPath();c.ellipse(x+k*19,y-r*.45,r*1.4,r*.7,0,0,Math.PI*2);c.fill()
      }
    }
    for(let j=0;j<w;j+=18){
      const n=30+rnd()*78
      c.fillStyle='#49899c';c.fillRect(j,h-n,20,n)
      c.fillStyle='#74aab3';c.fillRect(j,h-n,5,n)
    }
  })
  const dome=add(new T.CylinderGeometry(127,127,112,64,1,true),mat(sky),0,50,0)
  dome.material.side=T.BackSide;dome.material.map.wrapS=T.RepeatWrapping;dome.material.map.repeat.x=3
  scene.background=new T.Color(0x0780a5)
  const parts=new Map()
  function box(x,y,z,w,h,d,color,a=0){
    const g=new T.BoxGeometry(w,h,d).rotateY(-a).translate(x,y,z)
    if(!parts.has(color))parts.set(color,[])
    parts.get(color).push(g)
  }
  const ink='#142840',gold='#ffbc2b',red='#d93830'
  const crowd=canvasMap(2048,256,(c,w,h)=>{
    c.fillStyle=ink;c.fillRect(0,0,w,h)
    const colors=['#f52824','#f9c638','#ffebc6','#4072a5','#ab573e','#29bdb7','#385577']
    for(let row=0;row<12;row++)for(let i=0;i<170;i++){
      if(i%39<3||rnd()<.08)continue
      const x=i*12+3*rnd(),y=row*21+4*rnd()
      c.fillStyle=colors[Math.floor(rnd()*7)];c.fillRect(x,y+6,10,12)
      c.fillStyle=rnd()>.5?'#e0a475':'#ad6644';c.fillRect(x+2,y,6,6)
      c.fillStyle=colors[Math.floor(rnd()*7)];c.fillRect(x+1,y,8,2)
    }
  })
  crowd.wrapS=T.RepeatWrapping;crowd.repeat.x=7
  const stands=add(new T.CylinderGeometry(82,69,11,96,1,true),mat(crowd),0,8,0)
  stands.material.side=T.BackSide
  for(let i=0;i<96;i++){
    const a=Math.PI*i/48,x=Math.sin(a),z=-Math.cos(a)
    box(x*68,2,z*68,4.55,4,.7,i%2?'#194562':'#184360',a)
    box(x*68,4,z*68,4.55,.24,.9,gold,a)
    box(x*82,13.4,z*82,5.6,.55,.8,ink,a)
    if(i%4===0)box(x*82,16,z*82,.13,5,.13,'#ffedd5',a)
    if(i%4===0)box(x*82+z*1.55,18,z*82-x*1.55,3.2,1.65,.1,i%8?red:gold,a)
    if(i%9===3||i===90){
      box(x*78,13,z*78,.75,26,.7,ink,a);box(x*78,26,z*78,11,5,.7,ink,a)
      for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++)
        box(x*77.5-z*j*1.17,26+1.5*k,z*77.5+x*j*1.17,1.05,1.32,.3,'#fffdea',a)
    }
    if(i===12||i===84)box(x*67,10,z*67,.33,20,.33,gold,a)
  }
  box(0,16,-76,25,11,1,ink)
  const marquee=canvasMap(1024,384,(c,w,h)=>{
    c.fillStyle=ink;c.fillRect(0,0,w,h)
    c.textAlign='center';c.fillStyle=gold;c.font='italic 900 110px Arial';c.fillText('MILLSTADT',512,142)
    c.fillStyle='#fff5df';c.font='italic 900 142px Arial';c.fillText('SLUGFEST',512,301)
    c.strokeStyle=red;c.lineWidth=17;c.strokeRect(6,6,w-12,h-12)
  })
  add(new T.PlaneGeometry(24,10),mat(marquee),0,16,-75.3)
  for(const [color,list] of parts){add(mergeGeometries(list),basic(color),0,0,0);list.forEach(p=>p.dispose())}
  for(const [x,z] of bags.slice(1,4))add(new T.BoxGeometry(.92,.16,.92),basic('#fff6dd'),x,.09,z).rotation.y=Math.PI/4
  scene.add(new T.HemisphereLight(0xfff9ec,0xffc197,1.8))
  const light=new T.DirectionalLight(0xfff0db,2.15)
  light.position.set(-6,10,5);scene.add(light)
}
