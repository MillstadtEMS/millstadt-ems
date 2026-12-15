import { strict as assert } from "node:assert";
import test from "node:test";
import { carryPose, groundPose, lowerPose } from "../lib/seasonal/crewRescue";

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
