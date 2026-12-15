import { MONITOR_RULES, SETTINGS } from "./clinical";
import type { DrugLane, DrugRound } from "./drugRoundsClinical";
import { liveMonitorLeadForRhythm } from "./ecg/generators/twelveLeadPatternLiveGenerator";
import { qrsEventsDueForBeep } from "./ecg/liveMonitorTiming";
import { simulateMonitorWindow } from "./ecg/monitorInterventions";
import { DRUG_SIM } from "./medicationClinical";
import { act, advance, createPatient, ecgSettings, type Patient } from "./patient";

export { drugRounds, type DrugLane, type DrugRound } from "./drugRoundsClinical";

export function gradeDrugRound(card: DrugRound, index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < card.choices.length && index === card.answer;
}

function baseline(card: DrugRound, lane: DrugLane): Patient {
  let p = createPatient(lane.seed, undefined, lane.rhythm);
  p = act(act(p, "assess"), "pulse");
  p = p.pulse ? act(p, "bp") : act(act(p, "cpr"), "oxygen");
  p = advance(p, SETTINGS.bpSec);
  if (card.id === "calcium") {
    // Review the pre-treatment tracing and obtain the simulated order.
    p = act(advance(act(p, "twelve"), SETTINGS.twelveSec), "reviewed");
    p = act(p, "consult");
  }
  if (card.id === "lidocaine" && lane.rhythm === "vent.vtach-stable") p = act(p, "consult");
  if (card.id === "adenosine") p = act(p, "vagal");
  return p;
}

/**
 * A seek always starts from the same assessed adult and replays actual engine
 * actions. t < 0 is the pre-action snapshot. At t = 0 the team gives or holds
 * the proposed medication. stopAt is elapsed time on the same relative clock.
 * Omit it for the scripted interruption, pass null for uninterrupted exposure,
 * or supply the elapsed second of an alternate interruption.
 */
export function sampleDrugRound(
  card: DrugRound, laneIndex: number, seconds: number, stopAt?: number | null,
): Patient {
  if (laneIndex !== 0 && laneIndex !== 1) throw new RangeError("Unknown comparison lane");
  if (!Number.isFinite(seconds)) throw new RangeError("Invalid observation time");
  const lane = card.lanes[laneIndex];
  const stop = stopAt === undefined ? lane.stopAt : stopAt;
  if (stop != null && (!Number.isFinite(stop) || stop < 0)) throw new RangeError("Invalid interruption time");
  const before = baseline(card, lane);
  if (seconds < 0) return before;
  const elapsed = Math.min(seconds, card.duration);
  const first = act(before, card.id);
  if (stop != null && stop <= elapsed && (card.id === "lidocaine" || card.id === "amiodarone")) {
    const stopped = act(advance(first, stop), "stopInfusion");
    return advance(stopped, elapsed - stop);
  }
  return advance(first, elapsed);
}

function segmentStart(p: Patient): number {
  let start = p.recoveredAt ?? 0;
  for (const d of p.drugs) {
    if (d.id === "adenosine" && !p.effect) start = Math.max(start, d.started + MONITOR_RULES.pauseEndSec);
    const change = d.steps.slice(0, d.reached + 1).reverse().find(step => step.electrical);
    if (!change) continue;
    if (d.changedTo || p.rhythm !== d.before) {
      start = Math.max(start, d.started + change.after);
    } else if (d.id === "lidocaine" && d.stoppedAt != null) {
      const restored = d.stoppedAt + DRUG_SIM.infusionFadeSeconds;
      if (restored <= p.time) start = Math.max(start, restored);
    }
  }

  return start;
}

/** Count actual ventricular events in the current segment. Avoid attributing
 * current rhythm or generator settings to the seconds before a transition.
 * After a pause or rhythm change, wait for two new complexes. */
export function measuredRate(
  card: DrugRound, laneIndex: number, seconds: number, stopAt?: number | null,
): number | null {
  const p = sampleDrugRound(card, laneIndex, seconds, stopAt);
  if (p.cpr || (p.effect && p.time >= p.effect.trigger)) return null;

  const start = Math.max(segmentStart(p), p.time - 8);
  if (start >= p.time) return null;
  const signal = simulateMonitorWindow(ecgSettings(p), start, p.time, p.script).signal;
  if (!signal) return null;
  const beats = qrsEventsDueForBeep(signal.events, start - 1e-9, p.time)
    .slice(-MONITOR_RULES.rrIntervals - 1);
  // In ventricular bigeminy use complete short-long pairs. Reporting a rate
  // from the first short coupling interval alone invents a sustained tachycardia.
  if (p.rhythm === "vent.bigeminy" && beats.length % 2 === 0) beats.shift();
  const last = beats.at(-1);
  if (beats.length < 2 || !last || p.time - last.tSec >= MONITOR_RULES.qrsTimeoutSec) return null;
  return Math.round(60 * (beats.length - 1) / (last.tSec - beats[0].tSec));
}

/** Single-lead observations, without inferring the underlying diagnosis,
 * mechanical output or the serum potassium from the trace. */
export function drugObservation(
  card: DrugRound, laneIndex: number, seconds: number, stopAt?: number | null,
): string {
  const p = sampleDrugRound(card, laneIndex, seconds, stopAt);
  if (p.cpr) return "Compression artifact obscures the tracing";
  if (p.effect && p.time >= p.effect.trigger) return "Transient pause";
  switch (p.rhythm) {
    case "vent.vtach-stable": return "Regular monomorphic wide-complex tachycardia";
    case "vent.bigeminy": return "Ventricular bigeminy · alternating early wide beats";
    case "sinus.normal": return "Sinus rhythm";
    case "sinus.tachycardia": return "Sinus tachycardia";
    case "sinus.bradycardia": return "Sinus bradycardia";
    case "atrial.svt": return "Regular narrow-complex tachycardia";
    case "electrolyte.hyperk-progression": return "Broad QRS · peaked T waves · no clear P waves";
    case "electrolyte.hyperk-peaked-t": return "Narrower QRS · P waves visible · T waves still peaked";
    case "ischemia.inferior-stemi": return "ST elevation · compare with the full 12-lead";
    default: return "Reassess the tracing";
  }
}

/** Coordinates are seconds and mV in a 3-second window. A new electrical
 * state fills only the rightmost elapsed portion. The adenosine generator
 * supplies the entire actual pre-pause, block and recovery sequence. */
export function drugStrip(
  card: DrugRound, laneIndex: number, seconds: number, stopAt?: number | null,
): { points: { t: number; mv: number }[]; lead: string } {
  const p = sampleDrugRound(card, laneIndex, seconds, stopAt);
  const lead = liveMonitorLeadForRhythm(p.rhythm);
  const origin = p.time - 3;
  const adenosine = card.id === "adenosine" && seconds >= 0;
  const script = adenosine ? sampleDrugRound(card, laneIndex, 0).script : p.script;
  const start = adenosine ? origin : Math.max(origin, segmentStart(p));
  if (start >= p.time) return { points: [], lead };
  const strip = simulateMonitorWindow(ecgSettings(p), start, p.time, script);
  const points = strip.samples.map(({ t, mv }) => ({ t: Math.max(0, t - origin), mv }));
  return { points, lead };
}
