"use client";

import { useStationCommit } from "./useStationCommit";
import { answerFeedback, Verdict } from "./AnswerFeedback";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Cable, ClipboardList, Grid2X2, RotateCcw } from "lucide-react";
import { blankDesk, deskLeads, deskMisses, deskTraces, deskMeasurement, gradeDesk, mapTargets, toggleDesk,
  type DeskAttempt, type DeskTrace } from "@/lib/lounge/games/lead-ii/desk";
import { deskCases, deskChecks, deskModel as m, deskSources, repairOptions, trendOptions,
  type DeskCase } from "@/lib/lounge/games/lead-ii/deskClinical";
import { PAPER_GAIN_MM_PER_MV as gain, PAPER_SPEED_MM_PER_S as speed } from "@/lib/lounge/games/lead-ii/ecg/constants";
import { LEAD_GRID_ORDER } from "@/lib/lounge/games/lead-ii/ecg/twelveLeadConstants";
import { onInterruption } from "./interruption";
import panel from "./Panel.module.css";
import s from "./DiagnosticDesk.module.css";

const lanes = [
  {kind:"map", title:"Twelve-lead desk", Icon:Grid2X2, skill:"Measure the J point and map regional or discordant changes."},
  {kind:"repair", title:"Lead and signal repair", Icon:Cable, skill:"Inspect the patient, cables and signal. Check your fix against a repeat."},
  {kind:"chemistry", title:"Toxicology and electrolytes", Icon:ClipboardList, skill:"Separate the ECG trend from what the history and blood sample support."},
] as const;
const disclaimer = "Draft: awaiting clinical review · Fictional adults · Unranked training simulation. This is not a medical device or a substitute for protocol.";
const width = m.duration*speed/1000;
function path(samples:DeskTrace["samples"]) {
  let d="", pen=false;
  samples.forEach((mv,i)=>{
    if(mv===null) {pen=false; return;}
    d+=(pen?"L":"M")+(i*speed/m.hz).toFixed(2)+" "+(15-mv*gain).toFixed(2);
    pen=true;
  });
  return d;
}
function Trace({trace,ruler,jMark=false,tMark=false}:{trace:DeskTrace;ruler?:number;jMark?:boolean;tMark?:boolean}) {
  const paper=useId();
  const line=useMemo(()=>path(trace.samples),[trace]);
  const x=(tMark?trace.tTime:trace.jTime)*speed/1000;
  return <div className={s.strip}>
    <svg width={width*4} height={120} viewBox={"0 0 "+width+" 30"} role="img"
      aria-label={trace.lead+" · simultaneous samples"+(tMark?", T level "+trace.tLevel+" millimeters":jMark?", J level "+trace.j+" millimeters":"")}>
      {/* One SVG unit is one paper millimeter on both axes. Closed borders
          retain both halves of the major line at adjoining tile edges. */}
      <defs><pattern id={paper} width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M1 0V5 M2 0V5 M3 0V5 M4 0V5 M0 1H5 M0 2H5 M0 3H5 M0 4H5" stroke="#e3a8ad" strokeWidth=".13"/>
        <path d="M0 0H5V5H0Z" stroke="#be606f" strokeWidth=".22" fill="none"/>
      </pattern></defs>
      <rect width={width} height="30" fill={"url(#"+paper+")"}/>
      <g className={s.ink}>
      {ruler!=null && <line x1="0" y1={15-ruler} x2={width} y2={15-ruler} stroke="#0051a9" strokeWidth=".42" strokeDasharray="1.2 .55"/>}
      <path fill="none" stroke="#142436" d={line} strokeWidth=".34" strokeLinejoin="round"/>
      {jMark && <path d={"M"+x+" 4V26"} fill="none" stroke="#0051a9" strokeDasharray=".7 .5" strokeWidth=".28"/>}
      </g>
    </svg>
    <b>{trace.lead}</b>
  </div>;
}

function Recording({card,review,paused}:{
  card:DeskCase; review:boolean; paused:boolean;
}) {
  const repair = card.kind==="repair";
  const mapping = card.kind==="map";
  const inverted = mapping && card.mode==="inverted";
  const [reference,view]=useState(false);
  const [replay,play]=useState(0);
  const [stopped,stop]=useState(false);
  const prior=useMemo(()=>deskTraces(card.previous,deskLeads(card)),[card]);
  const current=useMemo(()=>deskTraces(card.current,deskLeads(card)),[card]);
  const sheet=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    if(!replay) return;
    return onInterruption(()=>stop(true));
  },[replay]);
  const shown=reference?prior:current;
  const grid=shown.length>=12 ? [...LEAD_GRID_ORDER.flat().map(l=>shown.find(t=>t.lead===l)!),...shown.slice(12)] : shown;
  function change(prior:boolean) {
    view(prior); play(0); stop(false);
    if(sheet.current) sheet.current.scrollTop=0;
  }
  return <section className={s.viewer} aria-label="Study recording">
    <div className={s.bar}>
      <button aria-pressed={!reference} onClick={()=>change(false)}>{repair?"Initial":"Current"}</button>
      {(!repair || review) && <button aria-pressed={reference} onClick={()=>change(true)}>
        {repair ? card.current.fault==="band"?"Reference":"After repair" : "Prior"}
      </button>}
      <button onClick={()=>{
        if(stopped) {stop(false);return;}
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {sheet.current?.focus(); return;}
        if(sheet.current) sheet.current.scrollTop=0;
        play(replay?0:1);
      }}><RotateCcw aria-hidden size={16}/>{stopped?"Resume replay":replay?"Show full strip":"Replay strip"}</button>
    </div>
    <small>{speed} mm/s · {gain} mm/mV · 1 mm = 40 ms × 0.1 mV · 5 mm = 200 ms × 0.5 mV · Simultaneous samples</small>
    <div ref={sheet} className={s.paper} tabIndex={0} role="region" aria-label="ECG paper, scroll to inspect all leads">
      <div key={replay} className={s.grid} data-full={grid.length>=12} data-play={!!replay} data-paused={paused||stopped}
        onAnimationEnd={()=>{play(0);stop(false);}}>
        {grid.map(t=><Trace key={t.lead} trace={t} jMark={mapping} tMark={inverted}/>)}
      </div>
    </div>
    <details className={s.readings}><summary>Text equivalent of strips</summary>
      {mapping ? <p>{shown.map(t=>t.lead+(inverted?" T "+t.tLevel:" J "+t.j)+" mm"+(card.mode==="proportional" && card.group.includes(t.lead) ? ", S "+t.s+" mm":"")).join(" · ")} {!reference && card.observations}</p>
      : <p>{repair ? (reference ? card.after : card.before) :
        (reference ? card.earlier ?? "Earlier tracing with an 88 ms QRS, upright T in V2 and V3 and no distinct late wave or prominent terminal R in aVR." : card.now)}</p>}
    </details>
    {mapping && <small>Blue vertical marks show the first {inverted?"T peak or trough":"J point"}. Compare each lead with its own baseline.</small>}
    {!mapping && repair && review && <p>After the recommended correction, compare recordings. {card.after} Select {card.current.fault==="band"?"Reference":"After repair"} to verify.</p>}
  </section>;
}
function Options({options,value,select}:{options:readonly string[];value?:number;select:(i:number)=>void}) {
  return <div className={s.options}>{options.map((label,i)=>
    <button key={label} aria-pressed={i===value} onClick={()=>select(i)}>{label}</button>)}</div>;
}

export function DeskFeedback({card,answer,worked=false}:{card:DeskCase;answer:DeskAttempt;worked?:boolean}) {
  const {ok,notes}=gradeDesk(card,answer);
  return <div className={s.stack}>
    <h2>{worked?"Worked example":<Verdict passed={ok}><span role="status">{ok?"Correct":"Review this case"}</span></Verdict>}</h2>
    {card.kind==="map" && <p><b>Target leads</b> · {mapTargets(card).join(", ")}<br/>
      <b>{card.focus} {card.mode==="inverted"?"T":"J"} level</b> · {deskMeasurement(card)} mm</p>}
    {card.kind==="repair" && card.checks.map(t=><p key={t}>{t}</p>)}
    {card.kind==="chemistry" && <><p>{card.now}</p><p>{card.report}</p></>}
    {!worked && notes.map(t=><p key={t} className={s.note}>{t}</p>)}
    <b>{card.kind==="repair"?repairOptions[card.action]:card.choices[card.conclusion]}</b>
    <p>{card.rationale}</p><p className={s.note}>{card.limit}</p>
    <details><summary>Review sources</summary>
      <div className={s.options}>{card.sources.map(id=>{
        const [name,link]=deskSources[id];
        return <a key={id} href={link} target="_blank" rel="noreferrer">{name}</a>;
      })}</div>
    </details>
  </div>;
}

export function DeskRound({card,back,next,save,paused=false}:{
  card:DeskCase; back():void; next?:()=>void; save:(ok:boolean)=>void; paused?:boolean;
}) {
  const [attempt,set]=useState<DeskAttempt>(blankDesk);
  const [review,finish]=useState(false);
  const [trial,reset]=useState(false);
  const worked=card.phase==="Worked example" && !trial;
  const solved=worked || review;
  const claim=useStationCommit(solved,paused);
  const top=useRef<HTMLHeadingElement>(null);
  const controls=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const target=review ? controls.current : top.current;
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"nearest"});
  },[review,trial]);
  const patch=(change:Partial<DeskAttempt>)=>set(current=>({...current,...change}));
  const adjust=(delta:number)=>set(current=>({...current,mm:Math.max(-6,Math.min(6,current.mm+delta))}));
  const ready=card.kind==="repair" ? attempt.checks.length===deskChecks.length :
    card.kind==="chemistry" ? attempt.report : attempt.leads.length>0;
  const currentFrame=card.current;
  const focusLead=card.kind==="map" ? card.focus : undefined;
  const focus=useMemo(()=>focusLead ? deskTraces(currentFrame,[focusLead])[0] : undefined,[currentFrame,focusLead]);
  return <div className={s.stage}>
    <div className={s.bar}>
      <button onClick={back}><ArrowLeft size={16} aria-hidden/>All cases</button>
      <strong>{lanes.find(l=>l.kind===card.kind)?.title}</strong>
    </div>
    <div className={s.columns}>
      <div className={s.stack}>
        <h1 tabIndex={-1} data-focus ref={top}>{card.title}</h1>
        <p>{card.context}</p>
        <Recording key={String(solved)} card={card} review={solved} paused={paused}/>
      </div>
      <section className={s.controls} tabIndex={-1} ref={controls} aria-label={solved?"Case explanation":"Your findings"}>
        {solved ? <>
          <DeskFeedback answer={attempt} card={card} worked={worked}/>
          <div className={s.bar}>
            <button onClick={()=>{set(blankDesk);reset(true);finish(false);}}>{worked?"Try it yourself":"Retry case"}</button>
            <button className={panel.go} onClick={next??back}>{next?"Next case":"All cases"}<ArrowRight aria-hidden size={16}/></button>
          </div>
        </> : <>
          {card.kind==="map" && focus && <>
            <h2>{card.task}</h2>
            <div className={s.leads}>{deskLeads(card).map(l=>
              <button key={l} onClick={()=>set(current=>({...current,leads:toggleDesk(current.leads,l)}))} aria-pressed={attempt.leads.includes(l)}>{l}</button>)}</div>
            <h2>Measure current {card.focus} at {card.mode==="inverted"?"the T trough":"J"}</h2>
            <p>Align the dashed line with the trace at the vertical marker. Count up for positive values and down for negative values. Tolerance ±{m.tolerance} mm.</p>
            <div className={s.ruler}><Trace trace={focus} jMark tMark={card.mode==="inverted"} ruler={attempt.mm}/></div>
            <div className={s.adjust}>
              <button aria-label="Lower ruler" disabled={paused||attempt.mm<=-6} onClick={()=>adjust(-m.step)}>−</button>
              <output>{attempt.mm.toFixed(1)} mm</output>
              <button aria-label="Raise ruler" disabled={paused||attempt.mm>=6} onClick={()=>adjust(m.step)}>+</button>
            </div>
          </>}
          {card.kind==="repair" && <>
            <h2>Investigate all three clues</h2>
            {deskChecks.map((label,i)=><div key={label} className={s.inspect}>
              <button aria-expanded={attempt.checks.includes(i)}
                onClick={()=>set(current=>({...current,checks:toggleDesk(current.checks,i),choice:undefined}))}>
                {attempt.checks.includes(i)?"✓ ":""}{label}</button>
              {attempt.checks.includes(i) && <p>{card.checks[i]}</p>}
            </div>)}
          </>}
          {card.kind==="chemistry" && <>
            <h2>What changed from the prior recording?</h2>
            {attempt.report ? <><p><b>Your observation</b> · {trendOptions[attempt.trend!]}</p><p className={s.report}>{card.report}</p></> :
              <><Options options={trendOptions} value={attempt.trend} select={trend=>patch({trend})}/>
                <button className={panel.go} disabled={attempt.trend==null} onClick={()=>patch({report:true})}>Lock observation and open report</button></>}
          </>}
          {(ready || card.kind==="map") && <>
            <h2>{card.kind==="repair"?"What would you correct?":"Which conclusion is supported?"}</h2>
            <Options options={card.kind==="repair"?repairOptions:card.choices} value={attempt.choice} select={choice=>patch({choice})}/>
            <button className={panel.go} disabled={paused || !ready || attempt.choice==null}
              onClick={()=>{
                if (!claim()) return;
                const passed = gradeDesk(card,attempt).ok;
                answerFeedback(passed,{inline:true});
                save(passed);
                finish(true);
              }}>
              {card.kind==="repair"?"Check repair":"Check findings"}
            </button>
          </>}
        </>}
      </section>
    </div>
    <small>{disclaimer}</small>
  </div>;
}

export default function DiagnosticDesk({back,playerKey,paused=false}:{back:()=>void;playerKey:string;paused?:boolean}) {
  const key="lead-ii.desk.v1."+playerKey;
  const [misses,update]=useState(()=>{
    try {return deskMisses(localStorage.getItem(key));} catch {return [];}
  });
  const [queue,open]=useState<DeskCase[]>([]);
  const heading=useRef<HTMLHeadingElement>(null);
  const card=queue[0];
  useLayoutEffect(()=>{if(!card) heading.current?.focus();},[card]);
  function save(ok:boolean) {
    const revised=misses.filter(id=>id!==card.id);
    if(!ok) revised.push(card.id);
    update(revised);
    try {localStorage.setItem(key,JSON.stringify(revised));} catch { /* Session-only retry. */ }
  }
  return <main className={s.desk}>
    {card ? <DeskRound key={card.id} card={card} back={()=>open([])} paused={paused} save={save}
      next={queue.length>1?()=>open(queue.slice(1)):undefined}/> :
      <div className={s.stage}>
        <div className={s.bar}><button onClick={back}><ArrowLeft aria-hidden size={16}/>Back</button>
          {!!misses.length && <button className={panel.go} onClick={()=>open(deskCases.filter(c=>misses.includes(c.id)))}>Retry missed ({misses.length})</button>}
        </div>
        <h1 ref={heading} data-focus tabIndex={-1}>Diagnostic desk</h1>
        <p>Choose a worked example or start with any case. Missed cases stay on this device.</p>
        <div className={s.lanes}>{lanes.map(({kind,title,skill,Icon})=>{
          const cases=deskCases.filter(c=>c.kind===kind);
          return <section key={kind}>
            <Icon size={28} aria-hidden/>
            <h2>{title}</h2><p>{skill}</p>
            {cases.map((c,i)=><button key={c.id} onClick={()=>open(cases.slice(i))}>
              <span><small>{c.phase}{misses.includes(c.id)?" · Retry":""}</small>{c.title}</span>
              <ArrowRight size={16} aria-hidden/>
            </button>)}
          </section>;
        })}</div>
        <small>{disclaimer}</small>
      </div>}
  </main>;
}
