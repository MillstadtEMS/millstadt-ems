// Run node --import tsx --test scripts/test-admin-data-states.cjs with jsdom@31 on NODE_PATH.
// In-memory component tests. No requests are forwarded to any database, provider or dispatch service.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const { window } = new JSDOM('<div id="root"></div>', { url: "https://fixture.invalid/", pretendToBeVisual: true });
Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
for (const key of ["Node", "Element", "HTMLElement", "requestAnimationFrame", "cancelAnimationFrame"]) globalThis[key] = window[key];
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
require.extensions[".css"] = module => { module.exports = {}; };
const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");
const routes = [];
const router = { push: p => routes.push(p), refresh() {} };
const params = new URLSearchParams();
require.cache[require.resolve("next/navigation")] = { loaded:true, exports:{
  useParams: () => ({ id: "fixture" }), useSearchParams: () => params, useRouter: () => router,
} };
const pages = {
  analytics: require("../app/admin/analytics/AnalyticsDashboard.tsx").default,
  incidents: require("../app/admin/incidents/page.tsx").default,
  login: require("../app/admin/login-analytics/page.tsx").default,
  applicants: require("../app/admin/applicants/page.tsx").default,
  applicant: require("../app/admin/applicants/[id]/page.tsx").default,
  calls: require("../app/admin/calls/page.tsx").default,
  reports: require("../app/admin/calls/reports/page.tsx").default,
  ticker: require("../app/lounge/ticker-control/TickerControlClient.tsx").default,
};
const { MonthlyReleaseAccess } = require("../components/cad/MonthlyReleasePanel.tsx");
pages.adminCalls = () => h(MonthlyReleaseAccess, {admin:true}, h(pages.calls));
const query = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const text = () => document.body.textContent;
const button = value => all("button").find(b => b.textContent.trim().toLowerCase() === value.toLowerCase());
const click = element => act(async () => { assert.ok(element); element.click(); });
const json = body => Response.json(body);
const failure = () => Response.json({ error: "Offline fixture" }, {status:503});
const submission = {
  id:"fixture", submittedAt:new Date().toISOString(), readAt:"2026-12-29", formType:"Employment Application",
  fields:{ first_name:"Test", last_name:"Applicant", email:"test@example.invalid", position:"EMT" },
};
const workflow = { status:"Applied", statusHistory:[] };
const admin = { employee: { isAdmin:true, isActive:true } };
globalThis.fetch = window.fetch = async () => { throw Error("Network disabled"); };
after(() => window.close());
async function mount(t, name, fixture) {
  const root = createRoot(query("#root"));
  const requests = [];
  t.after(() => act(async () => root.unmount()));
  t.mock.method(globalThis,"fetch", async (url, init = {}) => {
    requests.push([url, init.method ?? "GET"]);
    return fixture(url,init);
  });
  const render = () => act(async () => root.render(h(pages[name],{firstName:"Test",hasPasskey:false})));
  await render();
  return { requests, render };
}
for (const [name, endpoint, valid] of [
  ["incidents","/api/lounge/incidents",{reports:[]}],
  ["login","/api/admin/login-analytics",{employees:[]}],
  ["applicants","/api/admin/applicants",{byId:{}}],
  ["applicant","/api/admin/applicants/fixture",{submission,workflow}],
  ["calls","/api/admin/calls",[]],
  ["ticker","/api/lounge/ticker-control/calls",{calls:[]}],
]) {
  test(name + " distinguishes a failed read from an empty result and retries", async t => {
    let reads = 0;
    const {requests} = await mount(t,name,url => {
      if (url===endpoint) return ++reads===1 ? failure() : json(valid);
      if (url==="/api/lounge/me") return json(admin);
      if (url.startsWith("/api/admin/submissions?type=")) return json([submission]);
      if (url.startsWith("/api/admin/submissions?id=")) return json(submission);
      return json({});
    });
    assert.equal(reads,1);
    assert.ok(query("[role=alert]"));
    assert.ok(!text().includes("Test Applicant"));
    assert.deepEqual(requests.filter(([,method])=>method!=="GET"),[]);
    await click(button("Try again"));
    assert.equal(reads,2);
    assert.equal(query("[role=alert]"),null);
    if (name.startsWith("applicant")) assert.ok(text().includes("Test Applicant"));
  });
}
test("reports end the loading state when the report request fails", async t => {
  let reads=0;
  await mount(t,"reports",url=>{
    if(url==="/api/lounge/me") return json(admin);
    if(url.includes("/reports?")) { reads++; return failure(); }
    return json({categories:[]});
  });
  assert.ok(query("[role=alert]"));
  assert.doesNotMatch(text(),/Crunching/);
  await click(button("Try again"));
  assert.equal(reads,2);
});

function visibility(t) {
  let hidden = false;
  Object.defineProperty(document, "hidden", { configurable:true, get:() => hidden });
  t.after(() => { delete document.hidden; });
  return value => act(async () => {
    hidden = value;
    document.dispatchEvent(new window.Event("visibilitychange"));
  });
}

for (const [name,path] of [["ticker","/api/lounge/ticker-control/calls"], ["reports","/api/admin/calls/reports?"], ["calls","/api/admin/cad-poll"]]) {
  test(name + " pauses five-minute reads in hidden tabs and refreshes once on return", async t => {
    const hide = visibility(t);
    const active = new Map();
    let next = 0;
    t.mock.method(window, "setInterval", (fn, ms) => { active.set(++next,{fn,ms}); return next; });
    t.mock.method(window, "clearInterval", id => active.delete(id));
    await hide(true);
    const {requests} = await mount(t, name, url => {
      if (url === "/api/admin/calls") return json([]);
      if (url.includes("/reports?")) return failure();
      return json({calls:[],categories:[],nightly:false});
    });
    const count = () => requests.filter(([url]) => url.startsWith(path)).length;
    assert.equal(requests.length,0);
    await hide(false);
    assert.equal(count(),1);
    assert.deepEqual([...active.values()].map(item=>item.ms),[300000]);
    const poll = [...active.values()][0].fn;
    await act(async () => poll());
    assert.equal(count(),2);
    await hide(true);
    assert.equal(active.size,0);
    await act(async () => poll());
    assert.equal(count(),2);
    await hide(false);
    assert.equal(count(),3);
    if (name === "calls") {
      assert.equal(requests.filter(([url])=>url==="/api/admin/calls").length,2);
      assert.equal(query("#monthly-release"), null);
    }
  });
}
test("phone editor reloads immediately after a successful change", async t => {
  const call = {id:"sample",dispatchDate:"01/05/2027",dispatchTime:"12:00",dispatchNature:"Exercise",completedAt:null};
  const {requests} = await mount(t,"ticker",(_url,init)=>init.method==="PATCH" ? json({ok:true}) : json({calls:[call]}));
  await click(button("Close call"));
  assert.deepEqual(requests.map(([,method])=>method),["GET","PATCH","GET"]);
});

test("monthly review is lazy, follows the anchor and clears approval when returning", async t => {
  const hide = visibility(t);
  t.after(() => window.history.replaceState(null,"","/"));
  const {requests} = await mount(t,"adminCalls",url=>{
    if (url === "/api/admin/calls") return json([]);
    if (url === "/api/admin/cad-poll") return json({nightly:false});
    return json({ period:new URL(url,window.location.href).searchParams.get("period"),total:0,entries:[],released:null,unchanged:false });
  });
  const reads = () => requests.filter(([url])=>url.startsWith("/api/admin/calls/monthly?")).length;
  const panel = query("#monthly-release");
  assert.equal(panel.open,false);
  assert.equal(reads(),0);
  await act(async () => {
    window.history.replaceState(null,"","#monthly-release");
    window.dispatchEvent(new window.Event("hashchange"));
  });
  assert.equal(panel.open,true);
  assert.equal(reads(),1);
  await click(query("#monthly-release input[type=checkbox]"));
  assert.equal(button("Release monthly total").disabled,false);
  await hide(true);
  assert.equal(reads(),1);
  await hide(false);
  assert.equal(reads(),2);
  assert.equal(button("Release monthly total").disabled,true);
  await act(async () => { panel.open=false; panel.dispatchEvent(new window.Event("toggle")); });
  await hide(true);
  await hide(false);
  assert.equal(reads(),2);
  assert.ok(requests.every(([,method])=>method==="GET"));
});
test("a failed status save leaves the applicant stage intact with feedback and allows one retry", async t => {
  let saves=0;
  const pending=Promise.withResolvers();
  await mount(t,"applicant",(url,init)=>{
    if(init.method==="PATCH") return ++saves===1?pending.promise:json({workflow:{...workflow,status:"Waitlisted"}});
    return json(url.includes("/submissions?")?submission:{submission,workflow});
  });
  const waitlist=button("Waitlist");
  await act(async()=>{waitlist.click();waitlist.click();});
  assert.equal(saves,1);
  assert.ok(waitlist.disabled);
  await act(async()=>pending.resolve(failure()));
  assert.ok(query("[role=alert]"));
  assert.ok(!waitlist.disabled);
  await click(waitlist);
  assert.equal(saves,2);
  assert.equal(query("[role=alert]"),null);
  assert.ok(text().includes("Waitlisted") && !button("Waitlist"));
});

test("supervisor summary can retry and a double export cannot schedule a second request", async t => {
  const summary = {
    overview: { pageViews: 7 }, returning: {}, workflow: {}, security: {},
    communitySurvey: [], geography: [], topPages: [], documentEvents: [],
  };
  const data = {
    summary, preservationHolds: [],
    configuration: { mode: "limited", retention: { incidentHoldDays: 1 }, missingConfiguration: [] },
    identifiedWorkflows: { accessRequests: [], accuracyReports: [] },
  };
  let reads = 0;
  let writes = 0;
  const first = Promise.withResolvers();
  const { requests } = await mount(t, "analytics", (url, options) => {
    if (url.startsWith("/api/admin/analytics/summary?")) return ++reads === 1 ? failure() : json(data);
    assert.equal(url, "/api/admin/analytics/exports");
    assert.equal(JSON.parse(options.body).confirmed, true);
    return ++writes === 1 ? first.promise : json({
      downloadUrl: "#fixture", expiresAt: "2027-01-01T00:00:00Z",
    });
  });
  assert.match(text(), /Offline fixture/);
  await click(button("Try again"));
  assert.equal(reads, 2);
  const download = button("Create protected export");
  assert.ok(download.disabled);
  await click(all("input[type=checkbox]").at(-1));
  await act(async () => { download.click(); download.click(); });
  assert.equal(writes, 1);
  assert.ok(download.disabled);
  assert.match(text(), /Preparing protected export/);
  await act(async () => first.resolve(failure()));
  assert.match(text(), /Offline fixture/);
  assert.equal(download.disabled, false);
  await click(download);
  assert.equal(writes, 2);
  assert.equal(requests.length, 4);
  assert.equal(window.location.hash, "#fixture");
  assert.ok(download.disabled);
  assert.match(text(), /Protected export prepared/);
});
