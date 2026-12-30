/**
 * Run against a local production build started in normal mode. Uses the
 * reviewer's Playwright installation for interaction checks. Pass --ssr-only
 * to check the initial HTML and linked production chunks with Node alone.
 */
import assert from "node:assert/strict";

const input = process.argv[2];
assert.ok(input, "Pass the URL of the local normal-mode build.");
const { origin, hostname, protocol } = new URL(input);
assert.ok(protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(hostname),
  "This check requires a local HTTP preview.");
const scene = [
  "[data-winter-video]", "[data-winter-signs]", "[data-winter-ornament]",
  "[data-winter-parade]", "[data-snowball-sky]", "#christmas-in-millstadt",
  ".winter-snowfall", "#winter-soundtrack", "[data-snow-aim]", "[data-snowball-timeout]",
  "[data-board-holly]", "[data-board-lights]", "[data-winter-roof]",
].join(",");
const seasonalAsset = /\/(?:api|images)\/winter\/|youtube\.com\/embed\/ByK84WFMaJw|christmas-|winter-soundtrack/i;
const seasonalScene = /data-winter-video|data-snowball-(?:sky|timeout)|christmas-in-millstadt|_winterLane\b|\/api\/winter\/snowfall|winter-soundtrack|data-board-(?:holly|lights)|\/images\/winter\/evergreen-swag\.webp/i;
const paths = ["/", "/about", "/statistics", "/leadership", "/election-information", "/offline"];
const headers = { "X-Forwarded-Proto": "https" };

// An import graph alone won't catch Next merging scene CSS with another
// stylesheet. Inspect the actual same-origin assets named by the response.
const checked = new Set();
async function localText(path) {
  const response = await fetch(origin + path, { headers, redirect: "error" });
  assert.equal(response.status, 200, path);
  return response.text();
}
const initialPaths = [...paths, "/station/login"];
for (const path of initialPaths) {
  const html = await localText(path);
  assert.match(html, /<html[^>]*data-mems-season="normal"/, path);
  assert.doesNotMatch(html.replaceAll(/%2f/gi, "/"), /\/images\/winter\//, path);
  const assets = [...html.matchAll(/<(?:link|script)\b[^>]+?\b(?:href|src)="(\/_next\/static\/[^"]+\.(?:css|js)(?:\?[^"]*)?)"/g)];
  assert.ok(assets.some(([, url]) => url.includes(".css")), `Missing production styles for ${path}`);
  assert.ok(assets.some(([, url]) => url.includes(".js")), `Missing production scripts for ${path}`);
  for (const [, asset] of assets) {
    if (checked.has(asset)) continue;
    checked.add(asset);
    const match = seasonalScene.exec(await localText(asset));
    assert.ok(!match, `Seasonal code (${match?.[0]}) in ${asset} on ${path}`);
  }
}
console.log(`${initialPaths.length} regular pages and ${checked.size} linked startup assets passed.`);
if (process.argv.includes("--ssr-only")) process.exit(0);

const { chromium } = await import("playwright").catch(error => {
  throw new Error("This optional browser check requires Playwright in your local test environment.", { cause: error });
});
const browser = await chromium.launch();
try {
  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
    const page = await browser.newPage({
      viewport: { width, height }, timezoneId: "America/Los_Angeles", serviceWorkers: "block",
      // Local next start otherwise redirects the proxy's HTTP requests to HTTPS.
      extraHTTPHeaders: headers,
    });
    const unexpected = new Set();
    const pending = [];
    const errors = [];
    let normal = true;
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      const { pathname } = new URL(response.url());
      if (!normal || !/^\/_next\/static\/.*\.(js|css)$/.test(pathname)) return;
      pending.push(response.text().then(source => {
        if (seasonalScene.test(source)) unexpected.add(pathname);
      }).catch(error => errors.push(`${pathname} ${error.message}`)));
    });
    await page.route("**/*", route => {
      const request = route.request();
      const url = new URL(request.url());
      if (normal && seasonalAsset.test(url.href.replaceAll(/%2f/gi, "/"))) unexpected.add(url.pathname);
      if (url.origin !== origin || !["GET", "HEAD"].includes(request.method())) return route.abort();
      if (url.pathname.startsWith("/api/")) return route.abort();
      return route.continue();
    });

    for (const path of paths) {
      // This request starts in a navigation effect, so it also proves hydration ran.
      const hydrated = page.waitForRequest(req => req.url().includes("/api/public/board-minutes/has-published"));
      const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, path);
      const html = await response.text();
      assert.match(html, /<html[^>]*data-mems-season="normal"/, path);
      assert.doesNotMatch(html.replaceAll(/%2f/gi, "/"), /\/images\/winter\//, path);
      await hydrated;
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState("load");
      await page.waitForFunction(() => document.documentElement.dataset.memsSeason === "normal");
      assert.equal(await page.locator(scene).count(), 0, path);
      assert.equal(await page.locator('meta[content*="/images/winter/"]').count(), 0, path);
      await Promise.all(pending);
      assert.deepEqual([...unexpected], [], `Unexpected seasonal requests on ${path} at ${width}px`);
    }

    // Switch the same hydrated homepage in and out of the visual editor preview.
    await page.goto(origin, { waitUntil: "load" });
    const main = await page.locator("#main-content").elementHandle();
    assert.deepEqual([...unexpected], []);
    // Preview should work again after the one-time early close.
    await page.clock.setFixedTime(new Date("2027-03-15T12:00:00Z"));
    normal = false;
    await page.evaluate(() => history.replaceState(null, "", "/?preview=ve&season-preview=winter"));
    await page.locator("[data-winter-signs]").first().waitFor({ state: "attached" });
    await page.locator('meta[property="og:image"][content*="/images/winter/"]').waitFor({ state: "attached" });
    await page.evaluate(() => history.replaceState(null, "", "/"));
    await page.waitForFunction(selector => (
      document.documentElement.dataset.memsSeason === "normal" &&
      !document.querySelector(selector) && !document.querySelector('meta[content*="/images/winter/"]')
    ), scene);
    assert.ok(await main.evaluate(element => element.isConnected), "Season change remounted the main content");
    assert.deepEqual(errors, [], "Uncaught errors during the season check");
    await page.close();
    console.log(`${width}px – ${paths.length} normal pages, no seasonal requests, winter preview and return passed.`);
  }
} finally {
  await browser.close();
}
