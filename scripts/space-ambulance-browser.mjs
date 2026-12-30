// From the website repository root with Playwright and Chromium installed:
// node scripts/space-ambulance-browser.mjs
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, mkdtemp, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, extname} from 'node:path';
import {chromium} from 'playwright';

const route = '/games/space-ambulance/';
const bridge = '/games/street-shift/community/arcade/frame.js';
const output = await mkdtemp(join(tmpdir(), 'space-ambulance-'));
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain',
};
// Only serve game assets and District 39's public controller/lifecycle adapter.
// The cabinet harness uses the same origin and message format as frame.js.
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const path = url.pathname;
  if (path === '/cabinet') {
    res.setHeader('Content-Type', mime['.html']);
    return res.end(`<!doctype html><title>Cabinet test</title>
      <style>iframe {position:fixed;inset:0;width:100%;height:100%;border:0}</style>
      <iframe title="Cabinet" allow="gamepad" src="${route}index.html?cabinet=1"></iframe>`);
  }
  if (path === '/favicon.ico') return res.writeHead(204).end();
  if (path !== bridge && !(path.startsWith(route) && /^[\w.-]+$/.test(path.slice(route.length)))) {
    return res.writeHead(404).end();
  }
  try {
    let file = await readFile('public' + path);
    if (path === route + 'index.html' && url.searchParams.has('cabinet')) {
      file = Buffer.from(file.toString().replace(/<head\b[^>]*>/i, tag =>
        tag + `<script src="${bridge}"></script>`));
    }
    res.writeHead(200, {'Content-Type': mime[extname(path)] || 'application/octet-stream',
      'Content-Length': file.length, 'Cache-Control': 'no-store'});
    res.end(file);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const errors = [];
async function snapshot(page, name) {
  const path = join(output, name + '.jpg');
  let data;
  for (const quality of [75, 58, 42, 30]) {
    data = await page.screenshot({type: 'jpeg', quality, scale: 'css'});
    if (data.length < 120000) break;
  }
  await writeFile(path, data);
  console.log(path, data.length, 'bytes');
}
async function exercise(browser, mode) {
  const phone = mode === 'phone', cabinet = mode === 'cabinet';
  const page = await browser.newPage({
    viewport: phone ? {width: 390, height: 844} : {width: 900, height: 560},
    hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 2 : 1,
    serviceWorkers: 'block',
  });
  page.setDefaultTimeout(7000);
  page.on('pageerror', e => errors.push([mode, e.message]));
  page.on('response', response => {
    if (response.status() >= 400) errors.push([mode, response.status(), response.url()]);
  });
  await page.route('**/*', async request => {
    const url = new URL(request.request().url());
    if (url.origin === origin && (url.pathname.startsWith(route) ||
        [bridge, '/cabinet', '/favicon.ico'].includes(url.pathname))) return request.continue();
    errors.push([mode, 'unexpected request', url.pathname]);
    await request.abort();
  });
  if (mode === 'gamepad') await page.addInitScript(() => {
    window.held = false;
    Object.defineProperty(navigator, 'getGamepads', {configurable: true, value: () => [{
      id: 'Test pad', mapping: 'standard', index: 0, connected: true,
      timestamp: performance.now(), axes: [0, 0, 0, 0],
      buttons: Array.from({length: 17}, (_, i) => {
        const pressed = i === 0 && window.held;
        return {pressed, touched: pressed, value: +pressed};
      }),
    }]});
  });
  try {
    await page.goto(origin + (cabinet ? '/cabinet' : route + 'index.html'));
    const frame = cabinet ? await page.locator('iframe').elementHandle().then(el => el.contentFrame()) : page.mainFrame();
    const send = message => page.evaluate(data =>
      document.querySelector('iframe').contentWindow.postMessage(data, location.origin), message);
    const pad = pressed => send({d39pad: Array.from({length: 21}, (_, i) => +(pressed && i === 4))});
    const visible = selector => frame.locator(selector).waitFor({state: 'visible'});
    const press = selector => phone ? frame.locator(selector).tap() : frame.locator(selector).click();
    await visible('#launch');
    await frame.evaluate(() => document.fonts.ready);
    if (mode === 'desktop') await snapshot(page, 'launch');
    if (cabinet) {
      assert.equal(await frame.evaluate(() => window.district39ArcadeActive()), true);
      await pad(false);
      await frame.waitForFunction(() => navigator.getGamepads()[0]?.id === 'District 39 controller');
    }
    await press('#launch');
    await visible('#hud');
    const score = () => frame.waitForFunction(() => Number(
      document.querySelector('#points').textContent.replace(/\D/g, '')) >= 50);
    if (phone) {
      const pulse = frame.locator('#touch button[data-control="pulse"]');
      await pulse.waitFor({state: 'visible'});
      const box = await pulse.boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      assert.ok(x > 0 && x < 390 && y > 0 && y < 844, 'Pulse button must be on screen');
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
      await score();
      await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    } else if (cabinet) {
      await pad(true);
      await score();
      await pad(false);
    } else if (mode === 'gamepad') {
      await page.evaluate(() => { window.held = true; });
      await score();
      await page.evaluate(() => { window.held = false; });
    } else {
      await page.keyboard.down('Space');
      await score();
      await page.keyboard.up('Space');
      await page.keyboard.down('ArrowUp');
      await page.keyboard.down('ArrowLeft');
      await page.waitForTimeout(140);
      await page.keyboard.up('ArrowLeft');
      await page.keyboard.up('ArrowUp');
      await page.keyboard.press('ArrowRight');
    }
    await snapshot(page, mode);
    if (cabinet) {
      await send({d39activity: false});
      await frame.waitForFunction(() => window.district39ArcadeActive() === false);
      await send({d39activity: true});
      await frame.waitForFunction(() => window.district39ArcadeActive() === true);
    } else if (mode === 'desktop') {
      await page.keyboard.press('Escape');
      await visible('#resume');
      await press('#resume');
      await frame.evaluate(() => window.dispatchEvent(new Event('blur')));
    } else {
      await press('#pause');
    }
    await visible('#resume');
    await press('#resume');
    await frame.locator('#resume').waitFor({state: 'hidden'});
    if (cabinet) {
      await page.evaluate(() => window.addEventListener('message', event => {
        if (event.origin === location.origin && event.source === document.querySelector('iframe').contentWindow
          && event.data?.d39disposed === true) window.disposed = true;
      }));
      await send({d39dispose: true});
      await page.waitForFunction(() => window.disposed);
      assert.equal(await frame.evaluate(() => window.district39ArcadeActive()), false);
    }
    console.log('PASS', mode, 'Level 1 pulse, score, pause, resume');
  } catch (error) {
    await snapshot(page, mode + '-failure').catch(() => {});
    console.error(errors);
    throw error;
  } finally {
    await page.context().close();
  }
}
let browser;
try {
  browser = await chromium.launch({headless: true, executablePath: process.env.CHROMIUM_PATH});
  for (const mode of ['desktop', 'phone', 'gamepad', 'cabinet']) await exercise(browser, mode);
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
