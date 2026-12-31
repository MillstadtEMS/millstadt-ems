// Course space is 2.5 scorecard yards per unit. d grows north, along world -Z.
export const YD=2.5, pin=74;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function smooth(a,b,v){let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
export const greenDist=(x,d)=>Math.hypot(x/6.6,(d-pin)/6.4)+.026*Math.sin(x*.65+d*.42);
export const sandDist=(x,d)=>Math.min(Math.hypot((x-6.5)/2.9,(d-68)/2.5),Math.hypot((x-4.6)/2.7,(d-66.6)/1.65));
export const teeDist=(x,d)=>Math.pow((x/5.5)**6+((d-.2)/4.2)**6,1/6);
export function shore(x,d){
 return Math.max(8.7+1.8*Math.sin(x*.24)-d,d-40-3*Math.sin(x*.165)-Math.sin(.41*x),Math.abs(x+4+Math.sin(d*.2)*2)-26)
}
export function fairDist(x,d){
 return Math.abs(x+1.2+2*Math.cos(d*.15))-(10+1.7*Math.sin(d*.32)-Math.max(0,(d-74)**2*(d>74?.11:0)));
}
export function height(x,d){
 let t=teeDist(x,d);
 let r=greenDist(x,d);
 let y=1.7+.38*Math.sin(.23*x+.12*d)+.35*Math.cos(d*.27)+Math.min(3,Math.max(0,Math.abs(x)-13)*.12)*(1.2+.7*Math.sin(.18*d+x*.13));
 y+=1.6*smooth(41,74,d)+smooth(83,95,d)*(1.5+2*Math.sin(x*.25));
 y=mix(y,2.75,1-smooth(1,1.75,t));
 y=mix(y,3.65+x*.014+(d-pin)*.007+.042*Math.sin(.5*x)*Math.cos(.39*d),1-smooth(1.02,1.9,r));
 y-=.39*(1-smooth(.44,1.25,sandDist(x,d)));
 const s=shore(x,d);
 return mix(clamp(s*.48,-2,.48),y,smooth(.45,5.5,s));
}
export function lie(x,d){
 if(Math.abs(x)>29||d<-8||d>90)return 'Out of bounds';
 if(shore(x,d)<0)return 'Water';
 if(sandDist(x,d)<1)return 'Bunker';
 if(greenDist(x,d)<=1)return 'Green';
 if(teeDist(x,d)<1)return 'Tee box';
 if((fairDist(x,d)<0&&d>43)||greenDist(x,d)<1.22)return 'Fairway';
 return 'Rough';
}
export function seeded(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}

// Clock-driven crossing paths are shared by the renderer and the ball simulation.
export const cartX=t=>13.4*Math.sin(t*.57+.82);
export const gooseX=(i,t)=>1+i*1.39+3.8*Math.sin(t*.21);
