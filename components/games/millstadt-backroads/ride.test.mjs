import assert from 'node:assert/strict';
import test from 'node:test';
import { Ride, dt, length, at, jumps, assist } from './ride.js';
import { pilot } from './pilot.js';

test('the closed course and jump profiles are continuous', () => {
  assert(Math.abs(length - 1466.9553) < 0.001);
  for (const k of ['x', 'y', 'z', 'fx', 'fy']) assert(Math.abs(at(0)[k] - at(length)[k]) < 0.000001);
  for (const [s] of jumps) assert(Math.abs(at(s - 0.01).z - at(s + 0.01).z) < 0.01);
});
test('two timed laps, all jumps, clean landings and boost', () => {
  const r = new Ride();
  let peak = 0,
    far = 0,
    boostTime = 0;
  for (let i = 0; i < 150 / dt && r.laps < 2; i++) {
    r.step(pilot(r));
    assert(r.z >= at(r.s, r.d).z - 0.0001);
    assert(r.boost >= 0 && r.boost <= 1 && Number.isFinite(r.roll + r.rpm + r.pitch + r.speed));
    peak = Math.max(peak, r.speed);
    far = Math.max(far, r.distance);
    if (r.boosting) boostTime += dt;
  }
  assert.equal(r.laps, 2);
  assert.equal(r.jumps, 14);
  assert.equal(r.scrapes, 0);
  assert.equal(r.landed, 10);
  assert(far > 80 && far < 100);
  assert(peak > 37 && peak <= 44);
  assert(boostTime > 1);
  assert(Math.abs(r.best - 52.91667) < 0.04);
  const best = r.best;
  r.reset();
  assert.equal(r.laps, 0);
  assert.equal(r.best, best);
  assert.equal(r.boost, 0);
});
test('preload timing increases hang time, dropping a trick costs speed', () => {
  function one(preload, hold) {
    const r = new Ride();
    for (let i = 0; i < 15 / dt && r.flight === 0; i++) {
      const u = pilot(r);
      if (!preload) u.tuck = false;
      if (hold) u.trick = true;
      r.step(u);
    }
    return r;
  }
  const a = one(true, false),
    b = one(false, false),
    c = one(true, true);
  assert(a.flight > b.flight + 0.13 && a.distance > b.distance + 6);
  assert(a.boost > 0);
  assert.equal(c.boost, 0);
  assert(c.dirty && c.speed < a.speed * 0.7);
});
test('the player can coast, brake, hit the bale boundary and recover', () => {
  const a = new Ride(),
    u = { steer: 0, gas: 0, brake: 0, pitch: 0 };
  for (let i = 0; i < 100; i++) a.step(u);
  assert.equal(a.s, 0);
  u.gas = 1;
  for (let i = 0; i < 240; i++) a.step(u);
  assert(a.speed > 12);
  u.gas = 0;
  u.brake = 1;
  for (let i = 0; i < 360; i++) a.step(u);
  assert.equal(a.speed, 0);
  u.gas = 1;
  u.brake = 0;
  u.steer = 1;
  for (let i = 0; i < 1200; i++) a.step(u);
  assert(a.scrapes > 0 && Math.abs(a.d) <= 7.05);
  assert.equal(a.boost, 0);
});
test('holding throttle alone clears the first tabletop and the Silo Launch', () => {
  let r = new Ride();
  for (let i = 0; i < 15 / dt && r.s < 330; i++) {
    r.step({ gas: 1, brake: 0, pitch: 0, steer: assist(r, 0, 0.81) });
    assert(!r.dirty);
  }
  assert.equal(r.jumps, 2);
  assert.equal(r.scrapes, 0);
});

import { readPad } from './tricks.js';
test('external gamepad maps both sticks, triggers and trick buttons', () => {
  const p = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0 })) };
  p.buttons[6].value = 0.3;
  p.buttons[7].value = 0.95;
  assert.equal(readPad(p).gas, 0.95);
  assert.equal(readPad(p).brake, 0.3);
  for (const [x, y, move, spin] of [
    [0, -1, 'superman', 'frontflip'],
    [0, 1, 'heel', 'backflip'],
    [-1, 0, 'can', 'left360'],
    [1, 0, 'onehand', 'right360'],
  ]) {
    p.axes = [0, 0, x, y];
    assert.equal(readPad(p).move, move);
    p.axes = [x, y, 0, 0];
    p.buttons[2].value = 1;
    assert.equal(readPad(p).move, move);
    p.buttons[2].value = 0;
    p.buttons[4].value = 1;
    assert.equal(readPad(p).spin, spin);
    p.buttons[4].value = 0;
  }
  p.axes = [0, 0, 0, 0];
  p.buttons[2].value = 1;
  assert.equal(readPad(p).move, 'nohander');
  assert.equal(readPad(null).gas, 0);
});
function fly(choices) {
  const r = new Ride();
  for (let i = 0; i < 1300; i++) {
    const u = pilot(r);
    u.trick = false;
    if (!r.grounded) Object.assign(u, choices(r.air));
    r.step(u);
    if (r.flight > 0) return r;
  }
  throw new Error('No landing');
}
test('all five grabs and four rotations score only on a successful landing', () => {
  for (const move of ['nohander', 'superman', 'heel', 'can', 'onehand']) {
    const r = fly((t) => ({ move: t < 0.45 ? move : '' }));
    assert.deepEqual(r.combo, [move]);
    assert(r.boost > 0);
  }
  for (const spin of ['backflip', 'frontflip', 'left360', 'right360']) {
    const r = fly((t) => ({ spin: t < 0.4 ? spin : '' }));
    assert.deepEqual(r.combo, [spin]);
    assert(r.boost > 0);
    const late = fly((t) => ({ spin: t > 1.4 ? spin : '' }));
    assert.equal(late.boost, 0);
    assert(late.dirty);
  }
});
test('three distinct aerial moves combine, repeats cannot farm points', () => {
  const triple = fly((t) => ({
    spin: t < 0.4 ? 'left360' : '',
    move: t < 0.41 ? 'superman' : t > 0.65 && t < 1.17 ? 'can' : '',
  }));
  assert.equal(triple.combo.length, 3);
  assert(triple.score > 1200 && triple.boost > 0.65);
  const duplicate = fly((t) => ({ move: t < 0.41 || (t > 0.65 && t < 1.17) ? 'superman' : '' }));
  assert.equal(duplicate.combo.length, 1);
  assert(duplicate.score < triple.score);
});
