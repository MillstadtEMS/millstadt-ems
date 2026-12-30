import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LANE,
  LENGTH,
  STEP,
  compare,
  course,
  horn,
  rigs,
  run,
  snapshot,
  specs,
  steer,
  streets,
  tick,
  validState,
} from './sim.js';

const ids = ['ems', 'fire', 'police'];
function row(type, d, lane = 0) {
  return { type, start: d, d, lane, x: lane * LANE, origin: lane * LANE, dir: 1 };
}
function setup(items = [], id = 'ems') {
  return { ...run(id, 3935), items };
}
function advance(s, seconds, controls = {}, notify) {
  for (let i = 0; i < Math.round(seconds / STEP); ++i) tick(s, controls, notify);
}

test('identical seeds and input streams reproduce an independent course and race', () => {
  const a = run('fire', 12345),
    b = run('fire', 12345);
  assert.deepEqual(a, b);
  assert.notEqual(a.items[0], b.items[0]);
  assert.notDeepEqual(a.items, course(12346));
  assert.deepEqual(a.items, run('police', 12345).items);
  for (const s of [a, b]) {
    advance(s, 4);
    steer(s, -1);
    advance(s, 5, { gas: true });
    horn(s);
    steer(s, 1);
    advance(s, 4, { brake: true });
  }
  assert.deepEqual(a, b);
  assert.ok(a.d > 100);
});

test('lane changes use steering dynamics and clamp to the left and right shoulders', () => {
  for (const id of ids) {
    const s = setup([], id);
    steer(s, -1);
    steer(s, -1);
    assert.equal(s.lane, -1);
    assert.equal(s.x, 0);
    tick(s, {});
    assert.ok(s.x < 0 && s.x > -LANE);
    advance(s, 2);
    assert.ok(Math.abs(s.x + LANE) < 0.01);
    steer(s, 1);
    steer(s, 1);
    steer(s, 1);
    assert.equal(s.lane, 1);
    advance(s, 2);
    assert.ok(Math.abs(s.x - LANE) < 0.01);
  }
});

test('automatic cruise, full throttle and braking have distinct speeds for every rig', () => {
  for (const id of ids) {
    const s = setup([], id);
    const rig = rigs[id];
    tick(s, {});
    assert.equal(s.speed, rig.accel * STEP);
    advance(s, 10);
    assert.equal(s.speed, rig.speed * 0.78);
    advance(s, 4, { gas: true });
    assert.equal(s.speed, rig.speed);
    tick(s, { gas: true, brake: true });
    assert.equal(s.speed, rig.speed - 10 * STEP);
    advance(s, 4, { gas: true, brake: true });
    assert.equal(s.speed, rig.speed * 0.36);
    advance(s, 6);
    assert.equal(s.speed, rig.speed * 0.78);
  }
});

test('hits break the streak, reduce speed and health, and cannot be counted twice', () => {
  const losses = {};
  for (const id of ids) {
    const s = setup([row('barrier', 1)], id);
    const events = [];
    s.speed = rigs[id].speed;
    s.combo = 5;
    advance(s, STEP, { gas: true }, (name) => events.push(name));
    losses[id] = 100 - s.health;
    assert.equal(losses[id], Math.ceil(specs.barrier[2] * rigs[id].armor));
    assert.equal(s.speed, rigs[id].speed * 0.48);
    assert.equal(s.combo, 0);
    assert.deepEqual(events, ['hit']);
    assert.ok(s.items[0].hidden && s.items[0].done);
    advance(s, 1.2);
    assert.equal(s.hits, 1);
    assert.equal(s.passes, 0);
  }
  assert.ok(losses.fire < losses.ems && losses.ems < losses.police);
  const slow = setup([row('barrier', 1)]);
  tick(slow, {});
  assert.ok(100 - slow.health < losses.ems);
});

test('kits repair once up to full health and clean passes earn increasing, capped points', () => {
  for (const health of [59, 95, 100]) {
    const s = setup([row('kit', 1)]);
    const events = [];
    s.health = health;
    advance(s, 2, {}, (name) => events.push(name));
    assert.equal(s.health, Math.min(100, health + 20));
    assert.equal(s.score, 175);
    assert.equal(s.kits, 1);
    assert.deepEqual(events, ['kit']);
  }
  const s = setup(Array.from({ length: 11 }, (_, i) => row('drums', 10 + i * 9, 1)));
  const events = [];
  advance(s, 8, {}, (name) => events.push(name));
  assert.equal(s.combo, 11);
  assert.equal(s.passes, 11);
  assert.equal(s.score, 1050 + 150);
  assert.deepEqual(events, ['streak', 'streak']);
});

test('air horn moves nearby traffic aside, rewards clearing it and enforces cooldown', () => {
  const s = setup([row('car', 52), row('truck', 108), row('drums', 73, -1), row('car', -12)]);
  const events = [];
  const notify = (name) => events.push(name);
  s.speed = rigs.ems.speed;
  horn(s, notify);
  assert.deepEqual(
    s.items.map((o) => !!o.cleared),
    [true, false, false, false],
  );
  assert.equal(s.pulse, 0.95);
  advance(s, 2.5, { gas: true }, notify);
  assert.ok(s.items[0].x > LANE);
  // The first car stops updating once passed. The truck ahead rolls
  // farther before it reaches the twelve-metre cap.
  assert.ok(s.items[0].d > 52 && s.items[0].d <= 64);
  assert.ok(s.items[0].done);
  assert.equal(s.hits, 0);
  assert.equal(s.score, 60 + 170 + 80);
  assert.equal(s.pulse, 0);
  horn(s, notify);
  assert.deepEqual(events, ['siren', 'clear']);
  assert.ok(!s.items[1].cleared);
  advance(s, 1.6, { brake: true }, notify);
  assert.equal(s.items[1].d, 120);
  assert.equal(s.cool, 0);
  horn(s, notify);
  assert.equal(events.at(-1), 'siren');
  const direct = setup([row('car', 52)]);
  direct.speed = rigs.ems.speed;
  advance(direct, 2.5, { gas: true });
  assert.equal(direct.hits, 1);
});

test('finishing awards health and time bonuses once, while a totaled rig stops short', () => {
  const win = setup(),
    wreck = setup([row('drums', 1)]);
  win.d = LENGTH - 0.1;
  win.speed = 20;
  win.elapsed = 99;
  win.health = 80;
  tick(win, {});
  assert.ok(win.done && win.finished);
  assert.equal(win.d, LENGTH);
  assert.equal(win.score, 1000 + 800 + 41 * 30);
  wreck.health = 1;
  tick(wreck, {});
  assert.ok(wreck.done && !wreck.finished && wreck.d < LENGTH);
  assert.equal(wreck.health, 0);
  assert.equal(wreck.score, 0);
  for (const s of [win, wreck]) {
    const final = structuredClone(s);
    steer(s, 1);
    horn(s);
    advance(s, 4, { gas: true });
    assert.deepEqual(s, final);
    assert.ok(validState(snapshot(s)));
  }
  assert.ok(compare(win, wreck) < 0);
  assert.ok(compare(wreck, { ...wreck, d: wreck.d + 1 }) > 0);
  assert.ok(compare(win, { ...win, score: win.score - 1, elapsed: 10 }) < 0);
  assert.ok(compare(win, { ...win, elapsed: win.elapsed - 1 }) > 0);
  assert.equal(compare(win, win), 0);
});

test('multiplayer snapshots exclude course data and reject malformed or out-of-bounds packets', () => {
  const valid = snapshot(run('police', 0));
  assert.ok(validState(valid));
  assert.ok(!('items' in valid));
  for (const key of Object.keys(valid)) {
    const packet = { ...valid };
    delete packet[key];
    assert.equal(validState(packet), false, 'Missing ' + key);
  }
  for (const bad of [null, undefined, 1, 'ems', [], {}]) assert.equal(validState(bad), false);
  for (const fields of [
    { id: '__proto__' },
    { id: ['ems'] },
    { health: 0 },
    { done: true },
    { d: LENGTH },
    { id: 'tow' },
    { x: 6 },
    { x: -7 },
    { speed: Infinity },
    { speed: 37 },
    { speed: -1 },
    { d: NaN },
    { d: -1 },
    { d: LENGTH + 0.1 },
    { elapsed: '0' },
    { elapsed: -1 },
    { elapsed: 301 },
    { score: -1 },
    { score: 50001 },
    { health: -1 },
    { health: 101 },
    { finished: 1 },
    { done: 'yes' },
    { finished: true, done: false, d: LENGTH },
    { finished: true, done: true, d: 50 },
  ])
    assert.equal(validState({ ...valid, ...fields }), false, JSON.stringify(fields));
});

// The bot sees a single row 28 metres ahead, predicts where rolling tires
// will cross and taps ordinary lane controls. It never teleports, brakes,
// uses the horn, reads the generator's seed or changes any obstacle.
function driveCourse(id, seed, gas) {
  const s = run(id, seed);
  const rows = [];
  for (const o of s.items) {
    if (rows.at(-1)?.[0].start !== o.start) rows.push([]);
    rows.at(-1).push(o);
  }
  const zones = [],
    controls = { gas };
  const notify = (name, label) => {
    if (name === 'zone') zones.push(label);
  };
  let next = 0;
  for (let frame = 0; !s.done && frame < 120 / STEP; ++frame) {
    const wave = rows[next];
    if (wave && wave[0].start - s.d <= 28) {
      const kit = wave.find((o) => o.type === 'kit');
      const blocked = wave.filter((o) => o !== kit).map((o) => (o.type === 'tire' ? o.lane + o.dir : o.lane));
      const target = [kit?.lane, s.lane, 0, -1, 1].find(
        (lane) => lane !== undefined && !blocked.includes(lane),
      );
      assert.notEqual(target, undefined, 'Blocked row at ' + wave[0].start);
      const dir = target - s.lane;
      for (let i = 0; i < Math.abs(dir); ++i) steer(s, dir);
      next++;
    }
    tick(s, controls, notify);
    if (frame % 90 === 0) assert.ok(validState(snapshot(s)), 'Invalid race update at ' + s.d);
  }
  assert.deepEqual(zones, streets.slice(1));
  assert.ok(validState(snapshot(s)) && s.done && s.finished, 'Did not finish');
  assert.equal(s.hits, 0, 'Unavoidable impact on bot path');
  assert.equal(s.health, 100);
  assert.equal(s.kits, s.items.filter((o) => o.type === 'kit').length);
  assert.equal(s.passes + s.kits, s.items.length);
}

for (const id of ids)
  for (const gas of [false, true]) {
    test(id + ' completes 72 seeded courses without damage on ' + (gas ? 'full throttle' : 'cruise'), () => {
      for (let i = 0; i < 72; ++i) {
        const seed = Math.imul(i, 0x9e3779b1) >>> 0;
        try {
          driveCourse(id, seed, gas);
        } catch (error) {
          error.message = 'Seed ' + seed + ': ' + error.message;
          throw error;
        }
      }
    });
  }
