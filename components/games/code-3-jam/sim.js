import { lines } from './calls.js';

// Court distances in metres. Everything needed to replay a tick lives in the
// match, including the RNG state. No browser globals or wall clock in play.
const RIM = 12.4,
  HEIGHT = 3.05,
  CLOCK = 15,
  IMPACT = 0.68;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const dir = (p) => (p.team ? -1 : 1);
const goal = (p) => ({ x: dir(p) * RIM, z: 0 });
// Decide once from the assigned slots. A controller disconnect must never
// turn on assists midway through a head-to-head match.
export function rookieStarter(assign) {
  const home = assign[0] || assign[1];
  const away = assign[2] || assign[3];
  return !!home === !!away ? -1 : assign.findIndex(Boolean);
}
const possessionTime = (s, team) => (s.rookie?.team === team ? 20 : CLOCK);
export const easyDunk = (s, i) => {
  const p = s.players[i];
  return s.rookie?.team === p.team && s.ball.owner === i && dist(p, goal(p)) < 5.4;
};
const stats = () => ({
  dunks: 0,
  shatters: 0,
  oops: 0,
  fires: 0,
  blocks: 0,
  shoves: 0,
  threes: 0,
  points: 0,
});
function random(s) {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
function announce(s, type, player, shatter = false) {
  // Keep the event type used by the scoreboard and effects. Later tips and
  // overtime breaks have their own lines and independent rotation.
  let key = type;
  if (type === 'tip' && s.quarter > 1) key = 'restart';
  if (type === 'break' && s.quarter >= 4) key = 'overtime';
  const choices = lines[key];
  const position = s.callIndex[key];
  const text = choices[position];
  s.callIndex[key] = (position + 1) % choices.length;
  s.event = { id: s.event.id + 1, type, player, team: s.players[player].team, text, shatter };
}
function count(s, i, key, n = 1) {
  s.players[i].stats[key] += n;
  s.stats[key] += n;
}
function pose(p, action, duration) {
  Object.assign(p, { action, progress: 0, duration });
}
function free(p) {
  return p.action === 'idle' || p.action === 'run';
}
function face(p, target) {
  p.yaw = Math.atan2(target.x - p.x, target.z - p.z);
}
function hand(p, side, forward, up) {
  const c = Math.cos(p.yaw),
    t = Math.sin(p.yaw);
  return { x: p.x + side * c + forward * t, z: p.z - side * t + forward * c, y: p.y + up };
}
function hold(s, i) {
  const p = s.players[i];
  if (s.offense !== p.team) {
    s.shotClock = possessionTime(s, p.team);
    s.passes = 0;
  }
  s.offense = p.team;
  s.ball = { mode: 'held', owner: i, ...hand(p, -0.45, 0.46, 1) };
  s.holdTime = 0;
  s.plan = random(s);
  p.safe = s.rookie?.team === p.team ? 1.5 : 0.6;
}
function setCourt(s, team) {
  const assisted = s.rookie?.team === team;
  const starter = assisted ? s.rookie.starter : team * 2;
  const d = team ? -1 : 1;
  for (const [i, p] of s.players.entries()) {
    const attacking = team === p.team;
    const lead = i % 2 === starter % 2;
    pose(p, 'idle', 0);
    Object.assign(p, {
      vx: 0,
      vz: 0,
      y: 0,
      x: d * (attacking ? (lead ? -6 : -1) : lead ? 2 : 5),
      z: (i % 2 ? -1 : 1) * (lead ? 1.6 : 3.6),
      yaw: (dir(p) * Math.PI) / 2,
      cool: 0,
      safe: 0,
      jumpWait: 0,
      ai: 0,
    });
  }
  s.shotClock = possessionTime(s, team);
  s.passes = 0;
  hold(s, starter);
  s.players[starter].safe = assisted ? 2.5 : 1.05;
}
export function newMatch(seed = Math.floor(Math.random() * 4294967296), starter = -1) {
  const players = [0, 0, 1, 1].map((team) => ({
    team,
    turbo: 1,
    fire: false,
    wind: false,
    stats: stats(),
    keys: 0,
    ai: 0,
  }));
  const s = {
    players,
    seed: seed >>> 0,
    quarter: 1,
    clock: 120,
    phase: 'play',
    time: 0,
    score: [0, 0],
    event: { id: 0 },
    // Pick starting variants from the initial seed without consuming a
    // gameplay roll. These cursors travel with each saved match snapshot.
    callIndex: Object.fromEntries(
      Object.entries(lines).map(([key, choices]) => [key, (seed >>> 0) % choices.length]),
    ),
    stats: stats(),
    streak: 0,
    lastScorer: -1,
    breakTime: 0,
  };
  // Only local games opt in. LAN and Pro retain their original match state.
  if (Number.isInteger(starter) && players[starter]) s.rookie = { team: players[starter].team, starter };
  setCourt(s, s.rookie?.team ?? 0);
  announce(s, 'tip', s.ball.owner);
  return s;
}

function finishPeriod(s) {
  if (s.quarter >= 4 && s.score[0] !== s.score[1]) {
    s.phase = 'final';
    announce(s, 'final', s.score[0] > s.score[1] ? 0 : 2);
    return;
  }
  s.phase = 'break';
  s.breakTime = 2.5;
  announce(s, 'break', 0);
}
function score(s, i, points, dunk = false, oop = false) {
  const p = s.players[i];
  const wasBehind = s.score[p.team] < s.score[1 - p.team];
  s.score[p.team] += points;
  count(s, i, 'points', points);
  if (points === 3) count(s, i, 'threes');
  if (dunk) count(s, i, 'dunks');
  if (oop) count(s, i, 'oops');
  s.streak = s.lastScorer === i ? s.streak + 1 : 1;
  s.lastScorer = i;
  for (const [j, q] of s.players.entries()) q.fire = i === j && s.streak >= 3;
  const ignite = s.streak === 3;
  if (ignite) count(s, i, 'fires');
  const shatter = dunk && (p.fire || s.stats.dunks % 9 === 1);
  if (shatter) count(s, i, 'shatters');
  let type = points === 3 ? 'three' : 'basket';
  if (ignite) type = 'fire';
  else if (shatter) type = 'shatter';
  else if (oop) type = 'oop';
  else if (dunk) type = 'dunk';
  announce(s, type, i, shatter);
  if (type === 'dunk' && s.players.some(
    (q) => q.team !== p.team && q.action === 'block' && q.y > 0.25 && dist(q, p) < 2,
  )) s.event.play = 'posterDunk';
  if (wasBehind && s.score[p.team] > s.score[1 - p.team] && s.quarter >= 3 && !ignite)
    s.event.comeback = true;
  s.ball = { mode: 'net', owner: -1, ...goal(p), y: HEIGHT, t: 0, shooter: i };
}
function loose(s, x, y, z, vx, vz, vy, lock) {
  s.ball = { mode: 'loose', owner: -1, x, y, z, vx, vz, vy, lock };
}
function shove(s, i) {
  const p = s.players[i],
    first = (1 - p.team) * 2;
  const qIndex = dist(p, s.players[first]) < dist(p, s.players[first + 1]) ? first : first + 1;
  const q = s.players[qIndex];
  face(p, q);
  pose(p, 'shove', 0.35);
  p.cool = 0.88;
  if (dist(p, q) > 1.86 || !free(q) || q.safe > 0) return;
  const dx = Math.sin(p.yaw),
    dz = Math.cos(p.yaw);
  pose(q, 'stun', 0.72);
  q.vx = dx * 7;
  q.vz = dz * 7;
  q.safe = 1.5;
  count(s, i, 'shoves');
  announce(s, 'shove', i);
  if (s.ball.owner === qIndex) loose(s, q.x, 1, q.z, -2 * dx, -2 * dz, 2, 0.16);
}
function pass(s, i, wantLob) {
  const p = s.players[i],
    q = s.players[i ^ 1];
  if (!free(q)) return;
  const lob = wantLob && dist(q, goal(q)) < 6.7;
  face(p, q);
  pose(p, 'pass', 0.32);
  s.passes++;
  s.ball = {
    mode: lob ? 'lob' : 'pass',
    owner: -1,
    from: i,
    target: i ^ 1,
    t: 0,
    duration: clamp(dist(p, q) / 23, 0.16, 0.82) + (lob ? 0.18 : 0),
    ...hand(p, 0, 0.72, 1.36),
  };
  s.ball.start = { x: s.ball.x, y: s.ball.y, z: s.ball.z };
  if (lob) announce(s, 'lob', i);
}
function takeOff(p, oop) {
  pose(p, 'dunk', 1.08);
  p.oop = oop;
  p.takeoff = { x: p.x, z: p.z };
  p.yaw = (dir(p) * Math.PI) / 2;
}
function startShot(p, turbo, assisted) {
  face(p, goal(p));
  if (
    assisted ||
    ((p.fire || (turbo && !p.wind && p.turbo > 0.025)) &&
      dist(p, goal(p)) < (p.fire ? 6.7 : 4.8))
  ) {
    takeOff(p, false);
    if (!p.fire && !assisted) p.turbo = Math.max(0, p.turbo - 0.13);
  } else pose(p, 'shoot', 0.68);
}

function release(s, i) {
  const p = s.players[i];
  const distance = dist(p, goal(p)),
    three = distance >= 6.75;
  const pressure = s.players.some(
    (q) => q.team !== p.team && q.action !== 'stun' && dist(p, q) < 1.6,
  );
  const chance =
    distance < 3
      ? 0.94
      : distance < 6.75
        ? 0.79
        : distance < 8.8
          ? 0.6
          : distance < 12
            ? 0.36
            : 0.1;
  let accuracy = chance - (pressure ? 0.17 : 0);
  if (s.rookie?.team === p.team && distance < 12) {
    accuracy = Math.min(0.95, chance + 0.14) - (pressure ? 0.06 : 0);
  } else if (s.rookie && p.team !== s.rookie.team) {
    accuracy *= 0.75;
  }
  const start = hand(p, 0, 0.52, 2.25);
  s.ball = {
    mode: 'shot',
    owner: -1,
    shooter: i,
    start,
    ...start,
    t: 0,
    duration: 0.43 + distance * 0.047,
    points: three ? 3 : 2,
    made: random(s) < (p.fire ? 0.98 : accuracy),
  };
}
function checkBlock(s, i, atRim = false) {
  const p = s.players[i],
    b = s.ball;
  for (const [j, q] of s.players.entries()) {
    if (q.team === p.team || q.action !== 'block' || q.progress < 0.1 || q.progress > 0.76)
      continue;
    if (dist(q, b) > 1.74 || (!atRim && b.y > q.y + 2.75)) continue;
    loose(s, b.x, b.y, b.z, -dir(p) * 6, random(s) * 6 - 3, 2, 0.28);
    if (p.action === 'dunk') {
      p.land = p.y;
      pose(p, 'fall', 0.32);
    }
    count(s, j, 'blocks');
    announce(s, 'block', j);
    if (q.chasing && (p.x - q.x) * dir(p) > 0.2) s.event.play = 'chaseDown';
    return true;
  }
  return false;
}
function heldBall(s, dt) {
  s.holdTime += dt;
  const b = s.ball,
    i = b.owner,
    p = s.players[i],
    f = p.progress;
  if (p.action === 'shoot') {
    Object.assign(b, hand(p, 0, 0.52, 1.13 + Math.min(1, f / 0.4) * 1.12));
    if (f >= 0.4 && !checkBlock(s, i)) release(s, i);
  } else if (p.action === 'dunk') {
    Object.assign(b, hand(p, 0, 0.63, 2.2));
    if (f > 0.5 && checkBlock(s, i, true)) return;
    if (f >= IMPACT) {
      p.land = p.y;
      pose(p, 'fall', 0.34);
      score(s, i, 2, true, p.oop);
    }
  } else Object.assign(b, hand(p, -0.45, 0.46, 0.23 + 0.94 * Math.abs(Math.cos(s.time * 8.4))));
}
function flyBall(s, dt) {
  const b = s.ball;
  b.t += dt;
  const f = Math.min(1, b.t / b.duration);
  const shot = b.mode === 'shot',
    lob = b.mode === 'lob',
    q = s.players[b.target];
  const end = shot
    ? { ...goal(s.players[b.shooter]), y: HEIGHT }
    : lob
      ? hand(q, 0, 0.63, 2.2)
      : hand(q, 0, 0.46, 1.2);
  const arc = shot ? b.duration * 1.7 : lob ? 2.3 : 0.34;
  for (const k of ['x', 'y', 'z']) b[k] = b.start[k] * (1 - f) + end[k] * f;
  b.y += 4 * f * (1 - f) * arc;
  if (shot && f < 0.35 && checkBlock(s, b.shooter)) return;
  if (f < 1) return;
  if (shot) {
    if (b.made) score(s, b.shooter, b.points);
    else {
      loose(
        s,
        b.x,
        b.y,
        b.z,
        -dir(s.players[b.shooter]) * (2 + random(s) * 3),
        random(s) * 7 - 3.5,
        2,
        0.28,
      );
      s.shotClock = possessionTime(s, s.offense);
      announce(s, 'miss', b.shooter);
    }
  } else if (!free(q)) loose(s, b.x, b.y, b.z, 0, 0, 0.5, 0.12);
  else {
    hold(s, b.target);
    if (lob && dist(q, goal(q)) <= 7) takeOff(q, true);
  }
}
function bounce(s, dt) {
  const b = s.ball;
  b.lock -= dt;
  b.vy -= 13 * dt;
  for (const k of ['x', 'z', 'y']) b[k] += b['v' + k] * dt;
  if (b.y < 0.2) {
    b.y = 0.2;
    b.vy = Math.abs(b.vy) * 0.52;
    b.vx *= 0.8;
    b.vz *= 0.8;
  }
  if (Math.abs(b.x) > 13.78) {
    b.x = 13.78 * Math.sign(b.x);
    b.vx *= -0.75;
  }
  if (Math.abs(b.z) > 7.25) {
    b.z = 7.25 * Math.sign(b.z);
    b.vz *= -0.75;
  }
  if (b.lock > 0 || b.y > 2.1) return;
  let best = 1.24,
    j = -1;
  for (const [i, p] of s.players.entries()) {
    if (free(p) && dist(p, b) < best) {
      best = dist(p, b);
      j = i;
    }
  }
  if (j >= 0) {
    const takeaway = s.event.type === 'shove' && s.offense !== s.players[j].team;
    hold(s, j);
    announce(s, takeaway ? 'steal' : 'rebound', j);
  }
}
function steer(p, x, z, turbo = false) {
  const dx = x - p.x,
    dz = z - p.z,
    len = Math.max(0.8, Math.hypot(dx, dz));
  return { x: dx / len, z: dz / len, turbo };
}
function cpu(s, i, inputs) {
  const p = s.players[i],
    b = s.ball,
    q = s.players[i ^ 1],
    d = dir(p);
  const r = dist(p, goal(p)),
    lane = i % 2 ? -1 : 1;
  const gentle = s.rookie && s.rookie.team !== p.team;
  if (b.mode === 'loose') return steer(p, b.x, b.z, true);
  if (b.mode === 'shot') return steer(p, (s.offense ? -1 : 1) * 10.3, lane * 1.3);
  if (p.team !== s.offense) {
    const mark = s.players[i ^ 2];
    const near = dist(mark, p);
    const onBall = b.owner === (i ^ 2);
    // Read the shot once. A previous reach-in attempt shouldn't prevent
    // a defender from contesting the next drive after recovering.
    const jumpShot = mark.action === 'shoot' && mark.progress > 0.07;
    const atRim = mark.action === 'dunk' && mark.progress > 0.21;
    if (onBall && free(p) && (jumpShot || atRim) && p.jumpWait <= 0 && near < 4) {
      p.jumpWait = 0.94;
      if (random(s) < (gentle ? 0.1 : atRim ? 0.37 : 0.28)) return { shoot: true };
    } else if (onBall && free(p) && p.ai <= 0 && near < 1.78 && mark.safe <= 0 && free(mark)) {
      p.ai = 1.35;
      if (random(s) < (gentle ? 0.06 : 0.24)) return { pass: true };
    }
    const drive = mark.action === 'dunk';
    return steer(
      p,
      drive ? -d * 11.8 : clamp(mark.x - d * (gentle ? 2.35 : onBall ? 1.35 : 2), -12, 12),
      drive ? 0 : mark.z * 0.86,
      !gentle && near > 4 && p.turbo > 0.28,
    );
  }
  if (b.owner !== i) {
    if (b.target === i && b.mode === 'pass') return {};
    const cut = q.x * d > 1.5 || b.target === i;
    return steer(p, d * (cut ? 10.9 : 6.4), lane * (cut ? 1.3 : 4.8), r > 7 && p.turbo > 0.25);
  }
  if (s.shotClock < 1 || s.clock < 0.9) return { shoot: true };
  if (s.holdTime > 0.46) {
    const partner = dist(q, goal(q));
    if (free(q) && !s.passes && r > 4.5 && partner < 6.3 && (s.plan < 0.39 || inputs[i ^ 1])) {
      return { pass: true, oop: !inputs[i ^ 1] && s.plan < 0.16 };
    }
    if (r < 3.5 || (r < 7.9 && s.plan > 0.62) || s.holdTime > 4.5)
      return { shoot: true, turbo: !gentle || s.plan < 0.18 };
    if (r < 5.75 && s.plan > 0.42) return { shoot: true };
  }
  // Give human defenders a chance to meet the break, then accelerate.
  const sprint = !gentle && s.holdTime > 0.88 && r > 4 && p.turbo > 0.35 && s.plan < 0.52;
  return steer(p, d * 11.8, (r > 7 ? 3.6 : 0) * lane, sprint);
}
function readControls(s, inputs, i) {
  const u = inputs[i],
    p = s.players[i];
  if (!u) {
    p.keys = 0;
    return cpu(s, i, inputs);
  }
  const keys = (u.shoot ? 1 : 0) | (u.pass ? 2 : 0) | (u.oop ? 4 : 0),
    rise = keys & ~p.keys;
  p.keys = keys;
  return { x: u.x, z: u.z, turbo: u.turbo, shoot: rise & 1, pass: rise & 2, oop: rise & 4 };
}
function action(s, inputs, i, u) {
  const p = s.players[i],
    b = s.ball;
  if (!free(p) || s.clock <= 0) return;
  if (b.owner === i) {
    if (u.pass || u.oop) pass(s, i, u.oop);
    else if (u.shoot) startShot(p, u.turbo, inputs[i] && easyDunk(s, i));
  } else if (s.offense !== p.team) {
    if (u.shoot) {
      face(p, b);
      // Record the approach before the jump zeros horizontal velocity.
      p.chasing = p.vx * -dir(p) > 3;
      pose(p, 'block', 0.82);
    } else if (u.pass && p.cool <= 0) shove(s, i);
  } else if ((u.pass || u.oop) && b.owner === (i ^ 1) && !inputs[i ^ 1] && free(s.players[i ^ 1])) {
    pass(s, i ^ 1, u.oop);
  }
}
function move(p, u, dt, pace = 1) {
  p.ai = Math.max(0, p.ai - dt);
  p.jumpWait = Math.max(0, p.jumpWait - dt);
  p.cool = Math.max(0, p.cool - dt);
  p.safe = Math.max(0, p.safe - dt);
  let boost = false;
  if (free(p)) {
    const x = u.x || 0,
      z = u.z || 0,
      len = Math.hypot(x, z);
    boost = Boolean(u.turbo && len > 0.1 && ((p.turbo > 0 && !p.wind) || p.fire));
    const speed = ((boost ? 10.4 : 6.5) * pace) / Math.max(1, len);
    const accel = Math.min(1, dt * 17);
    p.vx += (x * speed - p.vx) * accel;
    p.vz += (z * speed - p.vz) * accel;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    if (len > 0.1) p.yaw = Math.atan2(x, z);
    p.action = len > 0.1 ? 'run' : 'idle';
    p.progress = (p.progress + dt * (boost ? 3.5 : 2.4)) % 1;
  } else {
    p.progress = Math.min(1, p.progress + dt / p.duration);
    const f = p.progress;
    if (p.action === 'stun') {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.vx *= 0.89;
      p.vz *= 0.89;
    } else {
      p.vx = p.vz = 0;
      if (p.action === 'shoot') p.y = 0.74 * Math.sin(Math.PI * f);
      if (p.action === 'block') p.y = 1.66 * Math.sin(Math.PI * f);
      if (p.action === 'fall') p.y = p.land * (1 - f);
      if (p.action === 'dunk') {
        const a = clamp(f / IMPACT, 0, 1);
        p.x = p.takeoff.x * (1 - a) + dir(p) * (RIM - 0.63) * a;
        p.z = p.takeoff.z * (1 - a);
        p.y = 0.92 * a + 1.65 * 4 * a * (1 - a);
      }
    }
    if (f >= 1) {
      pose(p, 'idle', 0);
      p.y = 0;
    }
  }
  p.turbo = p.fire ? 1 : clamp(p.turbo + dt * (boost ? -0.27 : 0.16), 0, 1);
  if (!p.turbo) p.wind = true;
  if (p.turbo >= 0.18) p.wind = false;
}
function separate(players) {
  for (const [i, p] of players.entries()) {
    for (let j = i + 1; j < 4; j++) {
      const q = players[j],
        r = dist(p, q);
      if (r >= 0.97 || p.y > 0.8 || q.y > 0.8 || (!free(p) && !free(q))) continue;
      const dx = r ? (p.x - q.x) / r : 1,
        dz = r ? (p.z - q.z) / r : 0;
      const a = (0.97 - r) / (free(p) && free(q) ? 2 : 1);
      if (free(p)) {
        p.x += dx * a;
        p.z += dz * a;
      }
      if (free(q)) {
        q.x -= dx * a;
        q.z -= dz * a;
      }
    }
    p.x = clamp(p.x, -13.58, 13.58);
    p.z = clamp(p.z, -7.1, 7.1);
  }
}
export function step(s, inputs = [], dt = 1 / 60) {
  if (s.phase === 'final') return;
  s.time += dt;
  if (s.phase === 'break') {
    s.breakTime = Math.max(0, s.breakTime - dt);
    if (!s.breakTime) {
      s.quarter++;
      s.clock = s.quarter <= 4 ? 120 : 60;
      s.phase = 'play';
      const team = (s.quarter - 1 + (s.rookie?.team ?? 0)) % 2;
      setCourt(s, team);
      for (const p of s.players) {
        p.turbo = 1;
        p.wind = false;
      }
      announce(s, 'tip', s.ball.owner);
    }
    return;
  }
  if (s.ball.mode === 'net') {
    const b = s.ball;
    b.t += dt;
    b.y = Math.max(0.21, HEIGHT - b.t * 5.4);
    for (const p of s.players) move(p, {}, dt);
    if (b.t >= 1.02) {
      // A made shot at the buzzer gets its normal net animation and one
      // scoring call before the break, overtime or winner is announced.
      if (!s.clock) return finishPeriod(s);
      setCourt(s, 1 - s.offense);
    }
    return;
  }
  // Let a final miss or block land before announcing the result. Keep
  // the ball dead so nobody can rebound it after the horn.
  if (s.lastBounce > 0) {
    s.lastBounce = Math.max(0, s.lastBounce - dt);
    bounce(s, dt);
    for (const p of s.players) move(p, {}, dt);
    if (!s.lastBounce) finishPeriod(s);
    return;
  }
  const previousEvent = s.event;
  const controls = s.players.map((_, i) => readControls(s, inputs, i));
  // Honor a human calling for the ball before a CPU teammate chooses to shoot.
  for (let i = 0; i < 4; i++) if (inputs[i]) action(s, inputs, i, controls[i]);
  for (let i = 0; i < 4; i++) if (!inputs[i]) action(s, inputs, i, controls[i]);
  for (let i = 0; i < 4; i++) {
    const p = s.players[i];
    const pace = s.rookie && p.team !== s.rookie.team ? 0.83 : 1;
    move(p, controls[i], dt, pace);
  }
  separate(s.players);
  if (s.ball.mode === 'held') heldBall(s, dt);
  else if (s.ball.mode === 'loose') bounce(s, dt);
  else flyBall(s, dt);
  s.clock = Math.max(0, s.clock - dt);
  s.shotClock = Math.max(0, s.shotClock - dt);
  if (s.clock < 0.00001) s.clock = 0;
  const inFlight = s.ball.mode === 'shot';
  if (!s.clock && !inFlight) {
    if (s.ball.mode === 'net') {
      s.event.play = 'buzzerBeater';
      return;
    }
    if (previousEvent !== s.event && (s.event.type === 'miss' || s.event.type === 'block')) {
      s.lastBounce = 0.86;
      s.ball.lock = 2;
      return;
    }
    finishPeriod(s);
  } else if (s.shotClock < 0.00001 && !inFlight && s.ball.mode !== 'net') {
    setCourt(s, 1 - s.offense);
    announce(s, 'turnover', s.ball.owner);
  }
}
