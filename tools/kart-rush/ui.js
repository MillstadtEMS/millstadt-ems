import { TiltSteering } from './tilt.js';
import { Pedals, pedalAt } from './pedals.js';
import { crew, start, tick, points, courses, clamp, mod, powerNames } from './race.js';
import { streets } from './streets.js';
import { View } from './view.js';
import { sites } from './town.js';
import { Sound } from './audio.js';
import {
  Flag,
  Trophy,
  Timer,
  MapPin,
  Gamepad2,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings2,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  House,
  X,
  RadioTower,
  Shield,
  Zap,
  Wind,
  Route,
  Check,
  Music,
  Gauge,
  CarFront,
  MoveUpRight,
  MapPinned,
  Medal,
  TrafficCone,
  Smartphone,
  Crosshair,
} from 'lucide';

const $ = (id) => document.getElementById(id),
  root = $('app'),
  modal = $('modal'),
  tools = $('tools');
const icons = {
  Flag,
  Trophy,
  Timer,
  MapPin,
  Gamepad2,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings2,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  House,
  X,
  RadioTower,
  Shield,
  Zap,
  Wind,
  Route,
  Check,
  Music,
  Gauge,
  CarFront,
  MoveUpRight,
  MapPinned,
  Medal,
  TrafficCone,
  Smartphone,
  Crosshair,
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[
    n
  ]
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.keys(attrs)
          .map((k) => `${k}="${attrs[k]}"`)
          .join(' ')}/>`,
    )
    .join('')}</svg>`;
const assets = __ASSETS__;
const prefs = { driver: 0, sound: true, music: true, auto: true, level: 1, best: {} };
try {
  const s = JSON.parse(localStorage.getItem('millstadt.kart.v1'));
  if (s) {
    if (crew[s.driver] && Number.isInteger(s.driver)) prefs.driver = s.driver;
    if ([0, 1, 2].includes(s.level)) prefs.level = s.level;
    for (const k of ['sound', 'music', 'auto']) if (typeof s[k] === 'boolean') prefs[k] = s[k];
    if (s.best && typeof s.best === 'object')
      for (const [key, value] of Object.entries(s.best))
        if (Number.isFinite(value) && value > 0) prefs.best[key] = value;
  }
} catch {}
function save() {
  try {
    localStorage.setItem('millstadt.kart.v1', JSON.stringify(prefs));
  } catch {}
}
const audio = new Sound();
audio.mute(!prefs.sound);
audio.music(prefs.music);
const types = { quick: 'Quick race', cup: 'Millstadt Cup', trial: 'Time trial' };
const levels = ['Rookie', 'Sport', 'Pro'],
  itemIcons = { boost: 'Zap', magnet: 'Wind', pulse: 'RadioTower', shield: 'Shield' };
const names = ['Laurel Street', 'Parkview Drive', 'Blackburn Manor', 'Lake Audrey', 'South Jefferson'];
const time = (t) => {
  const ticks = Math.round(t * 100);
  return `${Math.floor(ticks / 6000)}:${((ticks % 6000) / 100).toFixed(2).padStart(5, '0')}`;
};
const ord = (i) => `${i}<em>${['th', 'st', 'nd', 'rd'][i] || 'th'}</em>`;
let page = 'home',
  dialog = '',
  mode = 'quick',
  track = 0,
  game = null,
  view,
  portraits = [],
  focus = '',
  cup = null,
  ready = false,
  timer = 0,
  countdown = 0,
  clock = 0,
  delay = 0,
  mapCache,
  labels = [],
  touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches;
let last = performance.now(),
  accum = 0,
  notice = 0,
  action = false,
  atTour = 0,
  viewSince = 0;
const keys = new Set(),
  pedals = new Pedals(),
  pad = { steer: 0, brake: false, gas: false, drift: false };
let zones;
const inRace = () => page === 'race';
const btn = (cmd, html, cl = '', attr = '') =>
  `<button type="button" data-do="${cmd}" class="${cl}" ${attr}>${html}</button>`;
const round = (cmd, n, title) => btn(cmd, icon(n), 'round', `aria-label="${title}" title="${title}"`);
const primary = (cmd, html) => btn(cmd, `${html} ${icon('ChevronsRight')}`, 'primary');
const brand = () => `<img class="logo" alt="Millstadt EMS" src="${assets.brand}">`;
const back = () => btn('back', icon('ChevronLeft') + ' Back', 'back');
function updateTools() {
  tools.innerHTML = `${brand()}<div class="tools">${inRace() ? round('pause', 'Pause', 'Pause race') : round('sound', prefs.sound ? 'Volume2' : 'VolumeX', prefs.sound ? 'Mute sound' : 'Enable sound') + round('settings', 'Settings2', 'Game settings') + (document.fullscreenEnabled ? round('full', document.fullscreenElement ? 'Minimize' : 'Maximize', 'Full screen') : '')}</div>`;
}
function resetKeys() {
  keys.clear();
  pedals.clear();
  zones = null;
  action = false;
}
function show(next, html, initial) {
  resetKeys();
  page = next;
  document.body.dataset.page = next;
  dialog = '';
  modal.hidden = true;
  modal.innerHTML = '';
  root.innerHTML = html;
  updateTools();
  tools.inert = root.inert = false;
  viewSince = clock;
  focus = initial;
  document.activeElement?.blur();
  if (next !== 'race' && next !== 'results') audio.mode('menu');
  if (next !== 'tour' && next !== 'race' && next !== 'results') {
    view?.clear();
    game = null;
  }
}
function home() {
  cup = null;
  track = 0;
  const choices = Object.entries(types)
    .map(([cmd, label], i) =>
      btn(
        cmd,
        icon(['Flag', 'Trophy', 'Timer'][i]) + `<strong>${label}</strong>` + icon('ChevronRight'),
        `mode ${!i ? 'yellow' : ''}`,
      ),
    )
    .join('');
  show(
    'home',
    `<div class="hero">
   <div class="wordmark" role="img" aria-label="Millstadt Kart Rush">
   <div class="town"><i></i>Millstadt<i></i></div><div class="kart">Kart</div><div class="rush">Rush</div></div>
   <nav>${choices}</nav>
   <footer>${btn('help', icon('Gamepad2') + ' How to play', 'sub')}${btn('tour', icon('MapPin') + ' Town tour', 'sub')}</footer>
  </div><button id="tiltChoice" data-do="settings" class="tiltChoice">${icon('Smartphone')}${activeTilt() ? 'Tilt on' : 'Tilt steering'}</button>${location.protocol === 'file:' ? '' : '<a target="_top" class="exit" href="/games">‹ EMS Arcade</a>'}`,
    'quick',
  );
}
function header(title) {
  return `<header><small>${types[mode]}</small><h1>${title}</h1></header>`;
}
function garage() {
  const r = crew[prefs.driver];
  const stats = [
    ['Speed', r.speed],
    ['Grip', r.grip],
    ['Launch', r.power],
  ]
    .map(
      ([name, n]) =>
        `<label>${name}<span>${[1, 2, 3, 4].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span></label>`,
    )
    .join('');
  show(
    'garage',
    `${header('Pick your driver')}
 <div id="garage">
  <div class="preview"><div id="turntable"></div>
  <div class="selected"><div><h2>${r.name}</h2><small>${r.police ? 'Millstadt Police' : 'Millstadt EMS'} &nbsp; / &nbsp; ${r.unit}</small></div><div class="stats">${stats}</div></div></div>
  <div class="roster">${crew.map((d, i) => btn('driver.' + i, `<img src="${portraits[i]}" alt=""><span>${d.name}</span>`, i === prefs.driver ? 'picked' : '', `style="--accent:${d.color}" aria-pressed="${i === prefs.driver}"`)).join('')}</div>
 </div><div class="bottom">${back()}${primary('tracks', mode === 'cup' ? 'Cup schedule' : 'Choose course')}</div>`,
    'driver.' + prefs.driver,
  );
}
const recKey = () => mode + '-' + track + '-' + prefs.level;
function tracks() {
  const r = courses[track],
    best = prefs.best[recKey()];
  show(
    'tracks',
    `${header(mode === 'cup' ? 'Cup schedule' : 'Pick a course')}
 <div class="courses">
 <div class="courseList">${courses.map((c, i) => btn('map.' + i, `<b>0${i + 1}</b><span>${c.name}<small>${names[i]}</small></span><canvas width="180" height="112" id="mini${i}"></canvas>`, track === i ? 'picked' : '', `aria-pressed="${i === track}"`)).join('')}</div>
 <div class="detail">
 <div class="map"><canvas id="plan" width="1000" height="485"></canvas><small>Millstadt, IL</small></div>
 <div class="summary"><h2>${r.name}</h2><small>${(r.meters / 1609.344).toFixed(2)} mi mapped · ${r.turns} turns · ${mode === 'cup' ? '1 lap' : '2 laps'}</small></div>
 <p>${r.description} ${mode === 'cup' ? 'The cup starts at Station Sprint.' : best ? 'Best time ' + time(best) : ''}</p>
 <div class="levels">${levels.map((n, i) => btn('level.' + i, n, i === prefs.level ? 'on' : '', `aria-pressed="${i === prefs.level}"`)).join('')}</div>
 </div></div><div class="bottom">${back()}${primary('start', mode === 'cup' ? 'Start cup' : 'Start race')}</div>`,
    'start',
  );
  courses.forEach((c, i) => mapArt($('mini' + i), c, 'mini'));
  mapArt($('plan'), r, 'full');
}
function mapArt(canvas, road, mode) {
  const { width: w, height: h } = canvas,
    ctx = canvas.getContext('2d'),
    mini = mode === 'mini',
    full = mode === 'full';
  const xs = road.points.map((p) => p.x),
    zs = road.points.map((p) => p.z),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs);
  const zoom = Math.min(w / (x1 - x0), h / (z1 - z0)) * (full ? 0.7 : 0.78);
  const x = (a) => (a - (x0 + x1) / 2) * zoom + w / 2,
    y = (a) => (a - (z0 + z1) / 2) * zoom + h * 0.5;
  if (full) {
    ctx.fillStyle = '#103971';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#245296';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (const [a, b, c, d] of streets) {
      ctx.moveTo(x(a), y(b));
      ctx.lineTo(x(c), y(d));
    }
    ctx.stroke();
  }
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < road.points.length; i += 4) {
    const p = road.points[i];
    ctx.lineTo(x(p.x), y(p.z));
  }
  ctx.closePath();
  for (const [color, width] of [
    ['#071332', mini ? 16 : 27],
    [full ? '#fff' : mini ? '#ffffff' : '#e0efff', mini ? 8 : 18],
    ['#ffcc16', full ? 10 : 0],
  ])
    if (width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  if (!mini) {
    const a = road.at(0);
    ctx.fillStyle = '#081335';
    ctx.fillRect(x(a.x) - 11, y(a.z) - 11, 22, 22);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x(a.x) - 10, y(a.z) - 10, 10, 10);
    ctx.fillRect(x(a.x), y(a.z), 10, 10);
  }
  if (full) {
    ctx.font = 'bold 20px Arial';
    ctx.textBaseline = 'middle';
    const used = [];
    for (const a of sites) {
      let u = x(a.x),
        v = y(a.z);
      if (u < 18 || u > w - 25 || v < 20 || v > h - 18 || a.type === 'downtown') continue;
      // Parkview runs east from the rocket. Keep its label clear of the route.
      const l = ctx.measureText(a.name).width + 24,
        left = u > w * 0.68 || (a.type === 'rocket' && u > l + 12),
        start = left ? u - l - 12 : u + 12;
      if (used.some(([left, z, len]) => Math.abs(v - z) < 36 && left < start + l && start < left + len)) continue;
      ctx.fillStyle = '#46f2da';
      ctx.beginPath();
      ctx.arc(u, v, 8, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#061d45';
      ctx.fillRect(start, v - 16, l, 32);
      ctx.fillStyle = '#e4fffa';
      ctx.fillText(a.name, start + 12, v + 1);
      used.push([start, v, l]);
    }
  }
  return { x, y };
}
const tilt = new TiltSteering();
let tiltMode = 'off',
  tiltMessage = '',
  motionTimer,
  requestId = 0,
  settleUntil = 0;
const screenAngle = () => window.screen.orientation?.angle ?? window.orientation ?? 0;
const activeTilt = () => tiltMode === 'on';
function tiltControls() {
  const on = activeTilt();
  const status = on ? 'On' : tiltMode === 'pending' ? 'Waiting…' : 'Off';
  const note =
    tiltMessage ||
    (on
      ? 'Tilt left or right to move the dot. Hold the phone straight and tap Center.'
      : 'Turn your phone sideways, hold it level and enable tilt to steer. You can always use the arrows.');
  return (
    btn(
      'tilt',
      icon('Smartphone') + ' Tilt steering <b>' + status + '</b>',
      'option tiltButton',
      'aria-pressed="' + on + '"',
    ) +
    '<p role="status">' +
    note +
    '</p>' +
    (on
      ? '<div class="calibration"><div class="tiltTrack"><i id="tiltDot"></i></div>' +
        btn('center', icon('Crosshair') + ' Center', 'center') +
        '</div>'
      : '')
  );
}
function syncTilt() {
  setLayout();
  const shortcut = $('tiltChoice');
  if (shortcut) shortcut.innerHTML = icon('Smartphone') + (activeTilt() ? 'Tilt on' : 'Tilt steering');
  if (dialog === 'settings') {
    openDialog('settings');
    focus = 'tilt';
  } else if (tiltMessage) toast(tiltMessage, 4);
}
function disableTilt(message = '') {
  clearTimeout(motionTimer);
  requestId++;
  window.removeEventListener('deviceorientation', orient);
  tilt.reset();
  tiltMode = 'off';
  tiltMessage = message;
  syncTilt();
}
function orient(ev) {
  if (document.hidden || tiltMode === 'off') return;
  const now = performance.now();
  if (now < settleUntil) return;
  if (!tilt.sample(ev.beta, ev.gamma, screenAngle(), now)) return;
  if (tiltMode === 'pending') {
    clearTimeout(motionTimer);
    tiltMode = 'on';
    tiltMessage = '';
    syncTilt();
    if (dialog !== 'settings') toast('Tilt on. Lower the left or right edge to steer.', 3);
  }
}
async function toggleTilt() {
  if (tiltMode !== 'off') {
    disableTilt();
    return;
  }
  const sensor = window.DeviceOrientationEvent;
  if (!isSecureContext || !sensor) {
    disableTilt('Tilt needs a phone with motion access. Touch controls are available.');
    return;
  }
  const id = ++requestId;
  tiltMode = 'pending';
  tiltMessage = 'Hold your phone steady. Allow motion access if prompted.';
  syncTilt();
  try {
    if (typeof sensor.requestPermission === 'function') {
      const grant = await sensor.requestPermission();
      if (id !== requestId) return;
      if (grant !== 'granted') {
        disableTilt('Motion access is off. Use the arrows or allow motion in your browser.');
        return;
      }
    }
    window.addEventListener('deviceorientation', orient, { passive: true });
    motionTimer = setTimeout(() => {
      if (id === requestId && tiltMode === 'pending')
        disableTilt('No motion signal. Use the arrows or try again on a phone.');
    }, 3500);
  } catch {
    if (id === requestId) disableTilt('Motion access unavailable. You can still steer with the arrows.');
  }
}
function rotatePhone() {
  pedals.clear();
  zones = null;
  if (tiltMode === 'off') return;
  tilt.reset();
  settleUntil = performance.now() + 260;
}
window.screen.orientation?.addEventListener?.('change', rotatePhone);
window.addEventListener('orientationchange', rotatePhone);

function openDialog(type) {
  if (inRace()) {
    audio.mode('pause', track);
    resetKeys();
  }
  dialog = type;
  modal.hidden = false;
  tools.inert = root.inert = true;
  const pause = type === 'pause',
    help = type === 'help',
    config = type === 'settings';
  let content = '';
  if (pause)
    content = `<p>${game.road.name} · ${time(game.time)}</p>${primary('resume', 'Resume')}${btn('retry', icon('RotateCcw') + ' Restart race', 'option')}${btn('help', icon('Gamepad2') + ' How to play', 'option')}${btn('settings', icon('Settings2') + ' Settings', 'option')}${btn('home', icon('House') + ' Leave ' + (mode === 'cup' ? 'cup' : 'race'), 'option')}`;
  if (config)
    content =
      tiltControls() +
      [
        ['sound', 'All sound', 'Volume2'],
        ['music', 'Music', 'Music'],
        ['auto', 'Auto accelerate', 'Gauge'],
      ]
        .map(([k, n, s]) =>
          btn(k, `${icon(s)} ${n} <b>${prefs[k] ? 'On' : 'Off'}</b>`, 'option', `aria-pressed="${prefs[k]}"`),
        )
        .join('') +
      `${primary('close', 'Done')}`;
  if (help)
    content = `<p>Steer into a bend and hold drift. Release when you see sparks for a speed boost. Collect blue stars, ride the arrows and dodge orange cones.</p>
 <table><thead><tr><th>Action</th><th>Keys</th><th>Controller</th></tr></thead><tbody>${[
   ['Steer', '← → or A D', 'Stick / D-pad'],
   ['Gas / brake', '↑ ↓ or W S', 'RT / LT'],
   ['Drift', 'Space', 'A'],
   ['Use item', 'E or Shift', 'X'],
   ['Pause', 'P or Esc', 'Start'],
 ]
   .map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`)
   .join('')}</tbody></table>
 <div class="iteminfo">${Object.values(itemIcons)
   .map(
     (n, i) => `<span>${icon(n)} ${['Turbo boost', 'Draft boost', 'Slow nearby karts', 'Block a hit'][i]}</span>`,
   )
   .join(
     '',
   )}</div><p>Tap the arrows or turn on tilt steering in Settings. Tap an item to use it. Auto accelerate starts on.</p>${primary('close', 'Got it')}`;
  modal.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${type}"><div class="modhead"><h2>${help ? 'How to play' : config ? 'Settings' : 'Pit stop'}</h2>${round('close', 'X', 'Close')}</div>${content}</section>`;
  focus = pause ? 'resume' : help ? 'close' : 'tilt';
}
function closeDialog() {
  if (inRace() && dialog !== 'pause') {
    openDialog('pause');
    return;
  }
  dialog = '';
  modal.hidden = true;
  modal.innerHTML = '';
  root.inert = tools.inert = false;
  if (inRace()) {
    audio.mode('race', track);
    resetKeys();
    last = performance.now();
  }
}
function toast(text, seconds = 1.25) {
  $('flash').textContent = text;
  notice = clock + seconds;
}
async function initial() {
  if (!view) {
    try {
      view = new View($('view'), assets);
      await view.ready;
      await document.fonts.ready;
      portraits = view.icons();
      ready = true;
    } catch (e) {
      console.error(e);
      view = undefined;
      toast('3D graphics unavailable. Open in a WebGL 2 browser.', 5);
      return false;
    }
  }
  return ready;
}
const tourStops = [1, 0, 2, 3, 5];
function tour() {
  const n = tourStops[atTour],
    s = sites[n];
  show(
    'tour',
    `<div class="tourLabel"><small>${icon('MapPin')}  Millstadt, Illinois</small><h2>${s.name}</h2>
 <p>${['The restored 1931 water tower above Water Tower Park.', 'The ambulance station on East Laurel Street.', 'The village police station near South Monroe Street.', 'Village Hall in downtown Millstadt.', 'The climbing rocket and slide along Parkview Drive.'][atTour]}</p>
 </div><div class="bottom">${back()}<div class="steps">${round('prev', 'ChevronLeft', 'Previous stop')}${atTour + 1} / 5${round('next', 'ChevronRight', 'Next stop')}</div></div>
 <div class="credits">Illustrated landmarks · U.S. Census Bureau TIGER/Line 2025 · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>`,
    'next',
  );
  game = null;
  view.setupTour(n);
}

function race(fresh = false) {
  if (fresh) {
    if (mode === 'cup') track = 0;
    cup = null;
  }
  game = start(track, prefs.driver, mode, prefs.level, cup?.field);
  if (mode === 'cup' && !cup) cup = { field: game.cars.map((c) => c.id), scores: crew.map(() => 0) };
  const touchkey = (id, word, svg = '') =>
    `<button class="pedal ${id}" data-key="${id}" aria-label="${word}">${svg ? icon(svg) : word}</button>`;
  show(
    'race',
    `<div id="race">
 <div class="location"><strong id="street"></strong><small id="spot"></small></div>
 <div class="rank"><img src="${portraits[prefs.driver]}" alt=""><div><b id="rank"></b><span id="lap"></span></div></div>
 <div class="timing"><b id="time"></b><span>${game.road.name}</span></div>
 <canvas id="radar" width="360" height="300"></canvas>
 <div class="meter"><b id="speed">0</b> mph<div id="meter"></div></div>
 <div id="guide"></div><div id="alert"></div><div id="count"></div>
 <div id="item"></div><div class="boostGlow"></div>
 <button class="centerInRace" data-do="center" aria-label="Center steering">${icon('Crosshair')} Center</button><div id="controls">${touchkey('left', 'Steer left', 'ChevronLeft')}${touchkey('right', 'Steer right', 'ChevronRight')}${touchkey('brake', 'Brake')}${touchkey('drift', 'Drift')}${prefs.auto ? '' : touchkey('gas', 'Gas')}</div>
 <div class="keytips">${prefs.auto ? 'Auto gas' : 'W / ↑ Gas'} &nbsp; · &nbsp; A D steer &nbsp; · &nbsp; S brake &nbsp; · &nbsp; Space drift &nbsp; · &nbsp; E item</div>
 </div>`,
    'pause',
  );
  setLayout();
  mapCache = document.createElement('canvas');
  mapCache.width = 360;
  mapCache.height = 300;
  const coords = mapArt(mapCache, game.road, 'radar');
  mapCache.coords = coords;
  labels = sites.filter((a) => a.type !== 'downtown');
  view.setup(game);
  view.draw(game, clock, 0.016, 3.38);
  last = performance.now();
  countdown = 3.38;
  timer = -1;
  delay = 0;
  accum = 0;
  action = false;
  audio.mode('race', track);
  raceHUD(true);
}
const landmarkRange = { tower: 103, lake: 75, rocket: 120 };
function raceHUD(first) {
  const g = game,
    c = g.cars[0],
    road = g.road;
  const fill = (id, t) => {
    if ($(id).textContent !== t) $(id).textContent = t;
  };
  const rank = g.solo ? 'Solo' : ord(c.place);
  if ($('rank').innerHTML !== rank) $('rank').innerHTML = rank;
  fill('speed', String(Math.round(c.v * 2.23694)));
  fill('time', time(g.time));
  fill('lap', `Lap ${Math.min(g.laps, c.lap + 1)} / ${g.laps}`);
  const q = road.at(c.s),
    s = mod(c.s, road.length),
    near = labels.find((a) => Math.hypot(a.x - q.x, a.z - q.z) < (landmarkRange[a.type] ?? 56));
  fill('street', q.road);
  fill('spot', near ? near.name : mode === 'cup' ? `Millstadt Cup · ${track + 1} / 5` : 'Millstadt, IL');
  const map = $('radar').getContext('2d'),
    { x, y } = mapCache.coords;
  map.clearRect(0, 0, 360, 300);
  map.drawImage(mapCache, 0, 0);
  for (let i = g.cars.length - 1; i >= 0; i--) {
    const car = g.cars[i],
      a = road.at(car.s);
    map.strokeStyle = '#071a35';
    map.lineWidth = 5;
    map.fillStyle = i ? car.driver.color : '#ffed00';
    map.beginPath();
    map.arc(x(a.x), y(a.z), i ? 9 : 15, 0, 7);
    map.fill();
    map.stroke();
  }
  const turn = road.turnsList.find((u) => u.s > s + 2 && u.s < s + 89);
  const message = turn
    ? turn.dir < 0
      ? '‹ LEFT'
      : 'RIGHT ›'
    : c.v < 1 && !prefs.auto && countdown <= 0
      ? 'Accelerate'
      : c.charge > 0.46
        ? 'Release drift'
        : c.draft > 0.72
          ? 'Drafting'
          : '';
  fill('guide', message);
  $('meter').style.width = clamp(c.charge * 50, 0, 100) + '%';
  $('race').classList.toggle('surge', c.boost > 0);
  if ($('item').dataset.item !== String(c.item) || first) {
    $('item').dataset.item = String(c.item);
    $('item').innerHTML = c.item
      ? `<button class="activate" data-key="item" aria-label="Use ${powerNames[c.item]}">${icon(itemIcons[c.item])}<span>${powerNames[c.item]}</span></button>`
      : '';
  }
  if (countdown > 0) {
    const n = Math.min(3, Math.ceil(countdown));
    if (timer !== n) {
      timer = n;
      $('count').innerHTML = `<b>${n}</b>`;
      audio.effect('count');
      fill('alert', 'Hold drift in turns. Release for a boost.');
    }
  } else if (timer > 0) {
    timer = 0;
    $('count').innerHTML = '<b>GO!</b>';
    audio.effect('go');
    fill('alert', '');
  } else if (!timer && g.time > 0.68) {
    timer = -1;
    $('count').innerHTML = '';
  }
  for (const e of g.events) {
    audio.effect(e.sound);
    if (e.label) {
      fill('alert', e.label);
      delay = clock + 1.16;
    }
    if (e.id === 'hit' && navigator.vibrate) navigator.vibrate(38);
  }
  g.events.length = 0;
  if (countdown <= 0 && clock > delay) fill('alert', '');
}
function results() {
  const g = game,
    player = g.cars[0],
    lastRound = track === 4,
    cupRace = mode === 'cup';
  let board = g.order,
    rank = player.place;
  if (cupRace) {
    board.forEach((c) => (cup.scores[c.id] += points[c.place - 1]));
    board = board.slice().sort((a, b) => cup.scores[b.id] - cup.scores[a.id] || a.place - b.place);
    if (lastRound) rank = board.indexOf(player) + 1;
  }
  const key = recKey(),
    best = prefs.best[key],
    record = !best || g.time < best;
  if (record) {
    prefs.best[key] = g.time;
    save();
  }
  const cupEnd = cupRace && lastRound;
  audio.mode('results', track);
  audio.effect(rank === 1 ? 'win' : 'finish');
  const rows = board
    .map(
      (c, i) =>
        `<li class="${c.i === 0 ? 'you' : ''}"><b>${i + 1}</b><img src="${portraits[c.id]}" alt="">${c.driver.name}<strong>${cupRace ? '+' + points[c.place - 1] + ' &nbsp; ' + cup.scores[c.id] + ' pts' : c.done ? time(c.done) : Math.ceil((g.laps * g.road.length - c.s) * 1.09361) + ' yd left'}</strong></li>`,
    )
    .join('');
  const replay = cupRace && !lastRound ? 'nextRace' : 'again';
  show(
    'results',
    `<div class="finish"><div>
 <small>${cupEnd ? 'Millstadt Cup' : g.road.name + ' · ' + levels[prefs.level]}</small>
 <h1>${g.solo ? (record ? 'New best!' : 'Finish!') : cupEnd && rank === 1 ? 'Cup winner!' : ord(rank) + ' place'}</h1>
 <h2>${time(g.time)}</h2><p>${record ? 'Personal best' : 'Best ' + time(best)} · ${player.driver.name}</p>
 ${g.solo ? '' : `<div class="portrait"><img src="${portraits[prefs.driver]}" alt=""></div>`}
 </div><div><small>${g.solo ? 'Lap times' : cupRace ? 'Cup standings · ' + (track + 1) + ' / 5' : 'At the flag'}</small><ol>${g.solo ? player.laps.map((t, i) => `<li>Lap ${i + 1}<strong>${time(t)}</strong></li>`).join('') : rows}</ol></div></div>
 <div class="bottom">${btn('home', icon('House') + ' Main menu', 'back')}${primary(replay, replay === 'nextRace' ? 'Next race' : cupRace ? 'New cup' : 'Race again')}</div>`,
    replay,
  );
}
function backAction() {
  if (dialog) return closeDialog();
  if (inRace()) return openDialog('pause');
  if (page === 'tracks') return garage();
  home();
}
async function run(command) {
  if (!command) return;
  audio.unlock();
  const [cmd, value] = command.split('.'),
    num = Number(value);
  if (cmd === 'tilt') {
    audio.effect('select');
    return toggleTilt();
  }
  if (cmd === 'center') {
    tilt.recenter();
    audio.effect('select');
    if (dialog === 'settings') {
      $('tiltDot').style.left = '50%';
      modal.querySelector('[role=status]').textContent = 'Centered. Tilt either side down to steer.';
    } else toast('Steering centered', 1);
    return;
  }
  if (cmd === 'sound' || cmd === 'auto' || cmd === 'music') {
    prefs[cmd] = !prefs[cmd];
    save();
    audio.mute(!prefs.sound);
    audio.music(prefs.music);
    if (inRace() && cmd === 'auto') {
      const gas = document.querySelector('[data-key="gas"]');
      if (prefs.auto) gas?.remove();
      else if (!gas)
        $('controls').insertAdjacentHTML(
          'beforeend',
          '<button class="pedal gas" data-key="gas" aria-label="Gas">Gas</button>',
        );
      setLayout();
      document.querySelector('.keytips').innerHTML =
        (prefs.auto ? 'Auto gas' : 'W / ↑ Gas') +
        ' &nbsp; · &nbsp; A D steer &nbsp; · &nbsp; S brake &nbsp; · &nbsp; Space drift &nbsp; · &nbsp; E item';
    }
    updateTools();
    if (dialog) openDialog('settings');
    focus = cmd;
    audio.effect('select');
    return;
  }
  audio.effect(['driver', 'map', 'level', 'prev', 'next'].includes(cmd) ? 'select' : 'confirm');
  if (types[cmd] || cmd === 'tour') {
    if (!ready) {
      $('flash').textContent = 'Building the garage…';
      notice = clock + 3;
      if (!(await initial())) return;
      $('flash').textContent = '';
    }
    if (cmd === 'tour') {
      atTour = 0;
      tour();
    } else {
      mode = cmd;
      garage();
    }
    return;
  }
  switch (cmd) {
    case 'full':
      try {
        if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
        else await document.exitFullscreen();
      } catch {
        toast('Full screen unavailable');
      }
      updateTools();
      return;
    case 'prev':
    case 'next':
      atTour = mod(atTour + (cmd === 'prev' ? -1 : 1), tourStops.length);
      tour();
      focus = cmd;
      return;
    case 'driver':
      prefs.driver = num;
      save();
      garage();
      return;
    case 'level':
      prefs.level = num;
      save();
      tracks();
      focus = command;
      return;
    case 'map':
      track = num;
      tracks();
      focus = command;
      return;
    case 'tracks':
      tracks();
      return;
    case 'help':
    case 'settings':
    case 'pause':
      openDialog(cmd);
      return;
    case 'resume':
    case 'close':
      closeDialog();
      return;
    case 'back':
      backAction();
      return;
    case 'home':
      home();
      return;
    case 'nextRace':
      track++;
      race();
      return;
    case 'retry':
      race();
      return;
    case 'start':
    case 'again':
      race(true);
      return;
  }
}
function menuNav(x, y, confirm = false) {
  const box = dialog ? modal : root;
  let opts = [...box.querySelectorAll('button[data-do]')].filter((b) => b.offsetWidth);
  if (!opts.length) return;
  let el = opts.find((e) => e.dataset.do === focus) || opts[0];
  if (confirm) {
    if (page === 'garage' && !dialog && el.dataset.do === 'driver.' + prefs.driver) return run('tracks');
    if (
      page === 'tracks' &&
      !dialog &&
      (el.dataset.do === 'map.' + track || el.dataset.do === 'level.' + prefs.level)
    )
      return run('start');
    return run(el.dataset.do);
  }
  const center = (e) => {
    const a = e.getBoundingClientRect();
    return [a.x + a.width / 2, a.y + a.height / 2];
  };
  const [u, v] = center(el);
  let best = 1e6,
    next = el;
  for (const opt of opts) {
    const [a, b] = center(opt),
      f = (a - u) * x + (b - v) * y,
      perp = Math.abs((a - u) * y - (b - v) * x);
    if (f < 2) continue;
    if (f + perp * 2.5 < best) {
      next = opt;
      best = f + perp * 2.5;
    }
  }
  focus = next.dataset.do;
  if (next !== el) {
    audio.effect('select');
    if (focus.startsWith('driver.') || focus.startsWith('map.')) run(focus);
  }
  const pick = [...(dialog ? modal : root).querySelectorAll('button[data-do]')].find(
    (e) => e.dataset.do === focus,
  );
  pick?.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (b) run(b.dataset.do);
});
function pedalUnder(e) {
  // Measure once per layout, outside the rendering and pointermove loops.
  zones ??= Array.from(root.querySelectorAll('.pedal'), (button) => ({
    button,
    rect: button.getBoundingClientRect(),
  })).filter(({ rect }) => rect.width > 0);
  return pedalAt(zones, e.clientX, e.clientY, pedals.contacts.get(e.pointerId));
}
document.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (e.pointerType === 'touch' && !touch) {
    touch = true;
    setLayout();
  }
  if (dialog || !inRace() || !root.contains(e.target) || e.target.closest('[data-do]')) return;
  const b = e.target.closest('[data-key]') ?? pedalUnder(e);
  if (!b) return;
  e.preventDefault();
  if (b.dataset.key === 'item') {
    action = true;
    return;
  }
  pedals.press(e.pointerId, b);
  // Document-level listeners still handle releases if capture is unavailable.
  try {
    b.setPointerCapture(e.pointerId);
  } catch {}
});
document.addEventListener('pointermove', (e) => {
  if (!pedals.contacts.has(e.pointerId)) return;
  if (e.pointerType === 'mouse' && !e.buttons) return pedals.release(e.pointerId);
  pedals.slide(e.pointerId, pedalUnder(e));
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
  document.addEventListener(ev, (e) => pedals.release(e.pointerId, ev === 'pointerup' && !countdown), true);
// Some phone gestures interrupt the pointer stream before pointerup.
for (const ev of ['touchend', 'touchcancel'])
  document.addEventListener(ev, (e) => {
    if (!e.touches.length) pedals.clear(ev === 'touchend' && !countdown);
  }, { passive: true, capture: true });
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  const k = e.code;
  if (k === 'Tab') return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Enter', 'Escape'].includes(k))
    e.preventDefault();
  if (e.repeat) return;
  audio.unlock();
  if (k === 'Escape' || (k === 'KeyP' && inRace())) {
    backAction();
    return;
  }
  if (!inRace() || dialog) {
    if (k === 'Enter' || k === 'Space') {
      const a = document.activeElement;
      if (a?.dataset.do && a.dataset.do !== focus) return run(a.dataset.do);
      return menuNav(0, 0, true);
    }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (d) menuNav(...d);
    return;
  }
  if (['KeyE', 'ShiftLeft', 'ShiftRight'].includes(k)) action = true;
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
let lastPad = {};
function poll() {
  let p;
  try {
    p = Array.from(navigator.getGamepads?.() || []).find(Boolean);
  } catch {}
  const button = (i) => !!p?.buttons[i]?.pressed,
    axis = (i) => (Math.abs(p?.axes[i] || 0) > 0.17 ? p.axes[i] : 0);
  const down = {
    x: button(14) ? -1 : button(15) ? 1 : Math.abs(axis(0)) > 0.55 ? Math.sign(axis(0)) : 0,
    y: button(12) ? -1 : button(13) ? 1 : Math.abs(axis(1)) > 0.55 ? Math.sign(axis(1)) : 0,
    a: button(0),
    b: button(1),
    use: button(2),
    pause: button(9),
  };
  pad.steer = button(14) ? -1 : button(15) ? 1 : axis(0);
  pad.brake = button(6) || button(1);
  pad.gas = button(7);
  pad.drift = down.a || button(5);
  if (down.pause && !lastPad.pause && inRace()) backAction();
  else if (!inRace() || dialog) {
    if (down.b && !lastPad.b) backAction();
    else if (down.a && !lastPad.a) menuNav(0, 0, true);
    else if ((down.x || down.y) && (down.x !== lastPad.x || down.y !== lastPad.y)) menuNav(down.x, down.y);
  } else if (down.use && !lastPad.use) action = true;
  lastPad = down;
}
function input() {
  const buttons = pedals.sample();
  const held = (k, ...codes) => buttons[k] || codes.some((code) => keys.has(code));
  const left = keys.has('KeyA') || keys.has('ArrowLeft'),
    right = keys.has('KeyD') || keys.has('ArrowRight');
  const steer = buttons.steer ?? (left || right
    ? Number(right) - Number(left)
    : pad.steer || (activeTilt() ? tilt.value(performance.now()) : 0));
  return {
    steer,
    gas: prefs.auto || held('gas', 'KeyW', 'ArrowUp') || pad.gas,
    brake: held('brake', 'KeyS', 'ArrowDown') || pad.brake,
    drift: held('drift', 'Space') || pad.drift,
    use: action,
  };
}
function stop() {
  resetKeys();
  if (inRace() && !dialog) openDialog('pause');
}
window.addEventListener('blur', stop);
window.addEventListener('pagehide', () => {
  disableTilt();
  home();
  audio.mode('off');
});
window.addEventListener('pageshow', () => {
  if (page === 'home') audio.mode('menu');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stop();
    tilt.reset();
  }
});
function setLayout() {
  zones = null;
  root.classList.toggle('touch', touch || activeTilt() || innerWidth <= 600 || innerHeight <= 500);
  root.classList.toggle('auto', prefs.auto);
  root.classList.toggle('tilting', activeTilt());
}
window.addEventListener('resize', () => {
  setLayout();
  view?.resize();
});
document.addEventListener('fullscreenchange', updateTools);
$('view').addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  stop();
  toast('Graphics paused. Reload if the display stays blank.', 8);
});
function loop(now) {
  const dt = clamp((now - last) / 1000, 0, 0.1);
  last = now;
  clock += dt;
  if (clock > notice && $('flash').textContent) $('flash').textContent = '';
  poll();
  if (dialog === 'settings' && activeTilt() && $('tiltDot'))
    $('tiltDot').style.left = 50 + 46 * tilt.value(now) + '%';
  if (ready && !dialog) {
    if (page === 'garage') view.garage(prefs.driver, clock, $('turntable').getBoundingClientRect());
    else if (page === 'tour') view.tour(tourStops[atTour], clock - viewSince);
    else if (inRace()) {
      if (countdown > 0) countdown = Math.max(0, countdown - dt);
      else {
        accum += dt;
        while (accum >= 1 / 60) {
          const i = input();
          game.cars[0].brake = i.brake;
          tick(game, i, 1 / 60);
          action = false;
          accum -= 1 / 60;
        }
      }
      raceHUD();
      const c = game.cars[0];
      audio.drive(c.v, c.drifting, c.boost > 0, c.steer);
      view.draw(game, clock, dt, countdown);
      if (game.finish) results();
    }
  }
  requestAnimationFrame(loop);
}
home();
setLayout();
requestAnimationFrame(loop);
