import assert from 'node:assert/strict';
import test from 'node:test';
import { makeGym } from './gyms.js';
import { scorePanel } from './gym-walls.js';
import { courts } from './courts.js';
import { newMatch, step } from './sim.js';
import { kit } from './kits.js';
import { teams } from './teams.js';

function canvasSpy(t) {
  const ink = [],
    images = [];
  const previous = globalThis.document;
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, 'canvas');
      const canvas = {};
      const context = new Proxy(
        {
          canvas,
          fillText(str) {
            ink.push(str);
          },
          drawImage(image) {
            images.push(image);
          },
          measureText(str) {
            return { width: str.length * 0.36 };
          },
          createLinearGradient() {
            return { addColorStop() {} };
          },
          createRadialGradient() {
            return { addColorStop() {} };
          },
        },
        { get: (target, key) => target[key] ?? (() => {}) },
      );
      canvas.getContext = () => context;
      return canvas;
    },
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  return { ink, images };
}

test('Gym wall scoreboard follows the live score, quarter and overtime without repainting every frame', (t) => {
  const { ink } = canvasSpy(t);
  for (const court of [3, 4, 5]) {
    const panel = scorePanel(court);
    const state = newMatch(39);
    let version = panel.map.version;
    assert(ink.includes('2:00'));
    step(state, []);
    panel.update(state);
    assert.equal(panel.map.version, version);
    state.score = [22, 21];
    state.clock = 54.01;
    state.quarter = 5;
    ink.length = 0;
    panel.update(state);
    assert.equal(panel.map.version, version + 1);
    for (const text of ['22', '21', '0:55', 'OT']) assert(ink.includes(text), text);
    panel.map.dispose();
    ink.length = 0;
  }
});

for (const [index, marker] of [
  [3, 'M C S'],
  [4, 'ST. JAMES'],
  [5, 'BELLEVILLE  WEST'],
]) {
  test(courts[index] + ' uses the same gym for the preview and a live match', (t) => {
    const { ink, images } = canvasSpy(t);
    const logo = { width: 420, height: 360 };
    const home = { ...kit(teams[0], 0), logo: { image: logo } };
    const counts = [];
    for (const tour of [false, true]) {
      ink.length = images.length = 0;
      const { root, update } = makeGym(home, index, tour);
      assert.equal(root.name, courts[index]);
      assert(ink.includes(marker), marker);
      assert.deepEqual(images, [logo]);
      const state = newMatch(index);
      state.score[0] = 2;
      state.clock = 93;
      update(state, false);
      assert(ink.includes('1:33'));
      let instances = 0,
        draws = 0;
      root.traverse((obj) => {
        if (!obj.isMesh) return;
        draws++;
        if (obj.isInstancedMesh) {
          assert(obj.instanceMatrix.array.every(Number.isFinite));
          instances += obj.count;
          obj.dispose();
        }
        obj.geometry.computeBoundingSphere();
        assert(Number.isFinite(obj.geometry.boundingSphere.radius));
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      });
      assert(draws < 65, 'batch geometry for mobile');
      counts.push(instances);
    }
    assert(counts[0] > 500 && counts[1] > counts[0]);
    const { root } = makeGym(kit(teams[1], 1), index);
    assert(root.children.length > 1);
    assert(ink.includes(teams[1].abbr));
  });
}
