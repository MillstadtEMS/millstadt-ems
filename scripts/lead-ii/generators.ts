import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_ARTIFACT } from "../../lib/lounge/games/lead-ii/ecg/artifacts";
import { ECG_LEADS } from "../../lib/lounge/games/lead-ii/ecg/leadTypes";
import { getRateControl } from "../../lib/lounge/games/lead-ii/ecg/rhythmRateControl";
import {
  list12LeadRhythms, listLiveMonitorRhythms, listSingleLeadRhythms,
} from "../../lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { WAVEFORM_GENERATORS } from "../../lib/lounge/games/lead-ii/ecg/waveform";
import { irregularGrid } from "../../lib/lounge/games/lead-ii/ecg/generators/beatGrid";
import {
  generateTwelveLeadPatternLiveSignal, generateTwelveLeadPatternWindow,
} from "../../lib/lounge/games/lead-ii/ecg/generators/twelveLeadPatternLiveGenerator";
import type { ECGEvent, ECGPoint } from "../../lib/lounge/games/lead-ii/ecg/types";

const all = listLiveMonitorRhythms();

test("ESM selectors expose all 81 implemented rhythms without duplicating pattern adapters", () => {
  assert.equal(all.length, 81);
  assert.equal(list12LeadRhythms().length, 18);
  assert.equal(listSingleLeadRhythms().length, 63);
  assert.deepEqual(
    new Set([...listSingleLeadRhythms(), ...list12LeadRhythms()].map(r => r.id)),
    new Set(Object.keys(WAVEFORM_GENERATORS)),
  );
});

function compareSamples(reference: ECGPoint[], chunks: ECGPoint[], context: string) {
  assert.equal(chunks.length, reference.length, context);
  for (const [i, point] of chunks.entries()) {
    const expected = reference[i]!;
    assert.equal(point.t, expected.t, context);
    // Different summation tails of Gaussian pulses can differ at machine precision.
    if (!Number.isFinite(point.mv) || !(Math.abs(expected.mv - point.mv) < 1e-12)) {
      assert.fail(`${context} at ${point.t}s: ${expected.mv} mV, got ${point.mv} mV`);
    }
  }
}

const eventOrder = (a: ECGEvent, b: ECGEvent) => a.tSec - b.tSec || a.kind.localeCompare(b.kind);

for (const start of [0, 1800]) {
  test(`all rhythms at ${start}s preserve samples and events across small window boundaries`, () => {
    for (const { id: rhythmId } of all) {
      const generate = WAVEFORM_GENERATORS[rhythmId]!;
      const rate = getRateControl(rhythmId);
      assert.ok(rate, rhythmId);
      const rates = rate.kind === "adjustable"
        ? [rate.minBpm, rate.defaultBpm, rate.maxBpm]
        : [rate.kind === "locked-fixed" ? rate.fixedBpm : 0];
      for (const heartRate of rates) {
        const settings = { rhythmId, heartRate, sampleRateHz: 250, artifact: DEFAULT_ARTIFACT, variantSeed: 31 };
        const context = `${rhythmId} / ${heartRate} bpm`;
        const whole = generate(settings, start, start + 6);
        assert.equal(whole.points.length, 1500, context);
        assert.ok(whole.events.length > 0, context);
        // Deliberately mix grid-aligned, fractional and sub-beat boundaries.
        const boundaries = [0, 0.004, 0.101, 0.36, 1.004, 1.059, 1.22,
          ...Array.from({ length: 65 }, (_, i) => 1.25 + i * 0.073), 6];
        const pieces = boundaries.slice(1).map((to, i) => generate(settings, start + boundaries[i]!, start + to));
        compareSamples(whole.points, pieces.flatMap(s => s.points), context);
        assert.deepEqual(pieces.flatMap(s => s.events).sort(eventOrder), whole.events.sort(eventOrder), context);
      }
    }
  });
}

test("bounded irregular schedule wraps on a complete interval and permits random seeks", () => {
  let calls = 0;
  const grid = irregularGrid(i => {
    calls++;
    return i % 2 === 0 ? 0.5 : 0.75;
  });
  const setupCalls = calls;
  for (const t of [320, 320_000, 320, 0]) {
    const beats = grid(t, t + 2, 1).map(({ time }) => time - t);
    assert.deepEqual(beats.filter(n => n >= 0 && n < 2), [0, 0.5, 1.25, 1.75]);
  }
  assert.equal(calls, setupCalls, "a seek must not replay elapsed intervals");
});

test("all 18 patterns project each of the 12 selected leads consistently with a full acquisition", () => {
  for (const { id: rhythmId } of list12LeadRhythms()) {
    const settings = { rhythmId, heartRate: 75, sampleRateHz: 250, artifact: DEFAULT_ARTIFACT };
    const acquisition = generateTwelveLeadPatternWindow(settings, 1800, 1803);
    for (const lead of ECG_LEADS) {
      const live = generateTwelveLeadPatternLiveSignal(settings, 1800.124, 1801.44, lead);
      const expected = acquisition.leads[lead].points.filter(p => p.t >= 1800.124 && p.t < 1801.44);
      compareSamples(expected, live.points, rhythmId + " " + lead);
    }
  }
});
