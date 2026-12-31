import assert from 'node:assert/strict';
import test from 'node:test';
import { Round, medal } from './events.js';
import { Ride, dt } from './ride.js';

const drive = { gas: 1, steer: 0, brake: 0, pitch: 0 };
test('countdown holds the grid and accepts throttle before the green light', () => {
  const r = new Ride(),
    round = new Round(r, 0, 0);
  for (let i = 0; i < 270; i++) {
    round.step(drive, true);
    assert.equal(r.s, 0);
    assert.equal(round.elapsed, 0);
    assert.equal(round.race.elapsed, 0);
  }
  assert.equal(round.count, 0);
  round.step(drive, true);
  assert(r.s > 0);
  assert.equal(round.race.elapsed, dt);
});
test('dry and wet circuit races have finish times, correct laps and no changes after results', () => {
  for (const sky of [0, 2]) {
    const r = new Ride(),
      round = new Round(r, 0, sky);
    for (let i = 0; i < 140 / dt && !round.finished; i++) {
      round.step({ ...drive, boost: true, move: !r.grounded && r.air < 0.43 ? 'nohander' : '' }, true);
    }
    assert.equal(r.laps, 2);
    assert(round.finished && Number.isFinite(round.race.elapsed));
    assert(round.longest > 60 && round.maxSpeed > 30);
    const time = round.elapsed;
    round.step(drive, true);
    assert.equal(round.elapsed, time);
    assert.deepEqual(
      round.race.standings.map((x) => x.place),
      [1, 2, 3, 4],
    );
  }
});
test('freestyle ends after 90 seconds and one last landing, solo stays open', () => {
  const r = new Ride(),
    round = new Round(r, 1, 1);
  for (let i = 0; i < 90 / dt - 1; i++) round.step(drive, true);
  assert(!round.finished);
  r.grounded = false;
  r.z += 2;
  r.vz = 1;
  round.step(drive, true);
  assert.equal(round.remaining, 0);
  assert(!round.finished);
  for (let i = 0; i < 240; i++) round.step(drive, true);
  assert(round.finished && r.grounded);
  const solo = new Round(new Ride(), 2, 1);
  for (let i = 0; i < 110 / dt; i++) solo.step(drive, true);
  assert(!solo.finished && solo.r.laps >= 2);
  assert.deepEqual([0, 2500, 5000, 8500].map(medal), ['RUN COMPLETE', 'BRONZE', 'SILVER', 'GOLD']);
});
test('a controlled powerslide earns boost once, scraping the fence cancels it', () => {
  const r = new Ride(),
    round = new Round(r, 2, 1);
  r.speed = 20;
  for (let i = 0; i < 61; i++) round.step({ ...drive, drift: true, steer: 1 }, true);
  assert(round.drift > 4);
  round.step(drive, true);
  assert(r.boost > 0 && r.score > 0);
  const points = r.score;
  round.step(drive, true);
  assert.equal(r.score, points);
  round.drift = 10;
  round.driftTime = 0.5;
  r.d = 7.04;
  r.travel = 0.7;
  round.step(drive, true);
  assert.equal(r.scrapes, 1);
  assert.equal(points, r.score);
});
