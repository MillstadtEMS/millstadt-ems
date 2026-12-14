import { buildGag } from "../components/gabby-gag/script";
import { chimneyCamera } from "../lib/seasonal/chimneyCamera";
import { ALL_FILES, GAG_ART } from "../components/gabby-gag/art";
import { existsSync } from "node:fs";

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

test("the chimney rescue keeps both performers in frame at the lift on narrow and wide screens", () => {
  for (const name of ALL_FILES) assert.ok(existsSync(`public${GAG_ART}/${name}`), name);
  const { marks, sample } = buildGag({ left: 0, right: 760, k: 1, top: 0, fridge: Infinity });
  for (const width of [275, 345, 490, 620, 760]) {
    let last = 0;
    for (let t = 0; t < marks.END; t += 33) {
      const scene = sample(t);
      const x = chimneyCamera(t, marks, width, scene.gabby?.x);
      assert.ok(x >= 0 && x + width <= 760.001);
      assert.ok(Math.abs(x - last) < 13, `camera jumped at ${t} ms`);
      last = x;
      if (t > marks.tYank && t < marks.tDrag) {
        for (const person of [scene.gabby, scene.santa]) {
          assert.ok(person && person.x > x && person.x < x + width, scene.act);
        }
      }
    }
  }
});

test("Santa pops out early, Gabby finishes counting on the floor and the pager wakes her", () => {
  const { marks, sample } = buildGag({ left: 0, right: 760, k: 1, top: 0, fridge: Infinity });
  const heard = new Set<string>();
  for (let t = 0; t < marks.END; t += 40) {
    for (const line of sample(t).bubbles) heard.add(line.id);
  }
  assert.deepEqual([...heard], ["jam","lift","hn1","hn2","pop","three","crunch","milk","house","nap","beep","run"]);
  assert.equal(sample(marks.tYank).santaInside, true);
  assert.equal(sample(marks.tPop + 600).santaInside, false);
  const exit = sample(marks.END).gabby;
  assert.ok(!exit || exit.x < -36, "Gabby leaves the stage");
});
