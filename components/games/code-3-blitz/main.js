import { Match, tick } from './match.js';
import { teams } from './teams.js';
import { drives, TowerRush, assist } from './rush.js';
import {
  boxScore,
  gameClock,
  lineup,
  resultTable,
  skillLabel,
  progress,
  celebration,
  objective,
  hotkeys,
  towerTitle,
} from './presentation.js';
import { OFF, DEF, createGame } from './sim.js';
import { icon, wordmark, diagram } from './graphics.js';
import { preload, preview, uniform } from './gear.js';
import { sound } from './sound.js';
import { broadcast, fieldMix, finishRush } from './broadcast.js';
import { nextCall } from './calls.js';
import { createMixer } from './mixer.js';
import { input } from './input.js';
import { createLocker } from './locker.js';
import { createView } from './view.js';
import { overhead } from './overhead.js';

const $ = (q) => document.querySelector(q);
const game = $('#game');
let locker = null;
let canvas = $('#field'),
  view = null,
  screen = '',
  match = null,
  state = null,
  paused = false,
  playing = false;
let firstPad = 0,
  players = 1,
  sides = [0, 1, 0, 1],
  clubs = [0, 1],
  styles = [0, 1],
  kits = [],
  seat = 0,
  room = null,
  socket = null,
  hosting = false;
let uiKey = '',
  elapsed = 0,
  previousTime = 0,
  raf = 0,
  commentary,
  active = true,
  alive = true;
const ui = input(navigate);
const introductions = { seed: Date.now(), counts: {} };
const mixer = createMixer(() => {
  ui.clear();
  if ($('.tools')) {
    const restore = document.activeElement?.dataset.action === 'mix';
    $('.tools').outerHTML = tools();
    if (restore) $('[data-action=mix]').focus();
  }
});
const hostTeam = teams.find((t) => t.id === 'millstadt-ems');
const tint = ['#f7f615', '#39edff', '#fe667e', '#9eff63'];
const team = (t) => teams[clubs[t]];
const kit = (t) => uniform(team(t), styles[t]);
const btn = (id, label, cls = '', opts = '') =>
  `<button type="button" class="${cls}" data-action="${id}" ${opts}>${label}</button>`;
const glyph = (id, i, label) => btn(id, icon(i), 'tool', `aria-label="${label}" title="${label}"`);
function tools() {
  return (
    '<div class="tools">' +
    btn('mix', 'Sound', 'tool mix', 'aria-label="Sound settings" aria-haspopup="dialog"') +
    glyph('audio', sound.on ? 'loud' : 'muted', sound.on ? 'Mute sound' : 'Enable sound') +
    (document.fullscreenEnabled || document.webkitFullscreenEnabled
      ? glyph('full', 'full', 'Toggle fullscreen')
      : '') +
    '</div>'
  );
}
function top(label = 'Back') {
  return '<header>' + btn('back', icon('back') + label, 'back') + tools() + '</header>';
}
function startBtn(id, label) {
  return btn(id, '<span>' + label + '</span>' + icon('go'), 'primary');
}
function open(id, html, focus) {
  if (locker && id !== 'inspect') {
    locker.dispose();
    locker = null;
  }
  screen = id;
  game.className = id;
  game.innerHTML = html;
  if (focus) $(focus)?.focus({ preventScroll: true });
}
let rush = null,
  previousSetup,
  rushCount = 1,
  highScore = 0,
  summary = null,
  opening = null,
  soloLevel = 'rookie';
const level = () => (rush ? 'rush' : players === 1 ? soloLevel : 'pro');
const runAssist = { rookie: true, pro: false, rush: true };
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const touchMode = () => window.matchMedia('(pointer:coarse),(max-width:760px)').matches;
const assistButton = () => {
  const on = runAssist[level()];
  return btn('assist', 'Run assist · ' + (on ? 'On' : 'Off'), 'assist', 'aria-pressed="' + on + '"');
};
function soloOptions() {
  const choice = (id, name) =>
    btn(id, name, soloLevel === id ? 'chosen' : '', 'aria-pressed="' + (soloLevel === id) + '"');
  return (
    '<div class="difficulty" role="group" aria-label="Solo difficulty and controls">' +
    choice('rookie', 'Rookie · Easy') + choice('pro', 'Pro') + assistButton() + '</div>'
  );
}
function ensureView() {
  canvas.hidden = false;
  if (!view) {
    try {
      view = createView(canvas);
    } catch {
      const fresh = canvas.cloneNode();
      canvas.replaceWith(fresh);
      canvas = fresh;
      view = overhead(canvas);
    }
  }
}
function towerMenu(focus) {
  if (!rush) {
    previousSetup = { clubs, styles };
    clubs = [0, 1];
    styles = [0, 1];
  }
  rush = new TowerRush(rushCount);
  ui.clear();
  updateKits();
  ensureView();
  state = { s: createGame([0]) };
  open(
    'game tower',
    top() +
      '<section class="sheet tower-panel"><small class="kicker">Millstadt EMS &nbsp; / &nbsp; Pass &amp; play</small><h2>Tower Rush</h2>' +
      '<p>Four downs to score. Share one controller, keyboard or screen.</p>' +
      '<div class="stops">' +
      drives
        .map(
          (d, i) =>
            '<div><span>0' +
            (i + 1) +
            '</span><strong>' +
            d.name +
            '</strong><b>' +
            d.yards +
            ' yd</b></div>',
        )
        .join('') +
      '</div>' +
      '<div class="couch"><span>Players</span>' +
      [1, 2, 3, 4]
        .map((n) =>
          btn(
            'rushcount' + n,
            n,
            rushCount === n ? 'chosen' : '',
            'aria-pressed="' + (rushCount === n) + '"',
          ),
        )
        .join('') +
      '</div>' +
      assistButton() +
      '<p class="price">10 pts per yard · 40 per escape · 250 per TD<br>50 extra for each unused down on a TD</p>' +
      startBtn('rushstart', 'Start challenge') +
      (highScore
        ? '<small>Session best · ' + highScore + ' pts</small>'
        : '<small>Run assist moves the ball carrier forward when you let go.</small>') +
      '</section>',
    focus ? '[data-action=' + focus + ']' : undefined,
  );
  renderTower();
}
function renderTower() {
  view.render(state.s, kits, 1 / 60, false, 0.7);
  lastSize = screenSize();
}
function startDrive() {
  clubs = [teams.indexOf(hostTeam), teams.findIndex((t) => t.id === rush.drive.opponent)];
  summary = null;
  begin();
}
function finalPanel(s) {
  if (rush) {
    if (!summary) {
      const player = rush.player;
      summary = { player, ...rush.finish(s) };
      if (rush.done) {
        const score = rush.leaders[0].points;
        summary.record = score > highScore;
        highScore = Math.max(highScore, score);
      }
      finishRush(rush, s, sound.cue);
    }
    return (
      '<section class="sheet info finish">' +
      resultTable(rush, summary, highScore) +
      (rush.done
        ? startBtn('restartRush', 'Play again')
        : startBtn('nextDrive', 'P' + (rush.player + 1) + ' ready')) +
      btn('quit', 'Main menu', 'mode') +
      '</section>'
    );
  }
  const winner = +(s.score[1] > s.score[0]);
  const name = clubs[0] === clubs[1] ? (winner ? 'Away' : 'Home') : team(winner).name;
  return (
    '<section class="sheet info finish"><small class="kicker">Millstadt EMS &nbsp; / &nbsp; ' +
    (s.quarter > 4 ? 'Overtime final' : 'Final score') +
    '</small><h2>' +
    (s.score[0] === s.score[1] ? 'Tie game' : name + ' wins') +
    '</h2>' +
    boxScore(s, [team(0), team(1)]) +
    (socket ? '' : startBtn('again', 'Rematch')) +
    btn('quit', 'Main menu', 'mode') +
    '</section>'
  );
}
function cinematic() {
  const labels = 'Millstadt, Illinois';
  open(
    'game opening',
    '<div class="present"><small class="kicker">' +
      labels +
      '</small>' +
      lineup(kits, [team(0).name, team(1).name]) +
      '<strong>' +
      'Gain 30 yards in four downs' +
      ' &nbsp; · &nbsp; Play upfield ↑</strong></div>' +
      btn('jumpIntro', 'Skip ' + icon('go'), 'skip'),
  );
}
function skipIntro() {
  opening = null;
  uiKey = '';
  ui.clear();
}
function contrast(i) {
  const other = 1 - i;
  const color = (k) =>
    k.jersey
      .slice(1)
      .match(/../g)
      .map((c) => parseInt(c, 16));
  const a = color(kit(i));
  const weight = (k) => color(k).reduce((sum, c, j) => sum + Math.abs(a[j] - c) * [0.3, 0.55, 0.15][j], 0);
  if (weight(kit(other)) < 42) {
    const distances = [0, 1, 2].map((n) => weight(uniform(team(other), n)));
    styles[other] = distances.indexOf(Math.max(...distances));
  }
}
function home() {
  opening = null;
  if (rush) {
    ({ clubs, styles } = previousSetup);
    rush = summary = previousSetup = null;
  }
  ui.setFirstPad(0, 4);
  closeSocket();
  playing = false;
  room = null;
  seat = 0;
  state = null;
  match = null;
  paused = false;
  hosting = false;
  canvas.hidden = true;
  ui.clear();
  sound.hush();
  open(
    'home',
    top(window.blitzConnect ? 'LAN lobby' : 'EMS Arcade') +
      `<section class="intro"><div class="brandline"><i></i>Millstadt EMS<i></i></div><h1>${wordmark}</h1>
      <div class="tag"><i></i>7 ON 7 &nbsp; ARCADE FOOTBALL<i></i></div>
      <nav>${startBtn('setup', 'Play game')}${btn('tower', towerTitle, 'mode rushlink')}<div class="quicklinks">${btn('lan', icon('lan') + 'LAN play', 'mode')}${btn('help', icon('book') + 'How to play', 'mode')}</div></nav>
    </section><footer><span>${icon('people')}1–4 players</span><b></b><span>${icon('pad')}Controller support</span></footer>`,
  );
  preload(hostTeam, refreshKits);
  for (const t of [0, 1]) preload(team(t));
}
function refreshKits() {
  kits = [kit(0), kit(1)];
  for (const i of [0, 1]) {
    const target = $('#preview' + i);
    if (target) target.innerHTML = preview(kits[i], i);
  }
  if (screen === 'game tower') renderTower();
  if (screen === 'game opening') cinematic();
  if (screen === 'inspect') locker?.show($('.rotate'), kits[inspecting]);
  if (playing) uiKey = '';
}
function updateKits() {
  kits = [kit(0), kit(1)];
  for (const t of [0, 1]) preload(team(t), refreshKits);
}
const shirtChoices = (i) =>
  ['Home', 'Away', 'Alt']
    .map((n, j) =>
      btn('kit' + i + j, n, styles[i] === j ? 'chosen' : '', 'aria-pressed="' + (j === styles[i]) + '"'),
    )
    .join('');
let inspecting = 0;
function inspectKit(i, focus) {
  inspecting = i;
  updateKits();
  open(
    'inspect',
    top('Teams') +
      `<section class="locker">
    <h2>${team(i).name}</h2>
    <div class="turntable">${glyph('prev' + i, 'left', 'Previous team')}
      <div class="showcase">
        ${btn('turn', '<span>' + icon('rotate') + 'Rotate</span>', 'rotate', 'hidden aria-label="Rotate player"')}
        <div id="preview${i}">${preview(kits[i], i)}</div>
      </div>
      ${glyph('next' + i, 'right', 'Next team')}</div>
    <div class="shirts">${shirtChoices(i)}</div>
    ${btn('back', 'Use uniform', 'primary')}
    </section>`,
    focus ? '[data-action="' + focus + '"]' : undefined,
  );
  locker ??= createLocker();
  locker?.show($('.rotate'), kits[i]);
}
function setup(focus, intro) {
  updateKits();
  const matchup = [0, 1]
    .map((i) => {
      const k = kits[i],
        t = team(i);
      return `<article class="team" style="--club:${t.colors[0]};--trim:${t.colors[1]}">
      <div class="side">${i ? 'Away' : 'Home'}<small>${
        hosting
          ? i
            ? 'P2 + P4'
            : 'P1 + P3'
          : sides
              .slice(0, players)
              .map((s, j) => (s === i ? 'P' + (j + 1) : ''))
              .filter(Boolean)
              .join(' + ') || 'CPU'
      }</small></div>
      <div class="pickteam">${glyph('prev' + i, 'left', 'Previous ' + (i ? 'away' : 'home') + ' team')}<button class="jersey" data-action="inspect${i}" aria-label="Enlarge ${t.name} uniform" title="View uniform"><span id="preview${i}">${preview(k, i)}</span>${icon('full')}</button>${glyph('next' + i, 'right', 'Next ' + (i ? 'away' : 'home') + ' team')}</div>
      <div class="teamname"><span>${t.name}</span><select aria-label="${i ? 'Away' : 'Home'} team" data-team="${i}">${teams.map((team, j) => `<option value="${j}" ${j === clubs[i] ? 'selected' : ''}>${team.name}</option>`).join('')}</select></div>
      <div class="shirts">${shirtChoices(i)}</div>
    </article>`;
    })
    .join('<strong class="versus">VS</strong>');
  open(
    'setup',
    top() +
      `<section class="sheet"><h2>Choose teams</h2>
    <div class="duel">${matchup}</div>
    ${
      hosting
        ? '<p>Share the room code after creating your game.</p>'
        : `<div class="couch"><span>Players</span>${[1, 2, 3, 4].map((n) => btn('size' + n, n, players === n ? 'chosen' : '')).join('')}<em></em>${sides
            .slice(0, players)
            .map((s, i) =>
              btn(
                'side' + i,
                'P' + (i + 1) + ' · ' + team(s).short,
                'assign',
                `style="color:${tint[i]}" aria-label="Switch P${i + 1} team"`,
              ),
            )
            .join('')}</div>`
    }
    ${!hosting && players > 1 ? btn('padslot', icon('pad') + 'First controller · P' + (firstPad + 1), 'padslot') : ''}
    ${hosting ? '' : players === 1 ? soloOptions() : assistButton()}
    ${startBtn('kick', hosting ? 'Create room' : 'Kick off')}${hosting ? '' : players > 1
      ? '<small>Tap a player to swap sides. CPU fills open spots.</small>'
      : soloLevel === 'rookie'
        ? '<small>Take your time picking plays. The defense gives you more time to pass.</small>'
        : '<small>Full-speed defense and a 20-second play timer.</small>'}</section>`,
    focus ? '[data-action="' + focus + '"]' : null,
  );
  if (intro != null) {
    const note = $('.sheet > small') || $('.sheet > p');
    const hint = note.textContent;
    note.setAttribute('aria-live', 'polite');
    note.textContent = nextCall(introductions, 'intro', { club: team(intro).name });
    setTimeout(() => {
      if (note.isConnected) note.textContent = hint;
    }, 3000);
  }
}
function help() {
  open(
    'help',
    top() +
      `<section class="sheet info"><h2>How to play</h2>
    <p>Go upfield. Gain <b>30 yards in four downs</b> or hand the ball over. Touchdowns score 7. Each quarter lasts two minutes. The final second is saved for a live play.</p>
    <p><b>Rookie</b> lets you pick plays with the clock stopped, gives you more time to pass and starts with run assist on. Try Fast Lane for a handoff. <b>Pro</b> brings back the 20-second play timer and full-speed defense.</p>
    <p><b>Overtime</b> Tied after four? A coin toss gives one team the ball at midfield. No clock. The first touchdown or two-point safety wins!</p>
    <div class="commands"><b>Action</b><b>Keyboard · P1</b><b>Pad / stick</b>
    <span>Move · turbo</span><span>WASD · L Shift</span><span>Stick · RB / RT</span>
    <span>Pass to A / B / C</span><span>J / K / L</span><span>A / B / X</span>
    <span>QB scramble</span><span>I</span><span>Y</span>
    <span>Spin · hurdle</span><span>J · K</span><span>A · B</span>
    <span>Hit or contest · switch</span><span>J · K</span><span>A · B</span>
    <span>Pause</span><span>Esc</span><span>Start</span></div>
    <p>Run assist keeps you moving upfield after a catch or handoff. Steer to dodge, use turbo in space. On defense, press Hit while the ball is in the air to contest the catch.</p>
    <p><b>On fire</b> boosts speed after two straight catches by one receiver or two consecutive sacks. Trick plays handle their own handoffs. Choose a play with 1–6 or arrows and Enter.</p>
    <p>Use up to four pads, including USB arcade sticks with buttons 1–5. Select the first controller’s player during setup to mix keyboard and gamepad controls. Keyboard layouts below follow move, turbo, then A / B / C / D.</p>
    <p>P2 · Arrows, right Shift, numpad 1 / 2 / 3 / 5<br>P3 · TFGH, R, V / B / N / Y<br>P4 · 8 7 0 9, minus, U / O / P / [</p>
    ${startBtn('back', 'Got it')}</section>`,
  );
}
function lan(note = '') {
  closeSocket();
  sound.hush();
  hosting = false;
  room = null;
  playing = false;
  seat = 0;
  paused = false;
  canvas.hidden = true;
  const local = window.blitzConnect;
  open(
    'lan',
    top() +
      `<section class="sheet info"><h2>LAN play</h2>${
        local
          ? `
    <p>Open <b id="server"></b> on the other players’ devices. Use the same Wi-Fi and share the six-character code.</p>
    ${startBtn('create', 'Host game')}<div class="join"><input maxlength="6" autocomplete="off" autocapitalize="characters" aria-label="Room code" placeholder="CODE">${btn('join', 'Join room', 'mode')}</div>
    <p>Each side calls its plays privately. The play caller rotates among teammates.</p>`
          : `
    <p>For private play calls on separate screens, start the Code 3 Blitz host on a computer on your Wi-Fi.</p>
    <p>From the game source folder, run <b>npm run lan</b>. Open the local address it prints on each device, choose LAN play, then host or enter the room code.</p>
    <p>The public HTTPS page and offline cabinets stay separate from the local server. Use a trusted HTTPS host for gamepads on other devices.</p>
    ${startBtn('back', 'Back to menu')}`
      }
    <p class="error" role="status"></p></section>`,
  );
  if (local)
    $('#server').textContent = ['localhost', '127.0.0.1'].includes(location.hostname)
      ? 'the Wi-Fi address printed in Terminal'
      : location.origin;
  $('.error').textContent = note;
}
function send(data) {
  if (socket?.readyState === 1) socket.send(JSON.stringify(data));
}
function closeSocket() {
  if (socket) {
    socket.onclose = socket.onmessage = socket.onopen = null;
    socket.close();
    socket = null;
  }
}
function connect(payload) {
  closeSocket();
  try {
    socket = window.blitzConnect();
  } catch {
    return lan('Could not connect. Check the host address.');
  }
  socket.onopen = () => send(payload);
  socket.onclose = () => lan('Connection closed. Check the room and rejoin.');
  socket.onmessage = (e) => {
    const data = JSON.parse(e.data);
    if (data.type === 'error') return lan(data.message);
    if (data.type === 'lobby') {
      room = data;
      seat = room.seat;
      clubs = room.teams;
      styles = room.kits;
      updateKits();
      open(
        'lobby',
        top() +
          `<section class="sheet info"><h2>Room code</h2><strong class="code">${room.code}</strong>
      <p>${team(0).name} vs ${team(1).name}</p><p>You're P${seat + 1} · ${team(seat % 2).name} · ${data.count} / 4 joined</p>
      ${seat === 0 ? startBtn('start', 'Kick off') : '<p>Waiting for the host to kick off…</p>'}</section>`,
      );
    } else if (data.type === 'state') {
      if (!playing) begin();
      state = data;
      if (data.paused !== paused) {
        if (mixer.visible) mixer.close();
        paused = data.paused;
        uiKey = '';
        if (paused) pauseMenu();
      }
    }
  };
}
function begin() {
  if (mixer.visible) mixer.close();
  // A rematch can start directly from the previous game's final applause.
  sound.hush();
  match = socket
    ? null
    : rush
      ? new Match([0], rush.seed + rush.round, rush.drive)
      : new Match(sides.slice(0, players), undefined, null, level());
  state = match?.state();
  elapsed = 0;
  commentary = broadcast([team(0).name, team(1).name], sound.cue);
  uiKey = '';
  playing = true;
  paused = false;
  ui.setFirstPad(socket || rush ? 0 : firstPad, socket || rush ? 1 : players);
  ui.clear();
  updateKits();
  ensureView();
  if (!socket && !reduced.matches && !rush) {
    opening = 0;
    cinematic();
    sound.play();
    commentary(state);
  }
}
function pauseMenu() {
  ui.clear();
  sound.hush();
  open(
    'pause',
    `<section class="sheet info timeout"><h2>Time out</h2>${rush ? '<p>Player ' + (rush.player + 1) + ' · ' + rush.drive.name + ' · ' + (100 - state.s.los) + ' yards to go</p>' : boxScore(state.s, [team(0), team(1)])}${socket ? '' : assistButton()}${seat === 0 ? startBtn('resume', 'Resume') : '<p>Waiting for the host</p>'}${btn('quit', 'Leave match', 'mode')}${tools()}</section>`,
  );
}
function pause(value) {
  if (socket) {
    if (seat === 0) send({ type: 'pause', paused: value });
    else if (value) {
      paused = true;
      pauseMenu();
    } else {
      paused = false;
      uiKey = '';
    }
    return;
  }
  paused = value;
  uiKey = '';
  if (paused) pauseMenu();
}
function scoreboard(s) {
  if (rush)
    return (
      '<div class="scoreboard"><span>Tower Rush</span><div>P' +
      (rush.player + 1) +
      ' &nbsp; <strong>' +
      rush.rows[rush.player].points +
      ' pts</strong></div><span>' +
      (rush.round + 1) +
      ' / 3</span></div><div class="down" id="distance">Down ' +
      s.down +
      ' of 4 · ' +
      (100 - s.los) +
      ' yd to goal</div>' +
      glyph('pause', 'pause', 'Pause match')
    );
  const club = (t) =>
    `<span class="scoreteam" style="--band:${team(t).colors[1]}">${s.off === t ? icon('ball') : ''}${kits[t].logo ? '<img class="scorecrest" src="' + kits[t].logo.src + '" alt="">' : ''}${clubs[0] === clubs[1] ? (t ? 'Away' : 'Home') : team(t).short}<strong id="pts${t}">${s.score[t]}</strong></span>`;
  return `<div class="scoreboard">${club(0)}<div>${s.quarter > 4 ? '' : 'Q' + s.quarter} <strong id="clock"></strong></div>${club(1)}</div>
  <div class="down" id="distance">${['', '1st', '2nd', '3rd', '4th'][s.down]} &amp; ${s.target === 100 ? 'goal' : s.target - s.los} &nbsp; · &nbsp; ${s.los <= 50 ? s.los : 'Opp ' + (100 - s.los)} YD</div>
  ${glyph('pause', 'pause', 'Pause match')}`;
}
function caller() {
  const { s, callers, locked } = state;
  return [s.off, 1 - s.off].find((t) => !locked[t] && (!socket || callers[t] === seat));
}
function playbook(s) {
  const t = caller(),
    offense = t === s.off;
  if (t == null) return '<div class="ready">Waiting for play calls <b id="seconds"></b></div>';
  const cards = (offense ? OFF : DEF)
    .map((p, n) =>
      btn(
        'play' + n,
        `<div><span>${n + 1}</span> ${p.name}</div>${diagram(n + (offense ? 0 : 6))}<small>${p.hint}</small>`,
        'play ' +
          (offense ? (n === 3 ? 'run' : n > 3 ? 'trick' : 'pass') : n === 0 || n === 3 ? 'run' : 'pass'),
      ),
    )
    .join('');
  const advice = objective(s, offense);
  return `<section class="book"><div class="sub"><span style="color:${tint[state.callers[t]]}">P${rush ? rush.player + 1 : state.callers[t] + 1} · ${team(t).name}</span>
  <h2>${offense ? 'Offense' : 'Defense'}</h2><span>${rush ? rush.drive.name : s.rookie ? 'Rookie' : 'Pick play &nbsp; <b id="seconds"></b>'}</span></div>
  <div class="goal">${advice}</div><div class="plays">${cards}</div></section>`;
}
function controls(s) {
  const team = s.seats[seat],
    isOff = team === s.off;
  const name = !isOff
    ? [s.flight ? 'Jump' : 'Hit', 'Switch']
    : (s.canPass || (s.exchange && s.attack === 4)) && s.controls[seat] === s.carrier
      ? ['A', 'B', 'C', 'Run']
      : ['Spin', 'Hurdle'];
  const pad = ui.count && (socket || rush || firstPad === 0);
  const text = pad
    ? name.length === 4
      ? 'A · B · X &nbsp; Pass &nbsp; &nbsp; Y &nbsp; Run'
      : 'A &nbsp; ' + name[0] + ' &nbsp; &nbsp; B &nbsp; ' + name[1]
    : name.length === 4
      ? 'J · K · L &nbsp; Pass A / B / C &nbsp; &nbsp; I &nbsp; Run'
      : 'J &nbsp; ' + name[0] + ' &nbsp; &nbsp; K &nbsp; ' + name[1];
  const meters = s.seats
    .map((t, i) =>
      t == null
        ? ''
        : `<label style="--color:${tint[i]}">P${rush ? rush.player + 1 : i + 1} ${teamName(t)}<i><b id="fuel${i}"></b></i></label>`,
    )
    .join('');
  return `<div class="meters">${meters}</div><div class="tips">${text} &nbsp; &nbsp; ${pad ? 'RB' : 'Shift'} &nbsp; Turbo</div>
    <div class="touch"><div data-control="stick"><i></i></div><div class="buttons">${name.map((n, i) => '<button data-control="' + 'abcd'[i] + '">' + n + '</button>').join('')}<button data-control="turbo">Turbo</button></div></div>`;
}
const teamName = (t) => team(t).short;
function label(q, value) {
  const el = $(q);
  if (el && el.textContent !== String(value)) el.textContent = value;
}
function showGame(dt) {
  const { s, stage, round, result, locked } = state;
  const mix = fieldMix(state);
  if (active && !document.hidden && stage !== 'final') {
    sound.play();
    sound.mix(mix);
  }
  const caption = rush && stage === 'final' ? '' : commentary(state, mix);
  const key = [
    round,
    stage,
    ui.count,
    s.seats.join(','),
    state.callers.join(','),
    stage === 'pick' && locked.join(),
    s.canPass,
    s.carrier,
    !!s.flight,
    !!s.exchange,
    s.quarter,
  ].join('-');
  const redraw = key !== uiKey;
  if (redraw) {
    uiKey = key;
    let overlay = '';
    if (stage === 'pick') overlay = playbook(s);
    if (stage === 'set') {
      const offense = s.seats[seat] === s.off;
      const device = ui.count && (socket || rush || firstPad === 0) ? 'pad' : touchMode() ? 'touch' : 'keys';
      const hint =
        offense && s.seats.length > 1 && s.controls[seat] !== s.carrier
          ? 'Run upfield and get open.'
          : hotkeys(offense, device, match?.picks[s.off]);
      overlay = '<div class="ready">Ready!<small>' + hint + '</small></div>';
      ui.clear();
    }
    if (stage === 'live') overlay = controls(s) + '<div class="skill"></div>';
    if (stage === 'dead' || stage === 'replay')
      overlay =
        (stage === 'dead' && s.end?.kind === 'touchdown' && !reduced.matches ? celebration() : '') +
        `<div class="banner">${stage === 'replay' ? '<b>Replay · 0.4×</b>' : ''}${result}</div>` +
        (seat === 0 ? btn('skip', 'Skip ' + icon('go'), 'skip') : '');
    if (stage === 'break')
      overlay =
        s.quarter > 4
          ? '<div class="ready">Overtime<small>Next score wins!</small></div>'
          : '<div class="ready">' + (s.quarter === 3 ? 'Halftime · ' : '') + 'Quarter ' + s.quarter + '</div>';
    if (stage === 'final') overlay = finalPanel(s);
    // Preserve pointer capture through a handoff, catch or throw.
    if (stage === 'live' && screen === 'game live' && $('.touch')) {
      const next = document.createElement('div');
      next.innerHTML = overlay;
      $('.tips').replaceWith(next.querySelector('.tips'));
      $('.meters').replaceWith(next.querySelector('.meters'));
      for (const action of ['a', 'b', 'c', 'd']) {
        const query = '[data-control=' + action + ']',
          before = $(query),
          after = next.querySelector(query);
        if (before && after) before.textContent = after.textContent;
        else if (before) before.remove();
        else if (after) $('[data-control=turbo]').before(after);
      }
    } else
      open(
        'game ' + stage,
        (stage === 'final' ? '' : scoreboard(s)) + overlay + '<div class="caption" aria-live="polite"></div>',
      );
  }
  label('#clock', gameClock(s));
  for (let i = 0; i < 2; i++) label('#pts' + i, s.score[i]);
  if (stage === 'pick') label('#seconds', state.seconds);
  if (stage === 'live') {
    const tag = skillLabel(s);
    label('.skill', tag);
    label('#distance', s.down + ['', 'st', 'nd', 'rd', 'th'][s.down] + ' · ' + progress(s));
    s.controls.forEach((n, i) => {
      const p = s.players[n],
        bar = $('#fuel' + i);
      if (bar && p) {
        bar.style.transform = 'scaleX(' + p.turbo + ')';
        bar.parentElement.parentElement.classList.toggle('fire', p.fire);
      }
    });
  }
  label('.caption', caption);
  if (redraw || stage === 'live' || stage === 'replay' || screenSize() !== lastSize) {
    view.render(s, kits, dt, stage === 'replay');
    lastSize = screenSize();
  }
}
let lastSize = '';
const screenSize = () => innerWidth + 'x' + innerHeight;
function choose(n) {
  const t = caller();
  if (t == null || state.stage !== 'pick') return;
  if (socket) send({ type: 'choose', n, round: state.round });
  else {
    match.choose(state.callers[t], n, state.round);
    state = match.state();
  }
}
function leave() {
  home();
}
function back() {
  if (mixer.visible) return mixer.close();
  if (opening != null) return skipIntro();
  if (screen === 'inspect') return setup('inspect' + inspecting);
  if (screen === 'home') return window.blitzConnect ? lan() : window.blitzExit();
  if (playing) {
    if (state?.stage === 'final') return leave();
    if (seat !== 0) {
      if (state.paused) return;
      if (screen === 'guest') {
        uiKey = '';
        screen = '';
      } else {
        sound.hush();
        open(
          'guest',
          '<section class="sheet info"><h2>Leave game?</h2><p>The game continues for the other players.</p>' +
            startBtn('back', 'Keep playing') +
            btn('quit', 'Leave match', 'mode') +
            tools() +
            '</section>',
        );
        ui.clear();
      }
      return;
    }
    return pause(!paused);
  }
  if (screen === 'lobby' || hosting) return lan();
  home();
}
function action(id) {
  if (!id) return;
  if (id === 'audio') {
    sound.toggle();
    $('.tools').outerHTML = tools();
    return;
  }
  sound.tap();
  if (id === 'mix') return mixer.show();
  if (id === 'full') {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    else
      (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)?.call(
        document.documentElement,
      );
  }
  if (id === 'jumpIntro') return skipIntro();
  if (id === 'tower') return towerMenu();
  if (id.startsWith('rushcount')) {
    rushCount = +id.at(-1);
    return towerMenu(id);
  }
  if (id === 'rushstart' || id === 'nextDrive' || id === 'restartRush') {
    if (id === 'restartRush') rush = new TowerRush(rushCount);
    return startDrive();
  }
  if (id === 'rookie' || id === 'pro') {
    soloLevel = id;
    return setup(id);
  }
  if (id === 'assist') {
    runAssist[level()] = !runAssist[level()];
    const b = $('.assist');
    b.outerHTML = assistButton();
    $('.assist').focus({ preventScroll: true });
    return;
  }
  if (id === 'turn') locker?.turn();
  if (id === 'back') back();
  if (id.startsWith('inspect')) inspectKit(+id.at(-1));
  if (id === 'setup') {
    hosting = false;
    setup();
  }
  if (id === 'help') help();
  if (id === 'lan') lan();
  if (id === 'create') {
    hosting = true;
    setup();
  }
  if (id === 'join') connect({ type: 'join', code: $('.join input').value.trim().toUpperCase() });
  if (id === 'start') send({ type: 'start' });
  if (id === 'kick') {
    if (hosting) connect({ type: 'create', teams: clubs, kits: styles });
    else begin();
  }
  if (id === 'again') begin();
  if (id === 'pause' || id === 'resume') back();
  if (id === 'quit') leave();
  if (id === 'skip') {
    if (socket) send({ type: 'skip' });
    else match.skip();
  }
  if (id.startsWith('play')) choose(+id.at(-1));
  if (id.startsWith('size')) {
    players = +id.at(-1);
    firstPad %= players;
    setup(id);
  }
  if (id === 'padslot') {
    firstPad = (firstPad + 1) % players;
    setup(id);
  }
  if (id.startsWith('side')) {
    sides[id.at(-1)] ^= 1;
    setup(id);
  }
  if (id.startsWith('kit')) {
    styles[id[3]] = +id[4];
    contrast(+id[3]);
    if (screen === 'inspect') return inspectKit(inspecting, id);
    setup(id);
  }
  if (id.startsWith('prev') || id.startsWith('next')) {
    const i = +id.at(-1);
    clubs[i] = (clubs[i] + (id[0] === 'p' ? -1 : 1) + teams.length) % teams.length;
    contrast(i);
    if (screen === 'inspect') return inspectKit(inspecting, id);
    setup(id, i);
  }
}
function navigate(dir, pad) {
  if (mixer.visible) return mixer.navigate(dir);
  if (opening != null) {
    if (['ok', 'start', 'back'].includes(dir)) skipIntro();
    return;
  }
  if (dir === 'back' && (!playing || screen === 'guest' || paused || state?.stage === 'final' || pad == null))
    return action('back');
  if (dir === 'start' && playing) return action('back');
  if (playing && !paused && screen !== 'guest') {
    if (!socket && pad != null && state?.stage === 'pick' && state.callers[caller()] !== pad) return;
    if (state?.stage === 'pick') {
      if (typeof dir === 'number') return action('play' + dir);
    } else if (['dead', 'replay'].includes(state?.stage) && dir === 'ok' && seat === 0) return action('skip');
    else if (state?.stage !== 'final') return;
  }
  const buttons = [
    ...game.querySelectorAll(
      'button[data-action]:not(.tool):not(.back),.pickteam button,.turntable .tool,.mix',
    ),
  ].filter((b) => !b.disabled && !b.hidden);
  if (!buttons.length) return;
  let index = buttons.indexOf(document.activeElement);
  const initial = Math.max(0, buttons.indexOf($('.primary')));
  if (dir === 'ok' || dir === 'start') return (index === -1 ? buttons[initial] : buttons[index]).click();
  if (typeof dir === 'number') return;
  const cols = $('.plays') ? getComputedStyle($('.plays')).gridTemplateColumns.split(' ').length : 1;
  const delta = (dir === 'up' || dir === 'left' ? -1 : 1) * (dir === 'up' || dir === 'down' ? cols : 1);
  buttons[((index === -1 ? initial : index) + delta + buttons.length) % buttons.length]?.focus();
}
game.addEventListener('change', (e) => {
  if (e.target.dataset.team != null) {
    clubs[e.target.dataset.team] = +e.target.value;
    contrast(+e.target.dataset.team);
    setup(null, +e.target.dataset.team);
  }
});
game.addEventListener('click', (e) => action(e.target.closest('[data-action]')?.dataset.action));
game.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') action('join');
});
function sleep() {
  ui.clear();
  sound.hush();
  if (match && playing && !paused && opening == null && state?.stage !== 'final') pause(true);
}
window.district39Back = () => {
  back();
  return true;
};
addEventListener('district39lifecycle', (e) => {
  active = e.detail.active;
  if (!active) sleep();
});
addEventListener('district39arcadeexit', () => {
  alive = false;
  cancelAnimationFrame(raf);
  closeSocket();
  locker?.dispose();
  view?.dispose();
  sound.dispose();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sleep();
});
let lastSent = 0;
function loop(now) {
  const dt = Math.min(0.15, (now - previousTime) / 1000);
  previousTime = now;
  ui.poll();
  if (screen === 'game tower' && lastSize !== screenSize()) renderTower();
  if (playing && !paused && state && active && !document.hidden && opening != null) {
    opening = Math.min(1, opening + dt / 2.4);
    view.render(state.s, kits, dt, false, opening);
    if (opening >= 1) skipIntro();
  } else if (playing && !paused && state && opening == null) {
    if (match) {
      elapsed += dt;
      while (elapsed >= tick) {
        const inputs = match.s.seats.map((_, i) => ui.read(i));
        if (runAssist[level()]) assist(match.s, inputs);
        match.update(inputs);
        elapsed -= tick;
      }
      state = match.state();
    } else if (now - lastSent > 24) {
      send({ type: 'input', ...ui.read(0) });
      lastSent = now;
    }
    if (screen !== 'guest' || state.stage === 'final') showGame(dt);
  }
  if (alive) raf = requestAnimationFrame(loop);
}
home();
raf = requestAnimationFrame(loop);
