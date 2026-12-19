import assert from "node:assert/strict";
import { drawLikenessHead, paintLikeness, FACE_VERTEX_COUNT } from "../../public/games/district39-responders/likeness.mjs";
import { RESPONDERS, normalizeResponder, responderChoices } from "../../public/games/district39-responders/responders.mjs";

function attr(values){
  const a=Float32Array.from(values);
  return {array:a,count:a.length/3,getX:i=>a[3*i],getY:i=>a[3*i+1],getZ:i=>a[3*i+2],setX:(i,v)=>a[3*i]=v,setY:(i,v)=>a[3*i+1]=v,setZ:(i,v)=>a[3*i+2]=v,setXYZ:(i,x,y,z)=>a.set([x,y,z],3*i)};
}
function makeMesh(id){
  const positions=[],colors=[];
  const builder={shape(color,rings,segments,power){
    for(const [y,rx,rz,cz=0] of rings)for(let j=0;j<segments;j++){
      const a=j/segments*2*Math.PI, e=n=>Math.sign(n)*Math.abs(n)**power;
      positions.push(rx*e(Math.sin(a)),y,cz+rz*e(Math.cos(a)));colors.push(.7,.5,.4);
    }
  },oval(){},band(){}};
  drawLikenessHead(builder,{identity:id},class {});
  return {userData:{},geometry:{attributes:{position:attr(positions),color:attr(colors)},computeVertexNormals(){},computeBoundingSphere(){}}};
}
const w=100,h=50,atlas={width:w,height:h,data:new Uint8ClampedArray(w*h*4)};
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;atlas.data.set(x<w/2?[220,120,90,255]:[140,190,235,255],k)}
for(const id of ["ethan","emma"]){
  const m=makeMesh(id),pos=m.geometry.attributes.position,col=m.geometry.attributes.color;
  const original=Array.from(pos.array),originalColors=Array.from(col.array);
  assert(pos.count>FACE_VERTEX_COUNT);
  paintLikeness(m,id,atlas);
  assert.equal(m.userData.likenessMapped,id);
  assert.notDeepEqual(Array.from(pos.array),original);
  assert.notDeepEqual(Array.from(col.array),originalColors);
  const index=29*96;
  assert(id==="ethan"?col.getX(index)>col.getZ(index):col.getZ(index)>col.getX(index));
  assert.deepEqual(Array.from(col.array.slice(FACE_VERTEX_COUNT*3)), originalColors.slice(FACE_VERTEX_COUNT*3));
  assert(Array.from(pos.array).every(Number.isFinite));
}
assert.deepEqual(normalizeResponder({sex:"female",height:"short",skin:5}),{identity:"emma",sex:"female"});
assert.equal(RESPONDERS.ethan.height,1.8288);assert.equal(RESPONDERS.emma.height,1.6764);
assert.equal((responderChoices({ethan:"a",emma:"b"}).match(/data-choice="identity"/g)||[]).length,2);
console.log("PASS high density face projection, atlas separation, geometry bounds, fixed profiles, old save migration and two option selector");
