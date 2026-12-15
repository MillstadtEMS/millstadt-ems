import assert from "node:assert/strict";
import test from "node:test";
import { fallDuration, fallPose, releaseTime } from "../lib/seasonal/crewFall";

const crew = ["kenny", "kalista", "braeden", "dylan", "gabby", "jen"] as const;
const release = releaseTime(false, false);
test("all six stay attached through snowball flight, react differently, and let go cleanly", () => {
  const poses = new Set();
  for (const member of crew) {
    const ready = fallPose(member, .41);
    assert.equal(ready.left.hold + ready.right.hold, 2);
    const slipping = fallPose(member, release - .025);
    assert.equal(slipping.left.hold + slipping.right.hold, member === "kenny" ? 2 : 1);
    const p = fallPose(member, release + .39);
    assert.equal(p.left.hold + p.right.hold, 0);
    assert.ok(p.sway !== 0 && Math.abs(p.left.bend) > 10);
    poses.add([p.left.angle, p.right.angle, p.sway].join());
    const t = releaseTime(true, member === "kenny");
    const shaken = fallPose(member, t - .03, true, 1);
    if (member !== "kenny") assert.equal(shaken.right.hold, 0);
    assert.equal(shaken.left.hold, 1);
    assert.equal(fallPose(member, t + .05, true, 1).left.hold, 0);
  }
  assert.equal(poses.size, crew.length);
});
test("only Gabby folds both arms, Kenny tugs the cord and stops kicking under canopy", () => {
  const folded = crew.filter(member => {
    const p = fallPose(member, release + .51);
    return p.left.angle < -180 && p.right.angle > 180;
  });
  assert.deepEqual(folded, ["gabby"]);
  const grab = fallPose("kenny", release + .35);
  const tug = fallPose("kenny", release + .56);
  assert.ok(grab.left.angle < -180 && tug.left.angle > -110);
  assert.equal(fallPose("kenny", release + 1).kicks, 0);
  assert.ok(fallDuration(true, false) > 1000 * (release + 3.96));
  assert.equal(fallDuration(false, false), 1460);
  assert.equal(fallDuration(true, true), 750);
});
test("elapsed-time poses are continuous at 60 and 120 Hz, including the loose hand on a phone", () => {
  for (const member of crew) for (const slip of [false, true]) for (const fps of [60, 120]) {
    let prev = fallPose(member, 0, slip, 0);
    for (let i = 1; i < fps * 1.44; i++) {
      const p = fallPose(member, i / fps, slip, 0);
      for (const side of ["left", "right"] as const) {
        assert.ok(Math.abs(p[side].angle - prev[side].angle) <= 1200 / fps, member);
        assert.ok(Math.abs(p[side].bend - prev[side].bend) <= 1400 / fps, member);
      }
      prev = p;
    }
  }
});
