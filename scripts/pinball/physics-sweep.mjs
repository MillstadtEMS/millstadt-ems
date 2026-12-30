// node physics-sweep.mjs [trials per machine] [first index] [stride]
// 25,000 trials/table cover 100,000 launches. No ball repositioning, no
// forcing target events. All hits result from normal input to the simulation.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Machine } from '../../public/games/first-responder-pinball/physics.js';
import { missions, shot } from '../../public/games/first-responder-pinball/rules.js';
import { performance } from 'node:perf_hooks';
const sha256 = createHash('sha256').update(readFileSync(new URL('../../public/games/first-responder-pinball/physics.js',import.meta.url))).digest('hex');
const count = Number(process.argv[2] || 25000);
const start = Number(process.argv[3] || 0), stride = Number(process.argv[4] || 1);
const fails = [];
function fail(test, trial, m, b) {
  if (fails.length < 15 || test === "jammed") fails.push({ test, trial, i: m.table, t: m.elapsed, slope: m.slope, v: b?.v,
    x: b?.x, y: b?.y, vx: b?.vx, vy: b?.vy, shooter: b?.shooter, s: b?.s });
}
const now = performance.now(), reports = [];
for (let i = 0; i < 4; i++) {
  const r = { table: i, trials: 0, launches: 0, exited: 0, drains: 0, stillPlaying45s: 0, jammed: 0,
    bounds: 0, crossed: 0, firstPass: 0, assisted: 0, maxSearches: 0, maxWallDepth: 0,
    seconds: 0, events: {}, shot: {}, multi: 0, multiSize: {}, routes: {}, ms: 0, quick: 0, misses: 0 };
  const began = performance.now();
  for (let trial = start; trial < count; trial += stride) {
    r.trials++;
    const fraction = (trial * .6180339887498949) % 1;
    let entered = false, jammed = false, searched = 0, auto = false;
    // Each tracker listens for its full ordered route within ONE physical
    // launch. Only ordinary, non-secret, single-ball runs at 6.5° qualify.
    const trackers = trial % 5 < 2 && trial % 9 !== 1 && trial % 53 !== 22
      ? missions[i].filter(c => !r.routes[c.id]).map(c => ({ deck: [c], cursor: 0, stats: {}, cleared: [], services: 0 }))
      : [];
    const m = new Machine(i, (type, e) => {
      r.events[type] = (r.events[type] || 0) + 1;
      for (let k = trackers.length - 1; k >= 0; k--) {
        if (shot(trackers[k], type) === 'clear') {
          r.routes[trackers[k].deck[0].id] = trial;
          trackers.splice(k, 1);
        }
      }
      const key = type + (e.secret ? 'Hidden' : e.index);
      r.shot[key] = (r.shot[key] || 0) + 1;
      if (type === 'launch') r.launches++;
      if (type === 'search') searched++;
      if (type === 'drain') r.drains++;
    });
    m.slope = trial % 5 < 2 ? 6.5 : trial % 5 === 2 ? 4 : trial % 5 === 3 ? 10 : 4 + (trial % 103) * (6 / 102);
    m.secret = trial % 9 === 1;
    const b = m.serve();
    m.launch(fraction);
    const multi = trial % 53 === 22;
    const input = { left: false, right: false };
    let left = 0, right = 0;
    const threshold = 736 + trial % 53;
    const motion = new Map();
    for (let frame = 0; frame < 45 * 60 && m.active; frame++) {
      if (trial % 4 !== 0 && entered) {
        for (const ball of m.balls) {
          if (ball.vy > 0 && ball.y >= threshold && ball.y <= 823 && ball.x > 111 && ball.x < 389) {
            if (ball.x < 250 && left <= -5) left = 6 + trial % 8;
            if (ball.x >= 250 && right <= -5) right = 6 + trial % 8;
          }
        }
        input.left = left-- > 0;
        input.right = right-- > 0;
      }
      if (trial % 17 === 1 && frame % 61 === 0) m.nudge(Math.sign(250 - b.x), -.4);
      m.step(1 / 60, input);
      if (!entered && !b.shooter) {
        entered = true; r.exited++;
        if (multi) {
          const size = [3,5,6][trial % 3];
          m.multi(size); r.multiSize[size] = (r.multiSize[size] || 0) + 1;
          r.multi++; auto = true;
        }
      }
      if (b.ready) { r.misses++; fail('rollback', trial, m, b); break; }
      if (frame % 20 === 0) {
        for (const ball of m.balls) {
          const prev = motion.get(ball) || {x: 0, y: 0, ticks: 0};
          const ticks = Math.hypot(ball.x - prev.x, ball.y - prev.y) < 8 ? prev.ticks + 1 : 0;
          motion.set(ball, {x: ball.x, y: ball.y, ticks});
          if (ticks > 13) { jammed = true; fail('jammed', trial, m, ball); break; }
        }
        if (jammed) break;
      }
      for (const ball of m.balls) {
        if (!(ball.x >= 28 && ball.x <= 512 && ball.y >= 135 && ball.y <= 972 && Number.isFinite(ball.vx + ball.vy))) {
          r.bounds++; fail('bounds', trial, m, ball);
        }
        if (!ball.shooter && ball.y > 310 && ball.x >= 482) { r.crossed++; fail('gate', trial, m, ball); }
        if (!ball.ramp && frame % 4 === 0) {
          for (const w of m.grid[(ball.y >> 6) * 10 + (ball.x >> 6)]) {
            if (w.kind === 'gate' && ball.shooter) continue;
            const dx = ball.x - w.x, dy = ball.y - w.y;
            const t = Math.max(0, Math.min(1, (dx * w.dx + dy * w.dy) * w.inv));
            const dep = w.r + ball.r - Math.hypot(dx - t * w.dx, dy - t * w.dy);
            r.maxWallDepth = Math.max(r.maxWallDepth, Math.round(dep * 100) / 100);
            if (dep > ball.r / 2) { r.crossed++; fail('deep', trial, m, ball); }
          }
        }
      }
    }
    if (jammed) r.jammed++;
    if (m.active && m.elapsed >= 44.9) r.stillPlaying45s++;
    if (m.elapsed < 3) r.quick++;
    if (entered && !auto && !searched && !jammed && !m.active) r.firstPass++;
    if (searched) r.assisted++;
    r.maxSearches = Math.max(r.maxSearches, searched);
    r.seconds += m.elapsed;
  }
  r.ms = performance.now() - began;
  reports.push(r);
}
console.log(JSON.stringify({sha256, start, stride, count, reports, fails, ms: performance.now() - now}, null, 2));
