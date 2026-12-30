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
  const map=canvasMap(256,128,(c,w,h)=>{
    c.fillStyle='#fffef3';c.fillRect(0,0,w,h)
    c.strokeStyle='#be3728'
    for(let i=0;i<w;i+=5){
      const y=h*.5+Math.sin(i*Math.PI/64)*32
      c.beginPath();c.moveTo(i,y-6);c.lineTo(i+3,y+6);c.lineWidth=2.5;c.stroke()
    }
  })
  return new T.Mesh(new T.SphereGeometry(.065,20,16),new T.MeshStandardMaterial({map,roughness:.73}))
}
export function stadium(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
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
  // One pool of sparks, turf clods and dust shared by every animation.
  const fx=Array.from({length:38},(_,i)=>{
    const o=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:i%3===0?0xffed76:i%2?0xe63808:0xff940b,transparent:true,depthWrite:false}))
    scene.add(o);return o
  })
  const trail=Array.from({length:14},()=>{const o=new T.Mesh(ball.geometry,new T.MeshBasicMaterial({transparent:true,depthWrite:false}));scene.add(o);return o})
  let width,height
  function render(s,now,logos){
    if(width!==innerWidth||height!==innerHeight){
      width=innerWidth;height=innerHeight
      renderer.setPixelRatio(Math.max(.7,Math.min(1.6,devicePixelRatio,Math.sqrt(2100000/(width*height)))))
      renderer.setSize(width,height,false)
      cam.aspect=width/height
    }
    const a=batting(s),d=1-a,p=s.play,t=s.t,stage=s.phase
    const replay=stage==='replay',time=replay?t*.42:now
    const narrow=Math.max(1,Math.min(1.55,.98/cam.aspect))
    const end=stage==='result'||replay
    const arc=p&&(stage==='flight'||end&&(s.highlight==='flight'||p.type==='pop'))
    const clash=p&&(stage==='brawl'||end&&s.highlight==='brawl')
    const running=p&&(stage==='run'||clash||end&&!arc)
    const f=arc?clamp(replay?.43+.62*t/2.44:end?1:t/flightTime(p.type)):0
    const r=running?(stage==='run'?clamp(t/1.24):1):0
    const brawl=clash?(replay?.26+1.6*t/2.44:end?1.83:t):0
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
    for(const o of [...fx,...trail])o.visible=false
    ball.visible=ballShadow.visible=false
    const wind=stage==='windup'?clamp(t/.87):0
    const pitch=stage==='pitch'?t/s.speed:0
    const hot=s.hot[a]>=3,flame=s.heatK[d]>=3
    const batNo=1+(p?p.batNum:s.lineup[a])%9
    const swing=stage==='pitch'&&s.swing!=null?clamp((t-s.swing)/.168):0
    place(0,a,batNo,[-.86,0],0,'bat',swing)
    const dest=p?[Math.sin(p.angle)*p.distance,-Math.cos(p.angle)*p.distance]:null
    const flightP=p&&(p.type==='wall'||p.type==='blast')
    let chaser=1
    if(p)for(let i=2;i<=7;i++)if(Math.hypot(lineup[i][0]-dest[0],lineup[i][1]-dest[1])<Math.hypot(lineup[chaser][0]-dest[0],lineup[chaser][1]-dest[1]))chaser=i
    for(let j=0;j<lineup.length;j++){
      const at=lineup[j]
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
      ball.visible=true
      if(wind)ball.position.copy(actors[4].body.release).multiplyScalar(.8).add(actors[4].body.position)
      else {
        const z=pitch>1&&s.swing!=null?1:pitch
        ball.position.set(-.28*(1-z)+(s.kind===1?.84*Math.sin(z*Math.PI):0),
          1.94-1.12*z*z+(s.kind===2?.34*Math.sin(z*Math.PI):0),16.02*(z-1))
        ball.scale.setScalar(1.12+.75*(1-clamp(z)))
      }
    }
    if(arc){
      const wall=p.type==='wall',blast=p.type==='blast',pop=p.type==='pop'
      const reach=wall?3.5:blast?.5:pop?1.08:p.type==='gap'?.11:.62
      const apex=blast?26:wall?16:pop?12:p.type==='gap'?6:2.6
      function flight(u){
        return [dest[0]*u,mix(.84,reach,u)+4*apex*u*(1-u),dest[1]*u]
      }
      const [x,y,z]=flight(f)
      ball.visible=true;ball.position.set(x,y,z)
      const near=clamp((f-.45)*2.1)
      const behind=(replay?6:mix(10,5.8,near))*narrow
      const side=replay?-4.7:3.1
      const dx=Math.sin(p.angle),dz=-Math.cos(p.angle)
      const center=lerp([x,y,z],[x,1.45,z],(blast?.14:.37)*near)
      shot([x-dx*behind-dz*side,Math.max(y+1.45,3.1)+2.1*(1-near),z-dz*behind+dx*side],center,49)
      ball.scale.setScalar((1.5+(1-near)*1.8)*narrow)
      trail.forEach((o,i)=>{
        o.visible=true;o.position.set(...flight(Math.max(0,f-(i+1)*.00175)))
        o.scale.setScalar(ball.scale.x*(1-i/15))
        o.material.color.set(flightP?0xffb129:0xffffeb);o.material.opacity=.82-i*.054
      })
      const attempting=p.attempt!=null&&p.attempt<=f
      const success=p.attempt>=.64&&p.attempt<=.96
      const slide=attempting?clamp((f-p.attempt)/Math.max(.04,1-p.attempt)):0
      const finish=[dest[0]-dx*.55,dest[1]-dz*.55]
      const direction=toward(lineup[chaser],finish)
      const point=lerp(lineup[chaser],finish,Math.min(1,f*(success||pop?1.08:.94)))
      const jump=wall&&attempting
      const diving=p.type==='dive'&&attempting
      if(!blast){
        if(diving){point[0]-=Math.sin(direction)*slide;point[1]-=Math.cos(direction)*slide}
        place(4+chaser,d,10+chaser,point,jump?Math.PI-p.angle:direction,
          jump?'climb':diving?'dive':pop&&f>.86?'field':'chase',slide,jump?1.3*slide:0)
      }
      place(0,a,batNo,lerp(bags[0],bags[1],f*.65),Math.PI*.75,'run')
      if(f<.095)place(0,a,batNo,[-.86,0],0,'bat',.51+f*5)
      for(let i=1;i<4;i++)if(basis&(1<<(i-1)))place(i,a,1+(batNo+8-i)%9,around(i+f*.65),toward(bags[i],bags[i+1]),'run')
    }
    if(running){
      const total=p.n+p.turbo
      const progress=mix(.65,p.n,r)+p.turbo*clamp((r-.68)/.32)
      const cur=around(progress),target=bags[total],prev=bags[total-1]
      const yaw=toward(prev,target),ux=Math.sin(yaw),uz=Math.cos(yaw)
      const at=k=>[target[0]+k*ux,target[1]+k*uz]
      const active=clash&&p.winner!=null&&brawl>1.35,fall=clamp((brawl-1.35)/.46)
      const assault=clash||r>.81&&p.tackle.some(Boolean)
      const pose=who=>active?p.winner===who?'cheer':'tumble':clash?'brawl':assault?'tackle':who===a?'run':'field'
      const beat=clash?active?fall:brawl*2.2:clamp((r-.81)/.19)
      const from=clash?at(-.32-fall*(p.winner===d?1.2:0)):cur
      place(0,a,batNo,from,clash?yaw:toward(cur,bags[Math.min(4,Math.floor(progress)+1)]),'run')
      if(assault||end)place(0,a,batNo,from,yaw,end&&!clash?'cheer':pose(a),beat)
      const guard=[0,4,3,1][total]
      place(guard+4,d,10+guard,at(.42+fall*(p.winner===a?1.2:0)),yaw+Math.PI,pose(d),beat)
      for(let i=1;i<4;i++)if(basis&(1<<(i-1))){
        const pos=progress+i
        if(pos>=4){actors[i].body.visible=actors[i].foot.visible=false;continue}
        const spot=around(pos)
        place(i,a,1+(batNo+8-i)%9,spot,toward(spot,bags[Math.floor(pos)+1]),'run')
      }
      const bracket=clash?target:lerp(cur,target,.16)
      const pan=(replay?-1:1)*(clash?4.4:6.6)*narrow
      shot([bracket[0]+uz*pan-ux*1.4,clash?1.58:3.2,bracket[1]-ux*pan-uz*1.4],[bracket[0],1,bracket[1]],43)
      if(clash)fx.forEach((o,i)=>{
        const time=(brawl*2+i*.37)%1,rad=(.34+time)*1.3
        o.visible=true;o.scale.setScalar(i%3?.13:.045)
        o.material.color.set(i%3?0xdcb681:0xffba12);o.material.opacity=1-time
        o.position.set(target[0]+Math.sin(i*3)*rad,i%3?time*.79:1.6+Math.sin(Math.PI*time)*.65,target[1]+Math.cos(i*3)*rad)
      })
    }
    if(ball.visible){
      ball.rotation.set(time*24,time*12,0)
      ballShadow.visible=true;ballShadow.position.set(ball.position.x,.038,ball.position.z)
      ballShadow.scale.setScalar(.28);ballShadow.material.opacity=Math.max(0,1-ball.position.y*.06)
    }
    if(!clash&&(arc&&flightP||!arc&&!running&&(hot||flame))){
      const pos=arc||flame&&ball.visible?ball.position:actors[hot?0:4].body.position
      fx.forEach((o,i)=>{
        const u=(time*2.9+i*.071)%1
        o.visible=true;o.scale.setScalar((1-u)*(arc?.24:.08))
        o.material.opacity=.8*(1-u);o.material.color.set(i%2?0xff5c0b:0xffc732)
        const tail=u*.034
        const h=arc?((p.type==='blast'?26:16)*4*(f-tail)*(1-f+tail)+mix(.84,p.type==='blast'?.5:3.5,f-tail)):pos.y
        o.position.set(pos.x+.14*Math.sin(i*15)-(arc?dest[0]*tail:0),h+u*.48,pos.z+.17*Math.cos(i*23)-(arc?dest[1]*tail:0))
      })
    }
    renderer.render(scene,cam)
  }
  function dispose(){
    for(const {body} of actors)body.dispose()
    scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
    renderer.dispose()
  }
  return {render,dispose}
}
