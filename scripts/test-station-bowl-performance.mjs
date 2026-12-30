// Run with Playwright on NODE_PATH, or use --serve and open the printed loopback URL.
// Run the same browser and viewport against --source=/path/to/old/station-bowl and
// the current game. --classic-only supports builds from before Night Shift.
// Default load is two visible, simultaneously bowling copies of the real game.
// --lanes=1 for solo. --full for all six Night Shift calls including three balls.
// --smooth for the manual low graphics setting. Use a fresh port for each build.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

async function benchmark({full,classicOnly,smooth}) {
  const output = document.querySelector('pre');
  const log = line => { output.textContent += line + '\n'; output.scrollTop = output.scrollHeight; };
  const lanes = [...document.querySelectorAll('iframe')];
  const lane = lanes[0];
  const get = (frame,sel) => frame.contentDocument.querySelector(sel);
  const all = sel => lanes.map(frame => get(frame,sel));
  const click = sel => all(sel).forEach(button => button.click());
  const wait = async condition => {
    let remaining = 60000;
    while (document.hidden || !condition()) {
      if (remaining <= 0) throw Error('Timed out waiting for lanes');
      const start = performance.now(), visible = !document.hidden;
      await new Promise(resolve => setTimeout(resolve, 60));
      if (visible && !document.hidden) remaining -= performance.now() - start;
    }
  };
  const ready = () => wait(() => all('#bowl').every(b => b && !b.disabled) &&
    all('#notice').every(el => el?.hidden) && all('#panel').every(el => !el.open));
  const describe = (name,rolls) => {
    const samples = rolls.flatMap(r => r.frames).sort((a,b) => a-b);
    if (!samples.length) throw Error('No visible frames for ' + name);
    const pct = p => samples[Math.ceil(samples.length*p)-1].toFixed(1);
    const stalls = samples.filter(ms => ms > 50).length;
    const sum = key => rolls.reduce((total,r) => total + r[key], 0);
    log(name + ' | frames ' + samples.length + ' | p50 ' + pct(.50) + ' ms | p95 ' + pct(.95)
      + ' ms | >50 ms ' + stalls + ' (' + (100*stalls/samples.length).toFixed(1)
      + '%) | mean roll ' + Math.round(sum('active')/rolls.length) + ' ms | background '
      + sum('interruptions') + ' / ' + Math.round(sum('hidden')) + ' ms | buffer ' + canvas.width + '×' + canvas.height);
  };
  // Sample the primary lane's own animation clock while the extra lane adds
  // rendering and collision load. Don't count setup, score reveals, or time
  // between rolls. The result appears before the button drops its Rolling label.
  async function shoot(nudge,design) {
    await ready();
    click('#balls button[data-id="' + design + '"]');
    for (let i=0; i<Math.abs(nudge); i++) click(nudge < 0 ? '#left' : '#right');
    const result = get(lane,'#result');
    const win = lane.contentWindow;
    const next = () => new Promise(resolve => win.requestAnimationFrame(resolve));
    let last = await next();
    const frames = [];
    let hidden = 0, pausedAt = null, interruptions = 0;
    const visibility = () => {
      last = null;
      if (document.hidden) {
        pausedAt = performance.now();
        interruptions++;
      } else if (pausedAt !== null) {
        hidden += performance.now() - pausedAt;
        pausedAt = null;
      }
    };
    document.addEventListener('visibilitychange',visibility);
    try {
      const start = performance.now();
      click('#bowl');
      if (!all('#bowl').every(button => button.disabled)) throw Error('A roll did not start');
      while (result.hidden || document.hidden) {
        const now = await next();
        if (document.hidden) continue;
        if (last !== null) frames.push(now - last);
        last = now;
        if (performance.now() - start - hidden > 60000) throw Error('Roll did not finish');
      }
      return {frames,active:performance.now() - start - hidden,hidden,interruptions};
    } finally {
      document.removeEventListener('visibilitychange',visibility);
    }
  }

  await ready();
  const canvas = get(lane,'#lane');
  if (!canvas.getContext('webgl2')) throw Error('No WebGL 2 context');
  if (smooth) {
    click('#menu');
    for (const button of all('#graphics')) {
      if (!button) throw Error('Smooth graphics not supported by this build');
      if (button.querySelector('span').textContent !== 'Smooth') button.click();
    }
    click('#panel .close');
  }
  log('Lanes ' + lanes.length + ' | viewport ' + innerWidth + '×' + innerHeight +
    ' | DPR ' + devicePixelRatio + ' | starting buffer ' + canvas.width + '×' + canvas.height);
  const classic = [];
  for (const delta of [4,0]) {
    const roll = await shoot(delta,classic.length);
    classic.push(roll);
    describe('Classic ' + classic.length,[roll]);
  }
  describe('Classic combined',classic);
  if (!classicOnly) {
    await ready();
    click('#night');
    for (const frame of lanes) {
      const choose = label => {
        const buttons = [...frame.contentDocument.querySelectorAll('dialog[open] button')];
        const button = buttons.find(b => b.textContent.startsWith(label));
        if (!button) throw Error('No button for ' + label);
        button.click();
      };
      choose('Start shift');
      if (get(frame,'#panel').open) choose('Continue');
    }
    const night = [];
    for (const delta of [4,-8,-21,4,4,0].slice(0,full ? 6 : 2)) {
      await ready();
      if (!all('#frameNo').every(el => el.textContent === 'Call ' + (night.length+1) + '/6')) {
        throw Error('Night Shift calls out of sync');
      }
      const label = get(lane,'#callName').textContent;
      const roll = await shoot(delta,night.length % 3);
      night.push(roll);
      describe(label,[roll]);
    }
    describe('Night combined',night);
  }
  document.title = 'PASS';
  log('PASS');
}

const args = process.argv.slice(2);
const option = name => args.find(arg => arg.startsWith(name+'='))?.slice(name.length+1);
const source = option('--source') || fileURLToPath(new URL('../public/games/station-bowl/',import.meta.url));
const count = Number(option('--lanes') ?? 2);
assert.ok(count === 1 || count === 2,'Use --lanes=1 or --lanes=2');
const settings = {full:args.includes('--full'),classicOnly:args.includes('--classic-only'),smooth:args.includes('--smooth')};
const prefix = '/games/station-bowl/';
const types = {mjs:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webp:'image/webp',woff2:'font/woff2'};
const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  if (req.url === '/') {
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end(`<!doctype html><title>Station Bowl performance</title>
      <style>body{margin:0;background:#10181e;color:#fff}pre{height:20vh;margin:0;overflow:auto}div{display:flex}iframe{width:100%;min-width:0;height:80vh;border:0}</style>
      <pre>Station Bowl · visible rolling frames only\n</pre>
      <div>${Array.from({length:count},(_,i) => '<iframe title="Lane '+(i+1)+'" src="'+prefix+'index.html"></iframe>').join('')}</div>
      <script type="module">(${benchmark})(${JSON.stringify(settings)}).catch(error => {
        document.title='FAIL';
        document.querySelector('pre').textContent += 'FAIL ' + error.message;
      })</script>`);
    return;
  }
  const filename = req.url.split('?')[0].slice(prefix.length);
  const type = types[filename.split('.').at(-1)];
  if (req.url.startsWith(prefix) && /^[a-z0-9-]+\.[a-z0-9]+$/i.test(filename) && typeof type === 'string') {
    try {
      const bytes = await readFile(join(source,filename));
      res.writeHead(200,{'Content-Type':type}).end(bytes);
      return;
    } catch { /* Missing asset */ }
  }
  res.writeHead(404).end();
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/';
if (args.includes('--serve')) console.log(url);
else {
  let browser;
  try {
    browser = await createRequire(import.meta.url)('playwright').chromium.launch();
    const page = await browser.newPage();
    await page.goto(url);
    await page.waitForFunction(() => ['PASS','FAIL'].includes(document.title), null, {timeout:300000});
    console.log(await page.locator('pre').textContent());
    assert.equal(await page.title(),'PASS');
  } finally {
    await browser?.close();
    server.close();
  }
}
