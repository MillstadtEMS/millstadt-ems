import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { eventAudio, pressure, fastBreak } from './broadcast.js';
import { calls } from './crew.js';
import { lines } from './calls.js';
import { teams } from './teams.js';
import { newMatch } from './sim.js';

test('Each basketball play routes to a compatible booth and crowd cue', () => {
  const names = ['Millstadt EMS', 'Belleville Fire'];
  const s = newMatch(42);
  assert.deepEqual(eventAudio(s, names), ['matchup', { teams: names, play: 'tip' }]);
  for (const [type, key] of Object.entries({
    lob: 'drive',
    shove: 'hit',
    rebound: 'drive',
    steal: 'steal',
    turnover: 'block',
    shatter: 'score',
    basket: 'score',
    three: 'score',
    dunk: 'score',
    oop: 'score',
    fire: 'fire',
    block: 'block',
    miss: 'miss',
    break: 'break',
  })) {
    s.event = { type, team: 1 };
    const [cue, p] = eventAudio(s, names);
    assert.equal(cue, key, type);
    assert.ok(p.away);
    assert.equal(p.play, type);
    if (p.detail) assert(calls.some((r) => r[0] === p.detail));
  }
  s.quarter = 4;
  assert.equal(eventAudio(s, names)[0], 'overtime');
  s.event = { type: 'dunk', comeback: true, team: 0 };
  assert.equal(eventAudio(s, names)[0], 'comeback');
  s.event = { type: 'final', team: 1 };
  assert.deepEqual(eventAudio(s, names), ['win', { winner: names[1], play: 'final' }]);
  assert.equal(pressure(s).late, 0);
  s.clock = 4;
  s.score = [4, 5];
  s.ball.mode = 'shot';
  const close = pressure(s);
  assert.equal(close.late, 1);
  assert.equal(close.action, 1);
  s.score = [4, 20];
  assert(close.closeness > pressure(s).closeness);
});
test('Studio lineup, script coverage, credits and offline source boundaries', () => {
  const data = readFileSync(new URL('./crew.mp3', import.meta.url)).toString('base64');
  let offset = 0;
  for (const [, actor, text, pos, len, duration] of calls) {
    assert.equal(pos, offset);
    assert.equal(actor, 0);
    assert.ok(duration > 0.1 && duration < 6, text);
    const mp3 = Buffer.from(data.slice(pos, pos + len), 'base64');
    assert.equal(mp3[0], 255);
    assert.ok(mp3.length > 1000);
    offset += len;
  }
  assert.equal(data.length, offset);
  for (const { name } of teams)
    assert(
      calls.some(([k, , t]) => k === 'teams' && t === name),
      name,
    );
  for (const [key, choices] of Object.entries(lines)) assert(new Set(choices).size >= 10, key);
  for (const key of [
    'jamScore',
    'jamIntro',
    'shove',
    'steal',
    'fire',
    'comeback',
    'block',
    'last',
    'dunk',
    'three',
    'shatter',
    'oop',
    'miss',
    'win',
    'drive',
    'rebound',
    'turnover',
    'lob',
    'posterDunk',
    'chaseDown',
    'buzzerBeater',
    'overtime',
  ]) {
    assert(new Set(calls.filter((r) => r[0] === key).map((r) => r[2])).size >= 10, key);
  }
  const file = readFileSync(
    new URL('../../../public/games/code-3-jam/play.js', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(file, /speechSynthesis|SpeechSynthesisUtterance/i);
  for (const name of ['patchen', 'Quistard', 'creativecommons.org/licenses/by/'])
    assert.ok(file.includes(name));
});
test('Priority cancels scheduled replies, voices never overlap, and pause stops every track', async () => {
  const played = [],
    ducks = [];
  const tick = () => new Promise((r) => setImmediate(r));
  function node() {
    return {
      gain: {
        setValueAtTime() {},
        linearRampToValueAtTime() {},
        cancelScheduledValues() {},
        setTargetAtTime(v) {
          ducks.push(v);
        },
      },
      connect() {},
      disconnect() {},
    };
  }
  const ctx = {
    currentTime: 0,
    createGain: node,
    createDynamicsCompressor: () => ({ ...node(), threshold: {}, knee: {}, ratio: {} }),
    decodeAudioData: async (bytes) => ({
      duration: bytes.byteLength / 8000,
      voice: bytes.byteLength < 100000,
    }),
    createBufferSource() {
      return {
        ...node(),
        playbackRate: {},
        start(at, offset, duration) {
          this.at = at;
          this.end = at + duration;
          played.push(this);
        },
        stop(at) {
          this.end = at ?? ctx.currentTime;
        },
      };
    },
  };
  for (const sport of ['jam', 'ice', 'blitz', 'slugfest']) {
    // Separate packs keep other sports' audio out of phone memory.
    const folder = new URL(
      sport === 'ice' ? '../../../tools/code-3-ice/' : '../code-3-' + sport + '/',
      import.meta.url,
    );
    const { calls: index } = await import(new URL('crew.js', folder));
    const file = readFileSync(new URL('crew.mp3', folder)).toString('base64');
    const bank = new Map(),
      keys = new Map();
    let pos = 0;
    for (const [key, actor, text, start, length, time] of index) {
      assert.equal(actor, 0);
      assert.equal(start, pos);
      pos += length;
      assert(time > 0.1 && time < 6);
      const data = file.slice(start, pos);
      assert.equal(Buffer.from(data.slice(0, 4), 'base64')[0], 255);
      keys.set(data, { key, text });
      if (!bank.has(key)) bank.set(key, new Set());
      assert(!bank.get(key).has(text));
      bank.get(key).add(text);
    }
    assert.equal(pos, file.length);
    for (const [key, choices] of bank) assert(choices.size >= (key === 'vs' ? 5 : 10), key);
    for (const key of [
      sport + 'Intro',
      sport + 'Score',
      'win',
      'last',
      ...{
        ice: ['save', 'hit', 'puck', 'powerSave', 'otGoal', 'equalizer', 'comeback', 'block', 'steal'],
        jam: ['dunk', 'block', 'turnover', 'fire'],
        blitz: ['firstDown', 'sack', 'incomplete', 'turnover', 'pick', 'overtime'],
        slugfest: ['pitch', 'strikeout', 'out', 'homer', 'basehit', 'extras'],
      }[sport],
    ])
      assert(bank.has(key), sport + ' ' + key);
    const decode = ctx.decodeAudioData;
    ctx.decodeAudioData = async (bytes) => {
      const result = await decode(bytes);
      if (result.voice) Object.assign(result, keys.get(Buffer.from(bytes).toString('base64')));
      return result;
    };
    const { outputFiles } = await build({
      entryPoints: [fileURLToPath(new URL('arena-audio.js', folder))],
      write: false,
      format: 'esm',
      bundle: true,
      loader: { '.mp3': 'base64' },
    });
    const { createArena } = await import(
      'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
    );
    const a = createArena(sport);
    played.length = 0;
    ctx.currentTime = 0;
    a.attach(ctx, {});
    a.start();
    await tick();
    a.cue('matchup', { teams: ['Millstadt EMS', 'Millstadt Fire'] });
    await tick();
    const voices = () => played.filter((x) => x.buffer.voice);
    const start = voices();
    assert.equal(start.length, 4, sport);
    assert.equal(start[1].buffer.text, 'Millstadt EMS');
    assert.equal(start[3].buffer.text, 'Millstadt Fire');
    for (let i = 1; i < 4; i++) assert(start[i].at >= start[i - 1].end);
    assert(played.some((s) => s.loop));
    ctx.currentTime = 0.25;
    a.cue('score');
    await tick();
    assert(start.every((s) => s.end <= 0.25));
    const firstScore = voices().at(-1).buffer.text;
    const count = voices().length;
    assert(count > 4);
    a.cue('drive');
    await tick();
    assert.equal(voices().length, count);
    assert(ducks.includes(0.69) && ducks.includes(0.32));
    a.volume('announcer', 0);
    ctx.currentTime = 0.5;
    a.cue('win', { winner: 'Millstadt EMS' });
    await tick();
    assert.equal(voices().length, count);
    a.stop();
    assert(played.every((s) => s.end <= 0.5));
    a.start();
    a.volume('announcer', 1);
    for (const [event, options, expected] of [
      ['score', {}, sport + 'Score'],
      ['last', {}, 'last'],
      ['break', {}, 'break'],
      ['overtime', {}, sport === 'slugfest' ? 'extras' : 'overtime'],
      ...{
        ice: [
          ['whistle', {}, 'drop'],
          ['drive', {}, 'drive'],
          ['drive', { detail: 'puck' }, 'puck'],
          ...['pass', 'one', 'deke'].map((detail) => ['drive', { detail }, detail]),
          ['hit', {}, 'hit'],
          ['hit', { detail: 'fight' }, 'fight'],
          ['block', {}, 'block'],
          ['save', { detail: 'powerSave' }, 'powerSave'],
          ['miss', {}, 'miss'],
          ['fire', {}, 'fire'],
          ['save', {}, 'save'],
          ['hit', { detail: 'glass' }, 'glass'],
          ['score', { detail: 'otGoal' }, 'otGoal'],
          ['steal', {}, 'steal'],
          ['comeback', {}, 'equalizer'],
          ['score', { detail: 'comeback' }, 'comeback'],
        ],
        jam: [
          ...['restart', 'lob', 'rebound', 'drive'].map((play) => ['drive', { play }, play]),
          ...['three', 'dunk', 'oop', 'shatter'].map((play) => ['score', { play }, play]),
          ...['block', 'steal', 'miss', 'fire', 'comeback'].map((play) => [play, { play }, play]),
          ['score', { play: 'posterDunk' }, 'posterDunk'],
          ['score', { play: 'buzzerBeater' }, 'buzzerBeater'],
          ['block', { play: 'chaseDown' }, 'chaseDown'],
          ['block', { play: 'turnover' }, 'turnover'],
          ['hit', { play: 'shove' }, 'shove'],
        ],
        blitz: [
          ...['goalLine', 'fourthDown', 'huddle', 'spin', 'hurdle', 'gain'].map((play) => [
            'drive',
            { play },
            play,
          ]),
          ['drive', { play: 'catch', detail: 'completion' }, 'completion'],
          ['drive', { play: 'firstDown' }, 'firstDown'],
          ['block', { play: 'turnover' }, 'turnover'],
          ['steal', { play: 'pick' }, 'pick'],
          ['hit', { play: 'tackle' }, 'tackle'],
          ['miss', { play: 'incomplete' }, 'incomplete'],
          ['score', { play: 'safety' }, 'safety'],
          ['comeback', { play: 'comeback' }, 'comeback'],
          ['hit', { play: 'hit' }, 'hit'],
          ['drive', { play: 'conversion' }, 'conversion'],
          ['fire', { play: 'fireCatch' }, 'receiverFire'],
          ['fire', { play: 'fireSack' }, 'sackFire'],
          ['hit', { detail: 'sack' }, 'sack'],
          ['whistle', { play: 'out' }, 'out'],
        ],
        slugfest: [
          ...['gap', 'loaded', 'pitch'].map((play) => ['drive', { play }, play]),
          ...['miss', 'strike', 'derbyMiss'].map((play) => ['miss', { play }, play]),
          ...['twoOut', 'derbyLast'].map((play) => ['last', { play }, play]),
          ...['homer', 'rbiDouble', 'moonshot'].map((play) => ['score', { play }, play]),
          ...['double', 'turboDouble', 'turboTriple'].map((play) => ['hit', { play }, play]),
          ['block', { play: 'strikeout' }, 'strikeout'],
          ['block', { play: 'fly' }, 'out'],
          ['boo', { play: 'derbyTake' }, 'derbyTake'],
          ['drive', { play: 'deep' }, 'drive'],
          ['fire', { play: 'hotArm' }, 'armFire'],
          ['fire', { play: 'hotBat' }, 'batFire'],
          ['comeback', { play: 'comeback' }, 'comeback'],
          ['save', { play: 'dive' }, 'dive'],
          ['score', { play: 'slam' }, 'grandSlam'],
          ['hit', { play: 'single' }, 'basehit'],
          ['save', { play: 'robbed' }, 'robbery'],
          ['miss', { looking: true, play: 'strike' }, 'looking'],
          ['score', { play: 'walkoff' }, 'walkoff'],
        ],
      }[sport],
    ]) {
      const lines = expected === sport + 'Score' ? [firstScore] : [];
      for (let i = 0; i < 11; i++) {
        ctx.currentTime += 9;
        const before = voices().length;
        a.cue(event, options);
        await tick();
        const current = voices();
        assert.equal(current.length, before + 1, sport + ' ' + expected);
        const call = current.at(-1);
        assert.equal(call.buffer.key, expected);
        assert(call.at >= ctx.currentTime && call.at - ctx.currentTime < 0.04);
        assert.notEqual(call.buffer.text, lines.at(-1));
        lines.push(call.buffer.text);
      }
      assert.equal(new Set(lines.slice(0, 10)).size, 10, expected);
    }
    const winners = [];
    for (let i = 0; i < 11; i++) {
      ctx.currentTime += 10;
      a.start();
      a.cue('win', { winner: 'Millstadt EMS' });
      await tick();
      const [lead, team] = voices().slice(-2);
      assert.equal(lead.buffer.key, 'win');
      assert.equal(team.buffer.text, 'Millstadt EMS');
      assert.notEqual(lead.buffer.text, winners.at(-1));
      winners.push(lead.buffer.text);
    }
    assert.equal(new Set(winners.slice(0, 10)).size, 10);
    a.dispose();
    ctx.decodeAudioData = decode;
  }
});

test('A fast break needs a clear lane and running possession, in either direction', () => {
  for (const team of [0, 1]) {
    const s = newMatch(42);
    const dir = team ? -1 : 1;
    s.offense = team;
    s.ball.owner = team * 2;
    Object.assign(s.players[s.ball.owner], { x: 6 * dir, z: 0, vx: 7 * dir, action: 'run' });
    for (const p of s.players) if (p.team !== team) p.x = -dir;
    assert.ok(fastBreak(s));
    assert.equal(pressure(s).action, 1);
    const defender = s.players[(1 - team) * 2];
    Object.assign(defender, { x: 7 * dir, z: 1 });
    assert.equal(fastBreak(s), false);
    defender.action = 'stun';
    assert.ok(fastBreak(s));
    s.ball.mode = 'lob';
    assert.equal(fastBreak(s), false);
  }
});
