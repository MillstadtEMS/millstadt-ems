import * as T from './three.mjs'
import { maple, mural, hood, laneMarks, softShadow, livery, inlay } from './surfaces.mjs'
import { escortShots } from './physics.mjs'

const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
const lerp=(a,b,t)=>a+(b-a)*t
const step=(t)=>clamp(t)**2*(3-2*clamp(t))
const pitch=1.64
const vertexShader=`
varying vec3 n, v, p, w;
varying vec2 tex;
void main(){
  n = normalMatrix * normal;
  vec4 local=vec4(position,1.);
  #ifdef USE_INSTANCING
    local=instanceMatrix * local;
    n=normalMatrix*mat3(instanceMatrix)*normal;
  #endif
  w = (modelMatrix * local).xyz;
  vec4 view = modelViewMatrix * local;
  v = -view.xyz;
  p = position;
  tex = uv;
  gl_Position = projectionMatrix * view;
}`
function finish(body,light,params={}) {
  return new T.ShaderMaterial({uniforms:{...light,...params}, vertexShader,fragmentShader:`
  varying vec3 n, v, p, w;
  varying vec2 tex;
  uniform sampler2D paint;
  uniform sampler2D mirror;
  uniform vec2 size;
  uniform float lit, night, wave, oilEnd, gold, detail;
  vec3 beacon(float side) {
    return mix(vec3(1.,.078,.055)*(.83+.17*wave),vec3(.025,.53,1.)*(.83-.17*wave),side);
  }
  void main(){
    vec3 N=normalize(n), V=normalize(v);
    vec3 R=reflect(-V,N);
    float edge=max(0.,1.-abs(dot(N,V)));
    ${body}
  }`})
}
// The three sockets live in ball space. View-space ceiling strips and floor
// bounce stay fixed in the room while the markings roll with the rigid body.
function resin(light) {
  return finish(`
    vec3 u = normalize(p);
    vec2 st=vec2(.5+atan(u.x,u.z)/6.2831853,.5+asin(u.y)/3.141593);
    // Wrapped longitude has a discontinuous derivative across the rear
    // artwork. Pick the local gradient so the varnish stays seamless in spin.
    vec2 dx=dFdx(st),dy=dFdy(st);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 ink=textureGrad(paint,st,dx,dy).rgb;
    float d=min(min(distance(u,normalize(vec3(-.19,.95,.68))),distance(u,normalize(vec3(.19,.95,.68)))),distance(u,normalize(vec3(.05,.54,.86)))*.90);
    float high=max(dot(N,normalize(vec3(-.31,.57,1.))),0.);
    vec3 c=ink*(.4+.70*high);
    c+=vec3(.07,.09,.13)*smoothstep(.0,.22,R.y);
    vec3 sideLight=beacon(smoothstep(-.3,.3,N.x));
    c+=mix(vec3(.68,.83,.92),sideLight*1.55,night)*pow(edge,2.6)*.62;
    c+=mix(vec3(.35,.18,.061),sideLight*.54,night)*max(-N.y,0.)*(.55+.45*abs(N.x));
    vec2 uv=vec2(abs(R.x),R.y);
    float panel=(1.-smoothstep(.061,.091,abs(uv.x-.67)))*(1.-smoothstep(.29,.33,abs(uv.y-.61)));
    float bar=(1.-smoothstep(.026,.047,abs(uv.y-.72)))*(1.-smoothstep(.37,.42,uv.x));
    float tubes=(1.-smoothstep(.012,.028,abs(uv.y-.42)))*smoothstep(.66,.75,uv.x);
    float spec=pow(max(dot(R,normalize(vec3(-.7,.62,.42))),0.),54.);
    c+=mix(vec3(1.,.98,.91),sideLight,night)*(panel*.42+bar*.61+tubes*.66);
    c+=mix(vec3(1.,.99,.94),vec3(.71,.87,1.),night)*(spec*.69+bar*.23);
    c+=sideLight*night*smoothstep(.77,.98,abs(R.x))*.53;
    c*=mix(.46,1.,smoothstep(-1.0,-.76,N.y));
    float rim=smoothstep(.09,.11,d)*(1.-smoothstep(.11,.125,d));
    c=mix(vec3(.013,.016,.023)+vec3(.11,.12,.15)*smoothstep(.062,.107,d),c,smoothstep(.101,.119,d));
    c+=vec3(.34,.38,.40)*rim;
    gl_FragColor=vec4(c,1.);
  `,light,{paint:{value:null}})
}
function ceramic(light,brightness=1,gold=0){
  return finish(`
    float y=p.y+.147;
    float feather=clamp(fwidth(y)*.56,.0009,.006);
    float stripe=1.-smoothstep(.010-feather,.010+feather,abs(abs(y-.252)-.017));
    float diffuse=max(dot(N,normalize(vec3(-.38,.59,.84))),0.);
    vec3 ivory=mix(vec3(1.,.982,.925),vec3(.92,.96,1.),night);
    vec3 c=mix(ivory,vec3(1.,.675,.047),gold);
    c=mix(c,mix(vec3(.87,.042,.037),vec3(.16,.075,.019),gold),stripe);
    c*=.49+.50*diffuse+.12*max(-N.y,0.);
    vec3 edgeColor=mix(vec3(.45,.335,.22),beacon(smoothstep(-.18,.18,N.x)),night);
    c+=edgeColor*(.13+.33*night)*pow(edge,1.45);
    c+=night*edgeColor*.27*pow(abs(N.x),2.);
    float spec=pow(max(dot(R,normalize(vec3(-.63,.42,.74))),0.),45.);
    float strip=1.-smoothstep(.055,.14,abs(R.x-.77));
    c+=vec3(.64,.65,.71)*(.62*spec+.21*strip*max(R.z,0.));
    c+=gold*(vec3(.27,.18,.04)+vec3(.14,.22,.12)*strip+vec3(.32,.3,.25)*spec);
    c*=.55+.45*smoothstep(.0,.065,y);
    c*=mix(.52,1.,smoothstep(.002,.009,y));
    gl_FragColor=vec4(c*lit,1.);
  `,light,{lit:{value:brightness},gold:{value:gold}})
}
function lacquer(grain,mirror,size,light){
  // Low-resolution planar reflection, softened along the grain of the boards.
  return finish(`
    vec3 wood=texture2D(paint,vec2(tex.x,tex.y*3.)).rgb;
    vec2 st=gl_FragCoord.xy/size; st.y=1.-st.y;
    float oil=1.-smoothstep(oilEnd-1.,oilEnd+3.,-w.z+pow(abs(tex.x-.5)*2.,2.)*.55);
    st.y+=.014*(wood.r-.83);
    // The fast path needs neither the reflected scene nor its texture lookups.
    vec3 sheen;
    if(detail<.5){
      float pool=1.-smoothstep(.03,.21,abs(tex.x-.5));
      float lamp=pow(abs(cos(tex.y*12.56)),8.);
      sheen=mix(vec3(.17,.14,.12),vec3(1.,.96,.88),pool*(.21+lamp*.6));
      sheen*=mix(vec3(1.),vec3(.24,.28,.35),night);
    }else{
      vec2 j=vec2(.0009,.0058-.0021*oil);
      sheen=texture2D(mirror,st).rgb;
      if(detail>1.5) sheen=sheen*.46+(texture2D(mirror,st-j).rgb+texture2D(mirror,st+j).rgb)*.27;
    }
    float open=smoothstep(.0,.09,min(tex.x,1.-tex.x));
    float pit=smoothstep(.003,.1,1.-tex.y);
    float strip=pow(abs(cos(tex.y*12.56)),9.)*.09;
    float varnish=.168+edge*.12+.12*oil;
    vec3 c=wood*(.76+.24*open)*(.75+.25*pit)*(.99+strip);
    c=mix(c,sheen*vec3(1.14,1.09,1.),varnish*.63)+sheen*.15;
    if(night>.0){
      float side=smoothstep(.20,.8,tex.x);
      float rail=pow(abs(tex.x-.5)*2.,2.);
      float sweep=smoothstep(.0,1.,.5+.5*cos(w.z*.83+wave*(1.-side*2.)));
      vec3 pooled=wood*vec3(.18,.23,.34)*(1.+strip)+sheen*(.42+oil*.24);
      pooled+=beacon(side)*(.11+.48*rail)*(.74+.24*sweep)*(.57+wood.r*.53);
      c=mix(c,pooled,night);
    }
    gl_FragColor=vec4(c*lit,1.);
  `,light,{paint:{value:grain},mirror:{value:mirror},size:{value:size},lit:{value:1}})
}
function textured(canvas,srgb=true){
  const t=new T.CanvasTexture(canvas)
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.anisotropy=2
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
  const box=mesh(parent,new T.BoxGeometry(w,h,d),typeof color==='string'?flat(color):color,x,y,z)
  if(typeof color==='string')box.userData.fixedColor=color
  return box
}
function floor(parent,mat,x,y,z,w,h){
  const b=mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z)
  b.rotation.x=-Math.PI/2
  return b
}
// Collapse fixed room geometry once. Dynamic pins and balls remain separate.
function batchRoom(parent){
  const groups=new Map()
  for(const node of parent.children){
    if(!node.isMesh||node.isInstancedMesh)continue
    const kind=node.geometry.type
    if(kind!=='BoxGeometry'&&kind!=='PlaneGeometry'&&!node.material.vertexColors)continue
    const key=kind+':'+(node.userData.fixedColor??node.material.uuid)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(node)
  }
  for(const group of groups.values()){
    if(group.length<2)continue
    const base=group[0].geometry
    const geo=base.type==='BoxGeometry'?new T.BoxGeometry(1,1,1):
      base.type==='PlaneGeometry'?new T.PlaneGeometry(1,1):base
    const pack=new T.InstancedMesh(geo,group[0].material,group.length)
    const scale=new T.Matrix4(),matrix=new T.Matrix4()
    group.forEach((node,i)=>{
      node.updateMatrix()
      matrix.copy(node.matrix)
      if(geo!==base){
        const {width,height,depth=1}=node.geometry.parameters
        matrix.multiply(scale.makeScale(width,height,depth))
        node.geometry.dispose()
      }
      pack.setMatrixAt(i,matrix)
      parent.remove(node)
    })
    parent.add(pack)
  }
}
function architecture(scene,lanes,rack,target,size,logo,light) {
  const grain=textured(maple(),false)
  grain.wrapT=T.RepeatWrapping
  const deck=lacquer(grain,target.texture,size,light),side=lacquer(grain,target.texture,size,light)
  side.uniforms.lit.value=.69
  const marks=face(laneMarks(),true)
  const painting=face(mural(logo))
  const medallion=face(inlay(logo),true)
  floor(lanes,medallion,0,.001,-6.92,.68,4.13)
  const dark=ceramic(light,.65)
  // Cull distant racks independently. A neighbor occupies only a few pixels.
  const farPins=pinShape(9,true),placement=new T.Matrix4()
  const graphite=flat('#1a2222'),trim=flat('#a1784e'),bulb=flat('#ffe7bb')
  const ceiling=flat('#fff4d0')
  const edge=[flat('#ffe7bb'),flat('#ffe7bb')]
  const center=flat('#ece0bb')
  const shades=[]
  // Recessed light bars behind a frosted diffuser at each lane entrance.
  const lighting=[0,1].map(s=>{
    const mat=finish(`
      vec3 cold=beacon(lit);
      float l=abs(tex.y-.5)*2.;
      float bloom=pow(1.-l,3.);
      float center=1.-smoothstep(.048,.126,l);
      gl_FragColor=vec4((cold*bloom+vec3(.57)*center)*night,1.);
    `,light,{lit:{value:s}})
    mat.transparent=true
    mat.blending=T.AdditiveBlending
    mat.depthWrite=false
    return mat
  })
  const glow=new T.Group()
  scene.add(glow)
  // Recessed, curved channels with a satin-metal highlight along both lips.
  const pos=[],col=[]
  for(let i=0;i<12;i++){
    for(const [j,z] of [[0,3],[1,3],[0,-19.5],[0,-19.5],[1,3],[1,-19.5]]){
      const t=Math.PI*(i+j)/12
      pos.push(.111*Math.cos(t),-.006-.093*Math.sin(t),z)
      const strength=.025+.104*Math.cos(3*t)**6+.32*Math.cos(t)**22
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
    const r=Number(a>0)
    for(const s of [-1,1]) block(scene,a+s*.052,.037,-8,.009,.005,22.7,Math.abs(a)<1?edge[r]:trim)
    if(Math.abs(a)<1)floor(glow,lighting[r],a,.043,-8,22.7,.14).rotation.set(-Math.PI/2,0,Math.PI/2)
    block(scene,a,.28,-19.015,.17,.69,1.54,graphite)
    block(scene,a,.28,-18.236,.101,.55,.01,'#36393a')
    const fascia=face(hood(39+i))
    if(i)shades.push(fascia)
    mesh(scene,new T.PlaneGeometry(pitch,.257),fascia,x,.723,-18.04)
    if(i){
      const neighbors=new T.InstancedMesh(farPins,dark,rack.length)
      neighbors.position.x=x
      rack.forEach((p,j)=>neighbors.setMatrixAt(j,placement.makeTranslation(p.x,.147,p.z)))
      scene.add(neighbors)
    }
    for(const s of [-1,1]){
      mesh(glow,new T.PlaneGeometry(.79,.18),lighting[Number(x+s*.4>0)],x+s*.4,.586,-18.028)
    }
  }
  for(let i=-1;i<=1;i++)mesh(scene,new T.PlaneGeometry(pitch*5,1.0),painting,i*pitch*5,1.385,-18.14)
  block(scene,0,.86,-18.05,23,.029,.02,bulb)
  block(scene,0,.886,-18.05,23,.018,.02,'#db732d')
  block(scene,0,1.918,-18.05,23,.041,.04,trim)
  block(scene,0,.588,-18.11,23,.028,.04,center)
  for(const s of [-1,1])mesh(glow,new T.PlaneGeometry(11.5,.43),lighting[Number(s>0)],s*5.75,.855,-18.025)
  block(scene,0,1,-20,24,5,.21,'#111417')
  block(scene,0,2.75,-7,25,1.30,32,'#201f21')
  for(let i=-8;i<=8;i++){
    const x=i*pitch
    block(scene,x+.82,2.087,-6,.072,.04,25,graphite)
    for(let z=-15;z<=3;z+=4.6){
      block(scene,x,2.084,z,.27,.035,2.64,'#564735')
      block(scene,x,2.054,z,.215,.03,2.58,ceiling)
    }
  }
  for(const parent of [scene,glow,lanes])batchRoom(parent)
  let last
  return night=>{
    if(last===night)return
    last=night
    glow.visible=night
    painting.color.set(night?'#8aaee1':'#ffffff')
    medallion.color.set(night?'#b0cde9':'#ffffff')
    for(const m of shades)m.color.set(night?'#709bd0':'#d5d8db')
    chrome.color.set(night?'#455a88':'#ffffff')
    trim.color.set(night?'#2d4775':'#a1784e')
    ceiling.color.set(night?'#5778ab':'#fff4d0')
    center.color.set(night?'#26142e':'#ece0bb')
    bulb.color.set(night?'#162856':'#ffe7bb')
    edge[0].color.set(night?'#ff3129':'#ffe7bb')
    edge[1].color.set(night?'#21b9ff':'#ffe7bb')
    dark.uniforms.lit.value=night ? .34 : .65
  }
}
function pinShape(detail,simple=false){
  const pairs=[[0,0],[.025,0],[.028,.003],[.03,.014],[.038,.034],[.05,.065],[.058,.096],[.0605,.113],[.0604,.13],[.057,.151],[.05,.172],[.037,.203],[.029,.229],[.024,.25],[.023,.266],[.025,.286],[.031,.304],[.034,.32],[.033,.335],[.028,.354],[.023,.365],[.016,.374],[.009,.379],[0,.381]]
  const profile=simple?[0,3,5,7,10,12,14,17,19,21,23].map(i=>pairs[i]):pairs
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y-.147)),detail)
}

export async function makeLane(canvas, fullRack) {
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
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
  const light={detail:{value:2},night:{value:0},wave:{value:0},oilEnd:{value:10.52}}
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const lights=architecture(scene,lanes,fullRack(),target,size,logo,light)
  const designs=[0,1,2].map(i=>{
    const map=textured(livery(i,logo),false)
    map.wrapS=T.RepeatWrapping
    return map
  })
  const sphere=new T.SphereGeometry(.1085,44,30)
  const shape=pinShape(24),shade=face(softShadow(),true)
  const axis=new T.Vector3()
  const glaze=[1,.93,.86,.83].map(v=>ceramic(light,v))
  const gold=ceramic(light,1,1)
  const tag=new T.BufferGeometry()
  tag.setAttribute('position',new T.Float32BufferAttribute([-.041,.05,0,0,0,0,.041,.05,0],3))
  const amber=flat('#ffca35')
  shade.depthWrite=false
  const pins=fullRack().map(({id})=>({
    body:mesh(scene,shape,glaze[0]),shadow:floor(lanes,shade,0,.002,0,.243,.224),
    normal:glaze[id===1?0:id<=3?1:id<=6?2:3],flag:mesh(lanes,tag,amber)
  }))
  const dot=new T.SphereGeometry(.0105,10,7),landing=new T.SphereGeometry(.033,18,12)
  const trackMatrix=new T.Matrix4()
  const fleet=['#fffbe8','#ff7c50','#58ddff'].map(tint=>{
    const guide=new T.Group()
    lanes.add(guide)
    const path=new T.InstancedMesh(dot,flat(tint),24)
    path.frustumCulled=false
    guide.add(path)
    return {
      body:mesh(scene,sphere,resin(light)),shadow:floor(lanes,shade,0,.003,0,.41,.33),
      guide,path,marker:mesh(guide,landing,flat('#ffb510')),tint
    }
  })
  const ball=fleet[0].body
  function trajectory({path,marker,tint},input,aiming,primary){
    let outside=0
    path.count=0
    for(let i=0;i<24;i++){
      const d=.55+16.38*(i/24)**1.55
      const spot=aiming(input,d)
      if(Math.abs(spot)>.527){outside=Math.sign(spot);break}
      const r=(.78+d*.055)*(primary?1:.77)
      trackMatrix.makeScale(r,r,r).setPosition(spot,.014,-d)
      path.setMatrixAt(i,trackMatrix)
      path.count++
    }
    path.instanceMatrix.needsUpdate=true
    const aim=outside?outside*.635:aiming(input,18.288)
    marker.position.set(clamp(aim,-.635,.635),.045,-17.60)
    marker.material.color.set(Math.abs(aim)>.527?'#ef3621':primary?'#ffb510':tint)
  }
  let height,width,requested=2,level=2
  let samples=0,late=0,veryLate=0
  // Downshift once when a run of late frames indicates sustained pressure.
  // Keep the level for this session to avoid repeatedly rebuilding buffers.
  function sample(ms){
    if(!requested||!level||ms<=0)return
    samples++
    if(ms>24)late++
    if(ms>39)veryLate++
    if(veryLate>=3||samples>=15){
      const next=veryLate>=3?0:late>=7?Math.max(0,level-1):level
      samples=late=veryLate=0
      if(next!==level){level=next;resize()}
    }
  }
  function quality(smooth){
    requested=smooth?0:2
    level=requested;samples=late=veryLate=0
    resize()
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight
    if(!width||!height)return
    const budget=[315000,595000,1120000][level]
    const scale=Math.min(window.devicePixelRatio||1,[1,1.12,1.5][level],Math.sqrt(budget/(width*height)))
    renderer.setDrawingBufferSize(width,height,scale)
    renderer.getDrawingBufferSize(size)
    light.detail.value=level
    const mirror=level===2?.30:.21
    if(level)target.setSize(Math.ceil(size.x*mirror),Math.ceil(size.y*mirror))
    camera.aspect=width/height
  }
  function draw({shot,sim,rack,ballId=0,aiming,zoom=0,night=false,targets=[],oil=shot.oil}){
    if(height!==canvas.clientHeight||width!==canvas.clientWidth)resize()
    if(!height||!width)return
    const {x,convoy}=shot
    const b=sim?.ball,seconds=sim?.time||0
    const impact=sim?.impactTime==null?0:seconds-sim.impactTime
    const still=reduced?.matches
    lights(night)
    light.night.value=night?1:0
    light.wave.value=still?0:Math.sin(2.46*seconds)
    light.oilEnd.value=oil==='short'?8.58:oil==='long'?12.5:oil==='dry'?5.15:10.52
    const escorts=convoy?escortShots(shot):[]
    for(let i=0;i<fleet.length;i++){
      const unit=fleet[i]
      const {body,shadow,guide}=unit
      const launch=i===0?shot:escorts[i-1],motion=i===0?b:sim?.escorts?.[i-1]
      body.visible=!!launch&&(!motion||motion.z>-19.67)
      shadow.visible=body.visible&&(motion?.y??.1085)>.01
      guide.visible=!!launch&&!!aiming
      if(!body.visible)continue
      body.material.uniforms.paint.value=designs[(ballId+i)%3]
      body.position.set(motion?.x??launch.x,motion?.y??.1085,motion?.z??0)
      if(motion)body.quaternion.fromArray(motion.q)
      else body.rotation.set(-.075,0,0)
      shadow.position.set(body.position.x,.003,body.position.z+.018)
      if(guide.visible)trajectory(unit,launch,aiming,i===0)
    }
    for(const q of pins)q.body.visible=q.shadow.visible=q.flag.visible=false
    for(const pin of sim?.pins??rack){
      const {body,shadow,normal,flag}=pins[pin.id-1]
      if(pin.z<-19.65||pin.y<-.22)continue
      const marked=targets?.includes(pin.id)
      body.material=marked?gold:normal
      body.visible=true
      body.position.set(pin.x,pin.y??.147,pin.z)
      if(pin.q)body.quaternion.fromArray(pin.q)
      else body.rotation.set(0,0,0)
      shadow.visible=body.position.y<.31
      // The world-space ellipse lengthens and turns with a falling pin.
      axis.set(0,1,0).applyQuaternion(body.quaternion)
      shadow.position.set(pin.x+axis.x*.043,.002,pin.z+axis.z*.043)
      shadow.rotation.z=Math.atan2(-axis.z,axis.x)
      shadow.scale.x=.87+1.25*Math.hypot(axis.x,axis.z)
      flag.visible=marked&&!!aiming&&targets.length<5
      if(flag.visible)flag.position.set(pin.x,.419,pin.z)
    }
    // The tracking shot starts at hand level, sweeps across a lane board,
    // then cranes up to see through the pocket. Derive motion from the
    // physics clock so spectators, slow motion and replays get the same shot.
    const aspect=camera.aspect
    const narrow=step((1.35-aspect)/.78)
    const focal=lerp(4.92,3.82,narrow)
    const tilt=lerp(.030,.026,narrow)
    const d=Math.max(lerp(4.26,3.48,narrow),convoy?focal*1.055/aspect:0)
    const startY=.1085+d*Math.tan(tilt+Math.atan(.238/focal))
    const follow=clamp(sim?.travel??-(b?.z??0),0,18.35)
    const track=step(follow/16.45)
    const close=step((follow-10.7)/7.35)
    const settle=still?0:step(impact/.68)
    const side=shot.hook<0?-1:1
    const sweep=still?0:side*Math.sin(Math.PI*track)*(.31-.21*narrow)
    // Pan around the headpin on wide side releases. Reserve enough of
    // the phone viewport for the near edge of the sphere (or convoy).
    const margin=Math.max(0,aspect*.48-.112*focal/d)
    const offset=convoy?0:clamp(x*(.65-.44*narrow)*focal/d,-margin,margin)
    const startX=(x-offset*d/focal)*(1+d/18.288)
    const cx=lerp(startX,.48*(b?.x??x),track)*(1-close)+sweep+side*settle*.125
    const back=lerp(d,convoy?3.58:3.18,track)
    const cy=lerp(startY,.87+.14*settle,close)+.065*track+.068*zoom
    const stop=-14.21-zoom*.28-settle*.125,lead=back-follow-stop
    const cz=stop+(lead+Math.sqrt(lead*lead+.6))*.5
    const yaw=Math.atan((sweep+side*settle*.125)/lerp(back+2,4,close)+startX*(1-track)/(d+18.288))
    const angle=lerp(tilt,.171+zoom*.018+.033*settle,close)+.011*track
    const deckFocal=Math.min(2.84,aspect*2.49)*(1+.04*settle)
    const lens=lerp(focal,deckFocal,track)
    camera.fov=2*Math.atan(.5/lens)*180/Math.PI
    camera.updateProjectionMatrix()
    if(!sim){
      const projected=.5+offset/aspect
      canvas.parentElement.style.setProperty('--ball-x',clamp(projected,.22,.78)*100+'%')
    }
    if(level){
      camera.position.set(cx,-cy,cz);camera.rotation.set(angle,yaw,0,'YXZ')
      lanes.visible=false
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      renderer.setRenderTarget(null)
      lanes.visible=true
    }
    camera.position.set(cx,cy,cz);camera.rotation.set(-angle,yaw,0,'YXZ')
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
  return {draw,swatches,sample,quality,dispose(){target.dispose();renderer.dispose()}}
}
