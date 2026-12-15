// Optional PostgreSQL integration test. From the repository root:
//   dir=$(mktemp -d)
//   npm install --ignore-scripts --no-save --prefix "$dir" @electric-sql/pglite@0.3.16
//   NODE_PATH="$dir/node_modules" node --import tsx --test scripts/test-arcade-board-sql.cjs
// Only a new in-memory database is used. No DATABASE_URL, network client, credentials or release flags.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const test = require("node:test");
const { createSqlBoard, onProduction } = require("../lib/ems-arcade/board-store.ts");
const { saveVerified, readBoard, readQueue, moderate, pruneBoard } = require("../lib/ems-arcade/board-service.ts");
const { isAlias, aliasFor } = require("../lib/ems-arcade/names/index.ts");
const { rulesFor, weekKey } = require("../lib/ems-arcade/rules.ts");

// The adapter defers execution until await or transaction, as Neon does.
// Pass all interpolated values to Postgres as bound parameters.
function bind(pg) {
  function sql(parts, ...args) {
    const text = parts.reduce((str, part, i) => str + "$" + i + part);
    const run = async client => (await client.query(text, args)).rows;
    return { run, then: (yes, no) => run(pg).then(yes, no) };
  }
  sql.transaction = statements => pg.transaction(async tx => {
    const rows = [];
    for (const statement of statements) rows.push(await statement.run(tx));
    return rows;
  });
  return sql;
}

const staff = "test-reviewer";
const scene = "scene-safe";
function run(game = scene) {
  return { game, runId: randomUUID(), rules: rulesFor(game), week: weekKey() };
}

test("game score SQL on a disposable in-memory PostgreSQL database", async t => {
  assert.ok(process.env.NODE_TEST_CONTEXT && !onProduction());
  let modulePath;
  try {
    modulePath = require.resolve("@electric-sql/pglite");
  } catch {
    return t.skip("Install the optional test-only PGlite dependency as described at the top of this file.");
  }
  const { PGlite } = require(modulePath);
  const pg = new PGlite();
  t.after(() => pg.close());
  const sql = bind(pg);
  const original = createSqlBoard(sql);
  assert.deepEqual(await original.state(), { typed: false, revision: 0 });
  const old = run();
  const stored = await saveVerified(old, "Dana", 43100, original);
  assert.ok(isAlias(stored.name));
  assert.deepEqual(await sql`SELECT display FROM arcade_names`, []);

  // Recreate the earlier unversioned layout in this one throwaway database.
  await pg.exec("ALTER TABLE arcade_scores DROP COLUMN rules");
  const store = createSqlBoard(sql);
  await t.test("idempotent migration quarantines unversioned scores without deleting them", async () => {
    assert.deepEqual((await readBoard(scene, store)).all, []);
    assert.equal((await createSqlBoard(sql).state()).typed, false);
    await pruneBoard(store);
    assert.deepEqual(await sql`SELECT id, rules FROM arcade_scores`, [{ id: old.runId, rules: 0 }]);
    await assert.rejects(saveVerified(old, "Dana", 44100, store));
  });

  await t.test("concurrent submissions of one UUID only create one row", async () => {
    const same = run("stand-clear");
    const nickname = aliasFor(same.runId);
    const claims = await Promise.allSettled([1, 2].map(() => saveVerified(same, nickname, 19, store)));
    assert.equal(claims.filter(c => c.status === "fulfilled").length, 1);
    assert.deepEqual((await readBoard(same.game, store)).week, [{ name: nickname, score: 19 }]);
  });

  await moderate(staff, { action: "switch", typed: true }, store);
  const first = run();
  const best = run();
  const other = run();
  await t.test("waiting spelling keeps its first alias, earlier ties win, and cleanup protects both winners", async () => {
    const originalName = (await saveVerified(first, "Zinaria", 222, store)).name;
    assert.ok(isAlias(originalName));
    assert.equal((await saveVerified(best, "zinaria", 444, store)).name, originalName);
    await saveVerified(other, "Dana", 444, store);
    assert.deepEqual((await readBoard(scene, store)).all, [
      { name: originalName, score: 444 }, { name: "DANA", score: 444 },
    ]);
    const off = await moderate(staff, { action: "switch", typed: false }, store);
    assert.equal((await readQueue(store)).queue.length, 0);
    await pruneBoard(store);
    const rows = (await readBoard(scene, store)).week;
    assert.equal(rows.length, 2);
    assert.ok(rows.every(row => isAlias(row.name)));
    await assert.rejects(saveVerified(first, "Zinaria", 500, store));
    await moderate(staff, { action: "undo", token: off.undo }, store);
    assert.deepEqual((await readQueue(store)).queue.map(item => item.id), [best.runId]);
  });

  await t.test("name and score removals work after approval, block stale Undo, and keep names out of audits", async () => {
    const id = best.runId;
    const result = await moderate(staff, { action: "approve", kind: "name", id }, store);
    assert.equal((await readBoard(scene, store)).all[0].name, "ZINARIA");
    await moderate(staff, { action: "remove", kind: "name", id }, store);
    await assert.rejects(moderate(staff, { action: "undo", token: result.undo }, store));
    assert.ok(isAlias((await saveVerified(run(), "Zinaria", 777, store)).name));
    assert.deepEqual((await readQueue(store)).queue, []);
    assert.deepEqual(await sql`SELECT display FROM arcade_names WHERE decision = 'hidden'`, [{ display: null }]);
    await moderate(staff, { action: "remove", kind: "score", id: other.runId }, store);
    assert.equal((await readBoard(scene, store)).all.length, 1);
    const audit = await sql`SELECT * FROM arcade_moderation_audit`;
    assert.equal(audit.filter(row => row.action === "remove").length, 2);
    assert.doesNotMatch(JSON.stringify(audit), /ZINARIA|DANA/i);
  });

  await t.test("previous week high and current week high survive, held and stale scores do not rank", async () => {
    const route = "epi-route";
    const prior = run(route);
    await saveVerified(prior, "Ava", 999, store);
    await sql`UPDATE arcade_scores SET created_at=NOW()-INTERVAL '8 days' WHERE id=${prior.runId}`;
    await saveVerified(run(route), "Ava", 33, store);
    const held = run(route);
    await saveVerified(held, "Ali", 23720, store);
    assert.equal((await readQueue(store)).queue[0].id, held.runId);
    await pruneBoard(store);
    const leaders = await readBoard(route, store);
    assert.deepEqual(leaders.all, [{ name: "AVA", score: 999 }]);
    assert.deepEqual(leaders.week, [{ name: "AVA", score: 33 }]);
    const { undo } = await moderate(staff, { action: "approve", kind: "score", id: held.runId }, store);
    assert.equal((await readBoard(route, store)).week[0].name, "ALI");
    await moderate(staff, { action: "undo", token: undo }, store);
    await sql`UPDATE arcade_scores SET rules=rules-1 WHERE id=${held.runId} OR id=${prior.runId}`;
    assert.deepEqual((await readQueue(store)).queue, []);
    assert.deepEqual((await readBoard(route, store)).all, leaders.week);
    await pruneBoard(store);
    assert.equal((await sql`SELECT * FROM arcade_scores WHERE game=${route}`).length, 3);
  });
});
