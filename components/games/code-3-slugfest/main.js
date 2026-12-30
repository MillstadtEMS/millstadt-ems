import * as T from 'three'
import {newGame,tick,action} from './sim.js'
import {ballpark,bags} from './park.js'
import {player} from './player.js'
const el=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:el('view'),antialias:true})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.08,240)
ballpark(scene)
const red={shirt:'#ce2316',trim:'#ffa819',pants:'#fff1da',ink:'#fff6e1',cap:'#ab1610'}
const navy={...red,shirt:'#102952',cap:'#182748'}
function actor(x,z,kit,n){
 const p=player(n);p.kit(kit,null,n);scene.add(p);p.position.set(x,0,z);return p
}
const bat=actor(-1.17,0,navy,3),pitch=actor(0,-15,red,9)
const runners=bags.slice(1,4).map(([x,z],i)=>actor(x,z,navy,i+4))
const ball=new T.Mesh(new T.SphereGeometry(.14),new T.MeshBasicMaterial({color:0xfff9bf}))
scene.add(ball)
let s=newGame(),last=performance.now()
function press(){if(s.phase==='end')s=newGame();else action(s,0,'a')}
el('go').onclick=press
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)press()}}
function frame(now){
 tick(s,Math.min(.1,(now-last)/1000));last=now
 if(cam.aspect!==innerWidth/innerHeight){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false)}
 const p=s.phase,u=p==='pitch'?s.t/s.speed:0,f=p==='flight'?s.t/1.65:0
 bat.pose('bat',p==='pitch'&&s.swing!=null?Math.min(1,(s.t-s.swing)*5):f?1:0,now/1000)
 pitch.pose('pitch',p==='windup'?s.t*.85:p==='pitch'?Math.min(1,.72+u):0,now/1000)
 runners.forEach((r,i)=>{r.visible=!!(s.bases&(1<<i));r.pose('field',0,now/1000)})
 ball.visible=p==='pitch'||p==='flight'
 ball.position.set(-.45*(1-u),2.1-u*u,14.5*(u-1))
 if(f){
   const dist=f*(s.hit===4?83:s.hit===2?55:29)
   ball.position.set(Math.sin(s.angle)*dist,1+f*(1-f)*s.hit*12,-Math.cos(s.angle)*dist)
   cam.position.set(0,9,11);cam.lookAt(ball.position)
 }else{cam.position.set(.15,2.28,5);cam.lookAt(0,1.32,-9)}
 el('score').innerText='Away '+s.score[0]+'   /   '+s.outs+' Out   /   '+s.strikes+' Strike'
 el('hint').innerText=p==='end'?'Side retired':p==='result'?s.call:p==='set'?'Top 1':p
 el('pin').style.left=Math.min(98,u*78)+'%'
 el('go').innerText=(p==='set'?'Pitch':p==='end'?'Again':'Swing')+'   [Space]'
 renderer.render(scene,cam)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
