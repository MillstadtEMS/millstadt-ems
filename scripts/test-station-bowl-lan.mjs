// Run with Playwright on NODE_PATH, or --serve and open the local test URL.
// Only the two LAN modules, test markup and scoped styles are served.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

async function run() {
  const {setupLan,hasInvite} = await import('./lan.mjs');
  const {readQR} = await import('./lan-qr.mjs');
  const status = document.querySelector('pre');
  const host = document.querySelector('#host');
  const guest = document.querySelector('#guest');
  const log = line => { status.textContent += line + '\n'; };
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const wait = async (fn, msg, timeout = 12500) => {
    const end = Date.now() + timeout;
    while (!fn()) {
      check(Date.now() < end, msg);
      await new Promise(ok => setTimeout(ok, 40));
    }
  };
  const press = (el, name) => {
    const button = [...el.querySelectorAll('button')].find(b => b.textContent === name);
    check(button, 'Missing button ' + name);
    button.click();
  };
  const qr = el => {
    const c = el.querySelector('canvas');
    const {width:w, height:h} = c;
    const decoded = readQR(c.getContext('2d').getImageData(0,0,w,h).data,w,h);
    check(decoded && decoded.data === el.querySelector('textarea').value, 'QR code did not match clipboard text');
    return decoded.data;
  };
  const paste = (el, code) => {
    press(el, el === host ? 'Paste reply' : 'Paste invite');
    el.querySelector('.sb-paste textarea').value = code;
    press(el, el === host ? 'Connect' : 'Join this lane');
  };
  const expectCode = el => wait(() => el.querySelector('canvas'), el === host ? 'No host QR' : 'No guest QR');

  check(globalThis.RTCPeerConnection, 'WebRTC unavailable');
  // Use a generated square camera stream. No physical camera access.
  let source;
  const tracks = [];
  Object.defineProperty(navigator, 'mediaDevices', {value: {
    async getUserMedia(constraints) {
      check(!constraints.audio, 'Scanner requested sound');
      if (!source) throw new Error('No camera permission');
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 720;
      const video = canvas.captureStream(8);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0,0,720,720);
      ctx.drawImage(source,75,75,570,570);
      tracks.push(...video.getTracks());
      return video;
    },
  }});
  for (const path of ['link','paste','scanner']) {
    let a, b;
    const received = [];
    const ready = p => {
      p.channel.onmessage = e => received.push([p.role,e.data].join('/'));
      if (p.role === 'host') a = p;
      else b = p;
    };
    const cancelHost = setupLan(host, ready);
    press(host,'Host a lane');
    await expectCode(host);
    const invite = qr(host);
    check(invite.startsWith('https://www.millstadtems.org/games/station-bowl/index.html#bowl1=O'), 'Bad invite URL');
    log('Host QR encoded and decoded.');
    if (path === 'link') {
      location.hash = new URL(invite).hash;
      check(hasInvite(), 'Invite undetected');
    }
    const cancelGuest = setupLan(guest, ready);
    if (path === 'link') {
      check(!location.hash, 'Invite left in address bar');
      press(guest, 'Join this lane');
    } else {
      press(guest,'Join a lane');
      if (path === 'scanner') {
        press(guest, 'Scan invite');
        await wait(() => guest.textContent.includes('Camera unavailable'), 'Missing permission fallback');
        source = host.querySelector('canvas');
        press(guest, 'Scan invite');
      } else paste(guest,invite);
    }
    await expectCode(guest);
    const reply = qr(guest);
    check(reply.startsWith('#bowl1=A'), 'Bad reply format');
    log('Reply QR encoded and decoded.');
    paste(host,reply.replace(/^#bowl1=A.{16}/, '#bowl1=A0000000000000000'));
    await wait(() => host.querySelector('[role=status]')?.textContent.includes('match'), 'Wrong invite accepted');
    log('Rejected unrelated reply.');
    if (path === 'scanner') {
      source = guest.querySelector('canvas');
      press(host, 'Scan reply');
    } else {
      host.querySelector('.sb-paste textarea').value = reply;
      press(host,'Connect');
    }
    await wait(() => a && b,'Peers did not connect',22000);
    cancelHost();
    cancelGuest();
    a.channel.send('roll');
    b.channel.send('pins');
    await wait(() => received.length === 2,'Missing game packets');
    check(received.includes('host/pins') && received.includes('guest/roll'),'Bad packet delivery');
    a.close();
    await wait(() => b.channel.readyState === 'closed','Guest did not disconnect');
    b.close();
    log('Two live peers via ' + path + ' exchanged messages and disconnected.');
  }
  check(tracks.length === 2 && tracks.every(t => t.readyState === 'ended'), 'Camera still active');
  log('Simulated camera permission fallback and scanner cleanup passed.');
  const cancel = setupLan(host, () => { throw Error('Late connection after cancel'); });
  press(host,'Host a lane');
  cancel();
  await new Promise(ok => setTimeout(ok,350));
  check(!host.childElementCount, 'Pending invite survived cancel');
  log('PASS');
  document.title = 'PASS';
}

const server = createServer(async (req,res) => {
  if (req.url === '/') {
    res.setHeader('content-type','text/html; charset=utf-8');
    res.end(`<!doctype html><title>Station Bowl LAN check</title><link rel="stylesheet" href="./lan.css">
      <body style="background:#111a22;color:white"><pre>Checking two local browser peers…\n</pre>
      <div style="display:flex;gap:20px"><div id="host" style="width:310px"></div><div id="guest" style="width:310px"></div></div>
      <script type="module">(${run})().catch(e=>{document.title='FAIL';document.querySelector('pre').textContent+='FAIL '+e.message})</script>`);
  } else if (['/lan.mjs','/lan-qr.mjs','/lan.css'].includes(req.url)) {
    res.setHeader('content-type',req.url.endsWith('css') ? 'text/css' : 'text/javascript');
    res.end(await readFile(new URL('../public/games/station-bowl' + req.url,import.meta.url)));
  } else res.writeHead(404).end();
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/';
if (process.argv.includes('--serve')) {
  console.log(url);
} else {
  let browser;
  try {
    browser = await createRequire(import.meta.url)('playwright').chromium.launch();
    const page = await browser.newPage();
    await page.goto(url);
    await page.waitForFunction(() => ['PASS','FAIL'].includes(document.title), null, {timeout:95000});
    const summary = await page.locator('pre').textContent();
    console.log(summary);
    assert.equal(await page.title(),'PASS');
  } finally {
    await browser?.close();
    server.close();
  }
}
