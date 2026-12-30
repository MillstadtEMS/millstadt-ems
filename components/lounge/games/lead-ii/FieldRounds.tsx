"use client";

import { useStationCommit } from "./useStationCommit";
import { answerFeedback, Verdict } from "./AnswerFeedback";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, Activity, RotateCcw, Waves, HeartPulse } from "lucide-react";
import { fieldProof, fieldLabels, fieldReferences, fieldStations, fieldTracks, type FieldStep } from "@/lib/lounge/games/lead-ii/fieldClinical";
import { fieldStrip, interpret, type FieldSelection } from "@/lib/lounge/games/lead-ii/field";
import { LIVE_MONITOR_PX_PER_SECOND as speed, ECG_PAPER_PX_PER_MM as mm } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";
import { PAPER_GAIN_MM_PER_MV as gain, PAPER_SPEED_MM_PER_S } from "@/lib/lounge/games/lead-ii/ecg/constants";
import s from "./FieldRounds.module.css";

type Strip=ReturnType<typeof fieldStrip>;
type Props={playerKey:string; back():void; paused:boolean};
const icons=[Waves,Activity,HeartPulse];

// One full 5 mm tile. Half-pixel offsets keep 1 px lines sharp and
// prevent the pattern boundary from clipping half of each stroke.
const box=5*mm;
const gridLine=(i:number)=>"M"+(i*mm+0.5)+" 0V"+box+"M0 "+(i*mm+0.5)+"H"+box;
const minorLines=[1,2,3,4].map(gridLine).join("");
const majorLines=gridLine(0);

function rateCaption(step:FieldStep,signal:Strip) {
  if(step.source==="noise") return "QRS rate obscured by motion";
  const {beats,spikes}=signal;
  if(beats.length<2) return "No measurable QRS rate";
  const mean=Math.round(60*(beats.length-1)/(beats[beats.length-1]-beats[0]));
  const paced=spikes.length>1 && Math.round(60*(spikes.length-1)/(spikes[spikes.length-1]-spikes[0]));
  return "Mean QRS "+mean+"/min"+(paced?" · Mean stimulus rate "+paced+"/min":"");
}

function Tape({signal,step,show,slot,mark,paused,locked}:{
  signal:Strip; step:FieldStep; show:boolean; slot:number; mark(n:number):void; paused:boolean;locked:boolean;
}) {
  const pattern=useId().replaceAll(":","");
  const rail=useRef<HTMLDivElement>(null);
  const [replay,take]=useState(0);
  const {duration,points,spikes,beats,cycles}=signal;
  const width=duration*speed;
  const peak=Math.max(...points.map(p=>Math.abs(p.mv)))*gain*mm;
  const mid=Math.ceil(Math.max(64,peak+9)/box)*box;
  const path=useMemo(()=>{
    const series=(y:(v:Strip["points"][number])=>number)=>points.map((p,i)=>
      (i?"L":"M")+(p.t*speed).toFixed(2)+" "+y(p).toFixed(2)).join("");
    return {ecg:series(p=>mid-p.mv*gain*mm),pleth:series(p=>mid*2+52-36*p.optical)};
  },[points,mid]);
  const desc=step.source==="noise"?"Large shifting baseline swings obscure the complexes.":
    step.source==="chaos"?"Irregular, changing deflections. No recurring QRS complexes.":
    cycles.length?cycles.map((c,i)=>"Cycle "+(i+1)+", "+(c.stimulus?"spike":"no spike")+", "+(c.qrs?"broad QRS":"no QRS")+(show?(c.flow?", optical wave":", no optical wave"):"")).join(". "):
    (spikes.length?"A spike precedes each broad complex. ":"Narrow, regularly spaced complexes. ")+
    "QRS peaks in seconds "+beats.map(t=>t.toFixed(2)).join(", ")+".";
  const pleth=step.optical==="invalid"?"Signal unavailable":step.optical==="absent"?"No pulsations":"Pulsations present";
  const progress=useRef(0);
  useEffect(()=>{
    const el=rail.current;
    if(!el || paused || !replay) return;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) {el.scrollLeft=0;return;}
    let frame=0,previous=performance.now();
    function follow(now:number) {
      progress.current+=(now-previous)/1000; previous=now;
      el!.scrollLeft=Math.max(0,Math.min(width,progress.current*speed)-el!.clientWidth*.8);
      if(progress.current<duration) frame=requestAnimationFrame(follow);
    }
    frame=requestAnimationFrame(follow);
    return ()=>cancelAnimationFrame(frame);
  },[replay,paused,duration,width]);
  return <div className={s.tape}>
    <div className={s.bar}><b>II · {PAPER_SPEED_MM_PER_S} mm/s · {gain} mm/mV</b>
      <button onClick={()=>{progress.current=0;take(n=>n+1);}}><RotateCcw size={16}/> Replay</button></div>
    <p>{rateCaption(step,signal)}</p>
    <div className={s.rail} role="region" aria-label="Scroll through the calibrated recording" tabIndex={0} ref={rail}>
      <div style={{width}}>
        <div key={replay} className={replay?s.replay:undefined} style={{animationDuration:duration+"s",animationPlayState:paused?"paused":"running"}}>
          <svg width={width} height={mid*2+64} role="img" aria-label={desc+(show?" Pleth. "+pleth+".":"")}>
            <defs>
              <pattern id={pattern} width={box} height={box} patternUnits="userSpaceOnUse">
                <rect width={box} height={box} fill="#041015"/>
                <path d={minorLines} fill="none" stroke="#25454e" strokeWidth="1"/>
                <path d={majorLines} fill="none" stroke="#497786" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height={mid*2} fill={"url(#"+pattern+")"}/>
            {!!cycles.length && slot>=0 && <rect x={width*slot/cycles.length} width={width/cycles.length} height="100%" fill="#f6cc491a" stroke="#f6cc49"/>}
            <path d={path.ecg} stroke="#64ffae" fill="none" strokeWidth="1.6"/>
            {spikes.map(t=><path key={t} d={"M"+(speed*t)+" "+mid+"v-52"} stroke="#ffdf7c" strokeWidth="2"/>)}
            {show && step.optical!=="invalid" && <path d={path.pleth} stroke="#5ae2fa" fill="none" strokeWidth="1.6"/>}
            <text x={6} y={mid*2+14} fontSize="12" fill="#9ccddb">{show?"PLETH · "+pleth:"PLETH · Open the bedside record"}</text>
          </svg>
        </div>
        {cycles.length>0 && <div className={s.slots} role="group" aria-label="Select interrupted cycle">
          {cycles.map((_,i)=><button disabled={locked} aria-pressed={slot===i} key={i} onClick={()=>mark(i)}>Cycle {i+1}</button>)}
        </div>}
      </div>
    </div>
    <p>{Number(duration.toFixed(2))} s · ECG grid · 5 × 5 small squares per large box.
      {spikes.length?" Gold ticks mark stimuli. Rates include any gaps. ":" "}Pleth amplitude is relative.</p>
  </div>;
}

function load(key:string):number[] {
  try {
    const ids:unknown=JSON.parse(localStorage.getItem(key) || "[]");
    if(Array.isArray(ids))return fieldStations.flatMap((s,i)=>ids.includes(i)&&s.stage!=="Example"?[i]:[]);
  } catch { /* session only */ }
  return [];
}

export default function FieldRounds({playerKey,back,paused}:Props) {
  const key="lead-ii.field.v1."+playerKey;
  const [missed,setMissed]=useState(()=>load(key));
  const [index,start]=useState(-1);
  // Snapshot the remaining queue. Grading rewrites the saved miss list, but
  // should never skip the next retry or fall through into unrelated cases.
  const [remaining,setRemaining]=useState<number[]>();
  const [round,repeat]=useState(0);
  const station=fieldStations[index];
  const [phase,move]=useState(0);
  const [errors,setErrors]=useState(0);
  function open(i:number,queue?:number[]){setRemaining(queue);start(i);move(0);setErrors(0);repeat(n=>n+1);}
  function record(right:boolean) {
    if(!right)setErrors(n=>n+1);
    if(!station || station.stage==="Example")return;
    if(right&&(errors || phase+1<station.steps.length))return;
    const next=missed.filter(n=>n!==index);
    if(!right)next.push(index);
    setMissed(next);
    try{localStorage.setItem(key,JSON.stringify(next));}catch{ /* retain in memory */ }
  }
  const home=useRef<HTMLHeadingElement>(null);
  useLayoutEffect(()=>{if(index<0)home.current?.focus();},[index]);
  if(!station)return <main className={s.page} aria-label="Field practice">
    <div className={s.wrap}>
      <div className={s.bar}><h1 tabIndex={-1} data-focus ref={home}>Field rounds</h1>
        <button onClick={back}><ArrowLeft size={16}/>All modes</button></div>
      <p>Unranked adult practice · Fictional bedside recordings · Start anywhere.</p>
      {missed.length>0&&<button onClick={()=>open(missed[0],missed.slice(1))}>Retry missed · {missed.length}</button>}
      <div className={s.tracks}>{fieldTracks.map(([title,task],track)=>{
        const Icon=icons[track];
        return <section key={title}>
          <Icon aria-hidden size={30}/><h2>{title}</h2><p>{task}</p>
          {fieldStations.map((item,i)=>item.track===track&&<button key={i} onClick={()=>open(i)}>
            <span><small>{item.stage}{missed.includes(i)?" · Retry":""}</small>{item.title}</span><ChevronRight size={17}/></button>)}
        </section>;
      })}</div>
    </div>
  </main>;
  const last=phase+1===station.steps.length;
  const successor=remaining ? remaining[0] ?? -1 : fieldStations[index+1]?.track===station.track ? index+1 : -1;
  return <FieldCase key={round+"-"+phase} step={station.steps[phase]} title={station.title}
    caption={station.stage+" · "+fieldTracks[station.track][0]+(station.steps.length>1?" · "+(phase+1)+" / "+station.steps.length:"")}
    paused={paused} example={station.stage==="Example"} back={()=>open(-1)} nextLabel={!last?"Reassess":successor<0?"All rounds":remaining?"Next missed case":"Next case"}
    next={()=>!last?move(phase+1):open(successor,remaining?.slice(1))}
    retry={()=>open(index,remaining)} record={record} summary={last&&station.steps.length>1&&station.stage!=="Example"?
      (phase+1-errors)+" of "+(phase+1)+" decisions correct on your first pass.":""}/>;
}

export function FieldCase({step,title,caption,paused,example,back,nextLabel,next,retry,record,summary}:{
  step:FieldStep;title:string;caption:string;paused:boolean;example:boolean;back():void;nextLabel:string;
  next():void;retry():void;record(right:boolean):void;summary:string;
}) {
  const signal=useMemo(()=>fieldStrip(step),[step]);
  const result=interpret(step,signal.cycles);
  const [show,reveal]=useState(example||!step.options.includes("flow"));
  const [log,read]=useState(example);
  const [slot,mark]=useState(example&&result?result.slot:-1);
  const [proof,selectProof]=useState(-1);
  const [choice,pick]=useState<FieldSelection>();
  const claim=useStationCommit(example||!!choice,paused);
  const feedback=useRef<HTMLHeadingElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  useLayoutEffect(()=>{heading.current?.focus();},[]);
  useLayoutEffect(()=>{if(choice)feedback.current?.focus();},[choice]);
  if(!result)return <main className={s.page}>Evidence conflict. No grade.<button onClick={back}>All rounds</button></main>;
  const requiresProof="proof" in result && result.proof!==undefined;
  const proofCorrect=!requiresProof || proof===result.proof;
  const right=choice===result.answer && slot===result.slot && proofCorrect;
  const reviewed=example||!!choice;
  return <main className={s.page} aria-label="Bedside review">
    <div className={s.wrap}>
      <div className={s.bar}><small>{caption}</small><button onClick={back}><ArrowLeft size={16}/>All rounds</button></div>
      <h1 data-focus ref={heading} tabIndex={-1}>{title}</h1>
      <div className={s.grid}>
        <section><p className={s.story}>{step.context} {step.secondLead}</p>
          <Tape signal={signal} step={step} slot={slot} locked={reviewed} mark={n=>{if(!reviewed)mark(n);}} show={show} paused={paused}/>
          {!show?<button className={s.primary} onClick={()=>reveal(true)}>Check patient and pressure</button>:
          <div role="status" className={s.exam}><b>Bedside record</b><p>{step.exam}</p><p>BP · {step.bp}</p></div>}
        </section>
        <section className={s.decision}>
          {requiresProof&&show&&<div className={s.proof} role="group" aria-label="Select the strongest evidence">
            <h2>What carries the most weight?</h2>
            {reviewed?<p>{fieldProof[result.proof][1]}</p>:fieldProof.map(([text],i)=>
              <button key={i} aria-pressed={proof===i} onClick={()=>selectProof(i)}>{text}</button>)}
          </div>}
          <h2>{step.prompt}</h2>
          {step.report && (log?<p role="status">{step.report}</p>:<button disabled={slot<0} onClick={()=>read(true)}>Read device log</button>)}
          {!reviewed?<>{(!show||!!step.report&&!log)&&<p>{!show?"Open the bedside record before deciding.":"Select a numbered cycle under the strip and read the log."}</p>}
            {step.options.map(option=><button key={option} disabled={paused||!show||!!step.report&&!log||requiresProof&&proof<0} onClick={()=>{
              if (!claim()) return;
              const passed = option===result.answer && slot===result.slot && proofCorrect;
              answerFeedback(passed,{inline:true});
              pick(option);record(passed);
            }}>{fieldLabels[option][0]}</button>)}</>:
          <>
            <h3 ref={feedback} tabIndex={-1} className={s.outcome} data-warn={!example&&!right}>
              {example?"Worked example":<Verdict passed={right}>{right?"Correct":"Review the evidence"}</Verdict>}</h3>
            {choice&&!right&&<p>You chose {fieldLabels[choice][0].toLowerCase()}. {choice!==result.answer&&fieldLabels[choice][1]}
              {!proofCorrect&&proof>=0&&" "+fieldProof[proof][1]}
              {slot!==result.slot&&" Follow the timing across the long gap and match each impulse to its response."}</p>}
            <b>{result.slot>=0?"Cycle "+(result.slot+1)+" · ":""}{fieldLabels[result.answer][0]}</b>
            <p>{step.reasoning}</p>
            {summary&&<p>{summary}</p>}
            <div className={s.bar}><button className={s.primary} onClick={next}>{nextLabel}<ChevronRight size={16}/></button>
              {!example&&<button onClick={retry}>Retry case</button>}</div>
            <details><summary>Compare the alternatives</summary>
              {step.options.filter(o=>o!==result.answer).map(o=><p key={o}><b>{fieldLabels[o][0]}</b> · {fieldLabels[o][1]}</p>)}</details>
            <details><summary>Evidence and sources</summary>
              {step.refs.map(k=><a key={k} href={fieldReferences[k][1]} target="_blank" rel="noreferrer">{fieldReferences[k][0]}</a>)}</details>
          </>}
        </section>
      </div>
    </div>
  </main>;
}
