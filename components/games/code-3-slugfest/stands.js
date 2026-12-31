import * as T from 'three'
import {local} from './field.js'

// District 39's Village Park survey, in metres from home. The ends are square
// to the foul lines. The middle bay fans out behind the plate toward Gooding.
const inner=[[.14,-11.56],[-7.39,-11.56],[-12.36,-6.55],[-12.36,1.05]]
const outer=[[.14,-18.05],[-10.13,-18.05],[-18.89,-9.29],[-18.89,1.05]]
const metal=[0x756e64,0x8c867d,0x898178,0x726960,0x989187]
const brace=0x465655, trim=0x645149

export function grandstand({P,post,rail,beam,piece,patch,mix,rnd,iron,add}){
  const crowd=spectators(add,rnd)
  const pad=new T.MeshLambertMaterial({color:0xaa9e8a})
  // Thin sheets have a visible underside from the diamond and a top in replays.
  function panel(a,b,c,d,color){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,a,c,d,a,c,b,a,d,c].flat(),3))
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(24),2))
    g.computeVertexNormals()
    piece(g,color)
  }
  function girder(at,length,n){
    const chord=(t,h)=>at(t,-.12-h)
    beam(chord(0,0),chord(1,0),.09,.12,brace)
    beam(chord(0,length),chord(1,length),.077,.068,brace)
    for(let i=0;i<n;i++){
      beam(chord(i/n,i%2?length:0),chord((i+1)/n,i%2?0:length),.043,.049,brace)
    }
  }
  for(let i=0;i<4;i++){
    const radial=t=>mix(inner[i],outer[i],t)
    const eave=(t,h)=>P(radial(t),5.36-.68*t+h)
    for(const t of [.025,.975]){
      post(radial(t),5.36-.68*t,.144,iron)
      post(radial(t),.24,.208,brace)
      beam(eave(t,-1.15),eave(t<.5?.15:.85,-.38),.075,.084,brace)
    }
    girder(eave,.33,10)
    if(!i)continue
    const edge=(t,u)=>mix(mix(inner[i-1],outer[i-1],t),radial(t),u)
    const at=(t,u,h)=>P(edge(t,u),h)
    const roof=(t,u,h=0)=>at(t,u,5.36-.68*t+h)
    patch([inner[i-1],inner[i],outer[i],outer[i-1]].map(p=>local(...p)),.016,pad)
    // Standing seams, steel roof purlins and the open truss above the spectators.
    for(let j=0;j<13;j++){
      const a=j/13,b=(j+1)/13
      panel(roof(0,a),roof(0,b),roof(1,b),roof(1,a),metal[(j+i)%5])
      beam(roof(0,a),roof(1,a),.047,.055,0x655e54)
    }
    for(const t of [.25,.5,.75])beam(roof(t,0,-.055),roof(t,1,-.055),.07,.11,0x5f5950)
    for(const t of [0,1]){
      beam(roof(t,0,-.084),roof(t,1,-.084),.088,.19,trim)
      girder((u,h)=>roof(t? .976:.024,u,h),t ? .32 : .41,12)
    }
    // Pale rear windbreak. Leave the opening between the wall and roof clear.
    for(let j=0;j<20;j++){
      const a=j/20,b=(j+1)/20
      panel(at(.97,a,0),at(.97,b,0),at(.97,b,2.79),at(.97,a,2.79),j%2?0xc7b995:0xcabc9c)
      beam(at(.97,a,.06),at(.97,a,2.79),.034,.036,0xa89a7b)
    }
    for(let j=1;j<=3;j++)post(edge(.98,j/4),4.68,.104,brace)
    for(const h of [.12,2.79])rail(edge(.97,0),edge(.97,1),h,.083,brace)
    // Eight tapered rows. Steps run continuously across the width while the
    // seat planks stop short of the open aisles between adjacent sections.
    for(let j=0;j<8;j++){
      const t=.16+j*.096,y=.34+j*.238,step=y-.30,a=t-.066,b=t+.03
      panel(at(a,0,step),at(a,1,step),at(b,1,step),at(b,0,step),j%2?0x887f73:0x827b71)
      if(j)panel(at(a,0,step),at(a,1,step),at(a,1,step-.238),at(a,0,step-.238),0x5f5a51)
      beam(at(a,0,step),at(a,1,step),.052,.041,0xb8ad99)
      beam(at(t,.071,y-.04),at(t,.929,y-.04),.336,.082,j%2?0xa49882:0xad9c82)
      beam(at(t-.026,.071,y-.05),at(t-.026,.929,y-.05),.03,.063,0x796853)
      for(const f of [.09,.29,.5,.71,.91])beam(at(t,f,step),at(t,f,y-.06),.105,.16,brace)
      const n=Math.floor(Math.hypot(...edge(t,0).map((x,i)=>x-edge(t,1)[i]))*.86/.627)
      for(let k=0;k<n;k++){
        if(rnd()>.43)continue
        const u=.07+.86*(k+.44+.14*rnd())/n
        crowd.seated(at(t,u,y),at(t,u+.05,y),at(t-.1,u,y))
      }
    }
    // Open ends with sloping stringers, riser supports and tubular handrails.
    if(i!==2){
      const end=i===1?0:1
      for(const h of [-.19,.42,.89])beam(at(.111,end,.14+h),at(.917,end,2.14+h),.066,h<0?.18:.062,brace)
      for(let k=0;k<=4;k++){
        const t=.111+.2015*k
        post(edge(t,end),1.03+.5*k,.071,brace)
      }
      for(let k=1;k<=4;k++){
        const u=end ? .993 : .007
        beam(at(.111+.2015*(k-1),u,.17+.5*k),at(.111+.2015*k,u,1+.5*k),.054,.058,iron)
      }
    }
  }
  // Shallow covered team benches and the two separate four-tier aluminum sets.
  for(const [u,v,side] of [[-15.55,22.27,1],[7.8,-9.27,0]]){
    const pt=(x,z)=>side?[u-z,v+x]:[u+x,v-z]
    const q=(x,z,y)=>P(pt(x,z),y)
    for(const s of [-1,1]){
      for(const r of [-1,1]){
        post(pt(4.18*r,.66*s),2.8,.113,iron)
        beam(q(4.18*r,.66*s,2.17),q(3.6*r,.66*s,2.74),.068,.066,brace)
      }
      beam(q(-4.35,s,2.73),q(4.35,s,2.73),.093,.143,0x6d695f)
      post(pt(4.01*s,0),.45,.124,iron)
    }
    panel(q(-4.35,-1,2.8),q(4.35,-1,2.8),q(4.35,1,2.8),q(-4.35,1,2.8),0x9c9b94)
    for(let x=-4.35;x<=4.36;x+=.58)beam(q(x,-1,2.8),q(x,1,2.8),.039,.044,0x797770)
    beam(q(-4.35,0,.456),q(4.35,0,.456),.438,.064,0xb9b5a4)
    const edge=(x,z)=>side?[-14.96-z,14.245+x]:[10.21+x,-13.77-z]
    const seat=(x,z,y)=>P(edge(x,z),y)
    const half=side?3.305:3.26
    patch([edge(-3.6,-.95),edge(3.6,-.95),edge(3.6,2.5),edge(-3.6,2.5)].map(p=>local(...p)),.008,pad)
    for(let j=0;j<4;j++){
      const y=.40+j*.23,z=j*.53
      beam(seat(-half,z,y-.04),seat(half,z,y-.04),.32,.077,0xc9cbc6)
      if(j)beam(seat(-half,z-.34,y-.38),seat(half,z-.34,y-.38),.43,.069,0x919796)
      for(const x of [-3,-1,1,3]){
        post(edge(x,z),y-.065,.064,iron)
        if(j)beam(seat(x,z-.53,.09),seat(x,z,y-.093),.06,.06,brace)
      }
      for(let k=-4;k<=4;k++){
        if(rnd()>.36)continue
        const x=k*.68+.08*rnd()
        crowd.seated(seat(x,z,y),seat(x+.4,z,y),seat(x,z-.4,y))
      }
    }
    for(const s of [-1,1])post(edge(3*s,1.85),1.94,.062,iron)
    for(const y of [1.43,1.94])rail(edge(-3,1.85),edge(3,1.85),y,.058,brace)
  }
  return crowd.finish()
}

// Build a single vertex-colored crowd. The vertex shader only moves the upper
// bodies and arms. Feet stay on the tread and each row reacts at a different time.
function spectators(add,rnd){
  const positions=[],colors=[],motion=[]
  const shirts=[0x99232c,0x263753,0xe7e3da,0x305843,0xd79741,0x295684,0x57869a,0xad4545,0x475456,0x703652]
  const faces=[0x8a573d,0xda9067,0xc4885c,0xf2c59b,0xa46849,0xe3af8d]
  const hair=[0x30281f,0x502f20,0x1c1f20,0xac8257,0x81756d]
  const pick=list=>list[Math.floor(rnd()*list.length)]
  const box=new T.BoxGeometry(1,1,1)
  const round=new T.SphereGeometry(1,7,4)
  const limbShape=new T.CylinderGeometry(.46,.54,1,6,1)
  const sleeve=new T.CylinderGeometry(.46,.54,1,6,1,true)
  const plane=new T.PlaneGeometry(1,1)
  const up=new T.Vector3(0,1,0),point=new T.Vector3()
  function seated(origin,tangent,front){
    const o=new T.Vector3(...origin),right=new T.Vector3(...tangent).sub(o).normalize()
    const ahead=new T.Vector3(...front).sub(o)
    ahead.addScaledVector(right,-right.dot(ahead)).normalize()
    const scale=.82+.22*rnd(),phase=6.28*rnd(),lean=rnd()*.17
    const shirt=pick(shirts),skin=pick(faces),pants=pick([0x404752,0x2c3b50,0x625c52,0x557084])
    const hat=rnd()<.49,cap=hat?pick([shirt,0x1c2f4a,0xa32d31,0xebe9d5]):pick(hair)
    const cheer=rnd()<.19
    // Coordinates relative to the bench. Keep the head, neck and shoulders
    // together as a spectator leans to follow a play.
    function shape(g,x,y,z,w,h,d,color,rotation,raise=0){
      const rgb=new T.Color(color),p=g.attributes.position
      for(let i=0;i<g.index.count;i++){
        point.fromBufferAttribute(p,g.index.getX(i)).multiplyScalar(scale)
        point.set(point.x*w,point.y*h,point.z*d)
        if(rotation)point.applyQuaternion(rotation)
        const dx=point.x+scale*x,dy=point.y+scale*y,dz=point.z+scale*z
        positions.push(o.x+right.x*dx+ahead.x*dz,o.y+dy,o.z+right.z*dx+ahead.z*dz)
        colors.push(rgb.r,rgb.g,rgb.b)
        motion.push(phase,Math.max(0,Math.min(1,(dy-.12)*1.92)),raise*(p.getY(g.index.getX(i))+.5))
      }
    }
    function limb(a,b,w,d,color,raise=0){
      const dir=new T.Vector3(...b).sub(new T.Vector3(...a)),length=dir.length()
      const rot=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
      shape(w>.155||raise?limbShape:sleeve,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,length+.044,d,color,rot,raise)
    }
    limb([0,.05,0],[0,.596,lean],.391,.267,shirt)
    shape(round,0,.72,lean+.016,.127,.163,.137,skin)
    const shades=rnd()<.39
    for(const s of [-1,1])shape(plane,.046*s,.735,lean+.141,shades ? .089 : .019,shades ? .041 : .016,.014,0x2f2420)
    shape(plane,0,.668,lean+.141,.041,.011,.012,0x8a5341)
    shape(round,0,.807,lean-.003,.137,.096,.146,cap)
    if(hat)shape(box,0,.80,lean+.16,.22,.025,.144,cap)
    const resting=cheer?0:.03+rnd()*.105
    for(const s of [-1,1]){
      const x=s*.093
      limb([x,.073,0],[x,.068,.342],.162,.152,pants)
      limb([x,.056,.344],[x,-.237,.38],.12,.126,pants)
      shape(box,x,-.246,.429,.127,.09,.17,0xd4d2c9)
      const elbow=cheer?[s*.274,.674,lean+.084]:[s*.226,.245,lean+.109]
      const wrist=cheer?[s*(.18+rnd()*.099),.896+rnd()*.134,lean+.12]:[s*.109,.263+resting,.388]
      limb([s*.146,.507,lean],elbow,.154,.146,shirt)
      limb(elbow,wrist,.104,.107,skin,cheer ? .63 : .16)
    }
  }
  function finish(){
    box.dispose()
    round.dispose()
    limbShape.dispose()
    sleeve.dispose()
    plane.dispose()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('reaction',new T.Float32BufferAttribute(motion,3))
    // Each fan uses a local left/right axis, which can reverse the winding.
    g.computeVertexNormals()
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    const time={value:0},energy={value:0}
    mat.onBeforeCompile=shader=>{
      shader.uniforms.crowdTime=time
      shader.uniforms.crowdEnergy=energy
      shader.vertexShader='attribute vec3 reaction;\nuniform float crowdTime, crowdEnergy;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float pace = 1.6 + .12 * reaction.x;
        float shift = sin(crowdTime * pace + reaction.x);
        float bounce = .5 + .5 * sin(crowdTime * 9. + reaction.x);
        transformed.x += .031 * shift * reaction.y;
        transformed.y += reaction.y * (.013 * shift + crowdEnergy * (.064 + .087 * bounce));
        transformed.y += reaction.z * (.046 * shift + .088 * crowdEnergy * bounce);
      `)
    }
    add(g,mat).receiveShadow=true
    positions.length=colors.length=motion.length=0
    return (seconds,excitement=0)=>{
      time.value=seconds
      energy.value=excitement
    }
  }
  return {seated,finish}
}
