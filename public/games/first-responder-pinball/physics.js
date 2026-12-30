// A 27 mm, 80 g steel marble, measured on the playfield (540 x 960).
// Physics uses seconds. Heights are in ball diameters above the wood.
const R = 11, MASS = .080, METRE = 2 * R / .027, G = 9.81 * METRE;
const TICK = 1 / 240, MAX = 2200, TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const speed = b => Math.sqrt(b.vx * b.vx + b.vy * b.vy);
const spring = (m, k, pull) => Math.sqrt(k / m) * pull;
const circles = (points, radius) => points.map(([x, y], index) =>
  ({ x, y, r: radius, baseX: x, angle: 0, omega: 0, down: false, flash: 0, index }));

// Catmull-Rom through hand-built wireform supports. Distance, slope and
// velocity (including a possible rollback) determine travel, never a timer.
function wire(coords, index, secret = false) {
  const points = [];
  let s = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    const a = coords[i - 1] || coords[i], b = coords[i];
    const c = coords[i + 1], d = coords[i + 2] || c;
    for (let j = i ? 1 : 0; j <= 10; j++) {
      const t = j / 10;
      const value = k => b[k] + t * .5 * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]
        + t * (3 * (b[k] - c[k]) + d[k] - a[k])));
      const x = value(0), y = value(1), last = points[points.length - 1];
      if (last) s += Math.hypot(x - last.x, y - last.y);
      points.push({ x, y, s });
    }
  }
  for (const p of points) p.z = Math.min(1, p.s / 125, (s - p.s) / 62);
  return { points, index, secret, length: s, flash: 0 };
}
const leftRun = [[65, 245], [70, 383], [77, 533], [79, 611]];
const rightRun = [[448, 307], [440, 430], [422, 544], [421, 611]];
const layouts = [
  {
    pops: [[137, 271], [243, 255], [193, 360]], lock: [379, 283],
    drops: [[82, 435], [100, 470], [118, 505]], spin: [[302, 425]],
    wires: [[[391, 492], [402, 405], [445, 253], [404, 184], [292, 167], [148, 172], ...leftRun]],
    guides: [[18, 352, 52, 408], [18, 525, 39, 546], [482, 398, 443, 467], [317, 293, 319, 357]],
  }, {
    pops: [[276, 275], [396, 300], [329, 378]], lock: [129, 253],
    drops: [[410, 441], [388, 472], [366, 503]], spin: [[182, 391]],
    wires: [[[120, 515], [107, 432], [53, 319], [70, 241], [142, 200], [227, 210], [325, 257], ...rightRun]],
    guides: [[18, 408, 62, 480], [191, 300, 210, 232], [482, 336, 435, 411], [482, 515, 453, 553]],
  }, {
    pops: [[119, 270], [219, 336], [319, 400]], lock: [393, 255],
    drops: [[272, 231], [312, 231], [352, 231]], spin: [[144, 461]],
    wires: [[[234, 500], [206, 420], [86, 359], [51, 296], [80, 209], [195, 174], [348, 189], ...rightRun]],
    guides: [[18, 401, 78, 481], [482, 430, 429, 489], [421, 338, 395, 383], [123, 382, 174, 416]],
  }, {
    pops: [[122, 328], [259, 244], [384, 326], [250, 420]], lock: [251, 331],
    drops: [[185, 508], [250, 508], [315, 508]], spin: [[111, 416], [391, 416]],
    wires: [
      [[82, 488], [89, 408], [183, 295], [185, 225], [120, 193], ...leftRun],
      [[418, 488], [411, 408], [317, 295], [313, 225], [377, 196], ...rightRun],
    ],
    guides: [[18, 343, 54, 409], [482, 343, 446, 409], [172, 237, 189, 269], [338, 237, 321, 269]],
  },
];
export function makeLayout(table = 0) {
  const plan = layouts[table], walls = [];
  function wall(x, y, x2, y2, r = 4, kind = 'rail', index = 0) {
    const dx = x2 - x, dy = y2 - y;
    walls.push({ x, y, x2, y2, dx, dy, inv: 1 / (dx * dx + dy * dy || 1), r, kind, index, flash: 0 });
  }
  function arch(x, from) {
    for (let i = 0; i < 16; i++) {
      const a = from + i * TAU / 64, b = a + TAU / 64;
      wall(x + 130 * Math.cos(a), 255 + 130 * Math.sin(a),
           x + 130 * Math.cos(b), 255 + 130 * Math.sin(b));
    }
  }
  arch(148, Math.PI);
  wall(148, 125, 392, 125);
  arch(392, Math.PI * 1.5);
  wall(522, 255, 522, 915);
  wall(482, 278, 482, 915);
  wall(18, 255, 18, 730);
  // A hinged exit vane prevents returns to the shooter lane.
  wall(482, 278, 522, 219, 3, 'gate');
  for (const side of [0, 1]) {
    const x = a => side ? 500 - a : a;
    wall(x(18), 730, x(18), 798);
    wall(x(18), 798, x(168), 965);
    wall(x(58), 613, x(58), 750, 4, 'guide');
    wall(x(58), 750, x(128), 785, 4, 'guide');
    wall(x(100), 610, x(173), 716, 6, 'sling', side);
    wall(x(100), 610, x(100), 672, 5, 'guide');
    wall(x(100), 672, x(173), 716, 5, 'guide');
    for (const [u, v] of [[58, 613], [100, 610], [173, 716]]) wall(x(u), v, x(u), v, 7, 'post');
  }
  for (const [x, y, x2, y2] of plan.guides) wall(x, y, x2, y2, 5, 'guide');
  const ramps = plan.wires.map((p, i) => wire(p, i));
  ramps.push(wire([[248, 570], [248, 486], [285, 346], [375, 287], ...rightRun], ramps.length, true));
  return { walls, bumpers: circles(plan.pops, 27), targets: circles(plan.drops, 13),
    locks: circles([plan.lock], 19), spinners: circles(plan.spin, 22), ramps };
}
function marble(x, y, ready = false) {
  return { x, y, vx: 0, vy: 0, z: 0, r: R, mass: MASS, ready, angle: 0, spin: 0,
    shooter: ready, auto: false, retry: 0, hold: 0, lockout: 0, ramp: null, offset: 0, coast: 0, s: 0, v: 0, segment: 0, lane: false,
    still: 0, searches: 0, lastX: x, lastY: y };
}
function paddle(index) {
  return { x: index ? 372 : 128, y: 793, x2: 0, y2: 0, r: 10, index, theta: .465, omega: 0,
    angle: 0, dx: 0, dy: 0, inv: .0001, kind: 'flipper', held: false, flash: 0 };
}
function updatePaddle(f, held) {
  if (f.held !== held) f.held = held;
  // Solenoid torque accelerates the bat to its stop. Lower return spring
  // torque allows a dead bounce, late catch or a compact tap pass.
  f.omega = clamp(f.omega + (held ? -557 : 300) * TICK, -16.2, 10.7);
  f.theta += f.omega * TICK;
  if (f.theta < -.432 || f.theta > .465) {
    f.theta = clamp(f.theta, -.432, .465);
    f.omega = 0;
  }
  f.angle = f.index ? Math.PI - f.theta : f.theta;
  f.dx = 100 * Math.cos(f.angle);
  f.dy = 100 * Math.sin(f.angle);
  f.x2 = f.x + f.dx;
  f.y2 = f.y + f.dy;
}
function limit(b) {
  if (b.vx * b.vx + b.vy * b.vy > MAX * MAX) {
    const k = MAX / speed(b);
    b.vx *= k;
    b.vy *= k;
  }
}
// Impulse on an equal-mass sphere pair, damped slightly by the rolling mat.
function collideBalls(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y, ds = dx * dx + dy * dy;
  if (ds >= 4 * R * R || a.ready || b.ready) return;
  if (a.ramp || b.ramp) {
    if (a.ramp && a.ramp === b.ramp && Math.abs(a.s - b.s) <= 2 * R &&
        (a.s - b.s) * (a.v - b.v) < 0) {
      const j = (a.v - b.v) * .945;
      a.v -= j;
      b.v += j;
    }
    return;
  }
  const d = Math.sqrt(ds), nx = d ? dx / d : 1, ny = d ? dy / d : 0;
  const ia = a.hold ? 0 : 1 / a.mass, ib = b.hold ? 0 : 1 / b.mass;
  if (!(ia + ib)) return;
  const depth = (2 * R - d) / (ia + ib);
  a.x += nx * depth * ia;
  a.y += ny * depth * ia;
  b.x -= nx * depth * ib;
  b.y -= ny * depth * ib;
  const relative = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (relative >= 0) return;
  const j = -1.91 * relative / (ia + ib);
  a.vx += nx * j * ia;
  a.vy += ny * j * ia;
  b.vx -= nx * j * ib;
  b.vy -= ny * j * ib;
  return -relative;
}
// Static broad phase. A marble advances at most 9.17 pixels/tick, less
// than its radius. Rotating tip and marble close by at most 16 pixels.
function broadPhase(walls) {
  const grid = Array.from({ length: 10 * 17 }, () => []);
  for (const w of walls) {
    const pad = w.r + R + 9;
    const x0 = Math.max(0, (Math.min(w.x, w.x2) - pad) >> 6);
    const x1 = (Math.max(w.x, w.x2) + pad) >> 6;
    const y0 = Math.max(0, (Math.min(w.y, w.y2) - pad) >> 6);
    const y1 = (Math.max(w.y, w.y2) + pad) >> 6;
    for (let i = y0; i <= y1; i++) for (let j = x0; j <= x1; j++) grid[10 * i + j].push(w);
  }
  return grid;
}

export class Machine {
  constructor(table = 0, onEvent = () => {}) {
    this.table = table;
    this.onEvent = onEvent;
    this.layout = makeLayout(table);
    this.grid = broadPhase(this.layout.walls);
    this.balls = [];
    this.flippers = [paddle(0), paddle(1)];
    this.flippers.forEach(f => updatePaddle(f, false));
    this.slope = 6.5;
    this.elapsed = this.accumulator = this.power = this.queued = this.feed = this.reset = 0;
    this.secret = this.pulling = false;
    this.lamps = [];
  }
  get ready() { return this.balls.some(b => b.ready); }
  get active() { return this.balls.length + this.queued; }
  get slope() { return this.incline; }
  set slope(value) {
    this.incline = clamp(Number(value) || 6.5, 4, 10);
    // Hollow-free rolling sphere, I = 2/5 m r².
    this.gravity = 5 / 7 * G * Math.sin(this.incline * Math.PI / 180);
  }
  emit(type, b, fixture, strength) {
    if (fixture && fixture.flash <= 0) this.lamps.push(fixture);
    if (fixture) fixture.flash = 1;
    this.onEvent(type, {
      ball: b, index: fixture?.index ?? 0, x: b?.x ?? fixture?.x, y: b?.y ?? fixture?.y,
      speed: strength ?? (b ? speed(b) : 0), power: this.power, secret: !!fixture?.secret,
    });
  }
  serve() {
    if (this.ready || this.active >= 6) return;
    const b = marble(502, 836, true);
    this.balls.push(b);
    this.pulling = false;
    this.power = 0;
    return b;
  }
  launch(power = .85) {
    const b = this.balls.find(b => b.ready);
    if (!b) return;
    this.power = clamp(Number(power) || 0, 0, 1);
    b.ready = false;
    // Preload gets a short tap through the one-way gate on every incline.
    // The calibrated spring adds energy as the player draws the handle.
    const preload = 269000 + 2 * this.gravity * 820;
    b.vy = -Math.sqrt(preload + spring(MASS, 56, this.power * 51) ** 2);
    b.y = 836 + this.power * 51;
    this.emit('launch', b);
    this.power = 0;
    this.pulling = false;
  }
  multi(total) {
    this.queued += Math.max(0, Math.min(6, total | 0) - this.active);
  }
  nudge(dx, dy) {
    const scale = 175 / Math.max(1, Math.hypot(dx, dy));
    if (!Number.isFinite(scale)) return;
    for (const b of this.balls) if (!b.shooter && !b.hold && !b.ramp) {
      b.vx += dx * scale;
      b.vy += dy * scale;
      limit(b);
    }
  }
  step(seconds, input = {}) {
    const pull = input.pull;
    if (pull && this.ready) {
      this.pulling = true;
      if (typeof pull === 'number') this.power = clamp(pull, 0, 1);
    } else if (!pull && this.pulling) this.launch(this.power);
    if (!Number.isFinite(seconds)) return;
    this.accumulator += clamp(seconds, 0, .1);
    while (this.accumulator + 1e-12 >= TICK) {
      this.accumulator -= TICK;
      this.tick(!!input.left, !!input.right, pull === true);
    }
  }
  tick(left, right, winding) {
    const L = this.layout, balls = this.balls;
    this.elapsed += TICK;
    for (let i = this.lamps.length - 1; i >= 0; i--) {
      const l = this.lamps[i];
      l.flash = Math.max(0, l.flash - TICK * 4.8);
      if (!l.flash) this.lamps.splice(i, 1);
    }
    for (const f of this.flippers) {
      const held = f.index ? right : left;
      if (held !== f.held) this.emit('flip', null, f, held ? 1000 : 400);
      updatePaddle(f, held);
    }
    for (const w of L.spinners) {
      w.angle = (w.angle + TICK * w.omega) % TAU;
      w.omega *= .991;
    }
    if (this.table === 2) {
      const offset = 26 * Math.sin(this.elapsed * 1.85);
      for (const d of L.targets) d.x = d.baseX + offset;
    }
    if (this.reset > 0 && (this.reset -= TICK) <= 0) {
      if (L.targets.some(t => balls.some(b => !b.ramp && (b.x - t.x) ** 2 + (b.y - t.y) ** 2 < 28 ** 2))) this.reset = .08;
      else for (const t of L.targets) t.down = false;
    }
    if (this.queued && (this.feed -= TICK) <= 0 && !balls.some(b => b.shooter)) {
      // The automatic coil feeds one fresh ball at a time through the same gate.
      const b = marble(502, 836);
      b.shooter = b.auto = true;
      b.vy = -Math.sqrt(2 * this.gravity * 820 + 770000 + this.queued * 178000);
      balls.push(b);
      this.queued--;
      this.feed = .49;
    }
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      if (b.ready) {
        if (winding) this.power = Math.min(1, this.power + TICK / 1.15);
        b.y = 836 + this.power * 51;
      } else if (b.retry > 0) {
        // Another ball can meet the automatic feed at the gate. Let the
        // returned ball settle against the coil, then strike it again.
        if ((b.retry -= TICK) <= 0) b.vy = -Math.sqrt(2 * this.gravity * 820 + 1210000);
      } else if (b.hold > 0) {
        if ((b.hold -= TICK) <= 0) {
          b.hold = 0;
          b.lockout = .65;
          b.vx = (250 - b.x) * 1.24 + (b.x < 250 ? 60 : -60);
          b.vy = 650;
          this.emit('kick', b, L.locks[0]);
        }
      } else if (b.ramp) this.rollWire(b);
      else {
        this.roll(b);
        if (b.y >= 960 + R) {
          balls.splice(i, 1);
          this.emit('drain', b);
        }
      }
    }
    for (let i = 1; i < balls.length; i++) for (let j = 0; j < i; j++) {
      const a = balls[i], b = balls[j], impulse = collideBalls(a, b);
      if (impulse > 105) this.emit('metal', a, null, impulse);
      if (impulse !== undefined) {
        if (!a.hold) this.rails(a);
        if (!b.hold) this.rails(b);
      }
    }
  }
  rollWire(b) {
    const ramp = b.ramp, points = ramp.points;
    let i = b.segment, a = points[i], c = points[i + 1];
    const slope = (this.gravity * (c.y - a.y) - 5 / 7 * G * (2 * R) * (c.z - a.z)) / (c.s - a.s);
    b.v = clamp((b.v + slope * TICK) * .99969, -MAX, MAX);
    // A marginal shot can almost balance on the crest. The same search
    // solenoid jars it in the direction it was already rolling.
    if (Math.abs(b.v) > 38) b.coast = 0;
    else if ((b.coast += TICK) > 1.15) {
      b.v += b.v > 0 ? 97 : -97;
      b.coast = 0;
      this.emit('search', b);
    }
    b.s += b.v * TICK;
    while (i < points.length - 2 && b.s > points[i + 1].s) i++;
    while (i > 0 && b.s < points[i].s) i--;
    b.segment = i;
    a = points[i]; c = points[i + 1];
    const t = clamp((b.s - a.s) / (c.s - a.s), 0, 1);
    // Let the flared mouth centre the marble over its first 64 px.
    b.x = a.x + t * (c.x - a.x) + b.offset * clamp(1 - b.s / 64, 0, 1);
    b.y = a.y + t * (c.y - a.y);
    b.z = a.z + t * (c.z - a.z);
    b.vx = b.v * (c.x - a.x) / (c.s - a.s);
    b.vy = b.v * (c.y - a.y) / (c.s - a.s);
    b.angle = (b.angle + b.v * TICK / R) % TAU;
    if (b.s >= 64) b.offset = 0;
    if (b.s <= 0 || b.s >= ramp.length) {
      b.ramp = null;
      b.z = 0;
      b.lockout = .15;
      if (b.s >= ramp.length) this.emit('ramp', b, ramp);
    }
  }
  roll(b) {
    const L = this.layout, oldY = b.y;
    b.vy += this.gravity * TICK;
    // Rolling and air losses, plus side spin left by rubber contact.
    b.vx *= .99962;
    b.vy *= .99962;
    b.spin *= .995;
    limit(b);
    b.x += b.vx * TICK;
    b.y += b.vy * TICK;
    b.angle = (b.angle + ((b.vx + b.vy * .45) / R + b.spin) * TICK) % TAU;
    if (b.shooter && (b.y < 204 || b.x < 466)) b.shooter = false;
    this.rails(b);
    if (b.shooter) {
      // A weak automatic feed can roll back to the physical plunger.
      if (b.y >= 836 && b.vy > 0) {
        b.y = 836; b.vy = b.vx = 0;
        if (b.auto) b.retry = .32;
        else b.ready = true;
      }
      return;
    }
    if (b.lockout > 0) b.lockout -= TICK;
    if (b.y < 606) {
      for (const p of L.bumpers) this.circle(b, p, true);
      for (const t of L.targets) if (!t.down) this.circle(b, t, false);
      for (const sp of L.spinners) {
        if ((b.y - sp.y) * (oldY - sp.y) < 0 && Math.abs(b.x - sp.x) <= sp.r && Math.abs(b.vy) > 50) {
          sp.omega = b.vy / sp.r;
          b.vy *= .94;
          this.emit('spinner', b, sp);
        }
      }
      if (b.lockout <= 0) {
        const cup = L.locks[0], x = cup.x - b.x, y = cup.y - b.y, d2 = x * x + y * y;
        if (d2 < 43 ** 2 && !this.balls.some(o => o.hold > 0)) {
          b.vx += x * 64 * TICK; b.vy += y * 64 * TICK;
          if (d2 < cup.r ** 2) {
            this.emit('lock', b, cup);
            b.hold = .72;
            b.vx = b.vy = 0;
            return;
          }
        }
        for (const ramp of L.ramps) {
          if (ramp.secret && !this.secret) continue;
          const lip = ramp.points[0];
          if (oldY < lip.y || b.y >= lip.y || Math.abs(lip.x - b.x) > 19 || -b.vy < Math.abs(b.vx) * .7) continue;
          const next = ramp.points[1];
          const along = ((next.x - lip.x) * b.vx + (next.y - lip.y) * b.vy) / next.s;
          if (along > 120) {
            b.ramp = ramp;
            b.offset = b.x - lip.x;
            b.coast = 0;
            b.s = 0; b.v = along; b.segment = 0;
            return;
          }
        }
      }
    }
    if (b.y > 676 && oldY <= 676 && (b.x < 100 || b.x > 400) && !b.lane) {
      b.lane = true;
      const outside = b.x < 58 || b.x > 442;
      this.onEvent(outside ? 'outlane' : 'inlane', { ball: b, x: b.x, y: b.y,
        speed: speed(b), index: b.x > 250 ? 1 : 0, power: 0 });
    } else if (b.y < 603) b.lane = false;
    this.search(b);
  }
  search(b) {
    // Cabinet shaker only after sustained immobility. Respect a player
    // deliberately cradling a ball with an energised flipper.
    if ((b.x - b.lastX) ** 2 + (b.y - b.lastY) ** 2 > 18 ** 2 ||
        (b.y > 710 && b.y < 810 && this.flippers[b.x < 250 ? 0 : 1].held)) {
      b.lastX = b.x; b.lastY = b.y; b.still = 0;
    } else if ((b.still += TICK) > 1.55) {
      b.still = 0;
      b.searches++;
      b.vx += (b.searches % 2 ? 1 : -1) * 265;
      b.vy -= 540;
      this.emit('search', b);
    }
  }
  rails(b) {
    const cell = this.grid[(b.y >> 6) * 10 + (b.x >> 6)];
    if (cell) for (const w of cell) if (!(b.shooter && w.kind === 'gate')) this.segment(b, w);
    if (b.y > 716 && b.y < 865) {
      this.segment(b, this.flippers[0]);
      this.segment(b, this.flippers[1]);
    }
  }
  segment(b, w) {
    const dx = b.x - w.x, dy = b.y - w.y;
    const t = clamp((dx * w.dx + dy * w.dy) * w.inv, 0, 1);
    const u = dx - t * w.dx, v = dy - t * w.dy;
    const ds = u * u + v * v, rr = R + w.r;
    if (ds >= rr * rr) return;
    const d = Math.sqrt(ds) || .00001, nx = u / d, ny = v / d;
    b.x += nx * (rr - d); b.y += ny * (rr - d);
    const bat = w.kind === 'flipper', metal = w.kind === 'rail' || w.kind === 'gate';
    const omega = bat ? (w.index ? -w.omega : w.omega) : 0;
    const rx = b.vx + omega * (b.y - w.y - R * ny);
    const ry = b.vy - omega * (b.x - w.x - R * nx);
    const impact = -(rx * nx + ry * ny);
    if (impact <= 0) return;
    const fire = w.kind === 'sling' && impact > 65 && w.flash < .65 && ny < 0;
    const elasticity = impact < 40 ? 0 : metal ? .68 : bat ? (w.held ? .35 : .58) : .76;
    const impulse = (1 + elasticity) * impact + (fire ? 555 : 0);
    const friction = metal ? .048 : .21;
    const slip = -ny * rx + nx * ry - R * b.spin;
    const drag = clamp(slip / 3.5, -friction * impulse, friction * impulse);
    b.vx += nx * impulse + ny * drag;
    b.vy += ny * impulse - nx * drag;
    b.spin += 2.5 * drag / R;
    limit(b);
    if (fire) this.emit('sling', b, w, impact);
    else if (impact > 105 && (w.flash < .84 || bat)) this.emit(metal ? 'metal' : 'rubber', b, w, impact);
  }
  circle(b, p, bumper) {
    const u = b.x - p.x, v = b.y - p.y, ds = u * u + v * v, rr = p.r + R;
    if (ds >= rr * rr) return;
    const d = Math.sqrt(ds) || .00001, nx = u / d, ny = v / d;
    b.x += nx * (rr - d); b.y += ny * (rr - d);
    const relativeX = b.vx - (!bumper && this.table === 2 ? 48.1 * Math.cos(this.elapsed * 1.85) : 0);
    const impact = -(relativeX * nx + b.vy * ny);
    if (impact < 0) return;
    const fire = bumper && p.flash < .67;
    const impulse = impact * (bumper ? 1.69 : 1.49) + (fire ? 610 : 0);
    b.vx += nx * impulse; b.vy += ny * impulse;
    limit(b);
    if (fire) this.emit('bumper', b, p, impact);
    if (!bumper) {
      p.down = true;
      this.emit('target', b, p, impact);
      if (this.layout.targets.every(t => t.down)) {
        this.reset = 1.25;
        this.emit('bank', b, p, impact);
      }
    }
  }
}
