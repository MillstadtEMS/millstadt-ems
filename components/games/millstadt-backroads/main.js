import { machines } from './rides.js';
import { Roam } from './roam.js';
import { fieldMap, ahead } from './fields.js';
import { ramps } from './range.js';
import { readPad, direction, trickName } from './tricks.js';
import { createScene } from './scene.js';
import { Ride, dt, length, at, jumps, clip, curvature } from './ride.js';
import { Motor } from './motor.js';
import resources from './assets.js';
import { Round, events, ordinal, colors, medal, weatherNames, jumpsNames, freestyleGoals } from './events.js';

const $ = (id) => document.getElementById(id),
  show = (el, on) => (el.hidden = !on);
const key = 'millstadt-backroads-v1';
const prefs = {
  best: 0,
  paint: 0,
  mute: false,
  music: true,
  assist: true,
  wide: false,
  kind: 3,
  machine: 0,
  weather: 0,
  record: 0,
  top: 0,
};
try {
  const old = JSON.parse(localStorage.getItem(key) || '{}');
  for (const name of ['mute', 'music', 'assist', 'wide'])
    if (typeof old[name] === 'boolean') prefs[name] = old[name];
  if (Number.isInteger(old.kind) && old.kind >= 0 && old.kind < events.length && 'machine' in old)
    prefs.kind = old.kind;
  for (const name of ['machine', 'weather'])
    if (Number.isInteger(old[name]) && old[name] >= 0 && old[name] < 3) prefs[name] = old[name];
  for (const name of ['record', 'top'])
    if (Number.isFinite(old[name]) && old[name] > 0) prefs[name] = old[name];
  if (Number.isInteger(old.paint) && old.paint >= 0 && old.paint < 4) prefs.paint = old.paint;
  if (Number.isFinite(old.best) && old.best > 0) prefs.best = old.best;
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch {}
}
let r = new Ride(prefs.best),
  overview = false,
  takingOff = null;
const found = new Set();
const engine = new Motor(),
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
let round;
function setup() {
  const [title, format, start] = events[prefs.kind];
  $('zone').textContent = prefs.kind === 3 ? 'TURNROW FIELDS' : 'TURNROW CIRCUIT';
  $('distance').textContent = prefs.kind === 3 ? '1.25 SQ MI' : '0.91 MI';
  $('discipline').textContent = title;
  $('format').textContent = format;
  $('skyName').textContent = weatherNames[prefs.weather];
  document.body.dataset.sky = prefs.weather;
  if (ready) $('ride').firstElementChild.textContent = start;
  scene?.setLight(prefs.weather);
}
function choose(delta) {
  prefs.kind = (prefs.kind + delta + events.length) % events.length;
  setup();
  save();
}
const fleet = [...document.querySelectorAll('[data-machine]')];
function machineInfo(index) {
  fleet.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  $('trim').textContent = machines[index].trim;
  engine.select(index);
  r.profile = machines[index];
}
async function selectMachine(index) {
  if (!ready || mode !== 'home' || prefs.machine === index) return;
  ready = false;
  $('ride').disabled = true;
  $('ride').firstElementChild.textContent = 'Loading ride';
  try {
    await scene.selectRide(index);
    if (disposed) return;
    prefs.machine = index;
    machineInfo(index);
    scene.setLivery(prefs.paint);
    save();
  } catch (e) {
    console.error(e);
    fail('This ride could not load. Reopen the game to try again.');
    return;
  }
  $('ride').disabled = false;
  ready = true;
  setup();
}
function cycleMachine(step) {
  selectMachine((prefs.machine + step + machines.length) % machines.length);
}
fleet.forEach((button, i) => (button.onclick = () => selectMachine(i)));
function mapView(expand) {
  overview = expand && !!r.roam;
  $('mapButton').classList.toggle('large', overview);
  $('map').width = overview ? 1200 : 400;
  $('map').height = overview ? 858 : 286;
  if (overview) release();
  $('mapButton').disabled = !r.roam;
}
$('mapButton').onclick = () => mapView(!overview);
function weather() {
  prefs.weather = (prefs.weather + 1) % weatherNames.length;
  setup();
  save();
}
function camera() {
  prefs.wide = !prefs.wide;
  save();
  round?.note(prefs.wide ? 'WIDE CAMERA' : 'CHASE CAMERA');
}
$('next').onclick = $('event').onclick = () => choose(1);
$('prev').onclick = () => choose(-1);
$('weather').onclick = weather;
$('camera').onclick = camera;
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
  show($('finish'), mode === 'finish');
  show($('hud'), mode === 'ride');
  show($('overlay'), mode === 'pause' || mode === 'help');
  show($('restart'), mode === 'pause');
  show($('garage'), mode === 'pause');
  $('panelTitle').textContent = mode === 'help' ? 'How to ride' : 'Ride paused';
  $('resume').textContent = mode === 'help' ? 'Back' : 'Resume';
  document.body.dataset.mode = mode;
  document.activeElement?.blur();
  if (mode === 'home') {
    round = null;
    r = new Ride(prefs.best);
    r.profile = machines[prefs.machine];
    started = false;
  }
  if (mode !== 'ride') engine.tick(0.016, 1600, 0, 0, true, 0, 0, false, true);
  sound();
}
function ride() {
  if (!ready || disposed) return;
  const profile = machines[prefs.machine];
  r =
    prefs.kind === 3
      ? new Roam({ obstacles: scene.initRoam(), profile, best: prefs.best })
      : new Ride(prefs.best);
  r.profile = profile;
  takingOff = null;
  found.clear();
  mapView(false);
  show($('line'), !r.roam);
  started = false;
  round = new Round(r, prefs.kind, prefs.weather);
  scene.reset();
  setMode('ride');
  unlock();
  hud();
}
function pause() {
  if (mode === 'ride' && overview) {
    mapView(false);
    return;
  }
  if (mode === 'finish') setMode('home');
  else if (mode === 'ride') setMode('pause');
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
$('again').onclick = ride;
$('done').onclick = () => setMode('home');
$('exit').onclick = $('noGLexit').onclick = exit;
$('ride').onclick = $('restart').onclick = ride;
$('help').onclick = () => setMode('help');
$('garage').onclick = () => setMode('home');
$('resume').onclick = $('pause').onclick = pause;
function sleep() {
  if (overview) mapView(false);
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
  'BracketLeft',
  'BracketRight',
  'KeyT',
  'KeyC',
  'KeyM',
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
    if (e.code === 'BracketLeft' || e.code === 'BracketRight') choose(e.code === 'BracketLeft' ? -1 : 1);
    if (e.code === 'KeyT') weather();
    if (e.code === 'KeyA' || e.code === 'KeyD') cycleMachine(e.code === 'KeyA' ? -1 : 1);
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft')
      livery((prefs.paint + (e.code === 'ArrowLeft' ? 3 : 1)) % 4);
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') ride();
  } else if (mode === 'finish' && (e.code === 'Enter' || e.code === 'KeyR')) ride();
  else if (mode === 'ride' && e.code === 'KeyC') camera();
  else if (mode === 'ride' && e.code === 'KeyM' && r.roam) mapView(!overview);
  else if (mode === 'ride' && e.code === 'KeyR') ride();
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
      key:
        !r.grounded && b.dataset.key === 'ShiftLeft'
          ? 'Spin'
          : b.dataset.key === 'Space' && !r.grounded
            ? 'KeyX'
            : b.dataset.key,
      x: e.clientX,
      y: e.clientY,
      move: '',
    });
  };
  b.onpointermove = (e) => {
    const t = touches.get(e.pointerId);
    if (t?.key === 'Spin') {
      const way = direction((e.clientX - t.x) / 48, (e.clientY - t.y) / 48);
      t.spin = { heel: 'backflip', superman: 'frontflip', can: 'left360', onehand: 'right360' }[way] || '';
    }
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
  if (connected && !pad && lastControl === 'pad' && mode === 'ride') {
    if (overview) mapView(false);
    pause();
  }
  if (pad && (!connected || held.some(Boolean) || padState.move || Math.abs(padState.steer) > 0.1))
    lastControl = 'pad';
  if (connected !== !!pad) {
    connected = !!pad;
    show($('controller'), connected);
  }
  if (mode === 'home') {
    if (tap(4) || tap(5)) choose(tap(4) ? -1 : 1);
    if (tap(3)) weather();
    if (tap(12) || tap(13)) cycleMachine(tap(12) ? -1 : 1);
    if (tap(14) || tap(15)) livery((prefs.paint + (tap(14) ? 3 : 1)) % 4);
    if (tap(0) || tap(9)) ride();
    else if (tap(2)) setMode('help');
    else if (tap(1)) exit();
  } else if (mode === 'finish') {
    if (tap(0) || tap(9)) ride();
    else if (tap(1)) setMode('home');
  } else if (mode === 'ride' && tap(11)) camera();
  else if (mode === 'ride' && r.roam && tap(10)) mapView(!overview);
  else if (tap(9) || ((mode === 'pause' || mode === 'help') && (tap(0) || tap(1)))) pause();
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
    [...touches.values()].find((t) => t.spin)?.spin ||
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
    brake: Math.max(lastControl === 'touch' && braking && forward && dx !== 0 ? 0 : +braking, padState.brake),
    steer: posing ? 0 : clip(padState.steer + dx, -1, 1),
    pitch: posing ? 0 : clip(padState.pitch + down('KeyK') - down('KeyI'), -1, 1),
    move,
    spin,
    tuck: down('Space') || held[0],
    boost: down('ShiftLeft') || held[1],
    drift: down('ControlLeft') || held[5] || (lastControl === 'touch' && braking && forward && dx !== 0),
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
  c.setTransform(overview ? 3 : 1, 0, 0, overview ? 3 : 1, 0, 0);
  c.clearRect(0, 0, 400, 286);
  const race = round.race,
    freestyle = round.kind === 1;
  c.lineJoin = 'round';
  if (r.roam) fieldMap(c, r, found, overview);
  else {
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

    if (race)
      race.bots.forEach((bot, i) => {
        if (bot.retired) return;
        const p = at(bot.s, bot.d);
        c.beginPath();
        c.arc(200 + p.x * 0.727, 144 + p.y * 0.727, 9, 0, Math.PI * 2);
        c.fillStyle = colors[(prefs.paint + i + 1) % 4];
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#07121b';
        c.stroke();
      });
  }
  c.save();
  if (r.roam) {
    c.translate(200 + (overview ? r.x * 0.15 : 0), 143 + (overview ? r.y * 0.15 : 0));
    c.rotate(overview ? r.angle : -Math.PI / 2);
    if (overview) c.scale(0.37, 0.37);
  } else {
    const p = at(r.s, r.d);
    c.translate(200 + p.x * 0.727, 144 + p.y * 0.727);
    c.rotate(Math.atan2(p.fy, p.fx) + r.yaw);
  }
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
  if (r.roam) {
    $('lap').textContent = 'FREE RIDE';
    $('time').textContent = (r.odometer / 1609.344).toFixed(2) + ' MI';
    $('best').textContent = r.surface.toUpperCase() + '  ·  ' + found.size + '/' + ramps.length;
  } else {
    $('lap').textContent = race
      ? ordinal[race.place] + ' / 4'
      : freestyle
        ? 'STYLE'
        : 'LAP ' + String(r.laps + 1).padStart(2, '0');
    $('time').textContent = watch(race ? race.elapsed : freestyle ? round.remaining : r.timer);
    $('best').textContent = race
      ? 'LAP  ' + Math.min(2, r.laps + 1) + ' / 2'
      : freestyle
        ? 'BEST  ' + prefs.top
        : 'BEST  ' + (r.best ? watch(r.best) : '—');
  }
  $('score').textContent = r.score
    ? r.score + ' PTS' + (r.chain > 1 ? '   ×' + r.chain : '')
    : race && started
      ? round.gap
      : '';
  const target = freestyleGoals.find((n) => n > r.score);
  $('ticker').textContent =
    round.flash > 0
      ? round.message
      : freestyle
        ? target
          ? 'NEXT   ' + target + ' PTS'
          : 'GOLD'
        : race && r.score
          ? round.gap
          : '';
  $('progress').style.width =
    (freestyle ? round.remaining / 90 : race ? (r.laps + r.s / length) * 0.5 : r.s / length) * 100 + '%';
  $('boostFx').classList.toggle('on', r.boosting);
  const grid = race && started && round.elapsed < 0.64;
  show($('middle'), !!grid);
  if (grid) {
    $('countdown').textContent = round.count || 'GO!';
    $('countInfo').textContent = round.count ? 'HOLD THE THROTTLE' : 'TURNROW CIRCUIT';
  }
  $('gear').textContent = r.reverse ? 'R' : r.gear;
  $('mph').textContent = Math.round(r.speed * 2.23694);
  $('tach').firstElementChild.style.width = r.rpm / 112 + '%';
  $('meter').style.width = 100 * (r.preload || r.boost) + '%';
  $('boostLabel').textContent = r.preload ? 'PRELOAD' : r.boosting ? 'BOOSTING' : 'BOOST';
  const approach = r.roam && r.grounded ? ahead(r) : null;
  const near = !r.roam && jumps.find((j) => j[0] > r.s && j[0] - r.s < 43);
  let call = '',
    hint = '';
  if (!started)
    hint =
      lastControl === 'pad'
        ? 'RT GAS   •   LT BRAKE   •   A PRELOAD   •   RIGHT STICK TRICKS'
        : 'W / ↑  GAS     •     A / D  STEER     •     SPACE  PRELOAD     •     X  TRICK';
  if (approach) call = approach.ramp.type.toUpperCase() + '   ' + Math.ceil(approach.d) + ' M';
  if (near && r.grounded) call = jumpsNames[jumps.indexOf(near)] + '   ' + Math.ceil(near[0] - r.s) + ' M';
  if (r.lapNotice > 0) call = (r.last === r.best ? 'BEST LAP   ' : 'LAP   ') + watch(r.last);
  else if (!r.grounded)
    call = (trickName(r) ? trickName(r) + '   ' : '') + Math.floor(r.airDist * 3.28084) + ' FT';
  else if (r.result > 0)
    call = r.dirty
      ? 'ROUGH LANDING'
      : (r.awarded ? trickName(r) + '  ×' + r.chain : r.clean ? 'CLEAN LANDING' : 'LANDED') +
        '   +' +
        r.bonus;
  else if (!r.roam && r.speed > 19 && Math.abs(curvature(r.s + 21)) > 0.023)
    call = 'BRAKE   ' + (curvature(r.s + 21) > 0 ? '››' : '‹‹');
  if (r.preload > 0.4 && (near ? near[0] - r.s : approach?.d) < r.speed * 0.23) call = 'RELEASE!';
  if (approach || (r.s > 5 && r.s < 85))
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
  if (!started && r.roam)
    hint =
      lastControl === 'pad'
        ? 'RT GAS    •    LT REVERSE    •    LEFT STICK CLICK MAP'
        : 'W GAS    •    S REVERSE    •    A / D STEER    •    M MAP';
  if (r.roam && started && Math.max(Math.abs(r.x), Math.abs(r.y)) > 833) call = 'FIELD EDGE   •   TURN BACK';
  if (!started && race)
    hint =
      lastControl === 'pad'
        ? 'HOLD RT TO START    •    A PRELOAD    •    B BOOST'
        : 'HOLD W OR ↑ TO START    •    SPACE PRELOAD    •    X TRICK';
  if (!started && freestyle)
    hint =
      lastControl === 'pad'
        ? 'RT TO START    •    RIGHT STICK TRICKS'
        : 'W TO START    •    1–5 TRICKS    •    F BACKFLIP';
  if (round.drift > 4) call = 'POWERSLIDE   ' + Math.round(round.drift * 3.28084) + ' FT';
  $('callout').textContent = grid ? '' : call;
  $('hint').textContent = overview ? 'PAUSED   •   TAP MAP OR PRESS M TO RETURN' : hint;
  document.querySelector('.nitro').textContent = r.grounded ? 'BOOST' : 'SPIN  ↕';
  document.querySelector('.load').textContent = r.grounded ? 'PRELOAD' : 'TRICK  ↔';
}
function frame(now) {
  if (disposed) return;
  raf = requestAnimationFrame(frame);
  if (!active || document.hidden) return;
  const delta = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  const u = input();
  if (mode === 'pause' || mode === 'help' || mode === 'finish') return;
  if (mode === 'ride' && overview) {
    engine.tick(delta, 1600, 0, 0, true, 0, 0, false, true);
    hud();
    return;
  }
  if (mode === 'ride') {
    gas = u.gas;
    impact = 0;
    if (!started && (u.gas > 0.05 || (r.roam && u.brake > 0.05))) {
      started = true;
      if (round.race) engine.signal();
    }
    if (started) clock += delta;

    while (clock >= dt) {
      const lap = r.laps;
      const count = round.count;
      const grounded = r.grounded;
      round.step(u, prefs.assist);
      if (r.roam && grounded !== r.grounded) {
        if (!r.grounded) {
          takingOff = ramps.find((a) => Math.hypot(r.x - a.x, r.y - a.y) < a.width * 0.46);
        } else if (takingOff && !r.dirty && r.airDist > 5 && !found.has(takingOff)) {
          found.add(takingOff);
          round.note(takingOff.type.toUpperCase() + '   ' + found.size + ' / ' + ramps.length);
          r.boost = clip(r.boost + 0.15, 0, 1);
        }
      }
      if (round.count !== count) engine.signal(!round.count);
      impact = Math.max(impact, r.impact);
      clock -= dt;
      if (round.finished) {
        results();
        return;
      }
      if (r.laps > lap) {
        prefs.best = r.best;
        save();
      }
    }
    engine.field(r, round.race?.bots, prefs.weather === 2, length);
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
  scene.render(r, delta, mode, gas, round?.race?.bots, impact, prefs.wide);
}
function results() {
  const race = round.race;
  prefs.best = r.best;
  const record = race ? !prefs.record || race.elapsed < prefs.record : r.score > prefs.top;
  if (record) {
    if (race) prefs.record = race.elapsed;
    else prefs.top = r.score;
  }
  save();
  $('resultType').textContent = (race ? 'CIRCUIT RACE' : 'FREESTYLE') + '   /   TURNROW';
  $('headline').textContent = race
    ? race.place === 1
      ? 'Race won'
      : ordinal[race.place] + ' place'
    : medal(r.score);
  $('finishDetail').textContent =
    (race ? watch(race.elapsed) : r.score + ' PTS') +
    '    /    ' +
    (record ? 'PERSONAL BEST' : 'BEST  ' + (race ? watch(prefs.record) : prefs.top + ' PTS'));
  const table = $('order');
  table.replaceChildren();
  if (race)
    for (const driver of race.standings) {
      const li = document.createElement('li');
      if (driver.isPlayer) li.className = 'player';
      const gap =
        driver.time == null ? Math.ceil(length * 2 - driver.progress) + ' m back' : watch(driver.time);
      for (const text of [driver.place, '#' + driver.number + '  ' + driver.name.toUpperCase(), gap]) {
        const el = document.createElement(text === gap ? 'strong' : 'span');
        el.textContent = text;
        li.appendChild(el);
      }
      table.appendChild(li);
    }
  const stats = $('stats');
  stats.replaceChildren();
  for (const [value, label] of [
    [Math.round(round.maxSpeed * 2.23694) + ' mph', 'TOP SPEED'],
    [Math.round(round.longest * 3.28084) + ' ft', 'LONGEST JUMP'],
    [r.landed, 'TRICK JUMPS'],
  ]) {
    const div = document.createElement('div'),
      sub = document.createElement('small');
    div.textContent = value;
    sub.textContent = label;
    div.appendChild(sub);
    stats.appendChild(div);
  }
  setMode('finish');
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
setup();
assistance();
sound();
createScene($('view'), resources)
  .then(async (s) => {
    scene = s;
    if (disposed) {
      s.dispose();
      return;
    }
    await s.selectRide(prefs.machine);
    if (disposed) return;
    machineInfo(prefs.machine);
    ready = true;
    scene.setLivery(prefs.paint);
    $('ride').disabled = false;
    setup();
    scene.render(r, 0.016, 'home', 0);
    raf = requestAnimationFrame(frame);
  })
  .catch((e) => {
    console.error(e);
    fail(e.message);
  });
