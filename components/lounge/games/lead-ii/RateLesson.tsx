import { useState } from "react";
import { ECG_GRID_STANDARD as grid } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import { MONITOR_RULES } from "@/lib/lounge/games/lead-ii/clinical";
import type { PaperSheet } from "./paperData";
import Layer from "./Layer";
import Paper from "./Paper";
import styles from "./Study.module.css";

export type RateSnapshot = {sheet:PaperSheet; times:number[]; cycles:boolean};
const minor = grid.smallBoxTimeSec * 1000;
const major = grid.largeBoxTimeSec * 1000;
const number = (value:number) => Number(value.toFixed(2));

/** 25 mm/s. LITFL ECG Rate Interpretation, "Understanding paper speeds"
 * and "Calculating rate", 1 March 2019, reviewed 14 Dec 2026.
 * https://litfl.com/ecg-rate-interpretation/
 * Use intervals (N−1), not the count of events, over the spanned time. */
export function intervalsForRate(times: number[]) {
  const intervals = times.slice(1).map((t,i) => t-times[i]);
  const span = times.at(-1)! - times[0];
  if (!intervals.length || intervals.some(ms => !(ms > 0) || !Number.isFinite(ms))) return null;
  return {intervals, span, rate:Math.round(60000 * intervals.length / span)};
}

export default function RateLesson({reading:{sheet,times,cycles},close,quit}:{
  reading:RateSnapshot; close():void; quit():void;
}) {
  const result = intervalsForRate(times);
  const [i,select] = useState(Math.max(0,times.length-2));
  const duration = result?.intervals[i];
  const marks = result && times[i] >= 0 ? [times[i],times[i+1]] : undefined;
  const unit = cycles ? "cycles/min" : "bpm";
  return <Layer wide title="Check rate" close={close} quit={quit}>
    <Paper key={i} sheet={sheet} initialMarks={marks} cycles={cycles}/>
    <section className={styles.rate} aria-label="Reading the grid">
      {result && duration ? <>
        <h3>{cycles ? "Electrical cycles" : "Ventricular rate"} · {result.rate} {unit}</h3>
        <p>The display uses the latest {result.intervals.length} complete {cycles ? "cycles" : "intervals"}.
          {" "}<b>{result.intervals.length} × 60,000 ÷ {result.span.toLocaleString("en-US")} ms ≈ {result.rate} {unit}.</b></p>
        <nav aria-label="Compare recorded intervals">{result.intervals.map((ms,j) =>
          <button key={j} onClick={()=>select(j)} aria-pressed={i===j}>
            {cycles ? "Cycle" : "R–R"} {j+1} · {ms} ms
          </button>)}</nav>
        <p><b>Recorded interval {i+1}</b> spans {number(duration/minor)} small boxes or {number(duration/major)} large boxes.
          {" "}That interval alone gives {Math.round(60000/duration)} {unit}.
          {" "}{marks ? "The calipers start at the two simulated event times. Move them to test your own measurement." : "The first event falls outside this strip."}
        </p>
        <p>{cycles ? "This smooth waveform has no distinct R peaks. Count electrical cycles only." :
          "The markers use the detector’s position in each complex. A visible apex can differ slightly. Compare the same point on successive beats."}</p>
      </> : <><h3>No measurable interval</h3>
        <p>The display needs two detected ventricular events. It clears the rate after {MONITOR_RULES.qrsTimeoutSec} seconds without a new one. A missing number alone cannot identify the rhythm or establish circulation.</p></>}
      <p><b>Read across.</b> One small box is {minor} ms. Five make a large box of {major} ms. Five large boxes span one second. At this gain one small box vertically is {grid.smallBoxVoltageMv} mV.</p>
      <p><b>Regular rhythm.</b> Divide {60/grid.largeBoxTimeSec} by large boxes or {60/grid.smallBoxTimeSec} by small boxes between R waves. Four large boxes give 75 bpm.</p>
      <p><b>Irregular rhythm.</b> Single intervals can disagree with the rolling average. Estimate a longer rate by counting QRS complexes on a full 10-second strip and multiplying by six. A QRS does not prove a pulse.</p>
      <a href="https://litfl.com/ecg-rate-interpretation/" target="_blank" rel="noreferrer">LITFL · Measuring rate</a>
    </section>
  </Layer>;
}
