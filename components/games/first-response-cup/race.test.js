import { test } from "node:test";
import assert from "node:assert/strict";
import { tracks } from "./tracks.js";
import { Race, clamp, grid, points } from "./race.js";
import { fleet } from "../redline/roster.ts";

const ids = Object.keys(fleet);
const dt = 1 / 120;
const gas = { gas: 1, brake: 0, steer: 0 };
test("Every Redline vehicle gets its own unique grid slot and 11 rivals", () => {
  assert.equal(ids.length, 37);
  for (const driver of ids) {
    const cars = grid(ids, driver, 92);
    assert.equal(cars[0], driver);
    assert.equal(new Set(cars).size, 12);
    const r = new Race(tracks[0], cars, 3);
    r.roll(3);
    assert.equal(r.player.s, -93.9);
    r.roll(0);
    assert.equal(r.position, 8);
    assert.equal(points.length, 12);
  }
});
test("Ten distinct circuits close and have continuous banking, including asymmetric Gateway", () => {
  assert.equal(tracks.length, 10);
  assert.equal(new Set(tracks.map((t) => t.length)).size, 10);
  assert.equal(tracks[0].miles, 1.25);
  assert(tracks[0].spans[1].r < tracks[0].spans[3].r);
  for (const t of tracks) {
    for (const span of t.spans) {
      const a = t.at(span.s - 0.001),
        b = t.at(span.s + 0.001);
      assert(Math.hypot(a.x - b.x, a.z - b.z) < 0.00201);
      assert(Math.abs(Math.sin(a.yaw - b.yaw)) < 0.0001);
      assert(Math.abs(a.bank - b.bank) < 0.0001);
    }
  }
});
test("A driver can pass the pack and complete three timed laps of every circuit", () => {
  let wins = 0;
  for (const track of tracks) {
    const r = new Race(track, grid(ids, ids[track.index], 123), 3);
    let best = r.position;
    while (!r.player.done && r.time < 250) {
      r.step(dt, { ...gas, steer: clamp((-5 - r.player.d) * 0.25, -1, 1) });
      best = Math.min(r.position, best);
      assert(Math.abs(r.player.d) <= r.limit + 0.001);
    }
    assert(best < 8);
    assert(r.player.done > 0);
    assert.equal(r.player.lap, 3);
    assert.equal(r.player.times.length, 3);
    assert(r.player.times.every((t) => t > track.length / 72));
    assert.equal(r.order[r.position - 1], r.player);
    if (r.position === 1) wins++;
  }
  assert(wins >= 5);
});
test("Draft builds behind a rig, carries out of line and dissipates", () => {
  const r = new Race(tracks[0], ids.slice(0, 2), 1);
  const p = r.player,
    lead = r.cars[1];
  p.s = tracks[0].length - 18;
  p.v = 44;
  lead.d = p.d;
  for (let i = 0; i < 180; i++) r.scan(p, dt);
  assert.equal(p.draft, 1);
  lead.d += 5;
  r.scan(p, dt);
  assert(p.draft > 0.95 && !p.following);
  for (let i = 0; i < 360; i++) r.scan(p, dt);
  assert.equal(p.draft, 0);
});
test("Contact across the stripe, hard braking and wall scrapes slow the player", () => {
  const r = new Race(tracks[0], ids.slice(0, 2), 1);
  const p = r.player,
    o = r.cars[1];
  p.s = tracks[0].length - 6;
  p.v = 55;
  o.d = p.d;
  r.collide(p, o);
  assert(p.v < 55 && r.hit > 0 && p.s < tracks[0].length - 7);
  const solo = new Race(tracks[1], [ids[1]], 3);
  solo.player.d = solo.limit;
  solo.player.v = 54;
  for (let i = 0; i < 10; i++) solo.step(dt, { ...gas, steer: 1 });
  assert(solo.player.v < 52 && solo.player.d <= solo.limit);
  for (let i = 0; i < 480; i++) solo.step(dt, { gas: 0, brake: 1, steer: 0 });
  assert.equal(solo.player.v, 0);
});
