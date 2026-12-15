import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { cocoaRinkLayout, rinkToScreen, screenToRink } from "../lib/seasonal/winterMotion";
import { allowsWinterRoom } from "../lib/seasonal/winterRoom";
import { CREW } from "../lib/seasonal/snowballRound";
import { crewRig } from "../components/winter/ambush/art";
import { artOf, bySlug, skippedRoutes, trinkets } from "../components/winter/trinkets/catalog";

const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, right: left + width, width, height });

test("a clockwise snow globe keeps Mylie's walk, the cup handoff and Dylan's exit on the same ice", () => {
  const landscape = cocoaRinkLayout(
    box(-75, 490, 1000, 204), box(-33, 500, 114, 143), box(5, 0, 900, 694),
    { width: 875, height: 700 },
  );
  const portrait = cocoaRinkLayout(
    box(6, -75, 204, 1000), box(57, -33, 143, 114), box(6, 5, 694, 900),
    { width: 700, height: 875 },
  );
  assert.deepEqual(landscape, { W: 1000, R: 204, stall: { x: 42, y: 10, w: 114, h: 143 }, left: .08, right: .95 });
  assert.deepEqual(portrait, landscape);
});

test("the painted booth fallback keeps its footing and proportions before the image loads", () => {
  for (const rink of [box(15, 50, 490, 100), box(15, 50, 100, 490)]) {
    const { W, R, stall, left, right } = cocoaRinkLayout(rink, undefined, undefined, { width: 550, height: 550 });
    assert.deepEqual([W, R, left, right], [490, 100, 0, 1]);
    assert.equal(stall.x, .042 * W);
    assert.equal(stall.w, .114 * W);
    assert.equal(stall.y + stall.h, .75 * R);
  }
});

test("the keyboard lens projects the correct spot on a rotated postcard", () => {
  const turned = box(32, 45, 300, 600);
  const centerWindow = { x: .375 * 600, y: .468 * 300 };
  const screen = rinkToScreen(turned, centerWindow);
  assert.deepEqual(screen, { x: 191.6, y: 270 });
  assert.deepEqual(screenToRink(turned, screen), centerWindow);
});

test("the four crew members have their original paintings and aligned release hands", () => {
  assert.deepEqual(CREW, ["kalista", "dylan", "braeden", "medical-director"]);
  for (const name of CREW) {
    const rig = crewRig(name);
    for (const pose of ["boo", "mad", "windup", "release", "wave"]) {
      const frame = rig.frames[pose];
      assert.ok(existsSync("public" + frame.src), frame.src);
      assert.ok(frame.w > 0 && frame.h > 0 && frame.s > 0);
    }
    assert.equal(rig.frames.boo.w, rig.W);
    assert.equal(rig.frames.boo.h, rig.H);
    const release = rig.frames.release;
    const [x, y] = rig.ball!;
    const hand = [(x - release.x) / (release.w * release.s), (y - release.y) / (release.h * release.s)];
    assert.ok(hand[0] > .9 && hand[0] < 1);
    assert.ok(name === "medical-director" ? hand[1] > .35 : hand[1] < .3);
  }
});

test("all 16 collectibles remain distinct and keep their original storage keys", () => {
  assert.equal(bySlug.size, 16);
  assert.equal(trinkets.filter(({ slug }) => slug.endsWith("-dragon")).length, 4);
  assert.equal(bySlug.get("gingerbread-elf")?.name, "Gift-Box Ned");
  for (const item of trinkets) {
    assert.ok(existsSync("public" + artOf(item)), item.name);
    assert.ok(item.peek > 0 && item.peek <= 1);
  }
  for (const route of ["/forms", "/forms/example", "/careers/apply", "/board", "/lounge"]) {
    assert.ok(skippedRoutes.test(route), route);
  }
});

test("the room and its loading space skip the trailer, staff and utility routes together", () => {
  for (const path of ["/movies", "/movies/trailer", "/admin", "/lounge", "/board", "/offline", "/weather-test"]) {
    assert.equal(allowsWinterRoom(path), false, path);
  }
  for (const path of ["/", "/about", "/station", "/board-minutes"]) assert.equal(allowsWinterRoom(path), true, path);
});

test("Ladder 3919 and Dylan's landing keep the original lines", () => {
  const ladder = readFileSync("components/WinterLadderRescue.tsx", "utf8");
  for (const [person, line] of Object.entries({
    jen: "Thank you, Santa!", gabby: "My hero!", dylan: "Thanks, big guy!", braeden: "¡Gracias, Santa!",
    kalista: "Best rescue ever!", kenny: "Thanks, Santa! Want some coal?",
  })) assert.ok(ladder.includes(`${person}: "${line}"`), person);
  assert.ok(ladder.includes("Ho ho ho! Last one!"));
  const acts = readFileSync("components/winter/ambush/acts.ts", "utf8");
  assert.ok(acts.includes('bubble: "Ta-da!"'));
});
