/**
 * Run against a local production build started in normal mode. Uses the
 * reviewer's Playwright installation, not a runtime dependency of the site.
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

const { chromium } = await import("playwright").catch(error => {
  throw new Error("This optional browser check requires Playwright in your local test environment.", { cause: error });
});
const browser = await chromium.launch();
try {
  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
    const page = await browser.newPage({
      viewport: { width, height }, timezoneId: "America/Los_Angeles", serviceWorkers: "block",
      // Local next start otherwise redirects the proxy's HTTP requests to HTTPS.
      extraHTTPHeaders: { "X-Forwarded-Proto": "https" },
    });
    const unexpected = new Set();
    const errors = [];
    let normal = true;
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => {
      const request = route.request();
      const url = new URL(request.url());
      if (normal && seasonalAsset.test(url.href.replaceAll(/%2f/gi, "/"))) unexpected.add(url.pathname);
      if (url.origin !== origin || !["GET", "HEAD"].includes(request.method())) return route.abort();
      if (url.pathname.startsWith("/api/")) return route.abort();
      return route.continue();
    });

    for (const path of ["/", "/about", "/statistics", "/leadership", "/election-information"]) {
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
      assert.deepEqual([...unexpected], [], `Unexpected seasonal requests on ${path} at ${width}px`);
    }

    // Switch the same hydrated homepage in and out of the visual editor preview.
    await page.goto(origin, { waitUntil: "load" });
    const main = await page.locator("#main-content").elementHandle();
    assert.deepEqual([...unexpected], []);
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
    console.log(`${width}px – five normal pages, no seasonal requests, winter preview and return passed.`);
  }
} finally {
  await browser.close();
}
