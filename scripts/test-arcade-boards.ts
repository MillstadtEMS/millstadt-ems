import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { NextRequest } from "next/server";
import { GET, POST } from "../app/api/game-scores/route";
import { GET as adminGet, POST as adminPost } from "../app/api/admin/game-scores/route";
import { boardCopy } from "../lib/ems-arcade/board-copy";
import { memoryBoard, onProduction, type Store } from "../lib/ems-arcade/board-store";
import {
  moderate, pruneBoard, readBoard, readQueue, saveVerified, validAction,
} from "../lib/ems-arcade/board-service";
import { aliasFor, isAlias } from "../lib/ems-arcade/names";
import { replay } from "../lib/ems-arcade/replay";
import { RULES, seedFor, weekKey, type EpiRun, type Run } from "../lib/ems-arcade/rules";

import { ENGINE_VERSION, SCORE, STREETS } from "../lib/epi-route/config";
import { MAX_TAPE, PEOPLE, RUN_TICKS } from "../lib/epi-route/replay";
import { createStand } from "../lib/ems-arcade/sim/stand";
import { severityOf } from "../lib/epi-route/clinical";
import { createRun, nextTarget, send, step } from "../lib/epi-route/engine";

const game = "scene-safe";
const staff = "fictional-reviewer";
function trace(): Run {
  return { game, aim: 40, runId: randomUUID(), week: weekKey(), rules: RULES,
    taps: [{ step: 95, side: 1, input: "key" }] };
}

const origin = "https://arcade.invalid";
const url = origin + "/api/game-scores?game=scene-safe";
function post(input: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(url, { method: "POST", body: JSON.stringify(input),
    headers: { origin, "content-type": "application/json", ...headers } });
}

// Invoke route functions directly, never fetch. No credentials or DB mocks.
// Explicitly refuse to run outside the isolated node:test worker.
async function isolated(store: Store, check: () => Promise<void>) {
  assert.ok(process.env.NODE_TEST_CONTEXT && !onProduction());
  const old = globalThis.__millstadtArcadeStore;
  globalThis.__millstadtArcadeStore = store;
  try { await check(); } finally { globalThis.__millstadtArcadeStore = old; }
}

test("direct score API rejects forged, oversized, changed and copied requests", async () => {
  const { store, scores } = memoryBoard();
  await isolated(store, async () => {
    const run = trace();
    const name = "Dana";
    assert.equal((await POST(post({ run, name }, { origin: "https://elsewhere.invalid" }))).status, 403);
    assert.equal((await POST(post({ run, name }, { "content-type": "text/plain" }))).status, 415);
    assert.equal((await POST(post({ run, name }, { "content-length": "300000" }))).status, 413);
    assert.equal((await POST(post({ name: "A".repeat(100000), run }))).status, 413);
    assert.equal((await POST(post({ name: "Two Names", run }))).status, 400);
    assert.equal((await POST(post({ name, run, score: 100000 }))).status, 400);
    assert.equal((await POST(post({ name, run: { ...run, score: 100000 } }))).status, 400);
    assert.equal((await POST(post({ name, run: { ...run, aim: 100 } }))).status, 400);
    assert.equal((await POST(post({ name, run: { ...run, taps: [{ ...run.taps[0], step: 1e9 }] } }))).status, 400);
    assert.equal((await POST(post({ name, run: { ...run, week: "2000-01-03" } }))).status, 409);
    const old = await POST(post({ name, run: { ...run, rules: RULES - 1 } }));
    assert.equal((await old.json()).error, boardCopy.update);
    assert.equal(scores.size, 0);
    const result = await POST(post({ name, run }));
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { name: "DANA", score: replay(run), pending: false, held: false });
    assert.equal((await POST(post({ name: "Ava", run }))).status, 409);
    assert.equal((await POST(post({ name, run: { ...run, aim: 45 } }))).status, 409);
    assert.equal(scores.size, 1);
    const response = await GET(new NextRequest(url));
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
    const board = await response.json();
    assert.equal(isAlias(board.suggestion), true);
    assert.deepEqual(board.week, [{ name: "DANA", score: replay(run) }]);
    assert.ok(!JSON.stringify(board).includes(run.runId));
    assert.equal((await GET(new NextRequest(url + "-extra"))).status, 400);
  });
});

test("admin endpoints never accept a forged local role or anonymous direct request", async () => {
  for (const suffix of ["", "?count=1"]) {
    const req = new NextRequest(origin + "/api/admin/game-scores" + suffix);
    assert.equal((await adminGet(req)).status, 401);
  }
  for (const kind of ["name", "score"]) {
    const remove = { action: "remove", id: randomUUID(), kind };
    assert.equal((await adminPost(post(remove))).status, 401);
    assert.ok(validAction(remove));
    assert.equal(validAction({ ...remove, name: "Dana" }), false);
    assert.equal(validAction({ ...remove, kind: "switch" }), false);
    assert.equal(validAction({ ...remove, id: "bad" }), false);
  }
  assert.equal((await adminPost(post({ action: "switch", typed: true }, { "x-admin": "true" }))).status, 401);
  assert.equal(validAction({ action: "approve", id: randomUUID(), kind: "name", name: "Dana" }), false);
  assert.equal(validAction({ action: "switch", typed: "false" }), false);
  assert.equal(validAction({ action: "hide", kind: "score", id: randomUUID() }), true);
});

test("durability errors never report success or expose inputs", async t => {
  const broken = async (): Promise<never> => { throw new Error("Unpublished spelling"); };
  const { store } = memoryBoard();
  const logger = t.mock.method(console, "error", () => undefined);
  await isolated({ ...store, save: broken, page: broken }, async () => {
    const read = await GET(new NextRequest(url));
    assert.equal(read.status, 503);
    assert.deepEqual(await read.json(), { error: boardCopy.unavailable });
  });
  await isolated({ ...store, save: broken }, async () => {
    const write = await POST(post({ run: trace(), name: "Dana" }));
    assert.equal(write.status, 503);
    assert.deepEqual(await write.json(), { error: boardCopy.unavailable });
  });
  assert.equal(logger.mock.callCount(), 0);
});

test("reserved, rejected and unfamiliar names have identical public responses", async t => {
  const run = trace();
  const logger = t.mock.method(console, "error", () => undefined);
  const responses: unknown[] = [];
  for (const name of ["Admin", "Tit-us", "Zinaria"]) {
    const { store, scores, audit, names } = memoryBoard();
    await isolated(store, async () => {
      const result = await POST(post({ name, run }));
      assert.equal(result.status, 200);
      const answer = await result.json();
      assert.ok(answer.pending && isAlias(answer.name));
      responses.push(answer);
      const publicData = await (await GET(new NextRequest(url))).text();
      assert.ok(!publicData.toLowerCase().includes(name.toLowerCase()));
      const { queue } = await readQueue(store);
      if (name === "Zinaria") assert.equal(queue[0].name, "ZINARIA");
      else {
        assert.equal(names.size, 0);
        assert.equal(queue.length, 0);
        assert.ok(!JSON.stringify([[...scores], audit]).toLowerCase().includes(name.toLowerCase()));
      }
    });
  }
  assert.deepEqual(responses[0], responses[1]);
  assert.deepEqual(responses[1], responses[2]);
  assert.equal(logger.mock.callCount(), 0);
});

test("ranks unique names, orders ties, paginates repeated scores, refreshes weekly", async () => {
  const { store, scores } = memoryBoard();
  for (let i = 1; i <= 34; i++) await saveVerified(trace(), "Dana", 100 + i, store);
  await saveVerified(trace(), "Ava", 134, store);
  await saveVerified(trace(), "Ali", 1, store);
  await assert.rejects(saveVerified(trace(), "Dána", 130, store), /DANA already has 134/);
  let board = await readBoard(game, store);
  assert.deepEqual(board.week.map(({ name }) => name), ["DANA", "AVA", "ALI"]);
  for (const row of scores.values()) row.when = new Date("2000-01-01");
  await saveVerified(trace(), "Dana", 30, store);
  board = await readBoard(game, store);
  assert.deepEqual(board.week, [{ name: "DANA", score: 30 }]);
  assert.equal(board.all[0].score, 134);
  assert.equal((await readBoard("stand-clear", store)).all.length, 0);
  await pruneBoard(store);
  assert.equal(scores.size, 4);
  assert.deepEqual((await readBoard(game, store)).all, board.all);
  assert.deepEqual((await readBoard(game, store)).week, board.week);
});

test("only a qualifying waiting entry is reviewable, late ties lose", async () => {
  const { store, scores, names, spent } = memoryBoard();
  const waiting = trace();
  await saveVerified(waiting, "Zinaria", 1, store);
  for (const name of ["Dana","Ava","Alex","Alice","Aaron","Ben","Amelia","Amy","Aiden","Abby"]) {
    await saveVerified(trace(), name, 5, store);
  }
  assert.equal((await readQueue(store)).queue.length, 0);
  assert.equal((await readBoard(game, store)).week.length, 10);
  await assert.rejects(saveVerified(trace(), "Brenda", 5, store), /top ten/);
  await assert.rejects(moderate(staff, { action: "approve", id: waiting.runId, kind: "name" }, store), /entry changed/);
  await pruneBoard(store);
  assert.equal(scores.size, 10);
  assert.equal(spent.size, 1);
  assert.ok(!JSON.stringify([...names.values()]).includes("ZINARIA"));
  await assert.rejects(saveVerified(waiting, "Dana", 10, store), /on file/);
  spent.set(waiting.runId, "2000-01-03");
  await pruneBoard(store);
  assert.equal(spent.size, 0);
});

test("approval is shared, hide purges the proposed text, Undo is per actor and single use", async () => {
  const { store, names, audit, settings } = memoryBoard();
  const run = trace();
  const original = await saveVerified(run, "Zinaria", 88, store);
  const id = run.runId;
  const approval = await moderate(staff, { action: "approve", id, kind: "name" }, store);
  assert.ok(approval.undo);
  assert.equal((await readBoard(game, store)).all[0].name, "ZINARIA");
  const other = await saveVerified({ ...trace(), game: "stand-clear" }, "Zinaria", 9, store);
  assert.equal(other.pending, false);
  assert.equal(other.name, "ZINARIA");
  await assert.rejects(moderate("other", { action: "undo", token: approval.undo }, store));
  await moderate(staff, { action: "undo", token: approval.undo }, store);
  await assert.rejects(moderate(staff, { action: "undo", token: approval.undo }, store));
  const hide = await moderate(staff, { action: "hide", id, kind: "name" }, store);
  assert.ok(hide.undo);
  assert.equal((await readQueue(store)).queue.length, 0);
  assert.equal((await readBoard(game, store)).all[0].name, original.name);
  assert.ok(!JSON.stringify([...names.values()]).includes("ZINARIA"));
  await moderate(staff, { action: "undo", token: hide.undo }, store);
  assert.equal((await readQueue(store)).queue.length, 1);
  const off = await moderate(staff, { action: "switch", typed: false }, store);
  assert.ok(off.undo);
  assert.equal((await readQueue(store)).queue.length, 0);
  const alias = await saveVerified(trace(), "Dana", 91, store);
  assert.ok(isAlias(alias.name));
  await moderate(staff, { action: "undo", token: off.undo }, store);
  assert.equal(audit.length, 6);
  assert.ok(!JSON.stringify(audit).includes("ZINARIA"));
  Reflect.deleteProperty(settings, "typed");
  assert.equal((await readBoard(game, store)).typed, false);
});

test("every read checks the spelling even against a previously trusted row", async () => {
  const { store, names, scores } = memoryBoard();
  const run = trace();
  await saveVerified(run, "Dana", 5, store);
  const digest = createHash("sha256").update("ADMIN").digest("hex");
  names.set(digest, { decision: "approved", display: "ADMIN", undo: null });
  scores.get(run.runId)!.digest = digest;
  assert.ok(isAlias((await readBoard(game, store)).all[0].name));
});

test("outliers wait for review and cannot publish a proposed name with a score decision", async () => {
  const { store } = memoryBoard();
  const run = trace();
  const posted = await saveVerified(run, "Zinaria", 45_001, store);
  assert.equal(posted.held, true);
  assert.equal((await readBoard(game, store)).all.length, 0);
  const [{ id, kind, name }] = (await readQueue(store)).queue;
  assert.equal(kind, "score");
  assert.ok(isAlias(name));
  const accepted = await moderate(staff, { action: "approve", kind, id }, store);
  assert.ok(accepted.undo);
  assert.equal((await readQueue(store)).queue[0].kind, "name");
  assert.ok(isAlias((await readBoard(game, store)).all[0].name));
  await moderate(staff, { action: "undo", token: accepted.undo }, store);
  assert.equal((await readBoard(game, store)).all.length, 0);
  await moderate(staff, { action: "hide", kind, id }, store);
  assert.equal((await readQueue(store)).queue.length, 0);
});

test("simultaneous claims of the same run have exactly one winner", async () => {
  const { store } = memoryBoard();
  const run = trace();
  const requests = await Promise.allSettled(["Dana", "Ava"].map(name => saveVerified(run, name, 88, store)));
  assert.equal(requests.filter(x => x.status === "fulfilled").length, 1);
  assert.equal((await readBoard(game, store)).week.length, 1);
});

test("classroom limit allows forty submissions and returns Retry-After", async () => {
  const { store } = memoryBoard();
  await isolated(store, async () => {
    const run = trace();
    const submit = () => POST(post({ run, name: "Dana" }, { "x-real-ip": "192.0.2.104" }));
    assert.equal((await submit()).status, 200);
    for (let i = 1; i < 40; i++) assert.equal((await submit()).status, 409);
    const result = await submit();
    assert.equal(result.status, 429);
    assert.ok(Number(result.headers.get("retry-after")) > 0);
  });
});

function routeTrace() {
  const run: EpiRun = {
    game: "epi-route", rules: ENGINE_VERSION, runId: randomUUID(), week: weekKey(), tape: [],
  };
  const state = createRun(seedFor(run));
  let throws = 0;
  for (let t = 0; t < 30000 && state.phase !== "done"; t++) {
    const person = nextTarget(state);
    if (throws < 6 && person && severityOf(person.condition)) {
      send(state, "throw", person.id);
      throws++;
    }
    step(state);
  }
  assert.equal(state.phase, "done");
  assert.ok(state.tape.length && state.score > 0);
  run.tape = state.tape;
  return { run, score: state.score };
}

test("route scores are reconstructed from the weekly seed and input tape only", async () => {
  const { store, scores } = memoryBoard();
  await isolated(store, async () => {
    const { run, score } = routeTrace();
    const name = "Dana";
    assert.equal(replay(run), score);
    for (const bad of [
      { ...run, score }, { ...run, seed: 10 }, { ...run, taps: [] }, { ...run, tape: {} },
      { ...run, tape: [0, "0", 1] }, { ...run, tape: [0, [0], 1] }, { ...run, tape: [0, 1, PEOPLE] },
      { ...run, tape: [0, 1, { toString: null }] }, { ...run, tape: [0, 1, -1] }, { ...run, tape: [0, 0, 0] }, { ...run, tape: [0, 0, 2] },
      { ...run, tape: Array(MAX_TAPE / 3 + 1).fill([1, 0, 1]).flat() },
      { ...run, tape: [1, 2] }, { ...run, tape: [2, 100, 0] }, { ...run, tape: [0, 0, null] },
      { ...run, tape: [-1, 0, 1] }, { ...run, tape: [RUN_TICKS, 0, 1] }, { ...run, runId: "bad" },
      { ...run, game: "toString" }, { ...run, game: "stand-clear", rules: RULES },
    ]) {
      assert.equal((await POST(post({ run: bad, name }))).status, 400);
    }
    for (const stale of [{ ...run, rules: -1 }, { ...run, week: "2000-01-03" }]) {
      assert.equal((await POST(post({ run: stale, name }))).status, 409);
    }
    assert.equal((await POST(post({ run, name, score }))).status, 400);
    assert.equal((await POST(post({ run, name: "Anne-Marie" }))).status, 400);
    assert.equal(scores.size, 0);
    const response = await POST(post({ run, name }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { score, name: "DANA", pending: false, held: false });
    assert.equal((await POST(post({ run, name: "Ava" }))).status, 409);
    const endpoint = new NextRequest(origin + "/api/game-scores?game=epi-route");
    const board = await (await GET(endpoint)).json();
    assert.deepEqual(board.week, [{ score, name: "DANA" }]);
    assert.deepEqual(board.all, board.week);
    assert.equal((await readBoard("scene-safe", store)).all.length, 0);
    await pruneBoard(store);
    const saved = scores.get(run.runId);
    assert.ok(saved);
    for (const key of ["ip", "email", "playerId", "tape", "seed"]) assert.ok(!(key in saved));
  });
});

test("the route shares aliases and the staff queue, including withheld names and score review", async () => {
  const { run, score } = routeTrace();
  let original: unknown;
  for (const name of ["EMS", "Medic", "Chief", "Police", "Zinaria"]) {
    const { store, names } = memoryBoard();
    await isolated(store, async () => {
      const response = await POST(post({ run, name }));
      assert.equal(response.status, 200);
      const receipt = await response.json();
      assert.ok(receipt.pending && isAlias(receipt.name));
      original ??= receipt;
      assert.deepEqual(receipt, original);
      const entries = (await readQueue(store)).queue;
      if (name !== "Zinaria") {
        assert.equal(names.size, 0);
        assert.equal(entries.length, 0);
        return;
      }
      assert.deepEqual(entries, [{ game: "epi-route", name: "ZINARIA", id: run.runId, kind: "name", score }]);
      await moderate(staff, { action: "approve", id: run.runId, kind: "name" }, store);
      assert.equal((await readBoard(run.game, store)).week[0].name, "ZINARIA");
      assert.equal((await saveVerified(trace(), name, 50, store)).name, "ZINARIA");
    });
  }
  const { store } = memoryBoard();
  const held = await saveVerified(run, "Dana", 23_720, store);
  assert.ok(held.held);
  assert.equal((await readBoard(run.game, store)).all.length, 0);
  assert.equal((await readQueue(store)).queue[0].game, "epi-route");
});

test("the route reserves the fallback behind a typed name even before staff switch to aliases", async () => {
  const { store, scores } = memoryBoard();
  const { run, score } = routeTrace();
  const next = { ...run, runId: randomUUID() };
  await saveVerified(run, "Dana", score, store);
  const reserved = aliasFor(next.runId + "/0");
  scores.get(run.runId)!.alias = reserved;
  const second = await saveVerified(next, "Zinaria", score, store);
  assert.notEqual(second.name, reserved);
  await moderate(staff, { action: "switch", typed: false }, store);
  const board = await readBoard(run.game, store);
  assert.deepEqual(board.week.map(row => row.name), [reserved, second.name]);
});

test("Stand Clear scores only replayed saves, never practice or caller-supplied points", async () => {
  const { store, scores } = memoryBoard();
  const run: Run = { ...trace(), game: "stand-clear", aim: 0, taps: [] };
  const target = createStand(seedFor(run)).targets[0];
  run.taps.push({ input: "touch", side: target.side, step: target.at + 7 });
  const name = aliasFor(run.runId);
  await isolated(store, async () => {
    for (const extra of [{ practice: true }, { expert: true }, { score: 12 }, { aim: 40 }]) {
      assert.equal((await POST(post({ run: { ...run, ...extra }, name }))).status, 400);
    }
    assert.equal(scores.size, 0);
    const response = await POST(post({ run, name }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { name, score: 1, pending: false, held: false });
    assert.deepEqual((await readBoard(run.game, store)).week, [{ name, score: 1 }]);
    assert.equal((await readBoard(game, store)).week.length, 0);
  });
});

test("waiting spelling keeps the first alias and only its best run is reviewable", async () => {
  const { store } = memoryBoard();
  const first = trace();
  const posted = await saveVerified(first, "Zinaria", 100, store);
  assert.ok(posted.pending && isAlias(posted.name));
  let best = first;
  for (let score = 101; score <= 113; score++) {
    best = trace();
    const next = await saveVerified(best, "zinaria", score, store);
    assert.equal(next.name, posted.name);
    assert.ok(next.pending);
  }
  await assert.rejects(saveVerified(trace(), "Zinaria", 113, store));
  const board = await readBoard(game, store);
  assert.deepEqual(board.week, [{ name: posted.name, score: 113 }]);
  assert.deepEqual(board.all, board.week);
  const { queue, listed } = await readQueue(store);
  assert.deepEqual(queue, [{ id: best.runId, game, kind: "name", name: "ZINARIA", score: 113 }]);
  assert.equal(listed.length, 1);
  assert.equal(listed[0].id, best.runId);
  assert.equal(listed[0].canRemoveName, false);
  await assert.rejects(moderate(staff, { action: "approve", kind: "name", id: first.runId }, store));
  await moderate(staff, { action: "approve", kind: "name", id: best.runId }, store);
  assert.deepEqual((await readBoard(game, store)).week, [{ name: "ZINARIA", score: 113 }]);
});

test("turning names off before cleanup preserves distinct people behind older aliases", async () => {
  const { store, scores } = memoryBoard();
  for (const name of ["Ava", "Alex", "Alice", "Aaron", "Ben", "Amelia", "Amy", "Aiden", "Abby"]) {
    await saveVerified(trace(), name, 50, store);
  }
  for (let n = 1; n <= 36; n++) {
    const run = trace();
    await saveVerified(run, "Dana", 100 + n, store);
    // Earlier releases assigned a fresh alias to every score.
    scores.get(run.runId)!.alias = aliasFor("legacy-" + n);
  }
  const before = await readBoard(game, store);
  assert.equal(before.week.length, 10);
  await moderate(staff, { action: "switch", typed: false }, store);
  const off = await readBoard(game, store);
  assert.equal(off.week.length, 10);
  assert.ok(off.week.every(row => isAlias(row.name)));
  assert.deepEqual(off.week.map(r => r.score), before.week.map(r => r.score));
  assert.ok((await readQueue(store)).listed.every(row => !row.canRemoveName));
  await pruneBoard(store);
  assert.equal(scores.size, 10);
  await moderate(staff, { action: "switch", typed: true }, store);
  const after = await readBoard(game, store);
  assert.deepEqual(after.all, before.all);
  assert.deepEqual(after.week, before.week);
});

test("a removed spelling disappears across games, remains suppressed, and cannot be restored by old Undo", async () => {
  for (const name of ["Zinaria", "Dana"]) {
    const { store, names, audit } = memoryBoard();
    const run = trace();
    const id = run.runId;
    const posted = await saveVerified(run, name, 123, store);
    const approval = posted.pending ? await moderate(staff, { action: "approve", kind: "name", id }, store) : null;
    await saveVerified({ ...trace(), game: "stand-clear" }, name, 8, store);
    const visible = (await readQueue(store)).listed;
    assert.equal(visible.length, 2);
    assert.ok(visible.every(row => row.canRemoveName && row.week && row.all && row.name === name.toUpperCase()));
    const result = await moderate(staff, { action: "remove", kind: "name", id }, store);
    assert.equal(result.undo, null);
    if (approval?.undo) await assert.rejects(moderate(staff, { action: "undo", token: approval.undo }, store));
    await assert.rejects(moderate(staff, { action: "remove", kind: "name", id }, store));
    for (const target of [game, "stand-clear"] as const) {
      const rows = (await readBoard(target, store)).week;
      assert.equal(rows.length, 1);
      assert.ok(isAlias(rows[0].name));
    }
    await pruneBoard(store);
    const next = await saveVerified(trace(), name.toLowerCase(), 456, store);
    assert.ok(isAlias(next.name));
    assert.deepEqual((await readQueue(store)).queue, []);
    assert.ok(!JSON.stringify([[...names.values()], audit]).includes(name.toUpperCase()));
  }
});

test("staff can remove a posted score long after approval without blocking its name", async t => {
  const { store } = memoryBoard();
  const run = trace();
  const id = run.runId;
  await saveVerified(run, "Dana", 50_000, store);
  const { undo } = await moderate(staff, { action: "approve", kind: "score", id }, store);
  assert.ok(undo);
  const future = Date.now() + 301_000;
  t.mock.method(Date, "now", () => future);
  await assert.rejects(moderate(staff, { action: "undo", token: undo }, store));
  assert.equal((await readQueue(store)).listed[0].id, id);
  const removal = await moderate(staff, { action: "remove", kind: "score", id }, store);
  assert.equal(removal.undo, null);
  await assert.rejects(moderate(staff, { action: "remove", kind: "score", id }, store));
  assert.deepEqual((await readQueue(store)).listed, []);
  const board = await readBoard(game, store);
  assert.deepEqual([board.week, board.all], [[], []]);
  assert.equal((await saveVerified(trace(), "Dana", 42, store)).name, "DANA");
  await pruneBoard(store);
  await assert.rejects(saveVerified(run, "Dana", 50_000, store));
});

test("older game rules cannot occupy a spot or appear in the current review list", async () => {
  const { store, scores } = memoryBoard();
  for (const target of [game, "stand-clear", "epi-route"] as const) {
    const run = target === "epi-route" ? routeTrace().run : { ...trace(), game: target };
    for (const score of [150, 50_000]) {
      const previous = { ...run, runId: randomUUID() };
      await saveVerified(previous, "Zinaria", score, store);
      const row = scores.get(previous.runId)!;
      assert.equal(row.rules, run.rules);
      row.rules--;
    }
    await saveVerified(run, "Ava", 11, store);
    const board = await readBoard(target, store);
    assert.deepEqual(board.all, [{ name: "AVA", score: 11 }]);
    assert.deepEqual(board.week, board.all);
  }
  const { listed, queue } = await readQueue(store);
  assert.equal(listed.length, 3);
  assert.deepEqual(queue, []);
});

test("staff review uses the current game thresholds and Epi Route scoring ceiling", async () => {
  const { store } = memoryBoard();
  let ceiling = STREETS.length * SCORE.cleanStreet;
  let streak = 0;
  for (const id of STREETS.flatMap(plan => plan.people.flat())) {
    const tier = severityOf(id);
    if (tier === 0) {
      ceiling += SCORE.goodCall;
      continue;
    }
    const base = SCORE.severity[tier];
    ceiling += base + Math.round(base * SCORE.sooner / 5) * 5 + Math.min(streak++ * SCORE.streakStep, SCORE.streakMax);
  }
  assert.equal(ceiling, 23_720, "review the score limits if the route changes");
  for (const [run, cap] of [
    [trace(), 45_000], [{ ...trace(), game: "stand-clear" }, 300], [routeTrace().run, 23_675],
  ] as const) {
    assert.equal((await saveVerified(run, "Dana", cap, store)).held, false);
    assert.equal((await saveVerified({ ...run, runId: randomUUID() }, "Ava", cap + 1, store)).held, true);
  }
  assert.equal((await readQueue(store)).queue.length, 3);
});
