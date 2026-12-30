import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { convoySpec, driveSeconds, VARIANTS } from "../components/drive-by/art";
import { occupiedRoad, roadLift } from "../components/drive-by/clearance";
import { DRIVE_MS, flashes, lampFrames, wheelTurns, type Bank } from "../components/drive-by/medic-pattern";
import { choosePass, type Pass } from "../components/drive-by/passes";

const css = readFileSync("components/drive-by/WinterDriveBy.module.css", "utf8");
const controller = readFileSync("components/drive-by/WinterDriveBy.tsx", "utf8");

test("the public draw retains its weights, exclusions, followers, cast and timing", t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "window");
  const location = { search: "?driveby-variant=ladder&driveby-mylie=sleigh&driveby-follower=ladder" };
  Object.defineProperty(globalThis, "window", { value: { location }, configurable: true });
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "window", old);
    else Reflect.deleteProperty(globalThis, "window");
  });
  let numbers: number[] = [];
  t.mock.method(Math, "random", () => numbers.shift() ?? .42);
  const pick = (...values: number[]) => {
    numbers = values;
    return choosePass(1, null, new Set());
  };
  for (const [start, end, variant] of [
    [0, .34, "classic"], [.34, .56, "chaos"], [.56, .78, "roof"], [.78, 1, "reindeer"],
  ] as const) {
    for (const n of [start + .0001, end - .0001]) assert.equal(pick(n)?.variant, variant);
    assert.notEqual(choosePass(2, variant, new Set())?.variant, variant);
  }
  assert.equal(pick(.15, .299, .499)?.follower, "engine");
  assert.equal(pick(.15, .299, .501)?.follower, "ladder");
  assert.equal(pick(.15, .3)?.follower, undefined);
  assert.equal(pick(.15, .4, .499)?.mylie, "drive");
  assert.equal(pick(.15, .4, .5)?.mylie, "sleigh");
  assert.equal(pick(.6, .499)?.version, 1);
  assert.equal(pick(.6, .5)?.version, 2);
  assert.match(controller, /FIRST_PASS = \[12_000, 22_000\]/);
  assert.match(controller, /BETWEEN_PASSES = 120_000/);
  assert.match(controller, /BETWEEN_PASSES \+ rand\(-20_000, 20_000\)/);
  assert.match(controller, /BURY_HITS = 10/);
  assert.match(controller, /STUCK_HITS = 12/);
  assert.match(controller, /SANTA_HITS = 10/);
});

test("the convoy clears both edges and a follower never changes the lead truck's speed", t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "window");
  const viewport = { innerWidth: 0, innerHeight: 0 };
  Object.defineProperty(globalThis, "window", { value: viewport, configurable: true });
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "window", old);
    else Reflect.deleteProperty(globalThis, "window");
  });
  assert.match(css, /translateX\(calc\(100vw \+ 16px\)\)/);
  assert.match(css, /translateX\(calc\(-100% - 90px\)\)/);
  assert.match(css, /winterDrive 19\.2s linear forwards/);
  assert.match(css, /--truck-width: min\(312px, 45vh, max\(min\(52vw, 200px\), 24vw\)\)/);
  assert.match(css, /--sink: max\(15px, var\(--truck-width\) \* \.09\)/);
  const ordinary = readFileSync("components/AmboScroll.module.css", "utf8");
  assert.match(ordinary, /animation-name: ordinaryDrive/);
  assert.match(ordinary, /animation-duration: var\(--drive-duration\)/);
  assert.match(ordinary, /translateX\(calc\(-100% - 20px\)\)/);
  for (const [w, h] of [[320, 568], [390, 844], [430, 932], [768, 1024], [932, 430], [1024, 768],
    [1280, 720], [1440, 900], [1920, 1080], [2560, 1440]]) {
    viewport.innerWidth = w;
    viewport.innerHeight = h;
    const truck = Math.min(312, .45 * h, Math.max(.24 * w, Math.min(200, .52 * w)));
    const travel = (spec: typeof VARIANTS.classic) => w + 106 + truck * (spec.stage[2] - spec.stage[0]) * spec.unit;
    const regular = travel(VARIANTS.classic) / (w < 768 ? 14.4 : 19.2);
    for (const follower of ["engine", "ladder"] as const) {
      const pass: Pass = { id: 1, variant: "classic", version: 1, seed: 7, follower };
      const seconds = driveSeconds(pass);
      assert.ok(seconds);
      assert.ok(Math.abs(travel(convoySpec(pass)) / Number(seconds.toFixed(2)) - regular) < .05);
    }
    const boots = (607 - VARIANTS.chaos.floor) * VARIANTS.chaos.unit * truck;
    assert.ok(boots < Math.max(15, truck * .09), "dragged boots cropped at " + w);
  }
});

test("the lane fits above billing and alerts or waits while the form fills the viewport", () => {
  const lane = { top: 521, bottom: 775 };
  const payment = { top: 712, bottom: 760 };
  assert.equal(roadLift(lane, 132, []), 0);
  assert.equal(roadLift(lane, 132, [payment]), 69);
  assert.equal(roadLift(lane, 132, [payment, { top: 403, bottom: 459 }]), 378);
  assert.equal(roadLift(lane, 132, [{ top: 220, bottom: 1020 }]), null);
  assert.equal(roadLift(lane, 132, [{ top: 0, bottom: 0 }, { top: 840, bottom: 890 }]), 0);
});

test("snow, rescue, knockback, naughty-list and release effects retain their phases and pauses", () => {
  for (const name of [
    "winterDrive", "suspension", "wheelsSpin", "sleighGlide", "sleighTow", "legsFlail", "wristWave",
    "driverWave", "chaosWink", "mylieSway", "gabbyDance", "gabbyKnockBack", "gabbyKnockOff", "gabbyGagFrames",
    "propDrift", "propArc", "snowWake", "reindeerFly", "gallop", "shadowPulse", "hoPop", "listWrite", "listUnroll", "listShow",
  ]) {
    assert.ok(css.includes("@keyframes " + name + " {"), name);
    assert.ok(css.includes(": " + name), "unattached " + name);
  }
  assert.match(css, /gabbyDance 2\.24s steps\(32\) infinite/);
  assert.match(css, /data-stuck="true"[\s\S]*data-reaction="true"\] \{ animation-play-state: paused/);
  assert.match(css, /data-paused="true"[\s\S]*animation-play-state: paused !important/);
  assert.match(css, /truckWigWag 1\.6s ease-in-out infinite/);
  assert.match(readFileSync("components/EmergencyLights.module.css", "utf8"), /beacon 1\.6s ease-in-out/);
  assert.match(readFileSync("components/WinterDriveByTow.module.css", "utf8"), /beacon 1\.6s steps\(1\)/);
  const tow = readFileSync("components/WinterDriveByTow.tsx", "utf8");
  assert.match(tow, /OUT = 2200, AT_HOOK = 3700, HOOKED = 4300, BACK = 5700, IN = 6100/);
  assert.match(tow, /TAUT = 6800, POP = 7050, PULLED = 9450, UNHOOK = 9750, GONE = 11550/);
  assert.match(tow, /onPopOut\(\)[\s\S]*onRelease\(\)[\s\S]*onDone\(\)/);
  assert.match(controller, /h\.truck >= STUCK_HITS\) getStuck\(\)/);
  assert.match(controller, /h\.follower >= STUCK_HITS\) getStuck\(\)/);
  assert.match(controller, /h\.santa >= SANTA_HITS\)[\s\S]*setReaction\(true\)/);
});


test("Santa has the cab, three walking poses, the cable, and his original list reaction", () => {
  const load = createRequire(import.meta.url);
  const previous = load.extensions[".css"];
  load.extensions[".css"] = module => { module.exports = {}; };
  try {
    const { default: Tow } = load("../components/WinterDriveByTow.tsx") as typeof import("../components/WinterDriveByTow");
    const { default: List } = load("../components/drive-by/NaughtyList.tsx") as typeof import("../components/drive-by/NaughtyList");
    const rescue = renderToStaticMarkup(createElement(Tow, {
      geometry: { laneWidth: 390, laneHeight: 254, screenTop: 521, floor: 233, front: 240,
        hook: { x: 246, y: 212 }, length: 192, truck: 174, slide: 0 },
      hits: 0, paused: false, onSlide() {}, onPull() {}, onPopOut() {}, onRelease() {}, onDone() {},
    }));
    assert.match(rescue, /data-police="" data-cab="santa"/);
    assert.match(rescue, /millstadt_police_truck_side_santa.webp/);
    assert.match(rescue, /millstadt_police_truck_side_empty.webp/);
    assert.match(rescue, /<svg viewBox="0 0 390 254"[^>]*><path/);
    for (const step of [1, 2, 3]) assert.ok(rescue.includes("santa-walk-" + step + ".webp"));
    assert.equal((rescue.match(/data-hit="police"/g) ?? []).length, 2);
    assert.match(rescue, /Ho ho ho!/);
    const list = renderToStaticMarkup(createElement(List, { paused: true, onEnd() {} }));
    assert.match(list, /naughty_list_reaction.png/);
    assert.match(controller, /Naughty List[\s\S]*Your Name/);
  } finally {
    if (previous) load.extensions[".css"] = previous;
    else delete load.extensions[".css"];
  }
});

test("the 390px home carousel leaves space for 3935 over the payment buttons", () => {
  const lane = { top: 521, bottom: 775 };
  const road = occupiedRoad(lane, { top: 622, bottom: 770 });
  const lift = roadLift(road, 208, [{ top: 422, bottom: 491 }, { top: 698, bottom: 746 }]);
  assert.ok(lift && road.top - lift > 491 && road.bottom - lift < 698);
  assert.deepEqual(occupiedRoad(lane), lane);
  const source = readFileSync("components/drive-by/clearance.ts", "utf8");
  assert.match(source, /data-agency-cover\] :is\(a,button\)/);
});

test("3935 uses short staggered banks with no fourth burst in a rolling second", () => {
  assert.ok(DRIVE_MS <= 5000);
  const banks = new Set<Bank>();
  flashes.forEach(([start, ...group], i) => {
    group.forEach(bank => banks.add(bank));
    if (i >= 3) {
      const [earlier, ...previous] = flashes[i - 3];
      assert.ok(start - (earlier + 17 * (previous.length - 1)) > 1000, "allow for the stagger within the earlier burst");
    }
  });
  assert.equal(banks.size, 6);
  for (const bank of banks) {
    const frames = lampFrames(bank);
    assert.ok(frames.length >= 10);
    let last = -1;
    for (const { offset, opacity } of frames) {
      assert.ok(typeof offset === "number" && offset >= 0 && offset <= 1 && offset > last, bank);
      assert.ok(typeof opacity === "number" && opacity >= 0 && opacity <= 1);
      last = offset;
    }
    assert.equal(frames.at(-1)?.opacity, 0);
  }
});

test("3935 wheel travel scales to the road, including offstage entry and exit", () => {
  for (const [width, truck] of [[320, 182], [390, 220], [844, 164], [1024, 236], [1920, 310]]) {
    const rotation = wheelTurns(width, truck);
    assert.ok(rotation < 0);
    const projected = -rotation * Math.PI * 2 * (63 * truck / 760) * .78;
    assert.ok(Math.abs(projected - (width + truck + 40)) < .01);
  }
});

test("the phone pass clears the stacked employee login, agency identity and bottom tabs", () => {
  const road = { top: 632, bottom: 775 };
  const controls = [{ top: 775, bottom: 844 }, { top: 704, bottom: 748 }, { top: 648, bottom: 692 }, { top: 591, bottom: 635 }];
  const identity = { top: 489, bottom: 553 };
  assert.equal(roadLift(road, 109, [...controls, identity]), 292);
});
