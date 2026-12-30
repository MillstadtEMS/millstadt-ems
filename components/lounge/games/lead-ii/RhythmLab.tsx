import { answerFeedback, Verdict } from "./AnswerFeedback";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, ExternalLink, Ruler } from "lucide-react";
import { deck, drills, presentDrill, references, tiers, type Drill, type Tier } from "@/lib/lounge/games/lead-ii/advanced";
import { epEvidence, EP_CLUES, EP_NAMES, EP_RULE, LAB_TIMINGS, type Timing } from "@/lib/lounge/games/lead-ii/clinical";
import { defaultSeed } from "@/lib/lounge/games/lead-ii/quiz/rng";
import { Trace } from "./Quiz";
import type { SweepHandle } from "./Sweep";
import Layer from "./Layer";
import Paper from "./Paper";
import { acquireStrip, type PaperSheet } from "./paperData";
import EpLadder from "./EpLadder";
import s from "./Lab.module.css";
import panel from "./Panel.module.css";

type Session = { tier:Tier; cards: Drill[]; index:number; errors:string[] };
type Props = { paused:boolean; quit:()=>void; player:string };
const title = (tier:Tier) => tiers.find(t => t.id === tier)!.name;
const summary = (correct:number, total:number) => correct + " of " + total + " correct";

function read(key:string) {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "{}");
    return drills.flatMap(d => typeof data?.[d.id] === "boolean" ? [[d.id,data[d.id]] as const] : []);
  } catch { return []; }
}

export default function RhythmLab({paused, quit, player}:Props) {
  const key = "lead-ii.study.v1." + player;
  const [record, update] = useState(() => new Map(read(key)));
  const [session, set] = useState<Session>();
  const [compare, show] = useState(false);
  function begin(tier:Tier, missed?:string[]) {
    set({tier,cards:deck(tier,defaultSeed(),missed), index:0, errors:[]});
  }
  if (compare) return <Study paused={paused} quit={quit} back={() => show(false)}/>;
  if (session) {
    const {tier,cards,index,errors} = session;
    if (index < cards.length) return <Study paused={paused} quit={quit} key={index} card={cards[index]}
      position={(index+1)+" / "+cards.length} back={() => set(undefined)}
      save={ok => {
        const updated = new Map(record).set(cards[index].id,ok);
        update(updated);
        try { localStorage.setItem(key,JSON.stringify(Object.fromEntries(updated))); } catch { /* Session only. */ }
        if (!ok) set({...session,errors:[...errors,cards[index].id]});
      }}
      next={() => set({...session,index:index+1})}/>;
    return <main className={s.menu}>
      <p className={panel.kicker}>{title(tier)}</p>
      <h1>{summary(cards.length-errors.length,cards.length)}</h1>
      <div className={panel.row}>
        {errors.length > 0 && <button className={panel.go} onClick={() => begin(tier,errors)}>Retry missed strips ({errors.length})</button>}
        <button onClick={() => begin(tier)}>New round</button>
        <button onClick={() => set(undefined)}>All tiers</button>
      </div>
      <ol className={s.review}>{cards.map(d => <li key={d.id}>
        <strong>{errors.includes(d.id) ? "Review" : "Correct"} · {d.choices[d.answer]}</strong>
        <p>{d.why}</p>
      </li>)}</ol>
    </main>;
  }

  return <main className={s.menu}>
    <h1 data-focus tabIndex={-1}>Rhythm Lab</h1>
    <p>{drills.length} strips and case reports. Work at your own pace. Your latest answer to each case stays on this device.</p>
    <div className={s.tiers}>
      {tiers.map((t,i) => {
        const subset = drills.filter(d => d.tier === t.id);
        const missed = subset.filter(d => record.get(d.id) === false);
        const correct = subset.filter(d => record.get(d.id)).length;
        return <section key={t.id}>
          <button onClick={() => begin(t.id)}>
            <small>0{i+1}</small>
            <span><b>{t.name}</b>{t.detail}</span>
            <ChevronRight size={21} aria-hidden/>
          </button>
          <div className={s.track} aria-hidden>{subset.map(d => <i key={d.id} data-hit={record.get(d.id)}/>)}</div>
          <div className={s.marks}>{summary(correct,subset.length)}
            {!!missed.length && <button onClick={() => begin(t.id,missed.map(d=>d.id))}>Retry {missed.length} missed</button>}
          </div>
        </section>;
      })}
    </div>
    <button className={s.compare} onClick={() => show(true)}>
      <span><b>Compare AVNRT</b>Slow–fast, fast–slow, slow–slow and a borderline recording at the same rate.</span>
      <ArrowRight aria-hidden/>
    </button>
    <p>Adult examples for practice. The strip is simulated. Other leads, prior ECGs and EP reports described in a case are separate findings.</p>
    <Reference href={references.index} label="LITFL ECG A–Z"/>
  </main>;
}

function Reference({href,label}:{href:string;label:string}) {
  return <a href={href} target="_blank" rel="noreferrer">{label}<ExternalLink aria-hidden size={15}/></a>;
}

function TimingInfo({timing}:{timing:Timing}) {
  const {va,ratio} = epEvidence(timing);
  return <div className={s.timing}>
    <EpLadder timing={timing}/>
    <p>VA at His = HA − HV = <b>{va} ms</b>. AH/HA = <b>{ratio.toFixed(2)}</b>.</p>
    <details><summary>How to classify the intervals</summary>
      <p>{EP_RULE}</p><Reference href={references.limitations} label="Why the subgroups are debated"/>
    </details>
  </div>;
}

export function Study({card: original,position,paused,quit,back,save,next}: {
  card?:Drill; position?:string; paused:boolean; quit():void; back():void; save?(right:boolean):void; next?():void;
}) {
  const [reportOpen, reveal] = useState(false);
  const [replay, restart] = useState(0);
  const [selected, pick] = useState<number>();
  const answered = useRef(false);
  const card = original && presentDrill(original, reportOpen);
  const surfaceOnly = card?.nodalStudy && !reportOpen;
  const [index, switchTo] = useState(0);
  const [sheet, open] = useState<PaperSheet>();
  const [held, hold] = useState(false);
  const scope = useRef<SweepHandle>(null);
  const findings = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const region = findings.current;
    if (!region) return;
    region.scrollTop = 0;
    if (original) region.focus({preventScroll:true});
  },[original, selected, index, reportOpen]);
  const timing = original ? original.timing : LAB_TIMINGS[index];
  const name = card ? title(card.tier) : "AVNRT";
  return <main className={s.study}>
    <div className={s.tools}>
      <button onClick={back} aria-label="All tiers"><ArrowLeft size={17}/></button>
      <strong>{name} {position}</strong>
      <button aria-pressed={held} onClick={() => hold(!held)}>{held ? "Live" : "Freeze"}</button>
      <button onClick={() => {
        const strip = scope.current?.strip(10);
        if (strip?.points.length) open(acquireStrip(strip));
      }}><Ruler size={16}/>Strip</button>
    </div>
    <div className={s.instrument}>
      <Trace key={index + "-" + replay} rhythm={card?.rhythm ?? "atrial.avnrt"} paused={paused || held || !!sheet}
        timing={timing && epEvidence(timing).coherent ? timing : undefined} scopeRef={scope}/>
      {!card && <div className={s.variants}>{EP_NAMES.map((label,i) =>
        <button key={label} aria-pressed={index === i} onClick={() => {switchTo(i); hold(false);}}>
          {index === i && <Check size={16} aria-hidden/>}{label}
        </button>)}</div>}
    </div>
    <section ref={findings} tabIndex={-1} className={s.evidence} aria-label={selected == null ? "Case findings" : "Answer review"}>
      {!card && timing ? <>
        <h2>{EP_NAMES[index]}</h2>
        <p>{EP_CLUES[index]}</p>
        <TimingInfo timing={timing}/>
        <p>These examples assume an EP study has already established AVNRT. You cannot measure AH or HA from Lead II.</p>
        <Reference href={references.timing} label="ESC timing table"/>
      </> : card && selected === undefined ? <>
        <p>{card.observation}</p>
        {card.nodalStudy && card.timing && <EpLadder timing={card.timing}/>}
        <h2>{card.question}</h2>
        {card.choices.map((choice,i) => <button key={choice} disabled={paused} onClick={() => {
          if (paused || document.hidden || answered.current) return;
          answered.current = true;
          answerFeedback(i === card.answer,{inline:true});
          pick(i);
          if (!surfaceOnly) save?.(i === card.answer);
        }}>{choice}</button>)}
      </> : card && selected != null && <div className={s.solution} key="review">
        <div role="status">
          <strong><Verdict passed={card.answer === selected}>{card.answer === selected ? "Correct" : "Review this one"}</Verdict></strong>
          <h2>{card.choices[card.answer]}</h2>
          {card.answer !== selected && <p>Your answer was “{card.choices[selected]}”.</p>}
        </div>
        <p>{card.why}</p>
        {card.nodalStudy && card.timing && <TimingInfo timing={card.timing}/>}
        <p>{surfaceOnly ? "Reassess the same strip after opening the report. Only that second answer counts toward your practice record." : card.limit}</p>
        <div className={panel.row}>
          {surfaceOnly ? <button className={panel.go} onClick={() => {answered.current = false; pick(undefined); reveal(true);}}>
            Open EP report <ArrowRight size={17}/>
          </button> : <button className={panel.go} onClick={next}>Continue <ArrowRight size={17}/></button>}
          <button onClick={() => {hold(false); restart(r => r+1);}}>Replay strip</button>
          <Reference href={card.source} label="Read the source"/>
        </div>
      </div>}
    </section>
    {sheet && <Layer title="Rhythm strip" wide close={() => open(undefined)} quit={quit}><Paper sheet={sheet}/></Layer>}
  </main>;
}
