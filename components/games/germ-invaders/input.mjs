// The cabinet exposes forwarded controls through the same Gamepad API as
// browsers. Reading both the API and the frame's messages would double-tap.
const keyboard = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  Space: 'fire', KeyZ: 'fire', ControlLeft: 'fire', KeyX: 'next', AltLeft: 'next',
  Digit1: 'tool0', Digit2: 'tool1', Digit3: 'tool2',
  KeyA: 'left', KeyD: 'right', KeyF: 'fire', KeyG: 'next',
  Enter: 'start', NumpadEnter: 'start', KeyP: 'pause', Escape: 'back', KeyM: 'mute',
};
const playerTwo = new Set(['KeyA', 'KeyD', 'KeyF', 'KeyG']);

function keyCode(e) {
  if (e.code && e.code !== 'Unidentified') return e.code;
  if (e.key === ' ') return 'Space';
  if (/^[A-Za-z]$/.test(e.key)) return 'Key' + e.key.toUpperCase();
  if (/^[1-3]$/.test(e.key)) return 'Digit' + e.key;
  return e.key;
}

function readPad(pad, previous) {
  const pressed = i => {
    const b = pad.buttons?.[i];
    return !!b?.pressed || (b?.value ?? b) > .5;
  };
  const standard = pad.mapping === 'standard';
  const x = pad.axes?.[0] || 0, y = pad.axes?.[1] || 0;
  // Use different press and release thresholds so a wobbly stick doesn't
  // repeatedly step through the menu or switch tools.
  const tilt = (dir, axis) => axis > (previous?.[dir] ? .32 : .58);
  const dpad = Number(pressed(15)) - Number(pressed(14));
  const move = dpad || Math.sign(x) * Math.min(1, Math.max(0, Math.abs(x) - .2) / .8);
  return {
    move,
    left: dpad < 0 || tilt('left', -x), right: dpad > 0 || tilt('right', x),
    up: pressed(12) || tilt('up', -y), down: pressed(13) || tilt('down', y),
    fire: pressed(0) || (standard && pressed(7)),
    next: standard ? pressed(2) || pressed(5) : pressed(1),
    prev: standard ? pressed(4) : pressed(2),
    start: pressed(9), back: pressed(8) || (standard && pressed(1)),
  };
}

export function createInput(win, action) {
  const held = new Set(), taps = new Set(), seats = new Map();
  let tabbing = false, generation = 0;
  function down(e) {
    const key = keyCode(e);
    if (key === 'Tab') { tabbing = true; return; }
    if (e.isComposing || e.defaultPrevented || e.metaKey ||
        e.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
    // MAME-style keyboard encoders send Ctrl / Alt together with the arrows.
    if ((e.altKey || e.ctrlKey) && !/^(ControlLeft|AltLeft|Arrow\w+|Space)$/.test(key)) return;
    if (tabbing && ['Space', 'Enter', 'NumpadEnter'].includes(key) &&
        e.target?.closest?.('button,a[href]')) {
      if (e.repeat) e.preventDefault();
      return;
    }
    const name = keyboard[key];
    if (name) e.preventDefault();
    if (e.repeat || held.has(key)) return;
    if (/^Key[A-Z]$/.test(key) && action('letter' + key[3], 0) === true) return;
    if (!name) return;
    held.add(key);
    taps.add(key); // preserve taps shorter than one simulation frame
    action(name, playerTwo.has(key) ? 1 : 0);
  }
  function up(e) { held.delete(keyCode(e)); }
  function point() { tabbing = false; }
  function reset() {
    held.clear();
    taps.clear();
    generation++;
    for (const seat of seats.values()) seat.wait = true;
  }
  function poll(count = 1) {
    const idle = () => [{ move: 0, fire: false }, { move: 0, fire: false }];
    const state = idle();
    const epoch = generation;
    let pads = [];
    try {
      pads = Array.from(win.navigator.getGamepads?.() ?? []).filter(p => p && p.connected !== false);
    } catch { /* A blocked Gamepad API must leave keyboard and touch usable. */ }
    for (const index of seats.keys()) {
      if (!pads.some(p => p.index === index)) seats.delete(index);
    }
    // Assign seats before dispatching an action. A reset on the first pad's
    // confirm must also consume a second pad's simultaneous confirm.
    for (const pad of pads) {
      if (!seats.has(pad.index)) {
        const player = [0, 1].find(i => ![...seats.values()].some(s => s.player === i));
        if (player === undefined) break;
        seats.set(pad.index, { player });
      }
    }
    for (const pad of pads) {
      const seat = seats.get(pad.index);
      if (!seat) continue;
      const previous = seat.last;
      const now = seat.last = readPad(pad, previous);
      if (seat.wait) {
        seat.wait = Object.values(now).some(v => v === true);
        if (seat.wait) continue;
      }
      const player = count === 1 ? 0 : seat.player;
      if (Math.abs(now.move) > Math.abs(state[player].move)) state[player].move = now.move;
      state[player].fire ||= now.fire;
      for (const key in now) {
        if (now[key] !== true || previous?.[key]) continue;
        action(key, player);
        if (epoch !== generation) return idle(); // menu or lifecycle transition
      }
    }
    const on = key => held.has(key) || taps.has(key);
    state[0].move = Number(on('ArrowRight')) - Number(on('ArrowLeft')) || state[0].move;
    state[0].fire ||= on('Space') || on('ControlLeft') || on('KeyZ');
    if (count === 2) {
      state[1].move = Number(on('KeyD')) - Number(on('KeyA')) || state[1].move;
      state[1].fire ||= on('KeyF');
    }
    taps.clear();
    return state;
  }
  const listeners = { keydown: down, keyup: up, pointerdown: point, blur: reset };
  for (const [type, fn] of Object.entries(listeners)) win.addEventListener(type, fn);
  function destroy() {
    reset();
    for (const [type, fn] of Object.entries(listeners)) win.removeEventListener(type, fn);
  }
  return { poll, reset, destroy };
}
