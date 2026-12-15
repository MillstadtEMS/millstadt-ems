import { SETTINGS } from "@/lib/lounge/games/lead-ii/clinical";
import { ecgSettings, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { PAPER_GAIN_MM_PER_MV, PAPER_SPEED_MM_PER_S } from "@/lib/lounge/games/lead-ii/ecg/constants";
import { generateTwelveLeadPatternWindow } from "@/lib/lounge/games/lead-ii/ecg/generators/twelveLeadPatternLiveGenerator";
import { projectToLead } from "@/lib/lounge/games/lead-ii/ecg/leadMorphology";
import type { ECGLead } from "@/lib/lounge/games/lead-ii/ecg/leadTypes";
import { simulateMonitorWindow, type MonitorInterventionScript } from "@/lib/lounge/games/lead-ii/ecg/monitorInterventions";
import { LEAD_GRID_ORDER } from "@/lib/lounge/games/lead-ii/ecg/twelveLeadConstants";
import { hasTwelveLeadPattern } from "@/lib/lounge/games/lead-ii/ecg/twelveLeadRegistry";
import type { ECGPoint, ECGSettings } from "@/lib/lounge/games/lead-ii/ecg/types";
import type { Strip } from "./monitorSignal";

// Deliberately keep diagnoses, event metadata, hints and scoring out of paper.
// Each sample's time is relative to the left edge of the first column.
type Trace = { lead: ECGLead; row: number; offset: number; points: ECGPoint[]; spikes: number[] };
export type PaperSheet = {
  kind: "strip" | "12-lead";
  duration: number;
  gain: number;
  traces: Trace[];
};

export const timeToMm = (seconds: number) => seconds * PAPER_SPEED_MM_PER_S;
export const mmToMs = (mm: number) => Math.round(1000 * mm / PAPER_SPEED_MM_PER_S);

export function acquireStrip(strip: Strip): PaperSheet {
  const start = strip.points[0]?.t ?? 0;
  const duration = (strip.points.at(-1)?.t ?? start) - start;
  const analog = new Set(strip.analogSpikes);
  return {
    kind: "strip",
    duration,
    gain: strip.gain,
    traces: duration > 0 ? [{
      lead: strip.lead,
      offset: 0,
      row: 0,
      points: strip.points.map(({ t, mv }) => ({ t: t - start, mv })),
      spikes: strip.spikes.filter(t => !analog.has(t) && t >= start && t - start <= duration).map(t => t - start),
    }] : [],
  };
}

/** Use the same clock as the live sweep, including irregular beats and pacing.
 * Acquisition is cancelled by the patient engine if the signal changes.
 * Render four consecutive columns plus a continuous lead II underneath. */
export function captureTwelveLead(settings: ECGSettings, end: number, script?: MonitorInterventionScript): PaperSheet {
  const duration = SETTINGS.twelveSec;
  const sheet: PaperSheet = { kind: "12-lead", gain: PAPER_GAIN_MM_PER_MV, duration, traces: [] };
  if (script?.kind === "movement-artifact" || script?.kind === "cpr-artifact") return sheet;
  const start = end - duration;
  // Only project an ordinary lead-II base. A pattern is already a set of
  // individual projections, with lead-specific changes and dependencies.
  const projected = !script && hasTwelveLeadPattern(settings.rhythmId)
    ? generateTwelveLeadPatternWindow(settings, start, end).leads
    : null;
  const base = projected ? null : simulateMonitorWindow(settings, start, end, script).signal;
  if (!projected && !base) return sheet;
  const rows = [...LEAD_GRID_ORDER, ["II"] as const];
  rows.forEach((leads, row) => {
    const width = duration / leads.length;
    leads.forEach((lead, index) => {
      const signal = projected ? projected[lead] : projectToLead(base!, lead);
      const offset = index * width;
      const points = signal.points
        .filter(({ t }) => t >= start + offset && t < start + offset + width)
        .map(({ t, mv }) => ({ t: t - start, mv }));
      // Implanted pacing is event-only. TCP already has its own analog pulse.
      const spikes = signal.events
        .filter(e => e.kind === "paced-spike" && e.meta?.external !== true &&
          e.tSec >= start + offset && e.tSec < start + offset + width)
        .map(e => e.tSec - start);
      sheet.traces.push({ lead, row, offset, points, spikes });
    });
  });
  return sheet;
}

export function acquire12(patient: Patient): PaperSheet {
  return captureTwelveLead(ecgSettings(patient), patient.twelveDone ?? patient.time, patient.script);
}
