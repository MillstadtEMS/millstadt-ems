import logo from '../../../public/images/millstadt-ems/logo.png';
import { makeScene } from './scene.js';
import { run, rigs, streets, LENGTH, STEP, steer, tick, horn, snapshot, validState, compare } from './sim.js';
import { pairing } from './pair.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id),
  icons = {
    play: 'M6 3l14 9-14 9Z',
    wifi: 'M2 8Q12 -1 22 8M5 12Q12 6 19 12M8 16Q12 13 16 16M12 20v-1',
    sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 4q8 8 0 16',
    mute: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6M16 15l6-6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9q0-3 3-3t3 3c0 3-3 2-3 5M12 18v-1',
    left: 'M15 4l-8 8 8 8',
    right: 'M9 4l8 8-8 8',
    close: 'M5 5l14 14M19 5L5 19',
    pause: 'M8 5v14M16 5v14',
    horn: 'M2 10h8l9-5v14l-9-5H2ZM6 14l2 6h3l-2-6',
  };
function icon(n) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' +
    (n === 'play' ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
    (n === 'pause' ? 4 : 2.3) +
    '"><path d="' +
    icons[n] +
    '"/></svg>'
  );
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
function text(el, value) {
  if ($(el).textContent !== value) $(el).textContent = value;
}
const sound = makeSound(),
  fleet = Object.keys(rigs),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let id = 'ems',
  muted = false,
  best = 0,
  siren = true;
try {
  const saved = JSON.parse(localStorage.getItem('mems.code3.v1'));
  if (fleet.includes(saved?.id)) id = saved.id;
  muted = saved?.muted === true;
  best = Number(saved?.best) || 0;
  siren = saved?.siren !== false;
} catch {
  /* Private browsing can disable storage. */
}
function save() {
  try {
    localStorage.setItem('mems.code3.v1', JSON.stringify({ id, muted, best, siren }));
  } catch {
    /* Leave this session playable. */
  }
}
function audio() {
  sound.mute(muted);
  $('audio').innerHTML = icon(muted ? 'mute' : 'sound');
  $('audio').setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound');
  save();
}
function select(index) {
  id = fleet[(index + fleet.length) % fleet.length];
  text('unit', rigs[id].label);
  text('dept', rigs[id].dept + ' · ' + { ems: 'Balanced', fire: 'Heavy duty', police: 'Agile' }[id]);
  for (const el of document.querySelectorAll('[data-id]'))
    el.setAttribute('aria-pressed', String(id === el.dataset.id));
  save();
}
let mode = 'menu',
  scene,
  player,
  opponent,
  link,
  isHost,
  rivalId,
  remoteReady = false,
  localReady = false,
  round,
  countdown = 0,
  due = 0,
  toastUntil = 0,
  stopped = false,
  localPause = false,
  remotePause = false,
  lastTime = 0,
  lag = 0,
  lastDraw = 0,
  frame = 0,
  confirmExit = false;
const pair = pairing(
  (title, html) => dialog('lan', title, html),
  () => rigs[id].label,
  ready,
  message,
  lost,
);
const keys = new Set(),
  pointers = new Map();
let padKeys = new Set(),
  repeated = '',
  repeatAt = 0;
const held = (key) => keys.has(key) || padKeys.has(key) || [...pointers.values()].includes(key);
function clear() {
  keys.clear();
  pointers.clear();
  repeated = '';
  for (const btn of $('actions').querySelectorAll('button')) btn.classList.remove('on');
}
function setMode(next) {
  clear();
  mode = document.body.dataset.mode = next;
  $('menu').hidden = next !== 'menu';
  $('race').hidden = next !== 'race';
  $('shade').hidden = next === 'menu' || next === 'race';
  $('menu').inert = next !== 'menu';
  $('race').inert = next !== 'race';
  $('back').hidden = false;
  if (next !== 'race') sound.stop();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function dialog(next, title, html) {
  setMode(next);
  text('heading', title);
  $('detail').innerHTML = html;
  $('sheet').scrollTop = 0;
  const first = $('detail').querySelector('button:not(:disabled)') || $('back');
  first.focus({ preventScroll: true });
}
function disconnect() {
  pair.close();
  link = null;
  opponent = null;
  rivalId = null;
  round = null;
  localReady = remoteReady = false;
  localPause = remotePause = false;
}
function home() {
  disconnect();
  player = null;
  setMode('menu');
  confirmExit = false;
}
function finish() {
  if (stopped) return;
  stopped = true;
  cancelAnimationFrame(frame);
  disconnect();
  sound.dispose();
  scene?.dispose();
}
function leave() {
  disconnect();
  sound.stop();
  window.leaveCodeThree();
}
function back() {
  if (mode === 'menu') leave();
  else if (mode === 'race') pause();
  else if (mode === 'pause') {
    if (localPause && !confirmExit) resume();
    else if (confirmExit) {
      confirmExit = false;
      pausePanel();
    } else if (remotePause) confirmLeave();
  } else home();
}
function help() {
  dialog(
    'help',
    'How to play',
    '<p>Drive 1.25 miles to Rocket Park. Your rig accelerates automatically. Watch for tires rolling across the lane.</p>' +
      '<div class="row"><b>Switch lanes</b><span>← → or A / D<br>Stick or D-pad</span></div><div class="row"><b>Gas / brake</b><span>↑ ↓ or W / S<br>RT / LT</span></div>' +
      '<div class="row"><b>Air horn</b><span>Space or A</span></div><div class="row"><b>Pause</b><span>Esc or Menu</span></div>' +
      '<p>Sound the horn within 100 m of traffic to make it yield. Steer around work zones. Green kits repair 20% damage.</p><p>Clean passes build a streak. Finish with more time and rig condition for bonus points.</p>' +
      '<div class="row"><b>Solo best</b><span>' +
      best.toLocaleString() +
      '</span></div><div class="stack"><button id="tone"></button><button class="primary" id="ok">Got it</button></div>',
  );
  function label() {
    text('tone', 'Driving siren ' + (siren ? 'on' : 'off'));
  }
  label();
  $('tone').onclick = () => {
    siren = !siren;
    save();
    label();
  };
  $('ok').onclick = home;
}
function ready(peer, host) {
  link = peer;
  isHost = host;
  peer.send({ type: 'hello', id });
  lobby();
}
function lobby() {
  dialog(
    'lobby',
    'Drivers connected',
    '<div class="row">You<b>' +
      rigs[id].label +
      '</b></div><div class="row">Rival<b id="otherName">Pairing…</b></div><div class="stack"><button id="ready" class="primary">Ready</button></div>',
  );
  $('ready').onclick = () => {
    localReady = true;
    link.send({ type: 'ready' });
    sync();
  };
  sync();
}
function sync() {
  if (!link || mode !== 'lobby') return;
  text('otherName', (rivalId ? rigs[rivalId].label : 'Connecting…') + (remoteReady ? ' · Ready' : ''));
  $('ready').disabled = localReady || !rivalId;
  text('ready', localReady ? 'Waiting for rival…' : 'Ready');
  if (isHost && rivalId && localReady && remoteReady) {
    const seed = randomSeed();
    link.send({ type: 'begin', seed });
    begin(seed);
  }
}
function lost(reason) {
  if (mode === 'result' && player?.done && opponent?.done) {
    link = null;
    $('again').disabled = true;
    text('again', 'Rival left');
    return;
  }
  disconnect();
  player = null;
  dialog(
    'lost',
    'Race disconnected',
    '<p id="reason"></p><div class="stack"><button id="retry" class="primary">Pair again</button><button id="home">Garage</button></div>',
  );
  text('reason', reason);
  $('retry').onclick = pair.open;
  $('home').onclick = home;
}
function message(p) {
  if (!link) return;
  if (p.type === 'hello' && mode === 'lobby' && fleet.includes(p.id)) {
    rivalId = p.id;
    sync();
  }
  if (p.type === 'ready' && (mode === 'lobby' || mode === 'result')) {
    remoteReady = true;
    sync();
  }
  if (
    p.type === 'begin' &&
    !isHost &&
    localReady &&
    mode === 'lobby' &&
    rivalId &&
    Number.isInteger(p.seed) &&
    p.seed >= 0 &&
    p.seed <= 4294967295
  )
    begin(p.seed);
  if (!player || p.round !== round) return;
  if (
    p.type === 'state' &&
    validState(p.state) &&
    p.state.id === rivalId &&
    !opponent?.done &&
    p.state.elapsed >= (opponent?.elapsed || 0)
  ) {
    opponent = p.state;
    if (player.done && mode === 'result') result();
  }
  if (p.type === 'pause' && typeof p.active === 'boolean' && ['race', 'pause', 'result'].includes(mode)) {
    remotePause = p.active;
    if (!player.done) {
      if (remotePause) pausePanel();
      else if (!localPause) unpause();
      else pausePanel();
    } else if (mode === 'result') result();
  }
}
function randomSeed() {
  return Math.floor(Math.random() * 4294967296);
}
function begin(seed) {
  player = run(id, seed);
  opponent = null;
  round = seed;
  localReady = remoteReady = localPause = remotePause = confirmExit = false;
  sound.unlock();
  countdown = 3;
  due = 0;
  lag = 0;
  lastTime = performance.now();
  text('countdown', '3');
  text('toast', '');
  $('rival').hidden = $('them').hidden = !link;
  setMode('race');
  sound.event('count');
  updateHud();
}
function pause() {
  if (mode !== 'race') return;
  localPause = true;
  link?.send({ type: 'pause', active: true, round });
  pausePanel();
}
function pausePanel() {
  dialog(
    'pause',
    remotePause && !localPause ? 'Rival paused' : 'Paused',
    '<p>' +
      streets[player.level] +
      ' · ' +
      (player.d / 1609.344).toFixed(2) +
      ' mi driven</p><div class="stack">' +
      (localPause
        ? '<button class="primary" id="resume">Resume</button>'
        : '<p>Waiting for your rival to resume.</p>') +
      '<button id="mute"></button><button id="siren"></button>' +
      (!link ? '<button id="restart">Retry route</button>' : '') +
      '<button id="home">' +
      (link ? 'Leave race' : 'Garage') +
      '</button></div>',
  );
  if ($('resume')) $('resume').onclick = resume;
  if ($('restart')) $('restart').onclick = () => begin(player.seed);
  const label = () => {
    text('mute', 'Sound ' + (muted ? 'off' : 'on'));
    text('siren', 'Driving siren ' + (siren ? 'on' : 'off'));
  };
  label();
  $('mute').onclick = () => {
    muted = !muted;
    audio();
    sound.unlock();
    label();
  };
  $('siren').onclick = () => {
    siren = !siren;
    save();
    label();
  };
  $('home').onclick = link ? confirmLeave : home;
}
function confirmLeave() {
  confirmExit = true;
  dialog(
    'pause',
    'Leave this race?',
    '<p>Both drivers will be disconnected.</p><div class="stack"><button id="cancel">Keep racing</button><button id="home">Leave race</button></div>',
  );
  $('cancel').onclick = () => {
    confirmExit = false;
    pausePanel();
  };
  $('home').onclick = home;
}
function resume() {
  localPause = false;
  link?.send({ type: 'pause', active: false, round });
  if (remotePause) pausePanel();
  else unpause();
}
function unpause() {
  lastTime = performance.now();
  setMode('race');
  sound.unlock();
}
function result() {
  const tied = link && opponent?.done ? compare(player, opponent) : 0;
  const waiting = link && !opponent?.done;
  const heading = link
    ? waiting
      ? 'Your run is over'
      : tied < 0
        ? 'You win!'
        : tied > 0
          ? 'Rival wins'
          : 'Dead heat'
    : player.finished
      ? 'On scene!'
      : 'Rig out of service';
  const row = (a, b) => '<div class="row"><span>' + a + '</span><b>' + b + '</b></div>';
  const desc = (s) =>
    s.finished
      ? s.score.toLocaleString() + ' pts · ' + s.elapsed.toFixed(1) + ' s'
      : Math.round(s.d) + ' m · ' + (s.done ? 'Out' : 'Racing');
  if (waiting && $('liveRival') && mode === 'result') {
    text('liveRival', remotePause ? 'Rival paused' : desc(opponent || { d: 0 }));
    return;
  }
  const record = !link && player.score > best;
  if (record) {
    best = player.score;
    save();
  }
  dialog(
    'result',
    heading,
    '<strong class="big">' +
      player.score.toLocaleString() +
      ' pts</strong>' +
      (link
        ? row('You', desc(player)) +
          row(
            'Rival',
            '<span id="' +
              (waiting ? 'liveRival' : 'finalRival') +
              '">' +
              desc(opponent || { d: 0 }) +
              '</span>',
          )
        : row(record ? 'New solo best' : 'Solo best', best.toLocaleString()) +
          row(
            'Distance · time',
            (player.d / 1609.344).toFixed(2) + ' mi · ' + player.elapsed.toFixed(1) + ' s',
          )) +
      row('Clean passes · hits', player.passes + ' · ' + player.hits) +
      row('Rig condition', player.health + '%') +
      '<div class="stack">' +
      (waiting
        ? '<p>Waiting for your rival to finish…</p>'
        : '<button class="primary" id="again">' + (link ? 'Rematch' : 'New run') + '</button>') +
      '<button id="home">Garage</button></div>',
  );
  $('home').onclick = home;
  if ($('again'))
    $('again').onclick = () => {
      if (!link) begin(randomSeed());
      else {
        lobby();
        $('ready').click();
      }
    };
}
function notify(kind, label) {
  sound.event(kind);
  text('toast', label);
  $('toast').className = kind;
  toastUntil = player.elapsed + 1.13;
}
function updateHud() {
  const p = player;
  text('road', streets[p.level]);
  text('distance', ((LENGTH - p.d) / 1609.344).toFixed(2) + ' mi');
  $('progress').style.width = (p.d / LENGTH) * 100 + '%';
  text('percent', p.health + '%');
  $('health').style.width = p.health + '%';
  $('health').style.background = p.health > 50 ? '#64dfb2' : p.health > 25 ? '#ffcc43' : '#ef4134';
  text('score', String(p.score).padStart(5, '0'));
  text('combo', p.combo > 1 ? p.combo + ' clean' : '');
  text('timer', Math.floor(p.elapsed / 60) + ':' + String(Math.floor(p.elapsed % 60)).padStart(2, '0'));
  text('speed', String(Math.round(p.speed * 2.23694)));
  $('horn').disabled = p.cool > 0;
  $('horn').lastElementChild.textContent = p.cool ? Math.ceil(p.cool) + 's' : 'Horn';
  if (p.elapsed >= toastUntil) text('toast', '');
  if (link) {
    const diff = Math.round(p.d - (opponent?.d || 0));
    $('them').style.left = ((opponent?.d || 0) / LENGTH) * 100 + '%';
    text(
      'rival',
      opponent?.done
        ? opponent.finished
          ? 'Rival finished'
          : 'Rival out'
        : diff === 0
          ? 'Side by side'
          : Math.abs(diff) + ' m ' + (diff > 0 ? 'ahead' : 'behind'),
    );
  }
}
function action(key) {
  if (key === 'back') return back();
  if (mode === 'menu' && (key === 'left' || key === 'right')) {
    select(fleet.indexOf(id) + (key === 'left' ? -1 : 1));
    sound.event('select');
    return;
  }
  if (mode !== 'race') return;
  if (key === 'left' || key === 'right') {
    steer(player, key === 'left' ? -1 : 1);
    repeated = key;
    repeatAt = player.elapsed + 0.39;
  }
  if (key === 'horn' && countdown <= 0) horn(player, notify);
}
const aliases = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'gas',
  ArrowUp: 'gas',
  KeyS: 'brake',
  ArrowDown: 'brake',
  Space: 'horn',
  Escape: 'back',
  KeyP: 'back',
};
function buttons() {
  return [...document.querySelectorAll(mode === 'menu' ? '#menu button' : '#sheet button')].filter(
    (b) => b.offsetWidth && !b.disabled,
  );
}
function navigate(dir) {
  const list = buttons();
  if (!list.length) return;
  const index = list.indexOf(document.activeElement);
  list[index < 0 ? 0 : (index + dir + list.length) % list.length].focus();
}
function gamepad() {
  let pad;
  try {
    pad = Array.from(navigator.getGamepads?.() || []).find((p) => p && p.connected !== false);
  } catch {
    return;
  }
  const inputs = new Set();
  if (pad) {
    const button = (i) => pad.buttons[i]?.pressed || pad.buttons[i]?.value > 0.28;
    if (button(14) || pad.axes[0] < -0.48) inputs.add('left');
    if (button(15) || pad.axes[0] > 0.48) inputs.add('right');
    if (button(6)) inputs.add('brake');
    if (button(7)) inputs.add('gas');
    if (button(1) || button(9)) inputs.add('back');
    if (button(0)) inputs.add('horn');
    if (button(12) || pad.axes[1] < -0.5) inputs.add('up');
    if (button(13) || pad.axes[1] > 0.5) inputs.add('down');
  }
  for (const key of inputs)
    if (!padKeys.has(key)) {
      if (mode !== 'race' && key === 'horn') {
        const list = buttons();
        (list.includes(document.activeElement) ? document.activeElement : list[0])?.click();
      } else if (mode !== 'race' && ['up', 'down'].includes(key)) navigate(key === 'down' ? 1 : -1);
      else action(key);
    }
  padKeys = inputs;
}
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof HTMLTextAreaElement && e.code !== 'Escape'))
    return;
  sound.unlock();
  if (
    mode === 'menu' &&
    (e.code === 'Enter' || e.code === 'Space') &&
    !(e.target instanceof HTMLButtonElement)
  ) {
    e.preventDefault();
    if (!e.repeat) $('solo').click();
    return;
  }
  const key = aliases[e.code];
  if (!key || (mode !== 'race' && key !== 'back' && !(mode === 'menu' && ['left', 'right'].includes(key))))
    return;
  e.preventDefault();
  if (e.repeat) return;
  keys.add(key);
  action(key);
});
window.addEventListener('keyup', (e) => keys.delete(aliases[e.code]));
document.addEventListener('pointerdown', () => sound.unlock(), true);
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button') && mode === 'menu') sound.event('select');
  },
  true,
);
for (const btn of $('actions').querySelectorAll('button')) {
  btn.onpointerdown = (e) => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, btn.id);
    btn.classList.add('on');
    action(btn.id);
  };
  btn.onpointerup =
    btn.onpointercancel =
    btn.onlostpointercapture =
      (e) => {
        pointers.delete(e.pointerId);
        btn.classList.remove('on');
      };
  btn.onclick = (e) => {
    if (!e.detail && !e.pointerType) action(btn.id);
  };
}
for (const btn of document.querySelectorAll('[data-id]'))
  btn.onclick = () => select(fleet.indexOf(btn.dataset.id));
$('prev').onclick = () => select(fleet.indexOf(id) - 1);
$('next').onclick = () => select(fleet.indexOf(id) + 1);
$('audio').onclick = () => {
  muted = !muted;
  audio();
  sound.unlock();
};
$('help').onclick = help;
$('exit').onclick = leave;
$('back').onclick = back;
$('pause').onclick = pause;
$('wifi').onclick = pair.open;
$('solo').onclick = () => begin(randomSeed());
function away() {
  clear();
  pair.stop();
  if (mode === 'race') pause();
  sound.stop();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) away();
});
window.addEventListener('blur', () => {
  clear();
  if (!link && mode === 'race') pause();
});
window.addEventListener('pagehide', (e) => {
  if (e.persisted) away();
  else finish();
});
window.addEventListener('district39arcadeexit', finish);
window.addEventListener('district39lifecycle', (e) => {
  if (!e.detail.active) away();
});
window.district39Back = () => {
  back();
  return true;
};
function update(now) {
  if (stopped) return;
  frame = requestAnimationFrame(update);
  if (document.hidden) return;
  gamepad();
  const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.25));
  lastTime = now;
  if (mode === 'race') {
    const controls = { gas: held('gas'), brake: held('brake') };
    if (countdown > 0) {
      const count = Math.ceil(countdown);
      countdown = Math.max(0, countdown - dt);
      if (Math.ceil(countdown) !== count) {
        sound.event(countdown ? 'count' : 'go');
        text('countdown', countdown ? String(Math.ceil(countdown)) : 'GO!');
      }
    } else {
      if (player.elapsed > 0.7) text('countdown', '');
      if (repeated && !held(repeated)) repeated = '';
      if (repeated && player.elapsed > repeatAt) action(repeated);
      lag += dt;
      while (lag >= STEP && !player.done) {
        tick(player, controls, notify);
        lag -= STEP;
      }
      if (link && (player.elapsed >= due || player.done)) {
        link.send({ type: 'state', state: snapshot(player), round });
        due = player.elapsed + 0.066;
      }
      if (player.done) {
        if (player.finished) sound.event('finish');
        result();
        return;
      }
      sound.drive(id, player.speed, controls.brake, siren);
    }
    updateHud();
  }
  if (mode === 'race' || now - lastDraw > 1000 / (mode === 'menu' ? 24 : 8)) {
    scene.render(id, player, opponent, now * 0.001, mode === 'race' && held('brake'), reduced);
    lastDraw = now;
  }
}
async function boot() {
  const img = $('crest');
  img.src = logo;
  await img.decode();
  scene = makeScene($('world'), img);
  audio();
  select(fleet.indexOf(id));
  scene.render(id, null, null, 0, false, reduced);
  $('loading').hidden = true;
  setMode('menu');
  frame = requestAnimationFrame(update);
}
boot().catch((err) => {
  console.error(err);
  $('loading').innerHTML =
    '<div>3D graphics could not start.<br>Try a browser with WebGL 2 enabled.<div class="stack"><button id="reload">Retry</button><button id="return">Arcade</button></div></div>';
  $('reload').onclick = () => location.reload();
  $('return').onclick = leave;
});
