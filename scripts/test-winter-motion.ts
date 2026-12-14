import assert from "node:assert/strict";
import test from "node:test";
import { advanceSnow, resizeFlakes, rinkToScreen, screenToRink, snowField } from "../lib/seasonal/winterMotion";

test("weather changes density within the device budget", () => {
  const levels = [0, 1, 2, 3].map(level => snowField(1440, 900, level, false, false));
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i].count > levels[i - 1].count);
    assert.ok(levels[i].speed > levels[i - 1].speed);
  }
  assert.equal(snowField(3840, 2160, 3, false, false).count, 520);
  assert.equal(snowField(3840, 2160, 3, true, false).count, 220);
  assert.equal(snowField(3840, 2160, 3, false, true).count, 110);
});

test("a phone turn and a weather update preserve the existing snow", () => {
  const before = snowField(430, 932, 0, false, false);
  const after = snowField(932, 430, 2, false, false);
  const flakes = resizeFlakes([], before, before);
  const original = { ...flakes[0] };
  resizeFlakes(flakes, before, after);
  assert.equal(flakes.length, after.count);
  assert.equal(flakes[0].phase, original.phase);
  assert.ok(Math.abs(flakes[0].x / after.width - original.x / before.width) < 1e-10);
  assert.ok(Math.abs(flakes[0].y / after.height - original.y / before.height) < 1e-10);
  resizeFlakes(flakes, after, before);
  assert.equal(flakes.length, before.count);
});

test("snow falls at the same speed at different refresh rates and wraps outside the screen", () => {
  const field = snowField(900, 600, 3, false, false);
  const start = { x: 200, y: 100, layer: 2, speed: 60, alpha: .8, size: 15, phase: 1, roll: .5 };
  function run(fps: number) {
    const flakes = [{ ...start }];
    for (let i = 0; i < fps * 5; i++) advanceSnow(flakes, field, i / fps, 1 / fps);
    return flakes[0];
  }
  const a = run(20), b = run(60);
  assert.ok(Math.abs(a.x - b.x) < 1);
  assert.ok(Math.abs(a.y - b.y) < 1);
  const flakes = [{ ...start, y: field.height + start.size * field.size / 2 }];
  advanceSnow(flakes, field, 0, .03);
  assert.ok(flakes[0].y < 0);
});

test("snow globe throws and impact powder agree on desktop and portrait phones", () => {
  const desktop = { left: 45, top: 220, width: 980, height: 200, right: 1025 };
  const phone = { left: 80, top: 135, width: 100, height: 490, right: 180 };
  const point = { x: 245, y: 70 };
  assert.deepEqual(rinkToScreen(desktop, point), { x: 290, y: 290 });
  assert.deepEqual(rinkToScreen(phone, point), { x: 110, y: 380 });
  for (const box of [desktop, phone]) assert.deepEqual(screenToRink(box, rinkToScreen(box, point)), point);
});
