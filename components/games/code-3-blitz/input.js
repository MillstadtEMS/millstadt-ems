const mappings = [
  ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ShiftLeft', 'KeyJ', 'KeyK', 'KeyL', 'KeyI'],
  [
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'ShiftRight',
    'Numpad1',
    'Numpad2',
    'Numpad3',
    'Numpad5',
  ],
  ['KeyF', 'KeyH', 'KeyT', 'KeyG', 'KeyR', 'KeyV', 'KeyB', 'KeyN', 'KeyY'],
  ['Digit7', 'Digit9', 'Digit8', 'Digit0', 'Minus', 'KeyU', 'KeyO', 'KeyP', 'BracketLeft'],
];
const actions = ['a', 'b', 'c', 'd'];
export const neutral = () => ({ x: 0, y: 0, turbo: false });
export function input(menu) {
  const held = new Set(),
    pending = [{}, {}, {}, {}],
    previous = new Map();
  let touch = neutral(),
    pads = [],
    offset = 0,
    slots = 4;
  function clear() {
    held.clear();
    pointers.clear();
    touch = neutral();
    pending.forEach((v, i) => (pending[i] = {}));
  }
  const press = (i, n) => {
    if (n >= 0 && n < 4) pending[i][actions[n]] = true;
  };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')
      return;
    if (['Space', 'Enter', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.code))
      e.preventDefault();
    if (e.repeat) return;
    if (['Space', 'Enter'].includes(e.code) && e.target.closest?.('button[data-action]')) {
      e.target.closest('button').click();
      return;
    }
    held.add(e.code);
    const key = {
      ArrowDown: 'down',
      ArrowUp: 'up',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      Escape: 'back',
      Enter: 'ok',
      Space: 'ok',
    }[e.code];
    if (key) menu(key);
    else if (/^Digit[1-6]$/.test(e.code)) menu(+e.key - 1);
    mappings.forEach((keys, i) => press(i, keys.indexOf(e.code) - 5));
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', clear);
  function poll() {
    try {
      pads = Array.from(navigator.getGamepads?.() || [])
        .filter((p) => p && p.connected !== false)
        .slice(0, 4);
    } catch {
      pads = [];
    }
    for (let i = 0; i < Math.min(slots, pads.length); i++) {
      const p = pads[i],
        a = p.axes,
        states = p.buttons.map((k) => !!k?.pressed || k?.value > 0.5);
      states[12] ||= a[1] < -0.6;
      states[13] ||= a[1] > 0.6;
      states[14] ||= a[0] < -0.6;
      states[15] ||= a[0] > 0.6;
      const prev = previous.get(p.index) || [];
      states.forEach((on, k) => {
        if (!on || prev[k]) return;
        const seat = (i + offset) % slots;
        const key = { 0: 'ok', 1: 'back', 9: 'start', 12: 'up', 13: 'down', 14: 'left', 15: 'right' }[k];
        if (key) menu(key, seat);
        press(seat, k);
      });
      previous.set(p.index, states);
    }
    for (const k of previous.keys()) if (!pads.some((p) => p.index === k)) previous.delete(k);
  }
  function read(i) {
    const f = mappings[i],
      p = pads[(i + slots - offset) % slots],
      b = (j) => +(!!p?.buttons[j]?.pressed || p?.buttons[j]?.value > 0.5);
    const k = (j) => +held.has(f[j]),
      axis = (j) => (Math.abs(p?.axes[j] || 0) > 0.19 ? p.axes[j] : 0);
    const c = {
      x: k(1) - k(0) || b(15) - b(14) || axis(0),
      y: k(2) - k(3) || b(12) - b(13) || -axis(1),
      turbo: !!(k(4) || b(4) || b(5) || b(7)),
      ...pending[i],
    };
    if (i === 0) {
      c.x = touch.x || c.x;
      c.y = touch.y || c.y;
      c.turbo ||= touch.turbo;
    }
    pending[i] = {};
    return c;
  }
  const pointers = new Map();
  function handle(e) {
    const target = e.target.closest('[data-control]'),
      v = target?.dataset.control;
    if (!v) return;
    e.preventDefault();
    if (e.type === 'pointerdown') {
      target.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, v);
      if (v === 'turbo') touch.turbo = true;
      else press(0, actions.indexOf(v));
    }
    if (v === 'stick' && pointers.has(e.pointerId)) {
      const r = target.getBoundingClientRect(),
        x = ((e.clientX - r.x) / r.width) * 2 - 1,
        y = ((e.clientY - r.y) / r.height) * 2 - 1;
      const l = Math.max(1, Math.hypot(x, y));
      touch.x = x / l;
      touch.y = -y / l;
      target.firstChild.style.transform = 'translate(' + touch.x * 80 + '%,' + -touch.y * 80 + '%)';
    }
  }
  function release(e) {
    const v = pointers.get(e.pointerId);
    if (v === 'turbo') touch.turbo = false;
    if (v === 'stick') {
      touch.x = touch.y = 0;
      const stick = document.querySelector('[data-control=stick] i');
      if (stick) stick.style.transform = '';
    }
    pointers.delete(e.pointerId);
  }
  addEventListener('pointerdown', handle, { passive: false });
  addEventListener('pointermove', handle, { passive: false });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(name, release);
  return {
    poll,
    read,
    clear,
    setFirstPad(slot, count = 4) {
      offset = slot;
      slots = count;
    },
    get count() {
      return pads.length;
    },
  };
}
