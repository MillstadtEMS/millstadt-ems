// Node 24 with jsdom@31.3.0 installed into a temporary prefix.
//   NODE_PATH="$tmp/node_modules" node --test scripts/test-writeup-saves.cjs
// No real records, credentials, ink, notifications, navigation or network.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const path = require("node:path");
const modules = require("node:module");
const { window } = new JSDOM("<div id='root'></div>");
Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
after(() => window.close());
const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");
const navigated = [];
const originalLoad = modules._load;
modules._load = function (id, ...args) {
  if (id === "next/navigation") return { useRouter: () => ({ push: target => navigated.push(target) }) };
  if (id.endsWith("/SignaturePad")) return ({ onChange, disabled }) =>
    h("button", { disabled, onClick: () => onChange("synthetic-ink") }, "Draw");
  return originalLoad.call(this, id, ...args);
};
const Editor = require("tsx/cjs/api").require(path.join(__dirname, "../components/admin/WriteUpEditor.tsx"), __filename).default;
modules._load = originalLoad;
const query = selector => document.querySelector(selector);
const button = label => [...document.querySelectorAll("button")].find(b => b.textContent.trim() === label);
const click = label => act(async () => button(label).click());
const twice = label => act(async () => {
  const target = button(label);
  target.click();
  target.click();
});
function edit(value, el = query("textarea")) {
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, value);
    el.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}
const tick = t => act(async () => t.mock.timers.tick(801));
const names = actions => actions.map(a => a.method);
async function mount(t, overrides = {}) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const draft = {
    id: "test", employeeId: "fixture", status: "draft", employeeFullName: "Test",
    supervisorName: "Example", dateIssued: "2026-12-29", incidentDate: "2026-12-29T18:00:00Z",
    correctiveActionType: "Other", issueCategory: "Other", factualDescription: "Example",
    policyViolated: "Test", correctiveExpectations: "Test", improvementTimeline: "Test",
    consequencesStatement: "Test", managerSignature: { printedName: "Test", role: "Supervisor", signatureDataUrl: "test-ink", signedAt: "2026-12-29T18:00Z" },
    employeeRefusedToSign: true, witnessSignature: null, saveToFile: false,
    evidenceReviewed: "", priorNoticeOfExpectation: "", priorRelatedDiscipline: "", operationalImpact: "",
    actionPlan: "", ...overrides,
  };
  const events = [], responses = [];
  const root = createRoot(query("#root"));
  t.after(() => act(async () => root.unmount()));
  navigated.length = 0;
  global.confirm = () => true;
  window.prompt = () => "Synthetic test";
  global.fetch = window.fetch = async (url, options) => {
    if (!options.method) return Response.json({ audit: [] });
    const op = { method: options.method, url, patch: options.body && JSON.parse(options.body) };
    events.push(op);
    const response = await responses.shift()?.(op);
    if (response) return response;
    if (op.method === "PATCH") Object.assign(draft, op.patch);
    if (url.endsWith("/finalize")) return Response.json({ writeup: { ...draft, status: "finalized" } });
    return Response.json({ ok: true, writeup: draft });
  };
  await act(async () => root.render(h(Editor, { initial: { ...draft }, audit: [] })));
  return { events, responses, draft };
}

test("manual save sends one minimal patch, cancels the debounce and skips unchanged saves", async t => {
  const { events } = await mount(t);
  edit("First edit");
  await twice("Save draft");
  await tick(t);
  assert.deepEqual(names(events), ["PATCH"]);
  assert.deepEqual(events[0].patch, { factualDescription: "First edit" });
  assert.match(query("[role=status]").textContent, /Draft saved/);
  await click("Save draft");
  assert.equal(events.length, 1);
  assert.match(query("[role=status]").textContent, /No unsaved/);
});

test("Save draft joins a slow autosave without resending the snapshot", async t => {
  const { events, responses } = await mount(t);
  const wait = Promise.withResolvers();
  responses.push(() => wait.promise);
  edit("Autosave");
  await tick(t);
  await twice("Save draft");
  assert.ok(query("fieldset").disabled);
  assert.ok(button("Discard draft").matches(":disabled"));
  assert.equal(events.length, 1);
  await act(async () => wait.resolve());
  assert.equal(events.length, 1);
  assert.match(query("[role=status]").textContent, /Draft saved/);
});

test("new changes during a slow save are serialized and prevail", async t => {
  const { events, responses } = await mount(t);
  const wait = Promise.withResolvers();
  responses.push(() => wait.promise);
  edit("Earlier");
  await tick(t);
  edit("Latest");
  await tick(t);
  await click("Save draft");
  assert.equal(events.length, 1);
  await act(async () => wait.resolve());
  assert.deepEqual(events.map(e => e.patch), [{ factualDescription: "Earlier" }, { factualDescription: "Latest" }]);
  assert.equal(query("textarea").value, "Latest");
});

for (const [name, mock] of [
  ["HTTP error", () => Response.json({ error: "Synthetic failure" }, { status: 500 })],
  ["network failure", () => { throw new Error("Synthetic outage"); }],
  ["missing receipt", () => Response.json({})],
  ["stale receipt", () => Response.json({ writeup: { id: "test", employeeId: "fixture", status: "draft", factualDescription: "Old" } })],
]) {
  test(name + " leaves edits for manual retry and cannot finalize", async t => {
    const { events, responses } = await mount(t);
    responses.push(mock);
    edit("Keep this draft");
    await twice("Finalize write-up");
    await tick(t);
    assert.deepEqual(names(events), ["PATCH"]);
    assert.ok(query("[role=alert]"));
    assert.equal(query("[role=status]"), null);
    assert.equal(query("textarea").value, "Keep this draft");
    assert.equal(query("fieldset").disabled, false);
    await click("Save draft");
    assert.deepEqual(names(events), ["PATCH", "PATCH"]);
    assert.deepEqual(events[0].patch, events[1].patch);
    assert.match(query("[role=status]").textContent, /Draft saved/);
  });
}

test("failed autosave requeues only unsaved fields and never overwrites newer edits", async t => {
  const { events, responses } = await mount(t);
  const wait = Promise.withResolvers();
  responses.push(() => wait.promise);
  edit("Original");
  edit("Keep", document.querySelectorAll("textarea")[1]);
  await tick(t);
  edit("Replacement");
  await click("Save draft");
  await act(async () => wait.resolve(Response.json({ error: "Save blocked" }, { status: 409 })));
  await tick(t);
  assert.equal(events.length, 1);
  assert.equal(query("[role=alert]").textContent, "Save blocked");
  await click("Save draft");
  assert.deepEqual(events[1].patch, { factualDescription: "Replacement", policyViolated: "Keep" });
});

test("successful finalize waits for one confirmed patch and locks the editor", async t => {
  const { events, responses } = await mount(t);
  const wait = Promise.withResolvers();
  responses.push(() => wait.promise);
  edit("Latest");
  await twice("Finalize write-up");
  assert.deepEqual(names(events), ["PATCH"]);
  await act(async () => wait.resolve());
  assert.deepEqual(names(events), ["PATCH", "POST"]);
  assert.equal(events[1].url, "/api/admin/writeups/test/finalize");
  assert.equal(button("Save draft"), undefined);
  assert.match(query("[role=status]").textContent, /finalized/);
});

test("discard cancels the automatic save and sends one confirmed delete", async t => {
  const { events } = await mount(t);
  edit("Discarded");
  await twice("Discard draft");
  await tick(t);
  assert.deepEqual(names(events), ["DELETE"]);
  assert.deepEqual(navigated, ["/admin/employees/fixture#writeups"]);
});

test("witness can draw, sign once and clear without resending earlier signatures", async t => {
  const { events } = await mount(t);
  await click("+ Add witness signature");
  const name = [...document.querySelectorAll("input[type=text]")].at(-2);
  edit("Test witness", name);
  const pad = [...document.querySelectorAll("button")].find(el => el.textContent === "Draw" && !el.disabled);
  await act(async () => pad.click());
  await twice("Sign");
  assert.equal(events.length, 1);
  assert.deepEqual(Object.keys(events[0].patch), ["witnessSignature"]);
  const clear = [...document.querySelectorAll("button")].filter(el => el.textContent === "Clear signature").at(-1);
  await act(async () => clear.click());
  assert.deepEqual(events[1].patch, { witnessSignature: null });
  assert.ok(button("+ Add witness signature"));
});

test("failed discard keeps edits and unlocks Save draft", async t => {
  const { events, responses } = await mount(t);
  responses.push(() => Response.json({}, { status: 503 }));
  edit("Not discarded");
  await twice("Discard draft");
  assert.equal(navigated.length, 0);
  assert.equal(query("textarea").value, "Not discarded");
  assert.ok(query("[role=alert]"));
  await click("Save draft");
  assert.deepEqual(names(events), ["DELETE", "PATCH"]);
  assert.equal(events[1].patch.factualDescription, "Not discarded");
});

test("unconfirmed finalization never displays success", async t => {
  const { events, responses } = await mount(t);
  responses.push(() => Response.json({ ok: true }));
  await twice("Finalize write-up");
  assert.deepEqual(names(events), ["POST"]);
  assert.ok(query("[role=alert]"));
  assert.equal(query("[role=status]"), null);
  assert.ok(button("Save draft"));
});

test("rescind accepts only confirmed success and blocks duplicate actions during redirect", async t => {
  const { events, responses } = await mount(t, { status: "finalized" });
  responses.push(() => Response.json({}));
  await twice("Remove & rescind");
  assert.ok(query("[role=alert]"));
  assert.equal(navigated.length, 0);
  await twice("Remove & rescind");
  assert.ok(query("fieldset").disabled);
  assert.deepEqual(names(events), ["POST", "POST"]);
  assert.ok(events.every(e => e.url.endsWith("/rescind")));
  await act(async () => t.mock.timers.tick(1201));
  assert.deepEqual(navigated, ["/admin/employees/fixture#writeups"]);
});
