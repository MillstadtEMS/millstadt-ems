// Exercise native touch events and responsive layouts. The browser test in
// find-the-rig-check.cjs documents the supported binary overrides.
const assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.argv[2] || 'http://127.0.0.1:3000/games/find-the-rig/index.html';
if (process.env.OUT) fs.mkdirSync(process.env.OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
      args: process.env.CHROMIUM_ARGS?.split(/\s+/).filter(Boolean) || [],
    }),
    p = await b.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('requestfailed', (r) => errors.push(r.url()));
  await p.route('**/art.js', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        '\n;{let f=Art.draw;Art.draw=(c,page)=>{window.frame={m:c.getTransform(),page};return f(c,page)}}',
    });
  });
  // A returning player from the original release has no search rounds.
  await p.addInitScript(() => {
    if (!localStorage.getItem('mems.findtherig.v1'))
      localStorage.setItem(
        'mems.findtherig.v1',
        JSON.stringify({ level: 1, stars: { 12: 3 }, album: { 1: ['example'] }, timed: true }),
      );
  });
  await p.goto(url);
  const tap = async (s) => p.locator(s).first().tap(),
    ready = (n) => p.waitForSelector('#field[data-level="' + n + '"]');
  const coord = async (i) =>
    p.evaluate((i) => {
      const t = window.frame.page.trucks.filter((t) => t.correct)[i],
        m = window.frame.m,
        r = document.querySelector('#field').getBoundingClientRect();
      const [x0, y0, x1, y1] = t.cue;
      const u = Math.floor(((x0 + x1) * t.width) / 2),
        v = Math.floor(((y0 + y1) * t.height) / 2);
      if (!t.hit[v * t.width + u]) throw Error('Center of ID is obscured ' + t.id);
      let a = m.transformPoint({ x: t.x + u + 0.5, y: t.y + v + 0.5 });
      let k = r.width / document.querySelector('#field').width;
      const point = [a.x * k + r.left, a.y * k + r.top];
      if (document.elementFromPoint(...point) !== document.querySelector('#field'))
        throw Error('A control overlaps the ID of ' + t.id);
      return point;
    }, i);
  const level = async (n) => {
    await tap('#map');
    await tap('[data-world="' + Math.floor((n - 1) / 10) + '"]');
    await tap('#levels button[data-level="' + n + '"]');
    await ready(n);
  };
  const d = await p.context().newCDPSession(p);
  const fire = (type, xy) =>
    d.send('Input.dispatchTouchEvent', { type, touchPoints: xy.map(([x, y], i) => ({ x, y, id: i + 1 })) });
  const placements = () =>
    p.evaluate(() => frame.page.trucks.filter((t) => t.correct).map((t) => [t.id, t.anchorX, t.anchorY]));
  const book = () => p.evaluate(() => JSON.parse(localStorage.getItem('mems.findtherig.v1')));
  await ready(1);
  await tap('#timer');
  await tap('.target');
  await tap('#inspect .yellow');
  await tap('#fit');
  const camera = () => p.evaluate(() => [frame.m.a, frame.m.e]);
  let old = await camera();
  await fire('touchStart', [
    [150, 392],
    [230, 392],
  ]);
  await fire('touchMove', [
    [95, 356],
    [289, 404],
  ]);
  await fire('touchEnd', []);
  assert((await camera())[0] > old[0] * 1.6);
  old = await camera();
  await fire('touchStart', [[260, 411]]);
  await fire('touchMove', [[145, 435]]);
  await fire('touchEnd', []);
  assert((await camera())[1] < old[1]);
  console.log('Touch zoom and pan passed');
  await tap('#hint');
  await p.touchscreen.tap(...(await coord(0)));
  await p.waitForSelector('#results[open]');
  assert.equal(await p.getAttribute('#stars', 'aria-label'), '2 stars');
  await tap('#next');
  await ready(2);
  await p.reload();
  await ready(2);
  assert.equal(await p.getAttribute('#timer', 'aria-pressed'), 'false');
  assert.equal((await book()).stars[12], 3);
  assert.deepEqual((await book()).album[1], ['example']);
  // Level two used to put the hinted unit under the floating zoom strip.
  await p.setViewportSize({ width: 320, height: 568 });
  await p.waitForFunction(() => document.querySelector('#field').width === 640);
  await tap('#hint');
  await p.touchscreen.tap(...(await coord(0)));
  await p.waitForSelector('#results[open]');
  await tap('#next');
  await ready(3);
  await p.setViewportSize({ width: 390, height: 844 });
  await level(8);
  const first = await placements();
  await tap('#hint');
  await p.touchscreen.tap(...(await coord(0)));
  await p.reload();
  await ready(8);
  assert.equal(await p.locator('.target.done').count(), 1);
  assert.deepEqual(await placements(), first, 'Reload moved an unfinished search');
  await tap('#hint');
  await p.touchscreen.tap(...(await coord(1)));
  await p.waitForSelector('#results[open]');
  assert.equal(await p.getAttribute('#stars', 'aria-label'), '1 star');
  await tap('#bonus');
  await p.waitForSelector('#rigPostcards[open]');
  await tap('.pc-exit');
  await p.waitForSelector('#results[open]');
  await tap('#retry');
  await ready(8);
  const second = await placements();
  assert.notDeepEqual(first, second, 'Replay reused previous locations');
  await tap('#pause');
  await tap('#again');
  await ready(8);
  const third = await placements();
  assert.notDeepEqual(third, first);
  assert.notDeepEqual(third, second, 'Restart reused previous locations');
  await p.reload();
  await ready(8);
  assert.deepEqual(await placements(), third);
  await tap('#hint');
  const district = await camera();
  assert.equal((await book()).current.hints, 1);
  await tap('#hint');
  assert((await camera())[0] > district[0] * 2, 'Second hint should narrow the search');
  assert.equal((await book()).current.hints, 2);
  await p.touchscreen.tap(...(await coord(0)));
  assert.equal(await p.locator('.target.done').count(), 1);
  console.log('Three hiding spots, restore and two-step hints passed');
  await tap('#album');
  await p.locator('#rigPostcards .pc-detail').tap();
  await tap('.pc-dismiss');
  await tap('.pc-exit');
  await tap('#pause');
  await tap('#resume');
  const total = await p.evaluate(() => Atlas.pages.length);
  for (let [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [744, 1133],
    [844, 390],
    [568, 320],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(150);
    await level(total);
    await p.waitForTimeout(180);
    for (const label of ['M3935', 'M3925', 'M3926']) {
      const clipped = await p
        .getByText(label, { exact: true })
        .first()
        .evaluate((el) => el.scrollWidth > el.clientWidth + 1);
      assert.equal(clipped, false, 'Unreadable final unit ' + label + ' at ' + width);
    }
    const issues = await p.evaluate(() =>
      [...document.querySelectorAll('body,header,footer,.place,nav,.target,#targets,#hint')]
        .filter((e) => e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3)
        .map((e) => [
          e.className || e.id || e.tagName,
          e.scrollWidth - e.clientWidth,
          e.scrollHeight - e.clientHeight,
        ]),
    );
    assert.deepEqual(issues, [], 'Overflow at ' + width + ' x ' + height);
    if (process.env.OUT)
      await p.screenshot({
        path: path.join(process.env.OUT, 'touch-' + width + '.jpg'),
        quality: 85,
        scale: 'css',
      });
  }
  assert.equal(total, 100);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(250);
  for (let i = 0; i < (await p.locator('.target').count()); i++) {
    await tap('#hint');
    await p.touchscreen.tap(...(await coord(i)));
  }
  await p.waitForSelector('#results[open]');
  console.log('Passed hints, stars, timer, resume, partial saves, final scene by touch.', errors);
  assert(!errors.length);
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
