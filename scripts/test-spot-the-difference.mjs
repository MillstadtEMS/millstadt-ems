// From the repo root after npm ci: node --test scripts/test-spot-the-difference.mjs
// Uses the canvas implementation already installed with pdfjs-dist. No server,
// upload, or browser required. Check playback and rendered button sizes on devices too.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { createCanvas, loadImage, Path2D } from "@napi-rs/canvas";
import {
  levels,
  homeSafety,
} from "../public/games/spot-the-difference/levels.js";
import { answerArt } from "../public/games/spot-the-difference/art/answers.js";

const root = new URL("../public/games/spot-the-difference/", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const html = read("index.html").replace(/\s+/g, " ");
const answers = {
  station: "aed",
  streets: "helmet",
  call: "911",
  fleet: "ambulance",
  park: "water",
};
const labels = levels.flatMap((l) => l.items);
const width = 900,
  height = 600;

test("EMS Arcade opens the standalone game and all safety topics are included", () => {
  const menu = read("../../../app/games/page.tsx");
  assert.match(
    menu,
    /<a\b[^>]*href="\/games\/spot-the-difference\/index\.html"[^>]*>/,
  );
  assert.match(menu, /src="\/games\/spot-the-difference\/art\/base\.webp"/);
  assert.match(html, /<title>Millstadt EMS: Spot the Difference<\/title>/);
  assert.match(html, /In an emergency, call 911/);
  assert.match(html, /Poison Help: 1-800-222-1222/);
  assert.match(
    html,
    /This game teaches safety basics\. It does not replace first aid or CPR training\./,
  );
  assert.deepEqual(
    levels.slice(0, 5).map((l) => l.scene),
    Object.keys(answers),
  );
  assert.equal(new Set(levels.map((l) => l.badge)).size, levels.length);
  assert.equal(levels.length, 30);
  for (const key of ["scene", "title", "question"])
    assert.equal(new Set(levels.map((l) => l[key])).size, levels.length, key);
  assert.equal(labels.length, 150);
  assert.equal(homeSafety.items.length, 5);
  assert.match(homeSafety.answer, /tell a grown-up/);
  assert.doesNotMatch(html + read("levels.js"), /practice phone/i);
});

for (const [index, level] of levels.entries()) {
  const { scene, items, question, choices, correct } = level;

  test(`${scene} has five distinct lessons, a badge and three illustrated answers`, () => {
    assert.equal(items.length, 5);
    assert.equal(new Set(items.map((item) => item.label)).size, 5);
    for (const line of [
      level.title,
      level.starter,
      level.badge,
      level.retry,
      ...items.flatMap((i) => [i.label, i.lesson]),
    ]) {
      assert.match(line, /\S/);
    }
    assert.equal(new Set(items.map((i) => i.lesson)).size, 5);
    assert.ok(
      readFileSync(new URL(`art/thumbs/${scene}.webp`, root)).length > 1000,
    );
    if (!items[0].path) assert.match(read(`art/${scene}.svg`), /<svg\b/);
    assert.match(question, /\?$/);
    assert.equal(choices.length, 3);
    assert.equal(new Set(choices.map(([id]) => id)).size, 3);
    if (answers[scene]) assert.equal(correct, answers[scene]);
    else
      assert.ok(
        items.some((item) => item.audio === correct.replace("-roll", "")),
        correct,
      );
    assert.ok(choices.some(([id]) => id === correct));
    for (const [id, label] of choices) {
      assert.match(label, /\S/);
      const picture = answerArt(id);
      assert.match(picture, /^<(?:img|svg)\b/, id);
      const file = picture.match(/<img src="([^"]+)"/)?.[1];
      if (file?.endsWith(".svg")) assert.match(read(file), /<svg\b/);
      if (file?.endsWith(".webp"))
        assert.ok(
          readFileSync(
            new URL(file.startsWith("/") ? "../.." + file : file, root),
          ).length > 500,
        );
    }
  });

  test(`${scene} has five separate, reachable image changes`, async () => {
    const masks = items[0].path
      ? items
      : (await import(new URL(`art/${scene}.js`, root))).default;
    assert.equal(masks.length, items.length);
    const ctx = createCanvas(width, height).getContext("2d");
    const pixels = () => ctx.getImageData(0, 0, width, height).data;
    const load = async (suffix) => {
      const image = await loadImage(
        readFileSync(new URL(`art/${scene}${suffix}.webp`, root)),
      );
      assert.equal(
        image.width * height,
        image.height * width,
        "Image must be 3:2",
      );
      return image;
    };
    ctx.drawImage(await load(""), 0, 0, width, height);
    if (level.vehicle) {
      const { src, box } = level.vehicle;
      assert.match(
        src,
        /^\/(?:games\/find-the-rig\/assets\/d-(?:m39(?:25|26|35)|f550)|images\/millstadt-ems\/medic-3935)\.webp$/,
      );
      const rig = await loadImage(readFileSync(new URL("../.." + src, root)));
      assert.ok(Math.abs(rig.width / rig.height - box[2] / box[3]) < 0.025);
      ctx.drawImage(rig, ...box);
    }
    const ready = pixels();
    const sheet = await load("-oops");
    for (const [i, { box, label }] of items.entries()) {
      assert.equal(box.length, 4, label);
      assert.ok(box.every(Number.isFinite), label);
      const [x, y, w, h] = box;
      assert.ok(
        w >= 180 && h >= 180,
        `${label}: target smaller than 180 units`,
      );
      assert.ok(x >= 0 && y >= 0 && x + w <= width && y + h <= height, label);
      for (const other of items.slice(0, i)) {
        const [a, b, c, d] = other.box;
        assert.ok(
          x + w <= a || a + c <= x || y + h <= b || b + d <= y,
          `${label} overlaps ${other.label}`,
        );
      }
      const {
        path,
        pin = [x + w / 2, y + h / 2],
        pose = [0, 0, 1, 1],
      } = masks[i];
      const inside = (px, py) => px >= x && py >= y && px < x + w && py < y + h;
      assert.ok(inside(...pin), `${label}: marker outside target`);
      // Rasterize each path individually. Exclude the blur used to soften the
      // edges so this measures the artwork itself, including disconnected parts.
      const [left, top, sx, sy] = pose;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.clip(new Path2D(path));
      ctx.drawImage(sheet, left, top, width * sx, height * sy);
      ctx.restore();
      const patch = pixels();
      let changed = 0;
      for (let p = 0; p < patch.length; p += 4) {
        if (patch[p + 3] < 128) continue;
        const px = (p / 4) % width,
          py = Math.floor(p / 4 / width);
        if (!inside(px, py))
          assert.fail(`${label}: mask outside target at ${px}, ${py}`);
        // Ignore small compression differences in otherwise identical paint.
        if ([0, 1, 2].some((c) => Math.abs(ready[p + c] - patch[p + c]) > 40))
          changed++;
      }
      assert.ok(changed > 100, `${label}: empty or indistinguishable change`);
    }
  });

  test(`${scene} has local MP3s for the lessons, question and retry`, () => {
    for (const item of items) checkVoice(item.audio);
    checkVoice(`q${index + 1}`);
    checkVoice(`try${index + 1}`);
  });
}

function checkVoice(id) {
  assert.match(id, /^[a-z0-9-]+$/);
  const data = readFileSync(new URL(`voice/${id}.mp3`, root));
  // ID3v2 tag length uses seven bits per byte. Expect an MPEG frame after the tag.
  const first =
    data.toString("ascii", 0, 3) === "ID3"
      ? 10 + data.subarray(6, 10).reduce((n, b) => n * 128 + b, 0)
      : 0;
  assert.ok(
    data.length > first + 2048 &&
      (data.readUInt16BE(first) & 0xffe6) === 0xffe2,
    id,
  );
}

test("Each reused lesson has identical narration and includes shared prompts", () => {
  const lines = new Map();
  for (const { audio, lesson } of labels) {
    if (lines.has(audio)) assert.equal(lesson, lines.get(audio));
    lines.set(audio, lesson);
  }
  for (const id of ["intro", "look", "stars", "badge", "finish"])
    checkVoice(id);
});

test("No real calls or network APIs, only local progress can be saved", () => {
  const policy = html.match(
    /http-equiv="Content-Security-Policy"\s+content="([^"]+)"/,
  )?.[1];
  assert.ok(policy, "Missing game policy");
  for (const directive of [
    "default-src 'none'",
    "connect-src 'none'",
    "form-action 'none'",
    "script-src 'self'",
    "img-src 'self'",
    "media-src 'self'",
  ]) {
    assert.ok(
      policy.split(";").some((rule) => rule.trim() === directive),
      directive,
    );
  }
  assert.match(html, /name="format-detection" content="telephone=no"/);
  assert.match(
    html,
    /<input id="name"[^>]*autocomplete="off"[^>]*spellcheck="false"/,
  );
  const source = readdirSync(root, { recursive: true })
    .filter((path) => /\.(js|html|css|svg)$/.test(path))
    .map(read)
    .join("\n");
  assert.doesNotMatch(
    source,
    /(?:tel|sms|facetime):|<form\b|<iframe\b|\b(?:fetch|sendBeacon|WebSocket|XMLHttpRequest|EventSource)\s*\(/i,
  );
  assert.doesNotMatch(
    source,
    /\b(?:indexedDB|sessionStorage|document\.cookie|speechSynthesis)\b/,
  );
  assert.doesNotMatch(
    source.replaceAll("http://www.w3.org/2000/svg", ""),
    /https?:\/\//i,
  );
  const compact = source.replace(/\s+/g, "");
  assert.equal(compact.match(/localStorage/g)?.length, 3);
  assert.ok(compact.includes("localStorage.getItem(storageKey)"));
  assert.match(
    compact,
    /constprogress=\{current:next,medals:\[\.\.\.medals\],found:stars\.map\(\(?set\)?=>\[\.\.\.set\]\),?\}/,
  );
  assert.match(
    compact,
    /localStorage\.setItem\(storageKey,JSON\.stringify\(progress\),?\)/,
  );
  assert.match(compact, /\$\(["']recipient["']\)\.textContent=/);
});
