// Run with node --test scripts/test-space-ambulance.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import '../public/games/space-ambulance/simulation.js';

const {create, step, resize} = globalThis.SpaceRescue;
const fire = {pulse: true};
function place(body, x, y) {
  Object.assign(body, {x, y, vx: 0, vy: 0});
}
const screens = [[1000, 630], [550, 1100], [1250, 500]];
for (const [w, h] of screens) {
  for (const count of [1, 2]) {
    test(`${w} × ${h} / ${count} pilot(s) can split a rock on the first tap`, () => {
      const game = create(w, h, count);
      assert.equal(game.players.length, count);
      assert.equal(game.level, 1);
      assert.equal(game.lives, 3);
      const size = game.debris.length;
      step(game, [fire]);
      step(game, [], .55);
      assert.equal(game.score, 50);
      assert.equal(game.pulses.length, 0);
      assert.equal(game.debris.length, size + 1);
      assert.equal(game.debris.filter(b => b.r <= 24).length, 2);
      assert.equal(new Set(game.debris.map(b => b.id)).size, game.debris.length);
    });
  }
}
test('two pilots turn, thrust, drift and pulse independently, then resize and wrap', () => {
  const g = create(1000, 630, 2);
  const [a, b] = g.players;
  const heading = a.a;
  step(g, [{turn: -1, thrust: true}, fire], .12);
  assert.ok(a.a < heading);
  assert.equal(g.pulses.length, 1);
  assert.equal(g.pulses[0].player, 1);
  assert.equal(b.vx, 0);
  const y = a.y;
  step(g, [], .1);
  assert.ok(a.y < y && !a.thrust);
  Object.assign(b, {x: 990, y: 2, vx: 210, vy: -100});
  step(g, [], .1);
  assert.ok(b.x < 20 && b.y > 610);
  const oldX = a.x, oldY = a.y;
  resize(g, 500, 1260);
  assert.equal(a.x, oldX / 2);
  assert.equal(a.y, oldY * 2);
  assert.equal(g.station.x, 75);
  assert.equal(g.height, 1260);
  assert.equal(g.width, 500);
});
test('pulses pass through a bubble across the seam and split junk beyond it', () => {
  const g = create(1000, 630);
  const p = g.players[0];
  place(p, 947, 300);
  p.a = 0;
  g.debris = g.debris.filter(b => b.kind === 'junk');
  place(g.debris[0], 126, 300);
  place(g.astronauts[0], 33, 300);
  step(g, [fire]);
  step(g, [], .35);
  assert.equal(g.astronauts.length, 2);
  assert.equal(g.rescued, 0);
  assert.equal(g.debris.length, 2);
  assert.ok(g.debris.every(b => b.kind === 'junk' && b.r < 32));
});
test('co-op pickup is counted once, docking always goes to the carrier', () => {
  const events = [];
  const g = create(1000, 630, 2, (...event) => events.push(event));
  const [a, b] = g.players;
  place(a, 6, 600);
  place(b, 7, 600);
  place(g.astronauts[0], 990, 600);
  step(g);
  assert.equal(g.rescued, 1);
  assert.equal(g.score, 250);
  assert.equal(a.carrying, 1);
  assert.equal(b.carrying, 0);
  place(b, g.station.x, g.station.y);
  step(g);
  assert.equal(g.docked, 0);
  place(a, g.station.x, g.station.y);
  step(g);
  assert.equal(g.docked, 1);
  assert.equal(a.carrying, 0);
  assert.equal(g.score, 750);
  assert.deepEqual(events.map(([type, , , points, index]) => [type, points, index]),
    [['rescue', 250, 0], ['dock', 500, 0]]);
});
test('repairs return to station, preserve passengers and never grant a free docking bonus', () => {
  const g = create(1000, 630);
  const p = g.players[0];
  place(g.astronauts[0], p.x, p.y);
  for (const body of g.debris) place(body, p.x, p.y);
  step(g, [], 2.25);
  assert.equal(g.lives, 2);
  assert.equal(p.x, g.station.x);
  assert.ok(p.repair > 0);
  assert.equal(p.carrying, 1);
  step(g, [fire], .3);
  assert.equal(g.pulses.length, 0);
  step(g, [], .75);
  assert.equal(p.repair, 0);
  assert.ok(p.invincible > 0);
  assert.equal(g.docked, 0);
  place(p, g.station.x + 120, g.station.y);
  step(g);
  place(p, g.station.x, g.station.y);
  step(g);
  assert.equal(g.docked, 1);
  g.lives = 1;
  place(p, g.debris[0].x, g.debris[0].y);
  step(g, [], 3);
  assert.equal(g.status, 'over');
  assert.equal(g.lives, 0);
  const end = g.time;
  step(g, [fire], 3);
  assert.equal(g.time, end);
});
test('final fragment starts a rescue window, dock to finish early or let it expire', () => {
  for (const dock of [true, false]) {
    const g = create(1000, 630);
    const p = g.players[0];
    g.debris.length = 1;
    p.a = 0;
    place(g.debris[0], p.x + 80, p.y);
    g.debris[0].r = 18;
    step(g, [fire], .15);
    assert.equal(g.score, 100);
    assert.equal(g.debris.length, 0);
    assert.ok(g.grace > 14 && g.grace <= 15);
    assert.equal(g.status, 'playing');
    if (dock) {
      for (const astronaut of g.astronauts) place(astronaut, p.x, p.y);
      step(g);
      assert.equal(g.rescued, 2);
      assert.equal(g.status, 'playing');
      place(p, g.station.x, g.station.y);
      step(g);
      assert.equal(g.score, 1600);
      assert.equal(g.docked, 2);
    } else {
      step(g, [], 15.1);
      assert.equal(g.docked, 0);
      assert.equal(g.score, 100);
    }
    assert.equal(g.status, 'clear');
  }
});

// Pilot a complete round using only normal turn, thrust and pulse inputs.
test('unmodified solo and co-op waves can clear and dock every astronaut', () => {
  for (const [width, height] of screens) {
    for (const count of [1, 2]) {
      const g = create(width, height, count);
      for (let frame = 0; frame < 60 * 50 && g.status === 'playing'; frame++) {
        const controls = g.players.map(p => {
          const choices = g.debris.length ? g.debris : (p.carrying ? [g.station] : g.astronauts);
          let best = Infinity, angle = Infinity;
          for (const b of choices) {
            let dx = b.x - p.x, dy = b.y - p.y;
            dx -= Math.round(dx / width) * width;
            dy -= Math.round(dy / height) * height;
            const distance = Math.hypot(dx, dy);
            const lead = (distance - b.r) / 540;
            const aim = Math.atan2(dy + lead * (b.vy || 0), dx + lead * (b.vx || 0)) - p.a;
            const turn = Math.atan2(Math.sin(aim), Math.cos(aim));
            const cost = distance + Math.abs(turn) * 55;
            if (cost < best) {
              best = cost;
              angle = turn;
            }
          }
          return {
            turn: choices.length && Math.abs(angle) > .04 ? Math.sign(angle) : 0,
            pulse: g.debris.length > 0 && Math.abs(angle) < .21,
            thrust: !g.debris.length && Math.abs(angle) < .35 && Math.hypot(p.vx, p.vy) < 170,
          };
        });
        step(g, controls);
      }
      assert.equal(g.status, 'clear');
      assert.equal(g.docked, 2);
      assert.equal(g.score, 2750);
    }
  }
});
