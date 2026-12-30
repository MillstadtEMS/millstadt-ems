'use strict';

// OUT=review node scripts/find-the-rig-check.cjs http://localhost:3000/games/find-the-rig/index.html --postcards
// --world1 checks the first ten levels only. Omit for the full release check.
// Set PLAYWRIGHT_MODULE or PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH for non-default installs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:3000/games/find-the-rig/index.html';
const out = process.env.OUT;
const worldOne = args.includes('--world1');
const round = Number(args.find((a) => a.startsWith('--round='))?.split('=')[1] || 0);
assert([0, 1, 2].includes(round), 'Use --round=0, --round=1 or --round=2');
const limit = worldOne ? 10 : 100;

// Observe the actual frame, including its camera. This wrapper runs only in the
// test browser. Pointer handling, level loading and scoring stay unmodified.
async function observe(route) {
  const response = await route.fetch();
  const body =
    (await response.text()) +
    `
    ;(() => {
      const { paint, draw } = Art;
      const pages = new WeakMap();
      Art.paint = async level => {
        const scene = await paint(level);
        pages.set(scene, level);
        return scene;
      };
      Art.draw = (ctx, scene) => {
        if (ctx.canvas.id === 'field') {
          window.__observedFrame = {scene, level:pages.get(scene).n, round:pages.get(scene).round, camera:ctx.getTransform()};
        }
        return draw(ctx, scene);
      };
    })();
  `;
  await route.fulfill({ response, body });
}

// Executed in Chromium, in the same classic-script context as the game.
function measure({ level, round }) {
  const { scene, camera } = window.__observedFrame;
  const canvas = document.getElementById('field');
  const bounds = canvas.getBoundingClientRect();
  const page = Atlas.variant(Atlas.pages[level - 1], round);
  const check = (condition, reason) => {
    if (!condition) throw new Error('Level ' + level + ' · ' + reason);
  };
  const buffer = (w, h) => {
    const box = document.createElement('canvas');
    box.width = w;
    box.height = h;
    return box.getContext('2d', { willReadFrequently: true });
  };
  const targets = scene.trucks.filter((t) => t.correct);
  const decoys = scene.trucks.filter((t) => !t.correct);
  const requested = (items, expected) =>
    items.length === expected.length && expected.every((id) => items.some((t) => t.id === id));
  check(!!scene.bg.width && !!scene.bg.height, 'no background');
  check(
    targets.length > 0 && targets.length <= 6 && requested(targets, page.wanted),
    'target list differs from the scene',
  );
  check(window.__observedFrame.round === round, 'wrong search round');
  check(
    page.spots.length === 3 && new Set(page.spots.flat()).size === 3 * targets.length,
    'repeated hiding spots',
  );
  check(
    targets.every((t, i) => t.slot === page.hides[i] && t.id === page.wanted[i]),
    'misplaced target',
  );
  check(
    targets.every((t) => Atlas.nearTwins(t.id).some((id) => decoys.some((d) => d.id === id))),
    'missing close match',
  );
  check(decoys.length >= 20 && requested(decoys, page.others), 'comparison list differs from the scene');
  const cards = [...document.querySelectorAll('#targets .target img')];
  check(
    cards.length === targets.length &&
      targets.every((t) => cards.some((img) => img.src === t.im.src && img.naturalWidth)),
    'target card images differ from the scene',
  );

  // Raster comparison catches duplicate artwork under unrelated vehicle IDs.
  const sample = buffer(192, 96);
  const seen = new Set(),
    identities = new Set();
  for (const t of scene.trucks) {
    check(t.im.complete && t.im.naturalWidth && t.im.naturalHeight, 'missing image ' + t.id);
    check(new URL(t.im.src).pathname.endsWith('/' + t.id + '.webp'), 'wrong image ' + t.id);
    sample.clearRect(0, 0, 192, 96);
    sample.drawImage(t.im, 0, 0, 192, 96);
    const image = sample.canvas.toDataURL();
    const identity = Atlas.identity(t.id);
    check(!seen.has(image), 'identical artwork ' + t.id);
    check(!identities.has(identity), 'duplicate vehicle ' + identity);
    seen.add(image);
    identities.add(identity);
  }

  const screenPoint = (x, y) => {
    const pixel = camera.transformPoint({ x, y });
    return [
      bounds.left + (pixel.x * bounds.width) / canvas.width,
      bounds.top + (pixel.y * bounds.height) / canvas.height,
    ];
  };
  const bait = decoys[0];
  const spot = bait.hit.findIndex((pixel, k) => {
    if (!pixel) return false;
    const x = k % bait.width,
      y = Math.floor(k / bait.width);
    if (x < 3 || y < 3 || x >= bait.width - 3 || y >= bait.height - 3) return false;
    for (let dx = -3; dx <= 3; dx++)
      for (let dy = -3; dy <= 3; dy++) if (!bait.hit[k + dx + bait.width * dy]) return false;
    return true;
  });
  check(spot >= 0, 'comparison vehicle is invisible');
  const decoy = screenPoint(bait.x + (spot % bait.width) + 0.5, bait.y + Math.floor(spot / bait.width) + 0.5);

  const measured = scene.trucks.map((t) => {
    const { width: w, height: h, id } = t;
    check(t.x >= 0 && t.y >= 0 && t.x + w <= Art.W && t.y + h <= Art.H, id + ' outside scene');
    check(t.hit.length === w * h, id + ' wrong hit mask dimensions');
    const scratch = buffer(w, h);
    scratch.drawImage(t.im, 0, 0, w, h);
    const source = scratch.getImageData(0, 0, w, h).data;
    scratch.clearRect(0, 0, w, h);

    // A foreground layer from a *different* truck can cover this one. Account
    // for it in addition to the local cover in the game's hit mask.
    for (const next of scene.trucks.slice(scene.trucks.indexOf(t) + 1)) {
      scratch.drawImage(next.im, next.x - t.x, next.y - t.y, next.width, next.height);
      scratch.drawImage(next.view, next.left - t.x, next.top - t.y, next.view.width / 2, next.view.height / 2);
    }
    const over = scratch.getImageData(0, 0, w, h).data;
    const curtain = buffer(w * 2, h * 2);
    curtain.drawImage(t.view, (t.left - t.x) * 2, (t.top - t.y) * 2);
    const opacity = curtain.getImageData(0, 0, w * 2, h * 2).data;
    const [x0, y0, x1, y1] = t.cue;
    check(x1 - x0 >= 0.15 && y1 - y0 >= 0.09, 'recognition area too small ' + id);
    check(w <= 160, 'oversized vehicle ' + id);
    let total = 0,
      exposed = 0,
      core = 0,
      readable = 0,
      best = Infinity,
      point;
    const mask = new Uint8Array(w * h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const p = j * w + i,
          alpha = p * 4 + 3;
        if (source[alpha] < 132) {
          check(!t.hit[p], id + ' transparent pixel is clickable');
          continue;
        }
        const visible = opacity[8 * (2 * j * w + i) + 3] < 96 && over[alpha] < 96;
        if (id === 'r-f550' && i / w > 0.61 && i / w < 0.7 && j / h > 0.07 && j / h < 0.13)
          check(visible, 'F-550 light bar covered');
        check(visible === (t.hit[p] === 1), 'covered artwork can be selected on ' + id);
        total++;
        if (visible) {
          exposed++;
          mask[p] = 1;
        }
        if ((i + 0.5) / w >= x0 && (i + 0.5) / w <= x1 && (j + 0.5) / h >= y0 && (j + 0.5) / h <= y1) {
          core++;
          if (visible) readable++;
        }
      }
    const ratio = exposed / total,
      center = readable / core;
    check(
      exposed >= 1000 && readable >= 100 && ratio >= 0.28 && ratio <= 0.57 && center >= 0.95,
      id + ' visible ' + ratio + ' core ' + center + ' covered ' + (total - exposed),
    );

    if (!t.correct) return null;
    // Aim for a solid patch so subpixel rounding cannot hit a transparent edge.
    for (let j = 4; j < h - 4; j++)
      for (let i = 4; i < w - 4; i++) {
        const distance = (i - w * 0.5) ** 2 + (j - h * 0.42) ** 2;
        if (distance >= best || !mask[j * w + i]) continue;
        let solid = true;
        for (let dy = -4; dy <= 4 && solid; dy++)
          for (let dx = -4; dx <= 4; dx++) {
            if (!mask[(j + dy) * w + i + dx]) {
              solid = false;
              break;
            }
          }
        if (solid) {
          best = distance;
          point = screenPoint(t.x + i + 0.5, t.y + j + 0.5);
        }
      }
    check(point && document.elementFromPoint(...point) === canvas, id + ' has no clear on-screen click point');
    return { id, ratio, core: center, cover: t.cover, anchor: [t.anchorX, t.anchorY], point };
  });
  return { targets: measured.filter(Boolean), decoy };
}

async function checkPostcards(browserPage) {
  const counts = await browserPage.evaluate(async () => {
    const matched = new Map();
    let exits = 0;
    for (let n = 1; n <= 100; n++) {
      const ids = new Set();
      Postcards.open(
        n,
        [],
        (id) => ids.add(id),
        () => exits++,
      );
      const tiles = [...document.querySelectorAll('#rigPostcards .pc-tile')];
      if (tiles.length !== 20) throw new Error('Incomplete postcard page ' + n);
      await Promise.all(tiles.map((tile) => tile.querySelector('img').decode()));
      for (let i = 0; i < 20; i++) {
        const src = document.querySelector('#rigPostcards .pc-detail img').src;
        const button = tiles.find((tile) => tile.querySelector('img').src === src);
        if (!button || button.classList.contains('pc-found'))
          throw new Error('Missing or repeated photo on page ' + n);
        button.click();
        if (!button.classList.contains('pc-found')) throw new Error('Match not registered on page ' + n);
      }
      if (ids.size !== 20 || !Postcards.back()) throw new Error('Unfinished postcard page ' + n);
      for (const id of ids) matched.set(id, 1 + (matched.get(id) || 0));
    }
    return [exits, matched.size, VAULT.filter((v) => matched.get(v.id) === 2).length];
  });
  assert.deepEqual(counts, [100, 1000, 1000], 'Every Rig Vault ambulance must be matched twice');
  console.log('Postcards passed · 2,000 matches across 100 pages');
}

async function run() {
  if (out) fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    args: process.env.CHROMIUM_ARGS?.split(/\s+/).filter(Boolean) || [],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });
    await p.route(/\/art\.js(?:\?.*)?$/, observe);
    if (round)
      await p.addInitScript((round) => {
        const rounds = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [i + 1, round]));
        localStorage.setItem(
          'mems.findtherig.v1',
          JSON.stringify({ level: 1, stars: {}, album: {}, timed: true, rounds }),
        );
      }, round);
    const response = await p.goto(url);
    assert(response.ok(), 'Could not load ' + url);
    assert.deepEqual(errors, []);
    const { fleet, pages } = await p.evaluate(() => ({ fleet: Object.keys(RIGS), pages: Atlas.pages }));
    if (!worldOne) assert.equal(pages.length, 100, 'Expected all 100 levels');
    assert(pages.length >= limit, 'Incomplete first world');
    const selected = pages.slice(0, limit);
    for (const key of ['title', 'roads', 'cells']) {
      assert.equal(new Set(selected.map((page) => JSON.stringify(page[key]))).size, limit, 'Repeated ' + key);
    }
    const uses = new Map(fleet.map((id) => [id, 0]));
    const positions = new Set(),
      report = [];
    for (const plan of selected) {
      const n = report.length + 1;
      assert.equal(plan.n, n, 'Level sequence');
      assert.equal(plan.w, Math.floor((n - 1) / 10), 'World sequence');
      // Check the map navigation from an active scene as well as Next.
      if (n === 1) {
        await p.locator('#map').click();
        for (let w = limit / 10 - 1; w >= 0; w--) {
          await p.locator('#worlds [data-world="' + w + '"]').click();
          const numbers = await p
            .locator('#levels [data-level]')
            .evaluateAll((buttons) => buttons.map((b) => Number(b.dataset.level)));
          assert.deepEqual(
            numbers,
            Array.from({ length: 10 }, (_, j) => w * 10 + j + 1),
            'Incorrect map for world ' + (w + 1),
          );
        }
        await p.locator('#levels [data-level="1"]').click();
      } else {
        await p.locator('#next').click();
      }
      await p.waitForFunction(
        (level) =>
          window.__observedFrame?.level === level &&
          document.querySelector('#field').dataset.level === String(level),
        n,
      );
      await p.locator('#fit').click();
      await p.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))),
      );
      const { targets, decoy } = await p.evaluate(measure, { level: n, round });
      const coords = JSON.stringify(targets.map((t) => t.anchor).sort());
      assert(!positions.has(coords), 'Reused target coordinates for level ' + n);
      positions.add(coords);
      if (out) {
        await p.screenshot({
          path: path.join(out, 'level-' + String(n).padStart(3, '0') + '.jpg'),
          quality: 92,
          fullPage: true,
        });
      }
      await p.mouse.click(...decoy);
      assert.equal(await p.locator('#targets .done').count(), 0, 'Comparison awarded a match on ' + n);
      for (const t of targets) {
        assert(uses.has(t.id), 'Unknown target ' + t.id);
        assert.equal(await p.locator('#results[open]').count(), 0, 'Won too early on ' + n);
        await p.mouse.click(...t.point);
        assert.equal(
          await p.locator('#targets .done img[src$="/' + t.id + '.webp"]').count(),
          1,
          'Unregistered click on ' + t.id + ' in ' + n,
        );
        uses.set(t.id, uses.get(t.id) + 1);
      }
      await p.locator('#results[open]').waitFor({ timeout: 5000 });
      assert.equal(
        await p.locator('#stars').getAttribute('aria-label'),
        '3 stars',
        'No-hint rating for level ' + n,
      );
      assert.deepEqual(errors, [], 'Browser errors on level ' + n);
      report.push({ level: n, title: plan.title, targets });
      console.log('Level', n, '·', plan.title, '·', targets.map((t) => t.id).join(', '));
    }
    if (!worldOne) {
      for (const [id, count] of uses) assert(count >= 2, id + ' only targeted ' + count + ' times');
      for (let count = 1; count <= 6; count++)
        assert(
          report.some((row) => row.targets.length === count),
          'No level with ' + count + ' targets',
        );
    }
    if (args.includes('--postcards')) await checkPostcards(p);
    assert.deepEqual(errors, []);
    const all = report.flatMap((row) => row.targets);
    const summary = {
      round,
      levels: report.length,
      clicks: all.length,
      minimumVisible: Math.min(...all.map((t) => t.ratio)),
      maximumVisible: Math.max(...all.map((t) => t.ratio)),
      averageVisible: all.reduce((s, t) => s + t.ratio, 0) / all.length,
      minimumCore: Math.min(...all.map((t) => t.core)),
      uses: Object.fromEntries(uses),
    };
    assert(summary.averageVisible < (worldOne ? 0.42 : 0.39), 'Average rig is too exposed');
    if (!worldOne) {
      const avg = (rows) =>
        rows.flatMap((r) => r.targets).reduce((s, t) => s + t.ratio, 0) / rows.flatMap((r) => r.targets).length;
      assert(avg(report.slice(-10)) < avg(report.slice(0, 10)) - 0.06, 'Final world needs stronger concealment');
    }
    if (out) fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ summary, report }, null, 2) + '\n');
    console.log(JSON.stringify(summary));
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
