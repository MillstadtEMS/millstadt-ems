// Space Ambulance physics. Coordinates wrap in both directions, including
// pickup, pulse and docking distances. All timers and velocities use seconds.
(() => {
  'use strict';
  const wrap = (x, size) => x - Math.floor(x / size) * size;
  const decay = (value, dt) => Math.max(0, value - dt);
  function touches(g, a, b, extra = 0) {
    const x = Math.abs(a.x - b.x), y = Math.abs(a.y - b.y);
    return Math.min(x, g.width - x) ** 2 + Math.min(y, g.height - y) ** 2 <= (a.r + b.r + extra) ** 2;
  }
  function move(g, body, dt) {
    body.x = wrap(body.x + body.vx * dt, g.width);
    body.y = wrap(body.y + body.vy * dt, g.height);
  }
  function resize(g, width, height) {
    if (!(width > 0 && height > 0)) return;
    for (const body of [g.station, ...g.players, ...g.debris, ...g.astronauts, ...g.pulses, ...g.pickups]) {
      body.x *= width / g.width;
      body.y *= height / g.height;
    }
    g.width = width;
    g.height = height;
  }
  function debris(g, x, y, vx, vy, r, kind = 'rock') {
    const id = g.nextId++;
    const body = {id, x, y, vx, vy, r, kind, a: id * 1.85, spin: (id % 2 ? -12 : 15) / r, safe: 0};
    g.debris.push(body);
    return body;
  }
  function create(width, height, playerCount = 1, emit = () => {}) {
    const g = {
      width, height, emit, time: 0, level: 1, lives: 3, score: 0, rescued: 0, docked: 0,
      status: 'playing', slow: 0, grace: 0, nextId: 1,
      station: {x: width * .15, y: height * .51, r: 48},
      players: [], debris: [], pulses: [], pickups: [],
      astronauts: [
        {x: width * .33, y: height * .34, vx: -7, vy: 12, r: 20, a: -.22},
        {x: width * .74, y: height * .68, vx: 10, vy: -9, r: 20, a: .31},
      ],
    };
    const duo = playerCount === 2;
    for (let i = 0; i < (duo ? 2 : 1); i++) {
      g.players.push({
        x: width / 2 + (duo ? (i ? -42 : 42) : 0), y: height * .53,
        vx: 0, vy: 0, r: 17, a: i ? -2.2 : -1.27,
        thrust: false, cooldown: 0, invincible: 2, repair: 0, carrying: 0,
        shield: 0, fire: 0, needsLaunch: false,
      });
    }
    // A first tap always finds a target, even on a tall phone.
    const p = g.players[0], distance = Math.min(height * .32, width * .42);
    debris(g, p.x + Math.cos(p.a) * distance, p.y + Math.sin(p.a) * distance, 31, 16, 42);
    debris(g, width * .15, height * .16, 23, 30, 34);
    debris(g, width * .88, height * .37, -33, -16, 29);
    debris(g, width * .37, height * .84, 29, -21, 36);
    debris(g, width * .84, height * .87, -18, -34, 32, 'junk');
    return g;
  }
  function points(g, type, body, amount, i) {
    g.score += amount;
    g.emit(type, body.x, body.y, amount, i);
  }
  function firePulse(g, p, i) {
    const dx = Math.cos(p.a), dy = Math.sin(p.a);
    g.pulses.push({
      x: wrap(p.x + 21 * dx, g.width), y: wrap(p.y + 21 * dy, g.height),
      vx: 540 * dx + p.vx * .28, vy: 540 * dy + p.vy * .28, r: 5, player: i, life: 1.4,
    });
    p.cooldown = .18;
    points(g, 'pulse', p, 0, i);
  }
  function pilot(g, p, i, input, dt) {
    p.invincible = decay(p.invincible, dt);
    p.cooldown = decay(p.cooldown, dt);
    if (p.repair) {
      p.repair = decay(p.repair, dt);
      if (!p.repair) points(g, 'ready', p, 0, i);
      return;
    }
    p.a += (input?.turn || 0) * 3.8 * dt;
    p.thrust = !!input?.thrust;
    if (p.thrust) {
      p.vx += Math.cos(p.a) * 285 * dt;
      p.vy += Math.sin(p.a) * 285 * dt;
    }
    const drag = Math.min(Math.exp(-.57 * dt), 280 / Math.hypot(p.vx, p.vy));
    p.vx *= drag;
    p.vy *= drag;
    move(g, p, dt);
    if (input?.pulse && !p.cooldown) firePulse(g, p, i);
    for (let n = g.astronauts.length - 1; n >= 0; n--) {
      const astronaut = g.astronauts[n];
      if (!touches(g, p, astronaut, 6)) continue;
      g.astronauts.splice(n, 1);
      p.carrying++;
      g.rescued++;
      points(g, 'rescue', astronaut, 250, i);
    }
    if (!touches(g, p, g.station)) {
      p.needsLaunch = false;
    } else if (p.carrying && !p.needsLaunch) {
      g.docked += p.carrying;
      points(g, 'dock', g.station, 500 * p.carrying, i);
      p.carrying = 0;
    }
  }
  function split(g, index, pulse) {
    const [body] = g.debris.splice(index, 1);
    if (body.r <= 24) return points(g, 'pop', body, 100, pulse.player);
    points(g, 'split', body, 50, pulse.player);
    const a = Math.atan2(pulse.vy, pulse.vx);
    const r = Math.round(body.r * .56);
    for (const sign of [-1, 1]) {
      const x = -sign * Math.sin(a), y = sign * Math.cos(a);
      const child = debris(g, wrap(body.x + r * x, g.width), wrap(body.y + r * y, g.height),
        body.vx * .65 + x * 58, body.vy * .65 + y * 58, r, body.kind);
      // Give pilots a moment to move after a close-range split.
      child.safe = .28;
    }
  }
  function repair(g, p, i) {
    points(g, 'repair', p, 0, i);
    Object.assign(p, {x: g.station.x, y: g.station.y, vx: 0, vy: 0, a: i ? .25 : -.25,
      thrust: false, repair: 1.1, invincible: 4, needsLaunch: true});
    // Passengers remain safe. A tow doesn't count as a voluntary docking.
    if (--g.lives === 0) {
      g.status = 'over';
      points(g, 'over', p, 0, i);
    }
  }
  function tick(g, inputs, dt) {
    g.time += dt;
    for (const body of g.debris) {
      move(g, body, dt);
      body.a += body.spin * dt;
      body.safe = decay(body.safe, dt);
    }
    for (const astronaut of g.astronauts) move(g, astronaut, dt);
    g.players.forEach((p, i) => pilot(g, p, i, inputs[i], dt));
    // Pulses can only hit debris. Resolve those before checking ship contacts.
    for (let n = g.pulses.length - 1; n >= 0; n--) {
      const pulse = g.pulses[n];
      move(g, pulse, dt);
      pulse.life -= dt;
      const hit = g.debris.findIndex(body => touches(g, pulse, body));
      if (hit !== -1) split(g, hit, pulse);
      if (hit !== -1 || pulse.life <= 0) g.pulses.splice(n, 1);
    }
    for (let i = 0; i < g.players.length; i++) {
      const p = g.players[i];
      if (!p.invincible && g.debris.some(body => !body.safe && touches(g, p, body, -4))) {
        repair(g, p, i);
        if (g.status === 'over') return;
      }
    }
    if (!g.debris.length) {
      g.grace = g.grace ? decay(g.grace, dt) : 15;
      if (!g.grace || (!g.astronauts.length && !g.players.some(p => p.carrying))) {
        g.status = 'clear';
        points(g, 'finish', g.station, 0, 0);
      }
    }
  }
  function step(g, inputs = [], dt = 1 / 60) {
    // At most ~7 logical pixels of pulse travel per collision check.
    if (!Number.isFinite(dt) || dt <= 0) return;
    const count = Math.ceil(dt * 120);
    for (let n = 0; n < count && g.status === 'playing'; n++) tick(g, inputs, dt / count);
  }
  globalThis.SpaceRescue = {create, step, resize};
})();
