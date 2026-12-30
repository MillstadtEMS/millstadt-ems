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
    assert.equal(t.logo, (t.id === 'millstadt-ems' ? '' : 'blitz-') + t.id + '.png');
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
test('Every team ships its own local PNG and the title preload can finish on the team screen', async () => {
  const { createHash } = await import('node:crypto');
  const files = new Set();
  globalThis.__LOGOS__ = teams.map((t) => t.logo);
  const { preload, uniform, preview } = await import('./gear.js?decals');
  const pending = [];
  const previous = globalThis.Image;
  globalThis.Image = class {
    set src(value) {
      this.url = value;
      pending.push(this);
    }
    get src() {
      return this.url;
    }
  };
  try {
    for (const t of teams) {
      const path = '/assets/logos/' + t.logo;
      const png = readFileSync(new URL('../../../public' + path, import.meta.url));
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', t.name);
      assert(Math.min(png.readUInt32BE(16), png.readUInt32BE(20)) >= 80, t.name);
      files.add(createHash('sha256').update(png).digest('hex'));
      let paints = 0;
      preload(t);
      preload(t, () => {
        paints++;
      });
      assert.equal(pending.length, 1);
      const image = pending.shift();
      assert.equal(image.src, path);
      assert.equal(uniform(t, 0).logo, null);
      image.onload();
      assert.equal(paints, 1);
      for (const kit of [0, 1, 2]) {
        const html = preview(uniform(t, kit));
        assert.equal(html.split('href="' + path + '"').length - 1, 2, t.name);
      }
    }
    assert.equal(files.size, teams.length);
    const station = teams.find((t) => t.id === 'millstadt-ems');
    const kits = [0, 1, 2].map((index) => uniform(station, index));
    assert.deepEqual(
      kits.map((k) => k.jersey),
      ['#171c21', '#f8faf9', '#f7f615'],
    );
    for (const k of kits) {
      assert.equal(k.helmet, '#171c21');
      assert.equal(k.helmetTrim, '#f7f615');
      assert.equal(k.pants, '#171c21');
      assert.equal(k.logo, k.hostLogo);
    }
    for (const t of teams) assert.equal(uniform(t, 0).hostLogo, kits[0].logo, t.name);
  } finally {
    if (previous) globalThis.Image = previous;
    else delete globalThis.Image;
    delete globalThis.__LOGOS__;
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
