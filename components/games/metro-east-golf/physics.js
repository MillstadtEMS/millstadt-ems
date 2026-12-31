import {cartX,gooseX,cartD,gooseD,route,clamp,height,lie,pin,YD} from './course.js';
export const roster=[
 ['Millstadt EMS',9,8,6,7,'Lights & Sirens','Extra carry and a straight flight that cuts through the wind.'],
 ['Millstadt Fire',10,6,9,5,'Fire Hose','A sweeping water curve that hooks back toward the pin.'],
 ['Millstadt PD',7,9,6,8,'K-9 Fetch','One extra bounce in the direction of the cup.'],
 ['Columbia EMS',7,8,9,6,'Rapid Response','High flight with backspin to stop the ball on landing.'],
 ['Columbia PD',8,10,5,7,'Speed Check','Perfect timing assist with a softer first bounce.'],
 ['St. Clair Co. Sheriff',9,6,7,8,'County Line','A low, powerful shot that skips once across the lake.'],
 ['Belleville PD',6,8,7,9,'Blue Beacon','A guided finish that pulls a close chip toward the pin.']
];
export const shapes=['Straight','Draw','Fade','Backspin','Stinger'];
export const clubs=['Driver','5 Wood','4 Iron','6 Iron','8 Iron','Wedge','Chip','Putter'];
export const dist=(x,d)=>Math.hypot(x,pin-d)*YD;
export const ground=(x,d)=>Math.max(0,height(x,d));
export const towards=(x,d)=>Math.atan2(-x,pin-d);
export const tick=1/90;
export const rangeOf=(s,i=s.club)=>{
 let {x,d,id,spec}=s;
 if(i===7)return Math.min(36,Math.max(2,Math.ceil((dist(x,d)+.45)*1.31*2)/2));
 let modifier=1+(roster[id][1]-8)*.022;
 let terrain=lie(x,d),limited=terrain==='Bunker'?(i<5?.46:.73):terrain==='Rough'?.87:1;
 return Math.round([248,218,196,171,143,94,Math.min(63,Math.max(7,dist(x,d)*1.28))][i]*modifier*limited*(spec?[1.13,1.04,1.06,1,1,1.11,1][id]:1))
};
export function recommend(s){
 if(lie(s.x,s.d)==='Green')return 7;
 let i=6;
 while(i>0&&rangeOf(s,i)<dist(s.x,s.d)*1.045)i--;
 return i
}
export function fairAim(s){
 const {x,d}=s;
 if(dist(x,d)<=rangeOf(s)+3||s.club===7)return towards(x,d);
 const distance=rangeOf(s)/YD;
 let end=Math.min(pin,d+distance);
 for(let i=0;i<4;i++)end=Math.min(pin,d+Math.sqrt(Math.max(distance*distance*.36,distance**2-(route(end)-x)**2)));
 return Math.atan2(route(end)-x,end-d)
}
export function simulate(s,power,error,at=null){
 let {x,d,club,aim,id,spec,windX,windD}=s;
 let who=spec?id:-1,putt=club===7,stats=roster[id],speed=0,bounce=0,skip=false;
 let rad=aim+error*(putt?.089:.181)*(1.64-stats[putt?4:2]*.098)*(who===4?0:who===0?.3:1);
 const shape=spec||putt?0:s.shape||0;
 const target=Math.max(.035,rangeOf(s)*power/YD);
 const loft=[.13,.145,.166,.184,.208,.256,.177,0][club];
 const spin=stats[3]*.013;
 const carry=target*(shape===3?1.018:shape===4?.961:1)*(who===3?.994:who===2?.891:club<2?.925:club===6?.94:.958+spin*.07);
 let y=ground(x,d);
 const arc=Math.max(.23,carry*loft*(who===5?.68:who===3?1.48:shape===4?.56:shape===3?1.29:1)),gravity=13.4;
 let airTime=2*Math.sqrt(2*arc/gravity);
 let vx=Math.sin(rad)*carry/airTime,vd=Math.cos(rad)*carry/airTime,vy=gravity*airTime/2;
 const startX=x,startD=d;
 let cartBounce=false,gooseBounce=false;
 let rolling=putt,elapsed=0,lost='',sunk=false;
 const track=[];
 const add=(event='')=>track.push({x,d,y,event});
 add();
 if(putt){let v=Math.sqrt(2*2.72*target);vx=Math.sin(rad)*v;vd=Math.cos(rad)*v;vy=0}
 const gust=(shape===4?.012:who===0?0:who===5?.012:.039);
 for(let i=0;i<1110;i++){
  let event='';elapsed+=tick;
  if(!rolling){
   let rel=clamp(elapsed/airTime);
   let bend=who===1&&bounce===0?(.43*carry*Math.cos(Math.PI*rel)/airTime):0;
   if((shape===1||shape===2)&&!bounce){
    // The path starts on the opposite side and curves back across the aim line.
    bend=(shape===1?1:-1)*(.142-.374*rel)*carry/airTime*(.6+stats[3]*.066);
   }
   vx+=windX*gust*tick;vd+=windD*gust*tick;
   x+=(vx+bend*Math.cos(aim))*tick;d+=(vd-bend*Math.sin(aim))*tick;
   y+=vy*tick-.5*gravity*tick*tick;vy-=gravity*tick;
   if(at!==null&&vy<0){
    const now=at+elapsed;
    if(!cartBounce&&Math.abs(d-cartD)<.52&&Math.abs(x-cartX(now))<1.2&&y<=ground(x,d)+1.04){
     cartBounce=true;y=ground(x,d)+1.06;vy=6.8;vd=6.6;vx=Math.cos(now*.57+.82)*6.2;add('cart');continue
    }
    if(!gooseBounce&&y<1.04&&d>gooseD-1&&d<gooseD+3){
     for(let k=0;k<3;k++)if(Math.hypot(x-gooseX(k,now),d-gooseD-.9*k)<.86){
      gooseBounce=true;y=1.04;vy=9.5;vd=21.4;vx=0;add('goose');break
     }
     if(gooseBounce)continue
    }
   }
   if(y<=ground(x,d)){
    let mat=lie(x,d);
    y=ground(x,d);
    if(mat==='Water'&&who===5&&!skip){vy=6.9;skip=true;add('skip');continue}
    if(mat==='Water'||mat==='Out of bounds'){lost=mat;add(mat);break}
    if(mat==='Bunker'){add('sand');break}
    if(dist(x,d)<.49&&Math.abs(vy)<18){sunk=true;break}
    if(who===2&&!bounce){
     let a=towards(x,d),v=Math.min(6.4,dist(x,d)/YD*1.1);vx=v*Math.sin(a);vd=v*Math.cos(a);vy=4.95;event='fetch';
    }else if((who===3||shape===3)&&!bounce){
     const reverse=shape===3?-.145:-.055;vx*=reverse;vd*=reverse;vy=0;rolling=true;event='spin';
    }else{
     let factor=mat==='Rough'?.105:who===4?.2:shape===4?.47:club<2?.385:club===6?.26:.31-spin*.36;
     if(who===6&&dist(x,d)<22){let a=towards(x,d),v=clamp(Math.sqrt(dist(x,d)*2.5),.5,4.4);vx=v*Math.sin(a);vd=v*Math.cos(a)}
     else {vx*=factor;vd*=factor}
     vy=-vy*(mat==='Rough'?.052:who===4?.092:.157-spin*.19);
     rolling=vy<.75||bounce>=1;event='bounce';
    }
    bounce++;
   }
  }else{
   let mat=lie(x,d);
   let slopeX=(height(x+.05,d)-height(x-.05,d))*10;
   let slopeD=(height(x,d+.05)-height(x,d-.05))*10;
   let fric=mat==='Green'?2.72:mat==='Rough'?6.7:4.2;
   vx-=slopeX*6.6*tick;vd-=slopeD*6.6*tick;
   if(who===6&&dist(x,d)<3){let a=towards(x,d);vx+=Math.sin(a)*1.6*tick;vd+=Math.cos(a)*1.6*tick}
   speed=Math.hypot(vx,vd);
   x+=vx*tick;d+=vd*tick;y=ground(x,d);
   if(dist(x,d)<(putt?.475:.395)&&speed<4.7){sunk=true;break}
   if(mat==='Water'||mat==='Out of bounds'){lost=mat;add(mat);break}
   if(mat==='Bunker'||speed<fric*tick+.018){add();break}
   vx*=1-fric*tick/speed;vd*=1-fric*tick/speed;
  }
  add(event);
 }
 if(sunk){
  x=0;d=pin;y=ground(x,d);add('cup');
  for(let i=0;i<18;i++){y-=.011;add()}
 }
 if(!lost&&!sunk){let mat=lie(x,d);if(mat==='Out of bounds'||mat==='Water')lost=mat}
 return {track,x,d,sunk,lost,lie:lie(x,d),yards:Math.hypot(x-startX,d-startD)*YD,remaining:dist(x,d)}
}
export function ideal(s){
 if(s.club!==7)return clamp((dist(s.x,s.d)+.55)/rangeOf(s),.03,1);
 let left=0,right=1;
 const t=dist(s.x,s.d);
 for(let i=0;i<9;i++){
  let p=(left+right)/2;
  let r=simulate({...s,aim:towards(s.x,s.d)},p,0);
  if(r.sunk||r.yards>=t)right=p;else left=p;
 }
 return clamp(right+Math.min(.24,.44/rangeOf(s))+.025,.1,1)
}
