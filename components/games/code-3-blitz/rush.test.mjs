import test from 'node:test';
import assert from 'node:assert/strict';
import { Match } from './match.js';
import { TowerRush, drives, resultFor, assist } from './rush.js';
import { teams } from './teams.js';
import { input, neutral } from './input.js';

function whistle(m, kind) {
  m.stage = m.s.phase = 'dead';
  m.s.end = { kind, y: m.s.los };
  m.skip();
}

test('Tower Rush gives each round its own defense, no time pressure, exactly four attempts and no extra possession', () => {
  assert.deepEqual(
    drives.map((d) => d.yards),
    [30, 39, 50],
  );
  for (const d of drives) {
    assert(teams.some((t) => t.id === d.opponent));
    const m = new Match([0], 14, d);
    assert.equal(m.s.los, 100 - d.yards);
    assert.equal(m.s.target, 100);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 1500; j++) m.update([]);
      assert.equal(m.stage, 'pick');
      assert.equal(m.s.down, i + 1);
      assert.deepEqual(m.picks, [null, d.calls[i]]);
      assert.equal(m.choose(0, 3, m.round), true);
      m.update([]);
      assert.equal(m.stage, 'set');
      whistle(m, 'incomplete');
    }
    assert.equal(m.stage, 'final');
    assert.equal(m.s.off, 0);
    for (const outcome of ['touchdown', 'pick', 'safety']) {
      const single = new Match([0], 14, d);
      whistle(single, outcome);
      assert.equal(single.stage, 'final');
    }
  }
});

test('All seats take equal turns at every stop, bonus points include remaining downs, ties are shared', () => {
  const game = new TowerRush(4, 18);
  for (let i = 0; i < 12; i++) {
    assert.equal(game.player, i % 4);
    const yardage = [30, 39, 50][Math.floor(i / 4)];
    assert.equal(game.drive.yards, yardage);
    const { s } = new Match([0], game.seed + game.round, game.drive);
    s.down = 2;
    s.stats[0].escapes = 2;
    s.end = { kind: 'touchdown' };
    const result = game.finish(s);
    assert.equal(result.points, 10 * yardage + 80 + 350);
  }
  assert(game.done);
  assert.equal(game.leaders.length, 4);
  for (const row of game.rows) {
    assert.equal(row.points, 2480);
    assert.equal(row.tds, 3);
  }
  const s = { down: 4, stats: [{ yards: -3, escapes: 1 }], end: { kind: 'sack' } };
  assert.equal(resultFor(s, drives[0]).points, 40);
});

test('Run assist affects just the unsteered runner and never starts a scramble or overrides direction', () => {
  const s = { phase: 'live', controls: [1, 2], carrier: 2 };
  const inputs = [neutral(), neutral()];
  for (const k of ['canPass', 'flight', 'exchange']) {
    assist({ ...s, [k]: true }, inputs);
    assert.deepEqual(inputs, [neutral(), neutral()]);
  }
  inputs[1].x = -1;
  assist(s, inputs);
  assert.equal(inputs[1].y, 0);
  inputs[1].x = 0;
  assist(s, inputs);
  assert.deepEqual(inputs, [neutral(), { ...neutral(), y: 1 }]);
});

test('Starting at P2 wraps all connected controllers into occupied seats', (t) => {
  const n = globalThis.navigator;
  const restore = (obj, key, value) => {
    const old = Object.getOwnPropertyDescriptor(obj, key);
    Object.defineProperty(obj, key, { configurable: true, value });
    t.after(() => (old ? Object.defineProperty(obj, key, old) : delete obj[key]));
  };
  const pads = [0, 1, 2, 3].map((index) => ({
    index,
    connected: true,
    axes: [0.25 * (index + 1), 0],
    buttons: [{ pressed: true }],
  }));
  restore(globalThis, 'addEventListener', () => {});
  restore(n, 'getGamepads', () => pads);
  for (const players of [2, 3, 4]) {
    const ok = [];
    const controls = input((dir, i) => {
      if (dir === 'ok') ok.push(i);
    });
    controls.setFirstPad(1, players);
    controls.poll();
    assert.equal(ok.length, players);
    for (let i = 0; i < players; i++) {
      const seat = (i + 1) % players;
      assert.equal(ok[i], seat);
      const c = controls.read(seat);
      assert.equal(c.a, true);
      assert.equal(c.x, pads[i].axes[0]);
    }
  }
});
