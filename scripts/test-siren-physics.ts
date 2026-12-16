import assert from "node:assert/strict";
import { test } from "node:test";
import { spawn, step } from "../lib/games/siren-run/physics";

const flat = () => 0;

test("a parked truck rests on both tires without drift", () => {
  const r = spawn(flat);
  for (let i = 0; i < 1_200; i++) step(r, flat, 0, 0, 0, 0, 0);
  assert.equal(r.x, 0);
  assert.equal(r.angle, 0);
  assert.ok(Math.abs(r.y - 1.29) < 1e-6);
  assert.ok(Math.abs(r.rear - 0.68) < 1e-6);
  assert.equal(r.front, r.rear);
  assert.ok(r.grounded);
  assert.equal(r.spin, 0);
});

test("pedals transfer weight, brake to a stop, then reverse to the starting boundary", () => {
  const r = spawn(flat);
  for (let i = 0; i < 240; i++) step(r, flat, 1, 0, 0, 0, 0);
  assert.ok(r.vx > 10 && r.vx < 12);
  assert.ok(r.front > r.rear && r.spin > 0);
  for (let i = 0; i < 720; i++) step(r, flat, 1, 0, 0, 0, 0);
  assert.ok(r.vx > 14 && r.vx < 18);
  for (let i = 0; i < 360; i++) {
    const spin = r.spin;
    step(r, flat, 0, 1, 0, 0, 0);
    if (i === 60) assert.ok(r.front < r.rear && r.vx > 0);
    if (r.vx > 0) assert.ok(r.spin >= spin);
  }
  assert.ok(r.vx < 0);
  const spin = r.spin;
  for (let i = 0; i < 3_600; i++) step(r, flat, 0, 1, 0, 0, 0);
  assert.ok(r.spin < spin);
  assert.equal(r.x, -4);
  assert.equal(r.vx, 0);
});

test("a steep standing start needs both torque and traction", () => {
  const hill = (x: number) => 0.75 * x;
  function climb(motor: number, grip: number) {
    const r = spawn(hill);
    assert.ok(Math.abs(r.angle - Math.atan(0.75)) < 1e-6);
    for (let i = 0; i < 600; i++) step(r, hill, 1, 0, motor, grip, 0);
    assert.ok(!r.crashed);
    return r.x;
  }
  assert.ok(climb(4, 0) <= 0);
  assert.ok(climb(0, 4) <= 0);
  assert.ok(climb(4, 4) > 15);
});

test("air pedals oppose one another and cannot create forward thrust", () => {
  const up = { ...spawn(flat), y: 7, vx: 10 };
  const down = { ...up };
  for (let i = 0; i < 48; i++) {
    step(up, flat, 1, 0, 0, 0, 0);
    step(down, flat, 0, 1, 0, 0, 0);
  }
  assert.ok(!up.grounded && !down.grounded);
  assert.ok(up.angle > 0 && up.angle === -down.angle);
  assert.ok(up.vx < 10 && up.vx === down.vx);
  const released = { ...up };
  for (let i = 0; i < 24; i++) {
    step(up, flat, 0, 1, 0, 0, 0);
    step(released, flat, 0, 0, 0, 0, 0);
  }
  assert.ok(up.omega < released.omega);
});

test("an upgraded suspension reduces rebound on a hard landing", () => {
  function drop(level: number) {
    const r = { ...spawn(flat), y: 7 };
    let bounce = 0;
    let compressed = false;
    for (let i = 0; i < 480; i++) {
      step(r, flat, 0, 0, 0, 0, level);
      if (r.rear === 0.39) compressed = true;
      bounce = Math.max(bounce, r.vy);
      assert.ok(r.y > 0.85);
      assert.ok(r.rear >= 0.39 && r.rear <= 0.91 && r.front >= 0.39 && r.front <= 0.91);
    }
    assert.ok(compressed && r.grounded && Math.abs(r.vy) < 0.01 && !r.crashed);
    return bounce;
  }
  assert.ok(drop(4) < drop(0));
});

test("a full airborne rotation can land, while an inverted roof strike ends the run", () => {
  const jump = { ...spawn(flat), vx: 15, vy: 13.2 };
  for (let i = 0; i < 480; i++) {
    step(jump, flat, jump.angle < 5.8 ? 1 : 0, 0, 0, 0, 0);
  }
  assert.ok(!jump.crashed && jump.grounded);
  assert.ok(Math.abs(jump.angle - 2 * Math.PI) < 0.05);

  const inverted = { ...spawn(flat), y: 5, angle: Math.PI };
  step(inverted, flat, 0, 0, 0, 0, 0);
  assert.ok(!inverted.crashed);
  for (let i = 0; i < 120; i++) step(inverted, flat, 0, 0, 0, 0, 0);
  assert.ok(inverted.crashed && inverted.y > 1.3);
  const stopped = { ...inverted };
  step(inverted, flat, 1, 0, 4, 4, 4);
  assert.deepEqual(inverted, stopped);
});

test("a nose or tail landing rebounds and settles without snapping the chassis upright", () => {
  for (const grade of [-0.45, 0, 0.45]) {
    const slope = Math.atan(grade);
    const ground = (x: number) => (x - 100) * grade;
    for (const degrees of [-140, -100, -90, -75, 75, 90, 100, 140]) {
      const r = { ...spawn(flat), x: 100, y: 4, angle: slope + (degrees * Math.PI) / 180, vy: -8 };
      let bounced = false;
      for (let i = 0; i < 360; i++) {
        const angle = r.angle;
        step(r, ground, 0, 0, 0, 0, 0);
        assert.ok(!r.crashed && Math.abs(r.angle - angle) < 0.08);
        if (r.recovering && r.vy - grade * r.vx > 0.5) bounced = true;
      }
      assert.ok(bounced && r.grounded && !r.recovering);
      assert.ok(Math.abs(r.angle - slope) < 0.15);
    }
  }
});

test("a roof landing is measured against the hillside after multiple turns", () => {
  for (const grade of [-0.7, 0, 0.7]) {
    const hill = (x: number) => x * grade;
    for (const turns of [-3, 2]) {
      const angle = Math.atan(grade) + (2 * turns + 1) * Math.PI;
      const r = { ...spawn(flat), angle, y: 4, vy: -4 };
      step(r, hill, 0, 0, 0, 0, 0);
      assert.ok(!r.crashed);
      for (let i = 0; i < 120; i++) step(r, hill, 0, 0, 0, 0, 0);
      assert.ok(r.crashed);
    }
  }
});

test("taps trim pitch, a held pedal spins up, and letting go slows the rotation", () => {
  const r = { ...spawn(flat), y: 10 };
  for (let i = 0; i < 24; i++) step(r, flat, 1, 0, 0, 0, 0);
  assert.ok(r.angle < 0.1);
  for (let i = 0; i < 48; i++) step(r, flat, 1, 0, 0, 0, 0);
  assert.ok(r.omega > 8);
  for (let i = 0; i < 24; i++) step(r, flat, 0, 0, 0, 0, 0);
  assert.ok(r.omega < 3 && !r.grounded);
});
