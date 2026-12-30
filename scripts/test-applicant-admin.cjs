// Optional offline integration checks. From the repository root:
//   dir=$(mktemp -d)
//   npm install --ignore-scripts --no-save --prefix "$dir" jsdom@31.3.0 @electric-sql/pglite@0.6.4
//   NODE_PATH="$dir/node_modules" node --import tsx --test scripts/test-applicant-admin.cjs
const assert = require("node:assert/strict");
const { test, after } = require("node:test");
const { PGlite } = require("@electric-sql/pglite");
const { JSDOM } = require("jsdom");
const { randomBytes } = require("node:crypto");
const { buildApplicationFlags } = require("../lib/application-flags.ts");

test("expiration flags change only after the final Chicago calendar day", t => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-30T05:59:59Z") });
  const expired = day => buildApplicationFlags({
    primary_license_expiry: day, dl_expiry: day, nremt_expiry: day,
    add_license_expiry: day, additional_certs: "BLS: #abc Exp: " + day,
  }).filter(flag => flag.includes("EXPIRED")).length;
  assert.equal(expired("2026-12-29"), 0);
  t.mock.timers.setTime(Date.parse("2026-12-30T06:00:00Z"));
  assert.equal(expired("2026-12-29"), 5);
  t.mock.timers.setTime(Date.parse("2027-07-10T04:59:59Z"));
  assert.equal(expired("2027-07-09"), 0);
  t.mock.timers.setTime(Date.parse("2027-07-10T05:00:00Z"));
  assert.equal(expired("2027-07-09"), 5);
});

test("applicant index starts from a fresh synthetic DB and preserves existing statuses", async t => {
  delete process.env.DATABASE_URL;
  process.env.LOUNGE_ENCRYPTION_KEY = randomBytes(32).toString("hex");
  const db = new PGlite();
  await db.waitReady;
  t.after(() => db.close());
  t.mock.method(globalThis, "fetch", () => { throw new Error("Network unavailable in test"); });
  const sql = () => async (strings, ...values) => {
    const query = strings.reduce((s, part, i) => s + "$" + i + part);
    return (await db.query(query, values)).rows;
  };
  let employee = null;
  require.cache[require.resolve("../lib/neon.ts")] = { exports: { sql } };
  require.cache[require.resolve("../lib/lounge/auth.ts")] = { exports: { currentEmployee: async () => employee } };
  const { GET } = require("../app/api/admin/applicants/route.ts");
  const { createFormSubmission, getOrCreateApplicantWorkflow, updateApplicantStatus } = require("../lib/db.ts");
  for (employee of [null, { isAdmin: false, isActive: true }, { isAdmin: true, isActive: false }]) {
    assert.equal((await GET()).status, 401);
  }
  employee = { isAdmin: true, isActive: true };
  const first = await Promise.all([GET(), GET()]);
  for (const response of first) {
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).byId, {});
  }
  const { id } = await createFormSubmission("Employment Application", { first_name: "Synthetic" });
  const started = await getOrCreateApplicantWorkflow(id);
  assert.equal(started.status, "Applied");
  assert.deepEqual(started.statusHistory, []);
  assert.deepEqual(started.interview, {});
  await updateApplicantStatus(id, "Waitlisted", "test");
  assert.equal((await getOrCreateApplicantWorkflow(id)).status, "Waitlisted");
  const result = await (await GET()).json();
  assert.equal(result.byId[id].status, "Waitlisted");
  assert.equal(result.counts.Waitlisted, 1);
  assert.equal(JSON.stringify(result).includes("Synthetic"), false);
});

test("submission errors are retryable, never trigger read marks, and failed deletes stay on screen", async t => {
  const { window } = new JSDOM('<div id="app"></div>', { url: "http://localhost/" });
  after(() => window.close());
  Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const { act, createElement } = require("react");
  const { createRoot } = require("react-dom/client");
  const push = t.mock.fn();
  const id = "test-application";
  require.cache[require.resolve("next/navigation")] = { exports: { useRouter: () => ({ push }), useParams: () => ({ id }) } };
  const Page = require("../app/admin/submissions/[id]/page.tsx").default;
  const root = createRoot(document.getElementById("app"));
  t.after(() => act(() => root.unmount()));
  const reads = [
    Response.json({ error: "Not found" }, { status: 404 }),
    Response.json({ error: "Unauthorized" }, { status: 401 }),
    Response.json({ error: "Unavailable" }, { status: 503 }),
    Response.json({ id, fields: null }),
    Response.json({ id, formType: "Education Request", fields: { first_name: "Synthetic" }, submittedAt: "2026-12-29T20:00:00Z" }),
  ];
  const writes = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (!init.method) {
      assert.equal(url, "/api/admin/submissions?id=" + id);
      return reads.shift();
    }
    writes.push(init.method);
    return init.method === "PATCH" ? Response.json({ ok: true }) : Response.json({}, { status: 503 });
  });
  const button = label => [...document.querySelectorAll("button")].find(b => b.textContent === label);
  await act(async () => root.render(createElement(Page)));
  for (const message of [/not found/i, /sign in/i, /could not be loaded/i, /could not be loaded/i]) {
    assert.match(document.querySelector('[role=alert]').textContent, message);
    assert.equal(button("Delete"), undefined);
    assert.deepEqual(writes, []);
    await act(async () => button("Reload").click());
  }
  assert.match(document.querySelector("h1").textContent, /Synthetic/);
  assert.deepEqual(writes, ["PATCH"]);
  globalThis.confirm = () => false;
  await act(async () => button("Delete").click());
  assert.deepEqual(writes, ["PATCH"]);
  globalThis.confirm = () => true;
  await act(async () => { button("Delete").click(); button("Delete").click(); });
  assert.deepEqual(writes, ["PATCH", "DELETE"]);
  assert.equal(push.mock.callCount(), 0);
  assert.match(document.querySelector('[role=alert]').textContent, /could not confirm deletion/i);
  assert.equal(button("Delete").disabled, false);
});
