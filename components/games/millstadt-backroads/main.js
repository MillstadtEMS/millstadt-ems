import { readPad, direction, trickName } from './tricks.js';
import { createScene } from './scene.js';
import { Ride, dt, length, at, jumps, clip, assist, curvature } from './ride.js';
import { Motor } from './motor.js';
import resources from './assets.js';

const $ = (id) => document.getElementById(id),
  show = (el, on) => (el.hidden = !on);
const key = 'millstadt-backroads-v1';
const prefs = { best: 0, paint: 0, mute: false, music: true, assist: true };
try {
  const old = JSON.parse(localStorage.getItem(key) || '{}');
  for (const name of ['mute', 'music', 'assist']) if (typeof old[name] === 'boolean') prefs[name] = old[name];
  if (Number.isInteger(old.paint) && old.paint >= 0 && old.paint < 4) prefs.paint = old.paint;
  if (Number.isFinite(old.best) && old.best > 0) prefs.best = old.best;
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch {}
}
const r = new Ride(prefs.best),
  engine = new Motor(),
  keys = new Set(),
  touches = new Map();
let mode = 'home',
  scene,
  started = false,
  disposed = false,
  active = true;
let last = 0,
  clock = 0,
  raf = 0,
  gas = 0,
  impact = 0,
  ready = false;
let musicURL,
  theme,
  was = [],
  connected = false,
  lastControl = 'keys';
const swatches = [...document.querySelectorAll('.swatch')];
function livery(index) {
  prefs.paint = index;
  save();
  swatches.forEach((el, i) => el.setAttribute('aria-pressed', String(i === index)));
  scene?.setLivery(index);
}
swatches.forEach((el, i) => (el.onclick = () => livery(i)));
function sound() {
  $('audio').classList.toggle('off', prefs.mute);
  $('audio').setAttribute('aria-label', prefs.mute ? 'Turn sound on' : 'Mute sound');
  $('music').textContent = prefs.music ? 'Music on' : 'Music off';
  if (!theme) return;
  theme.volume = mode === 'home' ? 0.45 : 0.15;
  if (active && !document.hidden && prefs.music && !prefs.mute && (mode === 'home' || mode === 'ride'))
    theme.play().catch(() => {});
  else theme.pause();
}
function unlock() {
  if (!ready || disposed) return;
  try {
    engine.start();
  } catch {}
  if (!theme) {
    musicURL = URL.createObjectURL(new Blob([resources.song], { type: 'audio/mpeg' }));
    theme = new Audio(musicURL);
    theme.loop = true;
  }
  sound();
}
$('audio').onclick = () => {
  prefs.mute = !prefs.mute;
  save();
  unlock();
  sound();
};
$('music').onclick = () => {
  prefs.music = !prefs.music;
  save();
  sound();
};
function assistance() {
  $('assist').textContent = 'Steering assist ' + (prefs.assist ? 'on' : 'off');
}
$('assist').onclick = () => {
  prefs.assist = !prefs.assist;
  save();
  assistance();
};
function release() {
  keys.clear();
  touches.clear();
  gas = 0;
  document.querySelectorAll('#touch button').forEach((b) => b.classList.remove('down'));
}
function setMode(next) {
  mode = next;
  release();
  clock = 0;
  last = 0;
  show($('home'), mode === 'home');
  show($('hud'), mode === 'ride');
  show($('overlay'), mode === 'pause' || mode === 'help');
  show($('restart'), mode === 'pause');
  show($('garage'), mode === 'pause');
  $('panelTitle').textContent = mode === 'help' ? 'How to ride' : 'Ride paused';
  $('resume').textContent = mode === 'help' ? 'Back' : 'Resume';
  document.body.dataset.mode = mode;
  document.activeElement?.blur();
  if (mode === 'home') {
    r.reset();
    started = false;
  }
  if (mode !== 'ride') engine.tick(0.016, 1600, 0, 0, true, 0, 0, false, true);
  sound();
}
function ride() {
  if (!ready || disposed) return;
  r.reset();
  started = false;
  setMode('ride');
  unlock();
  hud();
}
function pause() {
  if (mode === 'ride') setMode('pause');
  else if (mode === 'pause') {
    setMode('ride');
    unlock();
  } else if (mode === 'help') setMode('home');
}
function dispose() {
  if (disposed) return;
  disposed = true;
  cancelAnimationFrame(raf);
  release();
  engine.stop();
  theme?.pause();
  scene?.dispose();
  if (musicURL) URL.revokeObjectURL(musicURL);
}
function exit() {
  if (window.parent !== window) window.parent.postMessage('district39:exit', '*');
  else {
    // The standalone document runs outside the Next.js router. Native builds replace this branch.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.assign('/games');
  }
}
window.district39Back = () => {
  if (mode === 'home' || !ready) exit();
  else pause();
  return true;
};
$('exit').onclick = $('noGLexit').onclick = exit;
$('ride').onclick = $('restart').onclick = ride;
$('help').onclick = () => setMode('help');
$('garage').onclick = () => setMode('home');
$('resume').onclick = $('pause').onclick = pause;
function sleep() {
  if (mode === 'ride') pause();
  release();
  was = [];
  last = 0;
  sound();
  engine.tick(0.016, 1600, 0, 0, true, 0, 0, false, true);
}
addEventListener('district39lifecycle', (e) => {
  active = e.detail?.active !== false;
  if (!active) sleep();
  else sound();
});
addEventListener('district39arcadeexit', dispose);
addEventListener('pagehide', (e) => {
  if (e.persisted) sleep();
  else dispose();
});
addEventListener('blur', sleep);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sleep();
  else sound();
});
const codes = [
  'KeyA',
  'KeyD',
  'KeyW',
  'KeyS',
  'KeyX',
  'KeyR',
  'Digit1',
  'Digit2',
  'Digit3',
  'Digit4',
  'Digit5',
  'KeyQ',
  'KeyE',
  'KeyF',
  'KeyV',
  'KeyP',
  'KeyI',
  'KeyK',
  'Escape',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Space',
  'ControlLeft',
  'ShiftLeft',
  'Enter',
];
addEventListener('keydown', (e) => {
  if (!codes.includes(e.code) || e.metaKey || !active) return;
  lastControl = 'keys';
  if ((e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName === 'BUTTON') return;
  e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    pause();
    return;
  }
  if (mode === 'home') {
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft')
      livery((prefs.paint + (e.code === 'ArrowLeft' ? 3 : 1)) % 4);
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') ride();
  } else if (mode === 'ride' && e.code === 'KeyR') ride();
  else if ((mode === 'pause' || mode === 'help') && e.code === 'Enter') pause();
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    e.preventDefault();
    if (mode !== 'ride') return;
    lastControl = 'touch';
    b.setPointerCapture(e.pointerId);
    b.classList.add('down');
    touches.set(e.pointerId, {
      key: b.dataset.key === 'Space' && !r.grounded ? 'KeyX' : b.dataset.key,
      x: e.clientX,
      y: e.clientY,
      move: '',
    });
  };
  b.onpointermove = (e) => {
    const t = touches.get(e.pointerId);
    if (t?.key === 'KeyX') t.move = direction((e.clientX - t.x) / 48, (e.clientY - t.y) / 48);
  };
  b.onlostpointercapture =
    b.onpointerup =
    b.onpointercancel =
      (e) => {
        touches.delete(e.pointerId);
        b.classList.remove('down');
      };
}
function down(...names) {
  return names.some((x) => keys.has(x) || [...touches.values()].some((t) => t.key === x));
}
function input() {
  let pad;
  try {
    pad = Array.from(navigator.getGamepads?.() || []).find((p) => p && p.connected !== false);
  } catch {}
  const padState = readPad(pad),
    held = padState.held,
    tap = (i) => held[i] && !was[i];
  if (connected && !pad && lastControl === 'pad' && mode === 'ride') pause();
  if (pad && (!connected || held.some(Boolean) || padState.move || Math.abs(padState.steer) > 0.1))
    lastControl = 'pad';
  if (connected !== !!pad) {
    connected = !!pad;
    show($('controller'), connected);
  }
  if (mode === 'home') {
    if (tap(14) || tap(15)) livery((prefs.paint + (tap(14) ? 3 : 1)) % 4);
    if (tap(0) || tap(9)) ride();
    else if (tap(2)) setMode('help');
    else if (tap(1)) exit();
  } else if (tap(9) || ((mode === 'pause' || mode === 'help') && (tap(0) || tap(1)))) pause();
  else if (mode === 'pause' && tap(3)) setMode('home');
  else if (mode === 'ride' && tap(3)) ride();
  was = held;
  const forward = down('KeyW', 'ArrowUp'),
    braking = down('KeyS', 'ArrowDown');
  const dx = +down('KeyD', 'ArrowRight') - +down('KeyA', 'ArrowLeft');
  const move =
    ['nohander', 'superman', 'can', 'heel', 'onehand'].find((_, i) => down('Digit' + (i + 1))) ||
    [...touches.values()].find((t) => t.move)?.move ||
    padState.move ||
    (down('KeyX') ? direction(dx, +down('ArrowDown') - +down('ArrowUp')) || 'nohander' : '');
  const spin =
    padState.spin ||
    (down('KeyQ')
      ? 'left360'
      : down('KeyE')
        ? 'right360'
        : down('KeyF')
          ? 'backflip'
          : down('KeyV')
            ? 'frontflip'
            : '');
  const posing = !r.grounded && (held[2] || held[4] || down('KeyX'));
  return {
    gas: Math.max(+forward, padState.gas),
    brake: Math.max(+braking, padState.brake),
    steer: posing ? 0 : clip(padState.steer + dx, -1, 1),
    pitch: posing ? 0 : clip(padState.pitch + down('KeyK') - down('KeyI'), -1, 1),
    move,
    spin,
    tuck: down('Space') || held[0],
    boost: down('ShiftLeft') || held[1],
    drift: down('ControlLeft') || held[5],
  };
}
function watch(t) {
  const hundredths = Math.floor(t * 100);
  return (
    Math.floor(hundredths / 6000) +
    ':' +
    String(Math.floor(hundredths / 100) % 60).padStart(2, '0') +
    '.' +
    String(hundredths % 100).padStart(2, '0')
  );
}
const c = $('map').getContext('2d'),
  circuit = new Path2D();
for (let s = 0; s < length; s += 3) {
  const p = at(s);
  circuit.lineTo(200 + p.x * 0.727, 144 + p.y * 0.727);
}
circuit.closePath();
function hud() {
  c.clearRect(0, 0, 400, 286);
  c.lineJoin = 'round';
  c.lineWidth = 18;
  c.strokeStyle = '#041322b0';
  c.stroke(circuit);
  c.lineWidth = 7;
  c.strokeStyle = '#fff6de';
  c.stroke(circuit);
  for (const [s] of jumps) {
    let p = at(s);
    c.fillStyle = '#ff6d26';
    c.fillRect(194 + p.x * 0.727, 138 + p.y * 0.727, 12, 12);
  }
  const p = at(r.s);
  c.save();
  c.translate(200 + p.x * 0.727, 144 + p.y * 0.727);
  c.rotate(Math.atan2(p.fy, p.fx) + r.yaw);
  c.beginPath();
  c.moveTo(21, 0);
  c.lineTo(-14, -13);
  c.lineTo(-8, 0);
  c.lineTo(-14, 13);
  c.closePath();
  c.lineWidth = 5;
  c.strokeStyle = '#101726';
  c.stroke();
  c.fillStyle = '#ffed70';
  c.fill();
  c.restore();
  $('lap').textContent = 'LAP ' + String(r.laps + 1).padStart(2, '0');
  $('time').textContent = watch(r.timer);
  $('best').textContent = 'BEST  ' + (r.best ? watch(r.best) : '—');
  $('score').textContent = r.score ? r.score + ' PTS' : '';
  $('progress').style.width = (r.s / length) * 100 + '%';
  $('gear').textContent = r.gear;
  $('mph').textContent = Math.round(r.speed * 2.23694);
  $('tach').firstElementChild.style.width = r.rpm / 112 + '%';
  $('meter').style.width = 100 * (r.preload || r.boost) + '%';
  $('boostLabel').textContent = r.preload ? 'PRELOAD' : r.boosting ? 'BOOSTING' : 'BOOST';
  const near = jumps.find((j) => j[0] > r.s && j[0] - r.s < 43);
  let call = '',
    hint = '';
  if (!started)
    hint =
      lastControl === 'pad'
        ? 'RT GAS   •   LT BRAKE   •   A PRELOAD   •   RIGHT STICK TRICKS'
        : 'W / ↑  GAS     •     A / D  STEER     •     SPACE  PRELOAD     •     X  TRICK';
  if (near && r.grounded)
    call = (near[0] === 223 ? 'THE SILO LAUNCH' : 'JUMP') + '   ' + Math.ceil(near[0] - r.s) + ' M';
  if (r.lapNotice > 0) call = (r.last === r.best ? 'BEST LAP   ' : 'LAP   ') + watch(r.last);
  else if (!r.grounded)
    call = (trickName(r) ? trickName(r) + '   ' : '') + Math.floor(r.airDist * 3.28084) + ' FT';
  else if (r.result > 0)
    call = r.dirty
      ? 'ROUGH LANDING'
      : (r.awarded ? trickName(r) + '  ×' + r.chain : r.clean ? 'CLEAN LANDING' : 'LANDED') +
        '   +' +
        r.bonus;
  else if (r.speed > 19 && Math.abs(curvature(r.s + 21)) > 0.023)
    call = 'BRAKE   ' + (curvature(r.s + 21) > 0 ? '››' : '‹‹');
  if (near && r.preload > 0.4 && near[0] - r.s < r.speed * 0.23) call = 'RELEASE!';
  if (r.s > 5 && r.s < 85)
    hint =
      lastControl === 'pad'
        ? 'HOLD A AND RELEASE AT THE LIP'
        : 'HOLD SPACE ON THE RAMP   •   RELEASE AT THE LIP';
  else if (!r.grounded)
    hint =
      lastControl === 'pad'
        ? 'RIGHT STICK   •   RELEASE BEFORE LANDING'
        : 'X OR 1–5 FOR TRICKS   •   F BACKFLIP   •   Q / E SPIN';
  else if (r.boost > 0.1 && r.result > 0)
    hint = lastControl === 'pad' ? 'HOLD B FOR BOOST' : 'HOLD SHIFT FOR BOOST';
  $('callout').textContent = call;
  $('hint').textContent = hint;
  document.querySelector('.load').textContent = r.grounded ? 'PRELOAD' : 'TRICK  ↔';
}
function frame(now) {
  if (disposed) return;
  raf = requestAnimationFrame(frame);
  if (!active || document.hidden) return;
  const delta = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  const u = input();
  if (mode === 'pause' || mode === 'help') return;
  if (mode === 'ride') {
    gas = u.gas;
    impact = 0;
    if (u.gas > 0.05) started = true;
    if (started) clock += delta;
    const turn = u.steer;
    while (clock >= dt) {
      const lap = r.laps;
      u.steer = assist(r, turn, prefs.assist ? 0.81 : 0);
      r.step(u);
      impact = Math.max(impact, r.impact);
      clock -= dt;
      if (r.laps > lap) {
        prefs.best = r.best;
        save();
      }
    }
    engine.tick(
      delta,
      r.rpm,
      gas,
      r.speed,
      r.grounded,
      impact,
      clip(Math.abs(r.yaw - r.travel) * 3, 0, 1),
      r.boosting,
      prefs.mute,
    );
    hud();
  }
  scene.render(r, delta, mode, gas);
}
function fail(message) {
  show($('failure'), true);
  show($('audio'), false);
  $('message').textContent = message;
}
$('view').addEventListener('webglcontextlost', () => {
  if (!disposed) {
    dispose();
    fail('Graphics were interrupted. Return to the arcade and reopen the game.');
  }
});
livery(prefs.paint);
assistance();
sound();
createScene($('view'), resources)
  .then((s) => {
    scene = s;
    if (disposed) {
      s.dispose();
      return;
    }
    ready = true;
    scene.setLivery(prefs.paint);
    $('ride').disabled = false;
    $('ride').firstElementChild.textContent = 'Start ride';
    scene.render(r, 0.016, 'home', 0);
    raf = requestAnimationFrame(frame);
  })
  .catch((e) => {
    console.error(e);
    fail(e.message);
  });
