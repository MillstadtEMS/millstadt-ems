// Isolated mechanical fixtures supplement the full field, input-only sweep.
// Run with "node --test physics-controls.mjs" on Node 24.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Machine } from '../../public/games/first-responder-pinball/physics.js';

function place(m, x, y, vx = 0, vy = 0) {
  const b = m.serve();
  m.launch();
  Object.assign(b, { x, y, vx, vy, shooter: false });
  return b;
}
function step(m, frames, input, rate = 120) {
  for (let k = 0; k < frames; k++) m.step(1 / rate, input);
}
for (let table = 0; table < 4; table++) {
  test('table ' + table + ' analog, charged and quick plunger clear the shooter at all test slopes', () => {
    for (const slope of [4, 6.5, 10]) {
      let lastSpeed = 0;
      for (const analog of [0, .15, .3, .55, .65, .9, 1]) {
        let impulse, launches = 0;
        const m = new Machine(table, (t, e) => {
          if (t === 'launch') { launches++; impulse = e.speed; }
        });
        m.slope = slope;
        const b = m.serve();
        m.serve();
        assert.equal(m.active, 1);
        if (analog) m.step(1/120, { pull: analog });
        else m.step(.001, { pull: true });
        assert.equal(m.power, analog);
        m.step(.001, {});
        assert.equal(m.ready, false);
        assert.ok(impulse > lastSpeed);
        lastSpeed = impulse;
        step(m, 150);
        assert.equal(launches, 1);
        assert.equal(b.shooter, false);
      }
      const m = new Machine(table);
      m.serve();
      step(m, 180, { pull: true });
      assert.equal(m.power, 1);
      m.step(1/240);
      assert.ok(!m.ready);
    }
  });
  test('table ' + table + ' equivalent frame rates give identical game state', () => {
    const runs = [30, 60, 120, 240].map(rate => {
      const m = new Machine(table);
      m.serve();
      step(m, rate * .5, { pull: true }, rate);
      step(m, rate, {}, rate);
      m.multi(6);
      step(m, 3 * rate, { left: true, right: true }, rate);
      step(m, 2 * rate, { left: true }, rate);
      return m.balls.map(b => [b.x, b.y, b.vx, b.vy, b.angle, b.z]);
    });
    for (const run of runs) assert.deepEqual(run, runs[0]);
  });
  test('table ' + table + ' multiball feeds each requested size, no duplicate auto launches', () => {
    for (const total of [3, 5, 6]) {
      let drained = 0;
      const m = new Machine(table, type => { if (type === 'drain') drained++; });
      m.serve(); m.launch(1);
      m.multi(total); m.multi(total);
      assert.equal(m.active, total);
      step(m, 1200);
      assert.equal(m.queued, 0);
      assert.equal(m.active + drained, total);
    }
  });
  test('table ' + table + ' staged ramp ascents, rollback and hidden access', () => {
    for (const [i, ramp] of new Machine(table).layout.ramps.entries()) {
      for (const [speed, secret] of [[300, true], [1600, true], [1600, false]]) {
        let completed = false;
        const m = new Machine(table, (type, e) => {
          if (type === 'ramp' && e.index === i) completed = true;
        });
        m.secret = secret;
        const lip = ramp.points[0];
        const b = place(m, lip.x + 5, lip.y + .05, 0, -speed);
        m.step(1 / 240);
        if (ramp.secret && !secret) {
          assert.equal(b.ramp, null);
          continue;
        }
        assert.ok(b.ramp);
        for (let j = 0; j < 900 && b.ramp; j++) m.step(1 / 240);
        assert.equal(b.ramp, null);
        assert.equal(completed, speed > 500);
        assert.equal(b.z, 0);
      }
    }
  });
}
for (const left of [true, false]) {
  test((left ? 'left' : 'right') + ' flipper holds, releases and transfers to the opposite bat', () => {
    const m = new Machine();
    const first = { left, right: !left }, other = { left: !left, right: left };
    m.step(.1, first);
    const b = place(m, left ? 145 : 355, 736, 0, 30);
    step(m, 360, first);
    assert.ok(Math.abs((left ? 130 : 370) - b.x) < 1);
    assert.ok(Math.abs(b.y - 769) < 1);
    step(m, 75, other);
    assert.ok(Math.abs((left ? 130 : 370) - b.x) > 26);
    step(m, 2, { left: true, right: true });
    let peak = 960;
    for (let k = 0; k < 598; k++) { m.step(1/120, other); peak = Math.min(peak,b.y); }
    assert.ok(peak > 695 && peak < 740);
    assert.ok(Math.abs((left ? 370 : 130) - b.x) < 1);
    assert.equal(b.searches, 0);
  });
}
test('equal masses exchange momentum and retain less than initial kinetic energy', () => {
  const m = new Machine();
  const a = place(m, 210, 590, 500), b = place(m, 233, 590, 0);
  m.step(1 / 240);
  assert.ok(b.vx > 450 && a.vx < 50);
  assert.ok(a.vx ** 2 + b.vx ** 2 < 500 ** 2);
  assert.ok(Math.abs(a.vx + b.vx - 500) < 1);
  assert.ok(b.x - a.x >= 22 - 1e-6);
});
test('nudge moves only free balls', () => {
  const m = new Machine();
  const free = place(m, 205, 600), captured = place(m, 380, 283), ready = m.serve();
  m.step(1 / 240);
  assert.ok(captured.hold);
  m.nudge(-1, -1);
  assert.ok(free.vx < -100 && free.vy < -100);
  assert.equal(captured.vx + captured.vy, 0);
  assert.equal(ready.vx + ready.vy, 0);
});
test('both bats reverse simultaneously over 12,000 rapid input changes', () => {
  const m = new Machine();
  for (let i = 0; i < 12000; i++) {
    const held = i % 2 === 0;
    m.step(1/120, { left: held, right: held });
    const [a,b] = m.flippers;
    assert.ok(Math.abs(a.x2 + b.x2 - 500) < .00001);
    assert.ok(Math.abs(a.y2 - b.y2) < .00001);
    assert.equal(a.held, held);
    assert.equal(b.held, held);
    assert.ok(m.lamps.length <= 2);
  }
  step(m, 32);
  assert.equal(m.lamps.length, 0);
});
test('an obstructed automatic feed returns to the plunger and relaunches by itself', () => {
  const m = new Machine(3);
  m.multi(3); m.step(1 / 240);
  const b = m.balls[0];
  assert.ok(b.auto && b.shooter);
  b.vy = 310;
  step(m, 3);
  assert.ok(b.retry > 0);
  assert.equal(m.ready, false);
  step(m, 170);
  assert.ok(!b.shooter);
  assert.equal(m.ready, false);
});
