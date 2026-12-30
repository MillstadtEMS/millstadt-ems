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
  held.clear();
  taps.clear();
  fingers = {};
  stickId = null;
  touch.x = touch.z = 0;
  document.querySelector('#stick i').style.transform = '';
  document.querySelectorAll('#buttons button').forEach((b) => b.classList.remove('down'));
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
function readPad(p) {
  const button = (i) => !!p.buttons[i]?.pressed || p.buttons[i]?.value > 0.45;
  const axis = (i) => (Math.abs(p.axes[i]) > 0.22 ? p.axes[i] : 0);
  return {
    x: +button(15) - button(14) || axis(0),
    z: +button(13) - button(12) || axis(1),
    shoot: button(0),
    pass: button(2),
    oop: button(3),
    turbo: button(1) || button(5) || button(7),
    pause: button(9),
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
    if (!pad) return null;
    out = readPad(pad);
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
}
let previous = '';
export function poll(list, playing, navigate, back) {
  const input = list.filter(Boolean).map(readPad);
  let command = '';
  for (const p of input) {
    command = p.pause
      ? 'pause'
      : !playing
        ? p.shoot
          ? 'ok'
          : p.turbo
            ? 'back'
            : p.z > 0.5
              ? 'Down'
              : p.z < -0.5
                ? 'Up'
                : p.x > 0.5
                  ? 'Right'
                  : p.x < -0.5
                    ? 'Left'
                    : ''
        : '';
    if (command) break;
  }
  const changed = command !== previous;
  previous = command;
  if (!changed || !command) return;
  if (command === 'pause' || command === 'back') back();
  else navigate(command);
}
