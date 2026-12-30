import test from 'node:test';
import assert from 'node:assert/strict';
import { newMatch, step } from './sim.js';
import { createBroadcast } from './broadcast.js';

const home = 'Millstadt EMS', away = 'Millstadt Fire';
const wait = [{}, {}, {}, {}];
function run(s, frames) {
  for (let i = 0; i < frames; i++) step(s, wait);
}
function rig() {
  const cues = [], levels = [];
  const game = createBroadcast({
    start: (names) => assert.deepEqual(names, { home, away }),
    pressure: (...p) => levels.push(p),
    cue: (key, names) => {
      cues.push([key, names?.team]);
      return key;
    },
    stop() {},
    pause() {},
  });
  game.start(home, away);
  return { game, cues, levels };
}

test('A repeated LAN snapshot never replays the call, and a new match has a clean slate', () => {
  const { game } = rig();
  const s = newMatch(7);
  for (const key of ['tip', 'basket', 'three', 'dunk', 'lob', 'oop', 'shatter', 'fire',
    'shove', 'block', 'miss', 'rebound', 'turnover', 'break']) {
    s.event = { type: key, id: s.event.id + 1, team: 1 };
    assert.equal(game.tick(s), key);
    assert.equal(game.tick(structuredClone(s)), '');
  }
  s.event.type = 'tip';
  s.event.id++;
  s.quarter = 2;
  assert.equal(game.tick(s), 'restart');
  game.start(home, away);
  assert.equal(game.tick(newMatch(7)), 'tip');
});

test('Drive, one-possession pressure and final-seconds cues follow the game clock', () => {
  const { game, levels } = rig();
  const s = newMatch(7);
  s.score = [5, 10];
  game.tick(s);
  assert.deepEqual(levels.at(-1), [false, false]);
  Object.assign(s.players[0], { x: 7, z: 0, action: 'run', vx: 5 });
  assert.equal(game.tick(s), 'drive');
  assert.equal(game.tick(s), '');
  s.score = [7, 10];
  s.clock = 12;
  game.tick(s);
  assert.deepEqual(levels.at(-1), [true, true]);
  s.clock = 8;
  assert.equal(game.tick(s), 'late');
  s.clock = 4;
  assert.equal(game.tick(s), '');
  s.clock = 3;
  s.event = { type: 'basket', team: 0, id: s.event.id + 1 };
  assert.equal(game.tick(s), 'buzzerBeater');
});

test('Only a block from behind on a drive earns a chase-down call', () => {
  for (const x of [10.5, 11.75]) {
    const s = newMatch(7);
    Object.assign(s.players[0], { x: 9.5, z: 0 });
    Object.assign(s.players[2], { x, z: 0 });
    step(s, [{ shoot: true, turbo: true }, {}, {}, {}]);
    run(s, 12);
    step(s, [{}, {}, { shoot: true }, {}]);
    run(s, 33);
    assert.equal(s.event.type, 'block');
    assert.equal(rig().game.tick(s), x < 11 ? 'chaseDown' : 'block');
  }
});

test('A clean dunk, a dunk over a defender and an actual forced steal are distinct', () => {
  for (const x of [8, 12]) {
    const s = newMatch(7);
    s.stats.dunks = 1;
    Object.assign(s.players[0], { x: 9.5, z: 0 });
    Object.assign(s.players[2], { x, z: 0 });
    step(s, [{ shoot: true, turbo: true }, {}, {}, {}]);
    run(s, 46);
    assert.equal(s.event.type, 'dunk');
    assert.equal(rig().game.tick(s), x === 12 ? 'posterDunk' : 'dunk');
  }
  const s = newMatch(9);
  run(s, 95);
  Object.assign(s.players[2], { x: -4.8, z: 1.6 });
  step(s, [{}, {}, { pass: true }, {}]);
  const { game } = rig();
  assert.equal(game.tick(s), 'shove');
  run(s, 20);
  assert.equal(s.ball.owner, 2);
  assert.equal(game.tick(s), 'steal');
});

test('A rally from five down earns a comeback call without changing the points', () => {
  const s = newMatch(1);
  s.score = [0, 5];
  Object.assign(s.players[0], { x: 5.1, z: 0 });
  step(s, [{ shoot: true }, {}, {}, {}]);
  run(s, 88);
  assert.deepEqual(s.score, [3, 5]);
  assert.equal(rig().game.tick(s), 'comeback');
});

test('The shot at zero and the subsequent result each play once. Exit cancels the result', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  for (const result of ['break', 'overtime', 'final', 'stop', 'pause']) {
    const s = newMatch(1);
    s.quarter = result === 'break' ? 1 : 4;
    if (result === 'overtime') s.score = [0, 3];
    Object.assign(s.players[0], { x: 5.1, z: 0 });
    s.clock = 0.36;
    step(s, [{ shoot: true }, {}, {}, {}]);
    run(s, 88);
    assert.equal(s.event.basket.type, 'three');
    const { game, cues } = rig();
    assert.equal(game.tick(s), 'buzzerBeater');
    assert.equal(game.tick(s), '');
    assert.deepEqual(cues, [['buzzerBeater', home]]);
    const cancelled = ['stop', 'pause'].includes(result);
    if (cancelled) game[result]();
    t.mock.timers.tick(2000);
    assert.deepEqual(cues.slice(1), cancelled ? [] : [[result, home]]);
  }
  const { game, cues } = rig();
  const s = newMatch(6);
  s.quarter = 4;
  s.clock = 1 / 60;
  s.score = [6, 8];
  step(s, wait);
  assert.equal(game.tick(s), 'final');
  assert.deepEqual(cues, [['final', away]]);
});
