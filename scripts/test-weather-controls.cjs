// Node 24 with jsdom@31 on NODE_PATH. Run node --import tsx --test scripts/test-weather-controls.cjs.
// Leaflet runs in a DOM with no image loader. The fixture fetcher intercepts every data request.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { registerHooks } = require("node:module");
const { JSDOM } = require("jsdom");
const { window } = new JSDOM('<div id="root"></div>', { url: "https://fixture.invalid/weather", pretendToBeVisual: true });
Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
for (const field of ["Node", "Element", "HTMLElement", "CustomEvent", "requestAnimationFrame", "cancelAnimationFrame", "sessionStorage"]) {
  globalThis[field] = window[field];
}
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
const hooks = registerHooks({ load(url, context, next) {
  if (url.endsWith(".css")) return { shortCircuit: true, format: "module", source: "export default {};" };
  return next(url, context);
} });
const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");
const Weather = require("../app/weather/page.tsx").default;
const Simulator = require("../app/weather-test/page.tsx").default;
const Layout = require("../app/weather-test/layout.tsx").default;
const Aircraft = require("../app/api/public/helicopters/route.ts");
const query = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const button = text => all("button").find(b => b.textContent.trim() === text);
const click = element => act(async () => {
  assert.ok(element);
  element.click();
});
async function mount(t, view) {
  const root = createRoot(query("#root"));
  t.after(() => act(async () => root.unmount()));
  await act(async () => root.render(view));
}
globalThis.fetch = window.fetch = async () => { throw new Error("Network disabled"); };
after(() => { hooks.deregister(); window.close(); });

test("weather simulator is gated before rendering, and all development scenarios work", async t => {
  const env = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = "production";
    assert.throws(() => Layout({ children: h(Simulator) }), e => /NEXT_REDIRECT;replace;\/weather;307;/.test(e.digest));
    process.env.NODE_ENV = "development";
    await mount(t, Layout({ children: h(Simulator) }));
    const choices = all("button[aria-pressed]");
    assert.equal(choices.length, 6);
    for (const index of [1, 2, 3, 4, 5, 0]) {
      await click(choices[index]);
      assert.equal(query('[aria-pressed="true"]'), choices[index]);
      assert.ok(document.body.textContent.includes("Verification Checklist — " + choices[index].textContent));
      assert.ok(document.body.textContent.includes("Ticker color: " + ["GREEN","YELLOW","RED","YELLOW","RED","RED"][index]));
    }
    const messages = [];
    window.addEventListener("weather-test-scenario", event => messages.push(event.detail));
    for (const control of all("button:not([aria-pressed])")) await click(control);
    assert.deepEqual(messages, ["thunderstorm_watch", "thunderstorm_warning", "tornado_watch", "tornado_warning",
      "tornado_pds_watch", "tornado_emergency", "multi", "clear"]);
  } finally {
    if (env === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = env;
  }
});

test("forecast retry has immediate feedback, ignores duplicate attempts and preserves the radar", async t => {
  const grid = Promise.withResolvers();
  let points = 0;
  let radar = 0;
  const signals = [];
  const hazards = Object.fromEntries(["alerts", "fires", "quakes", "gauges"].map(name =>
    [name, { state: "unavailable", checkedAt: new Date().toISOString(), data: [] }]));
  const offline = () => new Response(null, { status: 503 });
  const periods = Array.from({ length: 7 }, (_, i) => ({
    isDaytime: true, name: "Day " + i, temperature: 50, shortForecast: "Cloudy", detailedForecast: "Outlook " + i,
  }));
  const unexpected = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url.includes("api.rainviewer.com")) return ++radar === 1 ? offline() : Response.json({
      radar: { past: [0, 1, 2].map(i => ({ path: "/test/" + i, time: 1798588800 + 600 * i })) },
    });
    if (url === "/api/public/hazards") return Response.json(hazards);
    if (url === "/api/public/helicopters") return offline();
    if (url.startsWith("https://api.adsb.lol/")) return Response.json({ now: Date.now(), ac: [] });
    signals.push(init.signal);
    if (url.includes("/points/")) return ++points === 1 ? offline() : grid.promise;
    if (url === "https://fixture.invalid/forecast") return Response.json({ properties: { periods } });
    if (url.includes("/alerts/")) return Response.json({ features: [{ properties: {
      severity: "Moderate", event: "Test Watch", headline: "Fixture alert",
    } }] });
    if (url.startsWith("https://api.open-meteo.com") || url.includes("/stations/") || url === "/api/metar") return offline();
    unexpected.push(url);
    return offline();
  });
  let zoom, center;
  // jsdom does not complete CSS transitions. Keep the same Leaflet controls without animation.
  require("leaflet").Map.mergeOptions({ zoomAnimation: false, fadeAnimation: false });
  require("leaflet").Map.addInitHook(function () {
    zoom = () => this.getZoom();
    center = () => this.getCenter();
  });
  await mount(t, h(Weather));
  for (let i = 0; i < 100 && !query(".leaflet-control-zoom"); i++) {
    await act(async () => new Promise(resolve => setTimeout(resolve, 10)));
  }
  const map = query("#regional-map");
  assert.ok(map && query(".leaflet-control-zoom"));
  const retry = button("Try Again");
  await act(async () => { retry.click(); retry.click(); });
  assert.equal(points, 2);
  assert.match(document.body.textContent, /Fetching weather data/);
  await act(async () => grid.resolve(Response.json({properties:{forecast:"https://fixture.invalid/forecast"}})));
  assert.equal(signals.length, 7);
  assert.ok(signals.every(signal => signal instanceof AbortSignal));
  assert.match(document.body.textContent, /Current measurements unavailable/);
  assert.match(document.body.textContent, /Fixture alert/);
  assert.equal(query("#regional-map"), map);
  const days = all("#forecast button");
  assert.equal(days.length, 7);
  for (const [i, day] of days.entries()) {
    await click(day);
    const panel = query("#" + day.getAttribute("aria-controls"));
    assert.ok(!panel.hidden && panel.textContent.includes("Outlook " + i));
    await click(day);
    assert.ok(panel.hidden);
  }
  await click(button("Try again"));
  const slider = query("[data-radar-time]");
  assert.equal(slider.value, "2");
  for (const [label, expected] of [["Oldest frame",0], ["Next frame",1], ["Previous frame",0], ["Jump to latest",2]]) {
    await click(query('[title="' + label + '"]'));
    assert.equal(slider.value, String(expected));
  }
  await click(query('[title="Play loop"]'));
  await click(query('[title="Pause"]'));
  assert.ok(query('[title="Play loop"]'));
  const image = query("img.leaflet-tile");
  assert.ok(image);
  await act(async () => image.dispatchEvent(new window.Event("error")));
  assert.match(document.body.textContent, /Some map tiles did not load/);
  await click(button("Retry map"));
  assert.ok(!image.isConnected && !button("Retry map") && query("img.leaflet-tile"));
  assert.equal(zoom(), 7);
  await click(query('[title="Zoom in"]'));
  assert.equal(zoom(), 8);
  await click(query('[title="Zoom out"]'));
  assert.equal(zoom(), 7);
  const home = query('[title="Millstadt, Illinois"]');
  assert.equal(home.style.width, "44px");
  await click(home);
  assert.equal(query(".leaflet-popup-content").textContent, "Millstadt, IL");
  await click(query(".leaflet-popup-close-button"));
  assert.ok(!query(".leaflet-popup-content"));
  await click(query('[title="Zoom in"]'));
  await click(query('[aria-label="Recenter on Millstadt"]'));
  assert.equal(zoom(), 7);

  assert.ok(center().equals([38.45795, -90.08333]));
  // Check the destination on activation without following any outbound links.
  async function activate(anchor, expected) {
    let target;
    anchor.addEventListener("click", e => { e.preventDefault(); target = anchor.href; }, { once: true });
    await click(anchor);
    assert.equal(target, expected);
  }
  for (const [key, target] of Object.entries({
    alerts: "https://www.weather.gov/lsx/", gauges: "https://water.noaa.gov/",
    fires: "https://firms.modaps.eosdis.nasa.gov/map/", quakes: "https://earthquake.usgs.gov/earthquakes/map/",
  })) {
    const detail = query('[aria-controls="reports-' + key + '"]');
    assert.match(detail.textContent, /Data unavailable/);
    await click(detail);
    const region = query("#reports-" + key);
    assert.ok(!region.hidden);
    await activate(region.querySelector("a"), target);
    await click(detail);
    assert.ok(region.hidden);
    const control = query('[aria-describedby="layer-state-' + key + '"]');
    const previous = control.getAttribute("aria-checked");
    await click(control);
    assert.notEqual(control.getAttribute("aria-checked"), previous);
    await click(control);
    assert.equal(control.getAttribute("aria-checked"), previous);
  }
  const helicopters = query('[aria-controls="reports-helicopters"]');
  const toggle = query('[role="switch"][aria-label="Helicopters"]');
  assert.match(helicopters.textContent, /Feed unavailable/);
  await click(helicopters);
  assert.ok(!query("#reports-helicopters").hidden);
  await click(toggle);
  assert.match(helicopters.textContent, /Tap to show positions/);
  await click(helicopters);
  assert.equal(toggle.getAttribute("aria-checked"), "true");
  assert.match(helicopters.textContent, /Feed unavailable/);
  for (const [label, target] of Object.entries({
    "Open ADSB.lol map": "https://adsb.lol/?lat=38.46&lon=-90.09&zoom=9&filterDescription=H..&enableLabels",
    "ADSB.lol": "https://www.adsb.lol/docs/open-data/api",
    "ODbL": "https://opendatacommons.org/licenses/odbl/1-0/",
    "ODbL 1.0": "https://opendatacommons.org/licenses/odbl/1-0/",
    "Leaflet": "https://leafletjs.com/",
    "Regional data": "https://fixture.invalid/api/public/helicopters",
  })) {
    const links = all("a").filter(a => a.textContent.trim() === label);
    assert.ok(links.length, label);
    for (const anchor of links) await activate(anchor, target);
  }
  const api = "https://fixture.invalid/api/public/helicopters";
  const response = await Aircraft.GET(new Request(api));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).state, "ok");
  assert.equal((await Aircraft.GET(new Request(api + "?invalid=1"))).status, 400);
  assert.deepEqual(unexpected, []);
});
