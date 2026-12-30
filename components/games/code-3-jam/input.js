// Slots can use either keyboard layout, or an independent hardware pad.
// Joysticks reporting axes or hat buttons work without a standard mapping.
const keysets = [
  ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyE', 'KeyQ', 'ShiftLeft'],
  ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'KeyK', 'KeyL', 'KeyI', 'KeyJ'],
];
const held = new Set(),
  taps = new Set();
const actions = ['shoot', 'pass', 'oop', 'turbo'];
const touch = { x: 0, z: 0 };
let fingers = {},
  stickId = null;
export function clearInputs() {
  // Block only the buttons still down at tip-off or resume. Holding a
  // direction or a trigger must never disable movement or the other buttons.
  for (const slot of slots.values()) {
    slot.blocked = slot.mask & 7;
    slot.taps = 0;
    slot.blockDirection = !!slot.direction;
  }
  held.clear();
  taps.clear();
  fingers = {};
  stickId = null;
  touch.x = touch.z = 0;
  const knob = globalThis.document?.querySelector('#stick i');
  if (knob) knob.style.transform = '';
  globalThis.document?.querySelectorAll('#buttons button').forEach((b) => b.classList.remove('down'));
}
export function listen(playing, back, navigate) {
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Escape' || (playing() && e.code === 'KeyP')) {
      e.preventDefault();
      if (!e.repeat) back();
      return;
    }
    if (!playing()) {
      if (e.target.type === 'range') {
        if (['ArrowUp', 'ArrowDown', 'Enter', 'Space'].includes(e.code)) {
          e.preventDefault();
          navigate(e.code === 'ArrowUp' ? 'Up' : 'Down');
        }
        return;
      }
      if (e.target.matches('input,select')) return;
      if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        navigate(e.key.slice(5));
      }
      if (e.key === 'Enter' && e.target === document.body) {
        e.preventDefault();
        navigate('ok');
      }
      return;
    }
    if (!keysets.some((s) => s.includes(e.code))) return;
    e.preventDefault();
    if (!e.repeat) {
      held.add(e.code);
      taps.add(e.code);
    }
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  const stick = document.querySelector('#stick');
  function drag(e) {
    if (e.pointerId !== stickId) return;
    const rect = stick.getBoundingClientRect(),
      dx = ((e.clientX - rect.left) / rect.width) * 2 - 1,
      dz = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const scale = Math.max(0.6, Math.hypot(dx, dz));
    touch.x = dx / scale;
    touch.z = dz / scale;
    stick.firstElementChild.style.transform = 'translate(' + touch.x * 53 + '%,' + touch.z * 53 + '%)';
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    stickId = e.pointerId;
    drag(e);
  };
  stick.onpointermove = drag;
  stick.onlostpointercapture = (e) => {
    if (e.pointerId === stickId) {
      stickId = null;
      touch.x = touch.z = 0;
      stick.firstElementChild.style.transform = '';
    }
  };
  for (const button of document.querySelectorAll('#buttons button')) {
    const a = button.dataset.action;
    button.onpointerdown = (e) => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      button.classList.add('down');
      fingers[a] = e.pointerId;
      taps.add(a);
    };
    button.onlostpointercapture = (e) => {
      if (fingers[a] === e.pointerId) {
        delete fingers[a];
        button.classList.remove('down');
      }
    };
  }
}
export function pads() {
  try {
    return Array.from(navigator.getGamepads?.() || []).map((p) => (p?.connected === false ? null : p));
  } catch {
    return [];
  }
}
// Track edges by physical index. The browser can reuse one live Gamepad
// object, so store scalar values instead of references to its buttons.
const slots = new Map();
let preferred = -1;
export function activePad(list) {
  if (list[preferred] && list[preferred].connected !== false) return preferred;
  return list.findIndex((p) => p && p.connected !== false);
}
function readPad(p) {
  const button = (i) => {
    const b = p.buttons?.[i];
    return !!b?.pressed || b === true || (typeof b === 'number' ? b : b?.value) >= (i === 7 ? 0.2 : 0.5);
  };
  const axis = (i) => {
    const value = p.axes?.[i];
    return Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
  };
  const left = button(14),
    right = button(15),
    up = button(12),
    down = button(13);
  let x = +right - left,
    z = +down - up;
  // D-pad overrides the whole stick vector, including drift perpendicular
  // to the requested direction. A radial dead zone preserves shallow angles.
  if (!(left || right || up || down)) {
    const a = axis(0),
      b = axis(1);
    const length = Math.hypot(a, b);
    const scale = length <= 0.18 ? 0 : Math.min(1, (length - 0.18) / 0.78) / length;
    x = scale ? a * scale : 0;
    z = scale ? b * scale : 0;
  }
  const cancel = button(1);
  return {
    x,
    z,
    shoot: button(0),
    pass: button(2),
    oop: button(3),
    turbo: cancel || button(5) || button(7),
    pause: button(9),
    cancel,
  };
}
export function sample(device, padList, withTouch = false) {
  if (!device) return null;
  let out;
  if (device <= 2) {
    const keys = keysets[device - 1],
      key = (i) => held.has(keys[i]) || taps.has(keys[i]);
    out = { x: +key(3) - key(1), z: +key(2) - key(0) };
    actions.forEach((a, i) => (out[a] = key(4 + i)));
  } else {
    const pad = padList[device - 3];
    if (!pad || pad.connected === false) return null;
    const p = readPad(pad);
    out = { x: p.x, z: p.z, shoot: p.shoot, pass: p.pass, oop: p.oop, turbo: p.turbo, pause: p.pause };
    const slot = slots.get(device - 3);
    if (slot && slot.id === pad.id) {
      actions.forEach((action, i) => {
        const bit = 1 << i;
        out[action] = !(slot.blocked & bit) && (out[action] || !!(slot.taps & bit));
      });
    }
  }
  if (withTouch) {
    if (touch.x || touch.z) {
      out.x = touch.x;
      out.z = touch.z;
    }
    actions.forEach((a) => (out[a] ||= taps.has(a) || a in fingers));
  }
  return out;
}
export function sampled() {
  taps.clear();
  for (const slot of slots.values()) slot.taps = 0;
}
function direction(p, previous) {
  const x = Math.abs(p.x),
    z = Math.abs(p.z);
  const horizontal = previous === 'Left' || previous === 'Right';
  const bias = !previous ? 0 : horizontal ? 0.12 : -0.12;
  if (Math.max(x, z) < (previous ? 0.31 : 0.5)) return '';
  if (x + bias > z) return p.x > 0 ? 'Right' : 'Left';
  return p.z > 0 ? 'Down' : 'Up';
}
export function poll(list, playing, navigate, back, mode = '', now = performance.now()) {
  for (const [i, slot] of slots) {
    if (!list[i] || list[i].connected === false || list[i].id !== slot.id) {
      slots.delete(i);
      if (preferred === i) preferred = -1;
    }
  }
  const previous = preferred;
  let command = '',
    source = -1,
    best = 0;
  for (let i = 0; i < list.length; i++) {
    const pad = list[i];
    if (!pad || pad.connected === false) continue;
    let slot = slots.get(i);
    if (!slot) {
      slot = { id: pad.id, mask: 0, taps: 0, blocked: 0, direction: '', repeat: 0, moving: false };
      slots.set(i, slot);
    }
    const p = readPad(pad);
    const mask = +p.shoot | (+p.pass << 1) | (+p.oop << 2) | (+p.turbo << 3);
    const rising = mask & ~slot.mask;
    const pressedStart = p.pause && !slot.pause;
    const pressedBack = p.cancel && !slot.cancel;
    const moving = Math.hypot(p.x, p.z) > 0.12;
    const strength =
      rising || pressedStart || pressedBack ? 3 : moving && !slot.moving ? 2 : moving || mask ? 1 : 0;
    if (strength > best || (strength === best && previous === i)) {
      preferred = i;
      best = strength;
    }
    slot.moving = moving;
    slot.mask = mask;
    slot.pause = p.pause;
    slot.cancel = p.cancel;
    slot.blocked &= mask;
    if (playing) {
      // Retain sub-tick taps at display rates above 60 Hz, including RT+A.
      slot.taps |= rising & ~slot.blocked;
    } else {
      slot.blocked = mask & 7;
      slot.taps = 0;
    }
    let next = '';
    if (pressedStart) next = playing || mode === 'paused' ? 'back' : mode === 'setup' || mode === 'tour' ? 'tip' : 'ok';
    else if (!playing && (mode === 'setup' || mode === 'roster' || mode === 'tour') && rising & 2) next = 'rotate';
    else if (!playing && (mode === 'setup' || mode === 'roster') && rising & 4) next = 'players';
    else if (!playing && pressedBack) next = 'back';
    else if (!playing && rising & 1) next = 'ok';

    const dir = direction(p, slot.direction);
    if (!dir) slot.blockDirection = false;
    // A player running while pressing Start must land on Resume. Wait for
    // neutral before reusing that held direction to move the focus.
    if (playing && dir) slot.blockDirection = true;
    if (!playing && !slot.blockDirection && dir && (dir !== slot.direction || now >= slot.repeat)) {
      if (!next) next = dir;
      slot.repeat = now + (dir !== slot.direction ? 365 : 120);
    }
    slot.direction = dir;
    if (next && (!command || next === 'back' || (next === 'ok' && command !== 'back'))) {
      command = next;
      source = i;
    }
  }
  if (!command) return;
  preferred = source;
  if (command === 'back') back();
  else navigate(command);
}
