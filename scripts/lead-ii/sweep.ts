import assert from "node:assert/strict";
import test from "node:test";
import { DX, HZ, SIZE, SignalRing, scale, type Source } from "@/components/lounge/games/lead-ii/monitorSignal";
import { MONITOR_RULES } from "@/lib/lounge/games/lead-ii/clinical";
import { ECG_PAPER_PX_PER_MM } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";

const source: Source = {
  time: 12, seed: 9, rhythm: "sinus.normal", rate: 75, spo2: 98,
  connected: true, sync: false, etco2: 39, rr: 16, pulse: true, perfusion: 1,
};

test("Sweep keeps paper speed and voltage gain independent of viewport", () => {
  assert.equal(DX * HZ, 100);
  assert.equal(DX * HZ / ECG_PAPER_PX_PER_MM, 25);
  assert.equal(scale(), 40);
  assert.equal(scale(5), 20);
  assert.equal(scale(20), 80);
  for (const width of [320, 390, 768, 1280]) {
    assert.equal(width / (DX * HZ), width / 100);
  }
});

test("QRS detector varies with AF and never fabricates mechanical output in PEA", () => {
  const ring = new SignalRing();
  const rates = new Set<number | null>();
  for (let i = 0; i < 12; i++) {
    rates.add(ring.update({ ...source, rhythm: "atrial.fib", time: 1800 + i }, "II"));
  }
  assert.ok(rates.size > 5);
  const pea = new SignalRing();
  const measured = pea.update({ ...source, rhythm: "vent.pea", pulse: false, perfusion: 0 }, "II");
  assert.ok(measured && measured > 0);
  assert.ok(pea.pleth.every(v => v === 0));
  assert.equal(new SignalRing().update({ ...source, rhythm: "vent.vfib", pulse: false }, "II"), 0);
});

test("Ring buffers exactly one audible event per beat and delays the pleth", () => {
  const ring = new SignalRing();
  const beats: number[] = [];
  for (let frame = 0; frame < 60 * 8; frame++) {
    const time = frame / 60;
    ring.update({ ...source, time }, "II", (_, delay) => beats.push(time + delay));
  }
  assert.equal(beats.length, 10);
  for (let i = 0; i < beats.length; i++) {
    assert.ok(Math.abs(beats[i] - (0.19 + 0.8 * i)) <= 1 / HZ);
  }
  const firstPulse = ring.pleth.findIndex(v => v > 0);
  assert.ok(firstPulse / HZ >= beats[0] + MONITOR_RULES.pulseDelaySec);
  assert.ok(firstPulse / HZ < beats[0] + MONITOR_RULES.pulseDelaySec + 2 / HZ);
  assert.ok(ring.capno.some(v => v > 0.5));
});

test("Ring never changes length, drops old labels on lead change and clears at disconnect", () => {
  const ring = new SignalRing();
  for (let i = 0; i < 100; i++) ring.update({ ...source, time: 1800 + i }, "II");
  assert.equal(ring.mv.length, SIZE);
  const strip = ring.strip(10);
  assert.equal(strip.points.length, 6 * HZ);
  assert.equal(strip.points[strip.points.length - 1].t, 1899);
  assert.ok(strip.points.every(p => Number.isFinite(p.mv)));
  ring.update({ ...source, time: 1899.25 }, "aVR");
  const next = ring.strip(10);
  assert.equal(next.lead, "aVR");
  assert.ok(next.points.every(p => p.t > 1899));
  assert.equal(ring.update({ ...source, connected: false, time: 1900 }, "aVR"), null);
  assert.equal(ring.strip(10).points.length, 0);
});

test("No trace exists before leads are attached, and a frozen strip survives a ring wrap", () => {
  const ring = new SignalRing();
  assert.equal(ring.update({ ...source, connectedAt: 11.925 }, "II"), null);
  const frozen = ring.snapshot();
  const original = ring.strip(10);
  assert.ok(original.points.length > 0 && original.points.every(p => p.t >= 11.925));
  for (let i = 13; i < 100; i++) ring.update({ ...source, time: i }, "II");
  assert.deepEqual(original, frozen.strip(10));
  assert.notDeepEqual(original, ring.strip(10));
});

test("Motion can fool HR without inventing a second perfusing beat, CPR never confers a pulse", () => {
  const clean = new SignalRing(), noisy = new SignalRing(), cpr = new SignalRing();
  const rate = clean.update(source, "II");
  const artifact = noisy.update({ ...source, script: {kind: "movement-artifact", startSec: 0} }, "II");
  assert.notEqual(artifact, rate);
  assert.deepEqual(noisy.pleth, clean.pleth);
  cpr.update({ ...source, pulse: false, script: {kind: "cpr-artifact", startSec: 0} }, "II");
  assert.ok(cpr.pleth.every(v => v === 0));
});

test("Shock between samples clears the old measured rate and produces an artifact", () => {
  const ring = new SignalRing();
  const startSec = 12.001;
  assert.equal(ring.update({ ...source, time: startSec }, "II"), 75);
  const measured = ring.update({ ...source, time: 12.12, pulse: false,
    script: { kind: "defib-no-conversion", startSec } }, "II");
  assert.equal(measured, null);
  assert.ok(ring.strip(10).points.some(p => p.t > startSec && Math.abs(p.mv) > 2));
});

test("Rapid paced events remain audible at repeated 400 ms block boundaries", () => {
  const ring = new SignalRing();
  const hits: number[] = [];
  for (let frame = 0; frame < 60 * 120; frame++) {
    const time = frame / 60;
    ring.update({ ...source, time, script: {
      kind: "tcp", startSec: 0.315, pacingRateBpm: 75, pacingMilliamp: 100, captureThresholdMa: 75,
    } }, "II", (_, delay) => hits.push(time + delay));
  }
  const captured = hits.filter(t => t > 0.315);
  assert.equal(captured.length, 150);
  for (let i = 0; i < captured.length; i++) {
    assert.ok(Math.abs(captured[i] - (0.4 + i * 0.8)) < 1.01 / HZ);
  }
});

test("The first tap unlocks Web Audio, schedules beats by timestamp, respects mute and cancels pending cues", async (t) => {
  // No real speakers, storage or browser session. Restore globals even if
  // an assertion throws so other Node tests cannot inherit this graph.
  const prefs = new Map<string, string>([["lead-ii.muted", "1"]]);
  const notes: { hz: number; when: number; disconnected: boolean }[] = [];
  const page = { hidden: false };
  let contexts = 0;
  class FakeAudio {
    currentTime = 8;
    state = "running";
    constructor() { contexts++; }
    async suspend() { this.state = "suspended"; }
    async resume() { this.state = "running"; }
    createGain() {
      return {
        gain: { setValueAtTime() {}, linearRampToValueAtTime() {} },
        connect() {}, disconnect() {},
      };
    }
    createOscillator() {
      const event = { hz: 0, when: 0, disconnected: false };
      return {
        frequency: {
          setValueAtTime(hz: number) { event.hz = hz; },
          exponentialRampToValueAtTime() {},
        },
        connect: (gain: object) => gain,
        start(when: number) { event.when = when; notes.push(event); },
        stop() {},
        disconnect() { event.disconnected = true; },
      };
    }
  }
  const stubs = {
    window: { AudioContext: FakeAudio }, document: page,
    localStorage: {
      getItem: (key: string) => prefs.get(key),
      setItem: (key: string, value: string) => prefs.set(key, value),
    },
  };
  for (const [key, value] of Object.entries(stubs)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else Reflect.deleteProperty(globalThis, key);
    });
    Object.defineProperty(globalThis, key, { value, configurable: true });
  }
  const audio = await import("@/components/lounge/games/lead-ii/MonitorAudio");
  assert.equal(audio.isMuted(), true);
  audio.unlockAudio();
  assert.equal(contexts, 0);
  audio.setMuted(false);
  assert.equal(contexts, 1);
  assert.equal(prefs.get("lead-ii.muted"), "0");
  audio.beep(99, 0.03);
  audio.beep(89, 0.23);
  assert.deepEqual(notes.map(n => n.when), [8.03, 8.23]);
  assert.ok(notes[0].hz > notes[1].hz);
  audio.alarm("warning");
  assert.equal(notes.length, 4);
  audio.alarm("critical");
  assert.equal(notes.length, 7);
  assert.ok(notes.slice(2, 4).every(n => n.disconnected));
  page.hidden = true;
  audio.beep(99);
  assert.equal(notes.length, 7);
  page.hidden = false;
  audio.charge(2);
  audio.stopAudio();
  assert.ok(notes.every(n => n.disconnected));
  audio.beep(99);
  assert.equal(notes.length, 9);
  audio.unlockAudio();
  audio.beep(99);
  assert.equal(notes.length, 10);
  audio.setMuted(true);
  assert.equal(prefs.get("lead-ii.muted"), "1");
  assert.ok(notes.every(n => n.disconnected));
});

test("Skipping a CPR cycle never fills the past with a newly restored pulse", () => {
  const ring = new SignalRing();
  const initial = { ...source, connectedAt: 1, rhythm: "vent.vfib" as const, pulse: false, time: 15 };
  ring.update({ ...initial, script: { kind: "cpr-artifact", startSec: 2 } }, "II");
  assert.equal(ring.update({ ...source, connectedAt: 1, time: 135 }, "II"), null);
  assert.equal(ring.strip(10).points.length, 1);
  assert.equal(ring.pleth[ring.head % SIZE], 0);
  assert.equal(ring.update({ ...source, connectedAt: 1, time: 136 }, "II"), null);
  assert.equal(ring.update({ ...source, connectedAt: 1, time: 137 }, "II"), 75);
});

test("A change in end-tidal CO2 affects the next expiration without a step on the plateau", () => {
  const ring = new SignalRing();
  const breath = { ...source, rr:15, etco2:20 };
  ring.update({...breath, time:1}, "II");
  ring.update({...breath, time:1.2, etco2:40}, "II");
  assert.ok(Math.abs(ring.capno[HZ] - ring.capno[HZ + 1]) < 0.001);
  ring.update({...breath, time:5, etco2:40}, "II");
  assert.ok(ring.capno[5 * HZ] > 1.9 * ring.capno[HZ]);
});
