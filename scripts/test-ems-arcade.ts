import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { RULES, isGameStage, weekKey, type Run } from "../lib/ems-arcade/rules";
import { Timeline, eventStep } from "../lib/ems-arcade/timeline";
import "./test-arcade-scene";

test("changing simulation code needs a new rules number and reviewed fixtures", () => {
  const files = ["core", "angles", "scene", "stand"];
  const digest = createHash("sha256");
  for (const file of files)
    digest.update(readFileSync("lib/ems-arcade/sim/" + file + ".ts", "utf8").replaceAll("\r", ""));
  const known: Record<number, string> = {
    1: "eb2d0cda0e2d4530b00233c8b686ed0383af8746b151089354d2016401aa888b",
    2: "9439b16c0051a5d4b1ae4a727b02602092c820546ef77d92e991c09195132395",
    3: "e441f58d3ddc10dda9f1a41995354f9a8c51fcfd37dc38483b8a357e611ee32d",
  };
  assert.equal(digest.digest("hex"), known[RULES]);
});

test("Chicago week including DST, exact stage boundaries", () => {
  assert.equal(weekKey(new Date("2026-03-09T04:59Z")), "2026-03-02");
  assert.equal(weekKey(new Date("2026-03-09T05:00Z")), "2026-03-09");
  assert.equal(weekKey(new Date("2026-11-02T05:59Z")), "2026-10-26");
  assert.equal(weekKey(new Date("2026-11-02T06:00Z")), "2026-11-02");
  for (const path of ["/games", "/games/scene-safe/extra", "/games/stand-clearance"])
    assert.equal(isGameStage(path), false);
  assert.ok(isGameStage("/games/scene-safe"));
  assert.equal(isGameStage("/games/stand-clear"), false);
});

function play(fps: number, stall: boolean) {
  const run: Run = {
    game: "scene-safe",
    aim: 39,
    runId: "53ad1241-53e2-42b8-8360-c9b56811464c",
    week: "2026-12-14",
    rules: RULES,
    taps: [],
  };
  const line = new Timeline(run);
  const times = [785, 2677];
  for (let i = 0; i < fps * 190 && !line.state.done; i++) {
    const now = (i * 1000) / fps;
    if (stall && now > 2100 && now < 3200) continue;
    line.advance(eventStep(now));
    while (times.length && times[0] <= now)
      line.record({ step: eventStep(times.shift()!), side: 1, input: "touch" });
  }
  assert.ok(line.state.done);
  return line.state;
}

test("event timestamps survive 30/60/120 Hz, late delivery and a 1.1s stall", () => {
  const saved = play(120, false);
  for (const fps of [30, 60, 120])
    for (const stall of [true, false]) assert.deepEqual(play(fps, stall), saved);
});

import { looks } from "../components/ems-arcade/audio";
import { sceneLooks } from "../components/ems-arcade/scene-ink";
test("Scene Safe has two interchangeable skins and one trajectory", () => {
  for (const pair of [looks, sceneLooks])
    assert.deepEqual(Object.keys(pair.normal), Object.keys(pair.winter));
  assert.deepEqual(Object.keys(looks.normal.sound), Object.keys(looks.winter.sound));
  const runs = Object.keys(sceneLooks).map(() => play(60, false));
  assert.deepEqual(runs[0], runs[1]);
});

import { replay } from "../lib/ems-arcade/replay";
import { randomUUID } from "node:crypto";
import { cast } from "../components/ems-arcade/scene-crew";
import { sceneText } from "../components/ems-arcade/copy";
test("all 12 website cast members have matching art and voices without a scoring advantage", () => {
  assert.equal(cast.length, 12);
  assert.equal(new Set(sceneText.crew).size, cast.length);
  assert.equal(new Set(cast.map((p) => p.src)).size, cast.length);
  for (const look of Object.values(looks)) {
    assert.equal(new Set(look.sound.voices).size, cast.length);
  }
  for (const actor of cast) {
    for (const url of [actor.src, actor.flight]) {
      if (!url) continue;
      const img = readFileSync("public" + url);
      assert.equal(img.toString("ascii", 8, 12), "WEBP");
    }
  }
  const trace: Run = {
    game: "scene-safe",
    runId: randomUUID(),
    rules: RULES,
    week: weekKey(),
    aim: 40,
    taps: [{ step: 96, side: 1, input: "touch" }],
  };
  assert.ok((replay(trace) ?? 0) > 0);
  for (let i = 0; i < cast.length; i++) assert.equal(replay({ ...trace, ...{ crew: i } }), null);
});

test("Scene Safe has a self-contained stage and a local best without public score submission", () => {
  const page = readFileSync("app/games/scene-safe/page.tsx", "utf8");
  assert.match(page, /getSeasonalThemePublicConfig\(\).initialTheme === "winter"/);
  assert.match(page, /viewportFit: "cover"/);
  const play = readFileSync("components/ems-arcade/Play.tsx", "utf8");
  const controller = readFileSync("components/ems-arcade/controller.ts", "utf8");
  assert.match(play, /<Brand \/>/);
  assert.match(play, /data-crew=/);
  assert.doesNotMatch(play + controller, /useBoard|<input|Trophy|<Offer|fetch\(|game-scores|sendBeacon/);
  assert.match(controller, /localStorage\.setItem/);
});

test("the public Games page preserves its games and keeps winter taps out of the snowball fight", () => {
  const hub = readFileSync("app/games/page.tsx", "utf8");
  for (const link of ["/games/medic-munch", "/games/lead-ii", "/games/scene-safe", "/kids-club"]) {
    assert.ok(
      hub
        .split("<Link")
        .some(
          (part) =>
            part.split(">")[0].includes('href="' + link + '"') &&
            part.split(">")[0].includes("data-snow-own-click"),
        ),
    );
  }
  for (const file of ["SiteShell", "WinterAtmosphere", "SeasonalThemeController"])
    assert.match(readFileSync("components/" + file + ".tsx", "utf8"), /isGameStage\(/);
  assert.match(readFileSync("components/analytics/AnalyticsTracker.tsx", "utf8"), /EXCLUDED.*"\/games"/);
});

test("leaving discards a run or a paused countdown, preserves best and starts one fresh clock", async () => {
  const { controller } = await import("../components/ems-arcade/controller");
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const win = new EventTarget();
  const frames = new Map<number, FrameRequestCallback>();
  let next = 0;
  const globals = {
    document: doc, window: win, devicePixelRatio: 1,
    localStorage: { getItem: () => "5678", setItem: () => assert.fail("An abandoned run was saved") },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (paint: FrameRequestCallback) => {
      frames.set(++next, paint);
      return next;
    },
    cancelAnimationFrame: (id: number) => frames.delete(id),
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  const canvas = Object.assign(new EventTarget(), {
    getContext: () => ({}), dataset: { zero: "0" }, clientWidth: 0, clientHeight: 0,
  });
  function frame(ms: number) {
    assert.equal(frames.size, 1);
    const [id, paint] = [...frames][0];
    frames.delete(id);
    paint(Number(canvas.dataset.zero) + ms);
  }
  let active = false, paused = 0, best = 0, aim = 0;
  let controls: ReturnType<typeof controller> | undefined;
  try {
    for (const [key, value] of Object.entries(globals))
      Object.defineProperty(globalThis, key, { value, configurable: true });
    controls = controller("scene-safe", canvas as unknown as HTMLCanvasElement, () => null, () => null,
      (ui) => { ({ active, paused, best, aim } = ui); }, { crew: 0, winter: false, muted: true });
    for (const hideTab of [false, true]) {
      controls.tilt(54);
      controls.tap(Number(canvas.dataset.zero) + 800, 1, "touch");
      frame(1000);
      assert.deepEqual([active, aim, best], [true, 54, 5678]);
      if (hideTab) {
        controls.pause();
        frame(1010);
        assert.equal(paused, -1);
        controls.resume();
        doc.hidden = true;
        doc.dispatchEvent(new Event("visibilitychange"));
      } else {
        win.dispatchEvent(new Event("pagehide"));
      }
      assert.equal(frames.size, 0);
      if (hideTab) {
        doc.hidden = false;
        doc.dispatchEvent(new Event("visibilitychange"));
      } else {
        win.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
      }
      frame(120);
      assert.deepEqual([active, paused, aim, best], [false, 0, 40, 5678]);
    }
  } finally {
    controls?.dispose();
    for (const key of Object.keys(globals)) {
      if (originals[key]) Object.defineProperty(globalThis, key, originals[key]);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
  assert.equal(frames.size, 0);
});
