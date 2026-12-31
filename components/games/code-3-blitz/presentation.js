import { icon } from './graphics.js';

export function gameClock(s) {
  if (s.quarter > 4) return 'OT';
  const seconds = Math.max(0, Math.ceil(s.clock));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

const statNames = [
  ['yards', 'Net yards'],
  ['longest', 'Longest play'],
  ['touchdowns', 'Touchdowns'],
  ['catches', 'Catches'],
  ['escapes', 'Tackles dodged'],
  ['sacks', 'Sacks'],
  ['picks', 'Interceptions'],
  ['fireUps', 'Fire streaks'],
];
export function boxScore(s, teams) {
  return (
    '<div class="boxscore">' +
    teams.map((t, i) => '<b>' + t.short + ' &nbsp; ' + s.score[i] + '</b>').join('<span>Score</span>') +
    statNames
      .map(
        ([key, name]) =>
          '<strong>' +
          s.stats[0][key] +
          '</strong><span>' +
          name +
          '</span><strong>' +
          s.stats[1][key] +
          '</strong>',
      )
      .join('') +
    '</div>'
  );
}
export function lineup(kits, names) {
  return (
    '<div class="lineup">' +
    kits
      .map(
        (k, i) =>
          '<div style="--jersey:' +
          k.jersey +
          ';--ink:' +
          k.ink +
          ';--stripe:' +
          k.helmetTrim +
          '">' +
          (k.logo ? '<img src="' + k.logo.src + '" alt="">' : '') +
          '<strong>' +
          names[i] +
          '</strong></div>',
      )
      .join('<b>VS</b>') +
    '</div>'
  );
}

const highlights = {
  spin: 'Spin escape',
  hurdle: 'Over the top',
  catch: 'Caught',
  fire: 'On fire',
  swat: 'Batted away',
  interception: 'Intercepted',
  sack: 'Sack',
  bigHit: 'Big hit',
  touchdown: 'Touchdown',
};
export function skillLabel(s) {
  const k = s.skill;
  if (!k || s.playTime - k.at > 1.04) return '';
  const streak = s.escapes > 1 && ['spin', 'hurdle'].includes(k.kind) ? ' ×' + s.escapes : '';
  return (highlights[k.kind] || '') + streak;
}
export function celebration() {
  return (
    '<div class="paper" aria-hidden="true">' +
    Array.from(
      { length: 48 },
      (_, i) =>
        '<i style="left:' +
        ((i * 31) % 101) +
        '%;animation-delay:' +
        ((i * 7) % 17) * 0.036 +
        's;--drift:' +
        ((i % 9) - 4) * 2 +
        'vw"></i>',
    ).join('') +
    '</div>'
  );
}

export function progress(s) {
  const yardsLeft = Math.max(0, Math.ceil(s.target - s.players[s.carrier].y));
  if (s.flight) return 'Ball in the air';
  if (!yardsLeft) return s.target === 100 ? 'End zone!' : 'First down secured';
  if (s.target === 100) return yardsLeft + ' yd to goal';
  return yardsLeft + ' yd to first down';
}
export function resultTable(rush, result, best) {
  const { player, points, td, yards, bonus, moves, record } = result;
  const winners = rush.leaders.map((r) => 'P' + (r.player + 1)).join(' + ');
  const title = rush.done
    ? rush.rows.length > 1
      ? rush.leaders.length > 1
        ? winners + ' tie'
        : winners + ' wins'
      : record
        ? 'New high score'
        : 'Tower Rush complete'
    : td
      ? 'Touchdown!'
      : 'Drive complete';
  return (
    '<small class="kicker">Millstadt EMS &nbsp; / &nbsp; Tower Rush</small><h2>' +
    title +
    '</h2>' +
    '<div class="recap">P' +
    (player + 1) +
    ' &nbsp; +' +
    points +
    ' PTS</div><p class="detail">' +
    yards +
    ' yd × 10 &nbsp; + &nbsp; ' +
    moves +
    ' escapes × 40 &nbsp; + &nbsp; ' +
    bonus +
    ' bonus</p>' +
    '<div class="leaders">' +
    rush.rows
      .map(
        (r) =>
          '<div class="' +
          (rush.done && rush.leaders.includes(r) ? 'winner' : '') +
          '"><span>P' +
          (r.player + 1) +
          '</span><strong>' +
          r.points +
          '</strong><span>' +
          r.tds +
          ' TD</span></div>',
      )
      .join('') +
    '</div>' +
    (rush.done
      ? '<p>Session best &nbsp; <b>' + best + ' points</b></p>'
      : '<p>Up next &nbsp; <b>P' +
        (rush.player + 1) +
        ' · ' +
        rush.drive.name +
        ' · ' +
        rush.drive.yards +
        ' yd</b></p>')
  );
}

export function objective(s, offense) {
  const dist = s.target - s.los;
  const target = s.target === 100 ? 'the end zone' : 'the yellow line';
  if (!offense) return 'Stop the runner before ' + target + '. Pick a defense.';
  if (s.down === 4) return 'Last chance! Gain ' + dist + ' yards to reach ' + target + '.';
  if (s.streak === 1 && s.receiver >= 0)
    return 'Find ' + ['A', 'B', 'C'][(s.receiver % 7) - 1] + ' again to go on fire!';
  return 'Gain ' + dist + ' yards in ' + (5 - s.down) + ' downs. Aim for ' + target + '.';
}
export function hotkeys(offense, device, play) {
  if (!offense)
    return device === 'touch'
      ? 'Switch to pursue, then hit or jump for a pass.'
      : device === 'pad'
        ? 'B switches defenders. A hits or jumps for a pass.'
        : 'K switches defenders. J hits or jumps for a pass.';
  if (play === 3 || play === 5)
    return device === 'touch'
      ? 'Run upfield. Tap Spin or Hurdle to dodge.'
      : device === 'pad'
        ? 'Run upfield. A spins and B hurdles.'
        : 'Run with WASD. J spins and K hurdles.';
  if (device === 'touch') return 'Tap A, B or C to pass. Drag left stick to move.';
  return device === 'pad'
    ? 'Pass with A, B or X. Move with the stick.'
    : 'Pass with J, K or L. Move with WASD.';
}
export const towerTitle = icon('tower') + '<span>Tower Rush</span><small>1–4</small>';
