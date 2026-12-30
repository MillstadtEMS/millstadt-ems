import test from 'node:test';
import assert from 'node:assert/strict';
import { createInput } from './input.mjs';
import { createBout, press, tick } from './sim.mjs';

function rig(storage = new Map(), onAction) {
  const win = new EventTarget(), pads = [], presses = [], mapped = [];
  win.navigator = { getGamepads: () => pads };
  win.localStorage = { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) };
  const input = createInput((action, held) => {
    presses.push([action, ...held]);
    onAction?.(input, action);
  }, (...info) => mapped.push(info), win);
  function dispatch(type, code, extra) {
    const e = Object.assign(new Event(type, { cancelable: true }), { code, ...extra });
    if (extra?.consumed) e.preventDefault();
    win.dispatchEvent(e);
    return e.defaultPrevented;
  }
  return { input, win, presses, pads, mapped,
    actions: () => presses.map(([a]) => a),
    down: (code, extra) => dispatch('keydown', code, extra),
    up: code => dispatch('keyup', code) };
}

const pad = (mapping = 'standard') => ({ mapping, axes: [0, 0], buttons: [] });

test('keyboard edges preserve short taps and allow initials entry', () => {
  const { input, actions, presses, down, up, win } = rig();
  down('ArrowUp'); down('KeyX'); down('KeyX', { repeat: true });
  assert.deepEqual(presses.at(-1), ['rp', 'up', 'rp']);
  up('KeyX'); up('ArrowUp');
  down('ArrowDown'); up('ArrowDown'); down('ArrowDown'); up('ArrowDown');
  assert.equal(input.held.size, 0);
  down('KeyZ', { metaKey: true });
  down('KeyX', { ctrlKey: true });
  down('KeyC', { isComposing: true });
  down('KeyC', { consumed: true });
  win.closest = () => true;
  down('KeyC');
  delete win.closest;
  down('Enter'); down('Escape'); down('', { key: 'z' });
  assert.deepEqual(actions(), ['up', 'rp', 'down', 'down', 'accept', 'back', 'lp']);
  input.destroy();
  down('KeyZ');
  assert.equal(input.held.size, 0);
});

test('different fingers and keys share each action until its last release', () => {
  const { input, down, up, actions, win } = rig();
  input.touch('up', true, 1);
  input.touch('lp', true, 2);
  down('ArrowUp');
  input.touch('up', false, 1);
  assert.deepEqual([...input.held], ['up', 'lp']);
  input.touch('right', true, 2);
  up('ArrowUp');
  assert.deepEqual([...input.held], ['right']);
  assert.deepEqual(actions(), ['up', 'lp', 'right']);
  win.dispatchEvent(new Event('blur'));
  assert.equal(input.held.size, 0);
});

test('rebinding a key swaps conflicts, persists and never throws on unavailable storage', () => {
  const storage = new Map();
  const { input, down, mapped, actions } = rig(storage);
  input.capture('lp');
  down('KeyX');
  assert.deepEqual(mapped, [['lp', 'key']]);
  assert.deepEqual(actions(), []);
  assert.equal(input.label('rp'), 'Z');
  const restored = rig(storage);
  assert.equal(restored.input.label('lp'), 'X');
  restored.input.defaults();
  assert.equal(rig(storage).input.label('lp'), 'Z');
  for (const key of storage.keys()) storage.set(key, '{bad');
  assert.equal(rig(storage).input.label('lp'), 'Z');
  const blocked = rig(null);
  blocked.input.capture('ko'); blocked.down('Space');
  assert.equal(blocked.input.label('ko'), 'SPACE');
});

test('remap cabinet Ctrl and Alt buttons, preserve fixed keys, cancel capture', () => {
  const { input, down, actions, mapped } = rig();
  input.capture('ko');
  down('Enter'); down('Escape');
  assert.deepEqual(mapped, [[null]]);
  assert.equal(input.capturing, null);
  input.capture('lp'); down('ControlLeft', { ctrlKey: true });
  input.capture('rp'); down('AltLeft', { altKey: true });
  down('ControlLeft', { ctrlKey: true });
  down('ArrowUp', { ctrlKey: true });
  down('AltLeft', { ctrlKey: true, altKey: true });
  assert.deepEqual(actions(), ['lp', 'up', 'rp']);
});

test('stick jitter, D-pad, chord order, disconnection and blocked API', () => {
  const { input, pads, actions, presses, win } = rig();
  const p = pad();
  pads.push(null, p);
  p.buttons[0] = { pressed: true };
  input.poll();
  assert.ok(input.connected);
  assert.deepEqual(actions(), []);
  p.buttons = [];
  for (const y of [.1, .7, .55, .65, .34, .2, .7, 0]) {
    p.axes[1] = y; input.poll();
  }
  p.buttons[2] = { value: 1 };
  p.buttons[12] = 1;
  input.poll();
  assert.deepEqual(actions(), ['down', 'down', 'up', 'lp']);
  assert.deepEqual(presses.at(-1), ['lp', 'up', 'lp']);
  p.connected = false;
  input.poll();
  assert.equal(input.connected, false);
  assert.equal(input.held.size, 0);
  win.navigator.getGamepads = () => { throw Error('denied'); };
  input.poll();
  assert.equal(input.connected, false);
});

test('raw USB signed axes and numbered buttons are mappable without requiring centered triggers', () => {
  const { input, pads, actions, mapped } = rig();
  const p = pad('');
  pads.push(p);
  p.axes[2] = -1;
  input.capture('left'); input.poll();
  p.axes[3] = -.8;
  input.poll();
  input.capture('ko'); input.poll();
  p.buttons[21] = 1;
  input.poll();
  assert.deepEqual(mapped, [['left', 'pad'], ['ko', 'pad']]);
  assert.deepEqual(actions(), []);
  p.buttons[21] = p.axes[3] = 0;
  input.poll();
  assert.equal(input.label('ko', 'pad'), 'B21');
  p.buttons[21] = 1;
  p.axes[3] = -.9;
  input.poll();
  assert.deepEqual(actions(), ['left', 'ko']);
});

test('a menu reset consumes concurrent controller edges until released', () => {
  const { input, pads, actions } = rig(undefined, x => x.reset());
  pads.push(pad(), pad());
  input.poll();
  pads[0].buttons[0] = pads[1].buttons[0] = pads[0].buttons[1] = 1;
  input.poll(); input.poll(); input.poll();
  assert.deepEqual(actions(), ['rp']);
  pads[1].buttons[0] = 0; input.poll();
  pads[1].buttons[0] = 1; input.poll();
  assert.deepEqual(actions(), ['rp', 'rp']);
});

test('all three devices drive both fists, head and body targets, block and double-tap duck in a bout', () => {
  for (const device of ['key', 'pad', 'touch']) {
    let bout;
    const r = rig(undefined, (input, action) => press(bout, action, input.held));
    const p = pad();
    r.pads.push(p);
    function start() {
      p.buttons = [];
      p.axes = [0, 0];
      r.input.reset();
      r.input.poll();
      bout = createBout('fire');
      for (let i = 0; i < 600 && bout.phase === 'intro'; i++) tick(bout, r.input.held);
      assert.equal(bout.phase, 'fight');
    }
    for (const high of [true, false]) for (const left of [true, false]) {
      start();
      if (device === 'key') {
        if (high) r.down('ArrowUp');
        r.down(left ? 'KeyZ' : 'KeyX');
      } else if (device === 'pad') {
        if (high) p.axes[1] = -1;
        p.buttons[left ? 2 : 0] = 1;
        r.input.poll();
      } else {
        if (high) r.input.touch('up', true, 1);
        r.input.touch(left ? 'lp' : 'rp', true, 2);
      }
      const { pose, side, target } = bout.player;
      assert.deepEqual([pose, side, target], ['punch', left ? -1 : 1, high ? 'head' : 'body'], device);
    }
    start();
    function block(down) {
      if (device === 'key') (down ? r.down : r.up)('ArrowDown');
      else if (device === 'pad') { p.axes[1] = +down; r.input.poll(); }
      else r.input.touch('down', down, 1);
      tick(bout, r.input.held);
    }
    block(true);
    assert.equal(bout.player.pose, 'block', device);
    block(false); block(true);
    assert.equal(bout.player.pose, 'duck', device);
    r.input.destroy();
  }
});
