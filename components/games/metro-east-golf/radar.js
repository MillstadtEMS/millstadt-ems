import {hole,shore,pin,YD,height} from './course.js';
// A tee-to-green hole diagram with the tee below the flag. The pale dashed line
// follows the mapped route. The yellow crosshair shows the simulated finish.
export function yardage(){
 const el=document.getElementById('yardage'),bg=document.createElement('canvas'),canvas=document.getElementById('chart');
 const w=238,h=366;bg.width=canvas.width=w;bg.height=canvas.height=h;
 const base=bg.getContext('2d'),draw=canvas.getContext('2d');
 let id,scale,x0,y0,last=null,from;
 const X=x=>x0+x*scale,Y=d=>y0-d*scale;
 const circle=(c,x,y,r,color,rim,weight=2)=>{
  c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill();
  if(rim){c.strokeStyle=rim;c.lineWidth=weight;c.stroke()}
 };
 function line(c,pts,ink,thickness,fill){
   c.beginPath();for(let p of pts)c.lineTo(X(p[0]),Y(p[1]));
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=thickness;c.stroke()
 }
 function chart(){
  id=hole;
  const sides=hole.line.map(p=>p[0]),lo=Math.min(-24,...sides),hi=Math.max(24,...sides);
  scale=Math.min((h-74)/hole.yards,(w-63)/(hi-lo));x0=w/2-(lo+hi)*scale*.5;y0=h/2+hole.yards*scale*.5+7;
  base.clearRect(0,0,w,h);
  const route=hole.line;
  line(base,route,'#073930bb',63);
  line(base,route,'#61af4a',56);
  for(const p of hole.fairway)line(base,p,'#4f993c',2,'#9ad661');
  for(const p of hole.water)line(base,p,'#a1e6f7',2.5,'#269dd3');
  for(const p of hole.sand)line(base,p,'#f4c474',1.6,'#fff1ad');
  line(base,hole.greenShape,'#9af164',2,'#ccf77f');
  base.setLineDash([6,6]);line(base,route,'#fffff1',3);base.setLineDash([]);
  const x=X(0),y=Y(hole.yards);
  circle(base,x,y,5,'#17334b');
  base.fillStyle='#fff';base.fillRect(x-2,y-24,4,23);
  base.fillStyle='#ff4845';base.beginPath();base.moveTo(x+2,y-24);base.lineTo(x+23,y-16);base.lineTo(x+2,y-9);base.fill();
  from=null;
 }
 function carry(s){
  if(from===s.d)return;
  from=s.d;
  let lastWater=0;
  for(let d=s.d;d<pin;d+=.2)if(shore(s.x*(pin-d)/(pin-s.d),d)<0)lastWater=d;
  const ft=(height(0,pin)-height(s.x,s.d))*7.5;
  document.getElementById('mapText').textContent=lastWater?'Carry '+Math.ceil((lastWater-s.d)*YD)+' yd':Math.abs(ft)<1?'Level':(ft>0?'↑ ':'↓ ')+Math.round(Math.abs(ft))+' ft'
 }
 return (s,phase,path,ball,top)=>{
   const flying=phase==='flight'||phase==='settle';
   el.hidden=top||s.rush||s.club===7||phase==='result'||pin-s.d<14;
   if(el.hidden){last=null;return}
   if(id!==hole){chart();last=null}
   carry(s);
   if(!flying&&path===last)return;
   last=flying?null:path;
   draw.clearRect(0,0,w,h);draw.drawImage(bg,0,0);
   const x=X(ball.x*YD),y=Y(-ball.z*YD);
   if(!flying&&path){
     const a=X(path.x*YD),b=Y(path.d*YD),ink=path.lost?'#ff714c':'#ffdf18';
     draw.setLineDash([3,6]);line(draw,path.track.filter((_,i)=>i%8===0).map(p=>[p.x*YD,p.d*YD]),'#173a50',3);draw.setLineDash([]);
     circle(draw,a,b,12,'#192f53bb','#11243e',7);circle(draw,a,b,12,'#0000',ink,4.5);circle(draw,a,b,3,ink)
   }
   circle(draw,x,y,9,'white','#0a3142',4)
 }
}
