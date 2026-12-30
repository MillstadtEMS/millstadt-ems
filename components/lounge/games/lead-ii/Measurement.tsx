"use client";

import { useStationCommit } from "./useStationCommit";
import { answerFeedback, Verdict } from "./AnswerFeedback";
import { useStripReplay } from "./useStripReplay";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, ExternalLink, Repeat2, Ruler, ScanLine, Search } from "lucide-react";
import { msToMm, ECG_GRID_STANDARD as grid } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import { paperProblems, paperSources, paperTolerance as tol, type Problem } from "@/lib/lounge/games/lead-ii/measurementClinical";
import { landmarks, projectedTicks, readings, reviewPaper, teachingStrip, workshops, type Mark } from "@/lib/lounge/games/lead-ii/measurement";
import panel from "./Panel.module.css";
import s from "./Measurement.module.css";

type Props = {back:()=>void;playerKey:string;paused?:boolean};
type Progress = Record<string,boolean>;
function readRecord(key:string):Progress {
  try {
    const data = JSON.parse(localStorage.getItem(key)??"{}");
    return Object.fromEntries(paperProblems.filter(p=>p.stage!=="Example" && typeof data?.[p.id]==="boolean").map(p=>[p.id,data[p.id]]));
  } catch {return {};}
}
export default function Measurement({back,playerKey,paused=false}:Props) {
  const storage = "lead-ii.paper.v1."+playerKey;
  const [record,setRecord] = useState(()=>readRecord(storage));
  const [deck,open] = useState<Problem[]>([]);
  const [attempt,setAttempt] = useState(0);
  const [problem] = deck;
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(()=>{if(!problem) title.current?.focus();},[problem]);
  if (problem) return <Worksheet key={problem.id+"-"+attempt} problem={problem} paused={paused}
    again={()=>setAttempt(n=>n+1)} back={()=>open([])} last={deck.length===1} next={()=>open(deck.slice(1))}
    save={passed=>{
      const updated = {...record,[problem.id]:passed};
      setRecord(updated);
      try {localStorage.setItem(storage,JSON.stringify(updated));} catch { /* Session only. */ }
    }}/>;
  return <main className={s.menu}>
    <div className={s.top}><button onClick={back}><ArrowLeft size={16} aria-hidden/>Menu</button>
      <span className={panel.kicker}>Adult practice · Unranked</span></div>
    <h1 data-focus tabIndex={-1} ref={title}>Strip workshop</h1>
    <p>Set markers directly on the paper. Start with an annotated example or try a fresh strip. Results stay on this device.</p>
    <div className={s.cards}>{workshops.map(({id,title,skill},i)=>{
      const [example,...cases] = paperProblems.filter(p=>p.exercise===id);
      const missed = cases.filter(c=>record[c.id]===false);
      const Icon = [Search,Ruler,ScanLine][i];
      return <section key={id}>
        <Icon aria-hidden size={30}/><h2>{title}</h2><p>{skill}</p>
        <span>{cases.filter(c=>record[c.id]).length} / {cases.length} correct</span>
        <button onClick={()=>open([example,...cases])}>Worked example <ChevronRight size={15} aria-hidden/></button>
        <button className={panel.go} onClick={()=>open(cases)}>Practice <ArrowRight size={16} aria-hidden/></button>
        {missed.length>0 && <button onClick={()=>open(missed)}>Retry {missed.length} missed</button>}
      </section>;
    })}</div>
    <small>Draft: awaiting clinical review · Fictional adult training simulation. This is not a medical device or a substitute for protocol.</small>
  </main>;
}

type SheetProps = {problem:Problem;paused:boolean;save:(ok:boolean)=>void;back:()=>void;again:()=>void;next:()=>void;last:boolean};
const roundMark = (ms:number,max:number)=>Math.min(max,Math.max(0,Math.round(ms/tol.step)*tol.step));
const fmt = (ms:Mark)=>ms==null?"—":ms+" ms";

export function Worksheet({problem,paused,back,again,next,last,save}:SheetProps) {
  const example = problem.stage==="Example";
  const march = problem.exercise==="march", caliper = problem.exercise==="caliper";
  const goals = landmarks(problem);
  const solution = goals.map(g=>g.ms);
  const [marks,mark] = useState<Mark[]>(()=>example?solution:goals.map(()=>undefined));
  const [active,select] = useState(0);
  const [answer,choose] = useState("");
  const [submitted,submit] = useState(false);
  const [compare,show] = useState(true);
  const [zoom,magnify] = useState(false);
  const [scale,setScale] = useState(6);
  const sheet = useRef<HTMLDivElement>(null);
  const marker = useRef<SVGLineElement>(null);
  const focus = useRef<HTMLElement>(null);
  const pattern = useId();
  const strip = useMemo(()=>teachingStrip(problem),[problem]);
  const {duration} = strip;
  const width = msToMm(duration);
  const revealed = example || submitted;
  const claim = useStationCommit(revealed, paused);
  const displayed = revealed && compare ? solution : marks;
  const values = readings(displayed);
  const projection = march ? projectedTicks(displayed,duration) : [];
  const current = displayed[active];
  const label = goals[active].label;
  const title = workshops.find(w=>w.id===problem.exercise)!.title;
  const group = paperProblems.filter(p=>p.exercise===problem.exercise);
  const accepted = problem.exercise==="detect"?tol.peak:tol.fiducial;
  const ready = marks.every(m=>m!=null) && answer.trim().length>0;

  useLayoutEffect(()=>{
    if (!focus.current) return;
    focus.current.scrollTop = 0;
    focus.current.focus({preventScroll:true});
  },[submitted]);
  useLayoutEffect(()=>{
    const el = sheet.current!;
    const observer = new ResizeObserver(()=>{
      const fit = (el.clientWidth-1)/width;
      const target = el.clientWidth<550 ? 5 : 7;
      const unit = Math.min(10,Math.max(target,fit));
      setScale(zoom?Math.max(10,unit*1.5):unit);
    });
    observer.observe(el);
    return ()=>observer.disconnect();
  },[width,zoom]);

  const [playing, play] = useStripReplay(duration, paused, (elapsed, reduced) => {
    const el = sheet.current, line = marker.current;
    if (!el || !line || !el.clientWidth) return;
    const x = msToMm(elapsed);
    line.setAttribute("visibility", reduced ? "hidden" : "visible");
    line.setAttribute("transform", "translate("+x+" 0)");
    const pos = x * scale;
    el.scrollLeft = reduced ? Math.floor(pos/el.clientWidth)*el.clientWidth : Math.max(0,pos-el.clientWidth/2);
  });

  function center(value:Mark) {
    const el = sheet.current;
    if (el && value!=null) el.scrollLeft=msToMm(value)*scale-el.clientWidth/2;
  }
  // Several keyboard or touch increments can be delivered before a render.
  // Add each to the previous queued mark and pan once after the commit.
  const adjusting = useRef(false);
  useLayoutEffect(()=>{
    if (!adjusting.current) return;
    adjusting.current=false;
    if (sheet.current && current!=null) sheet.current.scrollLeft=msToMm(current)*scale-sheet.current.clientWidth/2;
  },[current,scale]);
  function nudge(direction:-1|1) {
    if (revealed || paused || playing) return;
    adjusting.current=true;
    mark(previous=>previous.map((v,i)=>i===active ? roundMark((v??0)+direction*tol.step,duration) : v));
  }
  function set(value:number,fromPaper=false) {
    if (revealed || paused || playing) return;
    const placed = roundMark(value,duration);
    mark(marks.map((v,i)=>i===active?placed:v));
    if (!fromPaper) center(placed);
    if (fromPaper && current==null && active+1<goals.length) select(active+1);
  }
  return <main className={s.layout}>
    <div className={s.top}>
      <button aria-label="All workshops" onClick={back}><ArrowLeft size={18} aria-hidden/></button>
      <h1>{title}<small>{problem.stage} · {group.indexOf(problem)+1}/{group.length}</small></h1>
      <button aria-pressed={zoom} onClick={()=>{play(false);magnify(!zoom);}}>{zoom?"Zoom out":"Zoom in"}</button>
      <button onClick={()=>{if(!playing)center(0);play(!playing);}} disabled={paused}><Repeat2 aria-hidden size={16}/>{playing?"Stop":"Replay"}</button>
    </div>
    <section className={s.left} aria-label="ECG paper and marker controls">
      <div className={s.scale}>II · {grid.paperSpeedMmPerSec} mm/s · {grid.voltageGainMmPerMv} mm/mV · 1 mm = {grid.smallBoxTimeSec*1000} ms × 0.1 mV · 5 mm = 200 ms × 0.5 mV</div>
      <div className={s.paper} tabIndex={0} ref={sheet} role="region" aria-label="Scrollable Lead II paper. Use the marker slider or tap the tracing.">
        <svg width={width*scale} height={25*scale} viewBox={"0 0 "+width+" 25"} aria-hidden="true"
          onClick={e=>{const rect=e.currentTarget.getBoundingClientRect();set((e.clientX-rect.left)*duration/rect.width,true);}}>
          <defs>
            <pattern id={pattern} width="5" height="5" patternUnits="userSpaceOnUse">
            {/* Draw both sides of each tile so no major line loses half its width at the seam. */}
              <path d="M1 0V5 M2 0V5 M3 0V5 M4 0V5 M0 1H5 M0 2H5 M0 3H5 M0 4H5" stroke="#e3a8ad" strokeWidth=".13"/>
              <path d="M0 0H5V5H0Z" stroke="#be606f" strokeWidth=".22" fill="none"/>
            </pattern>
          </defs>
          <rect width={width} height={25} fill={"url(#"+pattern+")"}/>
          {Array.from({length:Math.ceil(duration/1000)},(_,i)=><text key={i} x={msToMm(i*1000)+0.5} y="24" fontSize="2" fill="#702f45">{i}s</text>)}
          {problem.gap && <g>
            <rect x={msToMm(problem.gap[0])} y="3" width={msToMm(problem.gap[1]-problem.gap[0])} height="18" fill="#eedfbf"/>
            <text x={msToMm(problem.gap[0])+1} y="11" fontSize="2" fill="#613522">No signal</text>
          </g>}
          {projection.map(t=><line key={t} x1={msToMm(t)} x2={msToMm(t)} y1="2" y2="21" stroke="#126453" strokeWidth=".29" strokeDasharray="1 .7"/>)}
          <path d={strip.path} fill="none" stroke="#102431" strokeWidth=".32" strokeLinejoin="round"/>
          {displayed.map((v,i)=>v==null?null:<g key={i} transform={"translate("+msToMm(v)+" 0)"} fill={i===active?"#9c2900":"#153b93"}>
            <line y1="3.5" y2="21" stroke={i===active?"#9c2900":"#153b93"} strokeWidth={i===active?".33":".19"}/>
            <path d={caliper && i===1?"M-0.8 21h1.6L0 19.9Z":"M-0.8 2.7h1.6L0 3.8Z"}/>
            <text y={caliper && i===1?23.1:2.5} fontWeight="bold" textAnchor="middle" fontSize="2.15">{i+1}</text>
          </g>)}
          {playing && <line ref={marker} y1="0" y2="25" stroke="#a92158" strokeWidth=".55"/>}
        </svg>
      </div>
      <div className={s.markers}>{goals.map(({label},i)=>
        <button key={label} aria-pressed={i===active} onClick={()=>{play(false);select(i);center(displayed[i]);}}>
          <span>{i+1}. {label}</span><b>{fmt(displayed[i])}</b>
        </button>)}</div>
      {!revealed && <div className={s.fine}>
        <button aria-label="Earlier by 10 ms" disabled={paused || playing || current===0} onClick={()=>nudge(-1)}>−</button>
        <label>{label} · {fmt(current)}
          <input aria-label={label+" in milliseconds"} aria-valuetext={current==null?"Unset":fmt(current)} type="range"
            disabled={paused || playing} min={0} max={duration} step={tol.step} value={current??0} onChange={e=>set(+e.target.value)}/>
        </label>
        <button aria-label="Later by 10 ms" disabled={paused || playing || current===duration} onClick={()=>nudge(1)}>+</button>
      </div>}
      {caliper && <div className={s.values} aria-live="polite">
        <span>R–R {fmt(values.rr)}</span><span>PR {fmt(values.pr)}</span><span>QRS {fmt(values.qrs)}</span>
        <span>QT {fmt(values.qt)}</span><span>QTcF {fmt(values.qtc)}</span>
      </div>}
      {march && <p className={s.tip} aria-live="polite">P–P {fmt(values.rr)} · {projection.length?"Projected ticks (ms) "+projection.join(", "):"Place two successive P peaks in order."}</p>}
      {submitted && <button onClick={()=>show(!compare)}>{compare?"Show my marks":"Show worked marks"}</button>}
    </section>
    <section ref={focus} className={s.right} tabIndex={-1} aria-label={revealed?"Worked solution":"Paper assignment"}>
      <p className={panel.kicker}>Adult practice · Unranked</p>
      {!revealed ? <>
        <h2>{workshops.find(w=>w.id===problem.exercise)!.skill}</h2>
        <p>{problem.report}</p>
        <p>Tap the paper to place each marker in sequence. Select a number to fine-tune it with the slider or ± buttons. Scroll sideways for later beats.</p>
        <p>{caliper?"Use the threshold method. End T at its return to baseline. Exclude any separate U wave. QTcF uses Fridericia, QT in ms divided by the cube root of R–R in seconds.":march?"Dashed lines project your P–P interval. Check their alignment with later P waves.":"Mark the first unexpected peak, including a downward peak if it comes first."}</p>
        <small>Allow ±{accepted} ms per mark{(caliper || march) && " and ±"+tol.interval+" ms per interval"}{caliper && ", ±"+tol.rate+" beats/min"}.</small>
      </> : <>
        <PaperFeedback problem={problem} answer={answer} marks={marks}/>
        <div className={panel.row}>
          <button className={panel.go} onClick={next}>{last?"All workshops":example?"Try a strip":"Next strip"} <ArrowRight size={16} aria-hidden/></button>
          {!example && <button onClick={again}>Try again</button>}
        </div>
        <p>{problem.report}</p>
        <div className={s.sources}>{problem.sources.map(key=><a key={key} href={paperSources[key][1]} rel="noreferrer" target="_blank">{paperSources[key][0]}<ExternalLink aria-hidden size={15}/></a>)}</div>
      </>}
      <details><summary>Text tracing · deflections in ms</summary>
        {problem.gap && <p>No signal from {problem.gap[0]} to {problem.gap[1]} ms.</p>}
        <ol>{strip.transcript.map(line=><li key={line}>{line}</li>)}</ol>
      </details>
      {!revealed && <>
        {caliper ? <label className={s.rate}>Rate in beats/min
          <input inputMode="numeric" value={answer} onChange={e=>choose(e.target.value.replace(/\D/g,"").slice(0,3))}/>
        </label> : <><h2>Which explanation fits?</h2>
          {problem.options?.map(option=><button key={option} className={s.choice} aria-pressed={answer===option}
            onClick={()=>choose(option)}>{answer===option && <Check size={18} aria-hidden/>}{option}</button>)}
        </>}
        <button className={panel.go} disabled={!ready || paused} onClick={()=>{
          if (!claim()) return;
          const passed = reviewPaper(problem,marks,answer).passed;
          answerFeedback(passed,{inline:true});
          play(false);submit(true);save(passed);
        }}>Check my work</button>
      </>}
    </section>
  </main>;
}

export function PaperFeedback({problem,marks,answer}:{problem:Problem;marks:Mark[];answer:string}) {
  const {passed,errors,expected:r} = reviewPaper(problem,marks,answer);
  const example = problem.stage==="Example";
  return <>
    <strong role="status" className={s.verdict}>{example?"Worked example":<Verdict passed={passed}>{passed?"Correct":"Review this strip"}</Verdict>}</strong>
    {!example && !passed && <>
      <p>You chose {answer}{problem.exercise==="caliper"?" beats/min.":""}</p>
      <ul>{errors.map(error=><li key={error}>{error}</li>)}</ul>
    </>}
    <h2>{problem.conclusion??r.rate+" beats/min · R–R "+r.rr+" ms"}</h2>
    <p>{problem.why}</p>
    {problem.exercise==="caliper" && <>
      <p>PR {fmt(r.pr)} · QRS {fmt(r.qrs)} · QT {fmt(r.qt)}. Measure QT from QRS onset to the end of T at baseline.</p>
      <p>Fridericia QTc = {r.qt} ms / ∛({r.rr!/1000}) ≈ {fmt(r.qtc)}. R–R is in seconds.</p>
    </>}
    <p>{problem.limit}</p>
  </>;
}
