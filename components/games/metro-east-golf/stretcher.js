import * as THREE from 'three';

// Single-batch empty power cot. Front is +X and the tire contacts are at Y=0.
export function createStretcher() {
  const cot=new THREE.Group();
  cot.name='Runaway stretcher';
  const position=[],normal=[],color=[],index=[];
  const V=(...a)=>new THREE.Vector3(...a);
  const axle=V(0,1,0),zRot=a=>new THREE.Quaternion().setFromAxisAngle(V(0,0,1),a);
  const yellow=0xffd21a,orange=0xff5d13,navy=0x10264b,black=0x101829,
    silver=0xbfcfde,snow=0xfffefb,blue=0x0972be,teal=0x3ebdec;
  function batch(geometry,tint,point,rotation){
    const matrix=new THREE.Matrix4().makeRotationFromQuaternion(rotation);
    geometry.applyMatrix4(matrix.setPosition(point));
    const p=geometry.attributes.position,n=geometry.attributes.normal,
      base=position.length/3,c=new THREE.Color(tint);
    for(let i=0;i<p.count;i++){
      position.push(p.getX(i),p.getY(i),p.getZ(i));
      normal.push(n.getX(i),n.getY(i),n.getZ(i));color.push(c.r,c.g,c.b);
    }
    for(const k of geometry.index.array) index.push(base+k);
    geometry.dispose();
  }
  function box(c,x,y,z,w,h,d,r=0){
    batch(new THREE.BoxGeometry(w,h,d),c,V(x,y,z),zRot(r));
  }
  function rod(c,r,start,end,segments=7){
    const a=V(...start),b=V(...end),axis=b.clone().sub(a);
    const geometry=new THREE.CylinderGeometry(r,r,axis.length(),segments);
    batch(geometry,c,a.lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(axle,axis.normalize()));
  }
  function round(c,x,y,z,w,h,d,r=0){
    batch(new THREE.SphereGeometry(1,10,6).scale(w,h,d),c,V(x,y,z),zRot(r));
  }

  for(const side of [-1,1]){
    const z=side*.31;
    rod(black,.037,[-.77,.23,z],[.77,.23,z]);
    rod(yellow,.024,[-.715,.249,z],[.715,.249,z]);
    for(const end of [-1,1]){
      const x=end*.722;
      rod(black,.108,[x,.108,z-.046],[x,.108,z+.046],14);
      rod(silver,.067,[x,.108,z-.049],[x,.108,z+.049],12);
      rod(navy,.045,[x,.108,z-.052],[x,.108,z+.052],10);
      rod(yellow,.021,[x,.108,z-.055],[x,.108,z+.055]);
      rod(silver,.019,[x,.108,z-side*.06],[x-end*.041,.235,z-side*.06]);
      box(navy,x,.214,z,.115,.047,.118);
      // Scissor pack and brake hardware.
      rod(end<0?navy:yellow,.033,[x,.246,z*.88],[x*-.82,.552,z*.88]);
      if(side===1)rod(silver,.026,[x,.211,-.31],[x,.211,.31]);
      rod(yellow,.025,[x*.96,.252,z*.88],[x*.41,.36,z*.88]);
      box(orange,x+end*.08,.204,z,.075,.025,.076);
    }
    rod(black,.057,[0,.412,z*.71],[0,.412,z*1.05]);
    rod(yellow,.034,[0,.412,z*1.03],[0,.412,z*1.1]);
    // Side rails hug the bed and leave a gap at each end for the handholds.
    rod(yellow,.036,[-.976,.565,z],[.976,.565,z]);
    rod(navy,.022,[-.314,.61,z*1.154],[-.258,.766,z*1.154]);
    rod(navy,.022,[.525,.61,z*1.154],[.469,.766,z*1.154]);
    rod(yellow,.032,[-.263,.764,z*1.154],[.474,.764,z*1.154]);
    box(navy,.115,.69,z*1.157,.34,.157,.046);
    box(blue,.115,.69,z*1.235,.292,.125,.009);
    for(let j=0;j<3;j++)box(snow,.115,.69,z*1.257,.037,.112,.008,j*Math.PI/3);
  }
  for(const end of [-1,1]){
    rod(black,.045,[end*.988,.565,-.345],[end*.988,.565,.345]);
    rod(yellow,.034,[end*1.04,.58,-.31],[end*1.04,.58,.31]);
    for(const side of [-1,1])round(navy,end*.989,.568,side*.31,.076,.058,.062);
  }
  // Motor, power pack and extendable ram under the deck.
  box(navy,-.415,.494,0,.345,.112,.485);
  box(silver,-.42,.464,0,.198,.088,.49);
  rod(silver,.04,[-.452,.257,0],[.508,.535,0]);
  rod(yellow,.059,[-.452,.257,0],[.076,.41,0]);

  box(navy,.008,.588,0,1.872,.07,.635);
  box(teal,.292,.632,0,1.264,.044,.666);
  box(snow,.292,.68,0,1.25,.064,.65);
  round(snow,.88,.677,0,.096,.036,.32);
  const slope=-.37;
  function back(c,u,h,w,t,d,z=0){
    box(c,-.338+u*Math.cos(slope)-h*Math.sin(slope),.672+u*Math.sin(slope)+h*Math.cos(slope),z,w,t,d,slope);
  }
  back(navy,-.323,-.052,.672,.053,.664);
  back(teal,-.323,-.028,.661,.029,.665);
  back(snow,-.323,.014,.642,.063,.654);
  round(snow,-.809,.912,0,.145,.057,.248,slope);
  back(orange,-.17,.049,.08,.02,.671);
  for(const side of [-1,1])back(orange,-.17,-.018,.079,.143,.015,.333*side);
  for(const x of [-.156,.665]){
    box(orange,x,.716,0,.087,.018,.674);
    for(const side of [-1,1])box(orange,x,.661,.333*side,.087,.12,.016);
    box(black,x,.73,.062,.094,.017,.115);
    box(silver,x,.741,.062,.046,.012,.082);
  }
  const geometry=new THREE.BufferGeometry();
  for(const [name,data] of Object.entries({position,normal,color}))
    geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,3));
  geometry.setIndex(index);
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.59}));
  mesh.castShadow=true;
  cot.add(mesh);
  return cot;
}
