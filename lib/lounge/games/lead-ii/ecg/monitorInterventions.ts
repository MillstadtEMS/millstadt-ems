/**
 * Real-world monitor intervention artifacts.
 *
 * This layer sits AFTER the rhythm generators and BEFORE screen rendering. It
 * lets the app teach what the monitor looks like while an intervention is
 * happening:
 *
 * - adenosine: transient AV block/pause, sometimes revealing flutter/AF
 * - defib/cardiovert: high-amplitude shock spike, brief blanking, then result
 * - CPR: large rhythmic compression artifact contaminating the tracing
 * - movement/lead artifact: chaotic VF/VT-looking noise over a perfusing rhythm
 * - transcutaneous pacing: spikes, artifact, capture threshold, and
 *   failure-to-capture when current is too low or the patient is hyperkalemic
 * - sync mode: visible QRS markers and delivery on the next reliable R wave
 *
 * Pure TypeScript. No React, RN, or Skia imports.
 */

import type {
  ECGEvent,
  ECGSettings,
  ECGPoint,
  RhythmId,
} from './types';
import { MONITOR_RULES } from '../clinical';
import { DEFAULT_ARTIFACT } from './artifacts';
import { DEFAULT_SAMPLE_RATE_HZ } from './constants';
import { simulateWindow, type SimulationResult } from './simulator';
import {
  evaluateAbsBeat,
  gaussian,
  wideBeatComponents,
} from './generators/gaussianBeat';

export type MonitorInterventionKind =
  | 'adenosine-svt-conversion'
  | 'adenosine-av-block-reveal-flutter'
  | 'adenosine-af-no-conversion'
  | 'adenosine-generic-pause'
  | 'adenosine-hyperk-asystole'
  | 'defib-conversion'
  | 'defib-no-conversion'
  | 'sync-cardioversion-conversion'
  | 'sync-cardioversion-no-conversion'
  | 'cpr-artifact'
  | 'movement-artifact'
  | 'tcp';

export type SyncMarkerMode = 'off' | 'r-wave' | 't-wave-risk';

export interface MonitorInterventionScript {
  kind: MonitorInterventionKind;
  /** Intervention request in absolute simulation seconds. */
  startSec: number;
  /** Rhythm shown before the effect takes hold. Defaults to current settings. */
  preRhythmId?: RhythmId;
  preHeartRate?: number;
  /** Rhythm shown after the artifact/pause. Defaults to current settings. */
  postRhythmId?: RhythmId;
  postHeartRate?: number;
  /** TCP controls. */
  pacingRateBpm?: number;
  pacingMilliamp?: number;
  captureThresholdMa?: number;
  mechanicalCaptureThresholdMa?: number;
  /** Teaching text for review only. */
  label?: string;
}

export interface MonitorSimulationResult extends SimulationResult {
  syncMarkers: readonly ECGEvent[];
  scriptEvents: readonly ECGEvent[];
}

const { maxCurrentMa: MAX_TCP_MA } = MONITOR_RULES;

function withSettings(
  base: ECGSettings,
  rhythmId?: RhythmId,
  heartRate?: number,
): ECGSettings {
  return {
    rhythmId: rhythmId ?? base.rhythmId,
    heartRate: heartRate ?? base.heartRate,
    sampleRateHz: base.sampleRateHz || DEFAULT_SAMPLE_RATE_HZ,
    artifact: base.artifact ?? DEFAULT_ARTIFACT,
    variantSeed: base.variantSeed,
  };
}

function atIndex(points: readonly ECGPoint[], i: number): number {
  return points[i]?.mv ?? 0;
}

function sawtooth(phase: number): number {
  const p = phase - Math.floor(phase);
  return 2 * p - 1;
}

function flutterOnlyMv(t: number): number {
  const flutterRrSec = 60 / MONITOR_RULES.flutterWavesPerMinute;
  return 0.22 * sawtooth(t / flutterRrSec);
}

function fibOnlyMv(t: number): number {
  // Fine fibrillatory baseline, deterministic and visibly irregular.
  return (
    0.07 * Math.sin(2 * Math.PI * 7.4 * t) +
    0.04 * Math.sin(2 * Math.PI * 11.2 * t + 0.8) +
    0.025 * Math.sin(2 * Math.PI * 17.8 * t + 1.9)
  );
}

function pauseMv(t: number, rel: number, kind: MonitorInterventionKind): number {
  if (kind === 'adenosine-av-block-reveal-flutter') return flutterOnlyMv(t);
  if (kind === 'adenosine-af-no-conversion') return fibOnlyMv(t);
  // A short adenosine pause is not always perfectly flat: occasional escape
  // beats/ectopy are a real-world thing learners should not overcall.
  const escape1 = gaussian(rel, 1.42, 0.018, 0.45) - gaussian(rel, 1.47, 0.030, 0.25);
  const escape2 = gaussian(rel, 2.38, 0.022, -0.40) + gaussian(rel, 2.44, 0.045, 0.28);
  return 0.018 * Math.sin(2 * Math.PI * 0.7 * t) + escape1 + escape2;
}

function shockArtifactMv(d: number): number {
  return (
    gaussian(d, 0, 0.004, 8.5) -
    gaussian(d, 0.010, 0.006, 7.0) +
    gaussian(d, 0.020, 0.010, 2.0)
  );
}

function cprArtifactMv(t: number): number {
  const hz = MONITOR_RULES.compressionsPerMinute / 60;
  const phase = (t * hz) % 1;
  const broad = 1 - 2 * Math.abs(phase - 0.5);
  return (
    2.75 * (broad - 0.5) +
    0.45 * Math.sin(2 * Math.PI * hz * t + 0.3) +
    0.32 * Math.sin(2 * Math.PI * 9.4 * t) +
    0.12 * Math.sin(2 * Math.PI * hz * 3 * t)
  );
}

function movementArtifactMv(t: number): number {
  // Low-frequency motion/lead artifact: huge baseline swings with bursts of
  // faster noise. It is intentionally "VF alarm plausible" while preserving
  // the underlying rhythm/events so the teaching point is to check the patient.
  const low = 1.45 * Math.sin(2 * Math.PI * 1.6 * t + 0.4);
  const mid = 0.70 * Math.sin(2 * Math.PI * 3.2 * t + 1.7);
  const burstGate = Math.max(0, Math.sin(2 * Math.PI * 0.42 * t));
  const rough = burstGate * (
    0.55 * Math.sin(2 * Math.PI * 8.5 * t) +
    0.25 * Math.sin(2 * Math.PI * 14.0 * t + 0.6)
  );
  return low + mid + rough;
}

function pacedSpikeMv(t: number, spikeT: number, ma: number): number {
  const scale = Math.min(1.8, Math.max(0.35, ma / 100));
  return (
    gaussian(t, spikeT, 0.0025, 3.0 * scale) -
    gaussian(t, spikeT + 0.006, 0.004, 1.8 * scale)
  );
}

const PACED_CAPTURE_BEAT = wideBeatComponents({ centerSec: 0.085, polarity: 1 });

function tcpCaptureThresholdFor(script: MonitorInterventionScript): number {
  return script.captureThresholdMa ?? MONITOR_RULES.captureThresholdMa;
}

export function tcpHasElectricalCapture(script: MonitorInterventionScript): boolean {
  const ma = script.pacingMilliamp ?? 0;
  return script.kind === 'tcp' && ma > 0 && ma <= MAX_TCP_MA && ma >= tcpCaptureThresholdFor(script);
}

export function tcpHasMechanicalCapture(script: MonitorInterventionScript): boolean {
  // The patient may have no effective mechanical response even at maximum
  // output. Never infer perfusion from the presence of a paced QRS.
  const threshold = script.mechanicalCaptureThresholdMa ?? tcpCaptureThresholdFor(script);
  return tcpHasElectricalCapture(script) && (script.pacingMilliamp ?? 0) >= threshold;
}

export function tcpInstructionFor(script: MonitorInterventionScript): string {
  return tcpHasElectricalCapture(script)
    ? 'Check for a matching pulse and reassess perfusion.'
    : 'Check for a wide complex following each stimulus.';
}

function simulateTcpWindow(
  settings: ECGSettings,
  tStart: number,
  tEnd: number,
  script: MonitorInterventionScript,
): MonitorSimulationResult {
  const underlying = simulateMonitorWindow(settings, tStart, tEnd);
  const ma = script.pacingMilliamp ?? 0;
  if (!(ma > 0 && ma <= MAX_TCP_MA) || tEnd <= script.startSec || !underlying.signal) return underlying;
  const requestedRate = script.pacingRateBpm ?? MONITOR_RULES.pacingRateBpm;
  const rate = requestedRate > 0 && Number.isFinite(requestedRate)
    ? Math.min(requestedRate, MONITOR_RULES.maxPacingRateBpm)
    : MONITOR_RULES.pacingRateBpm;
  const rr = 60 / rate;
  const captured = tcpHasElectricalCapture(script);
  // After capture the paced complexes replace intrinsic complexes. Adding
  // both would count two independent ventricular rates and invent pulses.
  const events = underlying.signal.events.filter(e => !captured || e.tSec < script.startSec);
  const points = underlying.samples.map(({ t, mv }) => ({
    t,
    mv: captured && t >= script.startSec ? 0 : mv,
  }));
  const scriptEvents: ECGEvent[] = [];
  // Evaluate each paced complex only over its support, including the tail of
  // the preceding spike in narrow windows. Never pace before activation.
  const first = Math.max(0, Math.floor((tStart - script.startSec - 0.8) / rr));
  for (let slot = first; ; slot++) {
    const spikeT = script.startSec + slot * rr;
    if (spikeT >= tEnd) break;
    const from = Math.max(0, Math.floor((spikeT - tStart) * settings.sampleRateHz));
    for (let i = from; i < points.length; i++) {
      const p = points[i]!;
      const dt = p.t - spikeT;
      if (dt < 0) continue;
      if (dt > 0.8) break;
      p.mv += pacedSpikeMv(p.t, spikeT, ma);
      if (captured) {
        p.mv += evaluateAbsBeat(p.t, spikeT, PACED_CAPTURE_BEAT);
      } else {
        p.mv += 0.10 * Math.sin(2 * Math.PI * 18 * dt) * Math.exp(-dt * 8);
      }
    }
    if (spikeT >= tStart) {
      scriptEvents.push({
        kind: 'paced-spike', tSec: spikeT,
        meta: { chamber: 'ventricular', external: true, ma, captured },
      });
    }
    const rT = spikeT + PACED_CAPTURE_BEAT.r.centerFraction;
    if (captured && rT >= tStart && rT < tEnd) {
      events.push({
        kind: 'qrs-wide', tSec: rT,
        meta: { paced: 'transcutaneous', captured: true, hrBpm: rate },
      });
    }
  }
  events.push(...scriptEvents);
  events.sort((a, b) => a.tSec - b.tSec);
  return {
    ...underlying,
    samples: points,
    signal: { ...underlying.signal, points, events },
    scriptEvents,
  };
}

/** Resolve against the pre-intervention rhythm, independent of the render
 * window. No usable marker means no discharge, even if the script names a
 * successful conversion. The caller can disarm or time out safely. */
export function shockTime(settings: ECGSettings, script: MonitorInterventionScript): number | null {
  if (script.kind.startsWith('defib-')) return script.startSec;
  if (!script.kind.startsWith('sync-')) return null;
  const pre = withSettings(settings, script.preRhythmId, script.preHeartRate);
  if (syncRiskModeForRhythm(pre.rhythmId) === 'off') return null;
  const end = script.startSec + MONITOR_RULES.syncTimeoutSec;
  const events = simulateWindow(pre, script.startSec, end).signal?.events ?? [];
  return syncMarkerEvents(events, 'r-wave')[0]?.tSec ?? null;
}

export function simulateMonitorWindow(
  settings: ECGSettings,
  tStart: number,
  tEnd: number,
  script?: MonitorInterventionScript | null,
): MonitorSimulationResult {
  if (!script) {
    return { ...simulateWindow(settings, tStart, tEnd), syncMarkers: [], scriptEvents: [] };
  }
  if (script.kind === 'tcp') return simulateTcpWindow(settings, tStart, tEnd, script);
  const pre = withSettings(settings, script.preRhythmId, script.preHeartRate);
  const post = withSettings(settings, script.postRhythmId, script.postHeartRate);
  const motion = script.kind === 'movement-artifact';
  const cpr = script.kind === 'cpr-artifact';
  const adenosine = script.kind.startsWith('adenosine');
  const sync = script.kind.startsWith('sync-');
  const start = script.startSec;
  const inWindow = (t: number) => t >= tStart && t < tEnd;
  const scriptEvents: ECGEvent[] = [];
  let points: ECGPoint[];
  let events: ECGEvent[];
  let syncMarkers: readonly ECGEvent[] = [];
  if (motion || cpr) {
    const base = simulateWindow(settings, tStart, tEnd);
    if (!base.signal) return { ...base, syncMarkers, scriptEvents };
    points = base.samples.map(({ t, mv }) => ({
      t,
      mv: t < start ? mv : cpr ? 0.18 * mv + cprArtifactMv(t - start) : mv + movementArtifactMv(t - start),
    }));
    events = [...base.signal.events];
    const period = cpr ? 60 / MONITOR_RULES.compressionsPerMinute : MONITOR_RULES.motionBeatSec;
    for (let i = Math.max(0, Math.floor((tStart - start) / period)); ; i++) {
      const t = start + i * period;
      if (t >= tEnd) break;
      if (inWindow(t)) scriptEvents.push({ kind: cpr ? 'cpr-artifact' : 'motion-artifact', tSec: t });
    }
  } else {
    const onset = adenosine ? start + MONITOR_RULES.pauseStartSec : shockTime(pre, script);
    const before = simulateWindow(pre, tStart, tEnd);
    const preEvents = before.signal?.events ?? [];
    if (sync) {
      syncMarkers = syncMarkerEvents(preEvents, syncRiskModeForRhythm(pre.rhythmId))
        .filter(e => onset === null || e.tSec <= onset);
    }
    if (onset === null || tEnd <= onset) return { ...before, syncMarkers, scriptEvents };
    const resume = adenosine ? start + MONITOR_RULES.pauseEndSec : onset + MONITOR_RULES.shockBlankSec;
    const after = tEnd > resume ? simulateWindow(post, tStart, tEnd) : null;
    if (!before.signal) return { ...before, syncMarkers, scriptEvents };
    points = before.samples.map(({ t, mv }, i) => {
      if (t < onset) return { t, mv };
      if (after && t >= resume) return { t, mv: atIndex(after.samples, i) };
      return { t, mv: adenosine ? pauseMv(t, t - start, script.kind) : shockArtifactMv(t - onset) };
    });
    // Retain the marked QRS itself, suppress all detections while blanked.
    events = preEvents.filter(e => e.tSec < onset || (sync && e.tSec === onset));
    events.push(...(after?.signal?.events ?? []).filter(e => e.tSec >= resume));
    if (adenosine) {
      if (inWindow(onset)) {
        scriptEvents.push({
          kind: 'adenosine-block', tSec: onset,
          meta: { startSec: onset, endSec: resume, revealsFlutter: script.kind.includes('flutter') },
        });
      }
      if (script.kind === 'adenosine-av-block-reveal-flutter') {
        const period = 60 / MONITOR_RULES.flutterWavesPerMinute;
        for (let i = Math.ceil(onset / period); i * period < resume; i++) {
          if (inWindow(i * period)) scriptEvents.push({ kind: 'flutter-wave', tSec: i * period, meta: { revealedByAdenosine: true } });
        }
      }
    } else if (inWindow(onset)) {
      const converted = script.kind === 'defib-conversion' || script.kind === 'sync-cardioversion-conversion';
      scriptEvents.push({ kind: 'shock-artifact', tSec: onset, meta: { synchronized: sync, converted } });
    }
  }
  events.push(...scriptEvents);
  events.sort((a, b) => a.tSec - b.tSec);
  return {
    samples: points,
    signal: {
      rhythmId: post.rhythmId, windowStartSec: tStart, windowEndSec: tEnd,
      sampleRateHz: settings.sampleRateHz, points, events,
    },
    generated: true,
    syncMarkers, scriptEvents,
  };
}

export function syncMarkerEvents(
  events: readonly ECGEvent[],
  mode: SyncMarkerMode,
): readonly ECGEvent[] {
  if (mode === 'off') return [];
  if (mode === 't-wave-risk') return events.filter((e) => e.kind === 't-wave');
  const markers = events.filter(e => e.kind === 'qrs-narrow' || e.kind === 'qrs-wide' || e.kind === 'pvc');
  markers.sort((a, b) => a.tSec - b.tSec);
  // A single ectopic complex may emit both a PVC annotation and a wide QRS.
  return markers.filter((e, i) => i === 0 || markers[i - 1]!.tSec !== e.tSec);
}

export function syncRiskModeForRhythm(rhythmId: RhythmId): SyncMarkerMode {
  return MONITOR_RULES.unreliableSync.some(id => id === rhythmId) ? 'off' : 'r-wave';
}
