import test from 'node:test';
import assert from 'node:assert/strict';
import { createInput } from './input.mjs';

const idle = { move: 0, fire: false };
const pad = (index, mapping = 'standard') => ({ index, mapping, buttons: [], axes: [0, 0] });
function rig(onAction) {
  const win = new EventTarget();
  const actions = [], pads = [];
  win.navigator = { getGamepads: () => pads };
  const input = createInput(win, (name, player) => {
    actions.push([name, player]);
    return onAction?.(name, input);
  });
  function key(type, code, extra) {
    const e = Object.assign(new Event(type, { cancelable: true }), { code, ...extra });
    win.dispatchEvent(e);
    return e.defaultPrevented;
  }
  return {
    ...input, win, actions, pads,
    down: (code, extra) => key('keydown', code, extra),
    up: code => key('keyup', code),
  };
}

test('short taps survive a frame, held keys keep firing and two players are independent', () => {
  const { down, up, actions, poll } = rig();
  down('ArrowRight'); up('ArrowRight');
  down('Space'); up('Space');
  down('KeyA'); down('KeyF'); down('KeyF', { repeat: true }); down('KeyG');
  assert.deepEqual(poll(2), [{ move: 1, fire: true }, { move: -1, fire: true }]);
  assert.deepEqual(poll(2), [idle, { move: -1, fire: true }]);
  assert.deepEqual(actions.filter(([n]) => !n.startsWith('letter')),
    [['right', 0], ['fire', 0], ['left', 1], ['fire', 1], ['next', 1]]);
  up('KeyA'); up('KeyF');
  assert.deepEqual(poll(2), [idle, idle]);
});

test('typing initials consumes all 26 letters without leaking gameplay commands', () => {
  const { down, up, actions, poll } = rig(name => name.startsWith('letter'));
  const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  for (const ch of letters) { down('Key' + ch); up('Key' + ch); }
  assert.deepEqual(actions, letters.map(ch => ['letter' + ch, 0]));
  assert.deepEqual(poll(2), [idle, idle]);
});

test('keyboard encoders, key-only TV events, tool selection and focus', () => {
  const { down, poll, actions, win, destroy } = rig();
  assert.equal(down('Tab'), false);
  win.closest = name => name.includes('button');
  assert.equal(down('Enter'), false);
  win.dispatchEvent(new Event('pointerdown'));
  assert.equal(down('KeyP', { metaKey: true }), false);
  down('Digit1'); down('Digit2'); down('Digit3');
  down('ControlLeft', { ctrlKey: true });
  down('AltLeft', { ctrlKey: true, altKey: true });
  down('', { key: 'ArrowLeft', ctrlKey: true });
  assert.deepEqual(poll(), [{ move: -1, fire: true }, idle]);
  assert.deepEqual(actions.map(([n]) => n), ['tool0', 'tool1', 'tool2', 'fire', 'next', 'left']);
  win.dispatchEvent(new Event('blur'));
  assert.deepEqual(poll(), [idle, idle]);
  destroy();
  down('Space');
  assert.deepEqual(poll(), [idle, idle]);
});

test('standard controller and raw stick keep separate seats even across reconnections', () => {
  const { pads, poll, actions } = rig();
  const first = pad(2), second = pad(5, '');
  pads.push(null, first, second);
  first.axes[0] = -.6;
  first.buttons[7] = { value: .9 };
  first.buttons[2] = { pressed: true };
  second.axes[0] = 1;
  second.buttons[0] = { pressed: true };
  second.buttons[1] = { value: 1 };
  const [a, b] = poll(2);
  assert.ok(Math.abs(a.move + .5) < .001 && a.fire);
  assert.deepEqual(b, { move: 1, fire: true });
  assert.deepEqual(actions, [
    ['left', 0], ['fire', 0], ['next', 0], ['right', 1], ['fire', 1], ['next', 1],
  ]);
  first.connected = false;
  assert.deepEqual(poll(2), [idle, b]);
  assert.equal(actions.length, 6);
  assert.deepEqual(poll(1), [b, idle]);
  const third = pad(7);
  third.buttons[14] = { value: 1 };
  pads.push(third);
  assert.deepEqual(poll(2), [{ move: -1, fire: false }, b]);
});

test('menu changes consume concurrent confirms and require a fresh press', () => {
  const { pads, poll, actions } = rig((name, input) => {
    if (name === 'fire') input.reset();
  });
  pads.push(pad(0), pad(1));
  for (const p of pads) p.buttons[0] = { pressed: true };
  assert.deepEqual(poll(2), [idle, idle]);
  assert.deepEqual(poll(2), [idle, idle]);
  assert.deepEqual(actions, [['fire', 0]]);
  for (const p of pads) p.buttons = [];
  poll(2);
  pads[1].buttons[0] = { pressed: true };
  poll(2);
  assert.deepEqual(actions.at(-1), ['fire', 1]);
});

test('stick jitter does not scroll lists, and a blocked API leaves keyboard usable', () => {
  const { pads, poll, actions, win, down } = rig();
  pads.push(pad(1));
  for (const y of [.1, .7, .55, .62, .4, .2, .7]) {
    pads[0].axes[1] = y;
    poll();
  }
  assert.deepEqual(actions, [['down', 0], ['down', 0]]);
  win.navigator.getGamepads = () => { throw new Error('blocked'); };
  down('Space');
  assert.equal(poll()[0].fire, true);
});
