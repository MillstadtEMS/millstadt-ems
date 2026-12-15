import assert from "node:assert/strict";
import { test } from "node:test";
import { newGame, restore, step, tile, target, type Game } from "../lib/games/medic-munch/engine";
import {
  BONUS, DOOR, MAZE, START, TOTAL, distance, exits, nextTile, type Dir,
} from "../lib/games/medic-munch/maze";
import { bonusIndex, cast, maxScore, rules, GULPS, EXTRA, CUP, BEAN, INTERVAL } from "../lib/games/medic-munch/rules";
import { lines, comeback } from "../lib/games/medic-munch/copy";
import { recordRun } from "./munch-driver";

const W = 28;
const rows = MAZE.join("");
const degrees: Dir[] = ["up", "right", "down", "left"];

test("Every bean is reachable through mirrored, single-width corridors with exactly one wrap", () => {
  assert.equal(MAZE.length, 31);
  for (const row of MAZE) {
    assert.equal(row.length, W);
    assert.equal(row, row.split("").reverse().join(""));
  }
  assert.equal(rows.split(".").length - 1, 272);
  assert.equal(rows.split("o").length - 1, 4);
  assert.equal(TOTAL, 276);
  assert.equal(MAZE.filter((row) => row[0] !== "#").length, 1);
  for (const place of [START, DOOR, BONUS]) assert.equal(rows[place], " ");
  const quadrants = new Set<number>();
  const visited = new Map([[START, 0]]);
  // Traverse the ASCII independently of the engine graph, then compare every edge.
  for (const [i, hops] of visited) {
    const x = i % W, y = Math.floor(i / W);
    if (rows[i] === "o") quadrants.add(Number(x >= 14) + 2 * Number(y >= 15));
    const neighbors = [i - W, i + (x === W - 1 ? 1 - W : 1), i + W, i + (x === 0 ? W - 1 : -1)];
    let degree = 0;
    for (const [j, neighbor] of neighbors.entries()) {
      const open = Boolean(rows[neighbor] && rows[neighbor] !== "#");
      assert.equal(nextTile(i, degrees[j]), open ? neighbor : -1);
      if (!open) continue;
      if (!visited.has(neighbor)) visited.set(neighbor, hops + 1);
      degree++;
    }
    assert.ok(degree >= 2, `dead end at ${x},${y}`);
    assert.equal(distance(START, i), hops);
    if (x && y) assert.ok([i - W, i - 1, i - W - 1].some((at) => rows[at] === "#"));
  }
  assert.equal(quadrants.size, 4);
  assert.equal(visited.size, rows.replace(/#/g, "").length);
});

test("Crew roster, first-night setting and bonus artwork stay in sync across every level", () => {
  const rosters = [
    "nurse police fire regular", "nurse doctor fire regular", "supervisor police student dog",
    "billing doctor fire regular", "supervisor bystander student dog", "billing doctor flight regular",
    "nurse bystander flight dog", "nurse police fire regular",
  ];
  for (let level = 1; level <= 256; level++) {
    const expected = level === 1 ? 0 : Math.min(7, Math.floor((level + 1) / 2));
    assert.equal(bonusIndex(level), expected);
    assert.equal(cast(level).join(" "), rosters[expected]);
    assert.equal(cast(level, true).join(" "), rosters[0]);
    assert.equal(newGame(level).crew.map((c) => c.who).join(" "), rosters[expected]);
  }
});

test("Ordinary directional inputs clear a full board and replay identically through saves", () => {
  const run = recordRun();
  const live = newGame();
  let resumed = newGame();
  const touched = new Set<string>();
  for (let frame = 0; frame < run.frames; frame++) {
    step(live, run.inputs[frame]);
    step(resumed, run.inputs[frame]);
    const key = live.coffee && live.phase === "play" ? "coffee" : live.phase;
    if (frame % 173 === 0 || !touched.has(key)) {
      touched.add(key);
      const saved = restore(JSON.stringify(resumed));
      assert.ok(saved, `could not restore during ${key}`);
      assert.deepEqual(saved, live);
      resumed = saved;
    }
  }
  assert.ok(touched.has("coffee") && touched.has("clear") && touched.has("gulp"));
  assert.equal(live.level, 2);
  assert.equal(live.score, run.score);
  assert.equal(live.lives, run.lives);
  assert.ok(live.score <= maxScore(1));
  assert.deepEqual(live, resumed);
  assert.equal(restore("not JSON"), null);
  assert.equal(restore("{}"), null);
});

test("All 256 difficulty and score ceilings match the shift schedule", () => {
  const schedule = [
    // Speed: medic, crew, charged, gown. Durations: coffee, handoff.
    // Pickup and clock releases for the three waiting roles. Bonus points.
    [34,27,39,20,450,180,12,29,54,180,360,600,200],
    [34,27,39,20,432,176,11,27,51,174,348,580,350],
    [34,28,39,20,414,172,10,25,48,168,336,560,500],
    [35,29,40,21,396,168,9,23,45,162,324,540,500],
    [35,30,40,21,378,164,8,21,42,156,312,520,650],
    [35,31,40,21,360,160,7,19,39,150,300,500,650],
    [36,32,41,22,342,156,6,17,36,144,288,480,800],
    [36,32,41,22,324,152,5,15,33,138,276,460,800],
    [36,33,41,22,306,148,4,13,30,132,264,440,950],
    [37,34,42,23,288,144,3,11,27,126,252,420,950],
    [37,35,42,23,270,140,3,9,24,120,240,400,1100],
    [37,36,42,23,252,136,3,8,21,114,228,380,1100],
    [38,37,43,24,234,132,3,8,18,108,216,360,1250],
    [38,37,43,24,216,128,3,8,15,102,204,340,1250],
    [38,38,43,24,198,124,3,8,15,96,192,320,1250],
    [39,39,44,25,180,120,3,8,15,90,180,300,1250],
    [39,40,44,25,162,116,3,8,15,84,168,280,1250],
    [39,41,44,25,144,112,3,8,15,78,156,260,1250],
    [40,42,45,26,126,108,3,8,15,72,144,240,1250],
  ];
  assert.deepEqual([BEAN, CUP, EXTRA, INTERVAL, ...GULPS], [10,60,12000,46,150,300,450,600]);
  let total = 0;
  for (let level = 1; level <= 256; level++) {
    const [medic, crew, charged, gown, coffee, handoff, a,b,c,d,e,f, bonus] = schedule[Math.min(level, 19) - 1];
    assert.deepEqual(rules(level), {
      medic, crew, charged, gown, coffee, handoff,
      releases: [0,a,b,c], deadlines: [0,d,e,f], bonus,
    });
    total += (level === 256 ? 1 : 2) * (136 * 10 + 2 * 60 + 2 * (150 + 300 + 450 + 600) + bonus);
    assert.equal(maxScore(level), total);
  }
  assert.equal(maxScore(255), 2909400);
  for (const invalid of [-1,0,1.5,257,Infinity,NaN]) assert.equal(maxScore(invalid), 0);
});

test("1,000 seeded shifts from first to late levels stay on the floor and finish", () => {
  let totalFrames = 0;
  for (let run = 1; run <= 1000; run++) {
    // The driver picks legal turns, including reversals, without trying to dodge.
    // Every run uses the engine's own starting seed and a different input stream.
    let seed = run;
    const g = newGame(1 + run % 255, run % 2 === 0);
    const ceiling = maxScore(g.level);
    const lastCell = [-1, -1, -1, -1];
    const stuck = [0, 0, 0, 0];
    let last = -1;
    let stopped = 0;
    let frames = 0;
    while (g.phase !== "over" && g.phase !== "clear" && ++frames < 18000) {
      const at = tile(g.player);
      let input: Dir | undefined;
      if (g.phase === "play" && (at !== last || stopped > 12)) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const options = exits(at);
        input = options[(seed >>> 8) % options.length];
        last = at;
      }
      const px = g.player.x, py = g.player.y;
      const before = g.phase;
      step(g, input, true);
      if (before !== "play" || g.phase !== "play") {
        stopped = 0;
        last = -1;
      } else {
        stopped = g.player.x === px && g.player.y === py ? stopped + 1 : 0;
        if (stopped > 60) assert.fail(`player stuck on run ${run} at ${at}`);
      }
      if (g.score < 0 || g.score > ceiling || g.score % 10) assert.fail(`bad score on run ${run}`);
      for (let j = -1; j < g.crew.length; j++) {
        const c = g.crew[j];
        if (c && (c.status === "waiting" || c.status === "return")) {
          assert.equal(c.y >> 8, 15);
          assert.ok((c.x >> 8) >= 10 && (c.x >> 8) <= 17);
          stuck[j] = 0;
          continue;
        }
        if (c && before === "play" && g.phase === "play") {
          stuck[j] = tile(c) === lastCell[j] ? stuck[j] + 1 : 0;
          lastCell[j] = tile(c);
          if (stuck[j] > 30) assert.fail(`crew ${j} stuck in ${lastCell[j]} on run ${run}`);
        }
        const actor = j === -1 ? g.player : c;
        const { x, y } = actor;
        if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= W * 256 || y < 0 || y >= 31 * 256 ||
            rows[(y >> 8) * W + (x >> 8)] === "#") {
          assert.fail(`off floor: run ${run}, frame ${frames}, actor ${j}, position ${x}/${y}`);
        }
      }
    }
    assert.ok(frames < 18000, `shift ${run} stalled`);
    totalFrames += frames;
  }
  assert.ok(totalFrames > 1000 * 60);
});

const point = (x: number, y: number) => y * W + x;
const actor = (x: number, y: number, dir: Dir) => ({ x: 256 * x + 128, y: 256 * y + 128, dir });
function aims(g: Game) {
  return g.crew.map((_, i) => target(g, i));
}

test("Four jobs predict different paths, including an upward run around two bends", () => {
  const g = newGame();
  assert.deepEqual(aims(g), [START, point(12,22), point(12,24), START]);
  g.player = actor(1,4,"up");
  // The first junction is around the corner at the top of the west wing.
  assert.deepEqual(aims(g), [point(1,4), point(6,4), point(1,6), point(1,4)]);
  Object.assign(g.crew[3], actor(1,2,"down"));
  assert.equal(target(g,3), point(4,15));
  g.player = actor(26,3,"down");
  Object.assign(g.crew[3], actor(26,5,"up"));
  assert.equal(target(g,3), point(23,15));
  g.handoff = 1;
  g.left -= 46;
  assert.deepEqual(aims(g), [BONUS, point(4,15), point(23,15), DOOR]);
  g.left -= 46;
  assert.deepEqual(aims(g), [point(4,15), point(23,15), DOOR, BONUS]);
});

function tick(g: Game, frames: number) {
  for (let i = 0; i < frames; i++) step(g);
}
function running(level = 1) {
  const g = newGame(level);
  tick(g,70);
  assert.equal(g.phase, "play");
  return g;
}

test("Turning early cuts the corner, a late turn still registers and the bay wraps both ways", () => {
  const g = running();
  g.player = actor(9,22,"left");
  g.player.x += 96;
  step(g,"up");
  assert.deepEqual(g.player, { x: 9*256 + 128 + 62, y: 22*256 + 128 - 34, dir:"up" });
  g.player = actor(9,22,"left");
  g.player.x -= 64;
  step(g,"up");
  assert.equal(g.player.dir, "up");
  g.player = actor(0,15,"left");
  tick(g,4);
  assert.equal(tile(g.player), point(27,15));
  step(g,"right");
  assert.equal(tile(g.player), point(0,15));
});

test("Waiting crew leave on their own pickup or fallback clock, with both counters reset each life", () => {
  for (const level of [1,2,3,10,19,255]) {
    const { deadlines, releases } = rules(level);
    for (let i = 1; i <= 3; i++) {
      const g = running(level);
      assert.equal(g.crew[0].status,"active");
      g.clock = deadlines[i] - 2;
      step(g);
      assert.equal(g.crew[i].status,"waiting");
      step(g);
      assert.equal(g.crew[i].status,"active");
      assert.equal(g.collected, 0);

      const h = running(level);
      h.collected = releases[i] - 1;
      step(h);
      assert.equal(h.crew[i].status,"waiting");
      h.player = actor(1,1,"down");
      step(h);
      assert.equal(h.crew[i].status,"active");
      const left = h.left;
      Object.assign(h.crew[0], actor(1,1,"down"), {look:"down"});
      step(h);
      assert.equal(h.phase,"caught");
      assert.equal(h.lives,2);
      step(h, undefined, true);
      assert.equal(h.phase,"play");
      assert.equal(h.left,left);
      assert.equal(h.beans[point(1,1)],0);
      assert.equal(h.crew[i].status,"waiting");
      assert.equal(h.clock,0);
      assert.equal(h.collected,0);
      assert.equal(h.seed, newGame(level).seed);
    }
  }
});

test("Handoff and bonus waves count pickups exactly once, with the desk clock paused by coffee", () => {
  for (let wave = 1; wave < 6; wave++) {
    const g = running();
    g.left = TOTAL - wave * INTERVAL + 1;
    g.player = actor(1,1,"down");
    step(g);
    assert.equal(g.handoff,180);
    assert.ok(g.events.includes("handoff"));
    assert.equal(g.bonus, wave % 2 === 0 ? 525 : 0);
    step(g);
    assert.equal(g.handoff,179);
    assert.ok(!g.events.includes("handoff"));
    g.player = actor(13,18,"left");
    step(g);
    assert.equal(g.score, wave % 2 === 0 ? 210 : 10);
    assert.deepEqual(g.items, wave % 2 === 0 ? [0] : []);
    assert.equal(g.bonus,0);
    const direction = g.crew[0].dir;
    g.player = actor(1,3,"down");
    step(g);
    assert.notEqual(g.crew[0].dir,direction);
    assert.ok(g.crew.every(c => c.edible));
    assert.equal(g.coffee,450);
    assert.equal(g.bite,2);
    g.coffee = 1;
    step(g);
    assert.ok(g.crew.every(c => !c.edible));
    assert.equal(g.handoff,177);
    step(g);
    assert.equal(g.handoff,176);
  }
});

test("One cup allows a four-person chain, with shoes in motion through later score freezes", () => {
  const g = running();
  g.player = actor(1,3,"down");
  step(g);
  const expected = [150,300,450,600];
  for (const [i, points] of expected.entries()) {
    const c = g.crew[i];
    Object.assign(c, actor(1,3,"down"), {status:"active",look:"down"});
    step(g);
    assert.equal(g.phase,"gulp");
    assert.equal(g.timer,48);
    assert.equal(g.gulped,c.who);
    assert.equal(g.points,points);
    assert.equal(c.status,"shoes");
    const { coffee, clock } = g;
    const lead = tile(g.crew[0]);
    const eatenAt = tile(c);
    tick(g,48);
    assert.equal(g.phase,"play");
    assert.equal(g.coffee,coffee);
    assert.equal(g.clock,clock);
    assert.equal(tile(c),eatenAt);
    if (i === 1) assert.notEqual(tile(g.crew[0]),lead);
  }
  assert.equal(g.eaten,4);
  assert.equal(g.score,1560);
  g.player = actor(0,15,"up");
  tick(g,120);
  assert.equal(g.crew[0].status,"active");
  assert.equal(g.crew[0].edible,false);
});

test("Overtime is paid once, every scene runs for eight seconds and can be skipped", () => {
  for (const level of [2,5,9,13,17]) {
    const g = running(level);
    g.score = 11990;
    g.player = actor(1,1,"right");
    step(g);
    assert.equal(g.lives,4);
    assert.ok(g.events.includes("extra"));
    g.beans.fill(0);
    g.beans[point(2,1)] = 1;
    g.left = 1;
    g.player = actor(2,1,"right");
    step(g);
    assert.equal(g.lives,4);
    assert.equal(g.phase,"clear");
    tick(g,96);
    assert.equal(g.phase,"scene");
    assert.equal(g.timer,480);
    const skip = structuredClone(g);
    step(skip, undefined, true);
    assert.equal(skip.level, level+1);
    tick(g,479);
    assert.equal(g.phase,"scene");
    step(g);
    assert.equal(g.level,level+1);
    assert.equal(g.lives,4);
    assert.equal(g.score,12010);
    assert.equal(g.left,TOTAL);
  }
});

test("Charting outage prevents eastern pickups only on the final shift", () => {
  for (const level of [255,256]) {
    const g = running(level);
    g.player = actor(26,3,"up");
    step(g);
    assert.equal(g.left, level === 256 ? TOTAL : TOTAL - 1);
    assert.equal(g.score, level === 256 ? 0 : 60);
    g.player = actor(1,3,"up");
    step(g);
    assert.equal(g.score, level === 256 ? 60 : 120);
  }
  for (const level of [0,2.5,257]) assert.throws(() => newGame(level), RangeError);
});

test("Unreadable, out-of-bounds and internally inconsistent snapshots fail closed", () => {
  const g = running();
  for (const change of [
    {level:257}, {left:0}, {score:maxScore(1)+10}, {crew:[]}, {beans:[]},
    {score:1}, {lives:5}, {coffee:451}, {timer:-1}, {bite:3}, {queued:"diagonal"},
    {phase:"clear",level:256,left:0,beans:Array(rows.length).fill(0)},
    {coffee:3,combo:4,crew:g.crew.map(c => ({ ...c, edible:true }))},
    {player:actor(0,0,"down")}, {player:actor(-1,15,"left")}, {phase:"typo"},
  ]) {
    assert.equal(restore(JSON.stringify({ ...g, ...change })), null);
  }
});

test("No wall-facing idle refuge, including the bay and coffee stations", () => {
  for (const level of [1,3,10,19]) {
    for (let i = 0; i < rows.length; i++) {
      if (rows[i] === "#") continue;
      for (const dir of degrees) {
        if (nextTile(i, dir) !== -1) continue;
        const g = running(level);
        g.player = actor(i % W, Math.floor(i / W), dir);
        for (let frame = 0; frame < 1800 && g.phase !== "caught"; frame++) step(g);
        assert.equal(tile(g.player), i);
        assert.equal(g.phase, "caught", `idle refuge at level ${level}, cell ${i} facing ${dir}`);
      }
    }
  }
});

test("Both handoff roles have distinct, paired comebacks and a skippable three-second restart", () => {
  for (const role of ["nurse","doctor"] as const) {
    const set = lines[role];
    assert.ok(set.length >= 12);
    assert.equal(new Set(set).size, set.length);
    const responses = set.map((_, i) => comeback(role, i));
    assert.ok(responses.every(Boolean));
    assert.equal(new Set(responses).size, set.length);
    assert.equal(comeback(role, set.length), responses[0]);
    const g = running(2);
    const speaker = g.crew.find(c => c.who === role)!;
    Object.assign(speaker, g.player, { status:"active", look:g.player.dir });
    step(g);
    assert.equal(g.heldBy,role);
    assert.equal(g.phase,"caught");
    const paused = restore(JSON.stringify(g))!;
    assert.ok(paused);
    step(paused,undefined,true);
    assert.equal(paused.phase,"play");
    tick(g,150);
    assert.equal(g.phase,"caught");
    tick(g,30);
    assert.equal(g.phase,"play");
  }
  assert.ok(lines.doctor.includes("Why did you bring them here?"));
  assert.ok(lines.nurse.some(line => line.includes("ambulance driver")));
  assert.equal(comeback("fire",0),undefined);
});
