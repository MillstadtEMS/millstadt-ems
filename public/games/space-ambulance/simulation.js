// Space Ambulance physics. Coordinates wrap in both directions, including
// pickup, pulse and docking distances. All timers and velocities use seconds.
(() => {
  'use strict';
  const wrap = (x, size) => x - Math.floor(x / size) * size;
  const offset = (x, size) => x - Math.round(x / size) * size;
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
    for (const body of [g.station, ...g.players, ...g.players.map(p => p.drone),
      ...g.debris, ...g.astronauts, ...g.pulses, ...g.pickups]) {
      body.x *= width / g.width;
      body.y *= height / g.height;
    }
    g.width = width;
    g.height = height;
    // Launch may resize from a default wide canvas to a tall touchscreen.
    if (!g.time && g.level === 1) {
      const p = g.players[0], target = g.debris[0];
      p.a = Math.atan2(target.y - p.y, target.x - p.x);
    }
  }
  function debris(g, x, y, vx, vy, r, kind = 'rock') {
    const id = g.nextId++;
    const body = {id, x, y, vx, vy, r, kind, a: id * 1.85, spin: (id % 2 ? -12 : 15) / r, safe: 0};
    g.debris.push(body);
    return body;
  }
  function trainingWave(g) {
    const {width, height} = g;
    // A first tap always finds a target, even on a tall phone.
    const p = g.players[0], distance = Math.min(height * .32, width * .42);
    debris(g, p.x + Math.cos(p.a) * distance, p.y + Math.sin(p.a) * distance, 31, 16, 42);
    debris(g, width * .15, height * .16, 23, 30, 34);
    debris(g, width * .88, height * .37, -33, -16, 29);
    debris(g, width * .37, height * .84, 29, -21, 36);
    debris(g, width * .84, height * .87, -18, -34, 32, 'junk');
  }
  // Choose spread-out starting positions without rerolling indefinitely on
  // narrow screens. Include the opposite side of the playfield in the check.
  function freeSpot(g, i) {
    const obstacles = [g.station, ...g.players, ...g.astronauts, ...g.pickups, ...g.debris];
    let best = -Infinity, spot;
    for (let n = 0; n < 72; n++) {
      const index = g.level * 127 + i * 71 + n;
      const x = (.07 + .86 * (index * .754877666 % 1)) * g.width;
      const y = (.07 + .86 * (index * .569840291 % 1)) * g.height;
      let gap = Infinity;
      for (const b of obstacles) {
        const d = Math.hypot(offset(x - b.x, g.width), offset(y - b.y, g.height));
        gap = Math.min(gap, d - b.r - (g.players.includes(b) ? 60 : 0));
      }
      if (gap > best) {
        best = gap;
        spot = {x, y};
      }
    }
    return spot;
  }
  function wave(g) {
    const count = Math.min(13, 4 + g.level);
    const speed = Math.min(96, 36 + 4 * (g.level - 1));
    for (let i = 0; i < count; i++) {
      const {x, y} = freeSpot(g, i);
      const a = g.level * 1.36 + i * 2.4;
      const comet = i === 0 && g.level % 5 === 0;
      const kind = comet ? 'comet' : i % 4 === 1 ? 'junk' : 'rock';
      const r = comet ? 72 : 28 + (i * 11 + g.level) % 15;
      const body = debris(g, x, y, speed * Math.cos(a), speed * Math.sin(a), r, kind);
      if (comet) {
        body.hp = body.maxHp = Math.min(16, 6 + 2 * (g.level / 5));
        body.flash = 0;
      }
    }
  }
  function startLevel(g, count) {
    const {width, height, players} = g;
    g.status = 'playing';
    g.grace = g.slow = 0;
    g.policePlayer = -1;
    g.pulses = [];
    g.debris = [];
    g.astronauts = [
      {x: width * .33, y: height * .34, vx: -7, vy: 12, r: 20, a: -.22},
      {x: width * .74, y: height * .68, vx: 10, vy: -9, r: 20, a: .31},
    ];
    const kinds = ['shield', 'siren', 'fire', 'police'];
    g.pickups = [[.29,.65], [.69,.43], [.54,.76], [.36,.13]].map(([x,y], i) => ({
      x: width * x, y: height * y, r: 17, kind: kinds[(g.level - 1 + i) % kinds.length],
    }));
    g.players = Array.from({length: count}, (_, i) => ({
      x: width / 2 + (count === 2 ? (i ? -42 : 42) : 0), y: height * .53,
      vx: 0, vy: 0, r: 17, a: i ? -2.2 : -1.27,
      thrust: false, cooldown: 0, invincible: 2, repair: 0, carrying: players[i]?.carrying || 0,
      shield: 0, fire: 0, needsLaunch: false, drone: {x: 0, y: 0, a: 0, cooldown: 0},
    }));
    if (g.level === 1) trainingWave(g);
    else wave(g);
    return g;
  }
  function create(width, height, playerCount = 1, emit = () => {}) {
    return startLevel({
      width, height, emit, time: 0, level: 1, lives: 3, score: 0, rescued: 0, docked: 0,
      players: [], nextId: 1, station: {x: width * .15, y: height * .51, r: 48},
    }, playerCount === 2 ? 2 : 1);
  }
  function nextLevel(g) {
    if (g.status !== 'clear') return g;
    g.level++;
    return startLevel(g, g.players.length);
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
  function assist(g, p, i, dt) {
    const drone = p.drone, orbit = g.time * 2.6 + i * Math.PI;
    drone.x = wrap(p.x + 42 * Math.cos(orbit), g.width);
    drone.y = wrap(p.y + 42 * Math.sin(orbit), g.height);
    drone.cooldown = decay(drone.cooldown, dt);
    if (!g.debris.length) return;
    let nearest = Infinity;
    for (const body of g.debris) {
      const dx = offset(body.x - drone.x, g.width), dy = offset(body.y - drone.y, g.height);
      const distance = Math.hypot(dx, dy) - body.r;
      if (distance >= nearest) continue;
      nearest = distance;
      const lead = Math.max(0, distance) / 540 * (g.slow ? .35 : 1);
      drone.a = Math.atan2(dy + body.vy * lead, dx + body.vx * lead);
    }
    if (drone.cooldown) return;
    g.pulses.push({
      x: drone.x, y: drone.y, vx: 540 * Math.cos(drone.a), vy: 540 * Math.sin(drone.a),
      r: 5, player: i, life: 1.4, drone: true,
    });
    drone.cooldown = .72;
    points(g, 'pulse', drone, 0, i);
  }
  function powerUp(g, p, i, kind) {
    points(g, kind, p, 0, i);
    if (kind === 'shield') p.shield = 10;
    if (kind === 'fire') p.fire = 12;
    if (kind === 'police') {
      g.slow = 8;
      g.policePlayer = i;
    }
    if (kind === 'siren') {
      const wave = {x: p.x, y: p.y, r: 210};
      for (let n = g.debris.length - 1; n >= 0; n--) {
        const body = g.debris[n];
        if (!touches(g, wave, body)) continue;
        if (body.kind === 'comet') {
          split(g, n, {vx: body.vx, vy: body.vy, player: i}, 3);
        } else {
          g.debris.splice(n, 1);
          points(g, 'pop', body, body.r <= 24 ? 100 : 250, i);
        }
      }
    }
  }
  function pilot(g, p, i, input, dt) {
    p.invincible = decay(p.invincible, dt);
    p.cooldown = decay(p.cooldown, dt);
    p.shield = decay(p.shield, dt);
    p.fire = decay(p.fire, dt);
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
    for (let n = g.pickups.length - 1; n >= 0; n--) {
      if (touches(g, p, g.pickups[n], 4)) powerUp(g, p, i, g.pickups.splice(n, 1)[0].kind);
    }
    if (p.fire) assist(g, p, i, dt);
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
  function split(g, index, pulse, damage = 1) {
    const body = g.debris[index], comet = body.kind === 'comet';
    if (comet) {
      body.flash = .12;
      body.hp -= damage;
      if (body.hp > 0) return points(g, 'cometHit', body, 25, pulse.player);
    }
    g.debris.splice(index, 1);
    if (body.r <= 24) return points(g, 'pop', body, 100, pulse.player);
    points(g, comet ? 'cometClear' : 'split', body, comet ? 1000 : 50, pulse.player);
    const a = Math.atan2(pulse.vy, pulse.vx);
    const r = comet ? 35 : Math.round(body.r * .56);
    for (const sign of [-1, 1]) {
      const x = -sign * Math.sin(a), y = sign * Math.cos(a);
      const child = debris(g, wrap(body.x + r * x, g.width), wrap(body.y + r * y, g.height),
        body.vx * .65 + x * 58, body.vy * .65 + y * 58, r, comet ? 'rock' : body.kind);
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
    g.slow = decay(g.slow, dt);
    if (!g.slow) g.policePlayer = -1;
    const spaceDt = g.slow ? dt * .35 : dt;
    for (const body of g.debris) {
      if (body.kind === 'comet') {
        body.flash = decay(body.flash, dt);
        const turn = Math.sin(body.a * 6) * .48 * spaceDt;
        const vx = body.vx;
        body.vx = vx * Math.cos(turn) - body.vy * Math.sin(turn);
        body.vy = vx * Math.sin(turn) + body.vy * Math.cos(turn);
      }
      move(g, body, spaceDt);
      body.a += body.spin * spaceDt;
      body.safe = decay(body.safe, dt);
    }
    for (const astronaut of g.astronauts) move(g, astronaut, spaceDt);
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
      if (!p.invincible && !p.shield && g.debris.some(body => !body.safe && touches(g, p, body, -4))) {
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
  globalThis.SpaceRescue = {create, step, resize, nextLevel};
})();
