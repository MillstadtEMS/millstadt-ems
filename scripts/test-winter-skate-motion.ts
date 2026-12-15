import assert from "node:assert/strict";
import test from "node:test";
import {
  FALL, GETUP, HOP, IMPACT, SHOW, dylanShow, figurePose, inJump, lyingPose, newSim, predict, restFacing,
  skaterArt, spinPhase, step, type Sim, type SkaterId,
} from "../components/winter/rink/simulation";
import { bladePoint, rigs } from "../components/winter/rink/skateRig";

const skater = (id: SkaterId) => newSim(skaterArt.find(art => art.id === id)!);
const near = (a: number, b: number, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`);
const [enter, launch, land, exit] = SHOW;

function contact(s: Sim, t: number) {
  const pose = figurePose(s, t);
  const [x, y] = bladePoint(rigs[s.id]!, pose.joints);
  const a = pose.rot * Math.PI / 180;
  return pose.ty + (x - s.art.width / 2) * pose.sx * Math.sin(a) + (y - s.art.height) * pose.sy * Math.cos(a);
}

test("Dylan bends on the entry, completes exactly 3½ turns, checks backward and recovers on his blade", () => {
  const s = skater("dylan");
  s.mode = "show";
  const at = (t: number) => dylanShow(t, s.art.height);
  const dip = enter + (launch - enter) * .56, catchTime = land + (exit - land) * .31;
  assert.ok(at(dip).bend.knee > 25);
  assert.ok(at((launch + land) / 2).bend.knee < -10);
  assert.ok(at(catchTime).bend.knee > 25);
  near(at(exit).bend.knee, 0);
  for (const t of [0, enter, dip, launch, land, catchTime, exit, exit + 1]) near(contact(s, t), 0);
  for (const t of [enter, launch, land, exit]) {
    const a = at(t - .00001), b = at(t + .00001);
    near(a.x, b.x, .00001);
    near(a.rot, b.rot, .001);
    near(a.sx, b.sx, .001);
  }
  for (const fps of [20, 30, 60, 120]) {
    let sign = 1, reversals = 0;
    const count = Math.round((land - launch) * fps);
    for (let i = 0; i <= count; i++) {
      const p = i / count, t = launch + (land - launch) * p, pose = at(t);
      near(pose.lift, .34 * s.art.height * 4 * p * (1 - p));
      assert.ok(Math.abs(pose.sx) > .57);
      if (Math.sign(pose.sx) !== sign) { sign *= -1; reversals++; }
      if (i && i < count) assert.ok(contact(s, t) < 0);
    }
    assert.equal(reversals, 7);
  }
  assert.equal(at(land).facing, -1);
  assert.ok(at(land + .05).x > at(land).x);
});

test("the red coat stays on one edge through whole and half-turn spins", () => {
  const s = skater("girl");
  s.mode = "spin"; s.until = 1.3;
  const rate = (p: number) => spinPhase(p + .01, .24, .27) - spinPhase(p, .24, .27);
  assert.ok(rate(.02) < rate(.5) && rate(.98) < rate(.5));
  near(rate(.3), rate(.6));
  for (const turns of [2, 2.5, 3]) {
    s.spinTurns = turns;
    let sign = 1, reversals = 0;
    for (let i = 0; i <= 130; i++) {
      const pose = figurePose(s, i / 100);
      near(pose.lift, 0);
      if (i >= 33 && i <= 94) near(pose.bladeX, 0);
      assert.ok(Math.abs(pose.sx) >= .39);
      if (Math.sign(pose.sx) !== sign) { sign *= -1; reversals++; }
    }
    assert.equal(reversals, turns * 2);
    near(figurePose(s, s.until).sx, sign);
  }
});

test("the speed skater loads, clears the ice and lands, with the same height in throw prediction", () => {
  const s = skater("speed");
  const world = { aspect: 4.9, sims: new Map([[s.id, s]]) };
  s.hop = 2; s.stride = 0;
  const peak = (HOP.launch + HOP.land) / 2;
  for (const dir of [1, -1] as const) {
    s.facing = dir; s.lean = -7;
    for (const t of [0, .06, HOP.launch, HOP.land, .65, HOP.end]) near(contact(s, s.hop + t), 0);
    assert.ok(contact(s, s.hop + peak) < -.09 * s.art.height);
    assert.ok(figurePose(s, s.hop + .65).joints.knee > 18);
    near(predict(s, peak, s.hop, world).lift, .12 * s.art.height);
    assert.ok(inJump(s, s.hop + peak));
    assert.ok(!inJump(s, s.hop + HOP.land));
  }
  s.stride = 0;
  step(s, 0, 0, world);
  assert.equal(s.stride, 0);
});

test("an airborne axel defers a fall to touchdown, with both directions lining up for pickup and getup", () => {
  const dylan = skater("dylan");
  dylan.mode = "show";
  assert.ok(inJump(dylan, (launch + land) / 2));
  assert.ok(!inJump(dylan, land));
  for (const art of skaterArt) for (const forward of [true, false]) for (const dir of [1, -1] as const) {
    const s = newSim(art);
    s.facing = dir; s.forward = forward; s.mode = "fall";
    const end = lyingPose(art, forward);
    const impact = figurePose(s, FALL * IMPACT);
    assert.equal(Math.sign(impact.rot), forward ? dir : -dir);
    assert.equal(Math.sign(end.centre * dir), -restFacing(s));
    const atRest = figurePose(s, FALL);
    near(atRest.rot, end.angle * dir);
    near(atRest.tx, dir * end.tx);
    near(atRest.ty, end.ty);
    s.mode = "down";
    near(figurePose(s, 2).ty, atRest.ty);
    s.mode = "getup";
    near(figurePose(s, 0).tx, atRest.tx);
    near(figurePose(s, GETUP).rot, 0);
    near(figurePose(s, GETUP).lift, 0);
  }
});

test("reduced motion holds the original painting when selected mid-routine", () => {
  for (const id of ["speed", "dylan", "girl"] as const) {
    const s = skater(id);
    if (id === "dylan") s.mode = "show";
    if (id === "girl") { s.mode = "spin"; s.until = 1.3; }
    if (id === "speed") s.hop = 0;
    const still = figurePose(s, 0, true);
    assert.deepEqual(figurePose(s, id === "dylan" ? (launch + land) / 2 : .3, true), still);
    assert.equal(still.lift, 0);
    assert.equal(still.joints.knee, 0);
    assert.equal(still.blur, false);
  }
});
