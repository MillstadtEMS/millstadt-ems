import assert from "node:assert/strict";
import test from "node:test";
import { acquireStrip, captureTwelveLead, mmToMs, timeToMm } from "../../components/lounge/games/lead-ii/paperData";
import { SignalRing, type Source } from "../../components/lounge/games/lead-ii/monitorSignal";
import { DEFAULT_ARTIFACT } from "../../lib/lounge/games/lead-ii/ecg/artifacts";
import { ECG_LEADS } from "../../lib/lounge/games/lead-ii/ecg/leadTypes";
import { listTwelveLeadPatternIds } from "../../lib/lounge/games/lead-ii/ecg/twelveLeadRegistry";
import { WAVEFORM_GENERATORS } from "../../lib/lounge/games/lead-ii/ecg/waveform";
import type { ECGSettings, RhythmId } from "../../lib/lounge/games/lead-ii/ecg/types";

function settings(rhythmId: RhythmId): ECGSettings {
  return { rhythmId, heartRate: 75, variantSeed: 77, sampleRateHz: 250, artifact: DEFAULT_ARTIFACT };
}

test("strip is a calibrated snapshot of the actual sweep, independent of future ring changes", () => {
  const points = [{ t: 1801, mv: 0 }, { t: 1801.5, mv: 1 }];
  const sheet = acquireStrip({ points, gain: 20, lead: "III", spikes: [] });
  points[1].mv = 9;
  assert.equal(sheet.gain, 20);
  assert.equal(sheet.traces[0].lead, "III");
  assert.deepEqual(sheet.traces[0].points, [{ t: 0, mv: 0 }, { t: 0.5, mv: 1 }]);
  assert.equal(timeToMm(sheet.duration), 12.5);
  assert.equal(mmToMs(12.5), 500);
  assert.equal(mmToMs(1), 40);
});

test("all 18 patterns produce four sequential columns and simultaneous II without interpretation", () => {
  const ids = listTwelveLeadPatternIds();
  assert.equal(ids.length, 18);
  for (const id of ids) {
    const sheet = captureTwelveLead(settings(id), 1810);
    assert.equal(sheet.gain, 10);
    assert.equal(sheet.duration, 10);
    assert.equal(sheet.traces.length, 13);
    assert.deepEqual(new Set(sheet.traces.map(trace => trace.lead)), new Set(ECG_LEADS));
    const serialized = JSON.stringify(sheet);
    assert.ok(!serialized.includes(id));
    assert.doesNotMatch(serialized, /interpretation|rhythm|pattern|metadata|stemi|diagnosis/i);
    for (const [index, trace] of sheet.traces.entries()) {
      assert.equal(trace.offset, index % 4 * 2.5);
      assert.equal(trace.points.length, index === 12 ? 2500 : 625);
      assert.ok(trace.points.every(({ mv, t }) => Number.isFinite(mv) && t >= trace.offset));
    }
    assert.deepEqual(sheet.traces[4].points, sheet.traces[12].points.slice(0, 625));
  }
});

test("inferior changes appear on II, III and aVF with reciprocal changes in I and aVL", () => {
  const inferior = captureTwelveLead(settings("ischemia.inferior-stemi"), 10);
  const normal = captureTwelveLead(settings("sinus.normal"), 10);
  for (const [i, lead] of inferior.traces.entries()) {
    const delta = lead.points.map(({ mv }, j) => mv - normal.traces[i].points[j].mv);
    assert.ok(delta.every((v, j) => j === 0 || Math.abs(v - delta[j - 1]) < 0.08),
      "the ST overlay must not add a rectangular step on the way into or out of the T wave");
    if (["II", "III", "aVF"].includes(lead.lead)) assert.ok(Math.max(...delta) > 0.2);
    if (["I", "aVL"].includes(lead.lead)) assert.ok(Math.min(...delta) < -0.1);
  }
});

test("a 12-lead retains the live irregular rhythm clock, and refuses an obscured tracing", () => {
  const ecg = settings("atrial.fib");
  const sheet = captureTwelveLead(ecg, 1810);
  const base = WAVEFORM_GENERATORS[ecg.rhythmId]!(ecg, 1800, 1810);
  assert.deepEqual(sheet.traces[12].points, base.points.map(({ t, mv }) => ({ t: t - 1800, mv })));
  assert.deepEqual(captureTwelveLead(ecg, 1810, { kind: "cpr-artifact", startSec: 1800 }).traces, []);
});

test("12-lead paper places every implanted pacing stimulus in its own column, even without capture", () => {
  const ids = (Object.keys(WAVEFORM_GENERATORS) as RhythmId[]).filter(id => id.startsWith("pacer."));
  assert.equal(ids.length, 10);
  for (const id of ids) {
    const ecg = settings(id);
    const expected = WAVEFORM_GENERATORS[id]!(ecg, 1800, 1810).events
      .filter(e => e.kind === "paced-spike").map(e => e.tSec - 1800);
    assert.ok(expected.length > 0, id);
    const sheet = captureTwelveLead(ecg, 1810);
    for (const trace of sheet.traces) {
      const width = trace.row === 3 ? 10 : 2.5;
      assert.deepEqual(trace.spikes, expected.filter(t => t >= trace.offset && t < trace.offset + width),
        id + " " + trace.lead);
    }
    assert.doesNotMatch(JSON.stringify(sheet), /pacer|malfunction|chamber|captured/i);
  }
});

test("frozen strips retain relative spike times without drawing a second pulse over TCP samples", () => {
  const source: Source = {
    time: 1810, seed: 77, rhythm: "pacer.av", rate: 75, spo2: 98,
    connected: true, sync: false, etco2: 39, rr: 16, pulse: true, perfusion: 1,
  };
  const ring = new SignalRing();
  ring.update(source, "II");
  const frozen = ring.snapshot().strip(10);
  assert.ok(frozen.spikes.length > 0);
  assert.deepEqual(acquireStrip(frozen).traces[0].spikes, frozen.spikes.map(t => t - frozen.points[0].t));

  const script = { kind: "tcp", startSec: 1810.5, pacingRateBpm: 60, pacingMilliamp: 90 } as const;
  ring.update({ ...source, time: 1813, rhythm: "sinus.bradycardia", script }, "II");
  const mixed = ring.snapshot().strip(10);
  assert.deepEqual(mixed.analogSpikes, [1810.5, 1811.5, 1812.5]);
  const implanted = mixed.spikes.filter(t => t < script.startSec);
  assert.ok(implanted.length > 0);
  assert.equal(mixed.spikes.length, implanted.length + 3);
  assert.deepEqual(acquireStrip(mixed).traces[0].spikes, implanted.map(t => t - mixed.points[0].t));

  const sheet = captureTwelveLead(settings("sinus.bradycardia"), 1820, script);
  assert.ok(sheet.traces.every(trace => !trace.spikes.length));
  assert.ok(sheet.traces[12].points.some(({ t, mv }) => t === 0.5 && mv > 1));
});
