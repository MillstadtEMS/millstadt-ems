import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

// Exercise the actual shipped script without a DOM or a second copy of the rules.
const page = new URL("../../../public/games/pack-the-rig/index.html", import.meta.url);
const html = await readFile(page, "utf8");
const [, source] = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
const context = {};
runInNewContext(source + "\nglobalThis.Rig = Rig;", context);
const { items, create, move, rotate, step, drop, landing, interval } = context.Rig;

const occupied = { type: 0, id: -1 };
function place(g, type, x, y = 0) {
  g.active = { type, x, y, cells: structuredClone(items[type].cells), rotation: 0, id: -2 };
}
function positions(g) {
  const { cells, x, y } = g.active;
  return Array.from(cells, ([i, j]) => [x + i, y + j]).sort();
}

test("empty compartment, seven distinct supplies and four turns in open space", () => {
  const g = create();
  assert.equal(g.board.length, 16);
  assert.ok(g.board.every(row => row.length === 10 && row.every(cell => cell === null)));
  assert.deepEqual(Array.from(items, item => item.name.toLowerCase()),
    ["bandage roll", "gloves box", "splint", "trauma bag", "aed", "oxygen tank", "stretcher"]);
  const shapes = [[1,1,1], [2,1,2], [3,1,3], [4,2,2], [3,2,2], [6,2,3], [5,1,5]];
  for (const [type, shape] of shapes.entries()) {
    place(g, type, 3, 5);
    const start = positions(g);
    for (let turn = 0; turn < 4; turn++) {
      const xy = positions(g);
      const spans = [0, 1].map(axis => new Set(xy.map(pair => pair[axis])).size).sort();
      assert.deepEqual([new Set(xy.map(String)).size, ...spans], shape);
      rotate(g);
      if (turn === 0 && shape[1] !== shape[2]) assert.notDeepEqual(positions(g), start);
    }
    assert.deepEqual(positions(g), start);
  }
});

test("walls, stored items and a narrow shaft block illegal moves and turns", () => {
  const g = create();
  place(g, 0, 0, 5);
  move(g, -1);
  assert.equal(g.active.x, 0);
  move(g, 1);
  assert.equal(g.active.x, 1);
  g.board[5][2] = occupied;
  move(g, 1);
  assert.equal(g.active.x, 1);
  place(g, 6, 3, 5);
  rotate(g);
  const shaft = positions(g);
  assert.equal(new Set(shaft.map(([x]) => x)).size, 1);
  for (const row of g.board) row.fill(occupied);
  for (const [x, y] of shaft) g.board[y][x] = null;
  rotate(g);
  assert.deepEqual(positions(g), shaft);
});

test("gravity and immediate drop agree on the preview and honor the queued item", () => {
  for (const instant of [false, true]) {
    const g = create();
    place(g, 0, 9);
    move(g, 1);
    assert.equal(g.active.x, 9);
    g.board[12][9] = occupied;
    const expected = g.next;
    assert.equal(landing(g), 11);
    if (instant) drop(g);
    else {
      for (let y = 1; y <= 11; y++) {
        step(g);
        assert.equal(g.active.y, y);
      }
      step(g);
    }
    assert.equal(g.board[11][9].type, 0);
    assert.equal(g.board[12][9].id, -1);
    assert.equal(g.active.type, expected);
    assert.equal(g.rows, 0);
  }
});

test("two rows clear together, score and pull the supplies above them down", () => {
  const g = create();
  place(g, 3, 8);
  g.board[13][4] = occupied;
  for (const row of g.board.slice(14)) row.fill(occupied, 0, 8);
  drop(g);
  assert.equal(g.rows, 2);
  assert.ok(g.score > 0);
  assert.equal(g.board[15][4].id, -1);
  assert.equal(g.board.flat().filter(Boolean).length, 1);
});

test("speed changes every eight rows only in standard play", () => {
  for (const relaxed of [false, true]) {
    const g = create(relaxed);
    const initial = interval(g);
    for (let n = 1; n <= 16; n++) {
      const speed = interval(g);
      place(g, 0, 9);
      g.board[15].fill(occupied, 0, 9);
      drop(g);
      assert.equal(g.rows, n);
      if (!relaxed) assert.equal(g.level, 1 + Math.floor(n / 8));
      if (relaxed) assert.equal(interval(g), initial);
      else if (n % 8) assert.equal(interval(g), speed);
      else assert.ok(interval(g) > 0 && interval(g) < speed);
    }
  }
});

test("blocked entry ends the game and subsequent inputs cannot change it", () => {
  const g = create();
  place(g, 0, 0, 8);
  g.board[0].fill(occupied, 1);
  drop(g);
  assert.equal(g.over, true);
  const final = JSON.stringify(g);
  for (const action of [move, rotate, step, drop]) action(g, 1);
  assert.equal(JSON.stringify(g), final);
});

test("each shuffled bag deals all seven supplies before refilling", () => {
  const g = create(false, () => 0.25);
  for (let bag = 0; bag < 4; bag++) {
    const seen = [];
    for (let i = 0; i < items.length; i++) {
      seen.push(g.active.type);
      drop(g);
      for (const row of g.board) row.fill(null);
    }
    assert.deepEqual(seen.sort(), [0, 1, 2, 3, 4, 5, 6]);
  }
});

test("mixed play conserves cells through rotations, collisions and row clears", () => {
  let seed = 39;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let g = create(false, random);
  for (let n = 0; n < 500; n++) {
    if (g.over) g = create(false, random);
    const before = g.board.flat().filter(Boolean).length + 10 * g.rows;
    const size = items[g.active.type].cells.length;
    for (let i = 0; i < n % 4; i++) rotate(g);
    const dx = Math.floor(random() * 15) - 7;
    for (let i = 0; i < Math.abs(dx); i++) move(g, Math.sign(dx));
    rotate(g);
    for (const [x, y] of positions(g)) assert.equal(g.board[y]?.[x], null);
    drop(g);
    assert.equal(g.board.flat().filter(Boolean).length + 10 * g.rows, before + size);
  }
});

test("the embedded fleet photo, EMS logo and both arcade typefaces match site originals", async () => {
  const matches = [...html.matchAll(/data:(?:font\/woff2|image\/(?:png|webp));base64,([A-Za-z0-9+/=]+)/g)];
  const originals = [
    "../../images/millstadt-ems/logo.png",
    "../../images/millstadt-ems/medic-3935.webp",
    "../first-response-cup/racing-sans-one-latin-400-normal.woff2",
    "../first-response-cup/barlow-condensed-latin-800-normal.woff2",
  ];
  assert.equal(matches.length, originals.length);
  for (const name of originals) {
    const bytes = await readFile(new URL(name, page));
    assert.ok(matches.some(([, data]) => bytes.equals(Buffer.from(data, "base64"))), name);
  }
});

test("standalone page restricts inline code, has no data calls and uses verified links", async () => {
  const { createHash } = await import("node:crypto");
  const [, policy] = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.match(policy, /default-src 'none'/);
  for (const tag of ["script", "style"]) {
    const blocks = [...html.matchAll(new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)</" + tag + ">", "g"))];
    assert.equal(blocks.length, 2);
    const hashes = blocks.map(([, content]) =>
      "'sha256-" + createHash("sha256").update(content).digest("base64") + "'");
    assert.ok(policy.split("; ").includes(tag + "-src " + hashes.join(" ")));
  }
  assert.doesNotMatch(html, /\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon|indexedDB|sessionStorage|serviceWorker)\b|document\.cookie|tel:|unsafe-inline|unsafe-eval/i);
  assert.equal(html.match(/localStorage\./g)?.length, 2);
  assert.deepEqual([...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m => m[1]), [
    "https://www.millstadtems.org/games",
    "https://www.millstadtems.org/forms/education-request",
  ]);
  assert.ok(html.replace(/<[^>]+>/g, "").includes("This is a game. For a real emergency, call 911."));
});
