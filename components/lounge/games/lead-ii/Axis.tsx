"use client";

import { useStationCommit } from "./useStationCommit";
import { answerFeedback, Verdict } from "./AnswerFeedback";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { axisCases, axisSources, axisGame as game, voltageRules, type AxisCase, type Pair } from "@/lib/lounge/games/lead-ii/axisClinical";
import { angles, axisGrade, evidence, leadGroups } from "@/lib/lounge/games/lead-ii/axis";
import { msToMm } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import panel from "./Panel.module.css";
import s from "./Axis.module.css";

const tracks = {direction:"Frontal axis",span:"Low voltage",sum:"LVH voltage"};
type Props = {back:()=>void;playerKey:string;paused?:boolean};
function read(key:string):string[] {
  try {
    const ids=JSON.parse(localStorage.getItem(key)??"[]");
    return axisCases.filter(c=>!c.example && Array.isArray(ids) && ids.includes(c.key)).map(c=>c.key);
  } catch {return [];}
}
export default function Axis({back,playerKey,paused=false}:Props) {
  const key="lead-ii.axis.v1."+playerKey;
  const [deck,set]=useState<AxisCase[]>([]);
  const [attempt,restart]=useState(0);
  const [missed,update]=useState(()=>read(key));
  const focus=useRef<HTMLHeadingElement>(null);
  const card=deck[0];
  useLayoutEffect(()=>{if(!card)focus.current?.focus();},[card]);
  if(card) return <AxisSheet key={card.key+attempt} card={card} paused={paused}
    back={()=>set([])} replay={()=>restart(n=>n+1)} next={()=>set(deck.slice(1))} last={deck.length===1}
    save={ok=>{
      const ids=missed.filter(id=>id!==card.key);
      if(!ok) ids.push(card.key);
      update(ids);
      try {localStorage.setItem(key,JSON.stringify(ids));} catch { /* Session only. */ }
    }}/>;
  return <main className={s.menu}>
    <button onClick={back}><ArrowLeft aria-hidden size={16}/>Menu</button>
    <h1 tabIndex={-1} data-focus ref={focus}>Axis and voltage</h1>
    <p>Turn the vector, compare peak-to-peak spans or build a Sokolow–Lyon sum. Practice stays on this device.</p>
    <div className={s.cards}>{Object.entries(tracks).map(([kind,title])=>{
      const cards=axisCases.filter(c=>c.kind===kind);
      return <section key={kind}><h2>{title}</h2>
        <button onClick={()=>set(cards)}>Worked example</button>
        <button className={panel.go} onClick={()=>set(cards.slice(1))}>Practice · {cards.length-1} strips <ArrowRight aria-hidden size={15}/></button>
      </section>;
    })}</div>
    {missed.length>0 && <button onClick={()=>set(axisCases.filter(c=>missed.includes(c.key)))}>Retry {missed.length} missed</button>}
    <p>Draft: awaiting clinical review · Unranked adult practice. This fictional simulation is not a medical device or a substitute for protocol.</p>
  </main>;
}
const point=(deg:number,r:number)=>[100+r*Math.cos(deg*Math.PI/180),100+r*Math.sin(deg*Math.PI/180)];
function Vector({value,move,locked}:{value:number;move:(v:number)=>void;locked:boolean}) {
  const [x,y]=point(value,65);
  return <svg className={s.wheel} viewBox="0 0 200 200" role="img" aria-label={"Selected vector "+value+" degrees. Use the slider to adjust."}
    onClick={e=>{
      if(locked)return;
      const box=e.currentTarget.getBoundingClientRect();
      const angle=180/Math.PI*Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2);
      move(Math.round(angle/game.angleStep)*game.angleStep);
    }}>
    <circle cx="100" cy="100" r="70" fill="#102635" stroke="#386075"/>
    {Object.entries(angles).map(([lead,deg])=>{
      const [a,b]=point(deg,70),[u,v]=point(deg+180,70),[tx,ty]=point(deg,84);
      return <g key={lead}><line x1={a} y1={b} x2={u} y2={v} stroke="#547584"/>
        <text x={tx} y={ty+4} textAnchor="middle" fill="#c3dde9" fontSize={11}>{lead}</text></g>;
    })}
    <line x1="100" y1="100" x2={x} y2={y} stroke="#51f598" strokeWidth="3"/>
    <path d="M168 100l-12 -6v12Z" fill="#51f598" transform={"rotate("+value+" 100 100)"}/>
    <circle cx={100} cy={100} r="3" fill="#fff"/>
  </svg>;
}
function Paper({leads,tall}:{leads:Record<string,Pair>;tall:boolean}) {
  const id=useId(), rows=Object.entries(leads), width=rows.length*15, base=tall?25:15, height=base*2;
  return <div className={s.paper} role="region" tabIndex={0} aria-label={"Calibrated QRS samples from "+Object.keys(leads).join(", ")}>
    <svg aria-hidden="true" viewBox={"0 0 "+width+" "+height} style={{minWidth:width*5,maxWidth:width*9}}>
      <defs><pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
            {/* Draw both sides of each tile so no major line loses half its width at the seam. */}
        <path d="M1 0V5 M2 0V5 M3 0V5 M4 0V5 M0 1H5 M0 2H5 M0 3H5 M0 4H5" stroke="#e3a8ad" strokeWidth=".13"/>
        <path d="M0 0H5V5H0Z" stroke="#be606f" strokeWidth=".22" fill="none"/>
      </pattern></defs>
      <rect width={width} height={height} fill={"url(#"+id+")"}/>
      {rows.map(([name,[a,b]],i)=><g key={name} transform={"translate("+(15*i)+" 0)"}>
        <text x={1} y={3} fontSize="2.25" fontWeight="bold" fill="#502532">{name}</text>
        <path d={"M0 "+base+"H5 L"+(5+msToMm(game.firstMs))+" "+(base-a)+" L"+(5+msToMm(game.secondMs))+" "+(base-b)+" L"+(5+msToMm(game.qrsMs))+" "+base+" H14.6"}
          stroke="#132533" strokeWidth=".3" fill="none" strokeLinejoin="round"/>
      </g>)}
    </svg>
  </div>;
}
type Sheet = {card:AxisCase;paused:boolean;back:()=>void;replay:()=>void;next:()=>void;last:boolean;save:(pass:boolean)=>void};
export function AxisSheet({card,paused,back,replay,next,last,save}:Sheet) {
  const {limb,chest}=leadGroups(card);
  const key=evidence(card), direction=card.kind==="direction", sum=card.kind==="sum";
  const [answer,pick]=useState("");
  const [trial,move]=useState(0);
  const [done,finish]=useState(!!card.example);
  const [compare,show]=useState(true);
  const review=useRef<HTMLElement>(null);
  const claim=useStationCommit(done,paused);
  const grade=axisGrade(card,trial,answer);
  const shown=done && compare?key.value:trial;
  const min=direction?-180:0, max=direction?180:sum?50:20, step=direction?game.angleStep:1;
  const label=direction?"Frontal axis in degrees":sum?"Voltage sum in millimeters":"Largest "+card.focus+" span in millimeters";
  useLayoutEffect(()=>{review.current?.focus();if(review.current) review.current.scrollTop=0;},[done]);
  const sources:Array<keyof typeof axisSources>=direction?["axis","conduction","posterior"]:sum?["lvh","study"]:["low","voltage"];
  return <main className={s.layout}>
    <div className={s.top}><button aria-label="Axis menu" onClick={back}><ArrowLeft aria-hidden size={16}/></button>
      <h1>{tracks[card.kind]} · {card.example?"Example":card.transfer?"Transfer":"Practice"}</h1>
      <button onClick={replay}><RotateCcw aria-hidden size={16}/>Replay</button>
    </div>
    <section className={s.signals} aria-label="QRS paper and controls">
      <small>QRS excerpts · 25 mm/s · 10 mm/mV · 1 mm = 40 ms × 0.1 mV · 5 mm = 200 ms × 0.5 mV</small>
      {!sum && <Paper leads={limb} tall={false}/>}
      {!direction && <Paper leads={chest} tall={sum}/>}
      {direction && <Vector value={shown} move={move} locked={done||paused}/>}
      <strong aria-live="polite">{label} · {shown}{key.unit}</strong>
      {!done ? <div className={s.slider}>
        <button disabled={paused||trial<=min} aria-label="Decrease estimate" onClick={()=>move(v=>Math.max(min,v-step))}>−</button>
        <input type="range" min={min} max={max} step={step} value={trial} aria-label={label} disabled={paused} onChange={e=>move(+e.target.value)}/>
        <button disabled={paused||trial>=max} aria-label="Increase estimate" onClick={()=>move(v=>Math.min(max,v+step))}>+</button>
      </div>: !card.example && <button onClick={()=>show(!compare)}>{compare?"Compare my estimate":"Show reference"}</button>}
      <details><summary>Text tracing · signed deflections</summary>
        <p>Early and late deflections from baseline, in mm.</p>
        {Object.entries({...limb,...chest}).map(([lead,values])=><p key={lead}>{lead} · {values.join(" then ")}</p>)}
      </details>
    </section>
    <section ref={review} tabIndex={-1} className={s.review} aria-label={done?"Axis and voltage feedback":"Measurement task"}>
      <span className={panel.kicker}>Adult practice · Unranked</span>
      <p>Electrode placement, contact and gain verified. {card.report}</p>
      {done ? <>
        <strong role="status">{card.example?"Worked example":<Verdict passed={grade.passed}>{grade.passed?"Correct":"Review this strip"}</Verdict>}</strong>
        <h2>{key.choice}</h2>
        {!card.example && !grade.passed && <p>You selected {answer} with {trial}{key.unit}. {grade.measured?"Your measurement fits. Recheck the interpretation.":"Recheck your measurement against the grid."}</p>}
        <p>{key.detail} {card.why}</p><p>{card.limit}</p>
        <button className={panel.go} onClick={next}>{last?"Choose activity":card.example?"Try a strip":"Next strip"}</button>
      </>:null}
      <h2>{direction?"Set the vector and interpret it":sum?"Build the Sokolow–Lyon sum":"Measure the largest "+card.focus+" span"}</h2>
      <p>{direction?"Add the signed deflections in each limb lead. Tap the wheel or use the slider to point toward the net QRS. I is 0°, II +60°, aVF +90°. A balanced lead suggests a perpendicular axis. The reference sector here runs from −30° to +90°.":
        sum?"Add S depth in V1 to the taller R height in V5 or V6. Measure each from baseline. Compare with ≥"+voltageRules.sokolowAtLeast+" mm.":
        "Set the slider to the largest peak-to-peak QRS span in the "+card.focus+" group. Then identify every group that qualifies. All six limb spans must be <"+voltageRules.limbBelow+" mm or all six chest spans <"+voltageRules.chestBelow+" mm."}</p>
      <small>Practice allowance ±{key.allow}{key.unit}. Apply the interpretation rule to the original paper.</small>
      {done ? sources.map(src=><a key={src} href={axisSources[src][1]} target="_blank" rel="noreferrer">{axisSources[src][0]}</a>):
        <>{card.choices.map(choice=><button key={choice} onClick={()=>pick(choice)} aria-pressed={answer===choice}>{answer===choice?"✓ ":""}{choice}</button>)}
          <button className={panel.go} disabled={paused||!answer} onClick={()=>{
            if (!claim()) return;
            answerFeedback(grade.passed,{inline:true});
            save(grade.passed);
            finish(true);
          }}>Check estimate</button></>}
    </section>
  </main>;
}
