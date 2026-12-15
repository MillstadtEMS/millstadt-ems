import { handWorld } from "../components/gabby-gag/gabby";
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
    // The actual first frame looks at the hearth. Compare successive
    // frames from that origin and require the full opening to be visible.
    let last = chimneyCamera(0, marks, width);
    assert.ok(last <= 579 && last + width >= 656);
    assert.equal(chimneyCamera(marks.tWalk + 460, marks, width), 0);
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

const script = [
  ["nope", "gabby", "OH NO YOU DON'T!"],
  ["hn1", "gabby", "HNNNGH!"],
  ["hn2", "gabby", "HNNNNGH!!"],
  ["pop", "effect", "POP!"],
  ["milk", "gabby", "YOU'RE GONNA FINISH YOUR MILK AND COOKIES!"],
  ["noo", "santa", "NOOOO!"],
  ["beep", "pager", "BEEP BEEP!"],
  ["run", "gabby", "GOTTA RUN!"],
];

test("the chimney performance keeps the original lines, voices, order and full reading time", () => {
  for (const left of [-900, -340, 0, 44, 76]) {
    const { marks, sample } = buildGag({ left, right: 760, k: left > 0 ? .5 : 1, top: 0, fridge: 735 });
    const heard: string[][] = [];
    let active = new Set<string>();
    let reading = 0;
    for (let t = 0; t < marks.END; t += 16) {
      const { bubbles, act } = sample(t);
      for (const { id, speaker, text } of bubbles) {
        if (!active.has(id)) heard.push([id, speaker, text]);
        assert.ok(script.some(line => line[0] === id && line[1] === speaker && line[2] === text));
        if (id === "milk") { assert.equal(act, "drag"); reading += 16; }
      }
      active = new Set(bubbles.map(b => b.id));
    }
    assert.deepEqual(heard, script);
    assert.ok(reading >= 3380);
    assert.equal(sample(marks.tYank).santaInside, true);
    assert.equal(sample(marks.tPop + 600).santaInside, false);
    const exit = sample(marks.END).gabby;
    assert.ok(!exit || exit.x < left - 36, "Gabby leaves the stage");
  }
});

test("double take, two braced pulls, slip, landing and boot grip stay connected", () => {
  const { marks: m, sample } = buildGag({ left: 0, right: 760, k: 1, top: 0, fridge: Infinity });
  assert.ok(sample(1300).santa!.y < sample(3400).santa!.y);
  assert.equal(sample(3400).santa!.rot, 180);
  assert.equal(sample(m.tSpot - 50).act, "walk");
  assert.equal(sample(m.tSnap - 20).gabby?.headBack, true);
  assert.equal(sample(m.tSnap + 110).gabby?.head, "shock");
  assert.ok(sample(m.tSnap + 120).bang);
  assert.equal(sample(m.tRun + 180).act, "run");
  for (const time of [m.tHn1 + 400, m.tHn2 + 500]) {
    const { gabby: g, santa, santaInside } = sample(time);
    assert.ok(g && santa && santaInside && "to" in santa.armB);
    assert.ok(!g.hat?.on && g.lean < -10 && g.legF.a > 0);
    assert.equal(g.armN.hand, "fist");
    assert.equal(g.armF.hand, "fist");
    const [x,y] = handWorld(g, false);
    assert.ok(Math.hypot(x - santa.armB.to[0], y - santa.armB.to[1]) < 5);
  }
  assert.equal(sample(m.tSlip + 90).gabby?.armN.hand, "open");
  assert.equal(sample(m.tSlip + 90).gabby?.armF.hand, "open");
  assert.equal(sample(m.tRegrip + 60).gabby?.armN.hand, "fist");
  assert.equal(sample(m.tLand + 40).dust.length, 2);
  assert.equal(sample(m.tLand + 300).act, "dazed");
  assert.ok(sample(m.tLand).treats.cookie[1] < 160);
  assert.ok(sample(m.tGetUp).treats.cookie[0] < 505);
  assert.ok(sample(m.tGetUp).treats.puddle > .9);
  assert.equal(sample(m.tGetUp + 100).act, "get up");
  assert.equal(sample(m.tGripBoot).act, "grab boot");
  for (let t = m.tGripBoot; t < m.tGone; t += 1000 / 120) {
    const { gabby, santa } = sample(t);
    assert.ok(gabby && santa && "to" in santa.legB);
    assert.deepEqual(santa.legB.to, handWorld(gabby, t < m.tTurn));
    if (t >= m.tDrag) assert.ok(gabby.dir === -1 && gabby.x < santa.x && !gabby.hat?.on);
  }
  assert.ok(sample(m.tGone + 80).gabby!.x < -36 && !sample(m.tGone + 80).santa);
  assert.equal(m.tStroll - m.tGone, 260);
  assert.ok(sample(m.tStroll + 150).gabby?.hat?.on);
  assert.equal(sample(m.tDoze - 50).gabby?.head, "sly");
  const asleep = sample(m.tBeep - 400);
  assert.ok(asleep.chair && asleep.zzz && asleep.gabby?.head === "sleep");
  assert.ok(sample(m.tBeep + 60).gabby?.pager);
  assert.equal(sample(m.tStartle + 100).act, "startle");
  assert.equal(sample(m.tHop + 200).act, "spring up");
  assert.equal(sample(m.tRun2 + 200).act, "run");
  assert.ok(sample(m.tRun2 + 200).gabby?.hat?.lift);
  const end = sample(m.END);
  assert.ok(!end.gabby && !end.santa && !end.chair && !end.treats.o && !end.bubbles.length);
  assert.deepEqual(sample(0), buildGag({ left: 0, right: 760, k: 1, top: 0, fridge: Infinity }).sample(0));
});

test("the phone sees the peek, wedge and entrance and keeps both actors through the protest", () => {
  const { marks: m, sample } = buildGag({ left: 0, right: 760, k: 1, top: 0, fridge: Infinity });
  for (const width of [275, 320, 390, 430, 620, 760]) {
    for (const t of [1200, 2100, 3300, m.tDrag + 3100]) {
      const scene = sample(t);
      const x = chimneyCamera(t, m, width, scene.gabby?.x);
      assert.ok(scene.santa && scene.santa.x > x + 35 && scene.santa.x + 77 < x + width);
      if (t < m.tWalk) assert.equal(scene.gabby, null);
      else assert.ok(scene.gabby && scene.gabby.x > x + 25 && scene.gabby.x + 25 < x + width);
    }
  }
});
