import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { teams } from './teams.js';

test('Every agency has a distinct identity, source and three usable uniforms', async () => {
  globalThis.__LOGOS__ = [];
  const { uniform, preview } = await import('./gear.js');
  for (const key of ['id', 'name', 'short', 'logo']) {
    assert.equal(new Set(teams.map((t) => t[key])).size, teams.length, key);
  }
  for (const city of [
    'Millstadt',
    'Columbia',
    'Belleville',
    'Swansea',
    "O'Fallon",
    'Mascoutah',
    'Freeburg',
    'Fairview Heights',
    'Shiloh',
    'Smithton',
    'Dupo',
    'Cahokia Heights',
    'Waterloo',
    'St. Clair County',
    'MedStar',
  ]) {
    assert(
      teams.some((t) => t.city === city),
      city,
    );
  }
  for (const id of [
    'millstadt-ems',
    'millstadt-pd',
    'millstadt-fire',
    'columbia-ems',
    'columbia-pd',
    'st-clair-sheriff',
    'belleville-pd',
    'belleville-fire',
    'medstar',
  ]) {
    assert(
      teams.some((t) => t.id === id),
      id,
    );
  }
  for (const t of teams) {
    assert.match(t.id, /^[a-z0-9-]+$/);
    assert.match(t.short, /^[A-Z]{3}$/);
    assert.equal(t.logo, t.id + '.png');
    assert.equal(new URL(t.source).protocol, 'https:');
    assert(t.colorNote);
    for (const color of t.colors) assert.match(color, /^#[a-f\d]{6}$/i);
    const kits = [0, 1, 2].map((n) => uniform(t, n));
    assert.equal(new Set(kits.map((k) => k.jersey)).size, 3, t.name);
    for (const k of kits) {
      assert.equal(k.logo, null);
      const html = preview(k);
      assert(!html.includes('<image'));
      assert(html.includes('>' + t.short + '</text>'));
    }
  }
});
test('Existing EMS mark is unchanged. The public entry contains no LAN adapter or portal requests', () => {
  const read = (name) => readFileSync(new URL('../../../public/' + name, import.meta.url));
  assert(read('assets/logos/millstadt-ems.png').equals(read('images/millstadt-ems/logo.png')));
  const publicCode = ['index.html', 'play.js', 'style.css']
    .map((name) => read('games/code-3-blitz/' + name))
    .join('\n');
  assert.doesNotMatch(
    publicCode,
    /transport\.js|\bWebSocket\b|XMLHttpRequest\s*\(|\bfetch\s*\(|sendBeacon\s*\(|document\.cookie|\/api\/|\/board\/|\/lounge\/|\/admin\/|localStorage|sessionStorage/,
  );
});
