import { canThrowAt, createPractice, createRun, nextTarget, send, step, totals, type Run, type StreetReport, type RunTotals } from "@/lib/epi-route/engine";
import { ENGINE_VERSION, TICKS_PER_SECOND } from "@/lib/epi-route/config";
import { seedFor, weekKey, type EpiRun } from "@/lib/ems-arcade/rules";
import { gestures } from "./gestures";
import type { RouteSound } from "./audio";
import { createScene } from "./scene";
import { CONDITIONS } from "@/lib/epi-route/clinical";
import { words } from "./words";

export const read=(key:string)=>{try{return localStorage.getItem("epi."+key)}catch{return null}};
export const save=(key:string,value:string)=>{try{localStorage.setItem("epi."+key,value)}catch{/* Session still works without storage. */}};
export type Dashboard={street:number;score:number;streak:number;pens:number;progress:number;practice:boolean;message:string;side:number;description:string};
export type Review={report:StreetReport; finish?:{run:EpiRun; totals:RunTotals; reports:StreetReport[]; downtown?:boolean; relaxed?:boolean; best:number}};
type Preferences={muted:boolean; reduced:boolean;relaxed?:boolean};

function identity():EpiRun{
  // Some LAN previews do not expose crypto.randomUUID.
  const runId=crypto.randomUUID?.() ?? "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,(v)=>{
    const n=crypto.getRandomValues(new Uint8Array(1))[0]&15;
    return (v==="x"?n:8|(n&3)).toString(16);
  });
  return {game:"epi-route",rules:ENGINE_VERSION,week:weekKey(),runId,tape:[]};
}

// Time stretches around the tap, then returns to pace between cues. Total time stays 15 s.
export function practiceTick(seconds:number) {
  const stops=[[0,0],[1.8,1.8],[4,2.8],[6,5.2],[10,9],[12.6,11.4],[15,15]];
  for(let i=1;i<stops.length;i++){
    const [a,b]=stops[i-1], [x,y]=stops[i];
    if(seconds<=x)return (b+(seconds-a)/(x-a)*(y-b))*TICKS_PER_SECOND;
  }
  return 15*TICKS_PER_SECOND;
}

export function drive(canvas:HTMLCanvasElement, tutorial:boolean, audio:RouteSound, prefs:Preferences,
  ui:{dash:(d:Dashboard)=>void; review:(value:Review|null)=>void; paused:(b:boolean)=>void; mute:()=>void}, downtown=false){
  const ctx=canvas.getContext("2d",{alpha:false})!;
  const scene=createScene();
  let ticket=identity();
  let run:Run=tutorial?createPractice():createRun(seedFor(ticket),downtown);
  let paused=false,wait=false,frame=0,prev=0,credit=0,practiceSeconds=0;
  let message="",until=0,ratio=1;
  const bestKey=()=>downtown?(prefs.relaxed?"downtownEasy":"downtownBest"):prefs.relaxed?"easyBest":"best";
  const active=()=>!paused&&!wait;
  const enabled=()=>!prefs.muted&&active();
  const finger=gestures(
    steer, toss
  );
  function steer(dir:1|-1){
    if(active()&&(!run.practice||run.tick>=533))send(run,"lane",dir);
  }
  function toss(id:number){
    if(active()&&(!run.practice||id===run.people[0].id))send(run,"throw",id);
  }
  function act(input:"left"|"right"|"throw"|"throwLeft"|"throwRight"){
    if(!active())return;
    if(input==="left"||input==="right"){steer(input==="left"?-1:1);return}
    const side=input==="throwLeft"?-1:input==="throwRight"?1:0;
    const target=nextTarget(run);
    // Side buttons always select on that sidewalk. Never redirect a missed tap across the street.
    const person=!side||Math.sign(target?.w??0)===side?target
      :run.people.find(p=>Math.sign(p.w)===side&&canThrowAt(run,p));
    if(person)toss(person.id);
  }
  function dashboard(){
    const target=nextTarget(run);
    const side=Math.sign(target?.w??0);
    const description=target?(side<0?"Left. ":"Right. ")+CONDITIONS[target.condition].title+". "+CONDITIONS[target.condition].says[target.line]:"";
    ui.dash({side,description,street:run.street,practice:run.practice,score:run.score,pens:run.pens,streak:run.streak,
      progress:run.streetTick/run.streetTicks,message:run.tick<until?message:""});
  }
  function setPaused(value:boolean){
    if(wait||value===paused)return;
    paused=value; finger.clear(); prev=0;
    if(value)audio.quiet();else if(!prefs.muted)audio.unlock();
    ui.paused(value);
    if(!value){canvas.focus({preventScroll:true});request();}
  }
  function reset(){
    finger.clear();credit=0;prev=0;until=0;wait=false;paused=false;ui.review(null);
    ui.paused(false);dashboard();canvas.focus({preventScroll:true});request();
  }
  function start(){
    save("practice","1");ticket=identity();run=createRun(seedFor(ticket),downtown);reset();
  }
  function next(){
    if(run.phase==="between"){step(run);reset();if(enabled())audio.buzz()}
  }
  function advance(){
    if(run.practice){
      const first=run.people[0];
      if(run.tick===154&&first.status==="waiting")send(run,"throw",first.id);
      if(run.tick===654&&run.lane===0)send(run,"lane",1);
    }
    step(run);
    for(const e of run.events){
      if(enabled()){
        if(e.type==="approaching" && ["hives-wheeze","breathless","blue-lips"].includes(e.person.condition))audio.breath();
        if(e.type==="streetStart")audio.buzz();
        if(!run.practice||e.type!=="streetEnd")audio.play(e);
      }
      if(e.type==="restock"){message="Pens refilled";until=run.tick+42}
      if(e.type==="refused"&&e.reason==="empty"){message=words.empty;until=run.tick+80}
      if(e.type==="notNeeded"){message=words.extra;until=run.tick+80}
    }
    if(run.phase!=="driving"){
      if(run.practice){start();return}
      wait=true;finger.clear();
      const review:Review={report:run.report};
      if(run.phase==="done"){
        const best=Math.max(run.score,Number(read(bestKey()))||0);
        save(bestKey(),String(best));
        review.finish={run:{...ticket,tape:run.tape},totals:totals(run),reports:run.reports,downtown,relaxed:prefs.relaxed,best};
      }
      ui.review(review);
    }
    if(run.events.length||run.tick%6===0)dashboard();
  }

  function hint(){
    const person=run.people[0];
    const tap=person.revealed&&person.status==="waiting";
    const leave=run.people[1].revealed&&run.people[1].status==="waiting";
    const steer=run.tick>=556&&run.tick<706&&run.lane===0;
    if(!tap&&!leave&&!steer)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const anchor=tap?scene.positionOf(run,person.id):null;
    const x=anchor?Math.min(w-57,Math.max(57,anchor.x+46)):w*.5;
    const y=anchor?Math.min(h-86,anchor.y+63):h*.76;
    ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.font="1000 21px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.lineJoin="round";ctx.lineCap="round";
    const text=words.practiceSteps[tap?0:leave?1:2];
    const wide=ctx.measureText(text).width+26;
    ctx.beginPath();ctx.roundRect(x-wide/2,y-20,wide,40,13);
    ctx.fillStyle="#ffdb36";ctx.fill();ctx.lineWidth=3;ctx.strokeStyle="#15213a";ctx.stroke();
    ctx.fillStyle="#15213a";ctx.fillText(text,x,y);
    if(tap||steer){
      const wave=prefs.reduced?0:Math.sin(run.tick*.12);
      ctx.translate(tap?x-32:x+wave*35,tap?y-65+wave*5:y-70);
      if(tap)ctx.rotate(-.45);
      if(steer){
        ctx.beginPath();ctx.moveTo(-49,21);ctx.lineTo(60,21);ctx.lineTo(45,10);ctx.moveTo(60,21);ctx.lineTo(45,32);
        ctx.lineWidth=10;ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle="#ffdb36";ctx.stroke();
      }
      const hand=new Path2D("M0 22V4C0 -3 10 -3 10 4V16Q17 12 20 18Q26 15 29 21Q38 19 38 28L36 42Q34 54 21 54Q12 54 6 48L-10 31Q-15 22 -6 23L0 28Z");
      ctx.fillStyle="#fffcef";ctx.strokeStyle="#14213d";ctx.lineWidth=3;ctx.fill(hand);ctx.stroke(hand);
    }
    ctx.restore();
  }
  function draw(){
    scene.draw(ctx,run,{alpha:Math.min(1,credit),reduced:prefs.reduced,time:(run.tick+credit)/TICKS_PER_SECOND});
    if(run.practice)hint();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    scene.resize(w,h,ratio);draw();
  }
  function request(){if(!frame&&active())frame=requestAnimationFrame(loop)}
  function loop(now:number){
    frame=0;if(!active())return;
    const dt=prev?Math.max(0,Math.min(.15,(now-prev)/1000)):0;
    prev=now;
    if(run.practice){practiceSeconds+=dt;credit=practiceTick(practiceSeconds)-run.tick;}
    else credit+=dt*TICKS_PER_SECOND*(prefs.relaxed ? .58 : 1);
    while(credit>=1&&active()){credit--;advance()}
    draw();request();
  }
  function localTarget(x:number,y:number){
    const direct=scene.personAt(run,x,y);
    if(direct!==null)return direct;
    // Include the speech balloon and allow near misses at the head and feet.
    let best=Infinity, id:number|null=null;
    for(const person of run.people){
      if(!canThrowAt(run,person))continue;
      const pt=scene.positionOf(run,person.id);if(!pt)continue;
      const dx=Math.abs(pt.x-x),dy=pt.y-y;
      const balloon=dy>37&&dy<=107&&dx<78;
      if(!balloon&&(dx>47||dy>72||dy< -60))continue;
      const score=Math.hypot(dx,dy*.75);
      if(score<best){best=score;id=person.id}
    }
    return id;
  }
  const abort=new AbortController();
  const options={signal:abort.signal};
  canvas.addEventListener("pointerdown",e=>{
    if(!active()||e.button!==0)return;
    e.preventDefault();canvas.focus({preventScroll:true});
    try{canvas.setPointerCapture(e.pointerId)}catch{/* The browser may have already released the pointer. */}
    const r=canvas.getBoundingClientRect();
    finger.start(e.pointerId,e.clientX,e.clientY,localTarget(e.clientX-r.left,e.clientY-r.top));
  },options);
  canvas.addEventListener("pointermove",e=>{
    if(!active())return;
    if(e.pointerType==="mouse"&&!e.buttons){
      const rect=canvas.getBoundingClientRect();
      canvas.style.cursor=localTarget(e.clientX-rect.left,e.clientY-rect.top)===null?"default":"pointer";
      return;
    }
    for(const p of e.getCoalescedEvents?.()??[])finger.move(e.pointerId,p.clientX,p.clientY);
    finger.move(e.pointerId,e.clientX,e.clientY);
  },options);
  canvas.addEventListener("pointerup",e=>finger.end(e.pointerId,e.clientX,e.clientY),options);
  for(const evt of ["pointercancel","lostpointercapture"] as const){
    canvas.addEventListener(evt,e=>finger.cancel(e.pointerId),options);
  }
  canvas.addEventListener("contextmenu",e=>e.preventDefault(),options);
  window.addEventListener("keydown",e=>{
    if(wait||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement||document.querySelector("dialog[open]"))return;
    const key=e.key.toLowerCase();
    if(!["arrowleft","arrowright","a","d"," ","enter","q","e","z","x","escape","p","m"].includes(key))return;
    if((key===" "||key==="enter")&&e.target instanceof HTMLButtonElement)return;
    e.preventDefault();if(e.repeat)return;
    if(key==="m"){ui.mute();return}
    if(key==="p"||key==="escape"){setPaused(!paused);return}
    if(paused)return;
    if(key===" "||key==="enter")act("throw");
    else if(key==="q"||key==="z")act("throwLeft");
    else if(key==="e"||key==="x")act("throwRight");
    else act(key==="a"||key==="arrowleft"?"left":"right");
  },options);
  window.addEventListener("blur",()=>setPaused(true),options);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)setPaused(true)},options);
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();reset();
  return {act,pause:()=>setPaused(!paused),start,next,draw,
    destroy(){abort.abort();observer.disconnect();cancelAnimationFrame(frame);finger.clear();audio.quiet()}};
}
