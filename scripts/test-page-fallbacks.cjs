// Node 24 with jsdom@31 and @electric-sql/pglite@0.6.4 on NODE_PATH.
// Run node --import tsx --test scripts/test-page-fallbacks.cjs. No database URL or network required.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const modules = require("node:module");
const { PGlite } = require("@electric-sql/pglite");
const { JSDOM } = require("jsdom");
const { window } = new JSDOM('<div id="root"></div>', { url: "https://fixture.invalid/", pretendToBeVisual: true });
Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
for (const name of ["Node", "Element", "HTMLElement", "requestAnimationFrame", "cancelAnimationFrame"]) globalThis[name] = window[name];
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
// jsdom implements the dialog element but not its native open and close methods.
window.HTMLDialogElement.prototype.showModal ??= function() { this.open = true; };
window.HTMLDialogElement.prototype.close ??= function() {
  this.open = false;
  this.dispatchEvent(new window.Event("close"));
};
const hooks = modules.registerHooks({ load(url, context, next) {
  if (url.endsWith(".css")) return { shortCircuit: true, format: "module", source: "export default {};" };
  return next(url, context);
} });
const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");
const { renderToStaticMarkup } = require("react-dom/server");
const query = selector => document.querySelector(selector);
const click = element => act(async () => element.click());
const unavailable = () => { throw Error("No live service available during tests"); };
globalThis.fetch = window.fetch = unavailable;
let host = "fixture.invalid", employee = null;
let db;
let online = true;
async function queryFixture(strings, ...values) {
  if (!online) throw Error("Storage offline");
  const statement = strings.reduce((s, part, i) => s + "$" + i + part);
  return (await db.query(statement, values)).rows;
}
const load = modules._load;
modules._load = function(id, parent, ...rest) {
  if (id === "./db" && parent.filename.endsWith("/lib/board/governance.ts")) {
    return { sql: () => queryFixture, ensureBoardSchema: async () => {} };
  }
  if (id === "server-only") return {};
  if (id === "next/headers") return {
    headers: async () => new Headers({ host }),
    cookies: async () => new Map(),
  };
  if (id === "@/lib/neon") return { sql: unavailable };
  if (id === "@/lib/lounge/auth") return { currentEmployee: async () => employee };
  if (id === "@/lib/station/cad/feed") return {
    getStationCalls: unavailable, feedDiagnostics: unavailable, resolvePendingGeocodes: unavailable,
  };
  if (id === "@/components/station/StationTV") return unavailable;
  return load.call(this, id, parent, ...rest);
};
const Minutes = require("../app/board-minutes/page.tsx").default;
const governance = require("../lib/board/governance.ts");
const Preview = require("../app/station/calls-preview/page.tsx").default;
const calls = require("../app/api/station/calls/route.ts").GET;
const FinancialError = require("../app/financials-information-hub/error.tsx").default;
const GamesError = require("../app/games/error.tsx").default;
modules._load = load;
after(() => { hooks.deregister(); window.close(); });
async function mount(t, view) {
  const root = createRoot(query("#root"));
  t.after(() => act(async () => root.unmount()));
  await act(async () => root.render(view));
}
function env(t, key, value) {
  const previous = process.env[key];
  process.env[key] = value;
  t.after(() => {
    if (previous == null) delete process.env[key];
    else process.env[key] = previous;
  });
}
const missing = error => error.digest === "NEXT_HTTP_ERROR_FALLBACK;404";
test("public minutes require signed, published, nonempty EMS text, and handle a storage outage", async t => {
  db = new PGlite();
  t.after(() => db.close());
  await governance.ensureGovernanceSchema();
  await assert.rejects(Minutes(), missing);
  await db.exec(`INSERT INTO board_meetings
    (board,meeting_date,minutes_public,minutes_text,minutes_signed_at) VALUES
    ('fire','2027-01-02',TRUE,'fire fixture',NOW()),
    ('ems','2027-01-03',FALSE,'private fixture',NOW()),
    ('ems','2027-01-04',TRUE,'unsigned fixture',NULL),
    ('ems','2027-01-05',TRUE,'   ',NOW())`);
  assert.equal(await governance.hasPublicMinutes(), false);
  await assert.rejects(Minutes(), missing);
  await db.exec(`INSERT INTO board_meetings
    (board,meeting_date,minutes_public,minutes_text,minutes_signed_at,minutes_raw_transcript,minutes_draft_text) VALUES
    ('ems','2027-01-01',TRUE,'<strong>First</strong>',NOW(),'raw fixture','draft fixture'),
    ('ems','2027-01-09',TRUE,'Second',NOW(),NULL,NULL)`);
  assert.equal(await governance.hasPublicMinutes(), true);
  const markup = renderToStaticMarkup(await Minutes());
  assert.doesNotMatch(markup, /fixture/);
  const html = JSDOM.fragment(markup);
  const rows = html.querySelectorAll("article");
  assert.equal(rows.length, 2);
  assert.match(rows[0].textContent, /January 9, 2027.*Second/);
  assert.match(rows[1].textContent, /January 1, 2027.*<strong>First<\/strong>/);
  assert.equal(rows[1].querySelector("strong"), null);
  online = false;
  const fallback = JSDOM.fragment(renderToStaticMarkup(await Minutes()));
  assert.match(fallback.textContent, /couldn’t load/);
  assert.deepEqual([...fallback.querySelectorAll("a")].map(a => a.getAttribute("href")), ["/contact", "/whats-happening"]);
});

function api(path) {
  return calls({ nextUrl: new URL(path, "https://fixture.invalid"), headers: new Headers({host}) });
}
const preview = query => Preview({ searchParams: Promise.resolve(query) });
test("station preview rejects production, logged-out and inactive viewers, and requires explicit local review", async t => {
  env(t, "NODE_ENV", "production");
  env(t, "STATION_REVIEW_BYPASS", "1");
  const review = { "station-review": "1" };
  host = "localhost:3090";
  await assert.rejects(preview(review), missing);
  assert.equal((await api("/api/station/calls?station-review=1&demo=demo3")).status, 401);
  process.env.NODE_ENV = "development";
  host = "fixture.invalid";
  for (const identity of [null, {isActive:false}]) {
    employee = identity;
    const login = JSDOM.fragment(renderToStaticMarkup(await preview(review)));
    assert.equal(login.querySelector("a").getAttribute("href"), "/station/login");
    const response = await api("/api/station/calls?station-review=1&demo=demo");
    assert.equal(response.status, 401);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.deepEqual(await response.json(), { error: "Unauthorized" });
  }
  employee = null;
  host = "localhost:3090";
  assert.equal((await preview({})).type, "p");
  assert.equal((await preview(review)).props.mode, "demo3");
  assert.equal((await api("/api/station/calls?station-review=1&health=1")).status, 401);
});
for (const [mode, frame, count] of [["demo","full",1],["demo3","village",3]]) {
  test("station preview displays only the signed-in synthetic " + mode + " feed in " + frame, async t => {
    env(t, "NODE_ENV", "development");
    employee = { isActive:true, isAdmin:false };
    host = "fixture.invalid";
    const requests = [];
    t.mock.method(globalThis, "fetch", async (path, options) => {
      requests.push(path);
      assert.ok(path.startsWith("/api/station/calls?demo=" + mode + "&t0="));
      assert.equal(options.credentials, "same-origin");
      const response = await api(path);
      assert.match(response.headers.get("cache-control"), /no-store/);
      assert.equal(response.status, 200);
      return response;
    });
    assert.equal((await api("/api/station/calls?health=1")).status, 401);
    // Both stories have dispatched their last synthetic call by second six.
    window.history.replaceState(null,"","/station/calls-preview?station-cad-skip=10");
    const view = await preview({mode, frame});
    assert.equal(view.props.frame, frame);
    await mount(t, view);
    assert.equal(requests.length, 1);
    assert.equal(query("output").textContent, "demo: " + mode + " · active " + count + " · shown " + count);
    employee = null;
  });
}

test("arcade failure offers retry and an arcade link", async t => {
  let resets = 0;
  await mount(t, h(GamesError, { reset: () => resets++ }));
  assert.equal(query("button").textContent, "Try again");
  await click(query("button"));
  assert.equal(resets, 1);
  const anchor = query("a");
  let destination;
  anchor.addEventListener("click", event => { event.preventDefault(); destination = anchor.getAttribute("href"); });
  await click(anchor);
  assert.equal(destination, "/games");
});

test("financial recovery reports browser class only and protects the report draft and submit action", async t => {
  env(t,"NODE_ENV","production");
  const requests = [];
  const pending = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", async (path, init) => {
    requests.push({ path, method:init.method, body:JSON.parse(init.body) });
    if (requests.length === 1) throw Error("Telemetry offline");
    if (requests.length === 2) return Response.json({status:"preview-disabled"},{status:503});
    if (requests.length === 3) return Response.json({status:"rate-limited"},{status:429});
    if (requests.length === 4) throw Error("Synthetic transport error");
    return pending.promise;
  });
  let retries = 0, resets = 0;
  await mount(t, h(FinancialError, { error: Error("private test"), retry: () => retries++, reset: () => resets++ }));
  assert.equal(requests.length,1);
  assert.equal(requests[0].path,"/api/financials/client-error");
  assert.deepEqual(Object.keys(requests[0].body),["browserClass"]);
  await click(query("button"));
  assert.deepEqual([retries,resets],[1,0]);
  await click(query('[aria-haspopup="dialog"]'));
  const form = query("dialog form");
  const send = form.querySelector("button");
  assert.equal(send.disabled,true);
  const field = query("textarea");
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(field,"Fixture only");
    field.dispatchEvent(new window.Event("input",{bubbles:true}));
  });
  for (const message of [/disabled in this local preview/,/Too many reports/,/could not confirm delivery/]) {
    await click(send);
    assert.match(query('[role="alert"]').textContent,message);
    assert.equal(field.value, "Fixture only");
    assert.equal(send.disabled,false);
  }
  await act(async () => { form.requestSubmit(); form.requestSubmit(); });
  assert.equal(requests.length,5);
  for (const request of requests.slice(1)) assert.deepEqual(request,{
    path:"/api/financials/report-problem",method:"POST",body:{description:"Fixture only",website:""},
  });
  const close = query('[aria-label="Close report window"]');
  assert.ok(close.disabled && send.disabled);
  await act(async () => pending.resolve(Response.json({status:"sent"})));
  assert.match(query('dialog [role="status"]').textContent,/technical report was sent/);
  assert.ok(send.disabled && !close.disabled);
  await click(close);
  assert.equal(query("dialog")?.open ?? false, false);
});
