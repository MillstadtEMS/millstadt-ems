import { strict as assert } from "node:assert";
import test from "node:test";
import { carryPose, groundPose, lowerPose } from "../lib/seasonal/crewRescue";
import { climbStep, climberLean, deckPose, rungSpacing, santaArt, stepCount, type SantaPose } from "../lib/seasonal/ladderSanta";

const crew = ["jen", "gabby", "dylan", "braeden", "kalista", "kenny"] as const;

test("one hand retains the rope until landing, then the arms settle at the sides", () => {
  for (const member of crew) {
    const riding = lowerPose(member, .5);
    assert.equal(riding.left.hold + riding.right.hold, 1);
    assert.equal(riding.left.center + riding.right.center, 1);
    const landed = lowerPose(member, 1);
    const resting = groundPose(member, 0, 0, 0, 0);
    for (const side of ["left", "right"] as const) {
      assert.equal(landed[side].hold, 0);
      assert.ok(Math.abs(landed[side].angle) > 140);
      assert.ok(Math.abs(landed[side].angle - resting[side].angle) < .001);
      assert.ok(Math.abs(landed[side].bend - resting[side].bend) < .001);
    }
    const wave = groundPose(member, 0, 1, 1, 0);
    assert.equal([wave.left.angle, wave.right.angle].filter(v => Math.abs(v) < 135).length, 1);
    if (member === "kenny") assert.equal(wave.left.angle, -100);
  }
});

test("Jen drapes both forearms and knees, then comes off Santa's shoulder into a neutral stance", () => {
  for (const sway of [-1, 0, 1]) {
    const pose = carryPose("jen", 1, sway);
    assert.deepEqual(pose, carryPose("jen", 1, sway, true));
    assert.ok(Math.min(pose.kneeL, pose.kneeR) >= 12);
    for (const hand of [pose.left, pose.right]) {
      assert.ok(Math.sin((hand.angle + hand.bend) * Math.PI / 180) < -.8);
    }
  }
  assert.deepEqual(carryPose("jen", 0, 0, true), groundPose("jen", 0, 0, 0, 0));
});

test("Santa waves without moving either boot or his grip on the turntable", () => {
  const poses = new Set<SantaPose>();
  for (let i = 0; i <= 100; i++) {
    const pose = deckPose(i / 100);
    poses.add(pose);
    assert.deepEqual(santaArt[pose].foot, santaArt.ride.foot);
    assert.deepEqual(santaArt[pose].hand, santaArt.ride.hand);
  }
  assert.deepEqual([...poses], ["ride", "lift", "greet", "wave"]);
  assert.equal(deckPose(-.1), "ride");
  assert.equal(deckPose(1.1), "ride");
});

test("Santa climbs and descends on the same rungs, including a short last step", () => {
  for (const dir of [-1, 1]) {
    const from = 925, to = from + dir * 9 * rungSpacing;
    const steps = stepCount(to - from);
    assert.equal(steps, 5);
    for (let i = 0; i < steps; i++) {
      const planted = from + dir * 2 * i * rungSpacing;
      assert.equal(climbStep(from, to, i / steps).at, planted);
      assert.equal(climbStep(from, to, (i + .08) / steps).at, planted);
    }
    assert.equal(climbStep(from, to, 1).at, to);
  }
  assert.equal(climbStep(460, 460, .5).at, 460);
});

test("climbing hand and supporting boot follow the same rail as the ladder rises", () => {
  for (const pitch of [55, 70, 85, 90]) {
    const angle = pitch * Math.PI / 180;
    for (const pose of ["reach", "push", "pull", "pass", "hold", "look", "brace"] as const) {
      // He braces at shallow pitches. During the scoop his arms reach out for Jen.
      if (pose === "brace" && pitch >= 65) continue;
      const { hand, foot } = santaArt[pose];
      const a = angle - climberLean(angle, pose);
      const offset = (hand[1] - foot[1]) * Math.cos(a) - (hand[0] - foot[0]) * Math.sin(a);
      assert.ok(Math.abs(offset) < .01, pose);
    }
  }
});
