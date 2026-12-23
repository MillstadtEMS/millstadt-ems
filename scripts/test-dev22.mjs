// Run with Node 22.18+ from the site root. No live data or server required.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script } from "node:vm";

const base = "/DEV22";
const game = base + "/night-watch";
const pages = new Map();
for (const path of [base, game]) {
  const route = await import("../app" + path + "/route.ts");
  const result = await route.GET();
  assert.equal(result.status, 200);
  assert.match(result.headers.get("Content-Type"), /^text\/html/);
  assert.match(result.headers.get("X-Robots-Tag"), /noindex/);
  const doc = await result.text();
  pages.set(path, doc);
  const ids = [...doc.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, asset] of doc.matchAll(/(?:src|href)="(\/dev22-media\/[^"]+)"/g)) {
    assert((await readFile("public" + asset)).length > 0, asset);
  }
  new Script(doc.match(/<script>([\s\S]+)<\/script>/)[1], { filename: path });
}
for (const mode of ["call", "tour", "fly"]) {
  assert(pages.get(base).includes('href="' + game + "#" + mode + '"'));
}
for (const id of ["views", "units", "fly", "flyScene", "flyBay", "rise", "lower"]) {
  assert(pages.get(game).includes('id="' + id + '"'), id);
}
assert.doesNotMatch(pages.get(game), /<iframe|<script[^>]+src=|fetch\(|XMLHttpRequest/i);
const manifest = JSON.parse(await readFile("public/dev22-media/launch.webmanifest", "utf8"));
assert.equal(manifest.start_url, base);
assert.equal(manifest.scope, base);
for (const icon of manifest.icons) {
  const data = await readFile("public" + icon.src);
  assert.equal(icon.sizes, data.readUInt32BE(16) + "x" + data.readUInt32BE(20));
}
console.log("DEV22 page responses, game entry points, icons and controls passed.");
