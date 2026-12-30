// Pure mapping shared by a local player and a remote spectator on LAN.
const scoring = new Set(['dunk', 'basket', 'three', 'shatter', 'oop', 'fire']);
export function eventAudio(s, teams) {
  const { type, team, comeback } = s.event;
  const options = { away: team === 1 };
  if (type === 'final') return ['win', { winner: teams[team] }];
  if (type === 'tip')
    return s.quarter === 1 ? ['matchup', { teams }] : ['drive', { detail: 'restart' }];
  if (type === 'break') return [s.quarter >= 4 ? 'overtime' : 'break', options];
  if (scoring.has(type)) {
    if (type !== 'basket') options.detail = type;
    return [comeback ? 'comeback' : type === 'fire' ? 'fire' : 'score', options];
  }
  if (type === 'shove') return ['hit', options];
  if (type === 'lob' || type === 'rebound') return ['drive', { ...options, detail: type }];
  if (type === 'turnover') return ['block', { ...options, detail: type }];
  return [type, options];
}
export function pressure(s) {
  const b = s.ball;
  const range = Math.hypot(b.x - (s.offense ? -12.4 : 12.4), b.z);
  return {
    late: s.quarter > 4 ? 1 : s.quarter === 4 ? Math.max(0, Math.min(1, (45 - s.clock) / 37)) : 0,
    closeness: Math.max(0, 1 - Math.abs(s.score[0] - s.score[1]) / 12),
    action:
      s.phase !== 'play'
        ? 0
        : ['shot', 'net', 'lob'].includes(b.mode) || s.players[b.owner]?.action === 'dunk'
          ? 1
          : Math.max(0, 0.86 - range / 14),
  };
}
