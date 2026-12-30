import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { eventAudio, pressure } from './broadcast.js';
import { calls } from './crew.js';
import { lines } from './calls.js';
import { teams } from './teams.js';
import { newMatch } from './sim.js';

test('Each basketball play routes to a compatible booth and crowd cue', () => {
  const names = ['Millstadt EMS', 'Belleville Fire'];
  const s = newMatch(42);
  assert.deepEqual(eventAudio(s, names), ['matchup', { teams: names }]);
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
    if (p.detail) assert(calls.some((r) => r[0] === p.detail));
  }
  s.quarter = 4;
  assert.equal(eventAudio(s, names)[0], 'overtime');
  s.event = { type: 'dunk', comeback: true, team: 0 };
  assert.equal(eventAudio(s, names)[0], 'comeback');
  s.event = { type: 'final', team: 1 };
  assert.deepEqual(eventAudio(s, names), ['win', { winner: names[1] }]);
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
    assert.ok([0, 1, 2].includes(actor));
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
    'hit',
    'steal',
    'fire',
    'save',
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
    'iceScore',
    'slugfestScore',
    'blitzScore',
    'firstDown',
    'sack',
    'pitch',
    'strikeout',
    'out',
    'homer',
    'basehit',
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
  const { outputFiles } = await build({
    entryPoints: ['arena-audio.js'],
    write: false,
    format: 'esm',
    bundle: true,
    loader: { '.mp3': 'base64' },
  });
  const { createArena } = await import(
    'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
  );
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
    const a = createArena(sport);
    played.length = 0;
    ctx.currentTime = 0;
    a.attach(ctx, {});
    a.start();
    await tick();
    a.cue('matchup', { teams: ['Millstadt EMS', 'Belleville Fire'] });
    await tick();
    const voices = () => played.filter((x) => x.buffer.voice);
    const start = voices();
    assert.equal(start.length, 4, sport);
    for (let i = 1; i < 4; i++) assert(start[i].at >= start[i - 1].end);
    assert(played.some((s) => s.loop));
    ctx.currentTime = 0.25;
    a.cue('score');
    await tick();
    assert(start.every((s) => s.end <= 0.25));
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
    a.dispose();
  }
});
