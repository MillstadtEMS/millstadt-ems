import { jersey, selections } from './panels.js';
import { makePlayer } from './players.js';
import { createHash } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { teams, logoName } from './teams.js';
import { kit, gameKit } from './kits.js';
import { sample, poll } from './input.js';
import { step, newMatch } from './sim.js';
import { courts, hardwood } from './art.js';
import { defaultCourt, isGym, unlockedCourts } from './courts.js';

test('School gyms are open from the first game and both original unlocks keep their IDs', () => {
  assert.equal(defaultCourt, 3);
  assert.deepEqual(courts, [
    'Station 39',
    'Night watch',
    'Heat wave',
    'Millstadt Panthers',
    'St. James',
    'Belleville West',
  ]);
  assert.deepEqual(courts.map((_, i) => isGym(i)), [false, false, false, true, true, true]);
  for (const id of [-1, 3.5, '3', 6, null, NaN]) assert.equal(isGym(id), false);
  assert.deepEqual(unlockedCourts(), [true, false, false, true, true, true]);
  for (const dunk of [false, true]) {
    for (const fire of [false, true])
      assert.deepEqual(unlockedCourts({ dunk, fire }), [true, dunk, fire, true, true, true]);
  }
  assert.deepEqual(unlockedCourts({ dunk: 1, fire: 'true' }), unlockedCourts());
});

test('The setup screen puts the three gyms first without renumbering LAN settings', (t) => {
  globalThis.window = { JAM_LOGOS: {} };
  t.after(() => { delete globalThis.window; });
  const ids = [3, 4, 5, 0, 1, 2];
  const settings = { teams: [0, 1], kits: [0, 0], big: false, looks: [0, 1, 2, 3] };
  for (const court of ids) {
    const html = selections({ ...settings, court }, [1, 0, 0, 0], unlockedCourts());
    const options = html.match(/<select id="surface"[^>]*>(.*?)<\/select>/s)[1];
    const entries = [...options.matchAll(/<option value="(\d+)" (selected)?>([^<]+)<\/option>/g)];
    assert.deepEqual(entries.map((o) => Number(o[1])), ids);
    assert.deepEqual(entries.filter((o) => o[2]).map((o) => o[3]), [courts[court]]);
    if (court === defaultCourt)
      assert.deepEqual(entries.map((o) => o[3]), [
        ...courts.slice(3),
        courts[0],
        'Locked · Make a dunk',
        'Locked · Catch fire',
      ]);
  }
  const room = { host: 0, seats: [true, true, false, false] };
  const guest = selections({ ...settings, court: 4 }, [], unlockedCourts(), room, 1);
  assert.match(guest, /<select id="surface" disabled>/);
  assert.match(guest, /<option value="4" selected>St\. James<\/option>/);
});

test('Setup offers Rookie by default only against a CPU team, with Pro available and LAN unchanged', (t) => {
  globalThis.window = { JAM_LOGOS: {} };
  t.after(() => { delete globalThis.window; });
  const cfg = { teams: [0, 1], kits: [0, 0], court: defaultCourt };
  const render = (assign, extra = {}, room) =>
    selections({ ...cfg, ...extra }, assign, unlockedCourts(), room, 0);
  const solo = render([1, 0, 0, 0]);
  assert.match(solo, /<option value="0" selected>Rookie/);
  assert.match(solo, /20 seconds to shoot/);
  assert.match(render([1, 0, 0, 0], { pro: true }), /<option value="1" selected>Pro/);
  const versus = render([1, 0, 2, 0]);
  assert.match(versus, /<select id="difficulty" disabled>/);
  assert.match(versus, /<option value="1" selected>Pro/);
  const lobby = { host: 0, seats: [true, false, false, false] };
  assert.doesNotMatch(render([], {}, lobby), /id="difficulty"|Rookie/);
});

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

test('All 99 kits carry the matching local insignia through the menu, 3D shirt and floor', async (t) => {
  const pngs = new Set();
  const logos = {};
  const floor = [];
  const ctx = new Proxy(
    {
      drawImage(...args) {
        floor.push(args);
      },
      createLinearGradient() {
        return { addColorStop() {} };
      },
    },
    {
      get(target, key) {
        return target[key] ?? (() => {});
      },
    },
  );
  const read = (path) => readFileSync(new URL('../../../public' + path, import.meta.url));
  const bundle = read('/games/code-3-jam/play.js').toString();
  globalThis.window = { JAM_LOGOS: logos };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  globalThis.Image = class {
    async decode() {
      const bytes = read(this.src);
      this.width = bytes.readUInt32BE(16);
      this.height = bytes.readUInt32BE(20);
    }
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.Image;
    delete globalThis.document;
  });
  for (const team of teams) {
    const { id, insignia } = team;
    const path = '/assets/logos/' + logoName(id);
    logos[id] = path;
    assert.ok(insignia.source && insignia.detail && !bundle.includes(insignia.source), id);
    assert.ok(bundle.includes(logoName(id)), id);
    const png = read(path);
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', id);
    pngs.add(createHash('sha256').update(png).digest('hex'));
    for (let u = 0; u < 3; u++) {
      assert.ok(jersey(team, u).includes('src="' + path + '"'), id);
      const k = await gameKit(team, u);
      assert.equal(k.logo.image.src, path);
      const { width, height } = k.logo.image;
      const { root, update } = makePlayer(u, k);
      const uniforms = [];
      root.traverse((node) => {
        assert.notEqual(node.material?.map, k.logo, 'no floating logo plane');
        if (node.material?.map?.isCanvasTexture) uniforms.push(node);
      });
      assert.equal(uniforms.length, 3, id);
      const shirt = uniforms.find((node) => node.name.startsWith('Jersey '));
      assert.ok(shirt.material.isMeshLambertMaterial && !shirt.material.transparent);
      assert.equal(uniforms.filter((node) => node.name.startsWith('Shorts ')).length, 2);
      assert.equal(floor.length, 1, id);
      const [image, left, top, printW, printH] = floor.pop();
      assert.equal(image, k.logo.image);
      const canvas = shirt.material.map.image;
      assert.equal(left + printW / 2, canvas.width / 4);
      assert.ok(top > 0 && top + printH < canvas.height);
      assert.ok(Math.abs(printW / printH - width / height) < 1e-6, id);

      update({ action: 'run', vx: 6, progress: 0.31 }, 0.035, false);
      const prior = uniforms.map(({ geometry: { attributes: a } }) => ({
        position: a.position.array.slice(),
        uv: a.uv.array.slice(),
      }));
      const jump = { action: 'dunk', y: 1.3, progress: 0.41, yaw: 1 };
      update(jump, 0.075, false);
      const { position, uv } = shirt.geometry.attributes;
      let flexed = 0;
      for (let i = 0; i < position.count; i++) {
        const x = uv.getX(i) * canvas.width,
          y = (1 - uv.getY(i)) * canvas.height;
        if (x < left || x > left + printW || y < top || y > top + printH) continue;
        assert.ok(position.getZ(i) > 0, 'insignia on front');
        if (Math.abs(position.getZ(i) - prior[uniforms.indexOf(shirt)].position[i * 3 + 2]) > 0.001)
          flexed++;
      }
      assert.ok(flexed > 10, 'the cloth under the mark bends on takeoff');
      // Duplicated vertices at the UV boundaries must stay joined as the cloth moves.
      for (let col = 0; col < 65; col++) {
        const a = 27 * col + 22;
        for (const read of ['getX', 'getY', 'getZ']) {
          assert.equal(position[read](a), position[read](a + 1));
          if (col === 0)
            for (let r = 0; r < 27; r++)
              assert.ok(Math.abs(position[read](r) - position[read](64 * 27 + r)) < 1e-6);
        }
      }
      const after = uniforms.map(({ geometry: { attributes: a } }, i) => {
        assert.deepEqual(a.uv.array, prior[i].uv);
        assert.notDeepEqual(a.position.array, prior[i].position);
        assert.ok(a.position.array.every(Number.isFinite) && a.normal.array.every(Number.isFinite));
        return a.position.array.slice();
      });
      update(jump, 0.075, false);
      uniforms.forEach((node, i) =>
        assert.deepEqual(
          node.geometry.attributes.position.array,
          after[i],
          'a repeated frame stays still',
        ),
      );
      const court = hardwood(k, u);
      assert.equal(floor.length, 1);
      const [logo, x, y, w, h] = floor.pop();
      assert.equal(logo, k.logo.image);
      assert.ok(Math.abs(w / h - width / height) < 1e-6 && x === -w / 2 && y === -h / 2, id);
      court.material.map.dispose();
      court.material.dispose();
      court.geometry.dispose();
      root.traverse((node) => {
        node.geometry?.dispose();
        node.material?.map?.dispose();
        node.material?.dispose();
      });
    }
  }
  assert.equal(pngs.size, teams.length);
  delete logos[teams[1].id];
  assert.doesNotMatch(jersey(teams[1], 0), /<img/);
  assert.ok(!(await gameKit(teams[1], 0)).logo);
  logos[teams[1].id] = '/missing.png';
  assert.ok(!(await gameKit(teams[1], 0)).logo);
});
