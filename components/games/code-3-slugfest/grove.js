import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {local} from './field.js'

// Village Park shade trees, measured relative to home plate. The last two
// columns give crown diameter and height in metres. The mature canopy by
// the rocket is above the slide, with the approach underneath it kept open.
const trees=[
  [141.2,43.9,8.3,19.2],
  [183.4,-10.9,10.5,22.7],
  [59.8,156.3,9.5,20.4],
  [-21.5,32.8,7.9,14.5],
  [32.5,-18.4,10.1,19.9],
  [143,124.4,8,15.3],
  [101.8,157.2,13.8,15.2],
  [26.9,141.6,6.4,13.6],
  [22.4,-16.6,9.5,21.9],
  [189.7,112.5,7.9,10.3],
  [81.7,155.4,9.2,13.4],
  [-23.4,76.7,5.8,11.8],
  [63.6,-33.9,8.7,19.9],
  [184.2,76.8,7.7,12.2],
  [121.2,-8.3,8.6,16.9],
  [23.2,127,5.2,10.2],
  [52.6,-52.2,5.1,13],
  [139.4,91.4,7.5,11.2],
  [157.7,9.1,8.3,13.9],
  [49,-44.9,4.6,12.4],
  [143.1,60.3,7.4,11.3],
  [137.6,60.3,7.4,12.4],
  [154.9,124.4,7.1,11.1],
  [127.5,136.2,14.2,17.4],
  [175,141.8,6.8,11.6],
  [191.6,16.5,7.2,13.2],
  [-46.2,1.7,6.8,16.7],
  [137.6,54.9,6.7,12.5],
  [-26,-36.7,6.5,16.2],
  [170.4,136.3,6.6,11.3],
  [125.7,43.9,6.4,15.6],
  [163.2,11,6.7,14],
  [-42.5,-6.6,5.7,15.8],
  [112.9,86.8,6.1,11.1],
  [156.8,16.5,6.4,12.4],
  [-40.7,4.4,5.7,14.5],
  [133,25.6,5.9,15.5],
  [-48.9,-10.2,4.3,9.1],
  [162.2,118.9,5.7,9.6],
  [-49.8,-23,4.1,10.3],
  [141.2,66.7,5.4,12.3],
  [120.3,-12.6,6.1,13.7],
  [159.6,-20.1,5.3,8.4],
  [114.7,27.4,3.4,12.6],
  [128.4,111.5,3.3,8.3],
  [144,5.5,3.9,8.4],
  [-23.4,-9.3,9.7,14.6],
  [124,108.5,4.1,7.9],
  [114.4,124.4,3.1,5.9],
  [81.4,132.3,3.6,5.2],
  [-22.9,97.7,4.2,5.5],
  [29.8,150.9,5.5,8.5],
  [164.1,154,8.9,14.8]
]

// Cut a set of irregular, feathered crowns from the bundled local panorama.
// Three crossed planes per tree read from both the infield and the tour.
// Trunks, branches and shadow skirts are shared with the park geometry.
export function grove({beam,add,rnd,piece},makeMap){
  const leaves=[],shadows=[]
  for(const [u,v,width,height] of trees){
    const [x,z]=local(u,v)
    const angle=rnd()*Math.PI,w=width*(1.08+.23*rnd())
    const size=w*.7,h=Math.min(height*.78,w*1.19)
    const thickness=Math.min(.46,width*.042)
    const trunk=new T.CylinderGeometry(thickness*.51,thickness*.81,height*.63,8)
    piece(trunk.translate(x,height*.315,z),0x56432f)
    for(let i=0;i<3;i++){
      const a=angle+i*Math.PI/3,dx=Math.sin(a),dz=Math.cos(a)
      beam([x,(.38+.105*rnd())*height,z],[x+dx*.25*w,height*.60,z+dz*.25*w],thickness*.46,thickness*.46,0x514032)
      const geo=new T.PlaneGeometry(w,h).rotateY(a).translate(x,height-h/2,z)
      const uv=geo.attributes.uv,frame=Math.floor(rnd()*4),colors=[]
      const light=.78+.24*rnd()
      for(let k=0;k<4;k++){
        uv.setX(k,(frame+uv.getX(k))*.25)
        const value=k<2?light:light*.48
        colors.push(value,value,value*.91)
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      leaves.push(geo)
    }
    shadows.push(new T.PlaneGeometry(size*2.6,size*2.1).rotateX(-Math.PI/2).translate(x-w*.29,.026,z-height*.08))
  }
  const crowns=add(mergeGeometries(leaves),new T.MeshBasicMaterial({alphaTest:.43,vertexColors:true,side:T.DoubleSide}))
  crowns.visible=false
  const shade=makeMap(128,128,c=>{
    const gradient=c.createRadialGradient(64,64,0,64,64,64)
    gradient.addColorStop(0,'#111709b5');gradient.addColorStop(.59,'#12200b6b');gradient.addColorStop(1,'#14221500')
    c.fillStyle=gradient;c.fillRect(0,0,128,128)
  })
  add(mergeGeometries(shadows),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
  for(const g of [...leaves,...shadows])g.dispose()
  return image=>{
    crowns.material.map=makeMap(1024,256,(c,w,h)=>{
      for(let i=0;i<4;i++){
        c.drawImage(image,(.09+.22*i)*image.width,.718*image.height,.116*image.width,.27*image.height,i*256,0,256,256)
      }
      const src=c.getImageData(0,0,w,h),pixels=src.data
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const k=(y*w+x)*4,u=(x%256-128)/120,v=(y-128)/117
        const a=Math.atan2(v,u),r=Math.hypot(u,v)
        const edge=.94+.052*Math.sin(a*9+x*.006)+.04*Math.cos(a*14+x*.041)+.04*Math.cos(a*23)
        const opacity=5.4*(edge-r)+rnd()-.22
        pixels[k+3]=255*Math.max(0,Math.min(1,opacity))
      }
      c.putImageData(src,0,0)
    })
    crowns.material.needsUpdate=true;crowns.visible=true
  }
}
