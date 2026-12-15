import assert from 'node:assert/strict';
import test from 'node:test';
import { MONITOR_RULES } from '../../lib/lounge/games/lead-ii/clinical';
import { DEFAULT_ARTIFACT } from '../../lib/lounge/games/lead-ii/ecg/artifacts';
import { decideAlarm } from '../../lib/lounge/games/lead-ii/ecg/monitorAlarms';
import {
  type MonitorInterventionScript,
  shockTime, simulateMonitorWindow, syncMarkerEvents, tcpHasElectricalCapture, tcpHasMechanicalCapture,
} from '../../lib/lounge/games/lead-ii/ecg/monitorInterventions';
import type { ECGSettings, RhythmId } from '../../lib/lounge/games/lead-ii/ecg/types';

const settings = (rhythmId: RhythmId, heartRate = 167): ECGSettings =>
  ({ rhythmId, heartRate, sampleRateHz: 250, artifact: DEFAULT_ARTIFACT, variantSeed: 37 });

test('sync follows the next actual marked R, including irregular rhythms, and never invents a beat', () => {
  for (const id of ['atrial.svt', 'vent.vtach-stable', 'atrial.fib-rvr'] as const) {
    for (const startSec of [0.173, 1.05, 1800.33]) {
      const pre = settings(id);
      const expected = simulateMonitorWindow(pre, startSec, startSec + 2).signal!.events
        .find(e => e.kind === 'qrs-wide' || e.kind === 'qrs-narrow')!.tSec;
      const script = { startSec, kind: 'sync-cardioversion-conversion', preRhythmId: id, preHeartRate: pre.heartRate } as const;
      const post = settings('sinus.normal', 82);
      assert.equal(shockTime(post, script), expected);
      const result = simulateMonitorWindow(post, startSec, startSec + 2, script);
      assert.equal(result.scriptEvents.length, 1);
      assert.equal(result.scriptEvents[0]?.tSec, expected);
      assert.equal(result.scriptEvents[0]?.meta?.converted, true);
      assert.equal(result.syncMarkers[0]?.tSec, expected);
      assert.ok(result.samples.some(p => p.t >= expected && p.t < expected + 0.02 && Math.abs(p.mv) > 3));
      assert.ok(result.samples.filter(p => p.t > expected + 0.12 && p.t < expected + MONITOR_RULES.shockBlankSec).every(p => Math.abs(p.mv) < 0.001));
    }
  }
  for (const id of ['vent.asystole', 'vent.vfib', 'vent.torsades', 'vent.polymorphic-vt'] as const) {
    const script = { startSec: 0.5, kind: 'sync-cardioversion-conversion', postRhythmId: 'sinus.normal' } as const;
    assert.equal(shockTime(settings(id), script), null);
    const result = simulateMonitorWindow(settings(id), 0, 6, script);
    assert.equal(result.scriptEvents.length, 0);
    assert.deepEqual(result.samples, simulateMonitorWindow(settings(id), 0, 6).samples);
  }
});

test('failed shocks never report conversion, with or without synchronization', () => {
  for (const kind of ['defib-no-conversion', 'sync-cardioversion-no-conversion'] as const) {
    const result = simulateMonitorWindow(settings('vent.vtach-stable'), 0, 3, { kind, startSec: 0.17 });
    assert.equal(result.scriptEvents[0]?.kind, 'shock-artifact');
    assert.equal(result.scriptEvents[0]?.meta?.converted, false);
    assert.equal(result.scriptEvents[0]?.meta?.synchronized, kind.startsWith('sync'));
  }
});

test('pacing leaves 0 mA silent, distinguishes capture and does not double count native beats', () => {
  const base = settings('sinus.bradycardia', 34);
  const script: MonitorInterventionScript = { kind: 'tcp', startSec: 1, pacingRateBpm: 75, pacingMilliamp: 0 };
  const native = simulateMonitorWindow(base, 0, 5);
  assert.deepEqual(simulateMonitorWindow(base, 0, 5, script), native);
  script.pacingMilliamp = MONITOR_RULES.captureThresholdMa - 1;
  assert.equal(tcpHasElectricalCapture(script), false);
  const failed = simulateMonitorWindow(base, 0, 5, script);
  assert.equal(failed.scriptEvents.length, 5);
  assert.deepEqual(syncMarkerEvents(failed.signal!.events, 'r-wave'), syncMarkerEvents(native.signal!.events, 'r-wave'));
  script.pacingMilliamp = MONITOR_RULES.captureThresholdMa;
  assert.equal(tcpHasElectricalCapture(script), true);
  assert.equal(tcpHasMechanicalCapture(script), true);
  script.mechanicalCaptureThresholdMa = Infinity;
  script.pacingMilliamp = MONITOR_RULES.maxCurrentMa;
  assert.equal(tcpHasElectricalCapture(script), true);
  assert.equal(tcpHasMechanicalCapture(script), false);
  const paced = simulateMonitorWindow(base, 0, 5, script);
  assert.deepEqual(paced.samples.filter(p => p.t < 1), native.samples.filter(p => p.t < 1));
  const qrs = syncMarkerEvents(paced.signal!.events, 'r-wave').filter(e => e.tSec >= 1);
  assert.equal(qrs.length, 5);
  assert.ok(qrs.every(e => e.meta?.paced === 'transcutaneous'));
  assert.ok(qrs.every((e, i) => e.tSec > paced.scriptEvents[i]!.tSec));
});

test('streaming short chunks preserves samples and only emits events once, even at 30 minutes', () => {
  const base = settings('vent.vtach-stable');
  const startSec = 1800.237;
  const list: MonitorInterventionScript[] = [
    { kind: 'sync-cardioversion-conversion', startSec, postRhythmId: 'sinus.normal', postHeartRate: 77 },
    { kind: 'defib-no-conversion', startSec },
    { kind: 'tcp', startSec, pacingMilliamp: 80, pacingRateBpm: 73 },
    { kind: 'tcp', startSec, pacingMilliamp: 30, pacingRateBpm: 64 },
    { kind: 'cpr-artifact', startSec },
    { kind: 'movement-artifact', startSec },
    { kind: 'adenosine-av-block-reveal-flutter', startSec },
  ];
  for (const script of list) {
    const full = simulateMonitorWindow(base, 1800, 1804, script);
    const parts = Array.from({ length: 80 }, (_, i) => simulateMonitorWindow(base, 1800 + i / 20, 1800 + (i + 1) / 20, script));
    assert.deepEqual(parts.flatMap(part => part.samples), full.samples, script.kind);
    assert.deepEqual(parts.flatMap(part => part.signal!.events), full.signal!.events, script.kind);
    assert.deepEqual(parts.flatMap(part => part.scriptEvents), full.scriptEvents, script.kind);
    assert.ok(full.samples.every(p => Number.isFinite(p.mv)));
  }
});

test('alarms honor adjustable limits, sound immediately and never infer PEA or reveal a rhythm', () => {
  const initial = { lastFiredMs: {}, nowMs: 0 };
  for (const heartRate of [0, 1, 29, 181, 241, 300]) {
    const alarm = decideAlarm({ ...initial, heartRate });
    assert.equal(alarm.severity, 'critical');
    assert.ok(alarm.shouldFireTone);
    assert.equal(decideAlarm({ ...initial, heartRate, lastFiredMs: { critical: 0 }, nowMs: 1 }).shouldFireTone, false);
    assert.equal(decideAlarm({ ...initial, heartRate, lastFiredMs: { critical: 0 }, nowMs: MONITOR_RULES.repeatMs.critical }).shouldFireTone, true);
  }
  assert.equal(decideAlarm({ ...initial, heartRate: 82, hrHigh: 80 }).severity, 'warning');
  assert.equal(decideAlarm({ ...initial, heartRate: 48, hrLow: 50 }).severity, 'warning');
  assert.equal(decideAlarm({ ...initial, heartRate: 90, spo2: 92, spo2Low: 93 }).severity, 'warning');
  assert.equal(decideAlarm({ ...initial, heartRate: null, artifactActive: true }).severity, 'advisory');
  for (const rhythmId of ['vent.pea', 'vent.vfib', 'vent.asystole', 'vent.torsades', 'vent.vtach-stable'] as const) {
    for (const heartRate of [null, 0, 28, 72, 189]) {
      assert.deepEqual(decideAlarm({ ...initial, heartRate, rhythmId }), decideAlarm({ ...initial, heartRate }));
    }
  }
  assert.equal(decideAlarm({ ...initial, rhythmId: 'vent.pea', heartRate: 72 }).message, null);
});
