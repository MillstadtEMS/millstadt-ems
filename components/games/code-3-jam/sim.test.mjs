import { test } from 'node:test';
import assert from 'node:assert/strict';
import { easyDunk, newMatch, rookieStarter, step } from './sim.js';
import { lines } from './calls.js';

const waiting = [{}, {}, {}, {}];
function run(s, ticks, controls = waiting) {
  for (let frame = 0; frame < ticks; frame++) step(s, controls, 1 / 60);
}
function drive(s, index, x, z) {
  Object.assign(s.players[index], { x, z, vx: 0, vz: 0 });
}
function press(s, i, keys) {
  const inputs = [...waiting];
  inputs[i] = keys;
  step(s, inputs);
}
function slam(s, i = 0) {
  assert.equal(s.ball.owner, i);
  drive(s, i, (i < 2 ? 1 : -1) * 9.5, 0);
  press(s, i, { shoot: true, turbo: true });
  assert.equal(s.players[i].action, 'dunk');
  run(s, 24);
  assert.ok(s.players[i].y > 2 && s.ball.y > 4);
  run(s, 22);
  assert.equal(s.ball.mode, 'net');
}
test('Rookie follows the human team, including co-op, while competitive and CPU games stay unassisted', () => {
  for (const assign of [[1, 2, 0, 0], [0, 2, 0, 0], [0, 0, 4, 3], [0, 0, 0, 1]]) {
    const i = assign.findIndex(Boolean);
    const s = newMatch(39, rookieStarter(assign));
    assert.equal(s.ball.owner, i);
    assert.equal(s.shotClock, 20);
    const inputs = [];
    inputs[i] = { x: i < 2 ? 1 : -1 };
    run(s, 132, inputs);
    assert.ok(easyDunk(s, i));
    inputs[i] = { shoot: true };
    step(s, inputs);
    assert.equal(s.players[i].action, 'dunk');
    const saved = JSON.parse(JSON.stringify(s));
    run(s, 115, inputs);
    run(saved, 115, inputs);
    assert.deepEqual(s, saved);
    assert.equal(s.players[i].stats.dunks, 1);
    assert.equal(s.score[i >> 1], 2);
    assert.equal(s.offense, 1 - (i >> 1));
    assert.ok(s.shotClock <= 15);
    s.shotClock = 0.01;
    step(s, inputs);
    assert.equal(s.ball.owner, i);
    assert.equal(s.shotClock, 20);
  }
  for (const assign of [[0, 0, 0, 0], [1, 0, 2, 0], [0, 1, 0, 3], [1, 2, 3, 4]]) {
    assert.deepEqual(newMatch(39, rookieStarter(assign)), newMatch(39));
  }
  const pro = newMatch(39);
  drive(pro, 0, 10, 0);
  assert.equal(pro.shotClock, 15);
  assert.equal(easyDunk(pro, 0), false);
  press(pro, 0, { shoot: true });
  assert.equal(pro.players[0].action, 'shoot');
});

test('A simple rightward drive and shot succeeds more often against Rookie defenders', () => {
  function baskets(starter) {
    let made = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = newMatch(seed * 2654435761, starter);
      run(s, 145, [{ x: 1 }]);
      step(s, [{ shoot: true }]);
      run(s, 100, [{}]);
      if (s.players[0].stats.points) made++;
    }
    return made;
  }
  const pro = baskets(-1);
  const rookie = baskets(0);
  assert.ok(rookie >= 30 && rookie > pro + 10, JSON.stringify({ rookie, pro }));
});

test('Four players, 2-on-2, movement, turbo drain, recovery and court boundaries', () => {
  const s = newMatch(9),
    walk = newMatch(9);
  assert.deepEqual(
    s.players.map((p) => p.team),
    [0, 0, 1, 1],
  );
  run(s, 40, [{ x: 1, turbo: true }, {}, {}, {}]);
  run(walk, 40, [{ x: 1 }, {}, {}, {}]);
  assert.ok(s.players[0].x > walk.players[0].x + 2);
  assert.ok(s.players[0].turbo < 0.9);
  run(s, 100);
  assert.equal(s.players[0].turbo, 1);
  run(s, 220, [{ x: 1, z: 1, turbo: true }, {}, {}, {}]);
  assert.ok(s.players[0].x < 14 && s.players[0].z < 7.5);
});
test('A held pass is edge-triggered, and a human can call the ball back from a CPU', () => {
  const s = newMatch(6);
  run(s, 40, [{ pass: true }, {}, {}, {}]);
  assert.equal(s.ball.owner, 1);
  run(s, 1);
  step(s, [{ pass: true }, null, {}, {}]);
  assert.equal(s.ball.mode, 'pass');
  run(s, 50);
  assert.equal(s.ball.owner, 0);
});
test('A lob near the rim creates an alley-oop with automatic catch, jump and finish', () => {
  const s = newMatch(5);
  drive(s, 1, 10, 0.5);
  press(s, 0, { oop: true });
  assert.equal(s.ball.mode, 'lob');
  run(s, 115);
  assert.equal(s.stats.oops, 1);
  assert.equal(s.players[1].stats.dunks, 1);
  assert.deepEqual(s.score, [2, 0]);
});
test('A turbo slam shatters the glass. Three straight baskets by one player ignite until another scores', () => {
  const s = newMatch(7);
  for (let n = 1; n <= 3; n++) {
    slam(s);
    assert.equal(s.players[0].fire, n === 3);
    assert.equal(s.streak, n);
    if (n === 1) assert.equal(s.event.shatter, true);
    run(s, 65);
    if (n < 3) {
      // Opponents fail to get a shot off.
      s.shotClock = 1 / 60;
      run(s, 1);
      assert.equal(s.event.type, 'turnover');
    }
  }
  assert.equal(s.stats.fires, 1);
  slam(s, 2);
  assert.equal(s.players[0].fire, false);
  assert.equal(s.streak, 1);
  assert.deepEqual(s.score, [6, 2]);
});
test('Two teammates alternating baskets cannot ignite each other', () => {
  const s = newMatch(7);
  slam(s);
  run(s, 65);
  s.shotClock = 1 / 60;
  run(s, 1);
  press(s, 0, { pass: true });
  run(s, 50);
  slam(s, 1);
  assert.equal(s.streak, 1);
});
test('Defenders can time a block or shove the ball loose before the shot', () => {
  const s = newMatch(9);
  drive(s, 0, 8, 0);
  drive(s, 2, 9.2, 0);
  step(s, [{ shoot: true }, {}, { shoot: true }, {}]);
  run(s, 17);
  assert.equal(s.stats.blocks, 1);
  assert.equal(s.ball.mode, 'loose');
  assert.equal(s.event.type, 'block');
  const t = newMatch(9);
  run(t, 35);
  drive(t, 2, -4.8, 1.6);
  press(t, 2, { pass: true });
  assert.equal(t.stats.shoves, 0, 'short inbound protection');
  assert.equal(t.ball.owner, 0);
  run(t, 60);
  press(t, 2, { pass: true });
  assert.equal(t.stats.shoves, 1);
  assert.equal(t.players[0].action, 'stun');
  assert.equal(t.ball.mode, 'loose');
  run(t, 20);
  assert.equal(t.ball.owner, 2);
});
test('A three in flight at the horn counts. A jumper still in hand does not', () => {
  const s = newMatch(1);
  drive(s, 0, 5.1, 0);
  s.clock = 0.36;
  s.shotClock = 0.32;
  press(s, 0, { shoot: true });
  run(s, 28);
  assert.equal(s.clock, 0);
  assert.equal(s.ball.mode, 'shot');
  assert.equal(s.ball.points, 3);
  assert.ok(s.ball.made);
  run(s, 60);
  assert.equal(s.event.type, 'three');
  assert.equal(s.event.play, 'buzzerBeater');
  assert.equal(s.ball.mode, 'net');
  assert.equal(s.clock, 0);
  run(s, 62);
  assert.equal(s.phase, 'break');
  assert.deepEqual(s.score, [3, 0]);
  const late = newMatch(1);
  late.clock = 0.1;
  press(late, 0, { shoot: true });
  run(late, 80);
  assert.equal(late.phase, 'break');
  assert.deepEqual(late.score, [0, 0]);
});
test('Quarters last exactly 120 seconds of play. A fourth-quarter tie adds overtime', () => {
  const s = newMatch(1234);
  assert.equal(s.event.type, 'tip');
  assert.ok(lines.tip.includes(s.event.text));
  for (let quarter = 1; quarter <= 4; quarter++) {
    assert.equal(s.clock, 120);
    assert.equal(s.quarter, quarter);
    run(s, 7199);
    assert.equal(s.phase, 'play');
    run(s, 1);
    assert.equal(s.phase, 'break');
    assert.equal(s.event.type, 'break');
    assert.ok((quarter === 4 ? lines.overtime : lines.break).includes(s.event.text));
    while (s.phase === 'break') step(s, waiting);
    assert.equal(s.event.type, 'tip');
    assert.ok(lines.restart.includes(s.event.text));
  }
  assert.equal(s.quarter, 5);
  assert.equal(s.clock, 60);
  slam(s);
  run(s, 3700);
  assert.equal(s.phase, 'final');
  assert.ok(lines.final.includes(s.event.text));
  const frozen = structuredClone(s);
  run(s, 60);
  assert.deepEqual(s, frozen);
});
test('Announcer variants rotate independently, including across a snapshot and intervening calls', () => {
  const seed = 42;
  const played = { dunk: [], shatter: [] };
  let s = newMatch(seed);
  // Alternating scorers avoid fire. The first dunk and every ninth after
  // that shatter the board, interrupting the ordinary dunk calls.
  for (let attempt = 0; attempt < 92; attempt++) {
    if (attempt === 6) s = JSON.parse(JSON.stringify(s));
    const before = s.seed;
    slam(s, attempt % 2 ? 2 : 0);
    assert.equal(s.seed, before, 'a guaranteed dunk and its call consume no gameplay randomness');
    const { type, text } = s.event;
    const variants = lines[type];
    const history = played[type];
    assert.equal(text, variants[(seed + history.length) % variants.length]);
    if (variants.length > 1) assert.notEqual(text, history.at(-1));
    history.push(text);
    run(s, 65);
  }
  for (const [type, history] of Object.entries(played)) {
    assert.deepEqual(new Set(history), new Set(lines[type]));
  }
});
test('Two seeded games share the same calls and gameplay even when stepped independently', () => {
  function play() {
    const s = newMatch(12345);
    const history = [];
    for (let frame = 0; frame < 7200; frame++) {
      step(s, []);
      const { id, type, text } = s.event;
      if (history.at(-1)?.id === id) continue;
      assert.ok(lines[type].includes(text), type);
      history.push({ frame, id, type, text });
    }
    return { history, seed: s.seed, score: s.score, stats: s.stats };
  }
  const first = play();
  assert.ok(first.history.length > 20);
  assert.deepEqual(play(), first);
});
test('Full seeded CPU game reaches a winner and snapshots resume identically', () => {
  const s = newMatch(12345),
    quarters = new Set();
  run(s, 504, []);
  const copy = JSON.parse(JSON.stringify(s));
  run(copy, 1024, []);
  run(s, 1024, []);
  assert.deepEqual(copy, s);
  for (let frame = 0; frame < 60000 && s.phase !== 'final'; frame++) {
    step(s, []);
    quarters.add(s.quarter);
    for (const p of [...s.players, s.ball]) {
      assert.ok(Number.isFinite(p.x + p.z + p.y) && p.y >= 0);
    }
  }
  assert.ok(quarters.has(1) && quarters.has(2) && quarters.has(3) && quarters.has(4));
  assert.equal(s.phase, 'final');
  assert.notEqual(s.score[0], s.score[1]);
  assert.equal(s.score[0] + s.score[1], s.stats.points);
  for (const [stat, total] of Object.entries(s.stats)) {
    assert.ok(total > 0, stat);
    assert.equal(
      s.players.reduce((sum, p) => sum + p.stats[stat], 0),
      total,
    );
  }
});

test('A final shot gets one result before a winner or overtime on couch and LAN', () => {
  for (const [made, opponent, phase] of [[true, 0, 'final'], [true, 3, 'break'], [false, 0, 'break']]) {
    const s = newMatch(1);
    s.clock = 0.36;
    s.shotClock = 0.32;
    s.quarter = 4;
    s.score[1] = opponent;
    drive(s, 0, 5.1, 0);
    press(s, 0, { shoot: true });
    run(s, 28);
    s.ball.made = made;
    const events = [];
    const copy = JSON.parse(JSON.stringify(s));
    for (let i = 0; i < 122; i++) {
      const id = s.event.id;
      step(s, waiting);
      step(copy, waiting);
      if (id !== s.event.id) events.push(s.event.type);
    }
    assert.equal(s.phase, phase);
    assert.deepEqual(events, [made ? 'three' : 'miss', phase]);
    assert.deepEqual(copy, s);
  }
});

test('A chase-down needs a trailing runner and a poster dunk needs a jumping defender', () => {
  for (const rushing of [false, true]) {
    const s = newMatch(9);
    drive(s, 0, 8, 0);
    drive(s, 2, 7.35, 0);
    s.players[2].vx = rushing ? 5 : 0;
    step(s, [{ shoot: true }, {}, { shoot: true }, {}]);
    run(s, 16);
    assert.equal(s.event.type, 'block');
    assert.equal(s.event.play, rushing ? 'chaseDown' : undefined);
  }
  for (const contest of [false, true]) {
    const s = newMatch(9);
    s.stats.dunks = 1; // Keep the opening backboard special separate.
    drive(s, 0, 9.5, 0);
    drive(s, 2, 11.85, 0);
    press(s, 0, { shoot: true, turbo: true });
    run(s, 40);
    press(s, 2, { shoot: contest });
    run(s, 3);
    assert.equal(s.event.type, 'dunk');
    assert.equal(s.event.play, contest ? 'posterDunk' : undefined);
  }
});
