// Run with jsdom@31 and @electric-sql/pglite on NODE_PATH.
// node --import tsx --test scripts/test-onboarding-template.cjs
const { test, after, before } = require("node:test");
const assert = require("node:assert/strict");
const { PGlite } = require("@electric-sql/pglite");
const { JSDOM } = require("jsdom");
const pg = new PGlite();
const base = "/api/admin/onboarding/template";
let admin = true;

function mock(path, exports) {
  const id = require.resolve(path);
  require.cache[id] = { id, loaded: true, exports };
}
function sql(strings, ...params) {
  const text = strings.reduce((s, part, n) => s + (n ? "$" + n : "") + part, "");
  const run = db => db.query(text, params).then(result => result.rows);
  return { run, then: (resolve, reject) => run(pg).then(resolve, reject) };
}
sql.transaction = queries => pg.transaction(async tx => {
  const rows = [];
  for (const query of queries) rows.push(await query.run(tx));
  return rows;
});
mock("../lib/lounge/db.ts", { sql: () => sql });
mock("../lib/admin/auth.ts", { requireAdmin: async () => admin ? null : Response.json({ error: "Unauthorized" }, { status: 401 }) });
mock("../lib/lounge/onboarding/seed.ts", {
  SEED_SECTIONS: [
    { title: "Test A", items: [{ label: "First" }, { label: "Second" }] },
    { title: "Test B", items: [{ label: "Third" }] },
  ],
});
const db = require("../lib/lounge/onboarding/db.ts");
const template = require("../app/api/admin/onboarding/template/route.ts");
const sections = require("../app/api/admin/onboarding/template/sections/[id]/route.ts");
const items = require("../app/api/admin/onboarding/template/items/[id]/route.ts");
const { window } = new JSDOM('<div id="root"></div>', { url: "https://localhost/", pretendToBeVisual: true });
Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
for (const key of ["Node", "Element", "HTMLElement", "requestAnimationFrame", "cancelAnimationFrame"]) globalThis[key] = window[key];
const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");
const router = { push: () => { throw Error("Unexpected redirect"); } };
mock("next/navigation", { useRouter: () => router });
mock("next/link", ({ children, ...props }) => h("a", props, children));
const Editor = require("../app/admin/onboarding/template/page.tsx").default;
const originalFetch = globalThis.fetch;
globalThis.fetch = async () => { throw Error("Network forbidden"); };
const patch = body => template.PATCH({ json: async () => body });
const context = id => ({ params: Promise.resolve({ id }) });

before(async () => {
  await pg.exec(`
    CREATE TABLE lounge_employees (id text PRIMARY KEY, first_name text, last_name text);
    CREATE TABLE lounge_personnel_records (id text PRIMARY KEY);
    INSERT INTO lounge_employees VALUES ('sample', 'Test', 'Account');
  `);
});
after(async () => { globalThis.fetch = originalFetch; window.close(); await pg.close(); });

test("admin gate, validation, atomic moves, stale and cross-section rejection", async () => {
  admin = false;
  assert.equal((await patch({})).status, 401);
  admin = true;
  assert.equal((await patch({})).status, 400);
  const initial = await db.listTemplate();
  const [a,b] = initial.sections.map(row => row.id);
  const move = { kind: "section", order: [a,b], id: b, direction: "up" };
  assert.equal((await patch(move)).status, 200);
  assert.equal((await patch(move)).status, 409);
  assert.deepEqual((await db.listTemplate()).sections.map(row => row.id), [b,a]);
  assert.equal((await patch({ ...move, id: a, order: [b,a] })).status, 200);
  const order = initial.items.filter(i => i.sectionId === a).map(row => row.id);
  const itemMove = { kind: "item", order, id: order[0], sectionId: a, direction: "down" };
  assert.equal((await patch({ ...itemMove, sectionId: b })).status, 409);
  assert.equal((await patch(itemMove)).status, 200);
  assert.equal((await patch(itemMove)).status, 409);
  assert.deepEqual((await db.listTemplate()).items.filter(i => i.sectionId === a).map(row => row.id), [order[1],order[0]]);
});

test("delete rejects assigned work, preserves progress and remains available for unused rows", async () => {
  const templateRows = await db.listTemplate();
  const current = await db.createRecord({ employeeId: "sample", createdById: "sample" });
  const progress = await db.listProgress(current.id);
  const first = templateRows.items[0];
  assert.equal((await items.DELETE(null, context(first.id))).status, 409);
  assert.equal((await sections.DELETE(null, context(first.sectionId))).status, 409);
  assert.deepEqual(await db.listProgress(current.id), progress);
  const extra = await db.createSection({ title: "Unused" });
  const spare = await db.createItem({ sectionId: extra.id, label: "Unused" });
  assert.equal((await items.DELETE(null, context(spare.id))).status, 200);
  assert.equal((await sections.DELETE(null, context(extra.id))).status, 200);
  assert.deepEqual(await db.listProgress(current.id), progress);
});

const find = selector => document.querySelector(selector);
const button = text => [...document.querySelectorAll("button")].find(b => b.textContent.includes(text));
const click = async el => { assert.ok(el); await act(async () => el.click()); };
function type(input, value) {
  act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}
test("admin editor retries load, renames, guards all edits, reports errors, confirms order and flags", async t => {
  const root = createRoot(find("#root"));
  t.after(() => act(() => root.unmount()));
  const requests = [];
  let fail = true;
  let state = {
    sections: [{ id: "a", title: "Test A", active: true, displayOrder: 0 }, { id: "b", title: "Test B", active: true, displayOrder: 1 }],
    items: [{ id: "one", label: "First", sectionId: "a", displayOrder: 0, active: true }, { id: "two", label: "Second", sectionId: "a", displayOrder: 1, active: true }],
  };
  t.mock.method(globalThis, "fetch", async (url, options = {}) => {
    if (url === "/api/lounge/me") return Response.json({ employee: { isAdmin: true } });
    assert.ok(url.startsWith(base));
    if (!options.method) return fail ? Response.json({}, { status: 503 }) : Response.json(state);
    const data = options.body && JSON.parse(options.body);
    requests.push({ url, method: options.method, data });
    if (fail) return Response.json({ error: "Declined" }, { status: 409 });
    if (data?.title && options.method === "PATCH") state.sections[0].title = data.title;
    return Response.json({ ok: true });
  });
  await act(async () => root.render(h(Editor)));
  assert.match(find("[role=alert]").textContent, /Could not load/);
  fail = false;
  await click(button("Reload template"));
  await click(button("Test A"));
  const title = find('[aria-label="Section title"]');
  title.focus();
  type(title, "Renamed");
  await act(async () => title.blur());
  assert.equal(requests.length, 1);
  assert.equal(requests[0].data.title, "Renamed");
  assert.match(find("[role=status]").textContent, /updated/);
  await click(button("Edit flags"));
  const double = async el => {
    const before = requests.length;
    assert.ok(el);
    await act(async () => { el.click(); el.click(); });
    assert.equal(requests.length, before + 1);
  };
  fail = true;
  await double(button("Required"));
  assert.equal(button("Required").getAttribute("aria-pressed"), null);
  assert.match(find("[role=alert]").textContent, /Declined/);
  fail = false;
  await double(find('[aria-label="Move section Renamed down"]'));
  assert.deepEqual(requests.at(-1).data.order, ["a", "b"]);
  await double(find('[aria-label="Move item First down"]'));
  assert.deepEqual(requests.at(-1).data.order, ["one", "two"]);
  for (const flag of ["Required", "Upload field", "Expiration field", "Notes field", "Verification", "Save to file", "Email employee", "Email admin"]) {
    await double(button(flag));
  }
  type(find('[aria-label="New section title"]'), "Extra");
  await double(button("Add section"));
  type(find('[aria-label="New item for Renamed"]'), "Extra");
  await double(button("Add item"));
  window.confirm = () => false;
  const writes = requests.length;
  await click(find('[aria-label="Delete item First"]'));
  assert.equal(requests.length, writes);
  window.confirm = () => true;
  await double(find('[aria-label="Delete item First"]'));
  await double(find('[aria-label="Delete section Renamed"]'));
  assert.equal(requests.at(-1).method, "DELETE");
});

test("assigned requirements survive hiding and remain pending, newer unassigned items stay out", async () => {
  const section = await db.createSection({ title: "Original" });
  const assigned = await db.createItem({ sectionId: section.id, label: "Assigned", required: true });
  const oldRecord = await db.createRecord({ employeeId: "sample", createdById: "sample" });
  const progress = await db.listProgress(oldRecord.id);
  await db.updateSection(section.id, { active: false });
  await db.updateItem(assigned.id, { active: false });
  const newcomer = await db.createSection({ title: "New" });
  const later = await db.createItem({ sectionId: newcomer.id, label: "New requirement", required: true });
  const oldTemplate = await db.listRecordTemplate(oldRecord.id);
  assert.deepEqual(oldTemplate.items.map(item => item.id).sort(), progress.map(p => p.itemId).sort());
  assert.ok(oldTemplate.sections.some(s => s.id === section.id && s.active));
  const pending = oldTemplate.items.filter(item => item.active && item.required && progress.find(p => p.itemId === item.id)?.status === "pending");
  assert.ok(pending.some(i => i.id === assigned.id));
  assert.ok(!oldTemplate.items.some(i => i.id === later.id));
  await db.updateItem(assigned.id, { active: true });
  const newRecord = await db.createRecord({ employeeId: "sample", createdById: "sample" });
  const assignedNow = await db.listProgress(newRecord.id);
  assert.ok(assignedNow.some(p => p.itemId === later.id));
  assert.ok(!assignedNow.some(p => p.itemId === assigned.id));
  // Model a legacy checklist with no progress rows. Existing required work
  // must still appear in the same input used for finalization.
  await pg.exec("INSERT INTO lounge_onboarding_records (id, employee_id) VALUES ('legacy','sample')");
  const legacy = await db.listRecordTemplate("legacy");
  assert.ok(legacy.items.some(item => item.id === later.id && item.active && item.required));
  assert.equal((await db.listProgress("legacy")).length, 0);
});

test("actual finalize handler blocks missing signatures and every pending assigned or legacy requirement", async () => {
  const forbidden = () => { throw Error("PDF, storage and filing must never run before all checks pass"); };
  mock("@vercel/blob", { put: forbidden });
  mock("../lib/lounge/personnel.ts", { createAttachment: forbidden, createRecord: forbidden });
  mock("../lib/lounge/auth.ts", { currentEmployee: async () => ({ id: "sample" }) });
  mock("../lib/lounge/onboarding/pdf.ts", { buildOnboardingPdf: forbidden });
  const finalize = require("../app/api/admin/onboarding/records/[id]/finalize/route.ts");
  const section = await db.createSection({ title: "Verification" });
  const assigned = await db.createItem({ sectionId: section.id, label: "Check signature", required: true });
  const record = await db.createRecord({ employeeId: "sample", createdById: "sample" });
  await pg.exec("INSERT INTO lounge_onboarding_records (id, employee_id) VALUES ('legacy-gate','sample')");
  const records = [record.id, "legacy-gate"];
  const attempt = id => finalize.POST({ json: async () => ({}) }, context(id));
  for (const id of records) {
    await pg.query("UPDATE lounge_onboarding_records SET final_outcome='cleared' WHERE id=$1", [id]);
    const unsigned = await attempt(id);
    assert.equal(unsigned.status, 400);
    assert.match((await unsigned.json()).error, /Missing employee signature/);
    for (const who of ["employee", "preceptor", "witness"]) {
      await pg.query(`INSERT INTO lounge_onboarding_signatures (id,record_id,who,printed_name,signature_data_url)
        VALUES ($1,$2,$3,'Synthetic','test-only')`, [id+who,id,who]);
    }
    const incomplete = await attempt(id);
    assert.equal(incomplete.status, 400);
    assert.ok((await incomplete.json()).pending.includes("Check signature"));
  }
  await db.updateItem(assigned.id, { active: false });
  await db.updateSection(section.id, { active: false });
  const hidden = await attempt(record.id);
  assert.equal(hidden.status, 400);
  assert.ok((await hidden.json()).pending.includes("Check signature"));
});
