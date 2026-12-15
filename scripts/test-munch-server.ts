import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import * as validation from "../lib/games/medic-munch/validation";
import { cast, maxScore, LAST_LEVEL } from "../lib/games/medic-munch/rules";

test("weekly rollovers are Monday midnight Central, even on DST transition Sundays", () => {
  for (const [instant, expected] of [
    ["2026-03-09T04:59:59Z", "2026-03-02T06:00:00.000Z"],
    ["2026-03-09T05:00:00Z", "2026-03-09T05:00:00.000Z"],
    ["2026-11-02T05:59:59Z", "2026-10-26T05:00:00.000Z"],
    ["2026-11-02T06:00:00Z", "2026-11-02T06:00:00.000Z"],
    ["2027-01-01T08:30:00Z", "2026-12-28T06:00:00.000Z"],
  ]) assert.equal(validation.mondayCentral(new Date(instant)).toISOString(), expected);
});

const run = { runId: randomUUID(), score: 50, level: 1, heldBy: "nurse", eaten: 0, durationMs: 60420 };
test("summary bounds at all 256 levels, including the partial final floor", () => {
  for (let level = 1; level <= LAST_LEVEL; level++) {
    const eaten = level * 16 - (level === LAST_LEVEL ? 8 : 0);
    const valid = { ...run, level, heldBy: cast(level)[0], score: maxScore(level), eaten };
    assert.ok(validation.summary(valid));
    assert.ok(validation.summary({ ...valid, heldBy: cast(level, true)[1] }));
    assert.equal(validation.summary({ ...valid, score: valid.score + 10 }), null);
    assert.equal(validation.summary({ ...valid, eaten: eaten - 1 }), null);
    assert.equal(validation.summary({ ...valid, eaten: eaten + 1 }), null);
  }
});

test("invalid, malformed or impossible device records never appear on the board", () => {
  for (const patch of [
    { level: "1" }, { level: 1.5 }, { level: 0 }, { level: 257 }, { level: 2 }, { level: null },
    { score: maxScore(1) + 10 }, { score: 51 }, { score: 10.5 }, { score: -10 }, { score: "100" },
    { score: null }, { heldBy: "dog" }, { heldBy: "html" }, { eaten: 1 },
    { durationMs: -1 }, { runId: "" },
  ]) assert.equal(validation.summary({ ...run, ...patch }), null, JSON.stringify(patch));
  assert.equal(validation.summary(null), null);
  assert.deepEqual(validation.summary({ ...run, name: "free text", notes: "discard" }), run);
});

test("scores stay on the public cabinet with no staff sign-in, API, or database", () => {
  for (const path of [
    "app/api/lounge/games/medic-munch", "app/api/games/medic-munch",
    "app/lounge/games/medic-munch", "lib/lounge/games/medic-munch",
  ]) assert.equal(existsSync(path), false, path);
  for (const dir of ["components/games/medic-munch", "lib/games/medic-munch"]) {
    for (const filename of readdirSync(dir).filter(file => /\.tsx?$/.test(file))) {
      const code = readFileSync(join(dir, filename), "utf8");
      assert.doesNotMatch(code, /fetch\s*\(|sendBeacon|XMLHttpRequest|\/api\/|\/lounge\/|currentEmployee|LoungeShell|\/lib\/(?:db|neon)/, filename);
    }
  }
});
