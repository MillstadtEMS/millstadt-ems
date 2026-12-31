'use strict';
// node scripts/find-the-rig-buttons.cjs [game URL] [--smoke|--challenges] [--touch|--mouse]
// By default visit each numbered level twice, once by mouse and once by touch.
// --smoke exercises each world and every kind of control, skipping the 100-level sweep.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url =
  process.argv.slice(2).find((a) => !a.startsWith('--')) || 'http://127.0.0.1:3000/games/find-the-rig/index.html';
const smoke = process.argv.includes('--smoke');

// Observe the rendered scene without replacing any input, scoring or navigation logic.
async function observe(route) {
  const response = await route.fetch();
  await route.fulfill({
    response,
    body:
      (await response.text()) +
      `
 ;{const draw=Art.draw; Art.draw=(c,page)=>{
 if(c.canvas.id==='field')window.auditFrame={camera:c.getTransform(),trucks:page.trucks,scout:page.scout};
 return draw(c,page)
 }}`,
  });
}

// At fit-to-screen a visible stripe may be less than a CSS pixel high.
// Select an actual clickable screen pixel, starting at the vehicle's ID.
function point(index) {
  const { camera: m, trucks } = window.auditFrame,
    canvas = document.querySelector('#field');
  const r = canvas.getBoundingClientRect(),
    sx = r.width / canvas.width,
    sy = r.height / canvas.height;
  if (index === 'scout') {
    const { x, y } = window.auditFrame.scout;
    return [r.left + sx * (m.e + m.a * x), r.top + sy * (m.f + m.d * y)];
  }
  const t =
    index === 'card'
      ? trucks.find((t) => t.im.src === document.querySelector('.target img').src)
      : index < 0
        ? trucks.find((t) => !t.correct)
        : trucks.filter((t) => t.correct)[index];
  const [a, b, c, d] = t.cue;
  const x = Math.round(r.left + sx * (m.e + m.a * (t.x + ((a + c) * t.width) / 2)));
  const y = Math.round(r.top + sy * (m.f + m.d * (t.y + ((b + d) * t.height) / 2)));
  for (let k = 0; k < 12; k++)
    for (let i = x - k; i <= x + k; i++)
      for (let j = y - k; j <= y + k; j++) {
        const u = Math.floor(((i - r.left) / sx - m.e) / m.a - t.x),
          v = Math.floor(((j - r.top) / sy - m.f) / m.d - t.y);
        if (
          u >= 0 &&
          v >= 0 &&
          u < t.width &&
          v < t.height &&
          t.hit[v * t.width + u] &&
          document.elementFromPoint(i, j) === canvas
        )
          return [i, j];
      }
  throw Error('No exposed pixel for ' + t.id);
}

async function challenges({ p, press, show, hidden, ready, saved, rig, inspect, pick, win, mode }) {
  const snapshot = async (id) => {
    if (process.env.OUT)
      await p
        .locator('#' + id)
        .screenshot({
          animations: 'disabled',
          path: require('node:path').join(process.env.OUT, mode + '-' + id + '.png'),
        });
  };
  await press('#pause');
  await press('#sound');
  await show('#sound[aria-pressed="false"]');
  await p.reload();
  await ready(1);
  await press('#pause');
  await show('#sound[aria-pressed="false"]');
  await press('#sound');
  assert.equal((await saved()).sound, true);
  await press('#playTogether');
  await show('#relay[open]');
  await press('#relay .close');
  await press('#scout');
  await press('#puppy .close');
  await hidden('#puppy');
  await press('#scout');
  await press('#dogHint');
  assert.match(await p.textContent('#toast'), /Scout is in/);
  assert.equal((await saved()).current.hints, 0);
  await win();
  await snapshot('results');
  assert.equal(typeof (await saved()).best[1], 'number');
  await press('#track');
  await hidden('#family');
  await press('#hint');
  await press('#album');
  await press('.pc-exit');
  await hidden('#results');
  await press('#scout');
  await show('#results[open]');
  await press('#track');
  await press('#fit');
  await rig('scout');
  await show('#results[open]');
  await hidden('#track');
  await press('#next');
  await ready(2);
  await press('#fit');
  await rig('scout');
  await press('#scout');
  await show('#puppy[open]');
  assert.match(await p.textContent('#pawRecord'), /^2 \/ 100/);
  await press('#dogBack');
  await press('#map');
  assert.equal(await p.locator('#levels .spotted').count(), 2);
  await press('#book .close');
  await pick(99);
  await press('#fit');
  await rig(0);
  await press('#hint');
  const campaign = await saved();
  assert.equal(campaign.current.found.length, 1);
  const restored = async () => {
    await ready(99);
    await show('#map');
    await show('#scout');
    const state = await saved();
    for (const key of ['stars', 'rounds', 'best', 'paws', 'level', 'timed'])
      assert.deepEqual(state[key], campaign[key]);
    for (const key of ['found', 'searchId', 'hints']) assert.deepEqual(state.current[key], campaign.current[key]);
    assert.equal(await p.locator('.target.done').count(), 1);
  };
  let daily;
  for (const players of [2, 3, 4, 1, 1]) {
    await press('#family');
    await show('#relay[open]');
    if (players === 1) {
      if (daily) assert.match(await p.textContent('#dailyScore'), /9 \/ 9/);
      await press('#goDaily');
    } else {
      const b = '[data-team="' + players + '"]';
      await press(b);
      await show(b + '[aria-pressed="true"]');
      await press('#goRelay');
    }
    const legs = players === 1 ? 3 : 2 * players,
      points = Array(players).fill(0),
      route = [];
    for (let j = 0; j < legs; j++) {
      await show('#field[data-level]');
      await hidden('#map');
      assert.equal(await p.locator('.target').count(), 1);
      route.push([await p.getAttribute('#field', 'data-level'), await p.getAttribute('.target img', 'src')]);
      if (j === 0) {
        await inspect(1, '.close');
        await press('#family');
        await show('#guide[open]');
        await press('#resume');
      }
      let value = 3;
      if (j === 0 && (players > 1 || daily)) {
        await press('#fit');
        await rig(-1);
        await hidden('#handoff');
        await press('#hint');
        await press('#hint');
        value = 1;
      }
      points[j % players] += value;
      await press('#fit');
      await rig('card');
      await show('#handoff[open]');
      assert.deepEqual(
        await p.locator('#ticket b').evaluateAll((nodes) => nodes.map((el) => parseInt(el.textContent))),
        points,
      );
      if (j + 1 < legs) await press('#pass');
    }
    assert.equal(new Set(route.map((x) => x[0])).size, legs);
    assert.equal(await p.textContent('#pass'), 'Play again');
    if (players === 1) {
      if (daily) assert.deepEqual(route, daily);
      daily = route;
      assert.equal((await saved()).daily.stars, 9);
    } else {
      assert.match(await p.textContent('#passTitle'), players === 2 ? /Blue wins/ : /tie/);
    }
    if (players === 4) {
      await snapshot('handoff');
      await press('#pass');
      await show('#field[data-level]');
      await press('#pause');
      await press('#playTogether');
    } else await press('#endRun');
    await restored();
    console.log(
      mode +
        ' completed ' +
        (players === 1 ? 'daily route' : players + '-player relay') +
        ', scores ' +
        points.join('/'),
    );
  }
  await press('#family');
  await press('#goDaily');
  await show('#field[data-level]');
  await p.reload();
  await restored();
  assert.equal((await saved()).daily.stars, 9);
}

async function audit(browser, touch, challengeOnly) {
  const mode = touch ? 'touch' : 'mouse';
  const p = await browser.newPage({
    hasTouch: touch,
    isMobile: touch,
    deviceScaleFactor: touch ? 2 : 1,
    viewport: touch ? { width: 390, height: 844 } : { width: 1366, height: 850 },
  });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
  });
  await p.route('**/art.js*', observe);
  const press = async (selector, root = p) => root.locator(selector)[touch ? 'tap' : 'click']();
  const show = (selector, root = p) => root.locator(selector).waitFor({ state: 'visible' });
  const hidden = (selector) => p.locator(selector).waitFor({ state: 'hidden' });
  const ready = (n) => show('#field[data-level="' + n + '"]');
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('mems.findtherig.v1')));
  const zoom = () => p.evaluate(() => window.auditFrame.camera.a);
  const rig = async (i) => {
    const [x, y] = await p.evaluate(point, i);
    if (touch) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
  };
  const inspect = async (i, close) => {
    const target = '#targets .target:nth-child(' + i + ')';
    const src = await p.locator(target + ' img').evaluate((img) => img.src);
    await press(target);
    await show('#inspect[open]');
    assert.equal(await p.locator('#inspect img').evaluate((img) => img.src), src);
    await press('#inspect ' + close);
    await hidden('#inspect');
  };
  const pick = async (n) => {
    const w = Math.floor((n - 1) / 10);
    await press('#map');
    await press('#worlds [data-world="' + w + '"]');
    await show('#worlds [aria-current="true"][data-world="' + w + '"]');
    assert.equal(await p.locator('#levels button').count(), 10);
    const button = '#levels [data-level="' + n + '"]',
      title = await p.getAttribute(button, 'title');
    await press(button);
    await ready(n);
    assert.ok((await p.textContent('#title')).includes(title), 'Wrong level ' + n);
  };
  const win = async (rating = 3) => {
    await press('#fit');
    const count = await p.locator('#targets .target').count();
    for (let i = 0; i < count; i++) {
      await rig(i);
      if (i < count - 1) assert.equal(await p.locator('.target.done').count(), i + 1);
    }
    await show('#results[open]');
    assert.equal(parseInt(await p.getAttribute('#stars', 'aria-label')), rating);
  };
  await p.goto(url);
  await ready(1);
  if (challengeOnly) {
    await challenges({ p, press, show, hidden, ready, saved, rig, inspect, pick, win, mode });
    assert.deepEqual(errors, []);
    await p.context().close();
    return;
  }
  await press('#home');
  await show('#guide[open]');
  await press('#guide .close');
  await hidden('#guide');
  await press('#pause');
  await show('#guide[open]');
  await press('#resume');
  await hidden('#guide');
  await press('#timer');
  await show('#timer[aria-pressed="false"]');
  await p.reload();
  await ready(1);
  assert.equal((await saved()).timed, false);
  await press('#timer');
  await show('#timer[aria-pressed="true"]');
  await p.waitForFunction(() => /[1-9]/.test(document.querySelector('#timer span').textContent));
  await inspect(1, '.close');
  await inspect(1, '.yellow');
  await press('#fit');
  const initial = await zoom();
  await press('#plus');
  assert.ok((await zoom()) > initial);
  await press('#minus');
  assert.ok(Math.abs((await zoom()) - initial) < 1e-6);
  await press('#plus');
  await press('#fit');
  assert.equal(await zoom(), initial);
  await rig(-1);
  assert.ok(await p.textContent('#toast'));
  assert.equal(await p.locator('.target.done').count(), 0);
  await press('#map');
  await show('#book[open]');
  await press('#book .close');
  await hidden('#book');
  await press('#hint');
  assert.equal((await saved()).current.hints, 1);
  const area = await zoom();
  await press('#hint');
  assert.ok((await zoom()) > area);
  assert.equal((await saved()).current.hints, 2);
  await rig(0);
  await show('#results[open]');
  assert.equal(parseInt(await p.getAttribute('#stars', 'aria-label')), 1);
  await press('#browse');
  await show('#book[open]');
  await press('#book .close');
  await show('#results[open]');
  await press('#retry');
  await ready(1);
  assert.equal((await saved()).current.hints, 0);
  await press('#hint');
  await win(2);
  await press('#retry');
  await ready(1);
  await win();
  assert.equal((await saved()).stars[1], 3);
  await press('#bonus');
  await show('#rigPostcards[open]');
  await press('.pc-detail');
  await show('.pc-inspect');
  assert.ok((await p.textContent('.pc-credit')).trim());
  await press('.pc-dismiss');
  await hidden('.pc-inspect');
  await press('.pc-mode');
  await press('.pc-tile:first-child');
  await show('.pc-inspect');
  await press('.pc-dismiss');
  await press('.pc-mode');
  const photo = () => p.getAttribute('.pc-detail img', 'src');
  const first = await photo();
  const wrong = await p
    .locator('.pc-tile img')
    .evaluateAll((imgs, src) => imgs.findIndex((i) => i.getAttribute('src') !== src), first);
  await press('.pc-tile:nth-child(' + (wrong + 1) + ')');
  await show('.pc-miss');
  for (let i = 1; i <= 20; i++) {
    const src = await photo();
    await press('.pc-tile:has(img[src="' + src + '"])');
    assert.equal(await p.locator('.pc-found').count(), i);
  }
  assert.equal((await saved()).album[1].length, 20);
  await press('.pc-found:first-child');
  await show('.pc-inspect');
  await press('.pc-dismiss');
  await press('.pc-mode');
  assert.equal(await p.locator('.pc-found').count(), 0);
  assert.notEqual(await photo(), first);
  await press('.pc-exit');
  await hidden('#rigPostcards');
  await show('#results[open]');
  await press('#next');
  await ready(2);
  await press('#pause');
  await press('#again');
  await ready(2);
  assert.equal((await saved()).rounds[2], 1);
  await pick(1);
  await press('#album');
  await show('#rigPostcards[open]');
  assert.equal(await p.locator('.pc-found').count(), 20);
  await press('.pc-exit');
  await hidden('#rigPostcards');
  console.log(mode + ': menu, zoom, timer, hints, scores, replay, restart and 20 postcards passed');
  for (let n = 1; n <= 100; n++) {
    if (smoke && n % 10) continue;
    await pick(n);
    if (n === 10) {
      await win();
      await press('#next');
      await ready(11);
    }
    if (n % 10 === 0) console.log(mode + ': world ' + n / 10 + ' passed');
  }
  const count = await p.locator('#targets .target').count();
  for (let i = 1; i <= count; i++) await inspect(i, '.yellow');
  await win();
  await press('#next');
  await show('#book[open]');
  await press('#levels [data-level="99"]');
  await ready(99);
  await press('#fit');
  await rig(0);
  await inspect(1, '.close');
  await p.keyboard.press('Escape');
  await show('#guide[open]');
  await p.keyboard.press('Escape');
  await hidden('#guide');
  // Isolate navigation to the arcade index; this test server may only serve static files.
  const games = new URL('/games', url).href;
  await p.route(games, (route) => route.fulfill({ contentType: 'text/html', body: '<title>Arcade</title>' }));
  await press('#pause');
  await press('#leave');
  await p.waitForURL(games);
  // In a cabinet, closing the menu posts the exit message to the host instead.
  await p.setContent(
    '<iframe style="border:0;position:fixed;inset:0;width:100%;height:100%" src="' + url + '"></iframe>',
  );
  const frame = p.frames().find((f) => f.parentFrame());
  await show('#field[data-level="99"]', frame);
  await p.evaluate(() =>
    window.addEventListener('message', (e) => {
      if (e.source === frames[0]) window.cabinetMessage = e.data;
    }),
  );
  await press('#album', frame);
  await press('.pc-detail', frame);
  for (const selector of ['.pc-inspect', '#rigPostcards']) {
    await show(selector, frame);
    await frame.evaluate(() => window.district39Back());
    await frame.locator(selector).waitFor({ state: 'hidden' });
  }
  await press('#home', frame);
  await press('#leave', frame);
  await p.waitForFunction(() => window.cabinetMessage === 'district39:exit');
  assert.deepEqual(errors, []);
  console.log(mode + ': final level, back and both exit paths passed');
}
(async () => {
  const modes = process.argv.includes('--touch')
    ? [true]
    : process.argv.includes('--mouse')
      ? [false]
      : [false, true];
  for (const touch of modes)
    for (const challengeOnly of process.argv.includes('--challenges') ? [true] : [true, false]) {
      const browser = await chromium.launch({
        executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
        args: process.env.CHROMIUM_ARGS?.split(/\s+/).filter(Boolean) || [],
      });
      try {
        await audit(browser, touch, challengeOnly);
      } finally {
        await browser.close();
      }
    }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
