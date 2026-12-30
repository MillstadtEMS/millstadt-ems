import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Color } from 'three';
import { looks, defaultLooks, shuffleLooks } from './looks.js';
import { makePlayer } from './players.js';
import { kit } from './kits.js';
import { teams } from './teams.js';
import { playersPanel } from './panels.js';

test('The starting four and shuffled lineups use distinct valid players', () => {
  assert.equal(looks.length, 16);
  assert.equal(new Set(looks.map((p) => p.name)).size, looks.length);
  for (const team of [defaultLooks, ...Array.from({ length: 50 }, shuffleLooks)]) {
    assert.equal(team.length, 4);
    assert.equal(new Set(team).size, 4);
    assert.ok(team.every((i) => !!looks[i]));
  }
  const tones = defaultLooks.map((id) => new Color(looks[id].skin).g);
  assert.ok(Math.max(...tones) - Math.min(...tones) > 0.45);
});

test('All 16 players are available for either side, including CPU slots and big heads', (t) => {
  const context = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) });
  globalThis.document = { createElement: () => ({ getContext: () => context }) };
  globalThis.window = { JAM_LOGOS: {} };
  t.after(() => {
    delete globalThis.document;
    delete globalThis.window;
  });
  const config = { teams: [0, 1], kits: [1, 0], looks: [10, 15, 5, 0] };
  const panel = playersPanel(config, true);
  assert.equal((panel.match(/<option /g) || []).length, looks.length * 4);
  for (const i of config.looks) assert.ok(panel.includes('selected>' + looks[i].name + '</option>'));
  const remote = playersPanel(config, false);
  assert.equal((remote.match(/disabled/g) || []).length, 4);
  assert.ok(!remote.includes('id="shuffle"'));
  for (const [lookId, profile] of looks.entries()) {
    const tint = new Color(profile.skin);
    for (let slot = 0; slot < 4; slot++) {
      const big = slot % 2 === 1;
      const team = teams[slot >> 1];
      const model = makePlayer(slot, kit(team, slot % 3), big, lookId);
      model.update({ action: 'dunk', progress: 0.42, y: 1.4 }, 0.05, false);
      const head = model.root.getObjectByName(profile.name);
      assert.equal(head.scale.x, big ? 1.68 : 1);
      head.geometry.computeBoundingBox();
      assert.ok(head.geometry.boundingBox.max.y < 0.6);
      const number = [39, 12, 23, 8][slot];
      assert.ok(model.root.getObjectByName('Jersey ' + number));
      let skinParts = 0;
      model.root.traverse((node) => {
        if (!node.geometry) return;
        const { position, color } = node.geometry.attributes;
        assert.ok(position.array.every(Number.isFinite));
        if (
          !node.material.map &&
          Math.abs(color.getX(0) - tint.r) < 1e-6 &&
          Math.abs(color.getY(0) - tint.g) < 1e-6 &&
          Math.abs(color.getZ(0) - tint.b) < 1e-6
        )
          skinParts++;
        node.material.map?.dispose();
        node.geometry.dispose();
        node.material.dispose();
      });
      // Torso, head and two pairs of two-segment arms and legs.
      assert.equal(skinParts, 10);
    }
  }
});
