import * as T from 'three'
import { player } from './player.js'
import { teams } from './teams.js'

// The field and the jersey selector share a single WebGL context. The selector
// uses the same skinned model as the batter and pitcher, including their kits.
export function locker(renderer) {
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,12)
  const pair=[player(0),player(4)]
  scene.add(...pair,new T.HemisphereLight(0xfffaff,0xffefd3,1.24))
  function light(color,intensity,x,y,z){
    const lamp=new T.DirectionalLight(color,intensity)
    lamp.position.set(x,y,z)
    scene.add(lamp)
  }
  light(0xfff2de,2.04,-4,6,5)
  light(0xe1edff,.77,4,2,3)
  light(0xffeeb9,3.5,1,3,-3)
  camera.position.set(0,1.69,5)
  let last=0,spin=0
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  function render(config,logos,back,now){
    if(now-last<1000/30)return
    const dt=Math.min(.06,(now-last)/1000)
    last=now
    const canvas=renderer.domElement,w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const dpr=Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){
      renderer.setPixelRatio(dpr)
      renderer.setSize(w,h,false)
    }
    const half=Math.max(.82,1.24*h/w)
    camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right
    camera.updateProjectionMatrix()
    const goal=back?Math.PI:0
    spin+=reduced.matches?goal-spin:Math.sign(goal-spin)*Math.min(dt*6.6,Math.abs(goal-spin))
    const time=reduced.matches?0:now/1000
    for(let i=0;i<2;i++){
      const team=teams[config.teams[i]],athlete=pair[i],sign=i===0?1:-1
      athlete.kit(team.kits[config.kits[i]], logos.get(team.logo),i===0?1:39)
      athlete.pose('showcase',0,time)
      athlete.position.x=-sign*camera.right/2
      athlete.rotation.y=sign*(.18+Math.sin(time*.67+i)*.1+spin)
    }
    renderer.setClearColor(0x000000,0)
    renderer.render(scene,camera)
  }
  return {render,dispose(){for(const p of pair)p.dispose()}}
}
