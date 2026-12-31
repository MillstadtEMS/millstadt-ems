import {pitchPoint,pitchSpin,pitchSeconds,pitchBatOffset} from './pitches.js'
import * as T from 'three'
import { player } from './player.js'
import { ballpark,canvasMap } from './park.js'
import { bags } from './field.js'
import { batting,clamp,flightTime } from './sim.js'
import { teams } from './teams.js'

import {lineup,bearing as toward,between as lerp} from './defense.js'
import {fieldPlay} from './field-play.js'
const mix=(a,b,u)=>a+(b-a)*u
const facing=p=>toward(p,[0,0])
// Plate-relative locations from the Village Park survey. Angles are shared
// by the tour and the between-innings broadcast cutaways.
export const parkViews=[
  ['Covered grandstand',[-6,5.9,-16],[0,2.05,11.5],37],
  ['Rocket Park',[31,4.6,-160],[32.5,4.15,-181.2],35],
  ['Millstadt Consolidated School',[-39,11,-38],[-102,3,-51],35],
  ['Parkview diamond',[35,22,-79],[58,1,-116],41],
  ['Millstadt Primary Center',[85,13,-119],[155,3,-179],36],
  ['Tuffy Mueth Field',[6,42,42],[0,.2,-37],53],
]
function baseball(){
  const map=canvasMap(512,256,(c,w,h)=>{
    c.fillStyle='#fffcf0';c.fillRect(0,0,w,h)
    c.lineCap='round'
    const seam=x=>h*.5+Math.sin(x*Math.PI*4/w)*62
    c.beginPath()
    for(let i=0;i<=w;i++)c.lineTo(i,seam(i))
    c.strokeStyle='#bd9c7d';c.lineWidth=4;c.stroke()
    for(let i=0;i<=w;i+=8){
      const angle=Math.atan2(seam(i+1)-seam(i-1),2)
      c.save();c.translate(i,seam(i));c.rotate(angle)
      c.strokeStyle='#b02520';c.lineWidth=3.5
      c.beginPath();c.moveTo(-3,-10);c.lineTo(3,0);c.lineTo(-3,10);c.stroke();c.restore()
    }
  })
  return new T.Mesh(new T.SphereGeometry(.065,32,22),new T.MeshStandardMaterial({map,roughness:.74}))
}
export function graphics(canvas){
  return new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
}
export function stadium(renderer){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.06,590)
  const stands=ballpark(scene)
  const ball=baseball()
  scene.add(ball)
  const shade=canvasMap(64,64,c=>{
    const gradient=c.createRadialGradient(32,32,0,32,32,32)
    gradient.addColorStop(0,'#0b0d08ad');gradient.addColorStop(1,'#0b0d0800')
    c.fillStyle=gradient;c.fillRect(0,0,64,64)
  })
  function shadow(){
    const o=new T.Mesh(new T.PlaneGeometry(1.4,.83),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
    o.rotation.x=-Math.PI/2;scene.add(o);return o
  }
  const ballShadow=shadow()
  const ring=(inner,outer,color,opacity)=>{
    const o=new T.Mesh(new T.RingGeometry(inner,outer,64),new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false}))
    o.rotation.x=-Math.PI/2;scene.add(o);return o
  }
  const focus=ring(.62,.702,0xffdc28,.92),mark=ring(.52,.568,0xfff7c4,.85)
  const spinAxis=new T.Vector3()
  const actors=Array.from({length:13},(_,i)=>{
    const body=player(i,i>4)
    body.scale.setScalar(.8)
    body.children[0].castShadow=true
    body.children[0].receiveShadow=true
    scene.add(body)
    return {body,foot:shadow()}
  })
  // A soft particle mask and a single dynamic ribbon keep the ball readable.
  const ember=canvasMap(48,48,c=>{
    const g=c.createRadialGradient(24,24,0,24,24,24)
    g.addColorStop(0,'#fffffb');g.addColorStop(.17,'#fff6c3db')
    g.addColorStop(.52,'#ffa5506d');g.addColorStop(1,'#ff450000')
    c.fillStyle=g;c.fillRect(0,0,48,48)
  })
  const fx=Array.from({length:24},(_,i)=>{
    const o=new T.Sprite(new T.SpriteMaterial({map:ember,color:i%3?0xffbe57:0xff6812,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    scene.add(o);return o
  })
  const ribbon=new T.BufferGeometry(),tailPoints=new T.BufferAttribute(new Float32Array(17*6),3)
  tailPoints.setUsage(T.DynamicDrawUsage)
  const indices=[],rgba=[]
  for(let i=0;i<=16;i++){
    for(let j=0;j<2;j++)rgba.push(1,.79-i*.04,.25-i*.014,(1-i/16)*.79)
    const k=i*2
    if(i<16)indices.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  ribbon.setAttribute('position',tailPoints)
  ribbon.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  ribbon.setIndex(indices)
  const trail=new T.Mesh(ribbon,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}))
  trail.frustumCulled=false;scene.add(trail)
  const across=new T.Vector3(),aim=new T.Vector3()
  let width,height
  function render(s,now,logos){
    if(width!==innerWidth||height!==innerHeight||renderer.domElement.width!==Math.floor(width*renderer.getPixelRatio())){
      width=innerWidth;height=innerHeight
      renderer.setPixelRatio(Math.max(.7,Math.min(1.6,devicePixelRatio,Math.sqrt(2100000/(width*height)))))
      renderer.setSize(width,height,false)
      cam.aspect=width/height
    }
    const a=batting(s),d=1-a,p=s.play,t=s.t,stage=s.phase
    const replay=stage==='replay',time=replay?t*.42:now
    const narrow=Math.max(1,Math.min(1.55,.98/cam.aspect))
    const end=stage==='result'||replay
    const arc=!!(p&&s.derby&&(stage==='flight'||end))
    const field=!!(p&&!s.derby)
    const f=arc?clamp(replay?.43+.62*t/2.44:end?1:t/flightTime(p.type)):0
    const basis=p?p.from:s.bases
    const released=stage==='pitch'
    function place(i,side,number,where,yaw,act,u=0,lift=0,ground=0,clock=time){
      const {body,foot}=actors[i]
      const team=teams[s.config.teams[side]]
      body.kit(team.kits[s.config.kits[side]],logos.get(team.logo),number)
      body.visible=foot.visible=true
      body.rotation.y=yaw;body.position.set(where[0],ground+lift+.023,where[1])
      body.pose(act,u,clock,act==='bat'&&(released||p)?pitchBatOffset(s.kind):0)
      foot.position.set(where[0],ground+.039,where[1])
    }
    let lookAt,span=17
    function shot(pos,target,fov=40){
      lookAt=target
      cam.near=Math.min(3.6,Math.max(.15,pos[1]*.094))
      cam.position.set(...pos);cam.lookAt(...target)
      cam.fov=fov;cam.updateProjectionMatrix()
    }
    for(const actor of actors)actor.body.visible=actor.foot.visible=false
    for(const o of fx)o.visible=false
    trail.visible=focus.visible=mark.visible=false
    ball.visible=ballShadow.visible=false
    const wind=stage==='windup'?clamp(t/.87):0
    const pitch=stage==='pitch'?t/s.speed:0
    const hot=s.hot[a]>=3,flame=s.heatK[d]>=3
    const batNo=s.derby?39+s.derby.index:1+(p?p.batNum:s.lineup[a])%9
    const hitWindow=s.derby?.184:.184*(hot?1.38:1)/(flame?1.17:1)
    const swinging=released&&s.swing!=null
    const good=swinging&&Math.abs(s.swing-s.speed)<=hitWindow
    const swingAt=good?Math.max(s.swing,s.speed):s.swing
    const swing=swinging?clamp((t-swingAt)/.13):0
    let flightPath,sampleTime=f,spinTime=time,flightP=false,airborne=false
    if(field){
      const frame=fieldPlay(s,{place,shot,ball,actors,focus,mark,narrow,batNo,a,d})
      flightPath=frame.path;sampleTime=frame.v;spinTime=frame.t;flightP=frame.deep;airborne=frame.airborne
    }else{
      place(0,a,batNo,[-.86,0],0,'bat',swing)
      const dest=p?[Math.sin(p.angle)*p.distance,-Math.cos(p.angle)*p.distance]:null
      for(let j=0;j<lineup.length;j++){
        const at=lineup[j]
        if(s.derby&&j>0&&j<8)continue
        if(j===8&&!arc&&stage!=='change'&&stage!=='tour')continue // catcher is behind the batting camera
        if(j===0)place(4,d,39,at,0,'pitch',released?Math.min(1,.72+pitch*.62):wind*.72,0,.24)
        else place(4+j,d,10+j,at,j===8?Math.PI:facing(at),j===8?'squat':'ready',released?clamp(.32+pitch*.94):wind*.32)
      }
      for(let i=1;i<4;i++)if(basis&(1<<(i-1)))place(i,a,1+(batNo+8-i)%9,bags[i],toward(bags[i],bags[i+1]),'lead')
      const dist=4.32*Math.max(1,.97/cam.aspect)
      shot([.10,1.54+Math.min(1.45,(dist-4.32)*.21),dist],[0,.37,-9],39)
      if(stage==='change'){
        venueShot(s.half%parkViews.length,t/2.4)
      }
      function venueShot(index,u){
        const [,eye,target,fov]=parkViews[index]
        span=[21,16,46,40,56,76][index]
        const portrait=cam.aspect<.85
        const pos=lerp(target,eye,portrait&&index===1?1.1:Math.min(1.55,Math.max(1,1.08/cam.aspect)))
        pos[0]+=(u-.5)*(index===1?2.2:4.8)
        pos[1]+=.81*(1-u)
        const center=target.slice()
        if(stage==='tour')center[1]-=portrait?2.9:.59
        shot(pos,center,Math.min(74,fov*Math.max(1,Math.min(1.55,.89/cam.aspect))))
      }
      if(stage==='tour'){
        venueShot(s.angle,.5+.5*Math.sin(t*.25))
      }
      if(stage==='windup'||released){
        ball.scale.setScalar(1)
        ball.visible=true
        if(!released)ball.position.copy(actors[4].body.release).multiplyScalar(.8).add(actors[4].body.position)
        else {
          const z=good?Math.min(1,pitch):pitch
          ball.position.set(...pitchPoint(s.kind,z,flame?4:0))
          spinAxis.fromArray(pitchSpin(s.kind))
          const angle=spinAxis.length()*pitchSeconds(s.kind,flame?4:0)*Math.min(z,1.065)
          ball.quaternion.setFromAxisAngle(spinAxis.normalize(),angle)
          ball.scale.setScalar(1.12+.75*(1-clamp(z)))
        }
      }
      if(arc){
        flightP=p.type==='blast';airborne=f<1
        const apex=p.distance*Math.tan(p.launch*Math.PI/180)/4,contact=pitchPoint(s.kind,1)
        function flight(u){
          return [mix(contact[0],dest[0],u),mix(contact[1],.11,u)+4*apex*u*(1-u),dest[1]*u]
        }
        flightPath=flight
        const [x,y,z]=flight(f)
        ball.visible=true;ball.position.set(x,y,z)
        const near=clamp((f-.45)*2.1)
        const behind=(replay?6:mix(10,5.8,near))*narrow
        const side=replay?-4.7:3.1
        const dx=Math.sin(p.angle),dz=-Math.cos(p.angle)
        const center=lerp([x,y,z],[x,1.45,z],(flightP?.14:.37)*near)
        shot([x-dx*behind-dz*side,Math.max(y+1.45,3.1)+2.1*(1-near),z-dz*behind+dx*side],center,49)
        ball.scale.setScalar((1.5+(1-near)*1.8)*narrow)
        place(0,a,batNo,[-.86,0],0,'bat',Math.min(1,.5+f*8))
      }
    }
    if(flightPath&&sampleTime>.008&&sampleTime<1){
      trail.visible=true
      aim.set(...flightPath(Math.max(0,sampleTime-.005))).sub(ball.position)
      across.subVectors(cam.position,ball.position).cross(aim).normalize()
      for(let i=0;i<=16;i++){
        const sample=flightPath(Math.max(0,sampleTime-(i+1)*(flightP?.0025:.0015)))
        const w=ball.scale.x*.05*(1-i/16)
        for(let j=0;j<2;j++){
          const width=j?w:-w
          tailPoints.setXYZ(i*2+j,sample[0]+width*across.x,sample[1]+width*across.y,sample[2]+width*across.z)
        }
      }
      tailPoints.needsUpdate=true
      trail.material.color.set(flightP?0xffda89:0xfffbf1)
    }
    if(ball.visible){
      if(!released)ball.rotation.set(spinTime*23,spinTime*12,spinTime*7)
      ballShadow.visible=true;ballShadow.position.set(ball.position.x,.038,ball.position.z)
      ballShadow.scale.setScalar(.28);ballShadow.material.opacity=Math.max(0,1-ball.position.y*.06)
    }
    if(flightPath&&airborne&&flightP||!arc&&!field&&(hot||flame)){
      const pos=flightPath||flame&&ball.visible?ball.position:actors[hot?0:4].body.position
      fx.forEach((o,i)=>{
        const u=(time*2.9+i*.071)%1
        const tail=.002+u*.038
        o.visible=!flightPath||sampleTime>tail
        o.scale.setScalar((1-u)*(flightPath?.29:.20))
        o.material.opacity=(flightPath?.78:.94)*(1-u)
        const [x,y,z]=flightPath?flightPath(sampleTime-tail):pos.toArray()
        const scatter=flightPath?.24*u:.17
        o.position.set(x+scatter*Math.sin(i*15),y+u*(flightPath?.29:.92),z+scatter*Math.cos(i*23))
      })
    }
    stands(time,field||arc?1:released?.45:.12,lookAt,span)
    renderer.render(scene,cam)
  }
  function dispose(){
    for(const {body} of actors)body.dispose()
    scene.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})

  }
  return {render,dispose,resize(){width=height=0}}
}
