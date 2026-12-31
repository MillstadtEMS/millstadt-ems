import assert from 'node:assert/strict';
import test from 'node:test';
import { Round, medal } from './events.js';
import { Ride, dt, length } from './ride.js';
import { machines } from './rides.js';
import { Roam } from './roam.js';

const throttle = { gas: 1, brake: 0, steer: 0, pitch: 0 };
// The assisted rider uses only ordinary button inputs. Release the grab at
// the apex so the rider has time to return to the seat before touchdown.
function play(profile, kind, tricks = true, weather = 0) {
  const r = kind === 3 ? new Roam({ profile }) : Object.assign(new Ride(), { profile });
  const game = new Round(r, kind, weather);
  for (let i = 0; i < 150 / dt && !game.finished; i++) {
    const move = !r.grounded && r.vz > 0 ? (kind === 1 ? 'superman' : 'nohander') : '';
    const spin = kind === 1 && !r.grounded && r.air < 0.04 && r.vz > 7 ? 'left360' : '';
    game.step(tricks ? { ...throttle, boost: true, move, spin } : throttle, true);
    if ((kind === 2 && r.laps === 2) || (kind === 3 && r.x >= 390)) break;
  }
  assert(game.maxSpeed > 37 * profile.speed);
  assert(game.maxSpeed <= 39 * profile.speed + 5 + 1e-8);
  assert(Number.isFinite(r.speed + r.pitch + r.compression + r.z + r.rpm));
  return game;
}

for (const profile of machines) {
  test(profile.name + ' races a matched grid and can win by landing tricks and spending boost', () => {
    const plain = play(profile, 0, false);
    const race = play(profile, 0);
    assert(plain.finished && race.finished);
    assert(race.race.bots.every((b) => b.profile.speed === profile.speed));
    assert.equal(race.r.laps, 2);
    assert.equal(race.race.place, 1);
    assert(race.race.standings[1].progress > 2 * length - 50);
    assert(race.elapsed + 1 < plain.elapsed);
    assert(plain.elapsed - plain.race.standings[0].time < 2);
  });
  test(profile.name + ' can earn freestyle gold in rain using grabs and spins', () => {
    const game = play(profile, 1, true, 2);
    assert(game.finished && game.r.grounded);
    assert(game.elapsed >= 90 && game.elapsed < 94);
    assert(game.bestTrick > 1000 && game.maxChain >= 2);
    assert.equal(medal(game.r.score), 'GOLD');
  });
  test(profile.name + ' completes two solo timed laps and can continue riding', () => {
    const game = play(profile, 2);
    assert(!game.finished && !game.race);
    assert.equal(game.r.laps, 2);
    assert(game.r.best > 0 && game.r.best <= game.r.last);
    assert(game.longest > 36 && game.r.landed >= 10);
    game.step(throttle, true);
    assert(game.r.timer > 0);
  });
  test(profile.name + ' clears the free ride opening line and reverses in open terrain', () => {
    const game = play(profile, 3);
    const r = game.r;
    assert(!game.race && !game.finished && r.x >= 390);
    assert.equal(r.jumps, 3);
    assert.equal(r.landed, 3);
    assert.equal(r.scrapes, 0);
    assert(game.longest > 42);
    for (let i = 0; i < 4 / dt; i++) game.step({ ...throttle, gas: 0, brake: 1 }, true);
    assert(r.reverse && r.speed > 2);
    assert.equal(r.laps, 0);
  });
}

test('the Banshee leads the fleet by actual top speed on the same dirt straight', () => {
  const speeds = machines.map((profile) => {
    const r = new Roam({ profile, height: () => 0, surface: () => 'dirt' });
    for (let i = 0; i < 12 / dt; i++) r.step(throttle);
    return [profile.name, r.speed];
  });
  speeds.sort((a, b) => b[1] - a[1]);
  assert.equal(speeds[0][0], 'Banshee');
  assert(speeds[0][1] > speeds[1][1] + 1);
});
