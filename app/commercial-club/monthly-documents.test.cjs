// Run from the repository root with Node 24 and a temporary jsdom@31.3.0 installation:
//   NODE_PATH="$tmp/node_modules" TZ=Asia/Tokyo node --test app/commercial-club/monthly-documents.test.cjs
// No live services, accounts, uploads or navigation.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { existsSync } = require("node:fs");
const modules = require("node:module");
const { window } = new (require("jsdom").JSDOM)('<div id="root"></div>');
Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
after(() => window.close());
const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");

let blobs = [];
let get = () => { throw new Error("Unexpected request"); };
global.fetch = window.fetch = (url, options = {}) => {
  assert.equal(options.method ?? "GET", "GET");
  assert.ok(url.startsWith("/api/"));
  return get(url, options);
};
const original = modules._load;
modules._load = function (id, ...args) {
  if (id === "@vercel/blob") return { list: async ({ prefix }) => {
    if (!blobs) throw new Error("Synthetic storage error");
    return { blobs: blobs.filter(b => b.pathname.startsWith(prefix)) };
  } };
  if (id === "@vercel/blob/client") return { upload: () => assert.fail("No uploads") };
  if (id === "next/server") return { NextResponse: Response };
  if (id.endsWith(".css")) return {};
  if (id === "next/image" || id.endsWith("/SectionDivider")) return () => null;
  if (id.endsWith("/PublicChrome")) return { PublicPageHero: () => null };
  return original.call(this, id, ...args);
};
const load = file => require("tsx/cjs/api").require(path.resolve(__dirname, "..", file), __filename);
const { chicagoMonth, archiveYears, MONTHS } = load("commercial-club/documentMonth.ts");
const routes = Object.fromEntries(["commercial-club/latest", "commercial-club/docs", "senior-center/docs"].map(key =>
  ["/api/" + key, load("api/" + key + "/route.ts").GET]));
const views = Object.fromEntries(["commercial-club", "senior-center", "bulletin", "admin/commercial-club", "admin/senior-center"].map(key =>
  [key, load(key + "/page.tsx").default]));
modules._load = original;
const read = url => routes[url.split("?")[0]]({ url: "https://fixture.invalid" + url });
const query = selector => document.querySelector(selector);
const field = name => query('[aria-label="' + name + '"]');
const change = (name, value) => act(async () => {
  const select = field(name);
  select.value = value;
  assert.equal(select.value, value);
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
});
const retry = () => act(async () => query("[role=alert] button").click());
async function mount(t, source) {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2031-01-01T05:59:00Z") });
  const root = createRoot(query("#root"));
  t.after(() => act(async () => root.unmount()));
  await act(async () => root.render(h(views[source])));
}

test("Chicago month boundaries in winter and summer and a growing archive", () => {
  for (const [time, month, year] of [
    ["2031-01-01T05:59:59Z", "december", "2030"], ["2031-01-01T06:00Z", "january", "2031"],
    ["2031-07-01T04:59:59Z", "june", "2031"], ["2031-07-01T05:00Z", "july", "2031"],
  ]) assert.deepEqual(chicagoMonth(new Date(time)), { month, year });
  assert.equal(archiveYears(2024, "2030").at(-1), "2032");
  assert.equal(archiveYears(2024, "2030", "2021")[0], "2021");
});

for (const source of ["commercial-club", "senior-center"]) {
  test(source + " and its admin selector use Chicago and expose every month and archive year", async t => {
    get = read;
    blobs = [];
    await mount(t, source);
    assert.equal(field("Month").value, "december");
    assert.equal(field("Year").value, "2030");
    for (const month of MONTHS) {
      await change("Month", month);
      assert.ok(query("h2").textContent.toLowerCase().includes(month));
      assert.equal(query("[role=alert]"), null);
    }
    assert.equal(query("a"), null);
    assert.match(document.body.textContent, /Not yet posted|No newsletter/);
    await change("Year", "2032");
    assert.match(query("h2").textContent, /2032/);
    const invalid = await read("/api/" + source + "/docs?month=other&year=2032");
    assert.equal(invalid.status, 400);
    const current = await (await read("/api/" + source + "/docs")).json();
    assert.equal(current.month, "december");
    assert.equal(current.year, "2030");
  });

  test("admin/" + source + " covers all months and upcoming upload years without uploads", async t => {
    await mount(t, "admin/" + source);
    assert.equal(field("Month").value, "december");
    assert.equal(field("Year").value, "2030");
    for (const month of MONTHS) await change("Month", month);
    await change("Year", source === "commercial-club" ? "2024" : "2025");
    await change("Year", "2032");
  });

  test(source + " ignores stale responses and hides old PDFs during errors", async t => {
    const delayed = Promise.withResolvers();
    let signal;
    const document = (month, year) => {
      const url = "/test/" + month + ".pdf";
      return Response.json({ month, year, url, docs: { menu: url } });
    };
    get = async (url, options) => {
      if (url.includes("/latest")) return Response.json({ month: null, year: null });
      const { month, year } = Object.fromEntries(new URL(url, "https://fixture.invalid").searchParams);
      if (month === "february") { signal = options.signal; return delayed.promise; }
      return document(month, year);
    };
    await mount(t, source);
    assert.equal(query("a").getAttribute("href"), "/test/december.pdf");
    await change("Month", "february");
    assert.equal(query("a"), null);
    assert.ok(query("[role=status]"));
    await change("Month", "march");
    assert.equal(signal.aborted, true);
    await act(async () => delayed.resolve(document("february", "2030")));
    assert.equal(query("a").getAttribute("href"), "/test/march.pdf");
    blobs = null;
    get = read;
    await change("Month", "may");
    assert.equal(query("a"), null);
    assert.ok(query("[role=alert]"));
    blobs = [];
    await retry();
    assert.equal(query("[role=alert]"), null);
    assert.match(window.document.body.textContent, /Not yet posted|No newsletter/);
  });
}

test("initial latest newsletter cannot override a manual selection", async t => {
  const delayed = Promise.withResolvers();
  let signal;
  blobs = [];
  get = (url, opts) => {
    if (url.endsWith("latest")) { signal = opts.signal; return delayed.promise; }
    return read(url);
  };
  await mount(t, "commercial-club");
  await change("Month", "january");
  assert.ok(signal.aborted);
  await act(async () => delayed.resolve(Response.json({ month: "may", year: "2026" })));
  assert.equal(query("h2").textContent, "January 2030");
});

test("failed latest lookup can retry and find the most recent uploaded PDF", async t => {
  get = read;
  blobs = null;
  await mount(t, "commercial-club");
  assert.ok(query("[role=alert]"));
  blobs = ["2026/april", "2027/may", "2027/june"].map(item => ({
    pathname: "commercial-club/" + item + "_newsletter.pdf", url: "/test/" + item + ".pdf",
  }));
  await retry();
  assert.equal(query("h2").textContent, "June 2027");
  assert.equal(query("a").getAttribute("href"), "/test/2027/june.pdf");
});

test("Senior Center still serves all three archived April PDFs during storage failure", async t => {
  blobs = null;
  get = read;
  await mount(t, "senior-center");
  await change("Year", "2026");
  await change("Month", "april");
  const links = [...document.querySelectorAll("a")];
  assert.equal(links.length, 3);
  assert.match(query("[role=status]").textContent, /archived/);
  for (const link of links) {
    assert.ok(existsSync(path.join(__dirname, "../../public", link.getAttribute("href"))));
    assert.equal(link.rel, "noopener noreferrer");
    link.addEventListener("click", event => event.preventDefault());
    link.click();
  }
});

test("bulletin error, retry and Chicago date of posting", async t => {
  get = async () => Response.json({}, { status: 500 });
  await mount(t, "bulletin");
  assert.ok(query("[role=alert]"));
  get = async () => Response.json([{ id: "test", title: "Offline test", body: "Fixture", createdAt: "2031-01-01T05:59Z" }]);
  await retry();
  assert.match(document.body.textContent, /December 31, 2030/);
});
