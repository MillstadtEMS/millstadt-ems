import * as T from './three.mjs'
import { maple, mural, hood, laneMarks, softShadow, livery } from './surfaces.mjs'

const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
const lerp=(a,b,t)=>a+(b-a)*t
const step=(t)=>clamp(t)**2*(3-2*clamp(t))
const pitch=1.64
const vertexShader=`
varying vec3 n, v, p;
varying vec2 tex;
void main(){
  n = normalMatrix * normal;
  vec4 view = modelViewMatrix * vec4(position,1.);
  v = -view.xyz;
  p = position;
  tex = uv;
  gl_Position = projectionMatrix * view;
}`
function finish(body,uniforms={}) {
  return new T.ShaderMaterial({uniforms, vertexShader,fragmentShader:`
  varying vec3 n, v, p;
  varying vec2 tex;
  uniform sampler2D paint;
  uniform sampler2D mirror;
  uniform vec2 size;
  uniform float lit;
  void main(){
    vec3 N=normalize(n), V=normalize(v);
    vec3 R=reflect(-V,N);
    float edge=1.-abs(dot(N,V));
    ${body}
  }`})
}
// The three sockets live in ball space. View-space ceiling strips and floor
// bounce stay fixed in the room while the markings roll with the rigid body.
function resin() {
  return finish(`
    vec3 u = normalize(p);
    vec2 st=vec2(.5+atan(u.x,u.z)/6.2831853,.5+asin(u.y)/3.141593);
    vec3 ink=texture2D(paint,st).rgb;
    float d=min(min(distance(u,normalize(vec3(-.19,.95,.68))),distance(u,normalize(vec3(.19,.95,.68)))),distance(u,normalize(vec3(.05,.54,.86)))*.90);
    float high=max(dot(N,normalize(vec3(-.36,.63,1.))),0.);
    vec3 c=ink*(.44+.69*high)+vec3(.19,.10,.025)*pow(max(-N.y,0.),3.);
    c+=vec3(.08,.1,.115)*smoothstep(.0,.22,R.y);
    c+=vec3(.76,.85,.96)*pow(edge,3.)*.63;
    vec2 uv=vec2(abs(R.x),R.y);
    float panel=(1.-smoothstep(.061,.091,abs(uv.x-.67)))*(1.-smoothstep(.29,.33,abs(uv.y-.61)));
    float bar=(1.-smoothstep(.026,.047,abs(uv.y-.72)))*(1.-smoothstep(.37,.42,uv.x));
    c+=vec3(1.,.98,.91)*(panel*.39+bar*.66+pow(max(dot(R,normalize(vec3(-.7,.62,.42))),0.),38.)*.55);
    c+=vec3(.7,.38,.12)*smoothstep(.97,1.,-R.y)*.42;
    c=mix(vec3(.021,.02,.018)+vec3(.09,.10,.12)*smoothstep(.063,.117,d),c,smoothstep(.098,.115,d));
    c+=vec3(.55)*smoothstep(.105,.12,d)*(1.-smoothstep(.12,.13,d));
    gl_FragColor=vec4(c,1.);
  `,{paint:{value:null}})
}
function ceramic(){
  return finish(`
    float y=p.y+.147;
    float stripe=step(.225,y)-step(.246,y)+step(.259,y)-step(.280,y);
    vec3 c=mix(vec3(1.,.98,.93),vec3(.96,.079,.055),stripe);
    c*=.58+.56*max(dot(N,normalize(vec3(-.38,.53,.86))),0.);
    c+=vec3(.31,.24,.17)*pow(edge,2.)+.36*pow(max(dot(R,normalize(vec3(-.63,.4,.75))),0.),32.);
    c*=.71+.29*smoothstep(.0,.08,y);
    gl_FragColor=vec4(c*lit,1.);
  `,{lit:{value:1}})
}
function lacquer(grain,mirror,size){
  // Low-resolution planar reflection, softened along the grain of the boards.
  return finish(`
    vec3 wood=texture2D(paint,vec2(tex.x,tex.y*3.)).rgb;
    vec2 st=gl_FragCoord.xy/size; st.y=1.-st.y;
    st.y+=.018*(wood.r-.83);
    vec3 sheen=texture2D(mirror,st).rgb*.28;
    for(int i=1;i<4;i++) {
      vec2 j=vec2(.0008,.0035)*float(i);
      sheen+=(texture2D(mirror,st-j).rgb+texture2D(mirror,st+j).rgb)*.12;
    }
    float open=smoothstep(.0,.09,min(tex.x,1.-tex.x));
    float pit=smoothstep(.003,.1,1.-tex.y);
    float strip=pow(abs(cos(tex.y*12.56)),9.)*.09;
    float varnish=.24+edge*.14;
    vec3 c=wood*(.76+.24*open)*(.75+.25*pit)*(.99+strip);
    c=mix(c,sheen*vec3(1.14,1.09,1.),varnish*.65)+sheen*.13;
    gl_FragColor=vec4(c*lit,1.);
  `,{paint:{value:grain},mirror:{value:mirror},size:{value:size},lit:{value:1}})
}
function textured(canvas,srgb=true){
  const t=new T.CanvasTexture(canvas)
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}
const flat=(color)=>new T.MeshBasicMaterial({color})
const face=(canvas,transparent=false)=>new T.MeshBasicMaterial({map:textured(canvas),transparent})
function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z);parent.add(m)
  return m
}
function block(parent,x,y,z,w,h,d,color){
  return mesh(parent,new T.BoxGeometry(w,h,d),typeof color==='string'?flat(color):color,x,y,z)
}
function floor(parent,mat,x,y,z,w,h){
  const b=mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z)
  b.rotation.x=-Math.PI/2
  return b
}
function architecture(scene,lanes,rack,target,size) {
  const grain=textured(maple(),false)
  grain.wrapT=T.RepeatWrapping
  const deck=lacquer(grain,target.texture,size),side=lacquer(grain,target.texture,size)
  side.uniforms.lit.value=.71
  const marks=face(laneMarks(),true)
  const painting=face(mural())
  const unlit=ceramic();unlit.uniforms.lit.value=.72
  const geo=pinShape(12)
  const graphite=flat('#1a2222'),trim=flat('#a1784e'),light=flat('#ffe7bb')
  // Recessed, curved channels with a satin-metal highlight along both lips.
  const pos=[],col=[]
  for(let i=0;i<12;i++){
    for(const [j,z] of [[0,3],[1,3],[0,-19.5],[0,-19.5],[1,3],[1,-19.5]]){
      const t=Math.PI*(i+j)/12
      pos.push(.111*Math.cos(t),-.006-.093*Math.sin(t),z)
      const strength=.065+.115*Math.cos(3*t)**6+.28*Math.cos(t)**22
      col.push(strength*.87,strength*.96,strength)
    }
  }
  const channel=new T.BufferGeometry()
  channel.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  channel.setAttribute('color',new T.Float32BufferAttribute(col,3))
  const chrome=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  for(let i=-6;i<=6;i++){
    const x=i*pitch
    floor(lanes,i?side:deck,x,0,-8.2,1.054,22.6)
    floor(lanes,marks,x,.001,-3.32,1.054,4.1)
    for(const s of [-1,1]) mesh(scene,channel,chrome,x+s*.638,0,0)
    const a=x+.82
    block(scene,a,-.022,-8,.144,.099,22.7,graphite)
    block(scene,a,.029,-8,.117,.008,22.7,'#49332b')
    block(scene,a,.035,-8,.08,.006,22.7,'#231f1e')
    for(const s of [-1,1]) block(scene,a+s*.052,.037,-8,.009,.005,22.7,Math.abs(a)<1?light:trim)
    block(scene,a,.28,-19.015,.17,.69,1.54,graphite)
    block(scene,a,.28,-18.236,.101,.55,.01,'#36393a')
    mesh(scene,new T.PlaneGeometry(pitch,.257),face(hood(39+i)),x,.723,-18.04)
    if(i) for(const p of rack)mesh(scene,geo,unlit,x+p.x,.147,p.z)
  }
  for(let i=-1;i<=1;i++)mesh(scene,new T.PlaneGeometry(pitch*5,1.0),painting,i*pitch*5,1.385,-18.14)
  block(scene,0,.86,-18.05,23,.029,.02,light)
  block(scene,0,.886,-18.05,23,.018,.02,'#db732d')
  block(scene,0,1.918,-18.05,23,.041,.04,trim)
  block(scene,0,.588,-18.11,23,.028,.04,'#ece0bb')
  block(scene,0,1,-20,24,5,.21,'#111417')
  block(scene,0,2.75,-7,25,1.30,32,'#201f21')
  for(let i=-8;i<=8;i++){
    const x=i*pitch
    block(scene,x+.82,2.087,-6,.072,.04,25,graphite)
    for(let z=-15;z<=3;z+=4.6){
      block(scene,x,2.084,z,.27,.035,2.64,'#564735')
      block(scene,x,2.054,z,.215,.03,2.58,'#fff4d0')
    }
  }
}
function pinShape(detail){
  const pairs=[[0,0],[.025,0],[.028,.003],[.03,.014],[.038,.034],[.05,.065],[.058,.096],[.0605,.113],[.0604,.13],[.057,.151],[.05,.172],[.037,.203],[.029,.229],[.024,.25],[.023,.266],[.025,.286],[.031,.304],[.034,.32],[.033,.335],[.028,.354],[.023,.365],[.016,.374],[.009,.379],[0,.381]]
  return new T.LatheGeometry(pairs.map(([r,y])=>new T.Vector2(r,y-.147)),detail)
}

export async function makeLane(canvas, fullRack) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  const logo=new Image()
  logo.src='./ems.png'
  // Missing typefaces should never prevent play on a patchy network.
  await Promise.allSettled([logo.decode(),...['360px Script','700 95px Condensed',
    'italic 800 67px Condensed'].map(font=>document.fonts.load(font))])
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(18,1,.03,48)
  scene.background=new T.Color('#100f11')
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(640,384)
  target.texture.colorSpace=T.SRGBColorSpace
  const lanes=new T.Group()
  scene.add(lanes)
  architecture(scene,lanes,fullRack(),target,size)
  const designs=[0,1,2].map(i=>textured(livery(i,logo),false))
  const ball=mesh(scene,new T.SphereGeometry(.1085,64,48),resin())
  const shape=pinShape(32),glaze=ceramic(),shade=face(softShadow(),true)
  shade.depthWrite=false
  const pins=fullRack().map(()=>({body:mesh(scene,shape,glaze),shadow:floor(lanes,shade,0,.002,0,.243,.224)}))
  const contact=floor(lanes,shade,0,.003,0,.44,.31)
  const guide=new T.Group()
  lanes.add(guide)
  const white=flat('#fffce1')
  const dots=Array.from({length:24},()=>mesh(guide,new T.SphereGeometry(.011,10,7),white))
  const marker=mesh(guide,new T.SphereGeometry(.032,18,12),flat('#ffb510'))
  const m2=mesh(guide,new T.SphereGeometry(.018,14,10),white)
  let height,width
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt(2650000/(width*height))))
    renderer.setSize(width,height,false)
    renderer.getDrawingBufferSize(size)
    target.setSize(Math.ceil(size.x*.42),Math.ceil(size.y*.42))
    camera.aspect=width/height
  }
  function draw({shot,sim,rack,ballId,aiming,zoom=0}){
    if(height!==canvas.clientHeight||width!==canvas.clientWidth)resize()
    if(!height||!width)return
    const {x}=shot
    ball.material.uniforms.paint.value=designs[ballId]
    const b=sim?.ball
    ball.visible=!b||b.z>-19.67
    ball.position.set(b?.x??x,b?.y??.1085,b?.z??0)
    if(b)ball.quaternion.fromArray(b.q)
    else ball.rotation.set(-.075,0,0)
    contact.visible=ball.visible&&ball.position.y>.01
    contact.position.set(ball.position.x,.003,ball.position.z+.025)
    for(const q of pins)q.body.visible=q.shadow.visible=false
    for(const pin of sim?.pins??rack){
      const {body,shadow}=pins[pin.id-1]
      if(pin.z<-19.65||pin.y<-.22)continue
      body.visible=true
      body.position.set(pin.x,pin.y??.147,pin.z)
      if(pin.q)body.quaternion.fromArray(pin.q)
      else body.rotation.set(0,0,0)
      shadow.visible=body.position.y<.31
      shadow.position.set(pin.x,.002,pin.z)
    }
    guide.visible=!!aiming
    if(aiming){
      for(let i=0;i<dots.length;i++){
        const d=.55+15.65*(i/dots.length)**1.58
        const spot=aiming(shot,d)
        dots[i].position.set(spot,.014,-d)
        dots[i].visible=Math.abs(spot)<.534
        dots[i].scale.setScalar(.8+d*.058)
      }
      const aim=aiming(shot,18.288)
      marker.position.set(clamp(aim,-.635,.635),.047,-17.60)
      marker.material.color.set(Math.abs(aim)>.53?'#ef3621':'#ffb510')
      m2.position.copy(marker.position);m2.position.z+=.026
    }
    const narrow=step((1.35-camera.aspect)/.78)
    const focal=lerp(4.95,3.82,narrow)
    const d=lerp(4.26,3.48,narrow)
    const follow=clamp(-(b?.z??0),0,18.4)
    const track=step(follow/16.6)
    const close=step((follow-10)/7.8)
    const tilt=lerp(.030,.038,narrow)
    const cx=lerp(x*(.35+narrow*.36),.29*(b?.x??x),track)*(1-close)
    const cy=lerp(.439,.86,track)+.075*zoom
    // Ease the tracking camera into its pin-deck stop without overtaking the ball.
    const stop=-13.9-zoom*.54, lead=d-follow-stop
    const cz=stop+(lead+Math.sqrt(lead*lead+.24))*.5
    const angle=lerp(tilt,.139+zoom*.018,close)
    camera.fov=2*Math.atan(.5/lerp(focal,lerp(2.56,1.72,narrow),track))*180/Math.PI
    camera.updateProjectionMatrix()
    if(!sim){
      // Follow the ball with its aim buttons, including on a narrow phone.
      const projected=.5+(x-cx)*focal/(d*camera.aspect)
      canvas.parentElement.style.setProperty('--ball-x',clamp(projected,.22,.78)*100+'%')
    }
    camera.position.set(cx,-cy,cz);camera.rotation.set(angle,0,0)
    lanes.visible=false
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    lanes.visible=true
    camera.position.y=cy;camera.rotation.x=-angle
    renderer.render(scene,camera)
  }

  // Use the actual spherical shader for the three selection thumbnails.
  function swatches(elements){
    const iconScene=new T.Scene(),lens=new T.PerspectiveCamera(34,1,.02,2)
    const icon=mesh(iconScene,ball.geometry,ball.material)
    icon.rotation.x=-.08
    lens.position.z=.378
    renderer.setSize(160,160,false)
    for(const [i,el] of elements.entries()){
      icon.material.uniforms.paint.value=designs[i]
      renderer.render(iconScene,lens)
      el.getContext('2d').drawImage(canvas,0,0,el.width,el.height)
    }
    resize()
  }
  return {draw,swatches,dispose(){target.dispose();renderer.dispose()}}
}
