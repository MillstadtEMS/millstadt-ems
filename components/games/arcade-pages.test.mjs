import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const file = path => readFile(new URL("../../" + path, import.meta.url));
const menu = (await file("app/games/page.tsx")).toString();
const originals = await Promise.all([
  "public/images/millstadt-ems/logo.png",
  "public/images/millstadt-ems/medic-3935.webp",
  "public/games/first-response-cup/racing-sans-one-latin-400-normal.woff2",
  "public/games/first-response-cup/barlow-condensed-latin-800-normal.woff2",
].map(file));

for (const id of ["pack-the-rig", "code-word", "crossword-to-the-rescue", "ready-set-safe-bingo", "gear-match"]) {
  test(id + " has its own arcade entry, district artwork, storage and restricted inline code", async () => {
    const root = "/games/" + id + "/";
    const page = (await file("public" + root + "index.html")).toString();
    assert.equal(menu.split('href="' + root + 'index.html"').length, 2);
    assert.ok(menu.includes('src="' + root + 'cover.webp"'));
    assert.equal((await file("public" + root + "cover.webp")).subarray(8, 12).toString(), "WEBP");
    for (const bytes of originals) assert.ok(page.includes(bytes.toString("base64")));
    assert.ok(page.includes("mems." + id + ".v1"));
    assert.match(page.replace(/<[^>]*>/g, ""), /This is a game\. For a real emergency, call 911\./);
    assert.doesNotMatch(page, /href="tel:|unsafe-inline|unsafe-eval|<script[^>]* src=|\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\s*\(|document\.cookie/);
    const ids = [...page.matchAll(/\bid="([\w-]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, "Duplicate element ID");
    const [, policy] = page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
    assert.match(policy, /^default-src 'none';/);
    for (const tag of ["script", "style"]) {
      const blocks = [...page.matchAll(new RegExp("<" + tag + "[^>]*>([\\s\\S]+?)</" + tag + ">", "g"))];
      const expected = blocks.map(([, code]) => "'sha256-" + createHash("sha256").update(code).digest("base64") + "'");
      assert.ok(policy.split("; ").includes(tag + "-src " + expected.join(" ")));
    }
  });
}
