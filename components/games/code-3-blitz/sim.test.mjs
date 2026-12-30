import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, snap, step, advance, OFF, DEF } from './sim.js';
import { teams } from './teams.js';
import { Match } from './match.js';

function until(s, condition, inputs = [{}]) {
  for (let n = 0; n < 1200; n++) {
    if (condition(s)) return;
    step(s, inputs);
  }
  assert.fail('play did not finish: ' + JSON.stringify(s));
}

function dead(s, inputs) {
  until(s, (g) => g.phase === 'dead', inputs);
}

test('Millstadt EMS vs Millstadt Fire starts 7 on 7 and goes the full four periods', () => {
  assert.equal(teams[0].id, 'millstadt-ems');
  assert.equal(teams[1].id, 'millstadt-fire');
  const s = createGame([], 39);
  const quarters = [],
    calls = new Set();
  let downs = 0;
  while (s.phase !== 'final') {
    if (quarters.at(-1) !== s.quarter) {
      quarters.push(s.quarter);
      assert.equal(s.clock, 120);
    }
    assert.equal(s.players.filter((p) => p.team === 0).length, 7);
    assert.equal(s.players.filter((p) => p.team === 1).length, 7);
    assert.ok(s.down >= 1 && s.down <= 4);
    assert.ok(s.target > s.los && s.target <= 100);
    if (s.down === 1) assert.equal(s.target, Math.min(100, s.los + 30));
    assert.equal(s.phase, 'pick');
    const clock = s.clock;
    snap(s, downs % OFF.length, Math.floor(downs / OFF.length) % DEF.length);
    dead(s, []);
    assert.ok(s.clock < clock);
    calls.add(s.end.kind);
    assert.ok(s.call && s.result);
    for (const p of s.players) assert.ok(Number.isFinite(p.x + p.y + p.vx + p.vy + p.z + p.turbo));
    advance(s);
    assert.ok(++downs < 1000);
  }
  assert.deepEqual(quarters, [1, 2, 3, 4]);
  assert.equal(s.clock, 0);
  assert.ok(s.score.every((points) => points > 0));
  for (const result of ['touchdown', 'tackle', 'sack', 'incomplete', 'pick'])
    assert.ok(calls.has(result), result);
});

test('thirty-yard marker, turnover on fourth, end zone and safety', () => {
  const s = createGame([0]);
  const goOut = (y) => {
    snap(s, 0, 1);
    Object.assign(s.players[s.carrier], { x: 27, y });
    dead(s);
    advance(s);
  };
  goOut(49.9);
  assert.deepEqual([s.los, s.target, s.down], [49, 50, 2]);
  goOut(50);
  assert.deepEqual([s.los, s.target, s.down], [50, 80, 1]);
  for (let k = 0; k < 4; k++) goOut(55);
  assert.deepEqual([s.off, s.los, s.target, s.down], [1, 45, 75, 1]);
  snap(s, 0, 0);
  s.players[s.carrier].y = 100;
  dead(s);
  assert.deepEqual(s.score, [0, 7]);
  advance(s);
  goOut(-1);
  assert.deepEqual(s.score, [0, 9]);
});

test('two sacks light the defense, a completion extinguishes it', () => {
  const s = createGame();
  for (let i = 1; i <= 2; i++) {
    snap(s, 0, 0);
    dead(s);
    assert.equal(s.sacks, i);
    assert.equal(s.hit.age, s.end.elapsed);
    assert.ok(s.players[0].down > 0);
    advance(s);
    assert.ok(s.players.slice(7).every((p) => p.fire === (i === 2)));
  }
  snap(s, 0, 1);
  for (const p of s.players.slice(7)) p.y = 80;
  step(s, [{ a: true }]);
  until(s, (s) => s.caught);
  assert.equal(s.sacks, 0);
  assert.ok(s.players.slice(7).every((p) => !p.fire));
});

test('same receiver heats up on completion two and cools when the target changes', () => {
  const s = createGame();
  for (const target of [1, 1, 2]) {
    snap(s, 0, 1);
    for (const p of s.players.slice(7)) p.y = 80;
    step(s, [{ a: target === 1, b: target === 2 }]);
    assert.equal(s.flight.id, target);
    until(s, (s) => s.caught);
    assert.equal(s.controls[0], target);
    assert.equal(s.players[1].fire, s.down === 2);
    s.players[target].x = -27;
    dead(s);
    advance(s);
  }
});

test('manual spin, hurdle, turbo, dive, switch, and no late hits', () => {
  const s = createGame([0, 1, 0, 1]);
  snap(s, 0, 2);
  const first = s.controls[1];
  step(s, [{ d: true }, { b: true }]);
  assert.equal(s.canPass, false);
  assert.notEqual(s.controls[1], first);
  assert.equal(new Set(s.controls).size, 4);
  step(s, [{ a: true, x: 1, turbo: true }, { a: true }]);
  assert.ok(s.players[0].spin > 0 && s.players[0].turbo < 1);
  assert.ok(s.players[s.controls[1]].dive > 0);
  dead(s, [{}, {}]);
  const finished = structuredClone(s);
  step(s, [{ b: true }, { a: true }], 0.2);
  assert.deepEqual(s, finished);
  advance(s);
  snap(s, 0, 2);
  step(s, [{ d: true }]);
  step(s, [{ b: true }]);
  step(s, [{}], 0.2);
  assert.ok(s.players[0].z > 1);
});

test('the fake keeps the ball, the reverse makes two handoffs', () => {
  const fake = createGame();
  snap(fake, 4, 2);
  assert.equal(fake.canPass, false);
  until(fake, (s) => s.canPass);
  assert.equal(fake.carrier, 0);
  const reverse = createGame();
  snap(reverse, 5, 1);
  until(reverse, (s) => s.carrier === 3);
  until(reverse, (s) => s.carrier === 1);
  assert.deepEqual(reverse.controls, [1]);
});

test('private play choices are absent before snap, slow replay runs, seats rotate', () => {
  const match = new Match([0, 1, 0, 1], 42);
  assert.equal(match.choose(2, 2, 1), false);
  assert.equal(match.choose(0, 5, 1), true);
  const hidden = match.state();
  assert.deepEqual(hidden.locked, [true, false]);
  assert.ok(!('picks' in hidden));
  assert.ok(!('attack' in hidden.s) && !('cover' in hidden.s));
  assert.equal(match.choose(1, 1, 1), true);
  for (let i = 0; i < 1400 && match.stage !== 'replay'; i++) match.update([{}, {}, {}, {}]);
  assert.equal(match.stage, 'replay');
  const start = match.state().s.playTime;
  for (let i = 0; i < 30; i++) match.update([]);
  const delta = match.state().s.playTime - start;
  assert.ok(delta > 0.15 && delta < 0.24);
  match.skip();
  assert.deepEqual(match.callers, [2, 3]);
  assert.equal(match.round, 2);
});

test('Running quarters protect a final play, keep replay time monotonic and end after four periods', () => {
  const m = new Match([0, 1], 39);
  const seen = new Set(),
    highlights = new Set();
  let first = true,
    last = 120,
    q = 1,
    ticks = 0,
    ordinary = 0;
  for (; ticks < 60 * 600 && m.stage !== 'final'; ticks++) {
    const { s, stage, round } = m.state();
    if (q !== s.quarter) {
      assert.equal(s.quarter, q + 1);
      assert.equal(s.clock, 120);
      q = s.quarter;
      last = 120;
      first = true;
    }
    assert(s.clock <= last);
    if (stage === 'pick' || stage === 'set') assert(s.clock > 0);
    last = s.clock;
    seen.add(q);
    if (stage === 'pick' && m.time >= 1.5) {
      if (first) assert.equal(s.clock, 120);
      first = false;
      m.choose(0, round % 6, round);
      m.choose(1, (round + 1) % 6, round);
    }
    if (stage === 'replay') highlights.add(round);
    if (stage === 'dead' && s.end.kind === 'incomplete' && round > 1) ordinary++;
    m.update([]);
  }
  assert.equal(seen.size, 4);
  assert.equal(m.stage, 'final');
  assert.equal(m.s.clock, 0);
  assert(highlights.size > 0 && highlights.size < m.round);
  assert(ordinary > 0);
  assert(ticks >= 480 * 60);
});
