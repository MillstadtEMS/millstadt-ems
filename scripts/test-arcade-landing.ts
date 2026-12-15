import assert from "node:assert/strict";
import test from "node:test";
import { nextLanding } from "../components/ems-arcade/scene-flight";
import { HZ, rng } from "../lib/ems-arcade/sim/core";
import { createScene, isStopper, stepScene, type Scene } from "../lib/ems-arcade/sim/scene";

function tap(s: Scene) {
  stepScene(s, { step: s.step, side: 1, input: "touch" });
}

test("flight preview tracks coffee and dives without changing the road or replay", () => {
  const s = createScene(7919);
  assert.equal(nextLanding(s), null);
  s.step = 96;
  tap(s);
  const before = structuredClone(s);
  const first = nextLanding(s);
  assert.ok(first);
  assert.deepEqual(s, before);
  assert.equal(nextLanding(s), first);
  while (s.step < 167) stepScene(s);
  tap(s);
  const boosted = nextLanding(s);
  assert.ok(boosted && boosted.x !== first.x);
  while (s.step < 215) stepScene(s);
  tap(s);
  const dive = nextLanding(s);
  assert.ok(dive && dive.x !== boosted.x);
  while (!s.bounces && !s.done) stepScene(s);
  assert.deepEqual([s.hitX, s.lastHit], [dive.x, dive.kind]);
});

test("the next prop is visible from launch through road skips, rides and ungenerated road", () => {
  const random = rng(987654);
  const warnings: number[] = [];
  let beyondRoad = 0;
  for (let i = 0; i < 512; i++) {
    const s = createScene(Math.floor(random() * 0x100000000), 27 + Math.floor(19 * random()));
    s.step = Math.round(96 * (0.6 + 0.4 * random()));
    tap(s);
    while (!s.done) {
      const count = s.objects.length;
      const item = nextLanding(s);
      assert.ok(item);
      assert.equal(s.objects.length, count);
      if (item.x > s.objects[count - 1].x) beyondRoad++;
      const start = s.step;
      const bounces = s.bounces;
      while (!s.done && s.bounces === bounces) stepScene(s);
      assert.deepEqual([s.hitX, s.lastHit], [item.x, item.kind]);
      if (isStopper(item.kind)) warnings.push((s.step - start) / HZ);
    }
    assert.equal(nextLanding(s), null);
  }
  assert.ok(beyondRoad > 0);
  assert.equal(warnings.length, 512);
  assert.ok(warnings.sort((a, b) => a - b)[256] >= 0.8);
});
