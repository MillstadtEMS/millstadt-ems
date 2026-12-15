import { useState } from "react";
import { ArrowRight, Check, History, Timer } from "lucide-react";
import { debrief } from "@/lib/lounge/games/lead-ii/patient";
import { displayNameFor } from "@/lib/lounge/games/lead-ii/levels/rhythmDisplay";
import { clock, type Result } from "./Console";
import {Verdict} from "./AnswerFeedback";
import Paper from "./Paper";
import s from "./Panel.module.css";

export default function Debrief({ result, again, quit, nextLabel, summary }: {
  result: Result; again(): void; quit(): void; nextLabel: string; summary?: React.ReactNode;
}) {
  const {patient:p, sheets} = result;
  const report = debrief(p);
  const passed = p.outcome === "won";
  const groups: {at: number; rhythm: typeof p.rhythm; items: string[]}[] = [];
  for (const event of report.events) {
    const previous = groups.at(-1);
    if (previous && previous.at === event.at && previous.rhythm === event.rhythm) {
      if (previous.items.at(-1) !== event.label) previous.items.push(event.label);
    } else groups.push({at:event.at, rhythm:event.rhythm, items:[event.label]});
  }
  return <main className={s.scroll}>
    <div className={s.review}>
      <div className={s.outcome}>
        <div><p className={s.kicker}><Verdict passed={passed}>{passed ? "Objective met" : "Objective missed"}</Verdict> · {clock(p.time)}</p>
          <h1 data-focus tabIndex={-1}>{report.title}</h1></div>
        <strong>{report.score}<small> / 100</small></strong>
      </div>
      <p>{report.why}</p>
      {summary}
      <div className={s.row}><button onClick={again} className={s.go}>{nextLabel}<ArrowRight size={17}/></button><button onClick={quit}>All modes</button></div>
      <div className={s.columns}>
        <section><h2><Check size={18}/>What went well</h2>
          {report.good.map((item,i) => <p key={i}>{item}</p>)}
          {!report.good.length && <p>No objectives completed.</p>}</section>
        <section><h2><Timer size={18}/>Next time</h2>
          {report.late.map((item,i) => <p key={i}>{item}</p>)}
          {!report.late.length && <p>All timing and safety goals met. Try a new dispatch.</p>}</section>
      </div>
      <RecordedStrips sheets={sheets}/>
      <h2><History size={18}/>Call timeline</h2>
      <ol className={s.timeline}>{groups.map(({at,items,rhythm},i) =>
        <li key={i}><time>{clock(at)}</time><strong>{displayNameFor(rhythm)}</strong>
          <span>{items.join(" · ")}</span></li>)}</ol>
    </div>
  </main>;
}


export function RecordedStrips({sheets}:{sheets:Result["sheets"]}) {
  const [selected, select] = useState(0);
  return <>{sheets.length > 0 && <section className={s.paperReview}>
        <div className={s.row}>{sheets.map(({title},i) => <button key={i} aria-pressed={i === selected} onClick={() => select(i)}>{title}</button>)}</div>
        <Paper key={selected} sheet={sheets[selected].sheet}/>
      </section>}</>;
}
