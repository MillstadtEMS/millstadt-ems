// Coordinates in the course book are yards. Downrange d is -Z in the scene.
import {courses} from './layouts.js';
export {courses};
export const YD=2.5;
export let pin,hole,venue,courseID,cartD,gooseD,edge;
let sands,lakes,fairs,green,flight,base,profile,gooseBase,cartBase;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function smooth(a,b,v){let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
export function seeded(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function polygons(arr){
 return arr.map(poly=>{
   let x0=1e4,d0=x0,x1=-x0,d1=-d0,edges=[];
   let [a,b]=poly[poly.length-1].map(v=>v/YD);
   for(const point of poly){
    let x=point[0]/YD,d=point[1]/YD,u=x-a,v=d-b;
    x0=Math.min(x0,x);x1=Math.max(x1,x);d0=Math.min(d0,d);d1=Math.max(d1,d);
    if(u||v)edges.push({a,b,u,v,d,m:1/(u*u+v*v),s:v?u/v:0});a=x;b=d
   }
   return {x0,x1,d0,d1,edges}
 })
}
function distance(data,x,d){
 let best=9;
 for(const g of data){
  if(x<g.x0-9||x>g.x1+9||d<g.d0-9||d>g.d1+9)continue;
  let inside=false,near=81;
  for(const e of g.edges){
   const dx=x-e.a,dz=d-e.b;
   if((e.b>d)!==(e.d>d)&&dx<e.s*dz)inside=!inside;
   const k=clamp((dx*e.u+dz*e.v)*e.m);
   near=Math.min(near,(dx-k*e.u)**2+(dz-k*e.v)**2)
  }
  best=Math.min(best,(inside?-1:1)*Math.sqrt(near))
 }
 return best
}
function sample(data,d){
 for(let i=1;i<data.length;i++){
  let [b,z]=data[i];if(d>b)continue;
  let [a,y]=data[i-1];return mix(y,z,clamp((d-a)/(b-a||1)))
 }
 return data[data.length-1][1]
}
export const route=d=>sample(flight,d);
export const greenDist=(x,d)=>green.length?1+distance(green,x,d)*.22:Math.hypot(x*5/hole.green[0],(d-pin)*5/hole.green[1])+.028*Math.sin(x*.65+d*.42);
export const sandDist=(x,d)=>1+distance(sands,x,d)*.58;
export const shore=(x,d)=>distance(lakes,x,d);
export function byPath(x,d,r){
 const path=hole.path||[];
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b;
  const u=x*YD-a,v=d*YD-b,k=clamp((u*dx+v*dz)/(dx*dx+dz*dz||1));
  if((u-k*dx)**2+(v-k*dz)**2<(r*YD)**2)return true
 }
 return false
}
export const fairDist=(x,d)=>distance(fairs,x,d);
export const teeDist=(x,d)=>Math.pow((x/4.9)**6+((d-.2)/4.35)**6,1/6);
export const cartX=t=>cartBase+10.4*Math.sin(t*.57+.82);
export const gooseX=(i,t)=>gooseBase+i*1.39+3.8*Math.sin(t*.21);
export function height(x,d){
 const g=greenDist(x,d),s=shore(x,d);
 if(s<=0)return Math.max(-2,s*.48);
 const field=Math.abs(x-route(d)),level=base+sample(profile,d);
 const u=hole.num*.78;
 let y=level+(.19*Math.sin(.23*x+.12*d+u)+.24*Math.cos(d*.22+u+x*.06))*(1+smooth(10,32,field)*2.15);
 y+=smooth(16,55,field)*(.78+1.04*Math.cos(x*.15-d*.15))+smooth(pin+7,pin+42,d)*(1.5+1.5*Math.sin(x*.25));
 y-=.36*(1-smooth(.38,1.19,sandDist(x,d)));
 y=mix(Math.min(y,.44*s),Math.max(.41,y),smooth(.15,Math.min(8,3+level*.72),s));
 y=mix(base+hole.elev/7.5+x*.014+(d-pin)*.007+.037*Math.sin(.5*x)*Math.cos(.39*d),y,smooth(1.01,1.32,g));
 return mix(base,y,smooth(1,1.68,teeDist(x,d)))
}
export function lie(x,d){
 if(Math.abs(x-route(d))>32&&Math.abs(x)>28||d<-8||d>pin+16)return 'Out of bounds';
 if(shore(x,d)<0)return 'Water';
 if(sandDist(x,d)<1)return 'Bunker';
 if(greenDist(x,d)<=1)return 'Green';
 if(teeDist(x,d)<1)return 'Tee box';
 if(fairDist(x,d)<0||greenDist(x,d)<1.125)return 'Fairway';
 return 'Rough'
}
export function setHole(ci,num){
 const v=courses[ci],h=v?.holes[num-1];if(!h)throw new RangeError('Unknown course or hole');
 courseID=ci;venue=v;hole=h;pin=h.yards/YD;
 sands=polygons(h.sand);lakes=polygons(h.water);fairs=polygons(h.fairway);
 green=polygons(h.greenShape?.length?[h.greenShape]:[]);
 flight=h.line.map(([x,d])=>[d/YD,x/YD]);
 edge=Math.max(58,Math.max(...flight.map(p=>Math.abs(p[1])))+44);
 profile=(h.profile?.length?h.profile:[[0,0],[h.yards,h.elev]]).map(([d,y])=>[d/YD,y/7.5]);
 base=Math.max(2.75,1.85-Math.min(...profile.map(p=>p[1])));
 cartD=pin-17;
 for(let d=cartD;d>10;d-=1){
   if([-10,-5,0,5,10].every(dx=>shore(route(d)+dx,d)>1.5)){cartD=d;break}
 }
 cartBase=route(cartD);
 gooseD=-100;gooseBase=0;
 let best=Infinity;
 if(lakes.length)for(let d=7;d<pin-4;d+=1)for(let x=-24;x<=24;x+=2){
  const score=Math.abs(x-1)*1.3+Math.abs(d-24);
  if(score>=best||![-4,0,4,7].every(dx=>shore(x+dx,d)<-1.9&&shore(x+dx,d+1.8)<-1.9))continue;
  gooseBase=x;gooseD=d;best=score
 }
}
setHole(0,3);
