// Pure mapping shared by a local player and a remote spectator on LAN.
const scoring = new Set(['dunk', 'basket', 'three', 'shatter', 'oop', 'fire']);
export function eventAudio(s, teams) {
  const { type, team, comeback } = s.event;
  const options = { away: team === 1, play: s.event.play || type };
  if (type === 'final') return ['win', { winner: teams[team], play: type }];
  if (type === 'tip')
    return s.quarter === 1 ? ['matchup', { teams, play: type }] : ['drive', { detail: 'restart', play: 'restart' }];
  if (type === 'break') {
    const play = s.quarter >= 4 ? 'overtime' : 'break';
    return [play, { ...options, play }];
  }
  if (scoring.has(type)) {
    if (type !== 'basket') options.detail = type;
    return [comeback ? 'comeback' : type === 'fire' ? 'fire' : 'score', options];
  }
  if (type === 'shove') return ['hit', options];
  if (type === 'lob' || type === 'rebound') return ['drive', { ...options, detail: type }];
  if (type === 'turnover') return ['block', { ...options, detail: type }];
  return [type, options];
}
// Call a fast break only when the ball is in hand and the lane ahead
// is clear. A lob or turnover has its own, more specific call.
export function fastBreak(s) {
  if (s.phase !== 'play' || s.ball.mode !== 'held' || !s.clock) return false;
  const runner = s.players[s.ball.owner];
  const dir = runner.team ? -1 : 1;
  return (
    runner.action === 'run' && runner.vx * dir > 4 &&
    runner.x * dir > 1 && runner.x * dir < 9 &&
    !s.players.some(
      (p) => p.team !== runner.team && p.action !== 'stun' &&
        (p.x - runner.x) * dir > -0.6 && Math.abs(p.z - runner.z) < 3.5,
    )
  );
}
export function pressure(s, open = fastBreak(s)) {
  const b = s.ball;
  const range = Math.hypot(b.x - (s.offense ? -12.4 : 12.4), b.z);
  return {
    late: s.quarter > 4 ? 1 : s.quarter === 4 ? Math.max(0, Math.min(1, (45 - s.clock) / 37)) : 0,
    closeness: Math.max(0, 1 - Math.abs(s.score[0] - s.score[1]) / 12),
    action:
      s.phase !== 'play'
        ? 0
        : open || ['shot', 'net', 'lob'].includes(b.mode) || s.players[b.owner]?.action === 'dunk'
          ? 1
          : Math.max(0, 0.86 - range / 14),
  };
}
