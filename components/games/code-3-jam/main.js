import { defaultLooks, shuffleLooks } from './looks.js';
import { teams } from './teams.js';
import { gameKit } from './kits.js';
import { easyDunk, newMatch, rookieStarter, step } from './sim.js';
import { stage, markers, gymTour } from './arena.js';
import { courts, defaultCourt, unlockedCourts, isGym } from './courts.js';
import { pads, activePad, poll, listen, sample, sampled, clearInputs } from './input.js';
import {
  buttons,
  selections,
  playersPanel,
  instructions,
  joinSheet,
  summary,
  label,
} from './panels.js';
import { sound } from './sound.js';
import { uniformPreview } from './preview.js';

const el = (id) => document.getElementById(id);
const sheet = el('sheet'),
  menu = el('menu'),
  game = el('game'),
  canvas = el('court');
const fresh = () => ({
  looks: [...defaultLooks],
  teams: [0, 1],
  kits: [0, 0],
  big: false,
  pro: false,
  court: defaultCourt,
});
let config = fresh(),
  assign = [1, 0, 0, 0],
  quick = false,
  mode = 'menu',
  unlocked = unlockedCourts(),
  audio = true;
let match,
  arena,
  preview,
  lobbyKey,
  revision = 0,
  elapsed = 0,
  earned = [],
  messageUntil = 0,
  eventID = -1,
  frame,
  previous = 0;
let socket,
  room,
  seat = -1,
  device = 1,
  transmit = 0,
  disposed = false,
  active = window.district39ArcadeActive?.() !== false;
const isHost = () => room && room.host === seat;
const playing = () => mode === 'play';
let manualSlots = false,
  manualLan = false,
  padLabel = '';
const padInfo = document.createElement('span');
padInfo.className = 'pad-info';
padInfo.setAttribute('aria-live', 'polite');
menu.append(padInfo);
window.addEventListener('pointerdown', () => document.body.classList.remove('pad-mode'), true);
function padNavigate(direction) {
  document.body.classList.add('pad-mode');
  if (mode === 'help' && ['Up', 'Down'].includes(direction)) {
    sheet.scrollBy(0, (direction === 'Up' ? -1 : 1) * sheet.clientHeight * 0.55);
    return;
  }
  // The selected digit is also the cursor, so typing and controller entry can be mixed.
  const code = el('code');
  if (mode === 'lan' && code && document.activeElement === code) {
    if (direction === 'ok') {
      if (code.selectionStart < 5 && code.selectionStart !== code.selectionEnd) {
        code.setSelectionRange(code.selectionStart + 1, code.selectionStart + 2);
        return;
      }
    } else {
      const editing = code.selectionStart !== code.selectionEnd;
      const text = code.value.replace(/\D/g, '').padEnd(6, '0');
      const at = Math.min(5, code.selectionStart);
      const delta = ['Up', 'Right'].includes(direction) ? 1 : -1;
      const focus = editing && ['Left', 'Right'].includes(direction) ? (at + delta + 6) % 6 : at;
      code.value = ['Up', 'Down'].includes(direction)
        ? text.slice(0, at) + ((+text[at] + delta + 10) % 10) + text.slice(at + 1)
        : text;
      code.setSelectionRange(focus, focus + 1);
      return;
    }
  }
  navigate(direction);
}
function syncPad(hardware) {
  const i = activePad(hardware);
  const description =
    i < 0
      ? ''
      : (/xbox/i.test(hardware[i].id) ? 'Xbox · ' : '') +
        'Pad ' +
        (i + 1) +
        ' connected · A to select';
  if (description !== padLabel) {
    padLabel = description;
    padInfo.textContent = description;
  }
  if (mode === 'setup' && !room && !manualSlots) {
    const source = i >= 0 && i < 4 ? i + 3 : 1;
    if (assign[0] !== source) {
      assign[0] = source;
      el('slot0').value = String(source);
    }
  } else if (mode === 'lan' && el('device') && !manualLan) {
    const source = String(i >= 0 && i < 4 ? i + 2 : 0);
    if (el('device').value !== source) el('device').value = source;
  }
}
const labels = markers.map((color, i) => {
  const tag = document.createElement('span');
  tag.style.setProperty('--mark', color);
  tag.append(label(i), document.createElement('i'));
  el('labels').append(tag);
  return tag;
});
try {
  const data = JSON.parse(localStorage.getItem('mems.jam.v1') || '{}');
  unlocked = unlockedCourts(data);
  audio = data.audio !== false;
  for (const [k, v] of Object.entries(data.mix || {})) sound.volume(k, v);
} catch {
  /* Storage is optional in offline WebViews. */
}
function save() {
  try {
    localStorage.setItem(
      'mems.jam.v1',
      JSON.stringify({ dunk: unlocked[1], fire: unlocked[2], audio, mix: sound.levels }),
    );
  } catch {
    /* Session progress still works. */
  }
}
function audioLabel() {
  el('audio').setAttribute('aria-pressed', String(audio));
  el('audio').querySelector('span').textContent = audio ? 'Sound on' : 'Sound off';
}
function toggle() {
  audio = !audio;
  save();
  audioLabel();
  sound.enable(audio && playing());
  if (el('mute')) el('mute').textContent = audio ? 'Sound on' : 'Sound off';
}
audioLabel();
// A missing or corrupt PNG should show the initials even in a lobby redraw.
sheet.addEventListener(
  'error',
  (event) => {
    if (event.target.matches?.('img.patch')) event.target.remove();
  },
  true,
);
function closePreview() {
  preview?.dispose();
  preview = null;
}
function panel(next, html, focus, compact = false) {
  if (next !== 'setup' && next !== 'roster') closePreview();
  const keepScroll = (mode === 'setup' || mode === 'roster') && next === mode ? sheet.scrollTop : 0;
  mode = next;
  sheet.classList.toggle('touring', next === 'tour');
  sheet.hidden = false;
  sheet.innerHTML = '<div class="panel' + (compact ? ' compact' : '') + '">' + html + '</div>';
  menu.inert = true;
  game.inert = true;
  sheet.scrollTop = keepScroll;
  if (focus) el(focus)?.focus({ preventScroll: true });
}
function hideSheet() {
  sheet.classList.remove('touring');
  sheet.hidden = true;
  sheet.replaceChildren();
  menu.inert = false;
  game.inert = false;
}
function stop() {
  closePreview();
  revision++;
  sound.pause();
  clearInputs();
  arena?.dispose();
  arena = null;
  match = null;
  canvas.hidden = game.hidden = true;
}
function disconnect() {
  const old = socket;
  socket = null;
  room = null;
  seat = -1;
  old?.close();
}
function home() {
  stop();
  disconnect();
  hideSheet();
  mode = 'menu';
  menu.hidden = false;
  quick = false;
}
function help(returnTo = home) {
  panel('help', instructions(), 'cancel');
  el('listen').onclick = () => mixer(() => help(returnTo));
  el('cancel').onclick = () => {
    sound.pause();
    returnTo();
  };
}
function mixer(returnTo) {
  const labels = { announcer: 'AI announcer', crowd: 'Crowd', music: 'Music' };
  panel(
    'mix',
    '<h2>Arena sound</h2><p class="hint">Power · AI announcer · live crowd recordings</p>' +
      Object.entries(labels)
        .map(
          ([k, label]) =>
            '<label class="channel">' +
            label +
            '<input type="range" id="mix-' +
            k +
            '" min="0" max="100" step="1" value="' +
            sound.levels[k] +
            '"><output id="pct-' +
            k +
            '">' +
            sound.levels[k] +
            '%</output></label>',
        )
        .join('') +
      buttons(['listen', 'Play sample'], ['mute', audio ? 'Sound on' : 'Sound off'], ['cancel', 'Done', 'primary']) +
      '<details class="attribution"><summary>Recording credits</summary>' +
      sound.credit +
      '</details>',
    'mix-announcer',
    true,
  );
  for (const k of Object.keys(labels))
    el('mix-' + k).oninput = (e) => {
      sound.volume(k, +e.target.value);
      el('pct-' + k).textContent = sound.levels[k] + '%';
      save();
    };
  el('listen').disabled = !audio;
  el('listen').onclick = () => sound.preview();
  el('mute').onclick = () => {
    toggle();
    el('listen').disabled = !audio;
  };
  el('cancel').onclick = () => {
    sound.pause();
    returnTo();
  };
}
function sendSettings() {
  if (isHost()) send({ type: 'settings', settings: config });
}
function showPlayers(roster) {
  try {
    preview ??= uniformPreview();
    preview?.show(sheet.querySelector(roster ? '.portraits' : '.sides'), config, roster);
  } catch {
    closePreview();
  }
}
function selectPlayers(focus = 'look0') {
  const host = !room || isHost();
  panel('roster', playersPanel(config, host), host ? focus : 'cancel');
  showPlayers(true);
  el('cancel').onclick = () => setup('players');
  if (!host) return;
  for (let i = 0; i < 4; i++) {
    const id = 'look' + i;
    el(id).onchange = (e) => {
      config.looks[i] = +e.target.value;
      selectPlayers(id);
      sendSettings();
    };
  }
  el('shuffle').onclick = () => {
    config.looks = shuffleLooks();
    selectPlayers('shuffle');
    sendSettings();
  };
}
async function tourGyms(fromTitle) {
  const id = ++revision;
  menu.hidden = true;
  let current = isGym(config.court) ? config.court : defaultCourt;
  panel('loading', '<h2>Opening the gym…</h2>', null, true);
  const leave = (choose) => {
    closePreview();
    canvas.hidden = true;
    if (choose) config.court = current;
    if (fromTitle) {
      if (choose) el('custom').click();
      else {
        home();
        el('schools').focus();
      }
    } else setup('viewGyms');
  };
  try {
    const kit = await gameKit(teams[config.teams[0]], config.kits[0]);
    await document.fonts?.load?.('36px Fast');
    if (disposed || id !== revision) return;
    const view = gymTour(canvas, kit);
    panel(
      'tour',
      `
      <div class="gymTop"><button id="cancel">‹ Back</button><button id="viewAngle">Change view</button></div>
      <div class="gymBottom"><button id="prevGym" aria-label="Previous gym">‹</button>
      <div class="gymName" aria-live="polite"><span id="gymLocation"></span><h2 id="gymTitle"></h2></div>
      <button id="nextGym" aria-label="Next gym">›</button>
      <button class="primary" id="useGym">Use court »</button></div>`,
      'useGym',
    );
    preview = view;
    canvas.hidden = false;
    function change(delta) {
      current = defaultCourt + ((current - defaultCourt + delta + 3) % 3);
      el('gymTitle').textContent = courts[current];
      el('gymLocation').textContent =
        '0' +
        (current - defaultCourt + 1) +
        ' / 03  ·  ' +
        ['Millstadt, IL', 'Trojans  ·  Millstadt, IL', 'Maroons  ·  Belleville, IL'][
          current - defaultCourt
        ];
      view.show(current);
      view.draw();
    }
    el('prevGym').onclick = () => change(-1);
    el('nextGym').onclick = () => change(1);
    el('viewAngle').onclick = view.flip;
    el('useGym').onclick = () => leave(true);
    el('cancel').onclick = () => leave(false);
    change(0);
  } catch (error) {
    console.error(error);
    closePreview();
    canvas.hidden = true;
    panel(
      'error',
      '<h2>Gym preview unavailable</h2><p>Check WebGL 2 support on this device.</p>' +
        buttons(['cancel', 'Back', 'primary']),
      'cancel',
      true,
    );
    el('cancel').onclick = () => leave(false);
  }
}
function setup(focus) {
  menu.hidden = true;
  const host = !room || isHost();
  const key = room && JSON.stringify([config, room.seats, host, seat]);
  if (room && mode === 'setup' && lobbyKey === key) return;
  lobbyKey = key;
  panel('setup', selections(config, assign, unlocked, room, seat), focus);
  showPlayers(false);
  el('players').onclick = () => selectPlayers();
  el('cancel').onclick = home;
  el('guide').onclick = () => help(() => setup('guide'));
  if (!room) el('viewGyms').onclick = () => tourGyms(false);
  if (!host) return;
  const choose = (id, change) => {
    el(id).onchange = (e) => {
      change(+e.target.value);
      setup(id);
      sendSettings();
    };
  };
  for (const t of [0, 1]) {
    choose('team' + t, (n) => (config.teams[t] = n));
    choose('kit' + t, (n) => (config.kits[t] = n));
  }
  if (!room) {
    choose('difficulty', (n) => (config.pro = n === 1));
    assign.forEach((_, i) =>
      choose('slot' + i, (n) => {
        manualSlots = true;
        const other = assign.indexOf(n);
        if (n && other !== -1) assign[other] = assign[i];
        assign[i] = n;
      }),
    );
  }
  for (const opt of el('surface').options) opt.disabled = !unlocked[+opt.value];
  choose('surface', (n) => (config.court = n));
  el('heads').onclick = () => {
    config.big = !config.big;
    setup('heads');
    sendSettings();
  };
  el('start').onclick = () => {
    const fail = (msg) => (el('notice').textContent = msg);
    if (config.teams[0] === config.teams[1] && config.kits[0] === config.kits[1])
      return fail('Use two different uniforms or teams.');
    const hardware = pads();
    if (!room && !assign.some(Boolean))
      return fail('Assign at least one player a keyboard or controller.');
    if (!room && assign.some((d) => d > 2 && !hardware[d - 3]))
      return fail('Press a button on each selected pad, or choose another input.');
    if (room) {
      sound.enable(audio);
      send({ type: 'start', settings: config });
    } else launch();
  };
}
function lan(error = '') {
  const local = typeof window.jamLink === 'function';
  panel('lan', joinSheet(local, ''), local ? 'code' : 'cancel', true);
  el('notice').textContent = error;
  el('cancel').onclick = home;
  if (!local) return;
  manualLan = false;
  el('device').onchange = () => {
    manualLan = true;
  };
  el('code').onkeydown = (e) => {
    if (e.key === 'Enter') el('connect').click();
  };
  el('connect').onclick = () => {
    const code = el('code').value.trim(),
      position = +el('seat').value - 1;
    device = +el('device').value + 1;
    if (!/^\d{6}$/.test(code)) {
      el('notice').textContent = 'Use the six digits shown by your host.';
      return;
    }
    if (device > 2 && !pads()[device - 3]) {
      el('notice').textContent = 'Press a button on the chosen pad first.';
      return;
    }
    el('notice').textContent = 'Joining…';
    el('connect').disabled = true;
    sound.enable(audio);
    let link;
    try {
      link = socket = window.jamLink();
    } catch {
      return lan('Could not connect to the local host.');
    }
    link.onopen = () => send({ type: 'join', code, seat: position < 0 ? undefined : position });
    link.onclose = () => {
      if (socket === link) {
        home();
        lan('Disconnected. Check the host and rejoin.');
      }
    };
    link.onmessage = (e) => {
      if (socket !== link) return;
      const p = JSON.parse(e.data);
      if (p.type === 'welcome') seat = p.seat;
      if (p.type === 'error') {
        if (!room) {
          disconnect();
          lan(p.message);
        } else if (el('notice')) el('notice').textContent = p.message;
        return;
      }
      if (p.type === 'room') {
        const last = room;
        room = p;
        if (room.phase === 'lobby') {
          if (last?.phase === 'play') stop();
          if (!last || last.phase === 'play' || !isHost()) config = room.settings;
          if (!unlocked[config.court] && isHost()) config.court = defaultCourt;
          if (mode === 'roster') {
            if (!isHost() || last?.host !== room.host) selectPlayers();
          } else if (mode !== 'help') setup(isHost() ? 'start' : 'cancel');
        } else if (last?.phase !== 'play') {
          config = room.settings;
          launch();
        } else if (match?.phase === 'final') finished();
        else if (arena && room.paused !== last.paused) showPaused(room.paused);
      }
      if (p.type === 'state') {
        match = p.state;
        if (arena && room?.paused && playing()) showPaused(true);
      }
    };
  };
}
function send(msg) {
  if (socket?.readyState === 1) socket.send(JSON.stringify(msg));
}
function showPaused(pause) {
  clearInputs();
  if (pause) {
    sound.pause();
    panel(
      'paused',
      '<h2>Time out</h2><p>' +
        teams[config.teams[0]].name +
        ' ' +
        match.score[0] +
        ' – ' +
        match.score[1] +
        ' ' +
        teams[config.teams[1]].name +
        '</p>' +
        '<p class="hint">' +
        (room ? 'Play is paused on every device. ' : '') +
        (match.rookie
          ? 'Rookie · Attack ' + (match.rookie.team ? 'left' : 'right') + '. Shoot near the hoop to dunk. No turbo needed.'
          : 'The triangle marks the attacking team. The bar above each player shows turbo.') +
        '</p>' +
        buttons(
          ['mute', audio ? 'Sound on' : 'Sound off'],
          ['mixer', 'Audio mix'],
          ['guide', 'Controls'],
          ['resume', 'Resume »', 'primary'],
        ) +
        buttons(['cancel', room ? 'Leave LAN' : 'Main menu'], isHost() && ['lobby', 'End match'], [
          'exit',
          'Exit game',
        ]),
      'resume',
      true,
    );
    el('mute').onclick = toggle;
    el('mixer').onclick = () => mixer(() => showPaused(true));
    el('guide').onclick = () => help(() => showPaused(true));
    el('resume').onclick = () => pauseGame(false);
    el('cancel').onclick = home;
    el('exit').onclick = () => {
      home();
      window.leaveJam();
    };
    if (el('lobby')) el('lobby').onclick = () => send({ type: 'lobby' });
  } else {
    hideSheet();
    mode = 'play';
    sound.enable(audio && active);
    previous = performance.now();
  }
}
function pauseGame(value = true) {
  if (!match || match.phase === 'final') return;
  if (room) send({ type: 'pause', paused: value });
  else showPaused(value);
}
function finished() {
  panel(
    'final',
    summary(match, config, room, seat, earned),
    !room || isHost() ? 'again' : 'cancel',
    true,
  );
  el('cancel').onclick = home;
  if (el('again'))
    el('again').onclick = () => {
      if (room) send({ type: 'lobby' });
      else launch();
    };
}
async function launch() {
  stop();
  sound.begin(config.teams.map((i) => teams[i].name));
  sound.enable(audio);
  const nr = revision;
  menu.hidden = true;
  panel('loading', '<h2>Taking the court…</h2>', null, true);
  eventID = -1;
  elapsed = 0;
  transmit = 0;
  earned = [];
  el('call').textContent = '';
  if (!room) match = newMatch(undefined, config.pro ? -1 : rookieStarter(assign));
  try {
    const selected = config.teams.map((i) => teams[i]);
    const kits = await Promise.all(selected.map((team, i) => gameKit(team, config.kits[i])));
    await document.fonts?.load?.('36px Fast');
    if (nr !== revision) return;
    for (const [i, id] of ['home', 'away'].entries()) {
      const side = el(id);
      const name = document.createElement('span');
      name.textContent = selected[i].abbr;
      side.replaceChildren(name);
      side.setAttribute('aria-label', selected[i].name);
      if (kits[i].logo) {
        const mark = kits[i].logo.image;
        mark.alt = '';
        side.prepend(mark);
      }
      el(id).style.setProperty('--stripe', kits[i].trim);
      el(id).style.background = kits[i].body;
      el(id).style.color = kits[i].ink;
    }
    arena = stage(canvas, kits, config.big, config.court, config.looks);
    canvas.hidden = game.hidden = false;
    showPaused(!!match && (!!room?.paused || (!room && !active)));
  } catch (error) {
    console.error(error);
    home();
    panel(
      'error',
      '<h2>Court unavailable</h2><p>Code 3 Jam needs WebGL 2. Close other games or try a browser with hardware acceleration.</p>' +
        buttons(['cancel', 'Back', 'primary']),
      'cancel',
      true,
    );
    el('cancel').onclick = home;
  }
}
function updateText(node, value) {
  if (node.textContent !== String(value)) node.textContent = value;
}
function hud(s, humans) {
  const sec = Math.ceil(s.clock);
  updateText(el('clock'), Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'));
  updateText(el('quarter'), s.quarter <= 4 ? 'Q' + s.quarter : 'OT' + (s.quarter - 4));
  updateText(el('shot'), String(Math.ceil(s.shotClock)).padStart(2, '0'));
  for (const [i, id] of ['left', 'right'].entries()) {
    updateText(el(id), s.score[i]);
    el(i ? 'away' : 'home').classList.toggle('attack', s.offense === i);
  }
  for (const [i, tag] of labels.entries()) {
    const text = humans[i] ? (room && i === seat ? 'YOU' : label(i)) : 'CPU';
    if (tag.firstChild.nodeValue !== text) tag.firstChild.nodeValue = text;
  }
  const local = room ? seat : assign.findIndex(Boolean);
  const defending = Math.floor(local / 2) !== s.offense;
  const canDunk = s.rookie && easyDunk(s, local);
  const canCall = s.rookie && s.ball.owner === (local ^ 1) && !humans[local ^ 1];
  updateText(document.querySelector('[data-action=shoot]'), defending ? 'Block' : canDunk ? 'Dunk' : 'Shoot');
  updateText(document.querySelector('[data-action=pass]'), defending ? 'Shove' : canCall ? 'Call' : 'Pass');
  if (eventID !== s.event.id) {
    eventID = s.event.id;
    messageUntil = s.time + (s.phase === 'break' ? 2.5 : 1.53);
    el('call').classList.toggle(
      'flash',
      ['dunk', 'fire', 'shatter', 'oop', 'block', 'three'].includes(s.event.type),
    );
    if (s.rookie && s.event.type === 'tip' && s.quarter === 1) {
      messageUntil = s.time + 3;
      el('call').textContent = (s.rookie.team ? '← Go left' : 'Go right →') + ' · Shoot close to dunk';
    } else el('call').textContent = s.event.text;
  }
  for (const [i, p] of s.players.entries()) {
    if (!humans[i] || (room && seat !== i)) continue;
    for (const [j, key] of [
      [1, 'dunks'],
      [2, 'fires'],
    ]) {
      if (unlocked[j] || !p.stats[key]) continue;
      unlocked[j] = true;
      save();
      earned.push(courts[j]);
      messageUntil = s.time + 2.2;
      el('call').textContent = 'Court unlocked · ' + courts[j];
    }
  }
  if (s.time > messageUntil) updateText(el('call'), '');
}
function draw(now) {
  if (disposed) return;
  frame = requestAnimationFrame(draw);
  const dt = Math.min(0.16, Math.max(0, (now - previous) / 1000));
  previous = now;
  if (!active || mode === 'loading') return;
  const hardware = pads();
  if (!playing()) syncPad(hardware);
  poll(hardware, playing(), padNavigate, back, mode);
  if ((mode === 'setup' || mode === 'roster' || mode === 'tour') && preview) {
    try {
      preview.draw(now);
    } catch {
      closePreview();
    }
  }
  if (!playing() || !arena || !match) return;
  let humans;
  if (room) {
    transmit += dt;
    if (transmit >= 1 / 60) {
      const input = sample(device, hardware, true) || sample(1, hardware, true);
      send({ type: 'input', ...input });
      sampled();
      transmit %= 1 / 60;
    }
    humans = room.seats;
  } else {
    const first = assign.findIndex(Boolean);
    const players = assign.map((d, i) => sample(d, hardware, i === first));
    if (quick) {
      const i = activePad(hardware);
      if (i >= 0) {
        const other = sample(i + 3, hardware);
        for (const key of ['x', 'z', 'turbo', 'shoot', 'pass', 'oop'])
          players[0][key] ||= other[key];
      }
    }
    humans = players.map(Boolean);
    elapsed += dt;
    while (elapsed >= 1 / 60) {
      step(match, players, 1 / 60);
      elapsed -= 1 / 60;
      sampled();
    }
  }
  arena.draw(match, dt, labels, humans);
  sound.tick(match);
  hud(match, humans);
  if (match.phase === 'final') finished();
}
function back() {
  if (mode === 'loading') return;
  if (playing()) pauseGame();
  else if (mode === 'paused') pauseGame(false);
  else if (mode === 'menu') window.leaveJam();
  else if (el('cancel')) el('cancel').click();
}
function navigate(direction) {
  if (playing()) return;
  if (mode === 'tour' && ['Left', 'Right', 'tip'].includes(direction)) {
    el(direction === 'Left' ? 'prevGym' : direction === 'Right' ? 'nextGym' : 'useGym').click();
    return;
  }
  if (direction === 'players') {
    if (mode === 'roster') el('cancel').click();
    else if (mode === 'setup') selectPlayers();
    return;
  }
  if (direction === 'rotate') {
    preview?.flip();
    return;
  }
  if (direction === 'tip') {
    if (mode === 'setup') el('start')?.click();
    return;
  }
  const controls = Array.from(
    (sheet.hidden ? menu : sheet).querySelectorAll('button:enabled,select:enabled,input:enabled'),
  );
  const current = document.activeElement,
    idx = controls.indexOf(current);
  if (idx < 0) {
    if (mode === 'menu') {
      el('quick').focus();
      if (direction !== 'ok') navigate(direction);
      if (direction === 'ok') el('quick').click();
    } else controls[0]?.focus();
    return;
  }
  if (direction === 'ok') {
    if (current.tagName === 'BUTTON') current.click();
    else navigate('Down');
    return;
  }
  const delta = ['Down', 'Right'].includes(direction) ? 1 : -1;
  if (current.type === 'range' && ['Left', 'Right'].includes(direction)) {
    current.value = String(+current.value + delta * 5);
    current.dispatchEvent(new Event('input'));
    return;
  }
  if (current.tagName === 'SELECT' && ['Left', 'Right'].includes(direction)) {
    const options = Array.from(current.options).filter((o) => !o.disabled);
    if (options.length) {
      const i = options.findIndex((o) => o.selected);
      current.value = options[(i + options.length + delta) % options.length].value;
      current.dispatchEvent(new Event('change'));
    }
    return;
  }
  controls[(idx + controls.length + delta) % controls.length]?.focus();
}
el('pause').onclick = () => pauseGame();
el('quick').onclick = () => {
  config = fresh();
  assign = [1, 0, 0, 0];
  manualSlots = false;
  quick = true;
  launch();
};
el('custom').onclick = () => {
  if (!unlocked[config.court]) config.court = defaultCourt;
  const i = activePad(pads());
  if (!manualSlots) assign[0] = i >= 0 && i < 4 ? i + 3 : 1;
  setup('team0');
};
el('schools').onclick = () => tourGyms(true);
el('help').onclick = () => help();
el('audio').onclick = toggle;
el('leave').onclick = () => window.leaveJam();
el('network').onclick = () => lan();
listen(playing, back, navigate);
window.district39Back = () => {
  back();
  return true;
};
function activity(on) {
  active = on;
  if (!on) {
    clearInputs();
    sound.pause();
    if (playing() && !room) pauseGame();
    if (room) send({ type: 'input', x: 0, z: 0 });
  } else if (playing()) sound.enable(audio);
}
window.addEventListener('district39lifecycle', (e) => activity(e.detail.active));
document.addEventListener('visibilitychange', () =>
  activity(!document.hidden && window.district39ArcadeActive?.() !== false),
);
window.addEventListener('blur', () => {
  clearInputs();
  if (playing() && !room) pauseGame();
});
function dispose() {
  if (disposed) return;
  disposed = true;
  cancelAnimationFrame(frame);
  stop();
  disconnect();
  sound.dispose();
}
window.addEventListener('district39arcadeexit', dispose, { once: true });
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) dispose();
  else {
    disconnect();
    home();
  }
});
frame = requestAnimationFrame(draw);
