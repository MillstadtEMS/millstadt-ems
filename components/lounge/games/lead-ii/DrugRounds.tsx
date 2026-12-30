import { useStationCommit } from "./useStationCommit";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, RotateCcw } from "lucide-react";
import { drugObservation, drugStrip, drugRounds, gradeDrugRound, measuredRate, sampleDrugRound, type DrugRound } from "@/lib/lounge/games/lead-ii/drugRounds";
import { medicationStatus, runningInfusion } from "@/lib/lounge/games/lead-ii/medications";
import { ECG_GRID_STANDARD as grid } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import { physiology } from "@/lib/lounge/games/lead-ii/clinical";
import { answerFeedback, Verdict } from "./AnswerFeedback";
import s from "./DrugRounds.module.css";

function format(time:number) {
  if (time<0) return "Before";
  const cs = Math.round(time*100);
  return Math.floor(cs/6000)+":"+String(Math.floor(cs/100)%60).padStart(2,"0")+
    (cs%100?"."+String(cs%100).padStart(2,"0"):"");
}

function observe(card:DrugRound,lane:number,time:number,stop?:number|null) {
  const p=sampleDrugRound(card,lane,time,stop);
  const bp=physiology(p).pressure;
  const status=medicationStatus(p).find(item=>item.id===card.id);
  const hr=measuredRate(card,lane,time,stop);
  return {
    time,hr, bp:!p.pulse || bp==="Failed"?"—":bp,
    spo:p.pulse && p.spo2?p.spo2:null,
    rr:p.rr, et:p.etco2, pulse:p.cpr?"CPR underway":p.pulse?"Pulse present":"No pulse",
    phase:time<0?"Baseline":status?.phase??"Held",
    warning:status?.risk,
    note:time<0?"Before the decision":status?.observation??p.message,
  };
}

type Sample=ReturnType<typeof observe>;
type LaneProps={card:DrugRound;position:number;time:number;stop?:number|null;pink:boolean};

// In this grid one SVG unit is one millimeter. Keep the native sample times,
// including gaps on the left when the previous rhythm cannot be reconstructed.
const width=3*grid.paperSpeedMmPerSec;
export function ResponseStrip({card,position,time,stop,pink}:LaneProps) {
  const tile=useId();
  const {points,lead}=drugStrip(card,position,time,stop);
  const gap=!points.length;
  const reading=gap?"New segment · collecting ECG samples":drugObservation(card,position,time,stop);
  const ink=pink?"#17232c":"#51f598";
  const d=points.map(({t,mv},i)=>(i?"L":"M")+(t*grid.paperSpeedMmPerSec).toFixed(2)+" "+
    (20-mv*grid.voltageGainMmPerMv).toFixed(2)).join("");
  return <figure className={s.record}>
    <div className={s.scale}><b>Lead {lead}</b><span>3 s · {grid.paperSpeedMmPerSec} mm/s · {grid.voltageGainMmPerMv} mm/mV</span></div>
    <svg viewBox={"0 0 "+width+" 40"} data-ecg-grid="drug" role="img"
      aria-label={"Patient "+card.lanes[position].label+", lead "+lead+", three seconds, earlier on left. "+reading}>
      <defs>
        <pattern id={tile} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill={pink?"#fff6f1":"#041015"}/>
          <path d="M1 0V5 M2 0V5 M3 0V5 M4 0V5 M0 1H5 M0 2H5 M0 3H5 M0 4H5"
            stroke={pink?"#e7aba9":"#23464f"} strokeWidth=".14" fill="none"/>
          <path d="M0 0H5V5H0Z" stroke={pink?"#cc7478":"#47747f"} strokeWidth=".24" fill="none"/>
        </pattern>
      </defs>
      <rect width={width} height="40" fill={"url(#"+tile+")"}/>
      <path d="M25 0v1.4 M50 0v1.4 M25 40v-1.4 M50 40v-1.4" stroke={ink} strokeWidth=".4"/>
      {gap?<text x="37.5" y="21" fill={ink} fontWeight="700" textAnchor="middle" fontSize="3.5">Acquiring new signal</text>:
        <path data-wave="ecg" d={d} fill="none" stroke={ink} strokeWidth=".36" strokeLinejoin="round"/>}
    </svg>
    <figcaption>{reading}</figcaption>
  </figure>;
}

// The baseline and decision are two snapshots of the same instant. Do not
// invent elapsed time between them, or extrapolate through a missing sample.
type TrendPoint=Pick<Sample,"time"|"hr"|"bp">;
export function Trend({history,current,duration}:{history:TrendPoint[];current:TrendPoint;duration:number}) {
  const x=(t:number)=>28+258*Math.max(0,t)/duration;
  const y=(v:number)=>86-v*78/300;
  const fields=[
    {label:"ECG /min",color:"#71f7aa",value:(p:TrendPoint)=>p.hr},
    {label:"Systolic mmHg",color:"#89d3ff",value:(p:TrendPoint)=>Number(p.bp.split("/")[0])||null},
  ];
  return <div className={s.trends}>
    <div className={s.legend}>{fields.map(f=><span key={f.label} style={{color:f.color}}>{f.label}</span>)}</div>
    <svg viewBox="0 0 300 108" role="img" aria-label={"Ventricular rate and systolic pressure through "+format(current.time)+". Full time axis from decision to "+format(duration)+"."}>
      {[100,200,300].map(mark=><g key={mark}>
        <text x="23" y={y(mark)+4} textAnchor="end">{mark}</text>
        <path d={"M28 "+y(mark)+"H286"} stroke="#37515f" strokeDasharray="3 3"/>
      </g>)}
      <path d="M28 8V86H286" fill="none" stroke="#698593"/>
      <text x="28" y="102">0:00</text>
      <text x="157" y="102" textAnchor="middle">{format(duration/2)}</text>
      <text x="286" y="102" textAnchor="end">{format(duration)}</text>
      <path d={"M"+x(current.time)+" 8V86"} stroke="#d7f5ff" strokeWidth="1.2" opacity=".8"/>
      {fields.map(({label,value,color},n)=>{
        let path="",join=false;
        for(const point of [...history,current]){
          const v=value(point);
          if(v!=null) path+=(join?"L":"M")+x(point.time).toFixed(2)+" "+y(v).toFixed(2);
          join=v!=null;
        }
        const v=value(current);
        return <g key={label}>
          <path d={path} data-trend={n?"pressure":"rate"} fill="none" stroke={color}
            strokeWidth="2.1" strokeDasharray={n?"5 2":undefined} strokeLinejoin="round"/>
          {v!=null && <circle cx={x(current.time)} cy={y(v)} r="3.2" stroke="#061118" fill={color}/>}
        </g>;
      })}
    </svg>
  </div>;
}

// Pure reads for this course, memoized by elapsed whole second. Fractional
// animation frames are never retained and changing a stop creates a new cache.
function timeline(card:DrugRound,position:number,stop?:number|null) {
  const cache=new Map<number,Sample>();
  return (time:number)=>{
    if(!Number.isInteger(time))return observe(card,position,time,stop);
    const known=cache.get(time);
    if(known)return known;
    const point=observe(card,position,time,stop);
    cache.set(time,point);
    return point;
  };
}

function Lane({card,position,time,stop,pink}:LaneProps) {
  const sample=useMemo(()=>timeline(card,position,stop),[card,position,stop]);
  const count=Math.max(0,Math.ceil(time));
  const history=useMemo(()=>Array.from({length:count},(_,i)=>sample(i)),[count,sample]);
  const point=sample(time);
  const patient=card.lanes[position];
  return <section aria-label={"Patient "+patient.label} className={s.lane}>
    <h3>Patient {patient.label} <span>{point.pulse}</span></h3>
    <ResponseStrip card={card} position={position} time={time} stop={stop} pink={pink}/>
    <dl className={s.numbers}>
      <div><dt>ECG /min</dt><dd>{point.hr??"—"}</dd></div>
      <div><dt>BP mmHg</dt><dd>{point.bp}</dd></div>
      <div><dt>SpO₂ %</dt><dd>{point.spo??"—"}</dd></div>
      <div><dt>EtCO₂ mmHg</dt><dd>{point.et||"—"}</dd></div>
      <div><dt>RR /min</dt><dd>{point.rr}</dd></div>
    </dl>
    <p className={s.phase} data-risk={!!point.warning}><b>{point.phase}</b> · {point.note}</p>
    <Trend history={history} current={point} duration={card.duration}/>
    <details><summary>History and original course</summary>
      <p>{patient.history}</p><p>{patient.meds}</p><p>{patient.plan}</p>
      <p>{patient.explain}</p>
    </details>
  </section>;
}

export function canInterrupt(card:DrugRound,time:number,stop?:number|null) {
  if(!Number.isFinite(time) || time<0 || time>=card.duration || (card.id!=="lidocaine"&&card.id!=="amiodarone")) return false;
  return runningInfusion(sampleDrugRound(card,1,time,stop))?.id===card.id;
}

export function playbackPosition(from:number,elapsedMs:number,pace:number,duration:number) {
  const elapsed=Math.max(0,elapsedMs)*pace;
  return Math.min(duration,Math.round(Math.max(0,from)*100+4*Math.floor(elapsed/40))/100);
}

type Answer = {card:DrugRound;selected:number;paused:boolean;retry():void;next():void};
export function Compare({card,selected,paused,retry,next}:Answer){
  const [time,seek]=useState(-1);
  const [playing,play]=useState(false);
  const [stop,interrupt]=useState<number|null>();
  const [fast,speed]=useState(card.duration>60);
  const [pink,paper]=useState(false);
  const ref=useRef<HTMLDivElement>(null);
  const cursor=useRef(time);
  const correct=gradeDrugRound(card,selected);
  const infusion=card.id==="lidocaine"||card.id==="amiodarone";
  const available=canInterrupt(card,time,stop);
  const pace=Math.max(2,Math.ceil(card.duration/42));
  const done=time>=card.duration;
  const scheduled=stop===undefined?card.lanes[1].stopAt:stop;
  useLayoutEffect(()=>{ref.current?.focus();ref.current?.scrollIntoView({block:"start"});},[]);
  useLayoutEffect(()=>{cursor.current=time;},[time]);
  useLayoutEffect(()=>{
    if(!playing||paused||done)return;
    const from=Math.max(0,cursor.current), start=performance.now();
    let frame=0, last=from;
    function tick(now:number) {
      if(document.hidden)return;
      // Both strips share a single clock. Use 40 ms (one small square)
      // snapshots at normal speed. A slow frame cannot reverse elapsed time.
      const t=playbackPosition(from,now-start,fast?pace:1,card.duration);
      if(t>last){seek(t);last=t;}
      if(t>=card.duration)play(false);
      else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[card.duration,playing,paused,done,fast,pace]);
  function move(t:number) {play(false);seek(Math.max(-1,Math.min(card.duration,t)));}
  function step(direction:-1|1) {
    play(false);
    seek(previous=>{
      if (direction<0 && previous<=0) return -1;
      return Math.max(0, Math.min(card.duration,Math.round(previous*100+direction*100)/100));
    });
  }
  function course(at?:number|null) {play(false);interrupt(at);}
  return <div ref={ref} tabIndex={-1} className={s.result}>
    <div className={s.verdict} role="status"><Verdict passed={correct}>{correct?"Correct":"Review this pair"}</Verdict></div>
    <p><b>{card.choices[card.answer]}</b></p>
    {!correct&&<p>You chose {card.choices[selected]}</p>}
    <p>{card.why}</p>
    <p className={s.fine}>Compare the same moment in both patients. The newest sample is on the right. A blank area after a change omits the previous rhythm. Gaps in the trends mean insufficient or unreliable data.</p>
    <div className={s.time} role="group" aria-label="Comparison playback">
      <div className={s.row}>
        <button className={s.primary} onClick={()=>{
          if(done||time<0)seek(0);
          play(done||!playing);
        }} disabled={paused}>
          {playing&&!done?<Pause size={15} aria-hidden/>:<Play size={15} aria-hidden/>}{done?"Replay":playing?"Hold":"Play"}
        </button>
        <button onClick={()=>speed(!fast)} aria-label="Accelerated playback" aria-pressed={fast}>{fast?pace+"×":"1×"}</button>
        <button onClick={()=>paper(!pink)} aria-label="Pink ECG paper" aria-pressed={pink}>{pink?"Dark grid":"Pink grid"}</button>
        <output aria-live="off"><b>{format(time)}</b><span> / {format(card.duration)}</span></output>
      </div>
      <input type="range" min={-1} max={card.duration} step={1} aria-label="Simulation time"
        aria-valuetext={format(time)} value={Math.floor(time)} onChange={e=>move(Number(e.target.value))}/>
      <div className={s.steps}>
        <button onClick={()=>move(-1)}><RotateCcw size={14} aria-hidden/>Before</button>
        <button onClick={()=>step(-1)} disabled={paused||time<0}>−1 s</button>
        <button onClick={()=>move(0)}>Decision</button>
        <button onClick={()=>step(1)} disabled={paused||done}>+1 s</button>
        <button onClick={()=>move(card.duration)}>End</button>
      </div>
    </div>
    {infusion&&<fieldset className={s.stop}>
      <legend>Compare an interruption in patient B</legend>
      <div className={s.row}>
        <button aria-pressed={stop===undefined} onClick={()=>course()}>Original course</button>
        <button aria-pressed={typeof stop==="number"} disabled={paused||!available} onClick={()=>{if(available)course(time);}}>Stop here</button>
        <button aria-pressed={stop===null} onClick={()=>course(null)}>No early stop</button>
      </div>
      <p>{scheduled==null?"No early interruption in this simulation.":
        time<scheduled?"Scheduled stop at "+format(scheduled)+".":"Stopped at "+format(scheduled)+"."} Effects can persist. Stop here is available only during a running infusion. The explanation describes the original course.</p>
    </fieldset>}
    <div className={s.pair}>
      <Lane card={card} position={0} time={time} pink={pink}/>
      <Lane card={card} position={1} time={time} stop={stop} pink={pink}/>
    </div>
    <p className={s.fine}>Trends show one sample per second and the current reading. Pressures are model values. In monitor mode, repeat the cuff measurement. These timelines do not prescribe a dose or a time to wait.</p>
    <h3>Reassess</h3><p>{card.monitor}</p><p>{card.limit}</p>
    <details><summary>Sources</summary>{card.sources.map(source=><a key={source.href+source.label} href={source.href} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</details>
    <div className={s.row}><button className={s.primary} onClick={next}>Next pair</button><button onClick={retry}>Retry pair</button></div>
  </div>;
}

export function Prediction({card,paused,submit}:{card:DrugRound;paused:boolean;submit:(index:number)=>void}) {
  const claim=useStationCommit(false,paused);
  return <>
    <div className={s.pair}>{card.lanes.map(lane=>
      <section className={s.lane} key={lane.label}><h2>Patient {lane.label}</h2><p>{lane.history}</p><p>{lane.meds}</p><p><b>Proposal</b> · {lane.plan}</p></section>
    )}</div>
    <h2>{card.question}</h2>
    <div className={s.options} role="group" aria-label="Predict the response">
      {card.choices.map((label,i)=><button disabled={paused} key={label} onClick={()=>{
        if(claim())submit(i);
      }}>{label}</button>)}
    </div>
  </>;
}

type RecordMap=Record<string,boolean>;
function load(key:string):RecordMap{
  try{
    const values=JSON.parse(localStorage.getItem(key)??"{}");
    return Object.fromEntries(drugRounds.filter(card=>typeof values?.[card.id]==="boolean").map(card=>[card.id,values[card.id]]));
  }catch{return {};}
}
export default function DrugRounds({back,playerKey,paused}:{back():void;playerKey:string;paused:boolean}){
  const storage="lead-ii.drug-rounds.v1."+playerKey;
  const [scores,save]=useState(()=>load(storage));
  const [rounds,begin]=useState<DrugRound[]>([]);
  const [index,set]=useState(0);
  const [answer,pick]=useState<number>();
  const page=useRef<HTMLElement>(null);
  const card=rounds[index];
  const missed=drugRounds.filter(q=>scores[q.id]===false);
  useLayoutEffect(()=>{
    if(answer==null){
      page.current?.querySelector("h1")?.focus({preventScroll:true});
      if(page.current)page.current.scrollTop=0;
    }
  },[card,answer]);
  function start(items:DrugRound[],i=0){begin(items);set(i);pick(undefined);}
  return <main ref={page} className={s.page}>
    <div className={s.content}>
      <div className={s.row}>
        <button onClick={()=>card?start([]):back()}><ArrowLeft size={16}/>{card?"All pairs":"Menu"}</button>
        <small>Practice · Fictional adults · Unranked</small>
      </div>
      {!card?<>
        <h1 tabIndex={-1} data-focus>Drug response</h1>
        <p>Compare two patients facing the same medication decision. Predict the response, then move through both timelines to check rhythm, breathing and pressure.</p>
        <p>Timing and severity vary in real patients. These are selected teaching examples. No real orders or local dosing protocol.</p>
        <div className={s.row}>
          <button className={s.primary} onClick={()=>start(drugRounds)}>Start comparisons</button>
          {missed.length>0&&<button onClick={()=>start(missed)}>Retry missed ({missed.length})</button>}
        </div>
        <div className={s.list}>{drugRounds.map((item,i)=>
          <button key={item.id} onClick={()=>start(drugRounds,i)}>{item.title}
            <small>{scores[item.id]===true?"✓ Correct":scores[item.id]===false?"Review":"Compare"}</small>
          </button>)}</div>
      </>:<>
        <h1 tabIndex={-1} data-focus>{card.title}</h1>
        {answer==null?<>
          <Prediction card={card} paused={paused} submit={i=>{
            if(answer!=null)return;
            const ok=gradeDrugRound(card,i);
            answerFeedback(ok,{inline:true});pick(i);
            const next={...scores,[card.id]:ok};save(next);
            try{localStorage.setItem(storage,JSON.stringify(next));}catch{/* Session only. */}
          }}/>
        </>:<Compare card={card} paused={paused} selected={answer} retry={()=>pick(undefined)} next={()=>{pick(undefined);set(index+1);}}/>}
      </>}
    </div>
  </main>;
}
