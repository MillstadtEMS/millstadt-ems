import * as T from 'three';
import {clamp,mix,smooth} from './course.js';
import {simulate,recommend,ideal} from './physics.js';

const TAU=2*Math.PI;
const distances=[35,51,63], radii=[2.91,2.53,2.21,1.81,1.51];
const gold=[0x8a4212,0xed730e,0xffaf0c,0xffdf2e,0xfffdb6];
const aqua=[0x064c6b,0x008bac,0x06c5bd,0x32ffe2,0xcbffff];

// All first three lanes use the ordinary club. Aim into the crosswind on
// lane four. The finale follows each responder's own special, including
// its different launch speed, curvature, wind immunity or height.
export function laneAim(index,windX=0){
  const against=windX===0?0:-Math.sign(windX)*(2+Math.min(2,Math.abs(windX)*.25));
  return [0,-4,4,against,0][index]*Math.PI/180;
}
export function landingBonus(shot){
  if(shot.lost)return 0;
  if(shot.sunk)return 100;
  return Math.max(0,100-5*Math.ceil(shot.remaining));
}

function crossing(a,b,d){
  const u=(d-a.d)/(b.d-a.d);
  return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),d};
}

// Build a closed, faceted bevel. The trim and enamel share a draw call
// with the raised five-point stars. The inside of the rim is the hit plane.
function rimGeometry(palette){
  const pos=[],rgb=[],idx=[];
  function vertex(x,y,z,col){
    pos.push(x,y,z);
    const {r,g,b}=new T.Color(col);rgb.push(r,g,b);
    return pos.length/3-1;
  }
  const rows=[
    [1,-.04,0],[1,.04,0],[1.018,.079,2],[1.044,.104,3],
    [1.067,.112,4],[1.108,.112,4],[1.133,.103,3],
    [1.16,.082,2],[1.182,.052,1],[1.196,.041,0],
    [1.196,-.041,0],[1.16,-.085,1],[1.06,-.085,2],
  ];
  const n=72;
  for(let i=0;i<n;i++){
    const a=TAU*i/n;
    for(const [r,z,c] of rows){
      const color=new T.Color(palette[c]).multiplyScalar(1+.23*Math.sin(a-.32));
      vertex(r*Math.cos(a),r*Math.sin(a),z,color);
    }
    for(let j=0;j<rows.length;j++){
      const l=i*rows.length, m=((i+1)%n)*rows.length, k=(j+1)%rows.length;
      idx.push(l+j,l+k,m+j,m+j,l+k,m+k);
    }
  }
  function gem(cx,cy,rad,base,top,edge){
    const center=vertex(cx,cy,top,0xfffdcd);
    for(let i=0;i<10;i++){
      let a=TAU*i/10, len=rad*(i%2?.51:1);
      vertex(cx+len*Math.sin(a),cy+len*Math.cos(a),base,edge);
      const current=center+1+i, next=center+1+(i+1)%10;
      idx.push(center,next,current);
    }
  }
  for(let i=0;i<4;i++){
    const x=Math.cos(i*TAU/4)*1.096,y=Math.sin(i*TAU/4)*1.096;
    gem(x,y,.232,.117,.133,0x713606);
    gem(x,y,.178,.135,.222,0xffb509);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);
  return g;
}

function haloMaterial(color){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{shade:{value:new T.Color(color)},time:{value:0},intensity:{value:1}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float time;
      uniform float intensity;
      uniform vec3 shade;
      void main(){
        float edge=abs(length(p)-1.098);
        float haze=1.-smoothstep(.0,.45,edge);
        vec2 spot=p-1.08*vec2(cos(time),sin(time));
        float ray=pow(max(0.,1.-abs(spot.x)*25.),3.)+pow(max(0.,1.-abs(spot.y)*25.),3.);
        float shine=(ray+.55)*(1.-smoothstep(.02,.44,length(spot)));
        gl_FragColor=vec4(mix(shade,vec3(1.),clamp(shine,0.,1.)),intensity*(haze*haze*.39+shine));
        #include <colorspace_fragment>
      }`
  });
}

// Lens-shaped four-point glitter, solid enough to remain visible against
// the sky. Instances switch from a lazy orbit to a forward burst on a hit.
function twinkle(){
  let p=[0,0,.14],idx=[];
  for(let i=0;i<8;i++){
    const angle=i*TAU/8, r=i%2?.24:1;
    p.push(r*Math.sin(angle)*.73,r*Math.cos(angle),0);
    idx.push(0,1+(i+1)%8,1+i);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);
  return geo;
}

function makeGate(group,art,glow,stars,i){
  const palette=i===2?aqua:gold;
  const anchor=new T.Group(),wheel=new T.Group();
  group.add(anchor);anchor.add(wheel);
  const rim=new T.Mesh(art,new T.MeshBasicMaterial({
    vertexColors:true,fog:false,side:T.DoubleSide,transparent:true,depthWrite:true,forceSinglePass:true
  }));
  const halo=new T.Mesh(glow,haloMaterial(palette[2]));
  halo.position.z=.138;
  wheel.add(rim,halo);
  const spark=new T.InstancedMesh(stars,new T.MeshBasicMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,fog:false,forceSinglePass:true
  }),22);
  spark.frustumCulled=false;
  spark.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for(let j=0;j<22;j++)spark.setColorAt(j,new T.Color([palette[3],0xffffff,0xfff66c,0xffffff][j%4]));
  anchor.add(spark);
  const node=new T.Object3D();
  let center,radius,passedAt,hit;
  function place(pt,r){
    center=pt;radius=r;passedAt=null;hit=false;
    anchor.position.set(pt.x,pt.y+.092,-pt.d);
    anchor.visible=true;anchor.scale.setScalar(radius);
    wheel.scale.setScalar(1);rim.material.opacity=1;halo.material.uniforms.intensity.value=1;spark.count=0;
  }
  function check(a,b,t){
    if(passedAt!==null||a.d>=center.d||b.d<center.d)return false;
    passedAt=t;
    const v=crossing(a,b,center.d);
    hit=Math.hypot(v.x-center.x,v.y-center.y)<=radius;
    return hit;
  }
  function update(t){
    if(!anchor.visible)return;
    const passed=passedAt!==null;
    const dt=passed?Math.max(0,t-passedAt):0;
    if(passed&&dt>(hit?.60:.18)){anchor.visible=false;return}
    const vanish=smooth(0,hit?.27:.17,dt);
    wheel.rotation.z=t*(i===1?-.36:.36)+i*.41;
    wheel.scale.setScalar(1+(hit?.36:-.2)*vanish);
    rim.material.opacity=1-vanish;
    halo.material.uniforms.time.value=t*1.67+i*2;
    halo.material.uniforms.intensity.value=(1-vanish)*(hit?2.65:1.);
    const k=clamp(dt/.6);
    spark.count=passed?(hit?22:0):6;
    spark.material.opacity=1-smooth(.33,1,k);
    for(let j=0;j<spark.count;j++){
      const phase=2.399*j+i;
      const a=phase+(hit?k*.49:t*.73);
      const r=hit?1.04+(.92+.17*(j%5))*(1-(1-k)**3):1.32+.079*Math.sin(t*2+phase);
      const z=hit?-(k*15.5)/radius:.15;
      node.position.set(Math.cos(a)*r,Math.sin(a)*r-(hit?k*k*.5:0),z);
      node.rotation.z=hit?k*6+phase:.25*Math.sin(phase+t*2);
      const size=hit?(.093+j%3*.034)*(1-.64*k):.12*(.5+.48*Math.sin(t*4.12+phase));
      node.scale.setScalar(size);node.updateMatrix();spark.setMatrixAt(j,node.matrix);
    }
    spark.instanceMatrix.needsUpdate=true;
  }
  function dispose(){
    spark.dispose();spark.material.dispose();rim.material.dispose();halo.material.dispose();
  }
  return {place,check,update,dispose};
}

export function createRings(scene){
  const group=new T.Group();
  group.name='Ring Rush';group.visible=false;scene.add(group);
  const art=rimGeometry(gold),finalArt=rimGeometry(aqua),haze=new T.PlaneGeometry(3.2,3.2),stars=twinkle();
  const gates=distances.map((d,i)=>makeGate(group,i===2?finalArt:art,haze,stars,i));
  let hits=0,previous=null,time=0;
  let enabled=false;
  function show(v){group.visible=v&&enabled}
  function reset(){enabled=false;group.visible=false;previous=null;hits=0}
  function setup(index,s){
    reset();
    const shot={...s,spec:index===4,aim:laneAim(index,s.windX)};
    shot.club=recommend(shot);
    const {track}=simulate(shot,ideal(shot),0);
    for(let i=0;i<gates.length;i++){
      const d=distances[i],n=track.findIndex(pt=>pt.d>=d);
      if(n<=0)throw new Error('Ring Rush requires a reachable tee path');
      gates[i].place(crossing(track[n-1],track[n],d),radii[index]*[.86,.96,1][i]);
      gates[i].update(time);
    }
    enabled=true;group.visible=true;
  }
  function check(point){
    if(!group.visible)return 0;
    let score=0;
    if(previous)for(const gate of gates){
      if(gate.check(previous,point,time))score+=++hits===3?200:100;
    }
    previous=point;
    return score;
  }
  function update(t){
    time=t;
    if(group.visible)for(const gate of gates)gate.update(t);
  }
  function dispose(){
    reset();group.removeFromParent();
    for(const gate of gates)gate.dispose();
    for(const geo of [art,finalArt,haze,stars])geo.dispose();
  }
  return {setup,update,check,reset,show,dispose};
}
