import assert from "node:assert/strict";
import test from "node:test";
import { disarmOnPause } from "@/components/lounge/games/lead-ii/interruption";
import { HZ, QRS, SHOCK, SYNC, SIZE, SignalRing } from "@/components/lounge/games/lead-ii/monitorSignal";
import { act, advance, createPatient, ecgSettings, SETTINGS, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { MONITOR_RULES } from "@/lib/lounge/games/lead-ii/clinical";
import { SHOCK_MODEL } from "@/lib/lounge/games/lead-ii/shockClinical";
import { nearDrawnT } from "@/lib/lounge/games/lead-ii/shockResponse";
import { simulateMonitorWindow, shockTime, syncRiskModeForRhythm } from "@/lib/lounge/games/lead-ii/ecg/monitorInterventions";
import { simulateWindow } from "@/lib/lounge/games/lead-ii/ecg/simulator";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";

const peaked = "electrolyte.hyperk-peaked-t";
function arm(patient: Patient, sync: boolean) {
  const initial = patient.sync === sync ? patient : act(patient, "sync");
  const armed = advance(act(initial, "charge"), SETTINGS.chargeSec);
  assert.equal(armed.charge, "ready");
  return armed;
}
function ready(id: RhythmId, seed: number, sync = true) {
  return arm(createPatient(seed, undefined, id), sync);
}
function discharge(p: Patient) {
  const waiting = act(p, "shock");
  assert.ok(waiting.effect);
  const after = advance(waiting, 12);
  assert.equal(after.lastShockAt, waiting.effect.trigger);
  assert.equal(after.sync, false);
  assert.equal(after.charge, "off");
  assert.equal(after.effect, undefined);
  assert.ok(after.shockReview);
  return after;
}

test("Seeded false lock follows the T on screen, through the actual shock marker and VF transition", () => {
  for (const id of SHOCK_MODEL.prominentT) {
    for (const seed of [1, 2, 3, 7]) {
      const initial = ready(id, seed);
      const settings = ecgSettings(initial);
      const ring = new SignalRing();
      const rate = ring.update(initial, "II");
      const native = simulateWindow(settings, 0, initial.time + 2).signal!;
      const risky = seed !== 2;
      const target = risky ? "t-wave" : id === peaked ? "qrs-narrow" : "qrs-wide";
      const shown = native.events.filter(e => e.kind === target && e.tSec < initial.time);
      assert.ok(shown.length > 1);
      for (const event of native.events.filter(e => e.tSec < initial.time)) {
        const index = Math.floor(event.tSec * HZ + 1e-7);
        assert.equal(!!(ring.flags[index] & SYNC), event.kind === target);
        assert.equal(!!(ring.flags[index] & QRS), event.kind.startsWith("qrs-"));
        if (event.kind === "t-wave") assert.ok(ring.mv[index] > 1);
      }
      assert.equal(rate, initial.rate);
      const waiting = act(initial, "shock");
      const effect = waiting.effect!;
      const trigger = native.events.find(e => e.kind === target && e.tSec >= initial.time)!.tSec;
      assert.equal(effect.trigger, trigger);
      assert.equal(shockTime(settings, effect.script), trigger);
      assert.equal(waiting.lastShockAt, undefined);
      assert.equal(waiting.shockReview, undefined);
      const trace = simulateMonitorWindow(settings, initial.time, initial.time + 4, effect.script);
      assert.equal(trace.syncMarkers.length, 1);
      assert.equal(trace.syncMarkers[0].kind, target);
      assert.equal(trace.syncMarkers[0].tSec, trigger);
      assert.equal(trace.scriptEvents.length, 1);
      assert.equal(trace.scriptEvents[0].tSec, trigger);
      assert.equal(trace.scriptEvents[0].meta?.marker, risky ? "t-wave-risk" : "r-wave");
      assert.equal(trace.scriptEvents[0].meta?.converted, false);
      ring.update(waiting, "II");
      const before = advance(waiting, trigger - initial.time - 0.001);
      ring.update(before, "II");
      assert.equal(before.lastShockAt, undefined);
      assert.equal(before.pulse, true);
      assert.ok(ring.flags.slice(0, ring.head + 1).every(f => !(f & SHOCK)));
      const fired = advance(before, 0.03);
      assert.equal(ring.update(fired, "II"), null);
      assert.equal(fired.pulse, false);
      assert.equal(fired.lastShockAt, trigger);
      assert.equal(fired.shockReview, undefined);
      const slot = Math.ceil(trigger * HZ - 1e-7);
      assert.ok(ring.flags[slot] & SHOCK);
      assert.ok(ring.flags[slot] & SYNC);
      assert.ok(Math.abs(ring.mv[slot]) > 2);
      assert.equal(ring.pleth[ring.head], 0);
      assert.equal(ring.recentQrs().length, 0);
      const after = advance(fired, 3);
      assert.equal(after.rhythm, seed === 1 ? "vent.vfib" : id);
      assert.equal(after.pulse, seed !== 1);
      assert.match(after.shockReview!, risky ? /marked T/ : /marked the QRS/);
      if (seed === 1) assert.match(after.shockReview!, /triggered VF/);
      if (seed === 7) assert.match(after.shockReview!, /paused briefly/);
      assert.ok(after.events.some(e => e.label === after.shockReview));
      assert.equal(after.outcome, "playing");
    }
  }
});

test("Free synchronization never fires on an unreliable signal or because of arming, pause or cancellation", () => {
  for (const id of [...MONITOR_RULES.unreliableSync, ...SHOCK_MODEL.noDiscreteTarget]) {
    const p = ready(id, 1);
    assert.equal(syncRiskModeForRhythm(id, p.seed), "off");
    const waiting = act(p, "shock");
    assert.equal(waiting.charge, "pending");
    assert.equal(waiting.effect, undefined);
    const after = advance(waiting, MONITOR_RULES.syncTimeoutSec);
    assert.equal(after.lastShockAt, undefined);
    assert.equal(after.charge, "off");
  }
  const armed = ready(peaked, 1);
  const waiting = act(armed, "shock");
  const motion = act(armed, "motion");
  const ring = new SignalRing();
  ring.update(motion, "II");
  assert.ok(ring.flags.every(f => !(f & SYNC)));
  const blocked = act(motion, "shock");
  assert.equal(blocked.effect, undefined);
  assert.equal(act(act(armed, "cpr"), "shock").charge, "ready");
  for (const p of [armed, disarmOnPause(waiting), act(waiting, "charge"), blocked]) {
    const later = advance(p, SETTINGS.autoDumpSec + 1);
    assert.equal(later.charge, "off");
    assert.equal(later.shockCount, undefined);
    assert.equal(later.lastShockAt, undefined);
    assert.equal(later.shockReview, undefined);
    assert.equal(later.rhythm, peaked);
    assert.equal(later.effect, undefined);
    assert.equal(later.pulse, true);
  }
});

test("Unsynchronized harm depends on the drawn T and susceptibility, never a fixed delay or a universal outcome", () => {
  for (const id of ["sinus.normal", "sinus.arrhythmia", "atrial.fib", peaked] as const) {
    const p = ready(id, 1, false);
    const settings = ecgSettings(p);
    const events = simulateWindow(settings, p.time, p.time + 3).signal!.events;
    const t = events.find(e => e.kind === "t-wave")!.tSec;
    const r = events.find(e => e.kind === "qrs-narrow")!.tSec;
    assert.equal(nearDrawnT(settings, t), true);
    assert.equal(nearDrawnT(settings, r), false);
    const harm = discharge(advance(p, t - p.time));
    assert.equal(harm.rhythm, "vent.vfib");
    assert.equal(harm.lastShockAt, t);
    assert.equal(harm.perfusion, 0);
    assert.match(harm.shockReview!, /near the T peak/);
    assert.equal(discharge(advance(p, r - p.time)).rhythm, id);
    const alternative = ready(id, 3, false);
    const alternateT = simulateWindow(ecgSettings(alternative), p.time, p.time + 3).signal!.events.find(e => e.kind === "t-wave")!;
    const unchanged = discharge(advance(alternative, alternateT.tSec - p.time));
    assert.equal(unchanged.rhythm, id);
    assert.equal(unchanged.pulse, true);
    assert.match(unchanged.shockReview!, /can provoke VF/);
  }
});

test("Free post-shock arrest distinguishes persistence, electrical success, and a perfusing rhythm", () => {
  for (const id of ["vent.vfib", "vent.vfib-fine", "vent.torsades", "vent.polymorphic-vt"] as const) {
    for (const [seed, rhythm] of [[1, "sinus.normal"], [3, id], [4, "vent.pea"], [6, "vent.asystole"]] as const) {
      const p = ready(id, seed, false);
      const result = discharge(p);
      assert.equal(result.rhythm, rhythm);
      assert.equal(result.pulse, seed === 1);
      assert.equal(result.perfusion > 0, result.pulse);
      assert.equal(result.unsafe.length, 0);
      assert.deepEqual(result, discharge(p));
    }
  }
  for (const id of ["vent.pea", "vent.asystole"] as const) {
    const result = discharge(ready(id, 1, false));
    assert.equal(result.rhythm, id);
    assert.equal(result.pulse, false);
    assert.match(result.shockReview!, /nonshockable/);
  }
});

test("A prolonged post-AF pause outlasts blanking and ends with a slow rhythm and reassessment", () => {
  for (const sync of [false, true]) {
    const armed = ready("atrial.fib", 4, sync);
    const waiting = act(armed, "shock");
    const effect = waiting.effect!;
    const trigger = effect.trigger;
    assert.ok(effect.end > trigger + SHOCK_MODEL.afPauseSec);
    const pause = advance(waiting, trigger - waiting.time + 2);
    assert.equal(pause.pulse, false);
    assert.equal(pause.perfusion, 0);
    assert.equal(pause.shockReview, undefined);
    assert.equal(disarmOnPause(pause), pause);
    const resume = trigger + effect.script.shockPauseSec!;
    const trace = simulateMonitorWindow(ecgSettings(pause), trigger + 1, resume, effect.script);
    assert.equal(trace.signal?.events.length, 0);
    assert.ok(trace.samples.every(point => Math.abs(point.mv) < 0.02));
    assert.ok(trace.samples.some(point => Math.abs(point.mv) > 0.01));
    const first = simulateMonitorWindow(ecgSettings(pause), resume, effect.end + .01, effect.script).signal!.events;
    assert.deepEqual(first.map(e => e.kind), ["p-wave", "qrs-narrow"]);
    assert.equal(first[1].tSec, effect.end);
    assert.equal(advance(pause, first[0].tSec - pause.time).pulse, false);
    const recovery = advance(pause, 6);
    assert.equal(recovery.rhythm, "sinus.bradycardia");
    assert.ok(recovery.pulse && recovery.rate < 60);
    assert.match(recovery.shockReview!, /prolonged pause/);
    assert.equal(recovery.unsafe.length, sync ? 0 : 1);
  }
});

test("Only a delivered shock advances response variation. Replay preserves phase, including later ring wraps", () => {
  const start = advance(createPatient(3, undefined, peaked), 1800.333);
  const p = arm(start, true);
  const canceled = disarmOnPause(act(p, "shock"));
  const fire = (q: Patient) => {
    const delivery = act(arm(q, true), "shock");
    const { trigger } = delivery.effect!;
    const ring = new SignalRing();
    ring.update(delivery, "II");
    ring.update(advance(delivery, trigger - delivery.time + .06), "II");
    const i = Math.ceil(trigger * HZ - 1e-7) % SIZE;
    assert.equal(ring.flags[i] & (SYNC | SHOCK), SYNC | SHOCK);
    return advance(delivery, 6);
  };
  const first = fire(canceled);
  const second = fire(first);
  const third = fire(second);
  assert.equal(first.shockCount, 1);
  assert.equal(first.rhythm, peaked);
  assert.equal(second.shockCount, 2);
  assert.equal(second.rhythm, peaked);
  assert.match(second.shockReview!, /paused briefly/);
  assert.equal(third.shockCount, 3);
  assert.equal(third.rhythm, "vent.vfib");
  assert.equal(third.pulse, false);
  assert.deepEqual(third, fire(fire(fire(canceled))));
});

test("T landmarks for rapid rhythms match the phase used for unsynchronized shocks", () => {
  const ids = ["atrial.svt", "atrial.avnrt", "atrial.avrt", "atrial.flutter", "atrial.flutter-atypical",
    "atrial.fib-rvr", "vent.vtach-stable", "vent.fascicular-vt", "vent.rvot-vt"] as const;
  for (const id of ids) {
    const p = ready(id, 1, false);
    const settings = ecgSettings(p);
    const marks = (a: number, b: number) => simulateWindow(settings, a, b).signal!.events.filter(e => e.kind === "t-wave");
    const peaks = marks(3, 6);
    assert.deepEqual(peaks, [...marks(3, 3.61), ...marks(3.61, 4.8), ...marks(4.8, 6)]);
    assert.ok(peaks.length >= 4, id);
    assert.equal(discharge(advance(p, peaks[0].tSec - p.time)).rhythm, "vent.vfib", id);
    const correct = discharge(act(p, "sync"));
    assert.match(correct.shockReview!, /marked the QRS/);
    assert.equal(correct.rhythm, "sinus.normal");
  }
});

test("A true R-on-T complex is distinguishable from a falsely detected T wave", () => {
  const p = ready("vent.r-on-t", 1);
  const events = simulateWindow(ecgSettings(p), p.time, p.time + 8).signal!.events;
  const pvc = events.find(e => e.meta?.rOnT)!;
  assert.ok(events.some(e => e.kind === "t-wave" && Math.abs(e.tSec - pvc.tSec) < 1e-6));
  const early = discharge(advance(p, pvc.tSec - p.time - .05));
  assert.equal(early.lastShockAt, pvc.tSec);
  assert.equal(early.rhythm, "vent.vfib");
  assert.match(early.shockReview!, /premature ventricular beat/);
  assert.doesNotMatch(early.shockReview!, /marked T instead/);
  assert.equal(discharge(p).rhythm, "vent.r-on-t");
});

test("A trigger between sample boundaries is preserved across projected leads, including the arming frame", () => {
  const source = ready(peaked, 1);
  const initial = act(source, "shock");
  const trigger = initial.effect!.trigger;
  const at = Math.floor(trigger * HZ) / HZ;
  assert.ok(trigger > at);
  for (const lead of ["II", "V1", "aVR", "V5"] as const) {
    const p = advance(source, at - source.time);
    const ring = new SignalRing();
    ring.update(p, lead);
    const waiting = act(p, "shock");
    assert.equal(waiting.effect?.trigger, trigger);
    ring.update(waiting, lead);
    const after = advance(waiting, .05);
    ring.update(after, lead);
    const index = Math.ceil(trigger * HZ);
    assert.equal(ring.flags[index] & (SHOCK | SYNC), SHOCK | SYNC);
    assert.equal(ring.flags.slice(0, ring.head).filter(f => f & SHOCK).length, 1);
    assert.equal(after.lastShockAt, trigger);
  }
});

test("Inappropriate synchronization in Sim Lab follows the display, preserves the open attempt and withholds the explanation", () => {
  for (const seed of [1, 2, 3, 7]) {
    const p = arm(act(createPatient(seed, "lab-4"), "connect"), true);
    const ring = new SignalRing();
    ring.update(p, "II");
    const target = seed === 2 ? "qrs-wide" : "t-wave";
    for (const event of simulateWindow(ecgSettings(p), 0, p.time).signal!.events) {
      const slot = Math.floor(event.tSec * HZ + 1e-7);
      assert.equal(!!(ring.flags[slot] & SYNC), event.kind === target);
    }
    const after = discharge(p);
    assert.equal(after.rhythm, seed === 1 ? "vent.vfib" : p.rhythm);
    assert.equal(after.pulse, seed !== 1);
    assert.equal(after.outcome, "playing");
    assert.equal(after.shockAt, undefined);
    assert.ok(after.unsafe.length);
    assert.ok(!after.events.some(event => event.label === after.shockReview));
    assert.ok(!after.message.includes("triggered VF"));
  }
});

test("Appropriate Sim Lab cardioversion remains available on every seed", () => {
  for (let seed=0; seed < SHOCK_MODEL.variants.length; seed++) {
    const p = arm(act(createPatient(seed, "lab-2"), "connect"), true);
    const result = advance(act(p, "shock"), 3);
    assert.ok(result.recoveredAt && result.pulse);
    assert.equal(result.rhythm, "sinus.normal");
    assert.equal(result.unsafe.length, 0);
    assert.equal(result.shockAt, result.lastShockAt);
    assert.equal(result.outcome, "playing");
  }
});
