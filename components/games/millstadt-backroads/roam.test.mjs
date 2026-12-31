import assert from 'node:assert/strict';
import test from 'node:test';
import { dt } from './ride.js';
import { height, ramps, spawn } from './range.js';
import { Roam } from './roam.js';

const flat = { height: () => 0, surface: () => 'dirt', spawn: { x: 0, y: 0 } };
const full = { gas: 1 };
function run(r, seconds, input = full) {
  for (let i = 0; i < Math.round(seconds / dt); i++) r.step(input);
}

test('world coordinates stay independent of the racing spline through full turns and reset', () => {
  const r = new Roam({ ...flat, spawn: { x: 6, y: 22, angle: Math.PI / 2 } });
  run(r, 7);
  assert(Math.abs(r.x - 6) < 1e-6 && r.y > 165);
  assert.equal(r.jumps, 0);
  run(r, 6, { gas: 1, steer: 1 });
  assert(r.angle > 2 * Math.PI + Math.PI / 2);
  assert.equal(r.laps, 0);
  assert.equal(r.s, 0);
  assert.equal(r.d, 0);
  r.reset();
  assert.deepEqual([r.x, r.y, r.angle, r.speed, r.odometer], [6, 22, Math.PI / 2, 0, 0]);
});

test('braking stops first, held brake reverses, and the throttle drives forward again', () => {
  const r = new Roam(flat);
  run(r, 3);
  while (r.speed > 0 && r.timer < 6) r.step({ brake: 1 });
  const stop = r.x;
  assert(stop > 0 && !r.reverse);
  run(r, 2, { brake: 1 });
  assert(r.reverse && r.x < stop - 5 && r.speed <= 8.5);
  run(r, 0.5, { brake: 1, steer: 1 });
  assert(r.angle < 0);
  run(r, 2);
  assert(!r.reverse && r.speed > 6);
});

test('holding the gas at spawn clears the tabletop, signature jump and kicker', () => {
  const r = new Roam();
  const jumps = [];
  assert.equal(r.x, spawn.x);
  while (r.x < 387 && r.timer < 24) {
    const air = !r.grounded;
    r.step(full);
    assert(r.z >= height(r.x, r.y) - 1e-7);
    assert(r.compression >= 0 && r.compression <= 1);
    if (air && r.grounded) {
      assert(!r.dirty && r.impact > 0);
      jumps.push(r.distance);
    }
  }
  assert.equal(jumps.length, 3);
  assert(jumps[0] > 35 && jumps[1] > 80 && jumps[2] > 50);
  assert.equal(r.jumps, 3);
});

test('every authored ramp takes off at its actual lip in its own compass direction', () => {
  for (const lip of ramps) {
    const { x, y, fx, fy, run, angle } = lip;
    const r = new Roam({ spawn: { x: x - (run + 8) * fx, y: y - (run + 8) * fy, angle } });
    r.speed = 29;
    while (r.grounded && r.timer < 3) r.step(full);
    const offset = (r.x - x) * fx + (r.y - y) * fy;
    assert(!r.grounded && r.vz > 4 && Math.abs(offset) < 0.5, lip.type);
  }
});

test('ramp geometry also launches from the sides, backwards and off axis', () => {
  const lip = ramps[1];
  for (const angle of [Math.PI / 2, -Math.PI / 2, Math.PI, 0.26, -0.26]) {
    const x = lip.x + lip.top / 2 - 45 * Math.cos(angle);
    const y = lip.y - 45 * Math.sin(angle);
    const r = new Roam({ spawn: { x, y, angle } });
    r.speed = 24;
    while (!r.flight && r.timer < 5) r.step(full);
    assert(r.flight > 0.45 && r.distance > 15);
  }
});

test('preload extends flight, clean trick combos earn usable boost, and held tricks spoil landings', () => {
  function jump(mode) {
    const r = new Roam();
    while (!r.flight && r.timer < 10) {
      const input = { gas: 1, tuck: mode === 'preload' && r.x > -52 && r.x < -32 };
      if (!r.grounded) {
        if (mode === 'held') input.move = 'can';
        if (mode === 'combo') {
          if (r.air < 0.05) input.spin = 'backflip';
          if (r.air > 0.16 && r.air < 0.6) input.move = 'heel';
        }
      }
      r.step(input);
    }
    return r;
  }
  const basic = jump('basic'),
    preload = jump('preload'),
    combo = jump('combo'),
    held = jump('held');
  assert(preload.flight > basic.flight + 0.2 && preload.distance > basic.distance + 5);
  assert(held.dirty && !held.boost && !held.score && held.speed < basic.speed * 0.7);
  assert.deepEqual(combo.combo, ['heel', 'backflip']);
  assert(combo.landed === 1 && combo.score > basic.score && combo.boost > 0);
  const earned = combo.boost;
  run(combo, 0.2, { gas: 1, boost: true });
  run(basic, 0.2);
  assert(combo.boosting && combo.boost < earned && combo.speed > basic.speed);
});

test('drift and loose surfaces affect slip and speed, with grip returning after release', () => {
  const speeds = {};
  const slips = {};
  for (const kind of ['dirt', 'gravel', 'grass', 'mud', 'creek']) {
    const r = new Roam({ ...flat, surface: () => kind });
    run(r, 8);
    speeds[kind] = r.speed;
    run(r, 1, { gas: 1, drift: true, steer: 0.9 });
    slips[kind] = Math.abs(r.travel);
    run(r, 1.5);
    assert(Math.abs(r.travel) < 0.01);
  }
  assert(speeds.gravel > speeds.dirt && speeds.dirt > speeds.grass);
  assert(speeds.grass > speeds.mud && speeds.mud > speeds.creek);
  assert(slips.mud > slips.dirt + 0.1);
  const straight = new Roam(flat);
  run(straight, 8);
  run(straight, 1, { gas: 1, steer: 0.9 });
  assert(slips.dirt > Math.abs(straight.travel) * 2);
});

test('vehicle profiles change acceleration, mass, top speed, grip and suspension response', () => {
  const bike = (profile) => new Roam({ ...flat, profile });
  const stock = bike({}),
    heavy = bike({ weight: 1.5 }),
    fast = bike({ acceleration: 1.2 });
  for (const r of [stock, heavy, fast]) run(r, 1.4);
  assert(heavy.speed < stock.speed && fast.speed > stock.speed);
  const lower = bike({ speed: 0.72 }),
    loose = bike({ grip: 0.6 });
  for (const r of [lower, loose, stock]) run(r, 8);
  assert(lower.speed <= 39 * 0.72 && lower.speed < stock.speed);
  for (const r of [loose, stock]) run(r, 0.5, { gas: 1, steer: 1 });
  assert(Math.abs(loose.travel) > Math.abs(stock.travel));
  const firm = bike({ suspension: 1.6 }),
    soft = bike({ suspension: 0.6 });
  for (const r of [firm, soft]) run(r, 0.18, { tuck: true });
  assert(firm.compression > soft.compression);
});

test('trees and thin rotated fences stop a direct hit even at speed, with reverse available', () => {
  for (const obstacle of [
    { x: 20, y: 0, r: 1.2 },
    { x: 20, y: 0, hx: 35, hy: 0.025, angle: Math.PI / 2 },
  ]) {
    const r = new Roam({ ...flat, obstacles: [obstacle] });
    r.speed = 39;
    run(r, 2);
    assert(r.x < 19.1 && r.x > 16 && r.speed === 0);
    assert.equal(r.scrapes, 1);
    const stopped = r.x;
    run(r, 2, { brake: 1 });
    assert(r.reverse && r.x < stopped - 4);
  }
});

test('a glancing impact slides along a fence and an airborne quad can clear a low fence', () => {
  const r = new Roam({ ...flat, obstacles: [{ x: 20, y: 0, hx: 10, hy: 0.08, angle: Math.PI / 3 }] });
  r.speed = 35;
  run(r, 1.5);
  assert(r.scrapes === 1 && r.speed > 7 && r.y > 5);
  const fence = { x: -7, y: 0, hx: 0.12, hy: 10, h: 1.5 };
  const jumping = new Roam({ obstacles: [fence] });
  run(jumping, 8);
  assert(jumping.x > 0 && jumping.scrapes === 0);
  const tower = new Roam({ obstacles: [{ ...fence, h: 28 }] });
  run(tower, 8);
  assert(tower.x < -7 && tower.scrapes === 1 && tower.dirty);
});

test('a ride can turn away from the edge of the farm without resetting the session', () => {
  const r = new Roam({ ...flat, bounds: { minX: -50, maxX: 50, minY: -50, maxY: 50 } });
  run(r, 6);
  assert.equal(r.x, 50);
  assert.equal(r.scrapes, 1);
  assert(Math.abs(r.odometer - 50) < 1e-5);
  run(r, 2, { brake: 1, steer: 0.6 });
  assert(r.x < 49 && r.angle < 0 && r.timer > 7.9);
});
