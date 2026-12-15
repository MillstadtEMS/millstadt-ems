import { teachingSvt } from "@/lib/lounge/games/lead-ii/ecg/generators/svtMechanismsGenerator";
import { MONITOR_RULES as RULES, type Timing } from "@/lib/lounge/games/lead-ii/clinical";
import { DEFAULT_ARTIFACT } from "@/lib/lounge/games/lead-ii/ecg/artifacts";
import { DEFAULT_SAMPLE_RATE_HZ, PAPER_GAIN_MM_PER_MV } from "@/lib/lounge/games/lead-ii/ecg/constants";
import { generateTwelveLeadPatternLiveSignal, TWELVE_LEAD_PATTERN_LIVE_GENERATORS } from "@/lib/lounge/games/lead-ii/ecg/generators/twelveLeadPatternLiveGenerator";
import { projectToLead } from "@/lib/lounge/games/lead-ii/ecg/leadMorphology";
import type { ECGLead } from "@/lib/lounge/games/lead-ii/ecg/leadTypes";
import { ECG_PAPER_PX_PER_MM, LIVE_MONITOR_PX_PER_SECOND, isBeepableQrsEvent } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";
import { shockTime, simulateMonitorWindow, syncMarkerEvents, syncRiskModeForRhythm, type MonitorInterventionScript } from "@/lib/lounge/games/lead-ii/ecg/monitorInterventions";
import type { ECGPoint, ECGSettings, GeneratedECGSignal, RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";

export type Strip = {
  lead: ECGLead; gain: number; points: ECGPoint[]; spikes: number[];
  /** Subset of spikes already present as analog pulses in the samples. */
  analogSpikes?: number[];
};
export type Controls = { gain: number; lead: ECGLead; frozen: boolean };
export type Source = {
  time: number; rhythm: RhythmId; rate: number; seed: number; sync: boolean; connected: boolean;
  spo2: number | null; rr: number; etco2: number; pulse: boolean; perfusion: number;
  script?: MonitorInterventionScript | null;
  caseId?: string;
  simLab?: boolean;
  connectedAt?: number;
  study?: Timing;
};

export const HZ = DEFAULT_SAMPLE_RATE_HZ;
export const DX = LIVE_MONITOR_PX_PER_SECOND / HZ;
export const scale = (gain = Number(PAPER_GAIN_MM_PER_MV)) => gain * ECG_PAPER_PX_PER_MM;
export const SIZE = HZ * 64;
export const SYNC = 1, SPIKE = 2, QRS = 4, PVC = 8, NOISE = 16, SHOCK = 32;
const ANALOG_SPIKE = 64;
const BLOCK = Math.round(0.4 * HZ);
const AUDIO_LOOKAHEAD = Math.round(0.08 * HZ);
const REFRACTORY = Math.round(RULES.artifactRefractorySec * HZ);

// Project from contiguous blocks. Carry event context, rather than generating
// overlapping windows, so a P/T on the far side of a block boundary still
// influences the lead projection of this block.
function stream(p: Source, lead: ECGLead) {
  const settings: ECGSettings = {
    rhythmId: p.rhythm, heartRate: p.rate, sampleRateHz: HZ,
    variantSeed: p.seed, artifact: DEFAULT_ARTIFACT,
  };
  if (p.study && lead === "II" && p.rhythm === "atrial.avnrt" && !p.script) {
    const generate = teachingSvt(p.study);
    return (t:number) => generate(settings,t / HZ,(t + BLOCK) / HZ);
  }
  const pattern = TWELVE_LEAD_PATTERN_LIVE_GENERATORS[p.rhythm];
  const script = p.script;
  const get = (t: number) => simulateMonitorWindow(settings, t / HZ, (t + BLOCK) / HZ, script).signal!;
  let prev: GeneratedECGSignal | undefined;
  let next: GeneratedECGSignal | undefined;
  return (t: number) => {
    if (pattern && !script) return generateTwelveLeadPatternLiveSignal(settings, t / HZ, (t + BLOCK) / HZ, lead);
    const signal = next ?? get(t);
    if (lead === "II") return signal;
    next = get(t + BLOCK);
    const events = [...(prev?.events ?? []), ...signal.events, ...next.events];
    prev = signal;
    const projected = projectToLead({ ...signal, events }, lead);
    projected.events = signal.events;
    return projected;
  };
}

// The optical wave follows a perfusing complex, with a finite transit delay,
// fast upstroke, reflected wave and gradual runoff. These are display shape
// coefficients, not therapeutic thresholds.
function pulseWave(t: number) {
  if (t < 0 || t > 1) return 0;
  const rise = (1 - Math.exp(-t * 14)) ** 2;
  const notch = 0.14 * Math.exp(-(((t - 0.34) / 0.05) ** 2));
  const reflection = 0.17 * Math.exp(-(((t - 0.44) / 0.095) ** 2));
  return Math.max(0, 1.86 * rise * Math.exp(-t * 3.4) - notch + reflection);
}

function capnogram(phase: number) {
  const edge = (x: number) => x * x * (3 - 2 * x);
  if (phase < 0.08) return 0.86 * edge(phase / 0.08);
  if (phase < 0.55) return 0.86 + 0.14 * (phase - 0.08) / 0.47;
  if (phase < 0.61) return 1 - edge((phase - 0.55) / 0.06);
  return 0;
}

type Beat = (spo2: number | null, delay: number) => void;

/** All time indexing uses integer samples. head is the last visible sample,
 * generated is one beyond the newest buffered sample. Only the latter can
 * be invalidated when the patient changes. */
export class SignalRing {
  readonly mv = new Float32Array(SIZE);
  readonly pleth = new Float32Array(SIZE);
  readonly capno = new Float32Array(SIZE);
  readonly flags = new Uint8Array(SIZE);
  head = -1;
  start = 0;
  lead: ECGLead = "II";
  private generated = 0;
  private scheduled = -1;
  private next?: ReturnType<typeof stream>;
  private key = "";
  private beats: number[] = [];
  private mechanical: number[] = [];
  private pulses: { t: number; strength: number; width: number }[] = [];
  private breath = 0;
  private plateau = 0;
  private since = 0;
  private noisy = false;
  private boundaryShock = 0;

  reset() {
    this.head = this.scheduled = -1;
    this.start = this.generated = this.since = this.breath = this.plateau = 0;
    this.key = "";
    this.boundaryShock = 0;
    this.next = undefined;
    this.mechanical.length = this.beats.length = this.pulses.length = 0;
  }

  private write(s: GeneratedECGSignal, p: Source) {
    const first = this.generated;
    this.generated += BLOCK;
    for (let i = first; i < this.generated; i++) {
      this.mv[i % SIZE] = 0;
      this.flags[i % SIZE] = 0;
    }
    for (const point of s.points) {
      const i = Math.round(point.t * HZ);
      if (i >= first && i < this.generated) this.mv[i % SIZE] = point.mv;
    }
    const annotate = (t: number, mask: number) => {
      // t may be one floating-point step below the block end. Snap
      // inside its owning half-open interval so the beat never disappears.
      if (t < first / HZ || t >= this.generated / HZ) return;
      const i = Math.min(this.generated - 1, Math.max(first, Math.floor(t * HZ + 1e-7)));
      this.flags[i % SIZE] |= mask;
    };
    const mode = p.script?.kind === "movement-artifact" ? "off"
      : syncRiskModeForRhythm(s.rhythmId, p.caseId && !p.simLab ? undefined : p.seed);
    for (const e of syncMarkerEvents(s.events, mode)) annotate(e.tSec, SYNC);
    this.flags[first % SIZE] |= this.boundaryShock;
    this.boundaryShock = 0;
    for (const event of s.events) {
      if (isBeepableQrsEvent(event)) annotate(event.tSec, QRS | (event.kind === "pvc" ? PVC : 0));
      if (event.kind === "paced-spike") annotate(event.tSec, SPIKE | (event.meta?.external === true ? ANALOG_SPIKE : 0));
      if (event.kind === "shock-artifact") {
        // Never paint a discharge into a sample preceding its trigger. Move
        // the sync glyph with it even when the next sample is in a new block.
        const index = Math.ceil(event.tSec * HZ - 1e-7);
        const prior = Math.floor(event.tSec * HZ + 1e-7);
        this.flags[prior % SIZE] &= ~SYNC;
        const mask = SHOCK | (event.meta?.synchronized ? SYNC : 0);
        if (index === this.generated) this.boundaryShock = mask;
        else this.flags[index % SIZE] = mask;
      }
      // Detector false positives never drive mechanical activity.
      if (event.kind === "cpr-artifact" || event.kind === "motion-artifact") annotate(event.tSec, NOISE);
    }
  }

  private detected(i: number) {
    const flags = this.flags[i % SIZE];
    if (flags & SHOCK) return false;
    if (flags & QRS) return true;
    if (!(flags & NOISE)) return false;
    // Artifact can fool the detector but not during the refractory period
    // around a real complex. Never turn one beat into two near-simultaneous
    // tones or feed a spurious event into the pleth.
    for (let j = Math.max(this.start, i - REFRACTORY); j <= i + REFRACTORY; j++) {
      if (this.flags[j % SIZE] & QRS) return false;
    }
    return true;
  }

  private sample(i: number, p: Source) {
    const k = i % SIZE;
    const flags = this.flags[k];
    const t = i / HZ;
    if (flags & SHOCK) {
      this.mechanical.length = this.beats.length = this.pulses.length = 0;
      this.since = t;
    }
    const last = this.beats[this.beats.length - 1];
    if (last !== undefined && t - last > RULES.qrsTimeoutSec) this.beats.length = 0;
    if (this.detected(i)) {
      this.beats.push(t);
      if (this.beats.length > RULES.rrIntervals + 1) this.beats.shift();
      this.since = t;
    }
    if (!p.pulse) {
      this.mechanical.length = this.pulses.length = 0;
    } else if (flags & QRS) {
      const intervals = this.mechanical.length - 1;
      const elapsed = t - this.mechanical[intervals];
      const rr = intervals > 0 ? (this.mechanical[intervals] - this.mechanical[0]) / intervals : 0;
      const early = (flags & PVC) || (rr && elapsed < rr * RULES.earlyPvcRatio);
      const strength = p.perfusion * (early ? RULES.pvcStrength : 1);
      const width = Math.min(1, Math.max(0.3, rr || elapsed || 0.8));
      this.pulses.push({ t: t + RULES.pulseDelaySec, strength, width });
      this.mechanical.push(t);
      if (this.mechanical.length > RULES.rrIntervals + 1) this.mechanical.shift();
    }
    while (this.pulses.length && t - this.pulses[0].t > 1) this.pulses.shift();
    let pleth = 0;
    for (const wave of this.pulses) pleth += wave.strength * pulseWave((t - wave.t) / wave.width);
    this.pleth[k] = pleth;
    // Hold one amplitude per breath. An update to the numeric EtCO2
    // readout mid-exhalation must not cut a step into the plateau.
    if (p.rr <= 0) {
      this.breath = this.capno[k] = 0;
    } else {
      const phase = this.breath + p.rr / (60 * HZ);
      if (!this.breath || phase >= 1) this.plateau = p.etco2 / RULES.capnoScale;
      this.breath = phase % 1;
      this.capno[k] = this.plateau * capnogram(this.breath);
    }
  }

  update(p: Source, lead: ECGLead, beat?: Beat, cancel?: () => void): number | null {
    const end = Math.floor(p.time * HZ);
    // A time skip must not paint post-treatment physiology into the past.
    const jumped = this.head >= 0 && p.connectedAt != null && end - this.head > HZ;
    if (jumped) { cancel?.(); this.reset(); }
    if (!p.connected || end < this.head || (this.head >= 0 && end - this.head > SIZE / 2)) {
      if (this.head >= 0) { cancel?.(); this.reset(); }
      if (!p.connected) return null;
    }
    const key = [p.rhythm, p.rate, p.seed, p.caseId, p.simLab, lead, p.study && JSON.stringify(p.study), p.script && JSON.stringify(p.script)].join("/");
    const noisy = p.script?.kind === "cpr-artifact" || p.script?.kind === "movement-artifact";
    if (this.noisy && !noisy) {
      this.beats.length = 0;
      this.since = p.time;
    }
    this.noisy = noisy;
    const changed = key !== this.key;
    if (changed) {
      cancel?.();
      this.key = key;
      if (this.head < 0) {
        // Free Monitor and quiz can open on a running device. Scored
        // calls have no ECG data at all before the player connects.
        this.head = (jumped ? end : Math.max(Math.ceil((p.connectedAt ?? 0) * HZ), end - 12 * HZ)) - 1;
        this.since = (this.head + 1) / HZ;
        this.start = this.head + 1;
      }
      if (this.lead !== lead) this.start = this.head + 1;
      this.lead = lead;
      this.boundaryShock = 0;
      this.generated = this.head + 1;
      this.scheduled = Math.max(this.head, end - 1);
      this.next = stream(p, lead);
    }
    while (this.generated <= end + AUDIO_LOOKAHEAD + REFRACTORY) this.write(this.next!(this.generated), p);
    // The player can discharge between the last visible sample and the
    // next 4 ms boundary. Preserve the delivered-shock marker and blank HR
    // even though the generator window starts just after the event.
    if (changed && p.script && p.script.startSec >= this.head / HZ && p.script.startSec < (this.head + 1) / HZ) {
      const trigger = shockTime({
        rhythmId: p.rhythm, heartRate: p.rate, sampleRateHz: HZ, variantSeed: p.seed, artifact: DEFAULT_ARTIFACT,
      }, p.script);
      if (trigger != null && trigger < (this.head + 1) / HZ) {
        if (this.head >= 0) this.flags[this.head % SIZE] &= ~SYNC;
        this.flags[(this.head + 1) % SIZE] = SHOCK | (p.script.kind.startsWith("sync-") ? SYNC : 0);
      }
    }
    for (let i = this.head + 1; i <= end; i++) this.sample(i, p);
    this.head = end;
    this.start = Math.max(this.start, end - SIZE + BLOCK + AUDIO_LOOKAHEAD + REFRACTORY + 1);
    if (beat) {
      for (let i = Math.max(this.scheduled + 1, end - AUDIO_LOOKAHEAD); i <= end + AUDIO_LOOKAHEAD; i++) {
        if (this.detected(i)) beat(p.spo2, i / HZ - p.time);
      }
    }
    this.scheduled = end + AUDIO_LOOKAHEAD;
    if (p.time - this.since >= RULES.qrsTimeoutSec) return 0;
    if (this.beats.length < 2) return null;
    return Math.round(60 * (this.beats.length - 1) / (this.since - this.beats[0]));
  }

  // Clock values of the actual detections that contribute to displayed HR.
  // Expose a copy only on request. The live loop never allocates a rate sheet.
  recentQrs() { return [...this.beats]; }

  snapshot() {
    const copy = new SignalRing();
    copy.head = this.head;
    copy.start = this.start;
    copy.lead = this.lead;
    copy.flags.set(this.flags);
    copy.mv.set(this.mv);
    copy.pleth.set(this.pleth);
    copy.capno.set(this.capno);
    return copy;
  }

  strip(gain: number, seconds = 6): Strip {
    const points: ECGPoint[] = [];
    const spikes: number[] = [];
    const analogSpikes: number[] = [];
    const from = Math.max(this.start, this.head + 1 - Math.round(seconds * HZ));
    for (let i = from; i <= this.head; i++) {
      const k = i % SIZE;
      points.push({ t: i / HZ, mv: this.mv[k] });
      if (this.flags[k] & SPIKE) spikes.push(i / HZ);
      if (this.flags[k] & ANALOG_SPIKE) analogSpikes.push(i / HZ);
    }
    return { lead: this.lead, gain, points, spikes, analogSpikes };
  }
}
