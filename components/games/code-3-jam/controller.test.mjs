import assert from 'node:assert/strict';
import test from 'node:test';
import { activePad, clearInputs, pads, poll, sample, sampled } from './input.js';
import { newMatch, step } from './sim.js';

function xbox() {
  return {
    id: 'Xbox Wireless Controller',
    mapping: 'standard',
    connected: true,
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  };
}
function rig() {
  const pad = xbox();
  const list = [pad];
  const events = [];
  const emit = (name) => events.push(name);
  const scan = (mode = 'play', now = 0) =>
    poll(list, mode === 'play', emit, () => emit('back'), mode, now);
  poll([], false, emit, emit, 'menu', 0);
  clearInputs();
  return { pad, list, events, scan, read: () => sample(3, list) };
}

test('radial dead zone preserves direction and saturates without diagonal overspeed', () => {
  const { pad, read } = rig();
  pad.axes = [0.12, -0.12];
  assert.equal(read().x, 0);
  assert.equal(read().z, 0);
  pad.axes = [0.2, -0.8];
  assert.ok(read().x > 0 && read().z < 0);
  assert.ok(Math.abs(read().x / read().z + 0.25) < 1e-6);
  pad.axes = [1, -1];
  assert.ok(Math.abs(Math.hypot(read().x, read().z) - 1) < 1e-6);
  pad.axes = [Infinity, NaN];
  assert.equal(read().x, 0);
  assert.equal(read().z, 0);
});

test('D-pad overrides drift on both axes, including opposite directions', () => {
  const { pad, read } = rig();
  pad.axes = [0.75, -0.85];
  pad.buttons[14].pressed = true;
  assert.equal(read().x, -1);
  assert.equal(read().z, 0);
  pad.buttons[13].pressed = true;
  assert.equal(read().z, 1);
  pad.buttons[15].pressed = true;
  assert.equal(read().x, 0);
});

test('A shoots or blocks, X passes or shoves, Y lobs, B/RB/RT turbo', () => {
  const { pad, read } = rig();
  for (const [i, action] of [
    [0, 'shoot'],
    [2, 'pass'],
    [3, 'oop'],
    [1, 'turbo'],
    [5, 'turbo'],
    [7, 'turbo'],
  ]) {
    pad.buttons[i].pressed = true;
    assert.equal(read()[action], true);
    pad.buttons[i].pressed = false;
    assert.equal(read()[action], false);
  }
  pad.buttons[7].value = 0.06;
  assert.equal(read().turbo, false);
  pad.buttons[7].value = 0.26;
  assert.equal(read().turbo, true);
});

test('menu confirmation never becomes a shot or blocks a held RT and movement', () => {
  const { pad, events, scan, read } = rig();
  pad.buttons[7].value = 0.67;
  pad.buttons[5].pressed = true;
  scan('menu');
  assert.equal(events.length, 0);
  pad.buttons[0].pressed = true;
  scan('menu');
  scan('menu');
  assert.equal(events.join(), 'ok');
  clearInputs();
  pad.axes[0] = 1;
  scan();
  assert.equal(read().shoot, false);
  assert.equal(read().turbo, true);
  assert.equal(read().x, 1);
  pad.buttons[0].pressed = false;
  scan();
  pad.buttons[0].pressed = true;
  scan();
  assert.equal(read().shoot, true);
});

test('Start toggles pause once per press, held movement cannot navigate pause, B only backs out in menus', () => {
  const { pad, events, scan, read } = rig();
  pad.buttons[1].pressed = true;
  pad.buttons[12].pressed = true;
  scan();
  assert.equal(read().turbo, true);
  pad.buttons[9].pressed = true;
  scan();
  clearInputs();
  scan('paused', 700);
  assert.equal(events.join(), 'back');
  pad.buttons[9].pressed = pad.buttons[12].pressed = pad.buttons[1].pressed = false;
  scan('paused');
  pad.buttons[9].pressed = true;
  scan('paused');
  scan();
  assert.equal(events.join(), 'back,back');
  pad.buttons[9].pressed = false;
  scan('menu');
  pad.buttons[1].pressed = true;
  scan('menu');
  scan('menu');
  assert.equal(events.join(), 'back,back,back');
});

test('setup repeats directions, X turns both uniforms and Menu starts once', () => {
  const { pad, scan, events } = rig();
  pad.axes = [0.8, -0.1];
  scan('setup');
  pad.axes[0] = 0.53;
  scan('setup', 100);
  scan('setup', 380);
  scan('setup', 440);
  scan('setup', 510);
  pad.axes = [0, 0];
  pad.buttons[2].pressed = true;
  scan('setup', 520);
  scan('setup', 525);
  pad.buttons[2].pressed = false;
  pad.buttons[9].pressed = true;
  scan('setup', 530);
  scan('setup', 1030);
  assert.equal(events.join(), 'Right,Right,Right,rotate,tip');
});

test('Xbox RT and A drive a complete dunk from the stick through the match simulation', () => {
  const { pad, read, scan } = rig();
  const game = newMatch(12);
  const tick = () => {
    scan();
    step(game, [read(), {}, {}, {}]);
    sampled();
  };
  pad.axes[0] = 1;
  pad.axes[1] = -0.1;
  pad.buttons[7].value = 0.8;
  for (let i = 0; i < 84; i++) tick();
  assert.ok(game.players[0].turbo < 1);
  pad.buttons[0].pressed = true;
  tick();
  assert.equal(game.players[0].action, 'dunk');
  pad.buttons[0].pressed = false;
  pad.buttons[7].value = 0;
  pad.axes = [0, 0];
  for (let i = 0; i < 46; i++) tick();
  assert.deepEqual(game.score, [2, 0]);
  assert.equal(game.players[0].stats.dunks, 1);
  assert.equal(game.event.shatter, true);
});

test('a fast RT+A press survives one high refresh frame and clears after simulation or LAN send', () => {
  const { pad, read, scan } = rig();
  pad.buttons[0].pressed = true;
  pad.buttons[7].value = 0.35;
  scan();
  pad.buttons[0].pressed = false;
  pad.buttons[7].value = 0;
  scan();
  assert.ok(read().shoot && read().turbo);
  sampled();
  assert.ok(!read().shoot && !read().turbo);
});

test('sparse slots, arcade sticks and multiple Xbox pads stay independent after hot unplug', () => {
  const { pad, list, scan } = rig();
  list.push(null, { id: 'USB stick', axes: [0, -1], buttons: [1, 0, 0, 0] }, xbox());
  scan();
  assert.equal(activePad(list), 2);
  assert.equal(sample(0, list), null);
  assert.equal(sample(1, list).shoot, false);
  assert.equal(sample(2, list).shoot, false);
  assert.equal(sample(3, list).shoot, false);
  assert.equal(sample(4, list), null);
  assert.equal(sample(5, list).shoot, true);
  assert.equal(sample(5, list).z, -1);
  list[3].buttons[2].value = 1;
  scan();
  assert.equal(activePad(list), 3);
  assert.ok(sample(6, list).pass && !sample(5, list).pass);
  pad.buttons[3].pressed = true;
  scan();
  assert.equal(activePad(list), 0);
  pad.connected = false;
  scan();
  assert.equal(sample(3, list), null);
  assert.equal(activePad(list), 2);
  list.length = 0;
  scan();
  assert.equal(activePad(list), -1);
});

test('Gamepad API disabled or unavailable leaves the game usable', () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  try {
    for (const value of [
      {},
      {
        getGamepads() {
          throw new Error('disabled');
        },
      },
    ]) {
      Object.defineProperty(globalThis, 'navigator', { configurable: true, value });
      assert.equal(pads().length, 0);
    }
  } finally {
    if (prior) Object.defineProperty(globalThis, 'navigator', prior);
    else delete globalThis.navigator;
  }
});

test('Xbox Y opens and closes the lineup, X rotates, and the same buttons work after tip-off', () => {
  const { scan, pad, events, read } = rig();
  pad.buttons[3].pressed = true;
  scan('setup');
  scan('roster');
  pad.buttons[3].pressed = false;
  scan('roster');
  pad.buttons[2].pressed = true;
  scan('roster');
  pad.buttons[2].pressed = false;
  scan('roster');
  pad.buttons[3].pressed = true;
  scan('roster');
  assert.deepEqual(events, ['players', 'rotate', 'players']);
  clearInputs();
  scan('play');
  assert.equal(read().oop, false);
  pad.buttons[3].pressed = false;
  scan('play');
  pad.buttons[3].pressed = true;
  scan('play');
  assert.equal(read().oop, true);
  assert.deepEqual(events, ['players', 'rotate', 'players']);
});

test('Xbox gym tour can cycle rooms, switch camera, select, accept with Start or return', () => {
  const { pad, events, scan } = rig();
  for (const i of [15, 14, 2, 0, 9, 1]) {
    pad.buttons[i].pressed = true;
    scan('tour');
    pad.buttons[i].pressed = false;
    scan('tour');
  }
  assert.deepEqual(events, ['Right', 'Left', 'rotate', 'ok', 'tip', 'back']);
});
