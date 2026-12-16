// Run with node --test race.test.js. No browser, gamepad or network is required.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, tick, courses, crew, points, clamp, mod, powerNames, xy } from './race.js';
import { landmarks, routes } from './routes.js';
import { screenTilt, TiltSteering } from './tilt.js';
import { Pedals, pedalAt } from './pedals.js';

const dt = 1 / 60;
const idle = { gas: false, brake: false, steer: 0, drift: false, use: false };
const gas = { ...idle, gas: true };
const held = { ...gas, drift: true, use: true };
function run(g, frames, input) {
  for (let i = 0; i < frames; i++) tick(g, input, dt);
}

// Drive via the player inputs alone. Aim into the turn, avoid cones, and
// approach nearby ramps and acceleration pads on the straights.
function racingLine(g, c) {
  const at = g.road.at;
  const k = at(c.s).k,
    next = at(c.s + 8).k,
    ahead = at(c.s + 20).k;
  let aim = clamp(ahead * 160 + next * 90 + k * 20, -4.4, 4.4);
  const drift = Math.abs(next) > 0.008 || Math.abs(k) > 0.012;
  let nearest = 30;
  for (const a of g.items) {
    const d = mod(a.s - c.s, g.road.length);
    if (d > nearest || a.cool > 0) continue;
    if (a.kind === 'box' && !c.item && Math.abs(aim - a.l) < 1.95) aim = a.l;
    if (!drift && (a.kind === 'pad' || a.kind === 'ramp')) {
      aim = a.l;
      nearest = d;
    }
    if (a.kind === 'cone' && Math.abs(aim - a.l) < 2) {
      aim = a.l > 0 ? -1 : 1;
      nearest = d;
    }
  }
  return { ...held, steer: clamp((aim - c.l) * 0.42 + next * 19 - c.side * 0.07, -1, 1), drift };
}

function checkOrder(g) {
  assert.equal(new Set(g.order).size, g.cars.length);
  for (const [i, c] of g.order.entries()) {
    assert.equal(c.place, i + 1);
    assert.ok(Number.isFinite(c.s) && Math.abs(c.l) <= 6.21 && c.v >= 0 && c.v < 60);
    if (!i) continue;
    const previous = g.order[i - 1];
    assert.ok(previous.s >= c.s);
    if (c.done) assert.ok(previous.done && previous.done <= c.done);
  }
}

function finishRace(g, pilot = racingLine) {
  const c = g.cars[0];
  const events = [];
  for (let frame = 0; !g.finish && frame < 180 * 60; frame++) {
    tick(g, pilot(g, c), dt);
    if (frame % 60 === 0) checkOrder(g);
    events.push(...g.events);
    g.events.length = 0;
  }
  checkOrder(g);
  assert.ok(g.finish, g.road.name + ' timed out');
  assert.equal(c.lap, g.laps);
  assert.equal(c.s, g.laps * g.road.length);
  assert.equal(c.laps.length, g.laps);
  assert.ok(c.laps.every((lap) => lap > 0));
  assert.ok(Math.abs(c.laps.reduce((a, b) => a + b, 0) - g.time) < 1e-7);
  assert.equal(events.filter((e) => e.id === 'lap').length, g.laps - 1);
  assert.equal(events.filter((e) => e.id === 'finish').length, 1);
  const time = g.time;
  tick(g, held, dt);
  assert.equal(g.time, time);
  assert.equal(g.events.length, 0);
  return c;
}

test('Five distinct street loops, continuous finish seams and matched road labels', () => {
  assert.equal(courses.length, 5);
  const used = new Set();
  for (const road of courses) {
    const raw = routes[road.index];
    assert.equal(raw.points.length, raw.roads.length);
    let meters = 0;
    for (const [i, p] of raw.points.entries()) {
      const q = raw.points[(i + 1) % raw.points.length];
      const segment = [p.join(','), q.join(',')].sort().join('|');
      assert.ok(!used.has(segment));
      used.add(segment);
      const a = xy(...p),
        b = xy(...q);
      meters += Math.hypot(b.x - a.x, b.z - a.z);
      assert.ok(raw.streets.includes(raw.roads[i]));
    }
    assert.equal(Math.round(meters), raw.meters);
    assert.ok(road.length > meters * 0.85 && road.length <= meters);
    const before = road.at(-0.1),
      after = road.at(0.1);
    assert.ok(Math.hypot(before.x - after.x, before.z - after.z) < 0.21);
    assert.ok(before.dx * after.dx + before.dz * after.dz > 0.999);
    assert.deepEqual(road.at(0), road.at(road.length));
    assert.ok(road.points.every((p) => Number.isFinite(p.k) && Math.abs(Math.hypot(p.dx, p.dz) - 1) < 1e-6));
  }
});

test('The Rocket Park approach passes the climbing rocket on the left along Parkview', () => {
  const road = courses.find((r) => r.name === 'Rocket Park');
  const rockets = landmarks.filter((a) => a.type === 'rocket');
  assert.equal(rockets.length, 1);
  const { x, z } = xy(rockets[0].lon, rockets[0].lat);
  const distance = (p) => Math.hypot(x - p.x, z - p.z);
  const nearest = road.points.reduce((a, b) => (distance(a) < distance(b) ? a : b));
  assert.equal(nearest.road, 'W Parkview Dr');
  const lateral = (p) => (z - p.z) * p.dx - (x - p.x) * p.dz;
  assert.ok(lateral(nearest) < -16 && lateral(nearest) > -21, 'Keep the playground just beyond the sidewalk');
  // The first bend should point even a narrow portrait view toward the rocket.
  const bend = road.at(160);
  assert.ok(distance(bend) < 110 && Math.abs(lateral(bend)) < 10);
});

test('Every playable driver starts against seven unique rivals including the three officers', () => {
  assert.deepEqual(
    crew
      .filter((c) => c.police)
      .map((c) => c.name)
      .sort(),
    ['Aspen', 'Brad', 'McGarry'],
  );
  for (const [i, driver] of crew.entries()) {
    const g = start(i % 5, i, 'race', 1);
    assert.equal(g.cars.length, 8);
    assert.equal(new Set(g.cars.map((c) => c.id)).size, 8);
    assert.equal(g.cars[0].driver, driver);
    assert.equal(g.cars.filter((c) => c.driver.police).length, 3);
    tick(g, idle, dt);
    checkOrder(g);
    assert.equal(g.cars[0].place, 8);
  }
});

for (const road of courses) {
  test(road.name + ' can be won on standard difficulty with two full laps', () => {
    const g = start(road.index, 0, 'race', 1);
    assert.equal(g.laps, 2);
    assert.equal(finishRace(g).place, 1);
  });
  test(road.name + ' resists no-steer and blind alternating drift wins on standard', () => {
    const straight = finishRace(start(road.index, 0, 'race', 1), () => held);
    const zigzag = finishRace(start(road.index, 0, 'race', 1), (g) => ({
      ...held,
      steer: Math.sin((g.time * 2 * Math.PI) / 2) >= 0 ? 1 : -1,
    }));
    assert.ok(straight.place > 1 && zigzag.place > 1);
  });
}

test('Full cup keeps the field together and awards points by finish position', () => {
  let field;
  const totals = new Map();
  for (const road of courses) {
    const g = start(road.index, 2, 'cup', 1, field);
    field ??= g.cars.map((c) => c.id);
    assert.deepEqual(
      g.cars.map((c) => c.id),
      field,
    );
    assert.equal(g.laps, 1);
    finishRace(g);
    for (const c of g.cars) totals.set(c.id, (totals.get(c.id) || 0) + points[c.place - 1]);
  }
  assert.equal(totals.size, 8);
  assert.equal(
    [...totals.values()].reduce((a, b) => a + b, 0),
    points.reduce((a, b) => a + b, 0) * 5,
  );
  assert.ok(totals.get(2) >= points[2] * 5);
});

test('Successive bends never pin a released wheel or slight tilt to a rail on lap two', () => {
  for (const road of courses) {
    for (const steer of [-0.15, 0, 0.15]) {
      const g = start(road.index, 0, 'trial', 1);
      let frames = 0, nearRail = 0, streak = 0;
      finishRace(g, (_, car) => {
        if (car.lap === 1) {
          frames++;
          if (Math.abs(car.l) > 5.7) {
            nearRail++;
            streak++;
          } else streak = 0;
          assert.ok(streak * dt < 1.5, road.name + ' stuck on rail');
        }
        return { ...gas, steer };
      });
      assert.ok(nearRail < frames * 0.1, road.name + ' riding the rail');
    }
  }
});

test('Either guardrail releases the kart and leaves countersteering responsive', () => {
  for (const sign of [-1, 1]) {
    const g = start(0, 0, 'trial', 1), c = g.cars[0];
    g.items = [];
    Object.assign(c, { s: g.road.length + 30, lap: 1, l: sign * 6.2, v: 30, side: sign * 0.5 });
    tick(g, gas, dt);
    assert.ok(c.wall > 0 && sign * c.side < 0);
    run(g, 40, gas);
    assert.ok(sign * c.l < 5);
    run(g, 42, { ...gas, steer: -sign });
    assert.ok(sign * c.l < 1);
  }
});

const button = (key) => {
  const held = new Set();
  return { dataset: { key }, classList: { add: (s) => held.add(s), remove: (s) => held.delete(s) }, held };
};

test('A thumb can slide left, off, then right without losing a second finger on drift', () => {
  const pedals = new Pedals(), left = button('left'), right = button('right'), drift = button('drift');
  pedals.press(1, left);
  pedals.press(2, drift);
  assert.equal(pedals.steering, -1);
  pedals.slide(1, null);
  assert.equal(pedals.steering, 0);
  assert.ok(!left.held.has('held'));
  pedals.slide(1, right);
  assert.equal(pedals.steering, 1);
  assert.ok(right.held.has('held'));
  pedals.release(1);
  assert.equal(pedals.steering, undefined);
  assert.ok(pedals.held('drift'));
  pedals.clear();
  assert.ok(!drift.held.has('held'));
});

test('An interrupted left press cannot return when the right thumb lifts or the phone rotates', () => {
  const pedals = new Pedals(), left = button('left'), right = button('right');
  pedals.press(5, left);
  pedals.press(6, right);
  pedals.slide(5, left);
  assert.equal(pedals.steering, 1);
  pedals.release(6);
  assert.equal(pedals.steering, undefined);
  pedals.press(5, left);
  pedals.clear();
  pedals.slide(5, left);
  pedals.release(5);
  assert.equal(pedals.steering, undefined);
  assert.ok(!left.held.size && !right.held.size);
});

test('Landscape steering covers the seam without flickering during small thumb movements', () => {
  const left = button('left'), right = button('right');
  for (const size of [59, 68, 84, 95, 104]) {
    const gap = Math.round(size * 0.15);
    const zones = [left, right].map((button, i) => {
      const x = 20 + i * (size + gap);
      return { button, rect: { left: x, right: x + size, top: 100, bottom: 100 + size } };
    });
    const y = 100 + size / 2, seam = 20 + size + gap / 2;
    for (let x = 20; x < 20 + size * 2 + gap; x++) assert.ok(pedalAt(zones, x, y));
    assert.equal(pedalAt(zones, 16, 97), left);
    assert.equal(pedalAt(zones, seam + 2, y, left), left);
    assert.equal(pedalAt(zones, seam - 2, y, right), right);
    assert.equal(pedalAt(zones, seam + 12, y, left), right);
    assert.equal(pedalAt(zones, 40, 85, left), left);
    assert.equal(pedalAt(zones, 40, 65, left), null);
  }
});

test('Quick taps count once between frames, while canceled inputs and old directions never fire', () => {
  const p = new Pedals(), left = button('left'), right = button('right'), brake = button('brake');
  const idle = { steer: undefined, brake: false, drift: false, gas: false };
  p.press(1, left);
  p.press(2, brake);
  p.release(1, true);
  p.release(2, true);
  p.release(1); // lostpointercapture after pointerup
  p.clear(true); // final touchend before the next tick
  assert.deepEqual(p.sample(), { ...idle, steer: -1, brake: true });
  assert.deepEqual(p.sample(), idle);
  p.press(1, left);
  p.release(1, true);
  p.press(2, right);
  assert.equal(p.sample().steer, 1);
  p.release(2, true);
  p.press(3, left);
  p.release(3);
  assert.deepEqual(p.sample(), idle);
  p.press(2, brake);
  p.release(2, true);
  p.clear();
  assert.deepEqual(p.sample(), idle);
});

test('Steering and pedal slides stay independent, including after crossing the screen', () => {
  const p = new Pedals(), left = button('left'), right = button('right');
  const gas = button('gas'), brake = button('brake'), drift = button('drift');
  p.press(4, left);
  p.press(9, gas);
  p.slide(9, drift);
  assert.deepEqual(p.sample(), { steer: -1, drift: true, gas: false, brake: false });
  p.slide(4, right);
  p.slide(9, brake);
  assert.deepEqual(p.sample(), { steer: 1, drift: false, gas: false, brake: true });
  p.slide(4, gas);
  p.slide(9, left);
  assert.deepEqual(p.sample(), { steer: 0, drift: false, gas: false, brake: false });
  p.slide(4, right);
  p.slide(9, gas);
  p.clear();
  assert.ok([gas, brake, drift, left, right].every((b) => !b.held.size));
});

test('No progress while parked, with increasing opponent pace at each difficulty', () => {
  const distances = [0, 1, 2].map((level) => {
    const g = start(0, 0, 'race', level);
    const startS = g.cars[0].s;
    run(g, 26 * 60, idle);
    assert.equal(g.cars[0].s, startS);
    assert.equal(g.cars[0].lap, 0);
    assert.equal(g.cars[0].place, 8);
    return g.cars.slice(1).reduce((sum, c) => sum + c.s, 0);
  });
  assert.ok(distances[0] < distances[1] && distances[1] < distances[2]);
});

test('Time trial has no AI and replaying identical inputs gives identical splits', () => {
  const a = start(1, 3, 'trial', 1),
    b = start(1, 3, 'trial', 1);
  assert.equal(a.cars.length, 1);
  assert.equal(a.laps, 2);
  assert.deepEqual(finishRace(a).laps, finishRace(b).laps);
});

function approach(kind) {
  const g = start(0, 0, 'trial', 1);
  g.items = [{ s: 30, l: 0, kind, cool: 0 }];
  Object.assign(g.cars[0], { s: 29.9, l: 0, v: 30 });
  return g;
}

test('Box contents are usable, consumed once, and cooldown is local to a race', () => {
  const g = start(0, 0, 'trial', 1),
    c = g.cars[0];
  const box = g.items.find((a) => a.kind === 'box' && a.l === 0);
  Object.assign(c, { s: box.s - 0.1, l: box.l, v: 30 });
  tick(g, gas, dt);
  assert.ok(c.item in powerNames);
  assert.ok(box.cool > 0);
  assert.ok(start(0, 0, 'trial', 1).items.every((a) => a.cool === 0));
  tick(g, held, dt);
  assert.equal(c.item, null);
  run(g, 3 * 60, idle);
  assert.ok(box.cool <= 0);
});

test('Pads boost, ramps launch, shields absorb cones and unprotected hits slow the kart', () => {
  const pad = approach('pad'),
    ramp = approach('ramp'),
    cone = approach('cone'),
    shield = approach('cone');
  shield.cars[0].item = 'shield';
  for (const g of [pad, ramp, cone, shield]) tick(g, held, dt);
  assert.ok(pad.cars[0].boost > 0);
  assert.ok(ramp.cars[0].boost > 0 && ramp.cars[0].jump > 0);
  assert.ok(cone.cars[0].stun > 0 && cone.cars[0].v < 25);
  assert.equal(shield.cars[0].stun, 0);
  assert.equal(shield.cars[0].shield, 0);
  assert.ok(shield.cars[0].v >= 30);
  run(ramp, 60, gas);
  assert.equal(ramp.cars[0].jump, 0);
});

test('Siren wave has limited range and respects shielding', () => {
  const g = start(0, 4, 'race', 1);
  const [player, near, far, protectedKart] = g.cars;
  player.item = 'pulse';
  far.s = 100;
  protectedKart.shield = 5;
  tick(g, held, dt);
  assert.ok(player.pulse > 0 && near.stun > 0);
  assert.equal(far.stun, 0);
  assert.equal(protectedKart.stun, 0);
  assert.equal(protectedKart.shield, 0);
});

test('Turbo and slipstream raise speed, brakes stop the kart', () => {
  for (const item of ['boost', 'magnet']) {
    const g = start(0, 1, 'trial', 1),
      c = g.cars[0];
    g.items = [];
    Object.assign(c, { item, v: 36, l: 0, s: 0 });
    run(g, 45, held);
    assert.ok(c.v > 40);
    run(g, 150, { ...idle, brake: true });
    assert.equal(c.v, 0);
  }
});

test('Drift rewards steering into a bend, without farming charge on straights', () => {
  const g = start(0, 0, 'trial', 1),
    c = g.cars[0];
  g.items = [];
  Object.assign(c, { v: 30, l: -3, s: 30 });
  run(g, 65, { ...held, steer: 0.42 });
  assert.equal(c.charge, 0);
  assert.equal(c.boost, 0);
  const turn = g.road.turnsList.find((t) => t.peak > 0.025);
  Object.assign(c, { s: turn.s - 12, l: 0, v: 30, steer: turn.dir, side: 0 });
  run(g, 26, { ...held, steer: turn.dir });
  assert.ok(c.charge > 0.46);
  tick(g, gas, dt);
  assert.ok(c.boost > 0);
  assert.equal(c.charge, 0);
});

test('Tilt projects the rightward axis in portrait and both landscape orientations', () => {
  for (const degrees of [-22, -8, 0, 8, 22]) {
    for (const [beta, gamma, angle] of [
      [0, degrees, 0],
      [0, -degrees, 180],
      [degrees, 0, 90],
      [-degrees, 0, -90],
      [-degrees, 0, 270],
    ]) {
      assert.ok(Math.abs(screenTilt(beta, gamma, angle) - degrees) < 0.01);
    }
  }
  for (const invalid of [null, undefined, NaN, Infinity, -Infinity]) {
    assert.equal(screenTilt(invalid, 4, 90), null);
    assert.equal(screenTilt(4, invalid, 0), null);
    assert.equal(screenTilt(4, 0, invalid), null);
  }
});

// Feed a sustained 50 Hz reading so these tests allow temporal smoothing.
function holdTilt(sensor, beta, gamma, angle, startMs) {
  for (let t = startMs; t <= startMs + 600; t += 20) sensor.sample(beta, gamma, angle, t);
  return sensor.value(startMs + 600);
}

test('Tilt auto-centers on a nonlevel grip, ignores tremor, and saturates in both directions', () => {
  const sensor = new TiltSteering();
  assert.equal(sensor.value(0), 0);
  sensor.sample(null, null, 0, 20);
  sensor.sample(0, 9, 0, 40);
  assert.equal(sensor.value(40), 0);
  for (let i = 1; i <= 30; i++) {
    const now = 40 + i * 20;
    sensor.sample(0, 9 + (i % 2 ? 1.9 : -1.9), 0, now);
    assert.equal(sensor.value(now), 0);
  }
  const partial = holdTilt(sensor, 0, 20, 0, 660);
  assert.ok(partial > 0 && partial < 0.9);
  const right = holdTilt(sensor, 0, 31, 0, 1280);
  assert.ok(right > 0.85 && right <= 1);
  const left = holdTilt(sensor, 0, -40, 0, 1900);
  assert.ok(left < -0.9 && left >= -1);
});

test('Manual centering and rotation reset steering, and missing samples never hold a turn', () => {
  const sensor = new TiltSteering();
  sensor.sample(0, 0, 0, 20);
  assert.ok(holdTilt(sensor, 0, 17, 0, 40) > 0.4);
  sensor.recenter();
  assert.equal(sensor.value(640), 0);
  assert.ok(Math.abs(holdTilt(sensor, 0, 17, 0, 660)) < 0.01);
  assert.ok(holdTilt(sensor, 0, 0, 0, 1280) < -0.4);
  sensor.sample(13, 0, 90, 1900);
  assert.equal(sensor.value(1900), 0);
  assert.ok(holdTilt(sensor, 29, 0, 90, 1920) > 0.4);
  sensor.sample(null, 0, 90, 3400);
  assert.equal(sensor.value(3521), 0);
});

test('Synthetic 30 Hz device readings steer the kart to both sides of a straight', () => {
  for (const angle of [0, 90, -90, 270]) {
    for (const direction of [-1, 1]) {
      const g = start(0, 0, 'trial', 1),
        c = g.cars[0],
        sensor = new TiltSteering();
      g.items = [];
      Object.assign(c, { s: 30, l: 0, v: 30 });
      sensor.sample(0, 0, angle, 0);
      for (let frame = 1; frame <= 35; frame++) {
        const now = frame * dt * 1000,
          tilt = direction * 17;
        if (frame % 2 === 0)
          sensor.sample(angle === 0 ? 0 : angle === 90 ? tilt : -tilt, angle === 0 ? tilt : 0, angle, now);
        tick(g, { ...gas, steer: sensor.value(now) }, dt);
      }
      assert.ok(c.s > 40 && c.l * direction > 0.5 && c.wall === 0);
    }
  }
});

test('Tilt steering at 30 Hz remains competitive over two laps on every course', () => {
  for (const road of courses) {
    const g = start(road.index, 0, 'race', 1),
      sensor = new TiltSteering();
    const angle = [0, 90, 270, -90, 0][road.index];
    sensor.sample(0, 0, angle, 0);
    let frame = 0;
    const kart = finishRace(g, (game, c) => {
      const controls = racingLine(game, c),
        now = game.time * 1000;
      const tilt = controls.steer * 22;
      if (frame++ % 2 === 0) {
        if (angle === 0) sensor.sample(0, tilt, angle, now);
        else sensor.sample(angle === 90 ? tilt : -tilt, 0, angle, now);
      }
      return { ...controls, steer: sensor.value(now) };
    });
    assert.ok(kart.place <= 3, road.name);
  }
});
