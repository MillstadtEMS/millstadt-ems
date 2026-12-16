import assert from "node:assert/strict";
import { test } from "node:test";
import { parts, prices, profile, purchase, Run, type Cue } from "../lib/games/siren-run/run";

test("profile restores by route, dropping only invalid save fields", () => {
  assert.deepEqual(profile("{"), profile());
  assert.equal(profile('{"coins":45}').stars, 45);
  assert.equal(profile('{"coins":45,"stars":0}').stars, 0);
  assert.deepEqual(profile("null"), profile());
  const p = profile(
    JSON.stringify({
      route: 2,
      best: [222, 30, 150],
      stars: 90,
      levels: [1, 4, 3, 0],
      lights: false,
      muted: true,
    }),
  );
  assert.deepEqual(profile(JSON.stringify(p)), p);
  assert.equal(new Run(p, () => {}).previous, 150);
  assert.deepEqual(
    profile(
      JSON.stringify({
        stars: -9,
        route: 4,
        levels: [2, 99, -1, "1"],
        best: [7, 1.5, -3],
        muted: "yes",
        lights: 0,
      }),
    ),
    { ...profile(), levels: [2, 0, 0, 0], best: [7, 0, 0, 0] },
  );
});

test("garage debits each part once per level and cannot overspend or overlevel", () => {
  const p = profile();
  for (let i = 0; i < parts.length; i++) {
    for (const [level, price] of prices.entries()) {
      p.stars = price - 1;
      assert.equal(purchase(p, i), false);
      assert.equal(p.stars, price - 1);
      assert.equal(p.levels[i], level);
      p.stars++;
      assert.equal(purchase(p, i), true);
      assert.equal(p.stars, 0);
      assert.equal(p.levels[i], level + 1);
    }
    p.stars = 1_000;
    assert.equal(purchase(p, i), false);
    assert.equal(p.stars, 1_000);
  }
  assert.deepEqual(
    p.levels,
    parts.map(() => prices.length),
  );
});

test("idle and brake wait for the first throttle input", () => {
  const game = new Run(profile(), () => assert.fail("unexpected event"));
  for (let i = 0; i < 480; i++) game.tick(0, i % 2);
  assert.ok(!game.started);
  assert.equal(game.time, 0);
  assert.equal(game.fuel, 1);
  game.tick(0.35, 0);
  assert.ok(game.started && game.time > 0 && game.fuel < 1);
});

test("reversing through a star cluster cannot earn the same stars twice or erase distance", () => {
  const game = new Run(profile(), () => {});
  for (let i = 0; i < 160; i++) game.tick(1, 0);
  for (let i = 0; i < 800; i++) game.tick(0, 1);
  assert.ok(game.rig.x < 0);
  const farthest = game.distance;
  assert.equal(game.earned, 5);
  for (let i = 0; i < 220; i++) game.tick(1, 0);
  assert.ok(game.rig.x > 4);
  assert.equal(game.distance, farthest);
  assert.equal(game.earned, 5);
  assert.equal(game.player.stars, 5);
});

function assertFrozen(game: Run, events: Cue[]) {
  assert.ok(game.end);
  const snapshot = JSON.stringify([game, events]);
  for (let i = 0; i < 240; i++) game.tick(i % 2, 1 - (i % 2));
  assert.equal(JSON.stringify([game, events]), snapshot);
}

test("low fuel warns once, a bigger tank lasts longer, and an empty tank ends scoring", () => {
  function idle(level: number) {
    const p = profile();
    p.levels[3] = level;
    const events: Cue[] = [];
    const game = new Run(p, (cue) => events.push(cue));
    game.tick(1, 0);
    for (let i = 0; i < 12_000 && !game.end; i++) game.tick(0, 0);
    assert.equal(game.end, "Out of fuel");
    assert.equal(game.fuel, 0);
    assert.deepEqual(events, ["low", "empty"]);
    assertFrozen(game, events);
    return game.time;
  }
  assert.ok(idle(4) > 1.3 * idle(0));
});

// Sample pedals five times a second so the course checks do not rely on
// frame-perfect input. Only use visible motion, never upcoming terrain.
function drive(route: number, level: number, balance: boolean) {
  const p = profile();
  p.route = route;
  p.levels.fill(level);
  const events: Cue[] = [];
  const picked = new Set<number>();
  const game: Run = new Run(p, (cue, item) => {
    events.push(cue);
    if (cue === "fuel") assert.equal(game.fuel, 1);
    if (!item) return;
    assert.ok(item.taken && !picked.has(item.x));
    picked.add(item.x);
  });
  for (let sample = 0; sample < 375 && !game.end; sample++) {
    const r = game.rig;
    const pitch = r.angle + 0.35 * r.omega;
    const gas = !balance || r.grounded || pitch < -0.2;
    const brake = balance && !r.grounded && pitch > 0.2;
    for (let i = 0; i < 24; i++) game.tick(Number(gas), Number(brake));
    assert.ok(game.fuel >= 0 && game.fuel <= 1);
    assert.ok(game.items.length < 50, "old pickups should be discarded");
    assert.ok(Number.isFinite(r.x + r.y + r.vx + r.vy + r.angle + r.omega));
  }
  assert.equal(game.earned, p.stars);
  return { game, events };
}

test("the first run reaches fuel and earns a garage upgrade, then a rollover stops scoring", () => {
  const { game, events } = drive(0, 0, false);
  assert.ok(game.distance >= 130);
  assert.ok(events.includes("fuel") && events.includes("star"));
  assert.equal(game.end, "Rolled over");
  assert.equal(events.at(-1), "crash");
  assertFrozen(game, events);
  assert.ok(purchase(game.player, 0));
});

test("balancing the stock truck reaches two milestones and collects airtime bonuses", () => {
  const { game, events } = drive(0, 0, true);
  assert.ok(game.distance >= 500);
  assert.ok(game.longest > 0.59 && events.includes("bonus"));
  assert.ok(events.filter((c) => c === "best").length >= 2);
  assert.ok(events.filter((c) => c === "fuel").length >= 4);
  assert.ok(game.earned >= events.filter((c) => c === "star").length + 50);
});

test("both harder routes are playable stock and have reachable refills at speed", () => {
  for (const route of [1, 2]) {
    const stock = drive(route, 0, true);
    assert.ok(stock.game.distance >= 100 && stock.events.includes("fuel"));
    const tuned = drive(route, 4, true);
    assert.ok(tuned.game.distance >= 250);
    assert.ok(tuned.events.filter((c) => c === "fuel").length >= 2);
  }
});

test("stock Water Tower Way pays for both flip directions on a real jump, including a bounce", () => {
  for (const front of [false, true]) {
    const events: Cue[] = [];
    const game = new Run(profile(), (cue) => events.push(cue));
    let bounced = false;
    let banner = "";
    for (let i = 0; i < 1_800; i++) {
      const gas = front ? i < 1332 || i >= 1536 : i < 1404 || i >= 1488;
      const brake = front && i >= 1332 && i < 1452;
      game.tick(Number(gas), Number(brake));
      bounced ||= game.rig.recovering;
      if (game.flipMessage) banner = game.flipMessage;
      if (game.flips && !events.includes("flip")) assert.fail("missing flip cue");
    }
    assert.equal(game.end, null);
    assert.ok(game.distance >= 170);
    if (front) assert.ok(bounced);
    assert.equal(banner, (front ? "Front flip" : "Backflip") + "  +15");
    assert.equal(game.flips, 1);
    assert.equal(events.filter((cue) => cue === "flip").length, 1);
    assert.ok(events.includes("bonus"));
    assert.equal(game.earned, events.filter((cue) => cue === "star").length + 4 + 15);
    assert.equal(game.earned, game.player.stars);
  }
});

test("two rotations pay once for both, while a spin ending on the roof pays nothing", () => {
  for (const sign of [-1, 1]) {
    for (const hold of [140, 180]) {
      const events: Cue[] = [];
      const game = new Run(profile(), (cue) => events.push(cue));
      game.started = true;
      Object.assign(game.rig, { y: 6, vy: 11 });
      let banner = "";
      for (let i = 0; i < 600; i++) {
        game.tick(Number(sign > 0 && i < hold), Number(sign < 0 && i < hold));
        if (game.flipMessage) banner = game.flipMessage;
        if (i < 170) assert.equal(game.flips, 0);
      }
      if (hold === 140) {
        assert.equal(game.end, "Rolled over");
        assert.ok(!events.includes("flip"));
        assert.equal(game.earned, 0);
        assert.equal(game.flips, 0);
      } else {
        assert.ok(game.rig.grounded && !game.end);
        assert.equal(game.flips, 2);
        assert.match(banner, /^2× (Front flip|Backflip)  \+30$/);
        assert.equal(events.filter((cue) => cue === "flip").length, 1);
        assert.equal(game.earned, 30 + Math.floor(game.longest * 4));
        assert.equal(game.flipMessage, "");
      }
    }
  }
});

test("older garages retain their upgrades, currency and records and get a fourth route", () => {
  const original = { stars: 130, best: [70, 260, 87], levels: [2, 4, 3, 1], route: 2 };
  const p = profile(JSON.stringify(original));
  assert.deepEqual(p, { ...profile(), ...original, best: [70, 260, 87, 0] });
  for (let tires = 0; tires < 3; tires++)
    for (let rims = 0; rims < 3; rims++)
      for (let accent = 0; accent < 3; accent++) {
        const custom = { ...p, tires, rims, accent, route: 3 };
        assert.deepEqual(profile(JSON.stringify(custom)), custom);
      }
  assert.deepEqual(profile('{"tires":3,"rims":-1,"accent":"blue"}'), profile());
});

test("jump takes off once and Lunar tires shorten recharge by one second", () => {
  for (const tires of [0, 1, 2]) {
    const cues: Cue[] = [];
    const game = new Run({ ...profile(), tires }, (cue) => cues.push(cue));
    game.jump();
    game.tick(0, 0);
    assert.ok(game.started && !game.jumpReady);
    assert.equal(game.recharge, tires === 2 ? 3 : 4);
    for (let i = 0; i < 400; i++) {
      if (i < 160) game.jump();
      game.tick(0, 0);
    }
    assert.equal(game.jumpReady, tires === 2);
    assert.equal(cues.filter((c) => c === "jump").length, 1);
  }
});

test("Moon gravity gives longer flights, fivefold flip and airtime rewards, and no midair jump resets", () => {
  for (const route of [0, 3]) {
    const g = new Run({ ...profile(), route, tires: 2 }, () => {});
    let height = 0;
    g.jump();
    for (let i = 0; i < 650; i++) {
      g.tick(+(i < 102), 0);
      height = Math.max(height, g.rig.y);
      if (route === 3 && i === 361) {
        assert.ok(!g.rig.grounded && !g.jumpReady && g.recharge === 0);
        g.jump();
      }
    }
    assert.equal(g.flips, 1);
    assert.equal(g.earned, (15 + Math.floor(g.longest * 4)) * (route === 3 ? 5 : 1));
    assert.equal(g.earned, g.player.stars);
    if (route === 3) assert.ok(height > 6 && g.longest > 3);
    else assert.ok(height < 4 && g.longest < 1.5);
  }
});

test("the Moon has stacked pickup arcs, multispin bonuses, refills and a playable stock course", () => {
  let flips = 0,
    fuels = 0,
    stars = 0,
    air = 0,
    checkpoints = 0;
  const g: Run = new Run({ ...profile(), route: 3 }, (cue) => {
    if (cue === "flip") flips += Number(g.flipMessage.split("+")[1]);
    if (cue === "bonus") air += Number(g.message.split("+")[1]);
    if (cue === "fuel") fuels++;
    if (cue === "star") stars++;
    if (cue === "best") checkpoints++;
  });
  assert.ok(g.items.some((i) => i.y - g.height(i.x) > 6));
  for (let t = 0; t < 6000 && !g.end; t++) {
    g.tick(1, 0);
    assert.ok(g.items.length <= 120);
  }
  assert.ok(g.flips > 2 && flips === g.flips * 75);
  assert.ok(fuels >= 1 && g.distance >= 100);
  assert.equal(g.earned, flips + air + stars * 5 + checkpoints * 125);
  assert.equal(g.earned, g.player.stars);
});
