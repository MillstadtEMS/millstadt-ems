import assert from 'node:assert/strict';
import test from 'node:test';
import { Ride, assist, at, dt, length } from './ride.js';
import { Race, raceLaps } from './race.js';

const cruise = (r) => ({ gas: 1, brake: 0, steer: assist(r, 0, 0.81), pitch: 0 });

test('the grid starts on the dirt, with stable identifiers and a separate sorted order', () => {
  const player = new Ride();
  const race = new Race(player);
  assert.equal(raceLaps, 2);
  assert.equal(race.elapsed, 0);
  assert.equal(race.place, 4);
  assert.equal(race.finished, false);
  assert.deepEqual(
    race.racers.map((e) => e.number),
    [39, 35, 26, 77],
  );
  assert.deepEqual(
    race.standings.map((e) => e.id),
    [3, 2, 1, 0],
  );
  assert.equal(race.racers[0].ride, player);
  assert.equal(player.s, 0);
  assert.equal(player.d, 0);
  assert.deepEqual(
    race.bots.map((b) => b.d),
    [-3, 3, 0],
  );
  for (const bot of race.bots) {
    assert(bot instanceof Ride);
    assert.equal(bot.z, at(bot.s, bot.d).z);
    assert.equal(bot.boost, 0);
  }
});

test('two contested laps include overtakes, earned boost and distinct aerial tricks', () => {
  const player = new Ride();
  const race = new Race(player);
  let changes = 0,
    nearby = 0;
  const boosted = new Set(),
    tricks = new Set();
  while (!race.finished && race.elapsed < 120) {
    const previous = race.place;
    player.step(cruise(player));
    race.step();
    if (race.place !== previous) changes++;
    const progress = race.racers[0].progress;
    if (race.racers.some((e) => !e.isPlayer && Math.abs(progress - e.progress) < 20)) nearby += dt;
    for (const r of race.bots) {
      assert(r.speed >= 0 && r.speed <= 44 && Math.abs(r.d) <= 7.05);
      if (r.boosting) {
        assert(r.landed > 0);
        boosted.add(r);
      }
      if (r.move) tricks.add(r.move);
    }
  }
  assert(race.finished && race.elapsed > 75 && race.elapsed < 100);
  assert.equal(player.laps, 2);
  assert.equal(race.standings[race.place - 1].ride, player);
  assert.equal(race.standings[race.place - 1].time, race.elapsed);
  assert.equal(boosted.size, 3);
  assert.equal(tricks.size, 3);
  assert(changes >= 4 && nearby > race.elapsed / 2);
  assert(race.bots.every((bot) => bot.jumps >= 13 && bot.scrapes < 12));
});

for (const wet of [false, true]) {
  test(`trick boost can beat the pack without losing the chase on ${wet ? 'wet' : 'dry'} dirt`, () => {
    const player = new Ride();
    const race = new Race(player);
    for (const rider of race.racers) rider.ride.wet = wet;
    while (!race.finished && race.elapsed < 105) {
      player.step({ ...cruise(player), trick: !player.grounded && player.vz > 0, boost: true });
      race.step();
    }
    assert(race.finished && player.landed > 0);
    assert.equal(race.place, 1);
    const second = race.standings[1];
    assert(!second.finished && second.time === null);
    assert(second.progress > 2 * length - 80);
  });
}

test('a stopped rider stays in control while all three rivals pass, finish and clear the track', () => {
  const player = new Ride();
  const race = new Race(player);
  player.s = 50;
  player.z = at(player.s).z;
  for (let i = 0; i < 120 / dt; i++) {
    player.step({ gas: 0, steer: 0, brake: 1, pitch: 0 });
    race.step();
  }
  assert.equal(player.s, 50);
  assert.equal(player.d, 0);
  assert.equal(race.place, 4);
  assert(!race.finished);
  for (const rival of race.standings.slice(0, 3)) {
    assert(rival.finished && rival.time > 80 && rival.time < 110);
    assert(rival.ride.retired);
    assert.equal(rival.ride.laps, 2);
  }
});

test('contact spans the lap seam, respects vertical separation and leaves human steering intact', () => {
  const player = new Ride();
  const race = new Race(player);
  const other = race.bots[0];
  Object.assign(player, { s: length - 0.3, speed: 18, travel: 0.04, yaw: 0.1 });
  Object.assign(other, { s: 0.2, d: 0.7, z: player.z + 4, grounded: false });
  race.step();
  assert.equal(player.d, 0);
  assert.equal(other.d, 0.7);
  Object.assign(other, { grounded: true, z: at(other.s, other.d).z });
  race.step();
  assert(other.d > 0.7 && player.d < 0 && player.d > -0.02);
  assert(player.speed >= 17.97 && player.speed < 18);
  assert.equal(player.yaw, 0.1);
  assert.equal(player.travel, 0.04);
  assert.equal(race.place, 1);
});

test('side contact against either barrier opens a gap without trapping a rider outside', () => {
  for (const side of [-1, 1]) {
    const player = new Ride();
    const race = new Race(player);
    const other = race.bots[0];
    Object.assign(player, { s: 25, speed: 24, d: side * 6.3 });
    Object.assign(other, { s: 25, speed: 24, d: side * 7.04 });
    for (const rider of [player, other]) rider.z = at(rider.s, rider.d).z;
    for (let i = 0; i < 5; i++) race.step();
    assert(Math.abs(other.d) <= 7.04);
    assert(Math.abs(other.d - player.d) > 1.1);
    assert.equal(player.yaw, 0);
  }
});

test('a photo finish uses crossing fractions, then freezes ranks and times', () => {
  const player = new Ride();
  const race = new Race(player);
  // Stage three independent lanes within the same physics tick of the flag.
  for (const r of [player, race.bots[0], race.bots[1]]) {
    r.laps = 1;
    r.s = length - 0.1;
  }
  race.step();
  assert(!race.finished);
  for (const [r, s] of [
    [player, 0.1],
    [race.bots[0], 0.3],
    [race.bots[1], 0.05],
  ]) {
    r.s = s;
    r.laps = 2;
  }
  race.step();
  assert.deepEqual(
    race.standings.map((e) => e.id),
    [1, 0, 2, 3],
  );
  assert.deepEqual(
    race.standings.map((e) => e.place),
    [1, 2, 3, 4],
  );
  assert.equal(race.place, 2);
  assert(race.finished && Math.abs(race.elapsed - 1.5 * dt) < 1e-10);
  const elapsed = race.elapsed;
  race.bots[2].laps = 3;
  race.step();
  assert.equal(race.elapsed, elapsed);
  assert.equal(race.standings[3].time, null);
});
