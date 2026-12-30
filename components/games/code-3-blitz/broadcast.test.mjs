import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lines, nextCall } from './calls.js';
import { calls } from './crew.js';
import { broadcast, fieldMix } from './broadcast.js';
import { createGame, snap, step, advance } from './sim.js';
import { Match } from './match.js';
import { teams } from './teams.js';

const names = teams.slice(0, 2).map(({ name }) => name);

test('The offline cabinet carries the same three audio tracks as the website source', () => {
  const bundle = readFileSync(new URL('../../../public/games/code-3-blitz/play.js', import.meta.url), 'utf8');
  for (const name of ['stands', 'music', 'crew']) {
    const audio = readFileSync(new URL(name + '.mp3', import.meta.url));
    assert.ok(audio.length && bundle.includes(audio.toString('base64')), name);
  }
  assert.doesNotMatch(bundle, /speechSynthesis|SpeechSynthesisUtterance/);
});

test('Each agency has a named clip inside the commentary track', () => {
  const data = readFileSync(new URL('crew.mp3', import.meta.url)).toString('base64');
  for (const { name } of teams) {
    const row = calls.find(([key, , script]) => key === 'teams' && script === name);
    assert.ok(row, name);
    const [, , , start, size, duration] = row;
    assert.ok(start >= 0 && size > 0 && start + size <= data.length && duration > 0, name);
  }
});

function booth() {
  const cues = [];
  const read = broadcast(names, (key, settings, hit) => cues.push({ key, ...settings, hit }));
  return { cues, read };
}

test('Each event rotates through at least ten unique calls and names every team', () => {
  const book = { seed: 43, counts: {} };
  for (const [type, choices] of Object.entries(lines)) {
    const rendered = choices.map(() =>
      nextCall(book, type, { home: names[0], away: names[1], club: names[0] }),
    );
    assert.ok(rendered.length >= 10, type);
    assert.equal(new Set(rendered).size, rendered.length, type);
    assert.ok(rendered.every((text) => text && !/undefined|[{}]/.test(text)));
    assert.equal(nextCall(book, type, { home: names[0], away: names[1], club: names[0] }), rendered[0]);
  }
  for (const { name } of teams) {
    assert.ok(nextCall(book, 'intro', { club: name }).includes(name));
    assert.ok(nextCall(book, 'matchup', { home: name, away: names[1] }).includes(name));
    assert.ok(nextCall(book, 'win', { club: name }).includes(name));
  }
});

test('Identical seeds keep the same calls without sharing replay counters', () => {
  function trace() {
    const s = createGame([0], 100);
    const records = [];
    for (let i = 0; i < 12; i++) {
      snap(s, 0, 1);
      s.players[s.carrier].y = 100;
      for (let j = 0; j < 60 && s.phase === 'live'; j++) step(s, [{}]);
      records.push({ text: s.call, type: s.callType, book: s.commentary });
      advance(s);
    }
    return records;
  }
  const records = trace();
  assert.deepEqual(records, trace());
  assert.ok(records.every(({ type }) => type === 'touchdown'));
  assert.equal(records[0].book.counts.touchdown, 1);
  assert.equal(records[11].book.counts.touchdown, 12);
  assert.equal(new Set(records.slice(0, 10).map((r) => r.text)).size, 10);
});

test('Matchup, drive, period, final seconds and winner fire once per transition', () => {
  const { read, cues } = booth();
  const s = createGame();
  const show = (stage, round) => {
    const text = read({ s, stage, round });
    const count = cues.length;
    assert.equal(read({ s, stage, round }), text);
    assert.equal(cues.length, count);
    return text;
  };
  const intro = show('pick', 1);
  assert.ok(names.every((name) => intro.includes(name)));
  assert.deepEqual(cues[0].teams, names);
  show('set', 1);
  s.off = 1;
  assert.ok(show('pick', 2).includes(names[1]));
  s.quarter = 3;
  assert.ok(lines.half.includes(show('break', 2)));
  s.quarter = 4;
  s.clock = 12;
  show('pick', 3);
  show('pick', 4);
  s.score = [7, 14];
  assert.ok(show('final', 4).includes(names[1]));
  assert.equal(cues.at(-1).winner, names[1]);
  assert.equal(cues.at(-1).away, true);
  assert.deepEqual(
    cues.map((cue) => cue.key),
    ['matchup', 'whistle', 'drive', 'break', 'last', 'win'],
  );

  const other = booth();
  s.score = [7, 7];
  other.read({ s, stage: 'final', round: 10 });
  assert.equal(other.cues[0].tie, true);
  assert.ok(!('winner' in other.cues[0]));
});

test('The same event never sounds twice across live, dead and replay frames', () => {
  const { read, cues } = booth();
  const s = createGame();
  for (const [callType, detail] of Object.entries({
    sack: 'sack',
    fireSack: 'sack',
    pick: 'pick',
    incomplete: 'incomplete',
    catch: 'completion',
    fireCatch: 'completion',
    safety: 'safety',
    firstDown: 'firstDown',
    touchdown: 'touchdown',
    comeback: 'touchdown',
  })) {
    s.callType = callType;
    s.call = lines[callType][0];
    s.event++;
    for (const stage of ['live', 'live', 'dead', 'replay', 'replay']) {
      assert.equal(read({ s, stage, round: s.event }), s.call);
    }
    assert.equal(cues.length, s.event);
    assert.equal(cues.at(-1).detail, detail);
    assert.equal(cues.at(-1).text, s.call);
  }
  assert.equal(cues[0].away, true);
  assert.equal(cues.at(-1).key, 'comeback');
  assert.equal(cues.at(-1).away, false);
});

test('A go-ahead touchdown gets one comeback, tying scores keep the touchdown', () => {
  for (const [gap, expected] of [
    [0, 'touchdown'],
    [5, 'comeback'],
    [7, 'touchdown'],
    [14, 'touchdown'],
  ]) {
    const s = createGame();
    s.score = [0, gap];
    snap(s, 0, 0);
    s.players[0].y = 100;
    step(s, [{}]);
    assert.equal(s.callType, expected);
    assert.equal(s.event, 1);
    assert.equal(s.score[0], 7);
  }
});

test('A breakaway raises the crowd, and every mix stays within the bus range', () => {
  const s = createGame();
  s.quarter = 4;
  s.clock = 5;
  Object.assign(s.players[0], { y: 89, vy: 9 });
  assert.deepEqual(fieldMix({ s, stage: 'live' }), { closeness: 1, action: 1, late: 1 });
  assert.equal(fieldMix({ s, stage: 'replay' }).action, 0);
  s.score = [35, 0];
  assert.equal(fieldMix({ s, stage: 'live' }).closeness, 0);

  const { cues, read } = booth();
  const match = new Match([0, 1], 100);
  for (let n = 0; n < 40000; n++) {
    const state = match.state();
    read(state);
    assert.ok(Object.values(fieldMix(state)).every((v) => v >= 0 && v <= 1));
    if (state.stage === 'pick') {
      match.choose(0, state.round % 6, state.round);
      match.choose(1, 1, state.round);
    }
    if (state.stage === 'final') break;
    match.update([]);
  }
  assert.equal(cues.filter((cue) => cue.key === 'break').length, 3);
  assert.equal(cues.filter((cue) => cue.key === 'matchup').length, 1);
  assert.equal(cues.at(-1).key, 'win');
});
