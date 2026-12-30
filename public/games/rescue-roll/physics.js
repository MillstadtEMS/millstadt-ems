// Metres, seconds. Beyond the lip, y is distance up the inclined target
// deck and h is height normal to it. Both peers simulate the same throw.
export const R = .045, TOP = 1.18, WALL = .078, RAIL = .5, dt = 1 / 360;
const rim = .011, slope = .55, ramp = .53, gravity = 9.81;
export const targets = [
  { x: -.337, y: .995, r: .115, score: 100 },
  { x:  .337, y: .995, r: .115, score: 100 },
  { x: 0, y: .990, r: .115, score: 50 },
  { x: 0, y: .745, r: .115, score: 40 },
  { x: 0, y: .500, r: .115, score: 30 },
  { x: 0, y: .620, r: .448, score: 20, cut: .813 },
];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function validThrow(t) {
  return t && Number.isInteger(t.aim) && Math.abs(t.aim) <= 1000 &&
    Number.isInteger(t.power) && t.power >= 0 && t.power <= 1000 &&
    Number.isInteger(t.skin) && t.skin >= 0 && t.skin <= 2;
}
export function throwBall(shot) {
  if (!validThrow(shot)) throw Error('Invalid throw');
  const frames = [], hits = [];
  const speed = 1.84 + 6.56 * shot.power / 1000;
  const k = .235 * shot.aim / 1000;
  const travel = 1.96;
  let x = 0, vx = speed * k, spin = 0, time = 0;
  let v = speed, y = 0, h = 0, w = 0;
  function hit(kind, intensity) {
    if (intensity > .23 && (!hits.length || time - hits.at(-1).time > .045))
      hits.push({ time, kind, intensity });
  }
  function sides() {
    if (Math.abs(x) <= RAIL - R) return;
    x = Math.sign(x) * (RAIL - R);
    hit('bank', Math.abs(vx));
    vx *= -.74;
  }
  function record(lane) {
    frames.push({ x, y, h, spin, lane });
    time += dt;
  }
  // Constant rolling resistance on maple, curved kicker at the end.
  const resistance = .42;
  while (y < travel) {
    record(true);
    const step = Math.min(v * dt, travel - y);
    spin += step / R;
    y += step;
    x += vx * dt;
    v -= resistance * dt;
    sides();
  }
  hit('lip', .55);
  const gap = .18, height = .12 + R;
  y = height * Math.sin(slope) - gap * Math.cos(slope);
  h = height * Math.cos(slope) + gap * Math.sin(slope);
  w = v * Math.sin(ramp - slope);
  v *= Math.cos(ramp - slope);
  let score = 0, pocket = null;
  const gy = gravity * Math.sin(slope), gh = gravity * Math.cos(slope);
  for (let tick = 0; tick < 900; tick++) {
    record(false);
    v -= gy * dt;
    w -= gh * dt;
    x += vx * dt;
    y += v * dt;
    h += w * dt;
    spin += v * dt / R;
    sides();
    if (y > TOP - R) {
      y = TOP - R;
      hit('wall', v);
      v *= -.36;
      vx *= .8;
    }
    // Once the underside clears the inner lip and drops into a cup,
    // its flexible liner takes the horizontal speed out of the ball.
    if (w < 0 && h < WALL + .043) {
      const cup = targets.find(t => !t.cut && Math.hypot(x - t.x, y - t.y) <= t.r - R - rim);
      if (cup) {
        pocket = cup;
        score = cup.score;
        hit('deck', -w);
        break;
      }
    }
    // Closest point on each raised wall, including the two open ends
    // of the U. Resolve the normal impulse, preserving tangential motion.
    for (const t of targets) {
      if (h > WALL + R + rim) break;
      const dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy) || 1e-8;
      let px = dx * t.r / d, py = dy * t.r / d;
      if (t.cut && t.y + py > t.cut) {
        py = t.cut - t.y;
        px = Math.sign(dx || 1) * Math.sqrt(t.r ** 2 - py ** 2);
      }
      let nx = dx - px, ny = dy - py, nh = Math.max(h - WALL, 0);
      const distance = Math.hypot(nx, ny, nh);
      if (distance >= R + rim || distance < 1e-8) continue;
      nx /= distance; ny /= distance; nh /= distance;
      const penetration = R + rim - distance;
      x += nx * penetration; y += ny * penetration; h += nh * penetration;
      const approach = vx * nx + v * ny + w * nh;
      if (approach >= 0) continue;
      hit('rim', -approach);
      const impulse = 1.4 * approach;
      vx = vx * .80 - impulse * nx;
      v = v * .80 - impulse * ny;
      w = Math.min(1.05, w * .85 - impulse * nh);
    }
    if (h <= R) {
      hit('deck', -w);
      const inside = targets.find(t => Math.hypot(x - t.x, y - t.y) < t.r - rim && (!t.cut || y < .349));
      if (inside || y <= .099) {
        pocket = inside;
        score = inside?.score ?? (y > -.07 ? 10 : 0);
        break;
      }
      h = R; w = Math.abs(w) * .24;
      v *= .95; vx *= .94;
    }
    if (y < -.09 && v < 0) break;
  }
  // The ball falls below the pocket bezel. A ball coming back over
  // the bottom edge or stuck on a divider is a zero.
  const drain = time;
  for (let i = 0; i < 72; i++) {
    record(false);
    if (pocket && !pocket.cut) {
      x += (pocket.x - x) * .025;
      y += (pocket.y - y) * .025;
    }
    h -= (i + 1) * dt * dt * gravity;
    spin += .018;
  }
  return { frames, hits, score, drain, time, pocket, shot };
}
