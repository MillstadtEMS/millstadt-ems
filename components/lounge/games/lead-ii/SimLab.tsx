"use client";

import { useStationCommit } from "./useStationCommit";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, ClipboardList, Clock3, HeartPulse, Lightbulb, Radio, RotateCcw, Stethoscope } from "lucide-react";
import type { Patient } from "@/lib/lounge/games/lead-ii/patient";
import { medicationStatus } from "@/lib/lounge/games/lead-ii/medications";
import { supportStatus } from "@/lib/lounge/games/lead-ii/support";
import { SIM_LAB, type SimCase } from "@/lib/lounge/games/lead-ii/simLabClinical";
import { hint, simCase, simDebrief, simFindings, simReady } from "@/lib/lounge/games/lead-ii/simLab";
import { answerFeedback, Verdict } from "./AnswerFeedback";
import s from "./SimLab.module.css";

function stamp(seconds: number) {
  const total = Math.floor(seconds);
  return [Math.floor(total / 60), total % 60].map(v => String(v).padStart(2, "0")).join(":");
}

export function SimLabMenu({ back, launch }: { back(): void; launch(id: string): void }) {
  const claim = useStationCommit(false);
  return <main className={s.frame}>
    <div className={s.page}>
      <div className={s.nav}>
        <button onClick={back}><ArrowLeft size={17} aria-hidden/> All modes</button>
        <span>Fictional adults · Unranked</span>
      </div>
      <header className={s.intro}>
        <div><div className={s.label}><Radio size={17} aria-hidden/> Dispatch</div>
          <h1 data-focus tabIndex={-1}>Sim Lab</h1></div>
        <p>Take the call, examine your patient and choose care on the monitor. Open <strong>Chart</strong> for findings, hints and handoff. Reassess as the patient changes.</p>
      </header>
      <div className={s.calls}>
        {SIM_LAB.map((c, i) => <button key={c.id} onClick={() => { if (claim()) launch(c.id); }}>
          <span className={s.label}>Case {String(i + 1).padStart(2, "0")}</span>
          <strong>{c.title}</strong>
          <span>{c.dispatch}</span>
          <b>Take call <ArrowRight size={18} aria-hidden/></b>
        </button>)}
      </div>
    </div>
  </main>;
}

// The active chart uses findings released by the case, never the answer key,
// hidden rhythm code or unmeasured pressure. Handover uses the same record.
function Findings({ p }: { p: Patient }) {
  const findings = simFindings(p);
  return <section className={s.panel}>
    <h2><Stethoscope size={20} aria-hidden/> Patient findings</h2>
    {findings.length ? <dl className={s.facts}>{findings.map(({ label, text }, i) =>
      <div key={i}><dt>{label}</dt><dd>{text}</dd></div>)}</dl> : <p>No findings recorded yet.</p>}
  </section>;
}

function Rechecks({p}: {p:Patient}) {
  const record = p.observations;
  if (!record) return null;
  return <section className={s.rechecks} aria-label="Recorded reassessments">
    <h3>First and latest checks</h3>
    <div className={s.pairs}>
      {([["cuff","Cuff pressure"],["pulse","Pulse check"],["survey","Bedside exam"]] as const).map(([key, title]) => {
        const readings = record[key];
        if (!readings?.length) return <div key={key}><strong>{title}</strong><p>No check recorded</p></div>;
        const first = readings[0], last = readings[readings.length-1];
        return <div key={key}>
          <strong>{title}</strong>
          <p><time>{stamp(first.at)}</time> {first.text}</p>
          {first !== last ? <p className={s.latest}><time>{stamp(last.at)}</time> {last.text}</p>
            : <small>One check recorded</small>}
        </div>;
      })}
    </div>
  </section>;
}

function Care({ p }: { p: Patient }) {
  const medication = medicationStatus(p);
  const support = supportStatus(p);
  return <section className={s.panel}>
    <h2><HeartPulse size={20} aria-hidden/> Care record</h2>
    <Rechecks p={p}/>
    {support.map((text, i) => <p key={i}>{text}</p>)}
    {p.pacing && <p>Pacing selected at {p.pacerRate}/min · {p.current} mA. Verify mechanical response separately.</p>}
    {p.shockCount != null && p.lastShockAt != null &&
      <p>Shocks delivered · {p.shockCount}. Last delivery at {stamp(p.lastShockAt)}.</p>}
    {p.cpr && <p>Compressions in progress.</p>}
    {medication.length ? <ul className={s.drugs}>{medication.map((item, i) =>
      <li key={i} data-risk={item.risk}>
        <strong><time>{stamp(p.drugs[i].started)}</time> {item.label} · {item.phase}</strong>
        <p>{item.observation}</p>
      </li>)}</ul> : <p>No medication recorded.</p>}
    <details>
      <summary>Recent events</summary>
      <ol className={s.events}>{p.events.map((event, i) =>
        <li key={i}><time>{stamp(event.at)}</time><span>{event.label}</span></li>)}</ol>
    </details>
  </section>;
}

type ChartProps = { p: Patient; close(): void; finish(): void };

export function SimLabAssessment({ p, close, finish }: ChartProps) {
  const c = simCase(p);
  const [leaving, setLeaving] = useState(false);
  const claim = useStationCommit(false);
  const complete = () => { if (claim()) finish(); };
  if (!c) return <button onClick={close}>Return to monitor</button>;
  const ready = simReady(p);
  const busy = !!p.effect || p.charge !== "off";
  return <div className={s.chart}>
    <div className={s.stack}>
      <div className={s.nav}>
        <h2>{c.title}</h2>
        <time><Clock3 size={16} aria-hidden/> {stamp(p.time)}</time>
      </div>
      <aside className={s.focus}>
        <strong>{p.assessed ? "Care objective" : "Dispatch"}</strong>
        <p>{p.assessed ? c.mission : p.dispatch}</p>
      </aside>
      <details className={s.hint}>
        <summary><Lightbulb size={18} aria-hidden/> Guided hint</summary>
        <p>{hint(p)}</p>
      </details>
      <div className={s.columns}>
        <Findings p={p}/>
        <Care p={p}/>
      </div>
      <section className={s.panel}>
        <h2><ClipboardList size={20} aria-hidden/> Handoff</h2>
        <p>{busy ? "Return to the monitor and resolve the pending intervention before handoff."
          : ready ? "The handoff is available. Review what changed and what still needs attention."
          : "Check your findings and repeat the assessment, pulse and pressure after care."}</p>
        <div className={s.actions}>
          <button onClick={close}>Return to monitor</button>
          {ready && !busy && <button className={s.primary} onClick={complete}>Start handoff <ChevronRight size={18} aria-hidden/></button>}
          {!ready && !busy && !leaving && <button onClick={() => setLeaving(true)}>Review incomplete case</button>}
        </div>
        {!ready && !busy && leaving && <div className={s.stack}>
          <p role="alert" className={s.pending}>Reviewing now ends this attempt. You can retry from the beginning.</p>
          <div className={s.actions}><button onClick={() => setLeaving(false)}>Keep working</button>
            <button className={s.stop} onClick={complete}>End incomplete attempt</button></div>
        </div>}
      </section>
    </div>
  </div>;
}

type ReviewProps = { p: Patient; back(): void; retry(): void; children?: ReactNode };

export function SimLabReview(props: ReviewProps) {
  const c = simCase(props.p);
  if (!c) return <button onClick={props.back}>Case list</button>;
  return <Handoff key={c.id} {...props} c={c}/>;
}

function Handoff({ c, p, back, retry, children }: ReviewProps & { c: SimCase }) {
  const [choice, select] = useState<number>();
  const [submitted, submit] = useState(false);
  const claim = useStationCommit(submitted);
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (submitted && title.current) {
      title.current.focus({ preventScroll: true });
      title.current.scrollIntoView({ block: "start" });
    }
  }, [submitted]);
  const result = submitted && choice != null ? simDebrief(p, choice) : undefined;
  const correct = choice === c.answer;
  function handoff() {
    if (choice == null || !claim()) return;
    answerFeedback(correct, { inline: true });
    submit(true);
  }
  const ready = simReady(p);
  return <main className={s.frame}><div className={s.page}>
    <div className={s.nav}>
      <button onClick={back}><ArrowLeft size={17} aria-hidden/> Case list</button>
      <span>Sim Lab · {stamp(p.time)} · {ready ? "Handoff" : "Incomplete attempt"}</span>
    </div>
    <h1 className={s.caseTitle} tabIndex={-1} data-focus>{c.title}</h1>
    {!result ? <>
      <p>Give a brief report aloud. Compare your first and latest findings. Which change matters most, what is still uncertain, and what do you need the receiving team to do?</p>
      <details className={s.record}>
        <summary>Review your patient record</summary>
        <div className={s.columns}><Findings p={p}/><Care p={p}/></div>
        {children}
      </details>
      <section className={s.panel}>
        <div className={s.label}>Handoff decision</div>
        <h2 id="sim-decision">{c.question}</h2>
        <div className={s.choices} role="group" aria-labelledby="sim-decision">
          {c.choices.map((option, index) =>
            <button key={index} onClick={() => select(index)} aria-pressed={choice === index}>
              <b>{String.fromCharCode(65 + index)}</b><span>{option}</span>
            </button>)}
        </div>
        <div className={s.actions}>
          <button className={s.primary} disabled={choice == null} onClick={handoff}>Give report <ArrowRight size={18} aria-hidden/></button>
        </div>
      </section>
    </> : <>
      <section className={s.panel} aria-label="Handoff feedback">
        <h2 ref={title} tabIndex={-1}><Verdict passed={correct}>{correct ? "Handoff decision supported" : "Revisit your decision"}</Verdict></h2>
        <p><strong>You chose</strong> · {c.choices[choice!]}</p>
        <p>{result.feedback}</p>
        {!correct && <p><strong>Best answer</strong> · {c.choices[c.answer]}</p>}
        <p><strong>{c.diagnosis}</strong> · {result.why}</p>
        <details>
          <summary>Compare all answers</summary>
          <div className={s.stack}>{c.choices.map((option, i) => <div key={i}>
            <strong>{i === c.answer ? "Best answer · " : ""}{option}</strong><p>{result.reasons[i]}</p>
          </div>)}</div>
        </details>
      </section>
      <div className={s.actions}>
        <button className={s.primary} onClick={retry}><RotateCcw size={17} aria-hidden/> Retry case</button>
        <button onClick={back}>Choose another case</button>
      </div>
      <div className={s.columns}>
        <section className={s.panel}>
          <h2>{result.passed ? "Care objectives met" : "What to revisit"}</h2>
          <ul className={s.checks}>{result.checklist.map(({ label, done }, i) =>
            <li key={i} data-done={done}>
              {done ? <Check size={17} aria-hidden/> : <RotateCcw size={16} aria-hidden/>}
              <span><strong>{done ? "Done" : "Review"}</strong> · {label}</span>
            </li>)}</ul>
          {p.unsafe.length > 0 && <><h3>Safety review</h3>{p.unsafe.map((issue,i)=><p className={s.pending} key={i}>{issue}</p>)}</>}
        </section>
        <section className={s.panel}>
          <h2>SBAR handoff</h2>
          <p>Compare this report with yours.</p>
          <dl className={s.sbar}>
            {([["s","Situation"],["b","Background"],["a","Assessment"],["r","Recommendation"]] as const).map(([key, label]) =>
              <div key={key}><dt>{label}</dt><dd>{result.sbar[key]}</dd></div>)}
          </dl>
        </section>
      </div>
      {children}
      <div className={s.columns}><Findings p={p}/><Care p={p}/></div>
      <details className={s.record}>
        <summary>Clinical references</summary>
        <div className={s.actions}>{result.sources.map(({ label, href }, i) =>
          <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}</div>
      </details>
    </>}
  </div></main>;
}
