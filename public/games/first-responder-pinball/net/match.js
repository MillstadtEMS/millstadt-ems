// The host assigns each data channel a seat, validates the updates for that seat,
// and computes all standings, turn changes, bracket advancement and rematch votes.
// This is local, friendly competition. Scores never feed public leaderboards.
export const modes = {
  live: ['Head to head', 'Play together. Highest score after three balls wins.'],
  turns: ['Alternate balls', 'Play one ball at a time, then pass the turn over Wi-Fi.'],
  crew: ['Crew challenge', 'Work together to score 100,000 points per player.'],
  cup: ['Knockout cup', 'Win your pairing to advance. Tied pairs play again.']
};
export const tables = ['Code 3','Working Fire','Night Patrol','All Call'];
export const isMode = value => typeof value==='string' && Object.prototype.hasOwnProperty.call(modes,value);
export const target = count => 100000 * count;
export const total = players => players.reduce((sum,p)=>sum+p.score,0);
export const isSlot = (id,n) => Number.isInteger(id) && id>=0 && id<n;
const natural = (n,max) => Number.isSafeInteger(n) && n>=0 && n<=max;
const scoreLimit=1e12;
const newCard = (inPlay=true) => ({score:0, ball:1, done:!inPlay, seq:0});

export function newRound(table, mode, count, round, seed, at, bracket=null) {
  if (!isSlot(table,4) || !isMode(mode) || !Number.isInteger(count) || !isSlot(count-2,3)) {
    throw Error('Choose a table and two to four players.');
  }
  const roster = Array.from({length:count},(_,id)=>id);
  const pairs = mode!=='cup' ? [] : bracket?.pairs || (count===4?[[0,3],[1,2]]:[[0,1]]);
  const byes = mode!=='cup' ? [] : bracket?.byes || (count===3?[2]:[]);
  const seats = mode!=='cup'?roster:pairs.flat();
  const cards = roster.map(id=>newCard(seats.includes(id)));
  return {table, mode, count, round, seed, at, pairs, byes, cards,
    turn: mode==='turns' ? (round-1)%count : -1, votes:[], finished:false};
}

export function canPlay(game,id) {
  return !game.finished && isSlot(id,game.count) && !game.cards[id].done &&
    (game.turn===-1 || id===game.turn);
}

function validCard(c) {
  return c && natural(c.seq,1e8) && natural(c.score,scoreLimit) &&
    Number.isInteger(c.ball) && isSlot(c.ball-1,3) && typeof c.done==='boolean';
}

// Refuse stale, out-of-turn and malformed reports. Scores are cumulative and
// bounded by time elapsed, including a burst allowance for multiball jackpots.
export function report(g,id,msg,now) {
  if (!canPlay(g,id) || now+150<g.at || !validCard(msg) || msg.round!==g.round) return false;
  const p=g.cards[id];
  if (p.seq+1!==msg.seq || msg.score<p.score || msg.score>5000000+Math.max(0,now-g.at)*5000 ||
      msg.ball<p.ball || msg.ball>p.ball+1 || (msg.done && msg.ball!==3)) return false;
  const rotate=msg.ball!==p.ball || msg.done;
  g.cards[id]={score:msg.score, ball:msg.ball, seq:msg.seq, done:msg.done};
  g.finished=g.cards.every(c=>c.done);
  if (g.mode==='turns' && rotate && !g.finished) {
    do {g.turn=(g.turn+1)%g.count;} while(g.cards[g.turn].done);
  }
  return true;
}

export function vote(g,id) {
  if (!g.finished || !isSlot(id,g.count) || g.votes.includes(id)) return false;
  g.votes.push(id);
  return true;
}

export function advance(g) {
  if (!g.finished || g.mode!=='cup') return null;
  const byes=g.byes.slice(), pairs=[];
  for (const [a,b] of g.pairs) {
    const delta=g.cards[a].score-g.cards[b].score;
    if (!delta) pairs.push([a,b]);
    else byes.push(delta>0?a:b);
  }
  if (pairs.length) return {pairs,byes};
  if (byes.length>1) return {pairs:[byes],byes:[]};
  return {winner:byes[0]};
}

export function validGame(g) {
  if (!g || !isSlot(g.table,4) || !Number.isInteger(g.count) || !isSlot(g.count-2,3) || !isMode(g.mode) ||
      !natural(g.round,1e8) || !natural(g.seed,0xffffffff) || !natural(g.at,1e15) ||
      !Array.isArray(g.cards) || g.cards.length!==g.count || !g.cards.every(validCard) ||
      g.finished!==g.cards.every(c=>c.done) ||
      (g.mode==='turns' ? !isSlot(g.turn,g.count) : g.turn!==-1)) return false;
  const slots=arr=>Array.isArray(arr) && arr.length<=g.count && arr.every(id=>isSlot(id,g.count)) &&
    new Set(arr).size===arr.length;
  if (!slots(g.votes) || !slots(g.byes) || !Array.isArray(g.pairs) ||
      !g.pairs.every(pair=>slots(pair)&&pair.length===2)) return false;
  return g.mode==='cup' ? (g.pairs.length>0 && slots([...g.pairs.flat(),...g.byes])) :
    !g.pairs.length&&!g.byes.length;
}
