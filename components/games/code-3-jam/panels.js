import { looks } from './looks.js';
import { teams } from './teams.js';
import { kit, logoPath } from './kits.js';
import { markers } from './arena.js';
import { courts } from './art.js';
import { rookieStarter } from './sim.js';
const controls = ['CPU', 'WASD', 'Arrows', 'Pad 1', 'Pad 2', 'Pad 3', 'Pad 4'];
const names = ['Home', 'Away', 'Alternate'];
export const label = (i) => 'P' + (i + 1);
export function buttons(...entries) {
  return (
    '<div class="actions">' +
    entries
      .filter(Boolean)
      .map(
        ([id, name, style = '']) =>
          '<button id="' + id + '" class="' + style + '">' + name + '</button>',
      )
      .join('') +
    '</div>'
  );
}
function choices(id, title, options, selected, disabled = false, order = options.keys()) {
  return (
    '<label>' +
    title +
    '<select id="' +
    id +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    Array.from(
      order,
      (i) =>
        '<option value="' +
        i +
        '" ' +
        (selected === i ? 'selected' : '') +
        '>' +
        options[i] +
        '</option>',
    ).join('') +
    '</select></label>'
  );
}
export function jersey(team, u) {
  const k = kit(team, u),
    logo = logoPath(team);
  return `<span class="shirt" role="img" aria-label="${team.name} · ${names[u]}">
    <svg aria-hidden="true" viewBox="0 0 100 109">
      <path d="M32 3Q50 25 68 3L84 8Q81 36 96 40L91 105H9L4 40Q19 36 16 8Z" fill="${k.body}" stroke="${k.trim}" stroke-width="4"/>
      <path d="M13 29L16 102H10L5 41ZM87 29L84 102H90L95 41Z" fill="${k.trim}"/>
      <path d="M31 4Q50 32 69 4M14 32L18 99H82L86 32" fill="none" stroke="${k.accent}" stroke-width="2"/>
      <path d="M6 43L12 41L15 98H10ZM94 43L88 41L85 98H90Z" fill="#0003"/>
    </svg>
    ${logo ? '<img alt="" class="patch" src="' + logo + '">' : ''}
    <span style="color:${k.ink}">${team.abbr}</span>
  </span>`;
}
export function selections(cfg, assign, unlocked, room, seat) {
  const host = !room || room.host === seat;
  const vsCPU = !room && rookieStarter(assign) >= 0;
  const side = (t) => {
    const team = teams[cfg.teams[t]],
      u = cfg.kits[t];
    const slot = (i) => {
      const n = t * 2 + i;
      if (room)
        return (
          '<span style="color:' +
          markers[n] +
          '">' +
          label(n) +
          ' · ' +
          (seat === n ? 'You' : room.seats[n] ? 'Joined' : 'CPU') +
          '</span>'
        );
      return choices(
        'slot' + n,
        '<span style="color:' + markers[n] + '">' + label(n) + '</span>',
        controls,
        assign[n],
      );
    };
    return (
      '<div class="side" style="--mark:' +
      markers[2 * t] +
      '">' +
      choices(
        'team' + t,
        t ? 'Away · ←' : 'Home · →',
        teams.map((t) => t.name),
        cfg.teams[t],
        !host,
      ) +
      '<div class="turntable" aria-label="Rotate ' +
      team.name +
      ' uniform">' +
      jersey(team, u) +
      '<span class="rotate" aria-hidden="true">↔ Rotate</span></div>' +
      choices('kit' + t, 'Uniform', names, u, !host) +
      '<div class="lineup">' +
      slot(0) +
      slot(1) +
      '</div></div>'
    );
  };
  const alert = cfg.teams[0] === cfg.teams[1] && cfg.kits[0] === cfg.kits[1];
  return (
    '<h2>' +
    (room ? 'LAN lobby' : 'Set up game') +
    '</h2><div class="sides">' +
    side(0) +
    side(1) +
    '</div>' +
    '<div class="settings">' +
    (room ? '' : choices('difficulty', 'Difficulty', ['Rookie', 'Pro'], !vsCPU || cfg.pro ? 1 : 0, !vsCPU)) +
    choices(
      'surface',
      'Court',
      courts.map((name, i) =>
        unlocked[i] || cfg.court === i
          ? name
          : 'Locked · ' + (i === 1 ? 'Make a dunk' : 'Catch fire'),
      ),
      cfg.court,
      !host,
      [3, 4, 5, 0, 1, 2],
    ) +
    (room ? '' : '<button id="viewGyms">View gyms</button>') +
    '<button id="heads" aria-pressed="' +
    cfg.big +
    '" ' +
    (host ? '' : 'disabled') +
    '>Big heads <b>' +
    (cfg.big ? 'ON' : 'OFF') +
    '</b></button></div>' +
    '<p class="notice" id="notice">' +
    (alert
      ? 'Pick a different uniform or opponent.'
      : room
        ? host
          ? 'You’re hosting. Open seats go to the CPU.'
          : 'Waiting for the host to start.'
        : !vsCPU
          ? 'Rookie is available when everyone plays on the same team against the CPU.'
          : cfg.pro
            ? 'Pro · Full-speed opponents. Hold Turbo and Shoot near the hoop to dunk.'
            : 'Rookie · Easier opponents, 20 seconds to shoot and one-button dunks.') +
    '</p>' +
    buttons(
      ['cancel', room ? 'Leave LAN' : 'Back'],
      ['players', 'Players'],
      ['guide', 'Controls'],
      host && ['start', 'Tip off »', 'primary'],
    )
  );
}
export function playersPanel(cfg, host) {
  const cards = cfg.looks
    .map((lookId, i) => {
      const team = teams[cfg.teams[i >> 1]];
      const player = looks[lookId];
      return (
        '<div class="athlete" style="--mark:' +
        markers[i] +
        '"><h3>' +
        label(i) +
        ' · ' +
        team.abbr +
        '</h3>' +
        '<div class="turntable" aria-label="Rotate ' +
        player.name +
        '">' +
        jersey(team, cfg.kits[i >> 1]) +
        '<span class="rotate" aria-hidden="true">↔ Rotate</span></div>' +
        choices(
          'look' + i,
          'Player',
          looks.map((p) => p.name),
          lookId,
          !host,
        ) +
        '</div>'
      );
    })
    .join('');
  return (
    '<h2>Choose players</h2><div class="portraits">' +
    cards +
    '</div><p class="notice">' +
    (host
      ? 'Choose any player for each spot. Xbox · ↑ ↓ change spots · ← → pick a player · X rotates · Y returns.'
      : 'The host picks the lineup. Rotate any player to see their uniform.') +
    '</p>' +
    buttons(host && ['shuffle', 'Shuffle'], ['cancel', 'Done »', 'primary'])
  );
}
export function instructions() {
  return (
    '<h2>Controls</h2><table><thead><tr><th>Action</th><th>WASD</th><th>Arrows</th><th>Xbox / stick</th></tr></thead><tbody>' +
    [
      'Move|W A S D|← ↑ ↓ →|Left stick / D-pad',
      'Shoot / block|Space|K|A / 1',
      'Pass / shove|E|L|X / 3',
      'Alley-oop|Q|I|Y / 4',
      'Turbo|Left Shift|J|RT / RB / B',
      'Pause|P or Esc|P or Esc|Menu / Start',
    ]
      .map((row) => '<tr><td>' + row.split('|').join('</td><td>') + '</td></tr>')
      .join('') +
    '</tbody></table><h3>Rookie · Quick play</h3><p class="hint">Drive right in Quick play. Press Shoot near the hoop to dunk. On touchscreens, Shoot changes to Dunk when you’re in range. Rookie gives your team 20 seconds to shoot against slower opponents.</p>' +
    '<h3>Above the rim</h3><p class="hint">Choose Pro in Set up game for the original challenge. Pro, head-to-head and LAN use a 15-second shot clock. Hold turbo and shoot inside the lane to dunk (RT + A on Xbox). Tap pass to call for the ball. Tap alley-oop with the receiver near the hoop for an automatic finish. Time a block as the shooter goes up. Shove within arm’s reach to knock the ball loose.</p>' +
    '<h3>Four 2-minute quarters</h3><p class="hint">Score three straight baskets with the same player for unlimited turbo and a longer dunk range. Any other scorer ends the streak. Dunk to unlock Night Watch. Catch fire to unlock Heat Wave. Progress saves on this device.</p>' +
    '<p class="hint">Touch controls move the first local player. For a USB stick, choose its pad number or the matching keyboard layout. Use up or down to move through setup, left or right to change a selection, A to confirm and B to go back. Y opens player selection. X rotates the uniforms. Press Menu to start or pause.</p>' +
    buttons(['listen', 'Audio mix'], ['cancel', 'Back', 'primary'])
  );
}
export function joinSheet(local, error) {
  return (
    '<h2>LAN play</h2>' +
    (local
      ? '<p>Enter the host’s six-digit code. The first player in sets up the match.</p><p class="hint">Xbox D-pad left or right selects a digit, up or down changes it. Press A to advance.</p><label>Join code<input id="code" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="off"></label><div class="settings">' +
        choices(
          'seat',
          'Position',
          ['First open', 'P1 · Home', 'P2 · Home', 'P3 · Away', 'P4 · Away'],
          0,
        ) +
        choices('device', 'Input', controls.slice(1), 0) +
        '</div>'
      : '<p>Use the local host on a trusted Wi-Fi network. The public website and District 39 cabinet play offline.</p><h3>On the host computer</h3><p class="hint">In the website source, open <code>components/games/code-3-jam</code>. Run <code>npm ci</code> once, then <code>npm run lan</code>.</p><h3>On each device</h3><p class="hint">Open the local address printed by the host, choose LAN play and enter its six-digit code. HTTP uses a local socket. HTTPS requires a trusted certificate and a secure socket.</p>') +
    '<p id="notice" class="notice">' +
    error +
    '</p>' +
    buttons(['cancel', 'Back'], local && ['connect', 'Join game »', 'primary'])
  );
}
export function summary(s, settings, room, seat, earned) {
  const winner = teams[settings.teams[+(s.score[1] > s.score[0])]];
  return (
    '<h2>Final · ' +
    s.score.join(' – ') +
    '</h2><h3>' +
    winner.name +
    ' wins</h3><table><thead><tr><th>Player</th><th>Points</th><th>Dunks</th><th>Threes</th><th>Blocks</th></tr></thead><tbody>' +
    s.players
      .map(
        (p, i) =>
          '<tr><td style="color:' +
          markers[i] +
          '">' +
          label(i) +
          ' · ' +
          teams[settings.teams[p.team]].abbr +
          '</td><td>' +
          p.stats.points +
          '</td><td>' +
          p.stats.dunks +
          '</td><td>' +
          p.stats.threes +
          '</td><td>' +
          p.stats.blocks +
          '</td></tr>',
      )
      .join('') +
    '</tbody></table>' +
    (earned.length ? '<p>Unlocked ' + earned.join(' & ') + '</p>' : '') +
    buttons(
      ['cancel', room ? 'Leave LAN' : 'Main menu'],
      (!room || seat === room.host) && ['again', room ? 'Lobby' : 'Rematch »', 'primary'],
    )
  );
}
