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

test('Rookie waits for the solo caller and holds the quarter clock between plays', () => {
  const m = new Match([0], 39, null, 'rookie');
  assert.equal(m.choose(0, 3, m.round), true);
  for (let i = 0; i < 1200 && m.stage !== 'dead'; i++) m.update([{ y: 1 }]);
  assert.equal(m.stage, 'dead');
  assert(m.s.clock < 120);
  m.skip();
  const clock = m.s.clock;
  for (let i = 0; i < 1500; i++) m.update([{}]);
  assert.equal(m.stage, 'pick');
  assert.equal(m.s.clock, clock);
  assert.equal(m.choose(0, 1, m.round), true);
  m.update([{}]);
  assert.equal(m.stage, 'set');
});

test('Pro, LAN defaults, shared screens and Tower Rush keep their original rules', () => {
  const standard = new Match([0], 39);
  const pro = new Match([0], 39, null, 'pro');
  assert.deepEqual(pro.s, standard.s);
  for (const m of [standard, pro, new Match([0, 1], 39, null, 'rookie')]) {
    assert(!m.s.rookie);
    for (let i = 0; i < 1210; i++) m.update([]);
    assert.equal(m.stage, 'set');
  }
  const tower = new Match([0], 39, { yards: 30, calls: [2, 4, 1, 0] }, 'rookie');
  assert(!tower.s.rookie);
  assert.deepEqual(tower.picks, [null, 2]);
});

test('A Rookie quarterback gets two seconds to pass against every defense, on either team', () => {
  for (const side of [0, 1]) {
    for (let cover = 0; cover < DEF.length; cover++) {
      const { s } = new Match([side], 39, null, 'rookie');
      if (side) {
        s.phase = 'dead';
        s.end = { kind: 'touchdown', y: 100 };
        advance(s);
      }
      assert.equal(s.off, side);
      snap(s, 0, cover);
      for (let i = 0; i < 120; i++) step(s, [{}]);
      assert.equal(s.canPass, true, DEF[cover].name);
      step(s, [{ a: true }]);
      assert.equal(s.flight.id, side * 7 + 1);
      dead(s, [{ y: 1 }]);
      assert(s.caught && s.end.gain > 10);
    }
  }
  const { s } = new Match([0], 39, null, 'pro');
  snap(s, 0, 0);
  for (let i = 0; i < 120; i++) step(s, [{}]);
  assert.equal(s.end.kind, 'sack');
});

test('Rookie makes the opposing quarterback slower to throw without delaying the human', () => {
  const read = (side, level) => {
    const { s } = new Match([side], 71, null, level);
    snap(s, 0, 0);
    return s.read;
  };
  assert(read(1, 'rookie') > read(1, 'pro'));
  assert.equal(read(0, 'rookie'), read(0, 'pro'));
});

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

test('Challenge starts move the field and ball together and credit exact scoring yards only once', () => {
  for (const yard of [5, 50, 61, 70, 95]) {
    const s = createGame([0], 39, yard);
    assert.deepEqual(
      [s.los, s.target, s.ball.y, s.players[0].y, s.players[7].y],
      [yard, Math.min(100, yard + 30), yard - 4, yard - 4, yard + 2],
    );
    const before = s.stats;
    snap(s, 0, 2);
    s.players[0].y = 100.4;
    dead(s);
    assert.equal(s.end.gain, 100 - yard);
    assert.equal(s.stats[0].touchdowns, 1);
    assert.equal(s.stats[0].longest, 100 - yard);
    assert.equal(s.stats[0].yards, 100 - yard);
    assert.equal(before[0].yards, 0);
    assert.equal(s.skill.kind, 'touchdown');
    advance(s);
    assert.equal(s.skill, null);
    assert.equal(s.stats[0].touchdowns, 1);
    assert.equal(s.los, 20);
  }
});

test('A moving quarterback can pass after the snap or break into a full scramble', () => {
  const thrower = createGame(),
    runner = createGame();
  for (const s of [thrower, runner]) {
    snap(s, 0, 0);
    step(s, [{ y: 1, turbo: true, d: s === runner }]);
    until(s, (g) => g.playTime >= 0.45, [{ y: 1, turbo: true }]);
  }
  assert.equal(thrower.canPass, true);
  assert.ok(runner.players[0].y > runner.los);
  step(thrower, [{ a: true }]);
  assert.equal(thrower.flight.id, 1);
  const fake = createGame();
  snap(fake, 4, 1);
  step(fake, [{ b: true }]);
  until(fake, (g) => g.flight);
  assert.equal(fake.flight.id, 2);
});

test('Fast Lane and Reverse Sweep gain yards with straightforward controls against each CPU front', () => {
  for (const offense of [3, 5]) {
    for (let defense = 0; defense < DEF.length; defense++) {
      const s = createGame();
      snap(s, offense, defense);
      const ball = [0];
      while (!s.end && s.playTime < 6) {
        const previous = s.carrier;
        step(s, [{ y: 1 }]);
        if (s.carrier !== previous) {
          const sender = s.players[previous],
            receiver = s.players[s.carrier];
          assert.ok(Math.hypot(sender.x - receiver.x, sender.y - receiver.y) < 1.8);
          ball.push(s.carrier);
        }
      }
      assert.deepEqual(ball, offense === 3 ? [0, 3] : [0, 3, 1]);
      assert.ok(s.players[s.carrier].y > s.los);
    }
  }
});

test('A timed aerial challenge intercepts a pass. A competing high catch forces a swat', () => {
  for (const contest of [false, true]) {
    const s = createGame([0, 1]);
    snap(s, 0, 1);
    for (const p of s.players.slice(7)) p.y = 80;
    step(s, [{ a: true }, {}]);
    until(s, (g) => g.flight.duration - g.flight.elapsed < 0.23, [{}, {}]);
    const defender = s.players[s.controls[1]];
    const receiver = s.players[s.flight.id];
    Object.assign(defender, { x: receiver.x, y: receiver.y + 0.25, vy: receiver.vy, vx: receiver.vx });
    step(s, [{ b: contest }, { a: true }]);
    dead(s, [{}, {}]);
    assert.equal(s.end.kind, contest ? 'incomplete' : 'pick');
    assert.equal(s.skill.kind, contest ? 'swat' : 'interception');
    assert.equal(s.skill.id, defender.id);
    assert.equal(s.stats[1].picks, +!contest);
    assert.equal(s.stats[0].yards, 0);
  }
});

test('Pre-catch buttons reward one clean escape per move and restore turbo without changing earlier frames', () => {
  for (const move of ['a', 'b']) {
    const s = createGame();
    snap(s, 0, 2);
    for (const p of s.players.slice(7)) p.y = 80;
    step(s, [{ a: true }]);
    until(s, (g) => g.flight.duration - g.flight.elapsed < 0.23);
    step(s, [{ [move]: true }]);
    until(s, (g) => g.caught);
    const runner = s.players[s.carrier];
    const earlier = s.stats;
    assert.equal(earlier[0].catches, 1);
    assert.equal(s.skill.kind, 'catch');
    assert.ok((move === 'a' ? runner.spin : runner.jump) > 0);
    until(s, (g) => g.grace < 0.02, [{ y: 1, turbo: true }]);
    const before = runner.turbo;
    for (const q of s.players.slice(7, 10))
      Object.assign(q, { x: runner.x, y: runner.y + 1.05, vx: 0, vy: 0 });
    step(s, [{ y: 1, turbo: true }], 0.12);
    assert.equal(s.escapes, 1);
    assert.equal(s.skill.kind, move === 'a' ? 'spin' : 'hurdle');
    assert.equal(s.stats[0].escapes, 1);
    assert.equal(earlier[0].escapes, 0);
    assert.equal(s.stats[0][move === 'a' ? 'spins' : 'hurdles'], 1);
    assert.ok(runner.burst > 0 && runner.turbo > before);
    assert.equal(s.end, null);
  }
});

test('Ties get one untimed midfield drive, ordinary turnovers, then a touchdown or safety decides it', () => {
  const offenses = new Set();
  for (const seed of [1, 39]) {
    const s = createGame([0, 1], seed);
    Object.assign(s, { quarter: 4, clock: 1 / 60, score: [0, 7] });
    function play(y, x = 0) {
      snap(s, 0, 1);
      Object.assign(s.players[s.carrier], { x, y });
      dead(s, [{}, {}]);
    }
    play(100);
    assert.equal(s.clock, 0);
    assert.deepEqual(s.score, [7, 7]);
    const copy = structuredClone(s);
    advance(s);
    advance(copy);
    assert.deepEqual(s, copy);
    assert.deepEqual([s.phase, s.quarter, s.clock, s.down, s.los, s.target], ['pick', 5, 0, 1, 50, 80]);
    const first = s.off;
    offenses.add(first);
    for (let i = 0; i < 4; i++) {
      play(51, 28);
      advance(s);
    }
    assert.deepEqual([s.off, s.down, s.los, s.target, s.quarter, s.clock], [1 - first, 1, 49, 79, 5, 0]);
    const safety = seed === 1;
    if (safety) play(-1, 28);
    else play(100);
    const winner = safety ? first : 1 - first;
    assert.equal(s.score[winner], safety ? 9 : 14);
    assert.equal(s.score[1 - winner], 7);
    advance(s);
    assert.equal(s.phase, 'final');
    const final = structuredClone(s);
    advance(s);
    assert.deepEqual(s, final);
  }
  assert.equal(offenses.size, 2, 'either team can win the seeded toss');
});
