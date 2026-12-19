import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

// Test the controls actually embedded in the published, self-contained game.
const htmlPath = process.argv[2] ?? process.env.STREET_SHIFT_HTML ??
  new URL('../public/games/street-shift/index.html', import.meta.url);
const html = readFileSync(htmlPath, 'utf8');

function between(source, start, end) {
  const first = source.indexOf(start);
  assert.notEqual(first, -1, 'Expected game build marker: ' + start);
  const last = source.indexOf(end, first + start.length);
  assert.notEqual(last, -1, 'Expected game build marker: ' + end);
  return source.slice(first, last);
}

const readerCode = between(html, 'var Hg=Object.freeze({steer:', 'function f$(e)');
const menuCode = between(html, 'var BnA=[["back"', 'function fnA(');
const hudStart = html.includes('function KXA(') ? 'function KXA(' : 'function cgA(';
const hudCode = between(html, hudStart, 'function CgA(');
const helicopterCode = between(html, 'var ZYA={', 'function qYA(');

function controller() {
  return {
    id: 'Test standard gamepad', index: 0, mapping: 'standard', connected: true,
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false })),
  };
}

function press(pad, button, value) {
  pad.buttons[button] = { value, pressed: value >= 0.5 };
}

test('held triggers are continuous pedals, including with overlapping saved actions', () => {
  const { reader, menu } = runInNewContext(readerCode + menuCode + ';({reader:Ar(),menu:$u()})');
  const pad = controller();
  const mapping = { pause: 7, reset: 6, view: 7, help: 6 };
  const actions = ['pause', 'reset', 'walk', 'view', 'help', 'slow', 'tool',
    'lights', 'siren', 'tone', 'center', 'brake', 'handbrake', 'rearView'];
  const poll = () => reader.read([pad], mapping);
  assert.equal(poll().ready, true);
  menu.read(pad, 0, false);
  for (const [button, pedal, opposite] of [[7, 'gas', 'reverse'], [6, 'reverse', 'gas']]) {
    press(pad, button, 0.7);
    for (let frame = 1; frame <= 120; frame++) {
      const input = poll();
      assert.ok(input[pedal] > 0 && input[pedal] < 1, pedal + ' keeps analog pressure');
      assert.equal(input[opposite], 0);
      for (const action of actions) assert.equal(input[action], false, action + ' on ' + pedal);
      assert.equal(menu.read(pad, frame * 17, false), undefined);
    }
    press(pad, button, 0);
    assert.equal(poll()[pedal], 0);
  }
  // A normal Back press should still navigate the menu.
  press(pad, 1, 1);
  assert.equal(menu.read(pad, 2500, false), 'back');
});

test('a duplicate brake or reverse binding cannot cancel the accelerator', () => {
  for (const mapping of [{ brake: 7 }, { reverse: 7 }]) {
    const reader = runInNewContext(readerCode + ';Ar()');
    const pad = controller();
    reader.read([pad], mapping);
    press(pad, 7, 1);
    const input = reader.read([pad], mapping);
    assert.equal(input.gas, 1);
    assert.equal(input.brake, false);
    assert.equal(input.reverse, 0);
  }
});

test('pedal collision repair preserves intentional swaps and a shared two-way axis', () => {
  const resolve = runInNewContext(readerCode + ';(mapping)=>[IE(mapping,"gas"),IE(mapping,"reverse"),IE(mapping,"brake")]');
  for (const [mapping, expected] of [
    [{ reverse: 7 }, [7, 6, 0]], [{ brake: 7 }, [7, 6, 0]], [{ gas: 6 }, [7, 6, 0]],
    [{ gas: 6, reverse: 7 }, [6, 7, 0]],
    [{ gas: -2, reverse: -102 }, [-2, -102, 0]], [{ gas: -2, reverse: -2 }, [-2, 6, 0]],
    [{ gas: 3, reverse: 3, brake: 6 }, [3, null, 6]], [{ gas: null }, [null, 6, 0]],
  ]) assert.deepEqual([...resolve(mapping)], expected);
});

test('pressing either pedal keeps the visible touch controls in place', () => {
  const classes = new Set();
  const listeners = new Map();
  const win = {
    document: { body: { classList: { toggle(name, enabled) {
      if (enabled) classes.add(name);
      else classes.delete(name);
    } } } },
    addEventListener(event, listener) { listeners.set(event, listener); },
  };
  const { reader, hud } = runInNewContext(
    readerCode + hudCode + ';({reader:Ar(),hud:cgA(win,()=>{})})', { win },
  );
  const pad = controller();
  reader.read([pad]);
  for (const button of [7, 6]) {
    press(pad, button, 1);
    for (let frame = 0; frame < 30; frame++) {
      reader.read([pad]);
      assert.equal(classes.has('controller-view'), false);
    }
    press(pad, button, 0);
    reader.read([pad]);
  }
  hud.toggle();
  assert.equal(classes.has('controller-view'), true);
  listeners.get('pointerdown')({ pointerType: 'touch' });
  assert.equal(classes.has('controller-view'), false);
});

test('helicopter R2 climbs and L2 descends without leaving the scene', () => {
  const pad = controller();
  const window = { navigator: { getGamepads: () => [pad] } };
  const flight = runInNewContext(readerCode + helicopterCode + ';PoA({x:0,y:0})', { window });
  flight.poll('air', 1 / 60);
  for (const [button, key] of [[7, 'q'], [6, 'a']]) {
    press(pad, button, 1);
    assert.equal(flight.poll('air', 1 / 60), undefined);
    assert.deepEqual([...flight.held], [key]);
    press(pad, button, 0);
    flight.poll('air', 1 / 60);
    assert.equal(flight.held.size, 0);
  }
});

test('drone triggers command lift independently of camera tilt', () => {
  const drone = between(html, 'function cA(fA){let dA=u.read(navigator.getGamepads', 'function rA(){if(!O)');
  // These two expressions feed camera tilt and the flight simulator respectively.
  const tilt = between(drone, 'let HA=wA(', ';HA&&V(').slice('let HA='.length);
  const lift = between(drone, ',lift:wA(', ',brake:h.has(').slice(',lift:'.length);
  function controls(gas, reverse, forward) {
    return runInNewContext('[(' + lift + '),(' + tilt + ')]', {
      QA: { gas, reverse, forward }, wA: () => 0, d: [[0, 0], [0, 0]],
    });
  }
  for (const [r2, l2, stick, expected] of [
    [0.7, 0, 0, [0.7, 0]], [0, 0.5, 0, [-0.5, 0]], [0, 0, 0.6, [0, 0.6]],
  ]) assert.deepEqual([...controls(r2, l2, stick)], expected);
});

test('touch pedals track the live finger across viewport resize and release on actual interruption', () => {
  function eventTarget() {
    const listeners = new Map();
    return {
      addEventListener(type, handler) { listeners.set(type, handler); },
      emit(type, props = {}) { listeners.get(type)?.({ type, ...props }); },
    };
  }
  let width = 300;
  let captureImmediately = true;
  const window = eventTarget();
  const document = { ...eventTarget(), defaultView: window };
  const rect = (left, right) => ({left, right, width: right - left, top: 0, height: 60});
  function controls(keys) {
    const captured = new Set();
    const buttons = keys.map((key, index) => ({
      dataset: {key},
      closest() { return this; },
      getBoundingClientRect: () => rect(index * width / keys.length, (index + 1) * width / keys.length),
    }));
    return {
      ownerDocument: document, buttons, captured,
      getBoundingClientRect: () => rect(0, width),
      querySelector: selector => buttons.find(b => selector === '[data-key=' + b.dataset.key + ']'),
      contains(target) { return target === this || buttons.includes(target); },
      hasPointerCapture: id => captured.has(id),
      setPointerCapture(id) { if (captureImmediately) captured.add(id); },
      releasePointerCapture(id) { captured.delete(id); },
    };
  }
  const steering = controls(['left', 'right']);
  const pedals = controls(['reverse', 'brake', 'gas']);
  const gas = pedals.buttons[2];
  const source = between(html, 'function doA(', 'var $YA=');
  const input = runInNewContext(source + ';poA(steering,pedals,{offsetWidth:10},()=>{})',
    {steering, pedals});
  const touch = (x, extra = {}) => ({
    pointerId: 4, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1,
    target: gas, clientX: x, clientY: 30, preventDefault() {}, ...extra,
  });
  const finger = x => ({identifier: 19, target: gas, clientX: x, clientY: 30});
  const down = () => {
    const x = width - 20;
    pedals.onpointerdown(touch(x));
    window.emit('touchstart', {touches: [finger(x)]});
    assert.equal(input.read().live.buttons.has('gas'), true);
  };
  const stopped = () => {
    const { live, tap } = input.read();
    assert.equal(live.buttons.size, 0);
    assert.equal(tap, null);
  };

  // A pending pointer capture and buttons=0 can coexist with an active touch.
  captureImmediately = false;
  down();
  width = 420;
  window.emit('resize');
  assert.equal(input.read().live.buttons.has('gas'), true);
  pedals.onpointermove(touch(395, {button: -1, buttons: 0}));
  window.emit('touchmove', {touches: [finger(395)]});
  assert.equal(input.read().live.buttons.has('gas'), true);
  window.emit('touchend', {touches: [], changedTouches: [finger(395)]});
  stopped();

  down();
  window.emit('pointermove', touch(width + 40, {target: document, buttons: 0}));
  stopped();

  captureImmediately = true;
  for (const release of [
    () => window.emit('pointerup', touch(width - 20, {buttons: 0})),
    () => window.emit('pointercancel', touch(width - 20)),
    () => window.emit('lostpointercapture', touch(width - 20, {target: pedals})),
    () => pedals.captured.clear(), // Previously granted capture is gone before the next poll.
    () => window.emit('touchcancel', {touches: [], changedTouches: [finger(width - 20)]}),
    () => window.emit('blur'),
  ]) {
    down();
    release();
    stopped();
  }
});

// Exercise the shipped reader, touch/keyboard mixer, and complete vehicle physics step.
// Start immediately after the reset function so closure state for the brake is included.
const resetEnd = 'B.resetCount++,B.trail=[[f.x,f.z]],F(!0),m()}';
const vehicleCode = [
  readerCode,
  between(html, 'function dK(', 'function doA('),
  between(html, 'function up(e,A,t,n,o,f,g)', 'function poA('),
  between(html, 'var N4=(e,A,t)=>Math.min(t,Math.max(A,e)),Tc=', 'function op(e)'),
  between(html, resetEnd, 'return H(-1),{state:B,clearance:A,').slice(resetEnd.length),
  ';({ reader: Ar(), mix: up, step: G })',
].join('\n');

function vehicle(sport) {
  const state = {
    speed: 0, steer: 0, throttle: 0, slip: 0,
    odometer: 0, wheels: 0, distance: 0, trail: [[0, 0]],
  };
  // The compiled names are the surrounding road scene. Use a flat, unobstructed
  // road with no mission, route, or HUD, so nothing else can brake the vehicle.
  const { reader, mix, step } = runInNewContext(vehicleCode, {
    B: state, f: { x: 0, z: 0, yaw: 0 }, g: { id: 'M3935', stopping: 1, power: 1, axle: 3.2, rear: 1.5 },
    A: { blocked: () => false }, x1A: () => 0, OtA: () => null, F() {}, m() {},
    C: 0, c: 0, v: 0, D: 0, u: false, h: false, E: null,
  });
  const pad = {
    id: 'Xbox test controller', mapping: 'standard', index: 0, connected: true,
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false })),
  };
  assert.equal(reader.read([pad]).ready, true);

  function drive(frames, rt, lt, { touch = [], keys = [], skipPhysics = false } = {}) {
    pad.buttons[7] = { value: rt, pressed: rt >= 0.5 };
    pad.buttons[6] = { value: lt, pressed: lt >= 0.5 };
    for (let i = 0; i < frames; i++) {
      const controls = mix({ buttons: new Set(touch), steer: null }, keys,
        reader.read([pad]), 0, false, { sensitivity: 1, easy: true, sport });
      if (!skipPhysics) step(1 / 60, controls);
    }
    return state.speed;
  }
  return { state, drive };
}

for (const sport of [false, true]) {
  const mode = sport ? 'sport' : 'standard';
  test(mode + ' road driving brakes through zero and reverses on a fresh LT press', () => {
    const { state, drive } = vehicle(sport);
    assert.ok(drive(100, 1, 0) > 0);
    const coasting = drive(7, 0, 0);
    assert.ok(drive(1, 0, 0.65) < coasting);
    assert.equal(drive(400, 0, 0.65), 0, 'partial braking pressure holds the stopped vehicle');
    assert.equal(state.brake, true);
    assert.equal(drive(120, 0, 1), 0, 'increasing pressure on the same press must not reverse');
    drive(1, 0, 0, { skipPhysics: true }); // The game may skip physics while stopped.
    assert.ok(drive(120, 0, 1) < 0, 'fresh LT from rest reverses');
    assert.ok(drive(250, 1, 0) > 0, 'RT recovers from reverse and drives forward');
  });

  test(mode + ' road driving retains proportional braking and explicit reverse controls', () => {
    const light = vehicle(sport), hard = vehicle(sport);
    light.state.speed = hard.state.speed = 8;
    assert.ok(light.drive(10, 0, 0.45) > hard.drive(10, 0, 1));
    for (const source of ['touch', 'keys']) {
      const { state, drive } = vehicle(sport);
      state.speed = 4;
      assert.ok(drive(180, 0, 0, { [source]: ['reverse'] }) < 0, source + ' can request reverse');
      const mixed = vehicle(sport);
      mixed.state.speed = 4;
      assert.equal(mixed.drive(150, 0, 1), 0);
      assert.ok(mixed.drive(100, 0, 1, { [source]: ['reverse'] }) < 0);
    }
  });
}
