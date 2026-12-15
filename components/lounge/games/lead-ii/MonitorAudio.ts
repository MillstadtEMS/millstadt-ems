import type { AlarmSeverity } from "@/lib/lounge/games/lead-ii/ecg/monitorAlarms";

/** One user-activated graph for Lead II. All timbres are synthesized here.
 * The older lounge games keep their own audio and preference. */
const PREF = "lead-ii.muted";
type Bus = "beat" | "charge" | "alarm" | "cue" | "answer";
let ctx: AudioContext | undefined;
let muted: boolean | undefined;
let enabled = false;
const sources = new Map<OscillatorNode, Bus>();

export function isMuted() {
  if (muted === undefined && typeof window !== "undefined") {
    try { muted = localStorage.getItem(PREF) === "1"; } catch { muted = false; }
  }
  return !!muted;
}

export function unlockAudio() {
  if (typeof window === "undefined" || isMuted()) return;
  try {
    const Audio = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return;
    if (!ctx || ctx.state === "closed") {
      const graph = new Audio({ latencyHint: "interactive" });
      ctx = graph;
      graph.addEventListener?.("statechange", () => {
        // WebKit may report an interrupted state during a phone call, even
        // when the document stays visible. Ignore our own mute/suspend path.
        if (ctx === graph && enabled && graph.state !== "running") {
          stopAudio();
          window.dispatchEvent(new Event("lead-ii-audio-interruption"));
        }
      });
    }
    enabled = true;
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
  } catch { enabled = false; } // The visual monitor remains usable without audio.
}

export function cancelSound(bus: Bus) {
  for (const [source, channel] of sources) {
    if (bus !== channel) continue;
    source.disconnect();
    source.stop();
    sources.delete(source);
  }
}

// A completed call plays its feedback in this same activation. Suspending
// the graph here can make the pending statechange look like a phone call.
export function endMonitorTones() {
  for (const channel of ["beat", "charge", "alarm", "cue"] as const) cancelSound(channel);
}

export function stopAudio() {
  enabled = false;
  stopAnswerCue();
  endMonitorTones();
  if (ctx?.state === "running") void ctx.suspend().catch(() => {});
}

export function setMuted(value: boolean) {
  muted = value;
  try { localStorage.setItem(PREF, value ? "1" : "0"); } catch { /* session only */ }
  if (value) stopAudio();
  else unlockAudio();
}

function note(bus: Bus, hz: number, duration: number, delay = 0, endHz = hz, type: OscillatorType = "sine") {
  if (!ctx || !enabled || isMuted() || document.hidden) return;
  const source = ctx.createOscillator();
  const volume = ctx.createGain();
  const t = ctx.currentTime + Math.max(0, delay);
  const level = bus === "alarm" ? 0.085 : bus === "charge" ? 0.035 : 0.058;
  source.type = type;
  source.frequency.setValueAtTime(hz, t);
  if (endHz !== hz) source.frequency.exponentialRampToValueAtTime(endHz, t + duration);
  volume.gain.setValueAtTime(0, t);
  volume.gain.linearRampToValueAtTime(level, t + 0.005);
  volume.gain.setValueAtTime(level, t + duration * 0.72);
  volume.gain.linearRampToValueAtTime(0, t + duration);
  source.connect(volume).connect(ctx.destination);
  sources.set(source, bus);
  source.onended = () => {
    sources.delete(source);
    source.disconnect();
    volume.disconnect();
  };
  source.start(t);
  source.stop(t + duration + 0.002);
}

/** Seconds from the current visual frame to the detected QRS.
 * Compensate output latency when reported, without moving the visual sweep. */
export function beep(spo2?: number | null, delay = 0) {
  const pitch = spo2 ? 880 * Math.pow(2, (Math.min(100, spo2) - 100) / 36) : 700;
  note("beat", pitch, 0.068, delay - (ctx?.baseLatency || 0) - (ctx?.outputLatency || 0));
}

export function alarm(priority: AlarmSeverity) {
  cancelSound("alarm");
  const pitches = priority === "critical" ? [972, 1215, 972] : priority === "warning" ? [780, 640] : [515];
  pitches.forEach((hz, i) => note("alarm", hz, 0.14, i * 0.2, hz, "triangle"));
}

export function charge(seconds: number) {
  cancelSound("charge");
  note("charge", 290, Math.max(0.08, seconds), 0, 1740);
  note("charge", 1160, 0.24, seconds);
}

export function printSound() {
  for (let i = 0; i < 7; i++) note("cue", 128 + i * 6, 0.04, i * 0.06, 88, "triangle");
}
export function ding() { note("answer", 660, 0.1); note("answer", 990, 0.18, 0.09); }
export function buzzer() { note("answer", 220, 0.2, 0, 110, "triangle"); }

let buzzing = false;
export function stopAnswerCue() {
  cancelSound("answer");
  if (!buzzing) return;
  buzzing = false;
  try { navigator.vibrate?.(0); } catch { /* optional device API */ }
}

/** A single activation can unlock audio even in a silent practice station.
 * Devices without Web Audio can still give tactile feedback and vice versa. */
export function answerCue(passed:boolean) {
  if (typeof document === "undefined" || document.hidden || isMuted()) return;
  unlockAudio();
  cancelSound("answer");
  try {
    if (passed) ding();
    else buzzer();
  } catch { /* A blocked audio graph must never prevent grading. */ }
  try {
    // A new Vibration API pattern replaces any pending one.
    buzzing = navigator.vibrate?.(passed ? 20 : [28,40,28]) === true;
  } catch { /* Unsupported or blocked by browser settings. */ }
}

export function chime() { note("cue", 392, 0.14); note("cue", 523, 0.14, 0.09); note("cue", 784, 0.17, 0.18); }

/** Short monitor cue, distinct from the sustained opening effects. */
export function shockCue() {
  cancelSound("charge");
  note("cue", 800, 0.055, 0, 115, "triangle");
  note("cue", 170, 0.125, 0.006, 48);
}

/** Cinematic discharge for the title only. */
export function discharge() {
  cancelSound("charge");
  note("cue", 1380, 0.068, 0, 120, "triangle");
  note("cue", 220, 0.34, 0.012, 49);
  note("cue", 78, 0.46, 0.025, 39);
}
