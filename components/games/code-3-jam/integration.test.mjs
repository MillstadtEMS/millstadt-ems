import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { teams } from './teams.js';
import { kit } from './kits.js';
import { sample, poll } from './input.js';
import { step, newMatch } from './sim.js';
import { courts } from './art.js';

test('33 distinct verified entries, 3 uniforms each and no fabricated marks', () => {
  assert.equal(teams.length, 33);
  assert.equal(new Set(teams.map((t) => t.id)).size, teams.length);
  assert.equal(new Set(teams.map((t) => t.abbr)).size, teams.length);
  for (const t of teams) {
    assert.match(t.id, /^[a-z0-9-]+$/);
    assert.ok(t.source.startsWith('https://') && t.basis.length > 20);
    assert.ok(t.colors.every((c) => /^#[a-f0-9]{6}$/i.test(c)));
    const variants = [0, 1, 2].map((i) => kit(t, i));
    assert.equal(new Set(variants.map((k) => k.body)).size, 3);
    assert.ok(variants.every((k) => !k.logo && k.abbr === t.abbr));
  }
  assert.equal(courts.length, 3);
  const read = (path) => readFileSync(new URL('../../../public/' + path, import.meta.url));
  assert.deepEqual(read('assets/logos/millstadt-ems.png'), read('images/millstadt-ems/logo.png'));
});
test('four independent gamepads including a digital stick move distinct players', () => {
  const pads = Array.from({ length: 4 }, (_, i) => ({
    axes: i === 3 ? [] : [i === 0 ? 1 : 0, i === 1 ? -1 : 0],
    buttons: Array.from({ length: 16 }, (_, j) => ({
      pressed: i === 3 ? j === 13 : i === 2 ? j === 14 : j === 7,
    })),
  }));
  const commands = pads.map((_, i) => sample(i + 3, pads));
  assert.equal(commands[0].turbo, true);
  const s = newMatch(191),
    before = s.players.map(({ x, z }) => ({ x, z }));
  for (let i = 0; i < 8; i++) step(s, commands);
  assert(s.players[0].x > before[0].x && s.players[1].z < before[1].z);
  assert(s.players[2].x < before[2].x && s.players[3].z > before[3].z);
  assert.equal(sample(5, []), null);
  const press = (n, buttons) => {
    pads[n].buttons = Array.from({ length: 16 }, (_, j) => ({ pressed: buttons.includes(j) }));
  };
  press(3, [0, 2, 3, 5]);
  const stick = sample(6, pads);
  assert.ok(stick.pass && stick.oop && stick.shoot && stick.turbo);
  let pauses = 0;
  press(0, [9]);
  for (let i = 0; i < 30; i++)
    poll(
      pads,
      true,
      () => {},
      () => pauses++,
    );
  assert.equal(pauses, 1);
});
test('web entry has no portal clients, remote imports, scores, trackers or sockets', () => {
  const read = (name) =>
    readFileSync(new URL('../../../public/games/code-3-jam/' + name, import.meta.url), 'utf8');
  const code = read('play.js');
  assert.doesNotMatch(
    code,
    /\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon)\s*\(|document\.cookie|sessionStorage|\/api\/|\/board\/|\/lounge\//i,
  );
  for (const { source } of teams) assert.ok(!code.includes(source));
  assert.ok(code.includes('mems.jam.v1') && code.includes('/assets/logos/'));
  assert.doesNotMatch(
    read('index.html') + read('style.css'),
    /(?:src=|href=|url\()["']?(?:https?:|\/\/)|@import|<form|<iframe/i,
  );
});
