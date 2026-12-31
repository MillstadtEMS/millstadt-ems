import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Millstadt Village Park. District 39's mcs-ballfields, recreation, campuses,
// school-paving and rocket-playground surveys use metres east and south.
// Keep their shared reference frame and convert just once at the park edge.
// Footprints follow the 2025 Illinois Block 4 West ortho. Heights, colours
// and play equipment details are approximations from the park photo notes.
const uv=([x,z])=>[-153.48-x,-237.67-z]
const sides=[-1,1],pi=Math.PI
const cream=0xe8dec3,white=0xeef0e8,blue=0x26559c,red=0xb03239
const brick=0xa55f48,trim=0x473c36,glass=0x395058,walk=0xb9b2a4

// One small repeating running-bond tile for the public school exteriors.
// Mortar, fired brick variation and fine grain are deterministic. Mipmaps
// blend it back to the base colour as the camera returns to the diamond.
function brickTile(){
  const size=384,pixels=new Uint8Array(size*size*4)
  let seed=160
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const levels=Array.from({length:16*48},()=>.83+.17*random())
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const row=Math.floor(y/8),left=(x+(row%2)*12)%size
    const mortar=!(y%8)||!(left%24)
    const light=levels[row*16+Math.floor(left/24)]*(.89+.11*random())
    const k=(y*size+x)*4
    pixels[k]=mortar?212:255*light
    pixels[k+1]=mortar?249:247*light
    pixels[k+2]=mortar?244:243*light
    pixels[k+3]=255
  }
  const map=new T.DataTexture(pixels,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

export function neighborhood({P,piece,beam,post,chain,iron,gray,add}){
  const point=(x,y,z)=>P(uv([x,z]),y)
  const masonry=[],glazing=[]
  function facade(geom,w,h,d,color,window){
    const {position,normal,uv}=geom.attributes
    const colors=new Float32Array(position.count*3)
    const base=new T.Color(color)
    for(let i=0;i<position.count;i++){
      const y=position.getY(i)/h+.5
      const tone=base.clone()
      if(window){
        // Sky above a darker band of tree reflections and shaded recesses.
        const band=Math.round(y*5)
        tone.lerp(new T.Color([0x283231,0x36463c,0x4f5d50,0x87a6ba,0x658398,0x253642][band]),.74)
      }else{
        const span=normal.getX(i)?d:w
        uv.setXY(i,uv.getX(i)*span/3.84,uv.getY(i)*h/3.84)
        tone.multiplyScalar(y<.01?.59:y>.99?.47:y>.91?.94:1.07)
      }
      tone.toArray(colors,3*i)
    }
    geom.setAttribute('color',new T.BufferAttribute(colors,3))
    if(window)glazing.push(geom)
    else masonry.push(geom)
  }
  // A local facade frame, with the positive depth pointing out the door.
  function frame(x,z,yaw=0){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const at=(u,h,v)=>point(x+c*u+s*v,h,z+c*v-s*u)
    const box=(u,h,v,w,b,d,color,detail)=>{
      const geom=new T.BoxGeometry(w,b,d,1,detail==='glass'?5:detail?14:1)
      if(detail)facade(geom,w,b,d,color,detail==='glass')
      geom.rotateY(yaw-pi/4).translate(...at(u,h,v))
      if(!detail)piece(geom,color)
    }
    return {at,box}
  }
  const {box}=frame(0,0)
  // Thin metal, vinyl and plywood sheets have a visible underside.
  function sheet(vertices,color){
    const positions=[]
    for(let j=1;j<vertices.length-1;j++){
      const [a,b,c]=[vertices[0],vertices[j],vertices[j+1]]
      positions.push(...a,...b,...c,...a,...c,...b)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(positions.length/3*2),2))
    geo.computeVertexNormals()
    piece(geo,color)
  }
  function paving(points,color,h=.04){
    const contour=points.map(q=>{const [x,,z]=P(uv(q));return new T.Vector2(x,-z)})
    piece(new T.ShapeGeometry(new T.Shape(contour)).rotateX(-pi/2).translate(0,h,0),color)
  }
  function path(points,width,color=walk,h=.04){
    const normals=points.slice(1).map(([x,z],i)=>{
      const a=x-points[i][0],b=z-points[i][1],length=Math.hypot(a,b)
      return [-b/length,a/length]
    })
    // Shared miters keep the shoulder intact around Parkview's bend.
    const edge=s=>points.map(([x,z],i)=>{
      const [a,b]=normals[Math.max(0,i-1)],[c,d]=normals[Math.min(i,normals.length-1)]
      const t=s*width*.5/(1+a*c+b*d)
      return [x+(a+c)*t,z+(b+d)*t]
    })
    paving([...edge(1),...edge(-1).reverse()],color,h)
  }
  const slab=(x,z,w,d,color,y=.04)=>paving([[x-w/2,z-d/2],[x+w/2,z-d/2],
    [x+w/2,z+d/2],[x-w/2,z+d/2]],color,y)
  const bar=(a,b,d,c)=>beam(a,b,d,d,c)
  const column=(x,z,h,d,c)=>post(uv([x,z]),h,d,c)
  const cylinder=(x,z,h,r,t,c)=>piece(new T.CylinderGeometry(r,r,t,16).translate(...point(x,h,z)),c)
  const ctx={point,frame,box,piece,sheet,paving,path,slab,bar,column,cylinder,chain,iron,gray}
  streets(ctx)
  schools(ctx)
  shelters(ctx)
  parkview(ctx)
  playground(ctx)
  rocket(ctx)
  for(const parts of [masonry,glazing]){
    const map=parts===masonry?brickTile():null
    const material=new T.MeshLambertMaterial({map,vertexColors:true})
    const facades=add(mergeGeometries(parts),material)
    facades.castShadow=facades.receiveShadow=true
    for(const part of parts)part.dispose()
  }
}

function streets({path,paving,slab}){
  const parkview=[[-338.48,-327.51],[-325.13,-335.51],[-276.17,-361.92],[-251.9,-374.91],
    [-230,-380.79],[-206,-384.68],[-179.64,-390.12],[-175.36,-391],[-126.75,-391.45],[-102.14,-391]]
  path(parkview,8.23,0x696867)
  path([[-332,-395],[-311,-398.65],[-306,-399],[-219,-399],[-212.7,-397.2],[-201,-397.2],[-182,-398.18]],1.73,0x595554)
  path([[-296.95,-346.06],[-295.5,-331.5],[-281.4,-323.72],[-277.58,-316.16],[-277.14,-282],
    [-278.73,-258],[-278.98,-237.58],[-282.06,-225.01],[-284.58,-223.86]],1.82)
  path([[-319,-224],[-237,-223],[-207,-220.9],[-197.9,-216.94],[-175.96,-196.57],[-166.08,-190.35],[-159,-188.9]],2.04)
  // Rear school court and two playground beds.
  slab(-292.98,-209.79,36.96,12.31,0x71716d)
  slab(-326.06,-208.04,29.17,15.79,0xa58763)
  slab(-329.02,-190.23,13.7,19.83,0xa58763)
  paving([[-111.8,-482.3],[-165.9,-452.5],[-149.7,-422],[-148.63,-422.87],[-135,-399.5],
    [-141.5,-394.3],[-119,-394.3],[-126.5,-399.4],[-142.44,-426.94],[-114.6,-443],[-111,-442.2],
    [-110.4,-438.6],[-110.8,-398.8],[-115.8,-393],[-99.3,-393],[-102.7,-397.5],[-103.3,-484]],0x7e7e79)
  path([[-206.2,-397.2],[-210.8,-406.67],[-219.4,-422.18],[-169.5,-451.3]],1.71)
}

// Distinct roof envelopes, clerestory glazing, parapets and rooftop solar racks.
function schools({frame,bar,sheet,point,box,piece,column,path}){
  function windows(b,length,y,z,n,width,height,frameColor){
    for(let i=0;i<n;i++){
      const x=length*((i+.5)/n-.5),s=Math.sign(z)
      b(x,y,z,width+.24,height+.22,.19,frameColor)
      b(x,y,z+s*.112,width,height,.067,i%3===1?0x536269:glass,'glass')
      b(x,y,z+s*.16,.085,height,.04,frameColor)
      b(x,y+.16,z+s*.16,width,.07,.04,frameColor)
      b(x,y-height*.5-.09,z+s*.148,width+.41,.12,.26,cream)
      b(x,y+height*.5+.097,z+s*.133,width+.34,.105,.28,frameColor)
      b(x,y-height*.5-.194,z+s*.035,width+.29,.091,.114,0x633729)
    }
  }
  function building(f,w,d,h,wall=brick,roof=0x5c5d58){
    f(0,h/2,0,w,h,d,wall,'brick')
    f(0,h-.24,0,w+.27,.32,d+.27,trim)
    f(0,h,0,w+.42,.19,d+.42,roof)
    f(0,.26,0,w+.15,.54,d+.15,0x897769)
  }
  function solar(b,x,z,w,d){
    const cols=Math.round(w/2.12),rows=Math.round(d/3.15)
    b(x,.32,z,w,.15,d,0x303d4c)
    for(let i=0;i<=cols;i++)b(x-w/2+w*i/cols,.415,z,.071,.05,d,0x818985)
    for(let j=0;j<=rows;j++)b(x,.415,z-d/2+d*j/rows,w,.05,.071,0x818985)
  }
  const central=[
    // center east, south, width, depth, roof height, yaw, north window count
    [-258.47,-203.85,31.1,16.2,8.55,-.0286,6],
    [-252.21,-160.32,128.48,22.83,4.56,-.0286,0],
    [-294.4,-183.47,40.9,27.74,4.45,0,8],
    [-259.1,-182.67,30,27.4,4.64,0,6],
    [-247.1,-128.72,21.9,40.3,4.47,0,0],
    [-222.73,-133.94,9.76,28.01,4.88,0,0]
  ]
  for(const [x,z,w,d,h,yaw,n] of central){
    const {box:b}=frame(x,z,yaw),high=h>8
    building(b,w,d,h,high?0x97533d:brick,w<10?0xc5c6bf:0x61625e)
    if(n)windows(b,w-2,high?5.85:2.02,-d/2,n,high?3.43:3.08,high?1.45:1.92,high?cream:trim)
    if(high||w>120){
      b(0,h-.33,-d/2,w+.15,.23,.33,cream)
      for(const s of sides)b(s*(w/2-.29),h*.5,-d/2,.56,h,.24,brick)
    }
    if(w>120){
      const {box:east}=frame(x+47,z+1.34,yaw)
      windows(east,31,2.15,-d/2,6,3.39,1.95,trim)
      for(let j=0;j<4;j++)box(-218+j*7.3,h+.55,-165,1.9,.94,1.35,0x929590)
    }
    if(w<10)continue
    const roof=(u,y,v,...rest)=>b(u,h+y,v,...rest)
    if(w>120){
      solar(roof,26,0,61,17.8)
      solar(roof,-55,0,14.5,14.8)
    }else if(high)solar(roof,-7.1,0,11.2,12.4)
    else solar(roof,0,0,w-3,d*.7)
  }
  // Arched roof of the east hall and the stepped Mill Street parapet.
  const {at:g,box:gym}=frame(-204.65,-127.53)
  gym(0,2.575,0,26.4,5.15,39.98,brick,'brick')
  const arch=(i,v)=>g(13.35*Math.sin(i*pi/18),5.33+3.77*Math.cos(i*pi/18),v)
  for(let i=-9;i<9;i++){
    sheet([arch(i,-20),arch(i+1,-20),arch(i+1,20),arch(i,20)],0x626664)
    sheet([arch(i,-20),arch(i+1,-20),g(0,5.12,-20)],brick)
  }
  for(const s of sides){
    for(let i=0;i<6;i++)gym(13.21*s,2.61,-14.2+i*5.81,.36,5.3,.55,0x955744)
    sheet([g(0,5.1,20.1),g(13.43*s,5.1,20.1),g(13.43*s,8.03,20.1),g(0,9.36,20.1)],brick)
    bar(g(0,9.36,20.1),g(13.43*s,8.03,20.1),.16,trim)
  }
  // Millstadt Primary Center faces southeast across Parkview Drive.
  const yaw=Math.atan2(55.17,89.8)
  const yard=(u,v)=>[-176.95+Math.cos(yaw)*u+Math.sin(yaw)*v,-460.785-Math.sin(yaw)*u+Math.cos(yaw)*v]
  const primary=(u,v)=>frame(...yard(u,v),yaw).box
  for(const [lo,hi,back,front,h] of [[-52.25,-20.6,-36.2,3.1,4.72],[-20.6,-6,-31.65,-1,5.27],
    [-6,14,-45.45,0,4.63],[14,23.8,-40.24,-1.1,4.43],[23.8,51.85,-25.02,-1.31,4.53]]){
    const b=primary((lo+hi)/2,(back+front)/2),w=hi-lo,d=front-back
    building(b,w,d,h,0xa15d43,0x79695b)
    if(lo===-6){
      const lobby=primary(4,0)
      lobby(-5,.49,.11,10,1.06,.19,0xd2b792)
      for(const x of [-7.55,-3.325])windows(primary(4+x,-1),2,1.92,1,1,1.87,1.84,trim)
      lobby(4.77,2.5,.147,10.55,4.36,.21,glass,'glass')
      for(let j=0;j<=11;j++)lobby(-.52+j*.96,2.5,.28,.107,4.36,.092,trim)
      for(const h of [.75,2.39,3.55])lobby(4.77,h,.28,10.55,.093,.092,trim)
      lobby(2.09,2.82,.91,4,.17,1.63,trim)
      lobby(3.84,1.38,1.5,.15,2.89,.16,0x77332e)
      lobby(6.59,4.94,-7.31,15.14,.26,16.44,0x8d4337)
      continue
    }
    b(0,.55,d/2,w,1.12,.19,0xd2b792)
    b(0,h-.88,d/2,w*.46,1.55,.36,0xd2b792)
    for(const s of sides)b(w*.22*s,h/2,d/2,.65,h,.64,0xd2b792)
    windows(b,w,2,d/2,w>25?6:3,1.91,1.72,trim)
  }
  const tower=primary(4,-30.55)
  tower(0,6.99,0,19.94,4.99,29.76,0xd8c89c)
  tower(0,9.53,0,20.16,.26,30.01,0xb9ae90)
  for(let i=-8;i<=8;i++)tower(i*1.114,6.99,14.91,.08,4.76,.065,0xa39878)
  path([yard(6.3,0),yard(6.3,13.7),yard(-11.8,13.7)],3.23)
  const [fx,fz]=yard(-1.12,14.35)
  column(fx,fz,9.8,.126,0xb8bab6)
  const flag=(i,j)=>point(fx-i*.78,9.53-j*.097-i*.086,fz+[0,.23,-.07,.16][i])
  for(let i=0;i<3;i++)for(let j=0;j<13;j++){
    sheet([flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)],i===0&&j<7?0x2b3f68:j%2?white:red)
  }
  // Three yellow buses parked in the diagonal turnout.
  for(const [x,z] of [[-132.74,-406.56],[-139.49,-418.62],[-146.31,-430.81]]){
    const turn=Math.atan2(22.962,41.038)
    const {at,box:b}=frame(x,z,turn)
    b(0,1.85,-.71,2.5,2.46,9.97,0xeaa22c)
    b(0,1.2,4.99,2.32,1.15,1.4,0xeaa22c)
    b(0,2.23,4.29,2.32,.89,.09,glass)
    b(0,1.3,5.71,.99,.53,.09,0x292d31)
    b(0,.73,5.71,2.31,.19,.21,trim)
    b(0,3.16,-.71,2.41,.18,10,cream)
    for(const s of sides){
      b(.89*s,1.14,5.71,.28,.21,.084,white)
      for(let j=0;j<10;j++)b(1.255*s,2.23,-5.11+j*.976,.054,.78,.847,glass)
      for(const h of [.94,1.35,1.64])b(1.255*s,h,-.71,.06,.094,9.97,trim)
      for(const v of [-3.64,3.76])for(const r of [.54,.24]){
        const wheel=new T.CylinderGeometry(r,r,r>.3?.43:.47,12).rotateZ(pi/2).rotateY(turn-pi/4)
        piece(wheel.translate(...at(1.1*s,.57,v)),r>.3?0x292d31:0x858985)
      }
    }
  }
  // Backboards on the upper court behind the classroom wing.
  for(const x of [-294.25,-282.79]){
    bar(point(x,0,-214.48),point(x,3.45,-214.48),.15,trim)
    box(x,3.39,-214.19,1.73,1.04,.12,white)
    box(x,3.04,-213.87,.49,.075,.5,red)
  }
}

function shelters({frame,box,sheet,slab,bar,column,cylinder,chain,gray,iron}){
  function roof({at,box:b},w,d,y,r,c,hip=false){
    const l=w/2+.2,z=d/2+.2,top=hip?Math.max(.1,l-z):l
    for(const s of sides){
      sheet([at(-l,y,s*z),at(l,y,s*z),at(top,y+r,0),at(-top,y+r,0)],c)
      sheet([at(s*l,y,-z),at(s*l,y,z),at(s*top,y+r,0)],hip?c:0x746f61)
      b(0,y-.092,s*z,w+.4,.184,.13,0xb8b4a8)
      for(const t of sides)bar(at(s*l,y,t*z),at(s*top,y+r,0),.127,0x92897d)
    }
    b(0,y+r,0,top*2,.14,.14,0x887c68)
  }
  function table({at,box:b},u,v,color){
    b(u,.77,v,2.08,.118,.72,color)
    for(const s of sides){
      b(u,.45,v+s*.585,2.08,.095,.274,color)
      b(u+s*.68,.39,v,.092,.082,1.36,iron)
      for(const t of sides)bar(at(u+s*.68,0,v+t*.61),at(u+s*.68,.77,v-t*.28),.072,iron)
    }
  }
  // Gooding picnic shelter and the three open pavilions along the trail.
  for(const [x,z,w,d,bays,hip] of [[-205.62,-207.85,12.81,9.14,4,false],
    [-223.4,-393.9,5.7,4.6,2,false],[-287.8,-341.7,8.9,7.4,1,true],[-320.3,-325.8,7.6,6.8,1,false]]){
    const local=frame(x,z),{at,box:b}=local,gooding=bays===4
    slab(x,z,w+.34,d+.27,0xa8a094,.054)
    roof(local,w,d,2.64,1.2,gooding?0x686564:0x736e61,hip)
    for(const s of sides){
      const v=s*(d/2-(gooding?.72:.47))
      b(0,2.51,v,w,.17,.15,0x776049)
      for(let j=0;j<=bays;j++){
        const u=(j/bays-.5)*(w-(gooding?1.31:.94))
        b(u,1.31,v,.164,2.62,.164,gooding?0x707984:gray)
        bar(at(u,2.01,v),at(u,2.63,v-.78*s),.095,gray)
      }
      if(gooding)for(const t of [-1,0,1])table(local,3.86*t,s*1.91,t===1?0xabadac:0x86503a)
      else table(local,s*w*.205,s*.64,bays===2?gray:0x8e7961)
    }
  }
  for(const [x,z,c] of [[-200.38,-204.32,0x9ac850],[-210.81,-204.32,0x34699d],[-187.27,-201.24,0x2c5947],
    [-193.68,-198.17,0x376797],[-269,-394,blue],[-305,-384,0x385541]]){
    cylinder(x,z,.42,.3,.84,c)
    cylinder(x,z,.86,.31,.09,iron)
  }
  // Low chain screen and eight pairs of horseshoe pits.
  chain([[-233,-201.72],[-209,-201.72]].map(uv),1.17)
  for(const x of [-232.15,-229.06,-225.12,-222.01,-218.92,-215.84,-212.78,-209.67]){
    for(const s of sides){
      slab(x+s*.665,-194.18,.23,13.67,walk)
      const z=-194.195+6.095*s
      slab(x,z,1.06,1.42,0x976b4d)
      box(x,.22,z+s*.75,1.56,.46,.124,0x69503f)
      column(x,z,.44,.06,gray)
    }
  }
  // Hip-roofed brick restroom, then the metal sheds behind the stand and first.
  for(const [x,z,w,d,h,r,color,top] of [[-193.29,-194.13,8.23,7.32,2.86,1.61,0x9a6d5b,0x62594f],
    [-151.32,-214.53,4.52,3.96,2.52,.74,0xc3b9a2,0x5a5e58],[-129.25,-236.61,4.57,4.57,2.68,.8,0xa9a299,0x929492]]){
    const f=frame(x,z),{box:b}=f
    roof(f,w,d,h,r,top,w>6)
    b(0,h/2,0,w,h,d,color)
    if(w>6){
      for(const s of sides)b(s*1.77,1.12,-d/2,1.2,2.24,.11,0x544942)
    }else{
      for(let j=-7;j<=7;j++)b(j*.29,h/2,-d/2,.035,h,.043,0x948f81)
      b(0,1.1,d/2,2.17,2.21,.09,0x525c57)
      b(0,1.1,d/2+.064,.075,2.21,.09,iron)
    }
  }
}

function parkview({paving,path,slab,box,chain,point,bar,column,gray,iron,piece}){
  // Diamond 5 is a small dirt diamond facing back toward Tuffy.
  paving([[-220,-375.5],[-211.7,-377],[-200,-379.15],[-193.6,-379.15],[-190.4,-375.7],[-189.9,-368.4],
    [-190,-357.8],[-191.3,-352.3],[-194.3,-348.8],[-199.9,-346.7],[-206.4,-346.3],[-212.5,-347.7],
    [-218.1,-351.1],[-222.1,-355.7],[-224.3,-361],[-224,-367.3],[-222.25,-372.55]],0xc99772)
  const s=Math.sin(.144),c=Math.cos(.144)
  const pt=(u,v)=>[-195.63-u*c+v*s,-374.48+u*s+v*c]
  const [mx,mz]=pt(7.85,7.85)
  piece(new T.RingGeometry(2.39,2.5,28).rotateX(-pi/2).translate(...point(mx,.078,mz)),white)
  for(const [x,z] of [pt(0,0),pt(0,18.1),pt(18.1,18.1),pt(18.1,0)])box(x,.11,z,.447,.128,.447,white)
  path([pt(1.8,0),pt(28,0)],.147,white,.07)
  path([pt(0,1.8),pt(0,27)],.147,white,.07)
  chain([[-198.6,-379.22],[-193.55,-379.22],[-190.12,-375.74],[-189.69,-370.85]].map(uv),3.96)
  chain([[-189.65,-369.45],[-189.65,-355.43]].map(uv),1.74)
  chain([[-219.8,-375.3],[-200.12,-379.09]].map(uv),1.74)
  // Parkview's two short banks of aluminum seats, the hoop and sand court.
  for(const [x,z] of [[-184.7,-367.1],[-130.66,-370.49]]){
    for(let i=0;i<3;i++){
      const y=.42+.23*i,a=x+i*.53
      box(a,y,z,.34,.09,3.72,0xb9bbaf)
      for(const side of sides)column(a,z+1.62*side,y,.09,gray)
    }
  }
  slab(-163,-363.6,15.2,12.2,0xbbafa0)
  column(-162.4,-358,3.48,.18,iron)
  box(-162.4,3.32,-358.26,1.73,1.08,.094,cream)
  piece(new T.TorusGeometry(.23,.029,4,12).rotateX(pi/2).translate(...point(-162.4,3.04,-358.6)),red)
  slab(-137.7,-369.4,13.6,25,0xd9c097)
  for(const side of sides)column(-137.75+5.25*side,-369,2.64,.11,iron)
  const net=(t,h)=>point(-137.75+4.5*t,h+.148*t*t,-369)
  for(let i=-4;i<4;i++){
    for(const h of [1.38,2.31])bar(net(i/4,h),net(i/4+.25,h),.072,white)
    for(let j=0;j<6;j++)bar(net(i/4+j/24,1.38),net(i/4+j/24,2.31),.036,iron)
  }
  for(const z of [-373.66,-364.38]){
    column(-129.59,z,8.7,.13,gray)
    box(-129.59,8.59,z,.13,.14,1.95,iron)
    for(const i of [-1.5,-.5,.5,1.5])box(-129.76,8.7,z+i*.52,.39,.42,.42,0x505451)
  }
}

function playground({frame,box,slab,point,bar,column,cylinder,iron,gray,piece,sheet}){
  // Green adaptive seat at the west end, bucket at the other end.
  slab(-239.85,-391.8,7.9,4.8,0x766354)
  const {at,box:b}=frame(-239.85,-391.8)
  b(0,2.54,0,7.14,.13,.13,red)
  for(const u of [-3.44,0,3.44])for(const s of sides)bar(at(u,0,1.2*s),at(u,2.54,0),.101,white)
  for(const u of [-2.58,-1.62,-.54,.54,1.62,2.7]){
    const tint=u< -2?0x24634a:iron
    for(const s of sides)bar(at(u+s*.23,.48,0),at(u+s*.33,2.54,0),.036,gray)
    b(u,.48,0,.51,.09,.24,tint)
    if(u< -2||u>2)b(u,.7,-.13,.51,u< -2?.9:.36,.13,tint)
  }
  // The red, white and blue play set has three individual peaked shades.
  slab(-282,-387.8,17.2,10.6,0x755d4b)
  box(-283.21,1.42,-388.2,4.64,.15,1.73,0x184075)
  for(const x of [-285.44,-284.01,-282.37,-280.97]){
    for(const s of sides)column(x,-388.2+s*.81,2.67,.13,blue)
  }
  for(const [x,z,h,c] of [[-285.28,-387.52,4.6,white],[-283.54,-388.87,4.29,0x184075],[-281.35,-387.57,4.48,red]]){
    column(x,z,h,.15,blue)
    const lip=i=>{
      const a=i*pi/6-pi/4,r=i%3?.69:.95
      return point(x+r*Math.cos(a),h-(i%3?.14:.45),z+r*Math.sin(a))
    }
    for(let i=0;i<12;i++){
      sheet([point(x,h,z),lip(i),lip(i+1)],c)
      bar(lip(i),lip(i+1),.096,c)
    }
  }
  for(const [x,z,y] of [[-289,-381,1.14],[-310,-380,1.37],[-310,-388,1.6]]){
    cylinder(x,z,.38,1.21,.19,blue)
    column(x,z,y,.13,red)
    piece(new T.TorusGeometry(.57,.053,5,15).rotateX(pi/2).translate(...point(x,y,z)),red)
  }
  const slide=(x,z,h,dx,dz,c)=>{
    const len=Math.hypot(dx,dz),p=(t,y,s)=>point(x+t*dx+.52*s*dz/len,y,z+t*dz-.52*s*dx/len)
    const stations=[[0,h],[.1,h-.06],[.77,.39],[.89,.3],[1,.3]]
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i]
      sheet([p(...a,-1),p(...a,1),p(...b,1),p(...b,-1)],c)
      for(const s of sides)bar(p(...a,s),p(...b,s),.18,c)
    }
    bar(p(.9,0,0),p(.9,.3,0),.13,iron)
  }
  slide(-283.19,-387.39,1.5,0,2.8,red)
  slide(-284.07,-389.01,1.5,-.71,-3.46,white)
  slide(-280.98,-388.2,1.5,3.46,0,blue)
  // Separate cream slides and climbing platform under the willow.
  slab(-298.5,-371,9.4,9,0x755d4b)
  for(const x of [-299.53,-298.5,-297.31])for(const s of sides)column(x,-371+.62*s,2.62,.11,0x224c40)
  box(-298.5,1.57,-371,2.34,.18,1.34,iron)
  slide(-299.1,-370.33,1.66,0,2.88,0xe9d6a2)
  slide(-297.26,-371,1.66,2.32,0,0xe9d6a2)
  for(const [x,z,c] of [[-267,-394,white],[-307,-396,blue],[-301,-385,white]]){
    box(x,.46,z,2.09,.11,.47,c)
    box(x,.81,z-.2,2.09,.37,.093,c)
    for(const s of sides)column(x+.78*s,z-.18,.84,.11,iron)
  }
}

// 8.6 m vintage climbing rocket at the actual Parkview location. The slotted
// cage, open spiral ladder, access cutouts, taper and fins all read in silhouette.
function rocket({point,piece,cylinder,bar,sheet,path}){
  const x=-258.4,z=-388.9,dx=-6.32,dz=1.9,heading=Math.atan2(dz,dx),len=Math.hypot(dx,dz)
  const radial=(a,r,h)=>point(x+r*Math.cos(a),h,z+r*Math.sin(a))
  const slide=(t,h,s)=>point(x+t*dx+.36*s*dz/len,h,z+t*dz-.36*s*dx/len)
  cylinder(x,z,.023,2.85,.037,0x735841)
  cylinder(-264,-387,.023,1.48,.037,0x735841)
  path([[-260.45,-388.28],[-263.62,-387.33]],1.72,0x735841,.05)
  for(const h of [1.12,3.26,5.42]){
    cylinder(x,z,h-.053,.98,.102,0x686762)
    piece(new T.TorusGeometry(1,.064,5,24).rotateX(pi/2).translate(...point(x,h,z)),white)
  }
  for(let i=0;i<56;i++){
    const a=heading+(i+.5)*pi/28,p=h=>radial(a,1,h)
    if(Math.cos(a-heading)>Math.cos(.38)){
      bar(p(2.38),p(3.26),.049,white)
      bar(p(4.28),p(5.42),.049,white)
    }else bar(p(1.07),p(5.42),.049,white)
    bar(p(5.42),radial(a,.425,7.93),.049,white)
  }
  for(const h of [2.38,4.28])bar(radial(heading-.38,1,h),radial(heading+.38,1,h),.067,white)
  const cap=[[.425,7.93],[.395,8.17],[.319,8.38],[.186,8.53],[0,8.6]].map(p=>new T.Vector2(...p))
  piece(new T.LatheGeometry(cap,16).translate(...point(x,0,z)),red)
  cylinder(x,z,7.93,.432,.1,red)
  for(let i=0;i<4;i++){
    const a=(i+.5)*pi/2+(heading-pi)*2/3
    const fin=[radial(a,.98,.17),radial(a,2.21,.04),radial(a,.98,2.86)]
    sheet(fin,red)
    for(let j=0;j<3;j++)bar(fin[j],fin[(j+1)%3],.083,red)
  }
  cylinder(x,z,3.98,.088,7.96,blue)
  for(let i=1;i<=16;i++){
    const a=heading+(i-1)*pi/4,h=1.12+i*.27
    bar(radial(a,.045,h),radial(a,.492,h),.078,blue)
    bar(radial(a-pi/4,.49,h-.27),radial(a,.49,h),.064,blue)
  }
  for(let i=1;i<=4;i++){
    const r=.282-.026*i
    bar(slide(r,.224*i,-.75),slide(r,.224*i,.75),.1,blue)
  }
  for(const s of sides){
    bar(slide(.285,0,.75*s),slide(.17,1.12,.75*s),.095,blue)
    bar(slide(.309,.136,.75*s),slide(.19,1.55,.75*s),.062,red)
    bar(slide(.19,1.55,.75*s),slide(.158,1.12,.75*s),.062,red)
    bar(slide(.147,3.27,s),slide(.147,3.68,s),.059,red)
    bar(slide(.147,3.68,s),slide(.198,3.68,s),.059,red)
    bar(slide(.198,3.68,s),slide(.297,3.23,s),.059,red)
    bar(slide(.297,3.23,s),slide(.297,0,s),.079,red)
    for(const [t,h] of [[.802,.54],[.844,.402],[.888,.329]])bar(slide(.848,0,s),slide(t,h,s),.054,0x878a86)
  }
  const bed=[[.134,3.26],[.166,3.25],[.188,3.19],[.802,.54],[.844,.402],[.888,.329],[.967,.316],[1,.25]]
  for(let i=1;i<bed.length;i++){
    const a=bed[i-1],b=bed[i]
    sheet([slide(...a,-1),slide(...a,1),slide(...b,1),slide(...b,-1)],0xc4c5bf)
    for(const s of sides)bar(slide(...a,s),slide(...b,s),.117,0xe0e2dc)
  }
}
