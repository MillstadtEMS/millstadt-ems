import test from "node:test";
import assert from "node:assert/strict";
import { gestures, keys } from "../components/games/in-the-clear/input";
import { jokes, effect } from "../lib/games/in-the-clear/copy";
import { handoffs } from "../lib/games/medic-munch/copy";
import {
  blocked,
  clone,
  createGame,
  press,
  seconds,
  speed,
  step,
  touch,
  type Game,
} from "../lib/games/in-the-clear/rules";
import { route } from "./in-the-clear-route";

function ready(seed: number, level = 1) {
  const game = createGame(seed, level);
  press(game, "skip");
  assert.equal(game.mode, "play");
  return game;
}

function replay(game: Game, tape: ReturnType<typeof route>, fps = 60) {
  let cursor = 0;
  for (let frame = 1; cursor < tape.length; frame++) {
    const until = Math.min(tape.length, Math.floor((frame * 60) / fps));
    while (cursor < until) {
      const direction = tape[cursor++];
      if (direction) press(game, direction);
      step(game);
    }
  }
  return game;
}

test("a scored crossing through moving traffic replays identically at 30, 60 and 120 Hz", () => {
  const seed = 3935;
  const tape = route(ready(seed), 0, 9);
  const saved = replay(ready(seed), tape);
  assert.equal(saved.doors, 1);
  assert.ok(saved.score >= 220);
  for (const fps of [30, 60, 120]) {
    assert.deepEqual(replay(ready(seed), tape, fps), saved);
  }
});

test("each exit is reachable as the final door on levels 1 through 20", () => {
  for (let level = 1; level <= 20; level++) {
    for (let door = 0; door < 5; door++) {
      for (let sample = 0; sample < 5; sample++) {
        const seed = 100 * level + 10 * door + sample * 0x31415926;
        const game = ready(seed, level);
        game.trips = 4;
        game.doors = 31 ^ (1 << door);
        const tape = route(game, door);
        replay(game, tape);
        assert.equal(game.doors, 31, `level ${level}, door ${door + 1}, seed ${seed}`);
        assert.ok(game.score >= 1720, "all five exits + clean bonus + 12 new rows + one door");
      }
    }
  }
});

test("mashing forward cannot clear a level", () => {
  for (let seed = 1; seed <= 100; seed++) {
    for (const interval of [1, 4, 8, 12, 16]) {
      const game = ready(seed);
      for (let i = 0; i < 60 * 90 && game.mode !== "end"; i++) {
        if (i % interval === 0 && game.mode === "play") press(game, "up");
        step(game);
        assert.notEqual(game.doors, 31);
        assert.equal(game.level, 1);
      }
    }
  }
});

test("one unedited run can fill all 40 exits, see the ending, and enter overtime", () => {
  const game = createGame(3935);
  let ending = false;
  function waitForPlay() {
    for (let n = 0; n < 900 && game.mode !== "play"; n++) {
      if (game.mode === "ending") {
        assert.equal(game.level, 8);
        ending = true;
      }
      step(game);
    }
    assert.equal(game.mode, "play");
  }
  for (let level = 1; level <= 8; level++) {
    for (let door = 0; door < 5; door++) {
      waitForPlay();
      assert.equal(game.level, level);
      assert.equal(game.doors, (1 << door) - 1);
      replay(game, route(game, door));
      assert.equal(game.doors, (1 << (door + 1)) - 1);
    }
  }
  waitForPlay();
  assert.ok(ending);
  assert.equal(game.level, 9);
  assert.equal(game.doors, 0);
});

function advance(g: Game, ticks: number) {
  for (let i = 0; i < ticks; i++) step(g);
}

function contact(g: Game) {
  g.row = 2;
  g.movers.find((m) => m.row === 2)!.x = g.x;
  step(g);
  assert.equal(g.mode, "catch");
  return g.joke;
}

test("handoff precedes play, and five buffered 120 ms hops take exactly 36 ticks", () => {
  const g = createGame(25);
  assert.equal(g.mode, "handoff");
  advance(g, 96);
  assert.equal(g.mode, "play");
  assert.equal(g.clock, 0);
  press(g, keys.arrowleft);
  press(g, keys.d);
  press(g, keys.a); // No space for a second early input.
  advance(g, 7);
  assert.equal(g.x, 4);
  step(g);
  assert.equal(g.x, 3);
  assert.equal(g.hop?.direction, "right");
  for (const key of ["a", "arrowright", "a"]) {
    press(g, keys[key]);
    advance(g, 7);
  }
  advance(g, 7);
  assert.equal(g.clock, 36);
  assert.equal(g.hop, null);
  advance(g, 120);
  assert.equal(g.x, 3);
});

test("touch starts on contact, steers at 18 px exactly, and never adds another hop", () => {
  const g = ready(49);
  const node = new EventTarget();
  const detach = gestures(node as HTMLElement, () => touch(g));
  const send = (type: string, x: number, y = 0) =>
    node.dispatchEvent(
      Object.assign(new Event(type), {
        pointerId: 1,
        isPrimary: true,
        button: 0,
        clientX: x,
        clientY: y,
      }),
    );
  send("pointerdown", 40);
  advance(g, 3);
  send("pointermove", 57);
  assert.equal(g.hop?.direction, "up");
  send("pointermove", 58);
  assert.equal(g.hop?.direction, "right");
  send("pointermove", 0);
  advance(g, 5);
  assert.deepEqual([g.x, g.row], [5, 1]);
  send("pointermove", 50, 100);
  send("pointerup", 50);
  assert.equal(g.hop, null);
  detach();
  send("pointerdown", 40);
  assert.equal(g.hop, null);
});

test("a stationary medic is safe through charge cycles, but moving on the look gets caught", () => {
  const g = ready(211, 2);
  g.row = 7;
  const down = Math.round(144 / Math.sqrt(speed(2)));
  for (let cycle = 0; cycle < 5; cycle++) {
    advance(g, down);
    assert.equal(g.charge, "warn");
    assert.ok(g.cues.includes("sigh"));
    g.cues.length = 0;
    advance(g, 35);
    assert.ok(g.cues.includes("cap"));
    assert.equal(g.charge, "warn");
    step(g);
    assert.equal(g.charge, "up");
    const moving = clone(g);
    press(moving, "left");
    assert.deepEqual([moving.mode, moving.cause], ["catch", "charge"]);
    advance(g, 72);
    assert.deepEqual([g.mode, g.charge], ["play", "down"]);
  }
  const first = ready(13);
  first.row = 7;
  advance(first, 1800);
  assert.deepEqual([first.mode, first.charge], ["play", "down"]);
});

test("safe behind a nurse until the next one's light, then exactly 20 ticks to be seen", () => {
  const g = ready(101, 3);
  g.row = 2;
  g.x = 7;
  const [away, next] = g.movers.filter((m) => m.row === 2);
  away.x = 7.71;
  next.x = 1.21;
  advance(g, 300);
  assert.deepEqual([g.mode, g.seen], ["play", 0]);
  for (let i = 0; i < 100 && g.seen === 0; i++) step(g);
  assert.equal(g.seen, 1);
  const escaping = clone(g);
  press(escaping, "down");
  advance(escaping, 20);
  assert.deepEqual([escaping.mode, escaping.seen], ["play", 0]);
  advance(g, 18);
  assert.deepEqual([g.mode, g.seen], ["play", 19]);
  step(g);
  assert.deepEqual([g.mode, g.cause], ["catch", "light"]);
});

test("wall, occupied doors and break times never cost a catch, and door tolerance is inclusive", () => {
  for (const [x, doors] of [
    [3, 0],
    [4, 4],
    [4.701, 0],
  ]) {
    const g = ready(1);
    g.row = 12;
    g.x = x;
    g.doors = doors;
    g.movers.find((m) => m.row === 12)!.x = x;
    press(g, "up");
    advance(g, 8);
    assert.deepEqual([g.row, g.x, g.mode, g.doors, g.score, g.uniform], [12, x, "play", doors, 0, 0]);
    assert.ok(g.bounce > 0);
  }
  for (const x of [3.3, 4.7]) {
    const g = ready(1);
    g.row = 12;
    g.x = x;
    press(g, "up");
    advance(g, 8);
    assert.equal(g.doors, 4);
  }
  const g = ready(17, 5);
  g.trips = 4;
  g.doors = 30;
  advance(g, 180);
  assert.equal(g.block, 0);
  for (let t = 0; t < 180; t++) {
    assert.equal(blocked(g, 0), t >= 60);
    if (t === 60) {
      const bounce = clone(g);
      bounce.x = 0;
      bounce.row = 12;
      bounce.movers.find((m) => m.row === 12)!.x = 0;
      press(bounce, "up");
      advance(bounce, 8);
      assert.deepEqual([bounce.row, bounce.x, bounce.mode, bounce.doors], [12, 0, "play", 30]);
      assert.ok(bounce.bounce > 0);
    }
    step(g);
  }
  assert.equal(blocked(g, 0), false);
});

test("new rows pay once per trip, cold burger costs only its bonus, and clean level pays once", () => {
  const g = ready(351);
  g.movers = [];
  for (const action of ["up", "down", "up"] as const) {
    press(g, action);
    advance(g, 8);
  }
  assert.equal(g.score, 10);
  for (const caught of [0, 1]) {
    const run = ready(89);
    run.caught = caught;
    for (let door = 0; door < 5; door++) {
      const before = run.score;
      if (door === 0) advance(run, 1800);
      replay(run, route(run, door));
      const burger = 10 * Math.max(0, 30 - Math.floor(run.clock / 60));
      assert.equal(seconds(run) * 10, burger);
      const clear = door === 4 ? 1000 + (caught ? 0 : 500) : 0;
      assert.equal(run.score - before, 120 + 100 + burger + clear);
      press(run, "skip");
      assert.equal(run.clock, 0);
    }
  }
});

test("all five transport lanes allow walking on the floor and judge contact at landing", () => {
  for (let row = 8; row <= 12; row++) {
    for (const extra of [0.189, 0.191]) {
      const g = ready(120, 3);
      const cart = g.movers.find((m) => m.row === row)!;
      g.movers = [cart];
      g.row = row - 1;
      // The cart is moving away. Both attempts overlap at takeoff.
      cart.x = g.x + Math.sign(cart.v) * (cart.len / 2 + extra) - (cart.v * 8) / 60;
      press(g, "up");
      advance(g, 7);
      assert.equal(g.mode, "play");
      step(g);
      if (extra < 0.19) {
        assert.deepEqual([g.mode, g.cause], ["catch", "cart"]);
      } else {
        advance(g, 60);
        assert.deepEqual([g.mode, g.row, g.x], ["play", row, 4]);
      }
    }
  }
});

test("a passing cart can catch a stationary medic or the passenger one step behind", () => {
  for (const follower of [false, true]) {
    const g = ready(120);
    const cart = g.movers.find((m) => m.row === 8)!;
    g.movers = [cart];
    g.row = follower ? 9 : 8;
    if (follower) g.passenger = { row: 8, x: 4 };
    cart.x = g.x + cart.len / 2 + 0.4;
    step(g);
    assert.equal(g.mode, "play");
    advance(g, 50);
    assert.deepEqual([g.mode, g.cause], ["catch", "cart"]);
    assert.equal(g.x, 4);
    if (follower) assert.equal(g.passenger?.x, 4);
  }
});

test("blue pads warn at 90 ticks and catch at 150 unless the medic leaves the lane", () => {
  for (const pad of [true, false]) {
    const g = ready(321, 3);
    const bed = g.movers.find((m) => m.row === 9 && m.pad === pad)!;
    g.movers = [bed];
    g.row = 9;
    bed.v = 0;
    bed.x = g.x - bed.len / 2 - 1.24;
    advance(g, 90);
    assert.equal(g.alarm, pad ? 90 : 0);
    const sideways = clone(g);
    press(sideways, "right");
    advance(sideways, 90);
    assert.equal(sideways.mode, pad ? "catch" : "play");
    if (pad) assert.equal(sideways.cause, "pad");
    const leaving = clone(g);
    press(leaving, "up");
    advance(leaving, 90);
    assert.deepEqual([leaving.mode, leaving.alarm], ["play", 0]);
    advance(g, 59);
    assert.equal(g.mode, "play");
    step(g);
    if (pad) assert.deepEqual([g.mode, g.cause], ["catch", "pad"]);
    else assert.equal(g.mode, "play");
  }
});

test("owner exchanges lead in order across restarts, followed by shuffled bags with fresh replies", () => {
  let g = ready(91);
  const seen: number[] = [];
  for (let i = 0; i < 2 * jokes.length; i++) {
    seen.push(contact(g));
    g = createGame(i + 92, 1, g.deck);
    press(g, "skip");
  }
  assert.deepEqual(seen.slice(0, 5), [0, 1, 2, 3, 4]);
  assert.deepEqual(seen.slice(0, 5).map(effect), ["driver", "transfer", "iv", "escort", "paper"]);
  assert.ok(jokes.length >= 31);
  assert.equal(new Set(seen.slice(0, jokes.length)).size, jokes.length);
  assert.equal(new Set(seen.slice(-jokes.length)).size, jokes.length);
  assert.ok(seen.every((value, i) => value !== seen[i - 1]));
  const replies = new Set([...handoffs.nurse, ...handoffs.doctor].map((pair) => pair[1]));
  for (const [, reply] of jokes) assert.ok(!replies.has(reply));
});

test("the two-second comic freezes the ER, then each catch changes the uniform", () => {
  const g = ready(18);
  for (let i = 0; i < 3; i++) {
    contact(g);
    const snapshot = clone(g);
    advance(g, 119);
    assert.equal(g.mode, "catch");
    assert.equal(g.clock, snapshot.clock);
    assert.deepEqual(g.movers, snapshot.movers);
    step(g);
    if (i === 2) {
      assert.equal(g.mode, "iv");
      press(g, "skip");
      assert.equal(g.mode, "miss");
      advance(g, 60);
    }
    assert.equal(g.uniform, i + 1);
    assert.equal(g.mode, i === 2 ? "end" : "play");
  }
});

test("transfer passenger trails a hop, can be caught independently, and pays 500 on delivery", () => {
  const g = ready(4);
  g.deck.intro = 1;
  contact(g);
  press(g, "skip");
  const escape = clone(g);
  replay(escape, route(escape, 2));
  assert.equal(escape.bonus, 100 + 10 * seconds(escape) + 500);
  press(escape, "skip");
  assert.equal(escape.passenger, null);
  for (const m of g.movers) if (m.row < 7) m.x = 0;
  for (let row = 2; row <= 3; row++) {
    press(g, "up");
    advance(g, 8);
    assert.deepEqual(g.passenger, { row: row - 1, x: 4 });
  }
  g.movers.find((m) => m.row === 2)!.x = 4;
  step(g);
  assert.deepEqual([g.mode, g.nurse, g.row], ["catch", 2, 3]);
});

test("IV timing win restores the same position and uniform, missing or timing out costs a catch", () => {
  const g = ready(54);
  g.deck.intro = 2;
  g.uniform = 1;
  contact(g);
  press(g, "skip");
  assert.equal(g.mode, "iv");
  const miss = clone(g);
  const timeout = clone(g);
  advance(g, Math.round(54 * g.target));
  press(g, "skip");
  assert.deepEqual([g.mode, g.x, g.row, g.uniform, g.caught], ["play", 4, 2, 1, 0]);
  step(g);
  assert.equal(g.mode, "play");
  press(miss, "skip");
  advance(timeout, 108);
  for (const failure of [miss, timeout]) {
    assert.equal(failure.mode, "miss");
    press(failure, "skip");
    assert.deepEqual([failure.row, failure.uniform], [1, 2]);
  }
});

test("escort walks back, paperwork drops only once per lane and holds a nurse for 60 ticks", () => {
  const g = ready(24);
  g.deck.intro = 3;
  contact(g);
  press(g, "skip");
  assert.equal(g.mode, "escort");
  advance(g, 94);
  assert.deepEqual([g.mode, g.row], ["play", 1]);
  contact(g);
  press(g, "skip");
  assert.equal(g.forms, true);
  for (const m of g.movers) if (m.row < 7) m.x = 0;
  for (let row = 2; row <= 7; row++) {
    press(g, "up");
    advance(g, 8);
  }
  assert.deepEqual(
    g.papers.map((p) => p.row),
    [2, 3, 4, 5, 6],
  );
  press(g, "down");
  advance(g, 8);
  assert.equal(g.papers.length, 5);
  const nurse = g.movers.find((m) => m.row === 2)!;
  nurse.x = 4;
  step(g);
  assert.equal(g.papers.length, 4);
  const stoppedAt = nurse.x;
  advance(g, 60);
  assert.equal(nurse.x, stoppedAt);
  step(g);
  assert.ok(nurse.x > stoppedAt);
});

test("one HR correction removes just one piece at 10,000 without restoring a clean bonus", () => {
  const g = ready(52);
  g.movers = [];
  g.uniform = g.caught = 2;
  g.score = 9980;
  for (const [score, uniform] of [
    [9990, 2],
    [10000, 1],
    [10010, 1],
  ]) {
    press(g, "up");
    advance(g, 8);
    assert.deepEqual([g.score, g.uniform, g.caught], [score, uniform, 2]);
  }
  assert.ok(g.hr && g.notice);
});

test("later shifts add crowds, coffee, a lookout, turkey and a speed cap", () => {
  for (const [level, busy] of [
    [1, []],
    [2, [3, 5]],
    [3, [2, 3, 4, 5, 6]],
  ] as const) {
    const g = ready(17, level);
    const rows = [2, 3, 4, 5, 6].filter((row) => g.movers.filter((m) => m.row === row).length > 1);
    assert.deepEqual(rows, busy);
  }
  const g = ready(17, 6);
  const grad = g.movers.find((m) => m.row === 4)!;
  assert.ok(Math.abs(grad.v - speed(6) * 1.9 * 1.35) < 1e-8);
  g.row = 3;
  press(g, "up");
  advance(g, 8);
  assert.ok(g.shouted);
  assert.equal(g.movers.filter((m) => m.back > 0).length, 1);
  const turkey = ready(99, 3);
  turkey.row = 12;
  turkey.sandwich = 2;
  press(turkey, "up");
  advance(turkey, 8);
  assert.equal(turkey.bonus, 100 + 300 + 200);
  assert.equal(speed(13), speed(20));
});

test("the quiet exchange increases walking speed for five seconds", () => {
  const g = ready(31);
  g.deck.intro = 5;
  g.deck.bag = [jokes.findIndex((j) => j[2] === "quiet")];
  contact(g);
  press(g, "skip");
  const nurse = g.movers.find((m) => m.row === 2)!;
  assert.equal(g.quiet, 300);
  const start = nurse.x;
  advance(g, 60);
  assert.ok(nurse.x - start > nurse.v);
  advance(g, 240);
  assert.equal(g.quiet, 0);
});

test("a third catch still plays the escort or hands off the next-trip job exactly once", () => {
  for (const intro of [1, 3, 4]) {
    const g = ready(99);
    g.uniform = 2;
    g.deck.intro = intro;
    contact(g);
    press(g, "skip");
    if (intro === 3) {
      assert.equal(g.mode, "escort");
      advance(g, 94);
    }
    assert.equal(g.mode, "end");
    const next = createGame(1, 1, g.deck);
    press(next, "skip");
    assert.equal(next.forms, intro === 4);
    assert.equal(Boolean(next.passenger), intro === 1);
    assert.equal(next.deck.pending, undefined);
  }
});
