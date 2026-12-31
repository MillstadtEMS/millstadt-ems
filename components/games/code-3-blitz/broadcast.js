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

function openLane(s) {
  const runner = s.players[s.carrier];
  return (
    !s.flight &&
    runner.vy > 4 &&
    runner.y > s.los &&
    !s.players.some(
      (p) => p.team !== s.off && !p.down && p.y > runner.y - 1 && Math.abs(p.x - runner.x) < 9,
    )
  );
}

export function fieldMix({ s, stage }) {
  const gap = Math.abs(s.score[0] - s.score[1]);
  const closeness = Math.max(0, 1 - gap / 21);
  const late = s.quarter > 4 ? 1 : s.quarter === 4 ? Math.min(1, Math.max(0, (90 - s.clock) / 75)) : 0;
  let action = 0;
  if (stage === 'live' && !s.end) {
    const runner = s.players[s.carrier];
    if (openLane(s)) action = 1;
    else if (s.flight) action = 0.65;
    else if (runner.y > 90) action = 0.9;
    else if (runner.y > s.los) action = runner.boost ? 0.75 : 0.52;
    else action = s.down === 4 ? 0.43 : 0.22;
  }
  return { closeness, late, action };
}

// Every Tower Rush player wears the same jersey. The table names the
// winning players, while the stands celebrate without calling a team win.
export function finishRush(rush, s, emit) {
  if (rush.done) emit('win', { crowdOnly: true, tie: rush.leaders.length > 1 });
  else if (s.end.kind !== 'touchdown' && s.end.kind !== 'out') emit('whistle', { crowdOnly: true });
}

export function broadcast(teams, emit) {
  let book,
    phase,
    previousOff,
    last = false,
    openRound = -1,
    nextRush = 0,
    caption = '',
    event = 0;

  function announce(type, cue, club, extra = {}) {
    caption = nextCall(book, type, { club: teams[club], home: teams[0], away: teams[1] });
    emit(cue, { text: caption, away: club === 1, play: type, ...extra });
  }

  return ({ s, stage, round }, mix) => {
    book ??= { seed: s.commentary.seed, counts: {} };
    const next = stage + round;
    // The running clock can cross 15 seconds during the huddle or a live
    // snap. Do not wait for another play (there may not be one).
    const closing = !last && s.quarter === 4 && s.clock > 0 && s.clock <= 15;
    if (next !== phase) {
      caption = '';
      phase = next;
      if (stage === 'pick') {
        if (round === 1) announce('matchup', 'matchup', 0, { teams });
        else if (!closing) {
          if (s.down === 4) announce('fourthDown', 'drive', s.off);
          else if (s.los > 90) announce('goalLine', 'drive', s.off);
          else if (previousOff !== s.off) announce('drive', 'drive', s.off, { play: 'huddle' });
        }
        previousOff = s.off;
      } else if (stage === 'set') {
        emit('whistle', { away: s.off === 1 });
      } else if (stage === 'live') {
        nextRush = 0;
      } else if (stage === 'break') {
        if (s.quarter > 4) {
          previousOff = s.off;
          announce('overtime', 'overtime', s.off);
        } else announce(s.quarter === 3 ? 'half' : 'break', 'break');
      } else if (stage === 'final') {
        const won = +(s.score[1] > s.score[0]);
        if (s.score[0] === s.score[1]) announce('tie', 'win', undefined, { tie: true });
        else announce('win', 'win', won, { winner: teams[won] });
      }
    }
    const newPlay = (stage === 'live' || stage === 'dead') && s.event > event && s.call;
    if (closing && !newPlay && !s.end && ['pick', 'set', 'live'].includes(stage)) {
      last = true;
      announce(stage === 'pick' ? 'last' : 'lateLive', 'last', s.off);
      nextRush = s.playTime + 1.5;
    }
    if (stage === 'live' || stage === 'dead') {
      if (newPlay) {
        caption = s.call;
        nextRush = s.playTime + 1.5;
        event = s.event;
        const [cue, type] = calls[s.callType];
        const detail = s.end?.kind === 'sack' || s.end?.kind === 'incomplete' ? s.end.kind : type;
        const club = defensive.has(s.callType) ? 1 - s.off : s.off;
        const play = s.down === 4 && s.callType === 'firstDown' ? 'conversion' : s.callType;
        // Crossing the marker or turning it over takes the spoken call,
        // but a run ending on the sideline still gets a whistle.
        if (s.end?.kind === 'out' && cue !== 'whistle') emit('whistle', { crowdOnly: true });
        emit(cue, { text: s.call, away: club === 1, detail, play }, !!s.hit);
      } else if (
        stage === 'live' && !s.end && round !== openRound && s.playTime >= nextRush &&
        (mix ? mix.action === 1 : openLane(s))
      ) {
        openRound = round;
        announce('breakaway', 'drive', s.off, { detail: 'breakaway' });
      }
      return caption || s.call;
    }
    return stage === 'replay' ? s.call : caption;
  };
}
