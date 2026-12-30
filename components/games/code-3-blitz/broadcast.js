import { nextCall } from './calls.js';

// The host, couch and replay share the same captions. Only live transitions
// should produce sound, even when changing controllers rebuilds the HUD.
const calls = {
  touchdown: ['score', 'touchdown'],
  comeback: ['comeback', 'touchdown'],
  safety: ['score', 'safety'],
  pick: ['steal', 'pick'],
  firstDown: ['drive', 'firstDown'],
  turnover: ['block'],
  sack: ['hit', 'sack'],
  fireSack: ['fire', 'sack'],
  incomplete: ['miss', 'incomplete'],
  out: ['whistle'],
  hit: ['hit'],
  gain: ['drive'],
  tackle: ['hit'],
  fireCatch: ['fire', 'completion'],
  catch: ['drive', 'completion'],
  spin: ['drive'],
  hurdle: ['drive'],
};
const defensive = new Set(['safety', 'pick', 'turnover', 'sack', 'fireSack', 'hit', 'tackle']);

export function fieldMix({ s, stage }) {
  const gap = Math.abs(s.score[0] - s.score[1]);
  const closeness = Math.max(0, 1 - gap / 21);
  const late = s.quarter === 4 ? Math.min(1, Math.max(0, (90 - s.clock) / 75)) : 0;
  let action = 0;
  if (stage === 'live' && !s.end) {
    const runner = s.players[s.carrier];
    const open =
      !s.flight &&
      runner.vy > 4 &&
      runner.y > s.los &&
      !s.players.some(
        (p) => p.team !== s.off && !p.down && p.y > runner.y - 1 && Math.abs(p.x - runner.x) < 9,
      );
    if (open) action = 1;
    else if (s.flight) action = 0.65;
    else if (runner.y > 90) action = 0.9;
    else if (runner.y > s.los) action = runner.boost ? 0.75 : 0.52;
    else action = s.down === 4 ? 0.43 : 0.22;
  }
  return { closeness, late, action };
}

export function broadcast(teams, emit) {
  let book,
    phase,
    previousOff,
    last = false,
    caption = '',
    event = 0;

  function announce(type, cue, club, extra = {}) {
    caption = nextCall(book, type, { club: teams[club], home: teams[0], away: teams[1] });
    emit(cue, { text: caption, away: club === 1, ...extra });
  }

  return ({ s, stage, round }) => {
    book ??= { seed: s.commentary.seed, counts: {} };
    const next = stage + round;
    if (next !== phase) {
      caption = '';
      phase = next;
      if (stage === 'pick') {
        if (round === 1) announce('matchup', 'matchup', 0, { teams });
        else if (s.quarter === 4 && s.clock <= 15 && !last) {
          last = true;
          announce('last', 'last', s.off);
        } else if (previousOff !== s.off) announce('drive', 'drive', s.off);
        previousOff = s.off;
      } else if (stage === 'set') {
        emit('whistle', { away: s.off === 1 });
      } else if (stage === 'break') {
        announce(s.quarter === 3 ? 'half' : 'break', 'break');
      } else if (stage === 'final') {
        const won = +(s.score[1] > s.score[0]);
        if (s.score[0] === s.score[1]) announce('tie', 'win', undefined, { tie: true });
        else announce('win', 'win', won, { winner: teams[won] });
      }
    }
    if (stage === 'live' || stage === 'dead') {
      if (s.event > event && s.call) {
        event = s.event;
        const [cue, type] = calls[s.callType];
        const detail = s.end?.kind === 'sack' || s.end?.kind === 'incomplete' ? s.end.kind : type;
        const club = defensive.has(s.callType) ? 1 - s.off : s.off;
        emit(cue, { text: s.call, away: club === 1, detail }, !!s.hit);
      }
      return s.call;
    }
    return stage === 'replay' ? s.call : caption;
  };
}
