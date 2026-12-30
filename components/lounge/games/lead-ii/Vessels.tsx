import { useStationCommit } from "./useStationCommit";
import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, RotateCcw, Ruler, ScanLine } from "lucide-react";
import { VESSEL_DURATION, VESSEL_HZ, vesselCases, type VesselCase } from "@/lib/lounge/games/lead-ii/vesselClinical";
import { Verdict, answerFeedback } from "./AnswerFeedback";
import { gradeVessel, vesselTraces, type VesselTrace } from "@/lib/lounge/games/lead-ii/vessel";
import { ECG_GRID_STANDARD as grid } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import s from "./Vessels.module.css";

const second = grid.paperSpeedMmPerSec, gain = grid.voltageGainMmPerMv;
const panel = second * 2;
const signed = (mm:number) => (mm>0?"+":"")+Number(mm.toFixed(2))+" mm";

type Plot = {traces:VesselTrace[]; focus?:string; measures:boolean};
export const VesselSheet = memo(function VesselSheet({traces,focus,measures}:Plot) {
  const tile=useId();
  const cols=focus?1:4;
  const rowHeight=34;
  const extra=traces.length>12;
  const width=cols*panel+17;
  const height=(focus?1:extra?5:4)*rowHeight+6;
  const shown=focus?traces.filter(t=>t.lead===focus):traces;
  const rhythm=traces.find(t=>t.lead==="II");
  function channel(t:VesselTrace,col:number,row:number,continuous=false){
    const x=14+panel*col, y=row*rowHeight+18;
    const count=VESSEL_HZ*(continuous?VESSEL_DURATION:2);
    let d="";
    for(let i=0;i<count;i++) d+=(i?"L":"M")+(x+i*second/VESSEL_HZ).toFixed(2)+" "+(y-t.samples[i]*gain).toFixed(2);
    const j=x+t.jTime*second/1000;
    return <g key={t.lead+row} data-lead={t.lead}>
      {col===0 && <path d={`M2 ${y}h2v-${gain}h5v${gain}h2`} fill="none" stroke="#213945" strokeWidth=".35"/>}
      {col!==0 && <path d={`M${x} ${y-6}v12`} stroke="#715955" strokeDasharray="1 1" strokeWidth=".26"/>}
      <path d={d} stroke="#101b26" strokeWidth=".34" strokeLinejoin="round" fill="none"/>
      <text x={x+.6} y={y-13.6} fontSize="3.25" fontWeight="800" fill="#0d2334">{t.lead}</text>
      {measures&&!continuous && <>
        <path d={`M${x+1} ${y}h19 M${j} ${y}v${-t.j}`} fill="none" stroke="#005582" strokeWidth=".32" strokeDasharray="1 .55"/>
        <circle cx={j} cy={y-t.j} r=".8" stroke="white" strokeWidth=".2" fill="#005582"/>
        <text x={x+11} y={y-13.6} fontWeight="750" fontSize="3.15" fill="#005582">J {signed(t.j)}</text>
      </>}
    </g>;
  }
  return <svg className={s.sheet} role="img" aria-label={focus ? "Enlarged lead "+focus+", first two seconds" : "Simultaneous ECG panels with a continuous eight-second lead II"} data-format={focus?"lead-detail":"coronary"} viewBox={`0 0 ${width} ${height}`}>
    <defs>
      <pattern id={tile} patternUnits="userSpaceOnUse" width="5" height="5">
        <path d="M1 0V5 M2 0V5 M3 0V5 M4 0V5 M0 1H5 M0 2H5 M0 3H5 M0 4H5" stroke="#e7aaa7" strokeWidth=".14" fill="none"/>
        <path d="M0 0H5V5H0Z" stroke="#c97975" strokeWidth=".24" fill="none"/>
      </pattern>
    </defs>
    <rect width={width} height={height} fill={`url(#${tile})`}/>
    {shown.map((t,i)=>channel(t,focus?0:i<12?Math.floor(i/3):i-12,focus?0:i<12?i%3:3))}
    {!focus && rhythm && channel(rhythm,0,extra?4:3,true)}
    <text x="2" y={height-2} fontSize="2.8" fill="#14252b">{second} mm/s · {gain} mm/mV{!focus && "    SIM    •    2 s per lead    •    II  8 s"}</text>
  </svg>;
});

export function VesselReview({card,territory,vessel}:{card:VesselCase;territory:number;vessel:number}) {
  const result=gradeVessel(card,territory,vessel);
  const worked=card.phase==="Worked example";
  return <div className={s.review}>
    <h2 tabIndex={-1} data-review>{worked?"Read it together":<Verdict passed={result.ok}>{result.ok?"Both decisions supported":"Review the evidence"}</Verdict>}</h2>
    <h3>1 · {card.territories[card.territory]}</h3>
    {!worked&&!result.territory && <p className={s.missed}>You chose {card.territories[territory]}. {card.territoryErrors[territory]}</p>}
    <p>{card.territoryWhy}</p>
    <h3>2 · {card.vessels[card.vessel]}</h3>
    {!worked&&!result.vessel && <p className={s.missed}>You chose {card.vessels[vessel]}. {card.vesselErrors[vessel]}</p>}
    <p>{card.vesselWhy}</p><p>{card.limit}</p>
    <div className={s.cath}><b>Simulated angiogram</b><p>{card.angiogram}</p><small>This later finding was withheld from the ECG prediction.</small></div>
    <details><summary>Check the other choices</summary>
      {[card.territoryErrors,card.vesselErrors].map((reasons,i)=>reasons.map((text,j)=>text&&<p key={j}><b>{(i?card.vessels:card.territories)[j]}</b> · {text}</p>))}
    </details>
    <details><summary>Sources</summary>{card.sources.map(([name,url])=><a key={url} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}</details>
  </div>;
}

type Results = Record<string,boolean>;
function read(key:string):Results {
  try {
    const previous=JSON.parse(localStorage.getItem(key)??"{}");
    return Object.fromEntries(vesselCases.filter(c=>c.phase!=="Worked example"&&typeof previous?.[c.id]==="boolean").map(c=>[c.id,previous[c.id]]));
  } catch {return {};}
}

type RoundProps = {card:VesselCase;paused:boolean;exit():void;next():void;save(ok:boolean):void};
export function Round({card,paused,exit,next,save}:RoundProps) {
  const worked=card.phase==="Worked example";
  const traces=useMemo(()=>vesselTraces(card),[card]);
  const [territory,chooseArea]=useState<number>();
  const [vessel,chooseArtery]=useState<number>();
  const [review,finish]=useState(worked);
  const [focus,zoom]=useState("");
  const [measures,measure]=useState(worked);
  const [scale,magnify]=useState(false);
  const [cycle,restart]=useState(0);
  const [replaying,replay]=useState(false);
  const chart=useRef<HTMLDivElement>(null);
  const panelRef=useRef<HTMLDivElement>(null);
  const claim=useStationCommit(review,paused);
  const step=review?3:territory==null?1:2;
  useLayoutEffect(()=>{
    const pane=panelRef.current;
    if(!pane)return;
    pane.scrollTop=0;
    if(step===3||step===2)pane.querySelector<HTMLElement>(step===3?"[data-review]":"[data-step]")?.focus({preventScroll:true});
    if(step===3||step===2) pane.scrollIntoView({block:"nearest"});
  },[step]);
  useLayoutEffect(()=>{if(chart.current)chart.current.scrollLeft=0;},[focus,cycle]);
  const selected=traces.find(t=>t.lead===focus);
  const correct=territory!==undefined&&vessel!==undefined&&gradeVessel(card,territory,vessel).ok;
  return <main className={s.stage}>
    <header className={s.bar}>
      <button onClick={exit}><ArrowLeft size={16}/> Cases</button>
      <h1 data-focus tabIndex={-1}>Guess the Vessel</h1>
      <span>{card.title} · {card.phase}</span>
    </header>
    <div className={s.split}>
      <div className={s.ecg} role="region" aria-label="ECG and measurements" tabIndex={0}>
        <div className={s.tools}>
          <select aria-label="Inspect lead" value={focus} onChange={e=>{zoom(e.target.value);replay(false);}}>
            <option value="">All leads</option>
            {traces.map(t=><option key={t.lead}>{t.lead}</option>)}
          </select>
          <button onClick={()=>magnify(!scale)} aria-pressed={scale}><ScanLine size={16}/>{scale?"Fit":"Enlarge"}</button>
          <button onClick={()=>measure(!measures)} aria-pressed={measures}><Ruler size={15}/>Measure J</button>
          <button onClick={()=>{restart(n=>n+1);replay(true);}}><RotateCcw size={15}/>Replay</button>
        </div>
        <div className={s.scroll} ref={chart} tabIndex={0} role="region" aria-label="ECG paper. Scroll to inspect enlarged leads.">
          <div className={s.print} data-zoom={scale} data-one={!!focus}>
            <div key={cycle} className={replaying?s.wipe:undefined} onAnimationEnd={()=>replay(false)}
              style={{animationPlayState:paused?"paused":"running"}}>
              <VesselSheet traces={traces} focus={focus} measures={measures}/>
            </div>
          </div>
        </div>
        <p className={s.scale}>25 mm/s · 10 mm/mV · 1 small box = 40 ms × 0.1 mV. Each short lead shows the same first two seconds.{!focus && " The bottom strip shows eight seconds."}</p>
        {selected && <p className={s.detail}>Lead {selected.lead} · First beat {measures?"· J "+signed(selected.j)+" · R "+signed(selected.r)+" · S "+signed(selected.s):"· Turn on Measure J to mark the end of the QRS."}</p>}
        <details open={worked||undefined}><summary>Lead findings in words</summary><p>{card.observations}</p></details>
      </div>
      <div className={s.decisions} ref={panelRef} role="region" aria-label="Clinical reasoning" tabIndex={0}>
        <p className={s.context}>{card.context}</p>
        {review ? <>
          <VesselReview card={card} territory={territory??card.territory} vessel={vessel??card.vessel}/>
          <div className={s.actions}>
            <button className={s.next} onClick={next}>{worked?"Try a case":"Continue"}<ChevronRight size={18}/></button>
            {!worked&&!correct && <button onClick={()=>{finish(false);chooseArea(undefined);chooseArtery(undefined);measure(false);zoom("");}}>Retry case</button>}
          </div>
        </> : <>
          <small>Decision {step} / 2</small>
          <h2 data-step tabIndex={-1}>{step===1?"Where is the strongest injury pattern?":"Which vessel is best supported?"}</h2>
          {step===2 && <button className={s.change} onClick={()=>{chooseArea(undefined);chooseArtery(undefined);}}>Change · {card.territories[territory!]}</button>}
          <div className={s.options} role="group" aria-label={step===1?"Territory":"Vessel"}>
            {(step===1?card.territories:card.vessels).map((label,i)=>
              <button key={step+"-"+label} aria-pressed={step===2?vessel===i:undefined} disabled={paused}
                onClick={()=>{if(!paused){if(step===1)chooseArea(i);else chooseArtery(i);}}}>
                <span>{String.fromCharCode(65+i)}</span>{label}
              </button>)}
          </div>
          {step===2 && <button disabled={paused||vessel==null} className={s.next} onClick={()=>{
            if(territory!=null&&vessel!=null&&claim()){answerFeedback(correct,{inline:true});save(correct);finish(true);measure(true);}
          }}>Check both decisions</button>}
          <p className={s.limit}>A lead pattern can favor one artery or leave several plausible. Give only the level of detail supported by this ECG and history.</p>
        </>}
      </div>
    </div>
  </main>;
}

export default function Vessels({playerKey,back,paused}:{playerKey:string;back():void;paused:boolean}){
  const key="lead-ii.vessels.v1."+playerKey;
  const [results,record]=useState(()=>read(key));
  const [deck,open]=useState<VesselCase[]>([]);
  const [index,select]=useState(0);
  const card=deck[index];
  const practice=vesselCases.filter(c=>c.phase!=="Worked example");
  const missed=practice.filter(c=>results[c.id]===false);
  const start=(cases:VesselCase[],at=0)=>{select(at);open(cases);};
  if(card)return <Round key={card.id} card={card} paused={paused} exit={()=>open([])} next={()=>select(index+1)}
    save={ok=>{
      const revised={...results,[card.id]:ok};
      record(revised);
      try{localStorage.setItem(key,JSON.stringify(revised));}catch{/* Session only. */}
    }}/>;
  return <main className={s.menu}>
    <div className={s.box}>
      <header className={s.bar}><button onClick={back}><ArrowLeft size={16}/> Menu</button><span>Adult practice · Unranked</span></header>
      <div className={s.hero}>
        <div>
          <small>Coronary anatomy · 12-lead ECG</small>
          <h1 data-focus tabIndex={-1}>Guess the Vessel</h1>
          <p>Find the territory. Weigh the artery clues. Then compare your reading with a simulated angiogram.</p>
          <div className={s.actions}>
            <button className={s.next} onClick={()=>start(vesselCases)}>Worked example</button>
            <button onClick={()=>start(practice)}>Start practice</button>
            {missed.length>0&&<button onClick={()=>start(missed)}>Retry missed ({missed.length})</button>}
          </div>
        </div>
        <div className={s.preview}><VesselSheet traces={vesselTraces(vesselCases[0])} measures={false}/></div>
      </div>
      <p className={s.summary}><b>{practice.filter(c=>results[c.id]).length} / {practice.length}</b> solved on this device · Both decisions count.</p>
      {(["Practice","Transfer"] as const).map(phase=><section key={phase}>
        <h2>{phase==="Practice"?"Localize the pattern":"Overlapping territories and mimics"}</h2>
        <div className={s.cases}>
          {practice.filter(c=>c.phase===phase).map(c=><button key={c.id} onClick={()=>start(practice,practice.indexOf(c))}>
            {c.title}<small>{results[c.id]===true?"✓ Solved":results[c.id]===false?"Retry":"Open"}</small>
          </button>)}
        </div>
      </section>)}
      <p className={s.limit}>Fictional adults only. These ECG patterns support working interpretations. Anatomy, angiography and the full clinical evaluation can change them. Training simulation only. Follow local protocol.</p>
    </div>
  </main>;
}
