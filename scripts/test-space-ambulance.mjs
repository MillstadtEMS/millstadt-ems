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

const {nextLevel} = globalThis.SpaceRescue;
function collect(g, kind, pilot = 0) {
  const p = g.players[pilot];
  const item = g.pickups.find(o => o.kind === kind);
  assert.ok(item, 'Expected a ' + kind + ' pickup');
  place(item, p.x, p.y);
  step(g);
  assert.ok(!g.pickups.includes(item));
}

test('a new level requires clear status and preserves passengers, lives and team score', () => {
  const g = create(1000, 630, 2);
  nextLevel(g);
  assert.equal(g.level, 1);
  g.debris = [];
  place(g.astronauts[0], g.players[1].x, g.players[1].y);
  step(g, [], 16);
  assert.equal(g.status, 'clear');
  assert.equal(g.rescued, 1);
  g.lives++; // Stand-in for a correct safety answer in the UI.
  assert.equal(nextLevel(g), g);
  assert.equal(g.level, 2);
  assert.equal(g.players.length, 2);
  assert.equal(g.score, 250);
  assert.equal(g.lives, 4);
  assert.equal(g.rescued, 1);
  assert.equal(g.players[1].carrying, 1);
  assert.equal(g.status, 'playing');
  assert.equal(g.grace, 0);
  place(g.players[1], g.station.x, g.station.y);
  step(g);
  assert.equal(g.docked, 1);
  assert.equal(g.score, 750);
  g.status = 'over';
  nextLevel(g);
  assert.equal(g.level, 2);
});
test('debris speed and density ramp up with caps, exactly one comet every fifth wave', () => {
  for (const [width, height] of screens) {
    const g = create(width, height, 2);
    for (let level = 2; level <= 50; level++) {
      g.status = 'clear';
      nextLevel(g);
      assert.equal(g.level, level);
      assert.equal(g.debris.length, Math.min(4 + level, 13));
      const comets = g.debris.filter(b => b.kind === 'comet');
      assert.equal(comets.length, +(level % 5 === 0));
      if (comets.length) {
        assert.equal(comets[0].hp, Math.min(16, 6 + level / 5 * 2));
        assert.equal(comets[0].maxHp, comets[0].hp);
        assert.equal(comets[0].r, 72);
      }
      for (const b of g.debris) {
        assert.ok(Math.abs(Math.hypot(b.vx, b.vy) - Math.min(96, 36 + 4 * (level - 1))) < .001);
        for (const p of g.players) assert.ok(Math.hypot(b.x - p.x, b.y - p.y) > b.r + p.r + 20);
      }
      assert.equal(g.pickups.length, 4);
      assert.equal(g.astronauts.length, 2);
    }
  }
});
test('shield saves its pilot during collisions, then expires', () => {
  const g = create(1000, 630, 2);
  const [a, b] = g.players;
  g.debris.length = 1;
  place(g.debris[0], a.x, a.y);
  a.invincible = 0;
  collect(g, 'shield');
  assert.equal(b.shield, 0);
  step(g, [], 9.8);
  assert.ok(a.shield > 0);
  assert.equal(g.lives, 3);
  step(g, [], .3);
  assert.equal(a.shield, 0);
  assert.ok(a.repair);
  assert.equal(g.lives, 2);
});
test('siren clears nearby large and small debris across a seam but leaves distant pieces and astronauts', () => {
  const g = create(1000, 630);
  place(g.players[0], 20, 200);
  g.debris.length = 3;
  place(g.debris[0], 120, 200);
  g.debris[1].r = 19;
  place(g.debris[1], 910, 200);
  const distant = g.debris[2];
  place(distant, 420, 200);
  place(g.astronauts[0], 110, 200);
  collect(g, 'siren');
  assert.deepEqual(g.debris, [distant]);
  assert.equal(g.astronauts.length, 2);
  assert.equal(g.score, 350);
});
test('fire drone tracks the owner and aims across the wrap without pilot input', () => {
  const g = create(1000, 630, 2);
  const p = g.players[1];
  place(p, 30, 200);
  g.debris.length = 1;
  g.debris[0].r = 19;
  place(g.debris[0], 800, 200);
  collect(g, 'fire', 1);
  assert.equal(g.players[0].fire, 0);
  assert.ok(p.fire > 11);
  assert.ok(g.pulses[0].drone);
  assert.equal(g.pulses[0].player, 1);
  assert.ok(g.pulses[0].vx < 0);
  assert.ok(p.drone.x > 950);
  step(g, [], .5);
  assert.equal(g.score, 100);
  assert.equal(g.debris.length, 0);
  step(g, [], 12);
  assert.equal(p.fire, 0);
});
test('police slow affects space drift but never reduces thrust or turning', () => {
  const g = create(1000, 630, 2), reference = create(1000, 630, 2);
  collect(g, 'police', 1);
  step(reference);
  assert.equal(g.policePlayer, 1);
  assert.ok(g.slow > 7.9);
  const x = g.debris[0].x, referenceX = reference.debris[0].x;
  const inputs = [{thrust: true, turn: -1}, {thrust: true, turn: 1}];
  step(g, inputs, .4);
  step(reference, inputs, .4);
  assert.ok(Math.abs((g.debris[0].x - x) / (reference.debris[0].x - referenceX) - .35) < .001);
  assert.deepEqual(g.players, reference.players);
  step(g, [], 8);
  assert.equal(g.slow, 0);
  assert.equal(g.policePlayer, -1);
});
test('a siren weakens but cannot skip a fresh comet, pulses break it into ordinary rocks', () => {
  const events = [];
  const g = create(1000, 630, 1, type => events.push(type));
  while (g.level < 5) {
    g.status = 'clear';
    nextLevel(g);
  }
  const p = g.players[0];
  p.a = 0;
  g.debris = g.debris.filter(b => b.kind === 'comet');
  const comet = g.debris[0];
  place(comet, p.x + 170, p.y);
  collect(g, 'siren');
  assert.equal(comet.hp, 5);
  assert.ok(comet.flash > 0);
  step(g, [fire], .89);
  assert.equal(g.debris.length, 2);
  assert.ok(g.debris.every(b => b.kind === 'rock' && b.r === 35));
  assert.equal(events.filter(type => type === 'cometHit').length, 5);
  assert.equal(events.filter(type => type === 'cometClear').length, 1);
  assert.equal(g.score, 1125);
  assert.equal(g.status, 'playing');
});
