// Run from the project with jsdom@31 on NODE_PATH: node --import tsx --test scripts/test-public-feed-states.cjs
// This suite renders the real components, substitutes only browser APIs and never goes online.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const { window } = new JSDOM('<div id="root"></div>', { url: "https://localhost/", pretendToBeVisual: true });
const firstPageShow = new Promise(resolve => window.addEventListener("pageshow", resolve, {once:true}));
Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
for (const key of ["Node", "Element", "HTMLElement", "requestAnimationFrame", "cancelAnimationFrame"]) globalThis[key] = window[key];
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
require.extensions[".css"] = mod => { mod.exports = {}; };
const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");
const Statistics = require("../app/lounge/ticker-control/statistics/StaffStats.tsx").default;
const ReleasedMonthlyCalls = require("../components/cad/ReleasedMonthlyCalls.tsx").default;
const { useNavWeather } = require("../components/nav/useNavWeather.ts");
const WeatherDisclosure = require("../components/nav/WeatherDisclosure.tsx").default;
const originalFetch = globalThis.fetch;
globalThis.fetch = async () => { throw Error("No network"); };
after(() => { globalThis.fetch = originalFetch; window.close(); });

async function mount(t, Component, results) {
  // Finish JSDOM's initial navigation before registering refresh listeners.
  await firstPageShow;
  const root = createRoot(document.getElementById("root"));
  const requests = [];
  t.after(() => act(() => root.unmount()));
  t.mock.method(globalThis, "fetch", async url => {
    requests.push(url);
    const body = results.shift();
    return typeof body === "number" ? new Response(null, {status:body}) : Response.json(body);
  });
  await act(async () => root.render(h(Component)));
  return requests;
}
const text = () => document.getElementById("root").textContent;
const byLabel = label => [...document.querySelectorAll("button")].find(btn => btn.textContent.includes(label));

test("the public summary uses only released monthly totals and removes withdrawn months on refresh", async t => {
  const requests = await mount(t, ReleasedMonthlyCalls, [[
    {period:"2026-12", total:88, notes:"Synthetic exercise"},
    {period:"2026-11", total:0},
    {period:"2026-13", total:555},
    {period:"2026-10", total:-12},
  ], []]);
  assert.deepEqual([...document.querySelectorAll("dt")].map(el => el.textContent), ["December 2026", "November 2026"]);
  assert.deepEqual([...document.querySelectorAll("dd")].map(el => el.textContent), ["88", "0"]);
  assert.doesNotMatch(text(), /Synthetic exercise|555|-12/);
  await act(async () => window.dispatchEvent(new window.Event("focus")));
  assert.equal(text(), "");
  assert.deepEqual(requests, ["/api/cad/monthly", "/api/cad/monthly"]);
});

test("a monthly release outage never substitutes a live count or zero", async t => {
  const requests = await mount(t, ReleasedMonthlyCalls, [503]);
  assert.deepEqual(requests, ["/api/cad/monthly"]);
  assert.equal(text(), "");
});

const empty = {count:0, pct:0};
const group = {...empty, categories:[]};
const allClear = {
  year:2027, total:0, groups:{trauma:group, medical:group, uncategorized:group},
  fire:{...empty, still:empty, first:empty, other:empty},
  cardiac:{...empty, medical:0, trauma:0}, months:[], calls:[]
};

test("a staff stats outage does not claim zero calls, and one retry recovers", async t => {
  const requests = await mount(t, Statistics, [503, allClear]);
  assert.match(text(), /unavailable/i);
  assert.doesNotMatch(text(), /No calls recorded/i);
  const retry = byLabel("Try again");
  assert.ok(retry);
  await act(async () => { retry.click(); retry.click(); });
  assert.match(text(), /No calls recorded/i);
  assert.equal(requests.length, 2);
  assert.match(text(), /2027/);
});
test("incomplete statistics are unavailable, never an empty year", async t => {
  await mount(t, Statistics, [{ year:2027, total:0 }]);
  assert.match(text(), /unavailable/i);
  assert.doesNotMatch(text(), /No calls recorded/i);
});
test("a non-empty report expands only categories with records", async t => {
  const medical = {count:1, pct:100, categories:[{name:"Practice", count:1, pct:100}]};
  const report = {...allClear,total:1,groups:{...allClear.groups,medical},calls:[
    {date:"01/02/2027",time:"12:00",nature:"Synthetic exercise",category:"Practice",classification:"medical",fireType:null}
  ]};
  await mount(t, Statistics, [report]);
  await act(async () => byLabel("Medical").click());
  await act(async () => byLabel("Practice").click());
  assert.match(text(), /Synthetic exercise/);
  await act(async () => byLabel("Practice").click());
  assert.doesNotMatch(text(), /Synthetic exercise/);
  await act(async () => byLabel("Fire Response").click());
  assert.match(text(), /Still Alarm/);
  assert.ok(!byLabel("Still Alarm"));
});

function WeatherProbe() {
  const { current, alerts, unavailable } = useNavWeather();
  return h(WeatherDisclosure, {alerts:alerts.filter(a => a.rank > 0), menuOpen:false, ribbon:false},
    unavailable ? "Unavailable" : alerts.length ? current.text : "Checking");
}
for (const [name, payload] of [["bad status", 503], ["missing features", {}], ["invalid features", {features:null}], ["invalid alert", {features:[{}]}]]) {
  test("weather " + name + " never becomes an all-clear", async t => {
    await mount(t, WeatherProbe, [payload]);
    assert.equal(text(), "Unavailable");
  });
}
test("a verified empty forecast permits all-clear", async t => {
  await mount(t, WeatherProbe, [{features:[]}]);
  assert.match(text(), /NO ACTIVE WEATHER ALERTS/);
});
test("missing optional headlines preserve the event and ranked alerts open and dismiss", async t => {
  await mount(t, WeatherProbe, [{features:[
    {properties:{event:"Test Advisory",severity:"Moderate",headline:null}},
    {properties:{event:"Test Warning",severity:"Severe",headline:"Test warning",description:"* WHAT... Synthetic exercise"}}
  ]}]);
  assert.match(text(), /^TEST WARNING/);
  const trigger = document.querySelector("button");
  assert.match(trigger.getAttribute("aria-label"), /^2 active/);
  await act(async () => trigger.click());
  assert.match(text(), /Synthetic exercise/);
  assert.match(text(), /Test Advisory/i);
  await act(async () => document.dispatchEvent(new window.KeyboardEvent("keydown", { key:"Escape" })));
  assert.equal(trigger.getAttribute("aria-expanded"),"false");
});

test("a particularly dangerous thunderstorm watch keeps its actual event", async t => {
  await mount(t, WeatherProbe, [{features:[{
    properties:{event:"Severe Thunderstorm Watch",severity:"Severe",headline:"Particularly dangerous situation"}
  }]}]);
  assert.match(text(), /^SEVERE THUNDERSTORM WATCH/);
  assert.doesNotMatch(text(), /TORNADO/);
});
