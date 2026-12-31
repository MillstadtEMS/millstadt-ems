// Run after npm run build in a disconnected checkout. Use the actual Next
// production server and one process for both sides of each Chicago midnight.
import assert from "node:assert/strict";
import { once } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { test } from "node:test";

const paths = [
  "/", "/about", "/leadership", "/financials-information-hub", "/fleet",
  "/kids-club", "/donate", "/forms", "/offline", "/station/login", "/board/login", "/lounge/login",
];
const cases = [
  ["2026-12-29T05:59:59Z", "winter"],
  ["2026-12-29T06:00:00Z", "normal"],
  ["2027-01-01T18:00:00Z", "normal"],
  ["2027-01-02T05:59:59Z", "normal"],
  ["2027-01-02T06:00:00Z", "normal"],
  ["2027-11-18T05:59:00Z", "normal"],
  ["2027-11-18T06:00:00Z", "winter"],
  ["2027-12-15T18:00:00Z", "winter"],
  ["2028-01-02T05:59:59Z", "winter"],
  ["2028-01-02T06:00:00Z", "normal"],
  ["2028-11-18T06:00:00Z", "winter"],
  ["2029-01-02T06:00:00Z", "normal"],
];

function checkFirstResponse(html, route, season) {
  const winter = season === "winter";
  assert.match(html, new RegExp('<html[^>]*data-mems-season="' + season + '"'), route);
  const tags = html.match(/<meta[^>]+(?:property="og:image"|name="twitter:image")[^>]*>/g) ?? [];
  const noCard = ["/offline", "/station/login", "/board/login", "/lounge/login"].includes(route);
  assert.equal(tags.length, noCard ? 0 : 2, route);
  const financial = route === "/financials-information-hub";
  const file = winter
    ? (financial ? "winter/share-financial-transparency.jpg" : "winter/share-millstadt.jpg")
    : (financial ? "financial-transparency/millstadt-ems-financial-transparency.png" : "millstadt-ems/logo.png");
  for (const tag of tags) assert.ok(tag.includes("/images/" + file), route + " " + tag);
  if (route === "/station/login") {
    // The public sign-in shell uses one fingerprinted, year-round wordmark.
    const logo = html.replaceAll(/%2f/ig, "/").match(/\/_next\/(static\/media\/millstadt-wordmark\.[\w-]+\.png)/);
    assert.ok(logo, route);
    assert.deepEqual(readFileSync(".next/" + logo[1]), readFileSync("public/images/winter/kit/millstadt-wordmark.png"));
  }
  if (winter) return;
  assert.doesNotMatch(html.replaceAll(/%2f/ig, "/"), /\/images\/winter\/|lucide-snowflake|data-winter-signs|winter-soundtrack/, route);
  // Dynamic imports can still share a generated stylesheet with the shell.
  const sheets = [...html.matchAll(/<link\b[^>]*href="\/_next\/(static\/chunks\/[\w.-]+\.css)[?"]/g)];
  assert.ok(sheets.length, "No compiled CSS for " + route);
  for (const [, path] of sheets) {
    assert.doesNotMatch(readFileSync(".next/" + path, "utf8"),
      /\/images\/winter\/|winter-village-title|data-station-climb|data-winter-video|data-hanging-chief/,
      route + " linked seasonal CSS in " + path);
  }
}

test("initial HTML, social images and styles switch without rebuilding", async t => {
  assert.ok(existsSync(".next/BUILD_ID"), "Run npm run build first");
  for (const file of [".env", ".env.production", ".env.local", ".env.production.local"]) {
    assert.ok(!existsSync(file), "Run only in a clean local checkout without " + file);
  }
  assert.ok(!process.env.DATABASE_URL && !process.env.POSTGRES_URL, "Use an isolated environment without credentials");
  process.env.NODE_ENV = "production";
  process.env.NEXT_TELEMETRY_DISABLED = "1";
  process.env.PUBLIC_CONTENT_DATABASE_DISABLED = "true";
  for (const key of ["PUBLIC_SEASONAL_THEME_OVERRIDE", "PUBLIC_SEASONAL_THEMES_JSON", "DISABLE_PUBLIC_SEASONAL_THEMES"]) {
    delete process.env[key];
  }

  // Change wall time only in this test process. Native timers, Date.parse,
  // the machine clock and the server's Chicago time zone logic stay intact.
  const RealDate = Date;
  let now = RealDate.parse(cases[0][0]);
  globalThis.Date = new Proxy(RealDate, {
    construct(target, args, ctor) { return Reflect.construct(target, args.length ? args : [now], ctor); },
    apply() { return new RealDate(now).toString(); },
    get(target, key) { return key === "now" ? () => now : target[key]; },
  });
  t.after(() => { globalThis.Date = RealDate; });
  const { default: next } = await import("next");
  const app = next({ dev: false, hostname: "127.0.0.1" });
  t.after(() => app.close());
  await app.prepare();
  const handle = app.getRequestHandler();
  const server = createServer((req, res) => {
    if (req.method !== "GET" || !paths.includes(req.url)) return res.writeHead(404).end();
    return handle(req, res);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  for (const [instant, season] of cases) {
    now = RealDate.parse(instant);
    await t.test(instant + " " + season, async () => {
      for (const route of paths) {
        const response = await fetch(origin + route, {
          headers: { "x-forwarded-proto": "https", "user-agent": "Twitterbot/1.0" },
          redirect: "error", signal: AbortSignal.timeout(15000),
        });
        if (route === "/financials-information-hub") {
          // No database setting in this disconnected fixture. The public library is off.
          assert.equal(response.status, 404);
          assert.doesNotMatch(await response.text(), /share-financial-transparency|financial-transparency\/audits\//);
          continue;
        }
        assert.equal(response.status, 200, route);
        checkFirstResponse(await response.text(), route, season);
      }
    });
  }
});
