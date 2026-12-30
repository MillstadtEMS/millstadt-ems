import {arsenal,pitchPoint} from './pitches.js'
import * as T from 'three'
import { player } from './player.js'
import { ballpark,canvasMap } from './park.js'
import { mound,bags } from './field.js'
import { batting,clamp,flightTime } from './sim.js'
import { teams } from './teams.js'

const lineup=[mound,[-17,-20],[-9,-32],[10,-32],[17,-20],[-33,-63],[1,-80],[33,-63],[0,1.45]]
const mix=(a,b,u)=>a+(b-a)*u
const lerp=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u))
const toward=([x,z],[u,v])=>Math.atan2(u-x,v-z)
const facing=p=>toward(p,[0,0])
function around(n){
  if(n>=4)return bags[4]
  const i=Math.floor(n)
  return lerp(bags[i],bags[i+1],n-i)
}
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
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.06,390)
  ballpark(scene)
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
    const arc=p&&(stage==='flight'||end&&(s.derby||s.highlight==='flight'||p.type==='pop'))
    const running=p&&(stage==='run'||end&&!arc)
    const f=arc?clamp(replay?.43+.62*t/2.44:end?1:t/flightTime(p.type)):0
    const r=running?(stage==='run'?clamp(t/1.24):1):0
    const basis=p?p.from:s.bases
    function place(i,side,number,where,yaw,act,u=0,lift=0,ground=0){
      const {body,foot}=actors[i]
      const team=teams[s.config.teams[side]]
      body.kit(team.kits[s.config.kits[side]],logos.get(team.logo),number)
      body.visible=foot.visible=true
      body.rotation.y=yaw;body.position.set(where[0],ground+lift+.023,where[1])
      body.pose(act,u,time)
      foot.position.set(where[0],ground+.039,where[1])
    }
    function shot(pos,target,fov=40){
      cam.position.set(...pos);cam.lookAt(...target)
      cam.fov=fov;cam.updateProjectionMatrix()
    }
    for(const actor of actors)actor.body.visible=actor.foot.visible=false
    for(const o of fx)o.visible=false
    trail.visible=false
    ball.visible=ballShadow.visible=false
    const wind=stage==='windup'?clamp(t/.87):0
    const pitch=stage==='pitch'?t/s.speed:0
    const hot=s.hot[a]>=3,flame=s.heatK[d]>=3
    const batNo=s.derby?39+s.derby.index:1+(p?p.batNum:s.lineup[a])%9
    const swing=stage==='pitch'&&s.swing!=null?clamp((t-s.swing)/.168):0
    place(0,a,batNo,[-.86,0],0,'bat',swing)
    const dest=p?[Math.sin(p.angle)*p.distance,-Math.cos(p.angle)*p.distance]:null
    const flightP=p&&(p.type==='wall'||p.type==='blast')
    let chaser=1
    if(p)for(let i=2;i<=7;i++)if(Math.hypot(lineup[i][0]-dest[0],lineup[i][1]-dest[1])<Math.hypot(lineup[chaser][0]-dest[0],lineup[chaser][1]-dest[1]))chaser=i
    for(let j=0;j<lineup.length;j++){
      const at=lineup[j]
      if(s.derby&&j>0&&j<8)continue
      if(j===8&&!arc&&!running&&stage!=='change')continue // catcher is behind the batting camera
      if(j===0)place(4,d,39,at,0,'pitch',wind*.72+(pitch>0?Math.min(1,.72+pitch*.62):0),0,.24)
      else place(4+j,d,10+j,at,facing(at),'field')
    }
    for(let i=1;i<4;i++)if(basis&(1<<(i-1)))place(i,a,1+(batNo+8-i)%9,bags[i],toward(bags[i],bags[i+1]),'lead')
    const dist=4.32*Math.max(1,.97/cam.aspect)
    shot([.10,1.54+Math.min(1.45,(dist-4.32)*.21),dist],[0,.37,-9],39)
    if(stage==='change'){
      // Looking back over the mound at the covered stand and the Gooding side.
      const side=s.half%2?-1:1
      shot([side*(11-3.1*t),6.8-1.26*t,-13*narrow+3*t],[0,1.3,6],43)
    }
    if(wind||pitch){
      ball.scale.setScalar(1)
      ball.visible=true
      if(wind)ball.position.copy(actors[4].body.release).multiplyScalar(.8).add(actors[4].body.position)
      else {
        const z=pitch>1&&s.swing!=null?1:pitch
        ball.position.set(...pitchPoint(s.kind,z))
        ball.scale.setScalar(1.12+.75*(1-clamp(z)))
      }
    }
    let flightPath
    if(arc){
      const wall=p.type==='wall',blast=p.type==='blast',pop=p.type==='pop'
      const reach=s.derby?.11:wall?3.5:blast?.5:pop?1.08:p.type==='gap'?.11:.62
      const apex=s.derby?p.distance*Math.tan(p.launch*Math.PI/180)/4:blast?26:wall?16:pop?12:p.type==='gap'?6:2.6
      function flight(u){
        return [dest[0]*u,mix(.84,reach,u)+4*apex*u*(1-u),dest[1]*u]
      }
      flightPath=flight
      const [x,y,z]=flight(f)
      ball.visible=true;ball.position.set(x,y,z)
      const near=clamp((f-.45)*2.1)
      const behind=(replay?6:mix(10,5.8,near))*narrow
      const side=replay?-4.7:3.1
      const dx=Math.sin(p.angle),dz=-Math.cos(p.angle)
      const center=lerp([x,y,z],[x,1.45,z],(blast?.14:.37)*near)
      shot([x-dx*behind-dz*side,Math.max(y+1.45,3.1)+2.1*(1-near),z-dz*behind+dx*side],center,49)
      ball.scale.setScalar((1.5+(1-near)*1.8)*narrow)
      if(f>.008&&f<1){
        trail.visible=true
        aim.set(...flight(Math.max(0,f-.005))).sub(ball.position)
        across.subVectors(cam.position,ball.position).cross(aim).normalize()
        for(let i=0;i<=16;i++){
          const sample=flight(Math.max(0,f-(i+1)*(flightP?.0025:.0015)))
          const w=ball.scale.x*.05*(1-i/16)
          for(let j=0;j<2;j++){
            const width=j?w:-w
            tailPoints.setXYZ(i*2+j,sample[0]+width*across.x,sample[1]+width*across.y,sample[2]+width*across.z)
          }
        }
        tailPoints.needsUpdate=true
        trail.material.color.set(flightP?0xffda89:0xfffbf1)
      }
      const attempting=p.attempt!=null&&p.attempt<=f
      const success=p.attempt>=.64&&p.attempt<=.96
      const slide=attempting?clamp((f-p.attempt)/Math.max(.04,1-p.attempt)):0
      const finish=[dest[0]-dx*.55,dest[1]-dz*.55]
      const direction=toward(lineup[chaser],finish)
      const point=lerp(lineup[chaser],finish,Math.min(1,f*(success||pop?1.08:.94)))
      const jump=wall&&attempting
      const diving=p.type==='dive'&&attempting
      if(!blast&&!s.derby){
        if(diving){point[0]-=Math.sin(direction)*slide;point[1]-=Math.cos(direction)*slide}
        place(4+chaser,d,10+chaser,point,jump?Math.PI-p.angle:direction,
          jump?'climb':diving?'dive':pop&&f>.86?'field':'chase',slide,jump?1.3*slide:0)
      }
      if(s.derby)place(0,a,batNo,[-.86,0],0,'bat',1)
      else place(0,a,batNo,lerp(bags[0],bags[1],f*.65),Math.PI*.75,'run')
      if(f<.095)place(0,a,batNo,[-.86,0],0,'bat',.51+f*5)
      for(let i=1;i<4;i++)if(basis&(1<<(i-1)))place(i,a,1+(batNo+8-i)%9,around(i+f*.65),toward(bags[i],bags[i+1]),'run')
    }
    if(running){
      const total=p.n+p.turbo
      const progress=mix(.65,p.n,r)+p.turbo*clamp((r-.68)/.32)
      const cur=around(progress),target=bags[total],prev=bags[total-1]
      const yaw=toward(prev,target),ux=Math.sin(yaw),uz=Math.cos(yaw)
      const heading=end?yaw:toward(cur,bags[Math.min(4,Math.floor(progress)+1)])
      place(0,a,batNo,cur,heading,end?'cheer':'run')
      const guard=[0,4,3,1][total]
      // Set the defender beyond the bag, clear of the runner's lane.
      place(guard+4,d,10+guard,[target[0]+ux*.92,target[1]+uz*.92],yaw+Math.PI,'field')
      for(let i=1;i<4;i++)if(basis&(1<<(i-1))){
        const pos=progress+i
        if(pos>=4){actors[i].body.visible=actors[i].foot.visible=false;continue}
        const spot=around(pos)
        place(i,a,1+(batNo+8-i)%9,spot,toward(spot,bags[Math.floor(pos)+1]),'run')
      }
      const bracket=lerp(cur,target,.16)
      const pan=6.6*narrow
      shot([bracket[0]+uz*pan-ux*1.4,3.2,bracket[1]-ux*pan-uz*1.4],[bracket[0],1,bracket[1]],43)
    }
    if(ball.visible){
      const spin=pitch?arsenal[s.kind][6]:.44
      ball.rotation.set(Math.cos(spin)*time*31,Math.sin(spin)*time*31,spin)
      ballShadow.visible=true;ballShadow.position.set(ball.position.x,.038,ball.position.z)
      ballShadow.scale.setScalar(.28);ballShadow.material.opacity=Math.max(0,1-ball.position.y*.06)
    }
    if(arc&&f<1&&flightP||!arc&&!running&&(hot||flame)){
      const pos=arc||flame&&ball.visible?ball.position:actors[hot?0:4].body.position
      fx.forEach((o,i)=>{
        const u=(time*2.9+i*.071)%1
        const tail=.002+u*.038
        o.visible=!arc||f>tail
        o.scale.setScalar((1-u)*(arc?.29:.20))
        o.material.opacity=(arc?.78:.94)*(1-u)
        const [x,y,z]=arc?flightPath(f-tail):pos.toArray()
        const scatter=arc?.24*u:.17
        o.position.set(x+scatter*Math.sin(i*15),y+u*(arc?.29:.92),z+scatter*Math.cos(i*23))
      })
    }
    renderer.render(scene,cam)
  }
  function dispose(){
    for(const {body} of actors)body.dispose()
    scene.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})

  }
  return {render,dispose,resize(){width=height=0}}
}
