import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commentary } from './sound.js';
import { createGame, snap, step, advance } from './sim.js';
import { teams } from './teams.js';
import { voice } from './booth/voice.js';
import { calls } from './booth/calls.js';

function booth() {
  const events = [], levels = [];
  let impacts = 0;
  const mix = {
    start: names => events.push(['intro', names]),
    cue(key, fields) {
      assert.ok(calls.blitz[key], key);
      events.push([key, fields]);
      return key;
    },
    pressure: (...args) => levels.push(args),
  };
  const live = commentary(mix, () => impacts++);
  live.start(teams[0].name, teams[1].name);
  const send = (s, stage = 'live', round = 1) => live.tick(JSON.parse(JSON.stringify({s, stage, round})));
  return {events, levels, send, impacts: () => impacts};
}
test('public snapshots call fourth down, a conversion, goal line, turnover and the winning agency once', () => {
  const { send, events, levels } = booth();
  const s = createGame();
  assert.deepEqual(events[0], ['intro', {home: teams[0].name, away: teams[1].name}]);
  s.down = 4;
  send(s, 'pick');
  send(s, 'set');
  assert.equal(events.length, 1);
  snap(s, 0, 0);
  assert.equal(send(s), 'fourthDown');
  Object.assign(s.players[0], { x: 27, y: 93 });
  step(s);
  assert.equal(send(s), 'conversion');
  while (s.phase === 'live') step(s, [{}]);
  send(s, 'dead');
  send(s, 'replay');
  assert.equal(events.length, 3);
  advance(s);
  snap(s, 0, 0);
  assert.equal(send(s, 'live', 2), 'goalLine');
  s.down = 4;
  s.quarter = 4;
  s.clock = 0;
  s.score = [0, 7];
  s.players[0].x = 27;
  step(s);
  assert.equal(send(s, 'live', 2), 'turnover');
  assert.deepEqual(levels.at(-1), [true, true]);
  assert.equal(send(s, 'final', 2), 'win');
  send(s, 'final', 2);
  assert.equal(events.length, 6);
  assert.deepEqual(events.at(-1), ['win', { team: teams[1].name }]);
});

test('live breakaways, rally, ordinary touchdown, late drive and tie use the actual score and clock', () => {
  const { send, events, levels } = booth();
  const s = createGame();
  s.score = [0, 7];
  snap(s, 0, 1);
  Object.assign(s.players[0], {y: 31, vy: 9});
  assert.equal(send(s), 'drive');
  s.players[0].y = 100;
  step(s);
  assert.equal(send(s), 'comeback');
  while (s.phase === 'live') step(s, [{}]);
  advance(s);
  snap(s, 0, 1);
  s.quarter = 4;
  s.clock = 12;
  assert.equal(send(s, 'live', 2), 'late');
  send(s, 'live', 2);
  assert.deepEqual(levels.at(-1), [true, true]);
  assert.equal(events.length, 4);
  s.players[s.carrier].y = 101;
  step(s);
  assert.equal(send(s, 'live', 2), 'touchdown');
  s.score = [14,14];
  assert.equal(send(s, 'final', 2), 'tie');
  assert.equal(events.filter(([k]) => k === 'overtime').length, 0);
});

test('sacks and consecutive completions light the right side and do not repeat on LAN snapshots', () => {
  const { send, impacts, events } = booth();
  const s = createGame();
  for (let n = 1; n <= 2; n++) {
    snap(s, 0, 0);
    while (s.phase === 'live') step(s, [{}]);
    assert.equal(send(s, 'dead', n), n === 1 ? 'sack' : 'sackFire');
    send(s, 'dead', n);
    advance(s);
  }
  assert.equal(impacts(), 2);
  for (let n = 3; n <= 4; n++) {
    snap(s, 0, 1);
    for (const p of s.players.slice(7)) p.y = 95;
    step(s, [{a:true}]);
    for (let i=0; i<300 && !s.caught; i++) step(s);
    assert.ok(s.caught);
    assert.equal(send(s, 'live', n), n === 3 ? 'catch' : 'receiverFire');
    s.players[1].x = 27;
    while (s.phase === 'live') step(s, [{}]);
    advance(s);
  }
  assert.equal(events.length, 5);
});

test('all football recording segments, team names and independent controls ship in the offline game', () => {
  const bundle = readFileSync('../../../public/games/code-3-blitz/play.js', 'utf8');
  assert.doesNotMatch(bundle, /speechSynthesis|SpeechSynthesisUtterance/);
  for (const name of ['Announcer (AI-generated)', 'crowd', 'music'])
    assert.ok(bundle.includes(name));
  const check = id => {
    const [time, length] = voice.clips[id];
    assert.ok(Number.isFinite(time) && time >= 0 && length > 0, id);
  };
  for (const t of teams) check(voice.names[t.name]);
  for (const [name, lines] of Object.entries(calls.blitz)) {
    for (const i of lines.keys()) {
      const id = 'blitz/' + name + '/' + i;
      if (typeof voice.clips[id][0] === 'number') check(id);
      else for (const key of voice.clips[id]) if (!key.startsWith('{')) check(key);
    }
  }
});
