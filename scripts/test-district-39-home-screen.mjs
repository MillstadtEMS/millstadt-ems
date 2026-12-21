// Run against next start or the live site. Never submits login forms.
import assert from "node:assert/strict";

const origin = new URL(process.argv[2] || "http://127.0.0.1:3000");
const local = ["127.0.0.1", "localhost"].includes(origin.hostname);
assert.ok(local || origin.protocol === "https:");
async function get(path) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin.origin);
  const response = await fetch(url, {
    headers: local ? { "x-forwarded-proto": "https" } : {},
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, 200, path);
  return response;
}

function tagValue(html, attr, value, key) {
  const tags = html.match(/<(?:meta|link)\b[^>]*>/gi) || [];
  const matches = tags.filter(tag => tag.includes(attr + '="' + value + '"'));
  assert.equal(matches.length, 1, value);
  return matches[0].match(new RegExp(key + '="([^"]+)"'))?.[1];
}

async function png(path, size) {
  const response = await get(path);
  assert.match(response.headers.get("content-type"), /^image\/png/);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(bytes.readUInt32BE(16), size, path);
  assert.equal(bytes.readUInt32BE(20), size, path);
  return bytes;
}

async function check(path, name, manifest, icon) {
  const page = await get(path);
  const html = await page.text();
  const link = rel => tagValue(html, "rel", rel, "href");
  const meta = key => tagValue(html, "name", key, "content");
  assert.equal(link("manifest"), manifest);
  assert.equal(meta("apple-mobile-web-app-title"), name);
  const apple = new URL(link("apple-touch-icon"), origin);
  if (!local) assert.equal(apple.origin, origin.origin);
  assert.equal(apple.pathname, icon);
  if (path === "/") return;
  for (const key of ["apple-mobile-web-app-capable", "mobile-web-app-capable"]) {
    assert.equal(meta(key), "yes");
  }
  assert.equal(meta("apple-mobile-web-app-status-bar-style"), "black-translucent");
  if (path === "/dev") {
    assert.match(page.headers.get("cache-control"), /no-store/);
    assert.match(html, /<input type="password"[^>]*id="access"/);
    assert.match(html, /href="\/dev\/properties"/);
  } else {
    assert.match(html, /<iframe [^>]*src="\/games\/street-shift\/index.html"/);
    assert.doesNotMatch(html, /\/dev\/properties/);
  }
  const response = await get(manifest);
  assert.match(response.headers.get("content-type"), /^application\/(manifest\+)?json/);
  const app = await response.json();
  for (const key of ["id", "start_url", "scope"]) assert.equal(app[key], path);
  assert.equal(app.name, name);
  assert.equal(app.short_name, name);
  assert.equal(app.display, "standalone");
  for (const size of [192, 512]) {
    assert.ok(app.icons.some(i => i.sizes === size + "x" + size && !i.purpose));
  }
  await Promise.all(app.icons.map(i => png(i.src, parseInt(i.sizes, 10))));
  return png(icon, 180);
}

const [game, dev] = await Promise.all([
  check("/games/emergency-response-39", "District 39", "/district-39.webmanifest", "/games/street-shift/street-shift-180.png"),
  check("/dev", "D39 DEV", "/district-39-dev.webmanifest", "/district-39-icons/dev-180.png"),
  check("/", "Millstadt EMS", "/manifest.json", "/images/millstadt-ems/pwa-icon.png"),
]);
assert.ok(!game.equals(dev), "Separate iPad artwork");
console.log("District 39 and D39 DEV have separate standalone launches, icons and names. EMS home metadata preserved.");
