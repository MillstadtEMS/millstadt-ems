import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test, type TestContext } from "node:test";
import { runInNewContext } from "node:vm";
import { NextRequest, NextResponse } from "next/server";
import ts from "typescript";

const load = createRequire(import.meta.url);
type Trust = typeof import("../lib/lounge/trusted-devices");
type Devices = typeof import("../app/api/lounge/trusted-devices/route");

// Use the real route and helper SQL, without loading the application database or auth provider.
function compiled<T>(file: string, dependencies: Record<string, unknown>): T {
  const source = readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  runInNewContext(outputText, {
    exports, process: { env: { NODE_ENV: "production" } },
    require(name: string) {
      assert.ok(Object.hasOwn(dependencies, name), "Unexpected dependency " + name);
      return dependencies[name];
    },
  }, { filename: file });
  return exports as T;
}

function fixture(t: TestContext) {
  // Node 22+ ships SQLite, but the project's Node 20 declarations predate it.
  const db = new (load("node:sqlite").DatabaseSync)(":memory:");
  t.after(() => db.close());
  db.exec("CREATE TABLE lounge_employees (id TEXT PRIMARY KEY); INSERT INTO lounge_employees VALUES ('alex'), ('sam')");
  const query = async (parts: TemplateStringsArray, ...values: unknown[]) => {
    // Keep ISO timestamps comparable and return PostgreSQL-style booleans.
    const sql = parts.join("?").replaceAll("NOW()", "(strftime('%Y-%m-%dT%H:%M:%fZ','now'))");
    const rows = db.prepare(sql).all(...values);
    for (const row of rows) {
      if ("current_device" in row) row.current_device = row.current_device === 1;
    }
    return rows;
  };
  const trust = compiled<Trust>("lib/lounge/trusted-devices.ts", {
    crypto: load("node:crypto"), "./db": { sql: () => query },
  });
  const devices = compiled<Devices>("app/api/lounge/trusted-devices/route.ts", {
    "next/server": { NextResponse },
    "@/lib/lounge/auth": { currentEmployee: async () => ({ id: "alex" }) },
    "@/lib/lounge/trusted-devices": trust,
  });
  const revoke = (id: string, token?: string) => devices.DELETE(new NextRequest(
    "https://agency.example.test/api/lounge/trusted-devices?id=" + encodeURIComponent(id),
    { method: "DELETE", headers: token ? { cookie: trust.TRUST_COOKIE_NAME + "=" + token } : {} },
  ));
  async function issue(employee: string, label: string) {
    const token = await trust.issueTrustedDevice(employee, label);
    const device = (await trust.listTrustedDevices(employee)).find(row => row.deviceLabel === label);
    assert.ok(device);
    return { token, id: device.id };
  }
  return { trust, issue, revoke, db };
}

test("only one concurrent rotation of a trusted browser succeeds, for the correct employee", async t => {
  const { trust, issue } = fixture(t);
  const { token, id } = await issue("alex", "phone");
  const cookie = trust.trustCookieOptions(token);
  assert.equal(cookie.maxAge, 30 * 86400);
  assert.ok(cookie.httpOnly && cookie.secure);
  assert.equal(await trust.rotateTrustedDevice("sam", token), null);
  assert.equal(await trust.rotateTrustedDevice("alex", id), null);
  const results = await Promise.all([
    trust.rotateTrustedDevice("alex", token),
    trust.rotateTrustedDevice("alex", token),
  ]);
  const wins = results.filter((value): value is string => typeof value === "string");
  assert.equal(wins.length, 1);
  assert.notEqual(wins[0], token);
  assert.equal(await trust.rotateTrustedDevice("alex", token), null);
  assert.ok(await trust.rotateTrustedDevice("alex", wins[0]));
});

test("an expired trust cookie cannot be renewed", async t => {
  const { trust, issue, db } = fixture(t);
  const { token, id } = await issue("alex", "expired");
  db.prepare("UPDATE lounge_trusted_devices SET expires_at = ? WHERE id = ?")
    .run(new Date(Date.now() - 60000).toISOString(), id);
  assert.equal(await trust.rotateTrustedDevice("alex", token), null);
});

test("revoking a different browser leaves this browser trusted and cannot remove another employee's device", async t => {
  const { trust, issue, revoke } = fixture(t);
  const phone = await issue("alex", "phone");
  const laptop = await issue("alex", "laptop");
  const other = await issue("sam", "tablet");
  for (const id of [other.id, laptop.id, laptop.id]) {
    const response = await revoke(id, phone.token);
    assert.equal(response.status, 200);
    assert.equal(response.headers.has("set-cookie"), false);
  }
  assert.equal(await trust.rotateTrustedDevice("alex", laptop.token), null);
  assert.ok(await trust.rotateTrustedDevice("alex", phone.token));
  assert.ok(await trust.rotateTrustedDevice("sam", other.token));
});

test("revoking the current browser expires its cookie and removes its server record", async t => {
  const { trust, issue, revoke } = fixture(t);
  const phone = await issue("alex", "phone");
  const current = await trust.rotateTrustedDevice("alex", phone.token);
  assert.ok(current);
  const response = await revoke(phone.id, current);
  assert.equal(response.status, 200);
  const cleared = response.cookies.get(trust.TRUST_COOKIE_NAME);
  assert.equal(cleared?.value, "");
  assert.equal(cleared?.path, "/");
  assert.equal(cleared?.maxAge, 0);
  assert.equal(await trust.rotateTrustedDevice("alex", current), null);
  assert.equal((await trust.listTrustedDevices("alex")).length, 0);
});

test("a browser without a trust cookie can revoke a device without receiving a cookie", async t => {
  const { trust, issue, revoke } = fixture(t);
  const phone = await issue("alex", "phone");
  const response = await revoke(phone.id);
  assert.equal(response.status, 200);
  assert.equal(response.headers.has("set-cookie"), false);
  assert.equal(await trust.rotateTrustedDevice("alex", phone.token), null);
});
