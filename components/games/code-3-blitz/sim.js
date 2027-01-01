import { nextCall } from './calls.js';

// Simulation coordinates are yards, seconds, and height above the turf.
// Every drive goes up-screen. Only a change of possession flips field position.
// Both the cabinet and LAN host can step a JSON snapshot without browser APIs.
export const OFF = [
  { name: 'Flyover', kind: 'Go', hint: 'Send all three receivers deep' },
  { name: 'Switchback', kind: 'Pass', hint: 'Wideouts cross, slot cuts right' },
  { name: 'Station Curl', kind: 'Pass', hint: 'Look for the outside comeback' },
  { name: 'Fast Lane', kind: 'Run', hint: 'Follow the middle block' },
  { name: 'Double Take', kind: 'Trick', hint: 'Fake the handoff, then pass' },
  { name: 'Reverse Sweep', kind: 'Trick', hint: 'Two exchanges to the left wing' },
];
export const DEF = [
  { name: 'Red Alert', kind: 'Blitz', hint: 'Five rush, two take the wings' },
  { name: 'Man Lock', kind: 'Man', hint: 'Follow receivers through cuts' },
  { name: 'Deep Cover', kind: 'Zone', hint: 'Three deep against the long ball' },
  { name: 'Pinch', kind: 'Blitz', hint: 'Collapse the middle lane' },
  { name: 'Wide Net', kind: 'Zone', hint: 'Guard the sidelines underneath' },
  { name: 'Spy Glass', kind: 'Spy', hint: 'Shadow a running quarterback' },
];

const width = 80 / 3;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const random = (s) => (s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0) / 4294967296;
// Each of the seven athletes keeps a jersey number on both sides of the ball.
const numbers = [12, 81, 88, 39, 76, 55, 74, 7, 89, 83, 25, 67, 51, 73];
const offense = [
  [0, -4],
  [-15, -0.3],
  [15, -0.3],
  [0, -1.8],
  [-3, 0],
  [0, 0],
  [3, 0],
];
const defense = [
  [-3, 2],
  [0, 2],
  [3, 2],
  [-14, 5],
  [14, 5],
  [-6, 8],
  [6, 10],
];
const cut = (n, dt) => Math.max(0, n - dt);
const rookieOffense = (s) => s.rookie && s.off === s.seats[0];

function totals() {
  return {
    yards: 0,
    firstDowns: 0,
    catches: 0,
    touchdowns: 0,
    sacks: 0,
    picks: 0,
    bigHits: 0,
    escapes: 0,
    spins: 0,
    hurdles: 0,
    longest: 0,
    fireUps: 0,
  };
}

// Replay frames hold references to these two objects. Only replace the
// affected team on a scoring event, never mutate an earlier frame's totals.
function credit(s, team, increments) {
  const stats = { ...s.stats[team] };
  for (const [field, amount] of Object.entries(increments)) stats[field] += amount;
  stats.longest = Math.max(stats.longest, increments.yards || 0);
  s.stats = s.stats.slice();
  s.stats[team] = stats;
}

function skill(s, kind, p) {
  s.skill = { kind, team: p.team, id: p.id, at: s.playTime };
}

export function createGame(seats = [0], seed = 1, startYard = 20) {
  const los = spot(startYard);
  const s = {
    seats: [...seats],
    seed,
    off: 0,
    quarter: 1,
    clock: 120,
    score: [0, 0],
    stats: [totals(), totals()],
    event: 0,
    call: '',
    callType: '',
    commentary: { seed: seed >>> 0, counts: {} },
    result: '',
    los,
    down: 1,
    target: Math.min(100, los + 30),
    streak: 0,
    receiver: -1,
    sacks: 0,
  };
  lineUp(s);
  return s;
}

function lineUp(s) {
  delete s.attack;
  delete s.cover;
  delete s.read;
  delete s.hesitate;
  const o = s.off * 7,
    d = 7 - o;
  Object.assign(s, {
    phase: 'pick',
    carrier: o,
    ball: { x: 0, y: s.los - 4, z: 1.35 },
    canPass: true,
    playTime: 0,
    flight: null,
    hit: null,
    end: null,
    exchange: 0,
    caught: false,
    escapes: 0,
    skill: null,
    buffered: null,
    stride: 0,
    result: '',
    grace: 0,
    passPlay: true,
    controls: [],
    players: [],
  });
  let oi = 0,
    di = 0;
  for (const team of s.seats)
    s.controls.push(team === null ? -1 : team === s.off ? o + oi++ : d + [5, 6, 0, 2][di++]);
  for (let id = 0; id < 14; id++) {
    const team = Math.floor(id / 7),
      role = id % 7;
    const [x, y] = (team === s.off ? offense : defense)[role];
    s.players.push({
      id,
      team,
      number: numbers[id],
      x,
      y: y + s.los,
      vx: 0,
      vy: 0,
      z: 0,
      spin: 0,
      jump: 0,
      down: 0,
      dive: 0,
      cool: 0,
      boost: false,
      burst: 0,
      gassed: false,
      turbo: 1,
      fire: team === s.off ? s.streak >= 2 && s.receiver === id : s.sacks >= 2,
    });
  }
}

export function snap(s, offIndex, defIndex) {
  if (s.phase !== 'pick') return;
  s.phase = 'live';
  s.attack = OFF[offIndex] ? +offIndex : 0;
  s.cover = DEF[defIndex] ? +defIndex : 0;
  s.passPlay = s.attack !== 3 && s.attack !== 5;
  s.canPass = s.passPlay && s.attack !== 4;
  s.exchange = s.attack === 5 ? 2 : [3, 4].includes(s.attack) ? 1 : 0;
  s.read = 0.81 + random(s) * 1.37;
  s.hesitate = random(s) < 0.36;
  if (s.attack === 2) s.read = 1.92;
  if (s.attack === 4) s.read += 0.21;
  // Give a new defender a moment to close in before the CPU can throw.
  if (s.rookie && !rookieOffense(s)) s.read += 0.32;
  s.call = '';
  s.callType = '';
}

function announce(s, type) {
  s.commentary = { ...s.commentary };
  s.callType = type;
  s.call = nextCall(s.commentary, type);
  s.event++;
}

function resetHeat(s) {
  s.streak = s.sacks = 0;
  s.receiver = -1;
}

function spot(y) {
  return clamp(Math.round(y), 1, 99);
}

function drive(s, y, offense = 1 - s.off) {
  s.off = offense;
  s.los = spot(y);
  s.down = 1;
  s.target = Math.min(100, s.los + 30);
  resetHeat(s);
}

// Leave score, field position and quarter visible through the replay.
// Dead-ball yardage is applied exactly once, even at the end of a period.
export function advance(s) {
  if (s.phase !== 'dead') return;
  // The last regulation snap always stands. If it leaves a tie, start
  // one untimed period with a fresh midfield drive. The host's seeded
  // coin toss gives local and LAN players the same opening possession.
  if (s.quarter >= 4 && s.clock <= 0) {
    if (s.score[0] !== s.score[1]) {
      s.phase = 'final';
      return;
    }
    if (s.quarter === 4) {
      s.quarter = 5;
      drive(s, 50, Math.floor(random(s) * 2));
      lineUp(s);
      return;
    }
  }
  const { kind, y } = s.end;
  if (kind === 'touchdown' || kind === 'safety') drive(s, 20);
  else if (kind === 'pick') drive(s, 100 - y);
  else if (y >= s.target) {
    s.down = 1;
    s.los = y;
    s.target = Math.min(100, y + 30);
  } else if (s.down === 4) drive(s, 100 - y);
  else {
    s.down++;
    s.los = y;
  }
  if (s.quarter < 4 && s.clock <= 0) {
    s.clock = 120;
    s.quarter++;
    // First possession of each half alternates.
    if (s.quarter === 3) {
      s.off = 0;
      drive(s, 20);
    }
  }
  lineUp(s);
}

function whistle(s, kind, pos, stop) {
  const y = kind === 'incomplete' ? s.los : pos < s.target ? Math.min(spot(pos), s.target - 1) : spot(pos);
  const gain =
    kind === 'touchdown' ? 100 - s.los : kind === 'safety' ? -s.los : kind === 'pick' ? 0 : y - s.los;
  s.end = { kind, y, gain, elapsed: 0 };
  credit(s, s.off, {
    yards: gain,
    firstDowns: +(y >= s.target && kind !== 'pick' && kind !== 'touchdown'),
    touchdowns: +(kind === 'touchdown'),
  });
  s.canPass = false;
  if (!s.caught) {
    s.streak = 0;
    s.receiver = -1;
  }
  if (kind === 'sack') {
    s.sacks++;
    if (s.sacks >= 2) for (const p of s.players) if (p.team !== s.off) p.fire = true;
  } else s.sacks = 0;
  if (stop) {
    credit(s, stop.team, {
      bigHits: +!!s.hit?.big,
      sacks: +(kind === 'sack'),
      picks: +(kind === 'pick'),
      fireUps: +(s.sacks === 2),
    });
    if (kind === 'pick') skill(s, 'interception', stop);
    else if (kind === 'sack') skill(s, s.sacks === 2 ? 'fire' : 'sack', stop);
    else if (s.hit?.big) skill(s, 'bigHit', stop);
  }
  const yards = (gain > 0 ? '+' : '') + gain + ' YD';
  const fire = s.sacks >= 2;
  if (kind === 'touchdown') {
    skill(s, 'touchdown', s.players[s.carrier]);
    const deficit = s.score[1 - s.off] - s.score[s.off];
    s.score[s.off] += 7;
    s.result = 'TOUCHDOWN +7';
    random(s); // Preserve the original seeded sequence after a touchdown.
    announce(s, deficit > 0 && deficit < 7 ? 'comeback' : 'touchdown');
  } else if (kind === 'safety') {
    s.score[1 - s.off] += 2;
    s.result = 'SAFETY +2';
    announce(s, 'safety');
  } else if (kind === 'pick') {
    s.result = 'INTERCEPTION';
    announce(s, 'pick');
  } else if (y >= s.target) {
    s.result = 'FIRST DOWN  ' + yards;
    announce(s, 'firstDown');
  } else if (s.down === 4) {
    s.result = kind === 'sack' ? 'SACK • TURNOVER' : 'TURNOVER ON DOWNS';
    announce(s, 'turnover');
  } else if (kind === 'sack') {
    s.result = fire ? 'SACK • ON FIRE' : 'SACK  ' + yards;
    announce(s, fire ? 'fireSack' : 'sack');
  } else if (kind === 'incomplete') {
    s.result = 'INCOMPLETE';
    announce(s, 'incomplete');
  } else if (kind === 'out') {
    s.result = 'OUT  ' + yards;
    announce(s, 'out');
  } else {
    s.result = (s.hit?.big ? 'BIG HIT  ' : 'DOWN  ') + yards;
    announce(s, s.hit?.big ? 'hit' : gain > 12 ? 'gain' : 'tackle');
  }
}

// Keep a human receiver in control on a catch. Otherwise the thrower follows
// the ball. No player can belong to two controllers at the same time.
function transfer(s, id) {
  const seat = s.controls.indexOf(s.carrier);
  if (seat >= 0 && !s.controls.includes(id)) s.controls[seat] = id;
  s.carrier = id;
  s.canPass = false;
  s.grace = rookieOffense(s) && s.exchange === 0 ? 0.4 : 0.22;
  s.stride = 0.44;
}

function move(p, x, y, speed, dt, boost = false) {
  const n = Math.max(1, Math.hypot(x, y));
  // A depleted gauge has to recover a segment. Holding turbo no longer
  // flickers between full-speed trails and coasting on alternate frames.
  if (p.turbo >= 0.22) p.gassed = false;
  const using = !!boost && !p.gassed && p.turbo > 0 && (x !== 0 || y !== 0);
  p.boost = using || p.burst > 0;
  p.turbo = clamp(p.turbo + (using && !p.burst ? -0.36 : 0.17) * dt, 0, 1);
  if (!p.turbo) p.gassed = true;
  speed *= (p.fire ? 1.19 : 1) * (p.burst ? 1.48 : using ? 1.37 : 1) * (p.spin > 0 ? 1.12 : 1);
  const acc = Math.min(1, dt * (p.jump > 0 ? 6 : 14));
  p.vx += ((x * speed) / n - p.vx) * acc;
  p.vy += ((y * speed) / n - p.vy) * acc;
  p.x = clamp(p.x + p.vx * dt, -width - 0.3, width + 0.3);
  p.y = clamp(p.y + p.vy * dt, -9, 108);
}

function glide(p, dt) {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.vx *= Math.exp(-4.4 * dt);
  p.vy *= Math.exp(-4.4 * dt);
}

function route(s, p) {
  const role = p.id % 7,
    lane = role === 1 ? -1 : 1;
  const t = s.playTime;
  if (s.attack === 5 && role === 1 && s.exchange) return [0, s.los - 3.4];
  if (role === 3) {
    if (s.attack === 4) return [19, s.los - 2 + Math.max(0, t - 1.15) * 10];
    return [s.attack === 1 ? Math.min(20, t * 6) : 0, s.los + 10 * t];
  }
  if (s.attack === 1)
    return [
      lane * Math.max(-19, 15 - Math.max(0, t - 0.65) * 10),
      s.los + Math.min(11, 7 + 2 * t) + (role === 1 ? 0 : 3),
    ];
  if (s.attack === 2) {
    const back = clamp((t - 1.53) * 2.5, 0, 1);
    return [lane * (15 + 5 * back), s.los + 15 - 4 * back];
  }
  return [lane * (s.attack === 4 ? 8 : 15), s.los + 3 + t * 11.5];
}

function launch(s, role) {
  const qb = s.players[s.carrier],
    target = s.players[s.off * 7 + role];
  // Lead the receiver on vertical routes. A hard cross needs less hang time.
  const duration = clamp(dist(qb, target) / (41 - Math.max(0, target.vy) * 0.42), 0.32, 1.2);
  s.flight = { id: target.id, x: qb.x, y: qb.y, elapsed: 0, duration };
  s.canPass = false;
  s.passPlay = false;
}

function nearest(s, p, team, ignoreControlled = false) {
  let best = null,
    range = Infinity;
  for (const q of s.players) {
    if (q.team !== team || q.down || (ignoreControlled && (q.dive || s.controls.includes(q.id)))) continue;
    const d = dist(q, p);
    if (d < range) {
      range = d;
      best = q;
    }
  }
  return best;
}

function pass(s, dt) {
  const f = s.flight,
    receiver = s.players[f.id];
  f.elapsed += dt;
  const u = clamp(f.elapsed / f.duration, 0, 1);
  s.ball = {
    x: f.x + (receiver.x - f.x) * u,
    y: f.y + (receiver.y - f.y) * u,
    z: 1.5 + 4 * u * (1 - u) * (1.4 + f.duration * 4),
  };
  if (u < 1) return;
  s.flight = null;
  const defender = nearest(s, receiver, 1 - s.off);
  const gap = defender ? dist(receiver, defender) : 100;
  const jump = s.buffered?.move === 'b' && s.buffered.until >= s.playTime;
  // A timed defensive jump can beat even a closer, grounded teammate.
  let challenger = null,
    reach = 2.5;
  for (const p of s.players) {
    if (p.team === s.off || p.down || p.z < 0.45 || p.y >= 100) continue;
    const d = dist(receiver, p);
    if (d < reach) {
      challenger = p;
      reach = d;
    }
  }
  if (Math.abs(receiver.x) >= width || receiver.y < 0 || receiver.y >= 108) {
    whistle(s, 'incomplete', s.los);
  } else if (challenger) {
    if (reach < 1.4 && !jump && !receiver.fire) {
      s.carrier = challenger.id;
      whistle(s, 'pick', challenger.y, challenger);
    } else {
      skill(s, 'swat', challenger);
      whistle(s, 'incomplete', s.los);
    }
  } else if (gap < 1.1 && !receiver.fire && !jump && random(s) < (rookieOffense(s) ? 0.04 : 0.16) && defender.y < 100) {
    s.carrier = defender.id;
    whistle(s, 'pick', defender.y, defender);
  } else if (gap < 1.8 && random(s) < (receiver.fire || jump || rookieOffense(s) ? 0.08 : 0.36)) {
    skill(s, 'swat', defender);
    whistle(s, 'incomplete', s.los);
  } else {
    transfer(s, receiver.id);
    s.caught = true;
    s.streak = s.receiver === receiver.id ? s.streak + 1 : 1;
    s.receiver = receiver.id;
    s.sacks = 0;
    receiver.fire = s.streak >= 2;
    credit(s, s.off, { catches: 1, fireUps: +(s.streak === 2) });
    skill(s, s.streak === 2 ? 'fire' : 'catch', receiver);
    applyBuffered(s, receiver);
    for (const p of s.players) if (p.id !== s.receiver) p.fire = false;
    announce(s, receiver.fire ? 'fireCatch' : 'catch');
  }
}

function carry(s) {
  const p = s.players[s.carrier];
  s.ball = { x: p.x + 0.38, y: p.y + 0.28, z: p.z + 1.25 };
}

function dodge(p, c) {
  if (p.cool > 0 || p.turbo < 0.14) return;
  if (c.a) {
    p.spin = 0.48;
    p.cool = 0.93;
  } else if (c.b) {
    p.jump = 0.66;
    p.cool = 1.12;
  } else return;
  p.turbo -= 0.14;
  p.escaped = false;
}

// The same controller can become a runner between two display frames. Keep
// one button edge through the handoff or catch, with priority to the receiver
// if a second player already owns that athlete.
function bufferMove(s, inputs, target) {
  const owner = s.controls.indexOf(target);
  const c = inputs[owner < 0 ? s.controls.indexOf(s.carrier) : owner];
  if (!c) return;
  const move = c.a ? 'a' : c.b ? 'b' : null;
  if (move) s.buffered = { move, until: s.playTime + 0.32 };
}
function applyBuffered(s, p) {
  if (s.buffered && s.buffered.until >= s.playTime) dodge(p, { [s.buffered.move]: true });
  s.buffered = null;
}

function runCPU(s, p) {
  const defender = nearest(s, p, 1 - s.off);
  const gap = defender ? dist(p, defender) : Infinity;
  let x = 0;
  if (Math.abs(p.x) > 20) x = -Math.sign(p.x) * 0.8;
  else if (gap < 8 && defender.y >= p.y) x = p.x >= defender.x ? 0.65 : -0.65;
  const evade = gap < 3.1 && p.cool <= 0 && random(s) < (s.rookie ? 0.004 : 0.014);
  const turbo = s.rookie ? gap > 6 && p.y > 85 : (gap < 4 && p.turbo > 0.42) || p.y > 85;
  return { x, y: 1, turbo, a: evade && p.x >= 0, b: evade };
}

function quarterback(s, p, input, dt) {
  if (input) {
    if (input.d) {
      s.canPass = s.passPlay = false;
    } else if (input.a || input.b || input.c) launch(s, input.a ? 1 : input.b ? 2 : 3);
    // Step up in the pocket without crossing the line before a first pass
    // press. Scramble releases the full forward stride immediately.
    const forward = s.canPass && input.y > 0 ? input.y * (rookieOffense(s) ? 0.2 : 0.5) : input.y || 0;
    move(p, input.x || 0, forward, 9.1, dt, input.turbo);
  } else {
    const danger = nearest(s, p, 1 - s.off);
    const panic = !s.hesitate && danger && dist(p, danger) < 2.75;
    if (panic || s.playTime >= s.read) {
      let choice = 1,
        best = -Infinity;
      for (let role = 1; role <= 3; role++) {
        const target = s.players[s.off * 7 + role];
        const marker = nearest(s, target, 1 - s.off);
        const open = marker ? dist(target, marker) : 10;
        const value =
          Math.min(open, 5) + Math.min(25, target.y - s.los) * 0.13 + random(s) * 5 + (target.fire ? 2 : 0);
        if (value > best) {
          choice = role;
          best = value;
        }
      }
      launch(s, choice);
    }
    move(p, 0, s.playTime < 0.55 ? -0.45 : 0, 8, dt);
  }
  if (!s.flight && p.y >= s.los) s.canPass = s.passPlay = false;
}

// The reverse uses two handoffs instead of warping the carrier. The left
// wing and the back meet behind the line, then the wing owns the run.
function exchange(s, dt) {
  const qb = s.players[s.off * 7],
    back = s.players[qb.id + 3],
    wing = s.players[qb.id + 1];
  if (s.carrier === qb.id) {
    move(qb, 0, 0.48, 8, dt);
    move(back, 0, -0.64, 8, dt);
    if (dist(qb, back) < 1.1) {
      if (s.attack === 4) {
        s.exchange = 0;
        s.canPass = true;
        if (s.buffered) {
          const key = s.buffered.move;
          if (key === 'd') s.canPass = s.passPlay = false;
          else launch(s, 'abc'.indexOf(key) + 1);
          s.buffered = null;
        }
      } else {
        transfer(s, back.id);
        s.exchange--;
        if (!s.exchange) applyBuffered(s, back);
      }
    }
  } else {
    // Cross face to face. The old backs ran in the same direction straight
    // at the waiting defense, sometimes transferring from several yards away.
    move(back, -1, s.los - 3.4 - back.y, 6.2, dt);
    if (dist(back, wing) < 1.55) {
      transfer(s, wing.id);
      s.exchange = 0;
      s.stride = 0.7;
      applyBuffered(s, wing);
    }
  }
}
function offenseStep(s, inputs, dt) {
  const o = s.off * 7,
    holder = s.players[s.carrier];
  const hand = s.exchange;
  if (s.flight) bufferMove(s, inputs, s.flight.id);
  if (hand && s.attack === 4) {
    const input = inputs[s.controls.indexOf(holder.id)];
    const key = input && ['a', 'b', 'c', 'd'].find((k) => input[k]);
    if (key) s.buffered = { move: key };
  } else if (hand) bufferMove(s, inputs, o + (s.attack === 5 ? 1 : 3));
  if (hand) exchange(s, dt);
  for (let i = 0; i < 7; i++) {
    const p = s.players[o + i];
    if (p.down > 0) {
      glide(p, dt);
      continue;
    }
    if (hand && (i === 0 || i === 3)) continue;
    const input = inputs[s.controls.indexOf(p.id)];
    if (p === holder && !s.flight) {
      if (s.canPass) quarterback(s, p, input, dt);
      else {
        const c = input || runCPU(s, p);
        dodge(p, c);
        // Keep a catch or exchange in stride until the player can steer.
        const follow = !c.x && !c.y && s.stride > 0;
        // Keep the wing arcing around the pull block unless steered away.
        const sweep = s.attack === 5 && s.stride > 0 && (!input || (!c.x && !(c.y < 0)));
        const x = sweep ? Math.min(2.2, s.stride * 4.9) : c.x || 0;
        move(p, x, follow ? 1 : c.y || 0, 10, dt, c.turbo);
      }
    } else if (i > 0 && i < 4) {
      const [x, y] = route(s, p);
      const reverse = hand && s.attack === 5 && i === 1;
      if (!reverse && input && (input.x || input.y)) move(p, input.x || 0, input.y || 0, 10, dt, input.turbo);
      else move(p, x - p.x, Math.min(y, 105) - p.y, reverse ? 14 : 10.2, dt);
    } else if (i === 0) move(p, input?.x || 0, input?.y || 0, 9.1, dt, input?.turbo);
    else {
      const lane = 3 * (i - 5),
        drive = !s.passPlay && !s.flight;
      const reverse = s.attack === 5 && s.playTime < 1.52;
      const x = reverse ? lane + 0.6 : drive ? holder.x + lane : s.cover === 0 ? lane * 1.37 : lane;
      const y = reverse ? s.los + (s.exchange ? 1.2 : 4) : drive ? holder.y + 5 : s.los + 0.45;
      move(p, x - p.x, y - p.y, drive ? 8.6 : 7.6, dt);
    }
  }
}

function assignment(s, p, runner) {
  const role = p.id % 7,
    o = s.off * 7;
  if (s.attack === 5 && (s.exchange || s.playTime < 1.33) && (role < 3 || role === 5))
    return [role === 5 ? -9 : -8 + role * 2, s.los + (role === 5 ? 3 : 1)];
  if (s.flight) {
    const r = s.players[s.flight.id];
    return [r.x + r.vx * 0.18, r.y + r.vy * 0.21];
  }
  // Safeties should pursue from depth. Commit to the blocker's side of a
  // run for a moment so a cutback, or a single fake, can earn real space.
  if (!s.passPlay && !s.exchange) {
    if (s.attack === 3 && role >= 3 && s.playTime < [0.3, 0.63, 0.86, 0.32, 0.75, 0.38][s.cover]) {
      const side = role === 3 || role === 5 ? -1 : 1;
      return [side * (role < 5 ? 11 : 5), s.los + (role < 5 ? 5 : 9)];
    }
    const lead = role < 3 ? 0.12 : role < 5 ? 0.21 : 0.36;
    return [runner.x + runner.vx * lead, runner.y + runner.vy * lead];
  }
  if (s.attack === 4 && s.playTime < 0.75 && role === 5) return [9, s.los - 1];
  if (role < 3) {
    if (s.cover === 0 && role !== 1 && s.playTime < 0.55) return [role === 0 ? -5 : 5, s.los - 1];
    return [runner.x, runner.y];
  }
  const lane = role === 3 ? -1 : 1;
  if (s.cover === 0 && role > 4) return [runner.x, runner.y];
  if (s.cover === 3 && role === 5) return [runner.x, runner.y];
  if (s.cover === 2 && role !== 5) {
    const x = role === 6 ? 0 : lane * 16;
    return [x, s.los + Math.max(18, s.playTime * 9.6)];
  }
  if (s.cover === 4 && role <= 4) return [lane * 19, s.los + Math.max(9, (s.playTime - 0.56) * 9.9)];
  if (s.cover === 5 && role === 5) return [runner.x, Math.max(s.los + 1, runner.y + 3)];
  if (role === 6) return [runner.x * 0.3, s.los + Math.max(17, s.playTime * 10.5 + 4)];
  const receiver = s.players[o + role - 2];
  return [receiver.x, receiver.y + 2.4];
}

function defenseStep(s, inputs, dt) {
  const runner = s.players[s.carrier];
  const rookie = rookieOffense(s);
  for (let seat = 0; seat < s.seats.length; seat++) {
    if (s.seats[seat] !== 1 - s.off || !inputs[seat]?.b) continue;
    const target = s.flight ? s.players[s.flight.id] : runner;
    const lead = s.flight ? Math.min(0.45, s.flight.duration - s.flight.elapsed) : 0.22;
    const pick = nearest(
      s,
      { x: target.x + target.vx * lead, y: target.y + target.vy * lead },
      1 - s.off,
      true,
    );
    if (pick) s.controls[seat] = pick.id;
  }
  for (const p of s.players) {
    if (p.team === s.off) continue;
    if (p.down > 0) {
      glide(p, dt);
      continue;
    }
    const role = p.id % 7,
      input = inputs[s.controls.indexOf(p.id)];
    const [x, y] = assignment(s, p, runner);
    const manual = input && (input.x || input.y);
    if (input?.a && p.cool <= 0) {
      if (s.flight) {
        p.jump = 0.66;
        p.cool = 1.06;
      } else {
        const lead = Math.min(0.23, dist(p, runner) / 22);
        const dx = runner.x + runner.vx * lead - p.x,
          dy = runner.y + runner.vy * lead - p.y;
        const d = Math.max(0.1, Math.hypot(dx, dy));
        p.vx = (dx * 19) / d;
        p.vy = (dy * 19) / d;
        p.dive = 0.32;
        p.cool = 1.08;
      }
    }
    if (p.dive > 0) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.dive <= dt) p.down = 0.4;
    } else {
      const chase = !s.passPlay && !s.exchange && !s.flight && role >= 3;
      const closing = chase && runner.y - p.y > -0.5 && dist(p, runner) < 14;
      let speed = role < 3 ? (s.cover === 3 ? 9.6 : 8.45) : chase ? 10.95 : 9.6;
      if (rookie) {
        // Slow the initial rush, including the extra blitzers, without
        // freezing the defenders or preventing a sack on a long dropback.
        const rushing = role < 3 || (s.cover === 0 && role > 4) || (s.cover === 3 && role === 5);
        if (s.passPlay && rushing && s.playTime < 1.8) speed *= 0.15;
        else speed *= chase ? 0.94 : 0.9;
      }
      // A corner who bit on a route must turn before closing on the pass.
      if (!input && s.flight && s.flight.elapsed < (rookie ? 0.25 : s.cover === 1 ? 0.06 : 0.13)) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else
        move(
          p,
          manual ? input.x || 0 : x - p.x,
          manual ? input.y || 0 : y - p.y,
          speed,
          dt,
          input?.turbo || (!manual && closing),
        );
    }
    // The pass rush can work around a blocker, who tires on a long dropback.
    const blockTime = [1.16, 2.05, 2.45, 1.31, 2.18, 1.95][s.cover] + (rookie ? 1.4 : 0);
    if (!s.flight && s.playTime < blockTime && !p.dive) {
      for (let i = s.off * 7 + 4; i < s.off * 7 + 7; i++) {
        const blocker = s.players[i];
        let gap = dist(p, blocker);
        if (gap >= 1.75 || blocker.y < runner.y) continue;
        if (!manual && !s.passPlay && p.y > blocker.y && s.playTime < (s.cover === 3 ? 0.62 : 1.06)) {
          // Drive the front out of the crease. A user can shed this block
          // by steering around the lineman or diving through the opening.
          p.y = Math.max(p.y, blocker.y + 1.32);
          p.vy = Math.max(p.vy, blocker.vy * 0.65);
          gap = dist(p, blocker);
          if (gap >= 1.75) continue;
        }
        const n = (1.75 - gap) / Math.max(gap, 0.01);
        p.x += (p.x - blocker.x) * n;
        p.y += (p.y - blocker.y) * n;
      }
    }
  }
}

function tackle(s) {
  const p = s.players[s.carrier];
  if (s.grace > 0) return;
  for (const q of s.players) {
    if (q.team === s.off || q.down > 0) continue;
    const big = q.dive > 0 || q.boost || p.boost || q.fire || Math.hypot(p.vx - q.vx, p.vy - q.vy) > 15;
    if (dist(p, q) > (q.dive > 0 ? 2.24 : 1.55)) continue;
    if (p.spin > 0 || p.z > 1.05) {
      q.down = 0.68;
      q.dive = 0;
      q.vx = (p.x >= q.x ? -1 : 1) * 9;
      q.vy = -4;
      if (!p.escaped) {
        p.escaped = true;
        s.escapes++;
        const move = p.spin > 0 ? 'spin' : 'hurdle';
        credit(s, s.off, { escapes: 1, [move + 's']: 1 });
        skill(s, move, p);
        p.turbo = Math.min(1, p.turbo + 0.24);
        p.burst = 0.38;
        announce(s, move);
      }
      continue;
    }
    const kind = p.y <= 0 ? 'safety' : s.passPlay && p.y < s.los ? 'sack' : 'tackle';
    s.hit = { x: p.x, y: p.y, age: 0, big };
    const d = Math.max(0.01, dist(p, q)),
      force = big ? 17 : 9;
    p.vx = ((p.x - q.x) * force) / d;
    p.vy = ((p.y - q.y) * force) / d;
    p.down = 0.95;
    p.jump = 0;
    q.vx *= 0.32;
    q.vy *= 0.32;
    q.down = 0.65;
    whistle(s, kind, p.y, q);
    return;
  }
}

function tick(s, inputs, dt) {
  s.playTime += dt;
  if (s.end) {
    s.end.elapsed += dt;
    if (s.hit) s.hit.age = s.end.elapsed;
    for (const p of s.players) {
      glide(p, dt);
      p.down = cut(p.down, dt);
      p.dive = cut(p.dive, dt);
      if (s.hit && p.id === s.carrier)
        p.z = Math.max(0, Math.sin((s.end.elapsed * Math.PI) / 0.38)) * (s.hit.big ? 2 : 0.8);
    }
    if (s.end.kind !== 'incomplete') carry(s);
    else s.ball.z = Math.max(0.16, s.ball.z - dt * 5);
    if (s.end.elapsed >= 0.38) s.phase = 'dead';
    return;
  }
  s.clock = cut(s.clock, dt);
  s.grace = cut(s.grace, dt);
  s.stride = cut(s.stride, dt);
  for (const p of s.players) {
    p.down = cut(p.down, dt);
    p.spin = cut(p.spin, dt);
    p.cool = cut(p.cool, dt);
    p.jump = cut(p.jump, dt);
    p.dive = cut(p.dive, dt);
    p.burst = cut(p.burst, dt);
    p.z = Math.sin((Math.PI * p.jump) / 0.66) * 1.8;
  }
  offenseStep(s, inputs, dt);
  defenseStep(s, inputs, dt);
  if (s.flight) pass(s, dt);
  if (s.end || s.flight) return;
  carry(s);
  const p = s.players[s.carrier];
  if (Math.abs(p.x) >= width) whistle(s, p.y <= 0 ? 'safety' : 'out', p.y);
  else if (p.y >= 100) whistle(s, 'touchdown', 100);
  else if (p.y <= -8.9) whistle(s, 'safety', 0);
  else if (s.playTime >= 18) whistle(s, p.y <= 0 ? 'safety' : 'tackle', p.y);
  else tackle(s);
}

// Subdivide slow frames without consuming a button edge more than once.
export function step(s, inputs = [], dt = 1 / 60) {
  if (s.phase !== 'live' || !Number.isFinite(dt) || dt <= 0) return;
  const n = Math.ceil(Math.min(0.25, dt) * 60);
  const slice = Math.min(0.25, dt) / n;
  for (let i = 0; i < n && s.phase === 'live'; i++) {
    tick(s, inputs, slice);
    if (i === 0 && n > 1) inputs = inputs.map((c) => c && { x: c.x, y: c.y, turbo: c.turbo });
  }
}
