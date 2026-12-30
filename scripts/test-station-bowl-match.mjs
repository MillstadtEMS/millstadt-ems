// Two separate game pages on a loopback-only HTTP server. No game internals,
// mocked transports or clock overrides. Use --serve for manual browser runs,
// or put Playwright on NODE_PATH and run the script for a CI exit code.
// Add --night for the six-call Wi-Fi challenge, rematch and disconnect.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

async function match(night) {
  const {readQR} = await import('./games/station-bowl/lan-qr.mjs');
  const log = text => {
    const output = document.querySelector('pre');
    output.textContent += text + '\n';
    output.scrollTop = output.scrollHeight;
  };
  const check = (pass, message) => { if (!pass) throw Error(message); };
  const wait = async (fn, label, ms = 20000) => {
    // A real game pauses when Chrome puts its tab in the background.
    let last = performance.now(), remaining = ms;
    while (!fn()) {
      check(remaining > 0, 'Timed out waiting for ' + label);
      const visible = !document.hidden;
      await new Promise(resolve => setTimeout(resolve, 60));
      const now = performance.now();
      if (visible && !document.hidden) remaining -= now - last;
      last = now;
    }
  };
  const host = document.querySelector('#host');
  const guest = document.querySelector('#guest');
  const both = [host,guest];
  const get = (frame,css) => frame.contentDocument.querySelector(css);
  const all = (frame,css) => [...frame.contentDocument.querySelectorAll(css)];
  const text = (frame,css) => get(frame,css).textContent.trim();
  const press = (frame,css) => {
    const button = get(frame,css);
    check(button && !button.disabled, frame.id + ' cannot use ' + css);
    button.click();
  };
  const choose = (frame,label) => {
    const button = all(frame,'dialog[open] button').find(el => el.textContent === label && el.offsetWidth);
    check(button, frame.id + ' missing ' + label);
    button.click();
  };
  const dial = (frame,css,value) => {
    const input = get(frame,css);
    check(!input.disabled, frame.id + ' locked ' + css);
    input.value = value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  };
  const transfer = async (from,to,kind) => {
    const css = '.sb-code canvas';
    await wait(() => get(from,css),kind + ' QR');
    const canvas = get(from,css);
    const {width,height} = canvas;
    const decoded = readQR(canvas.getContext('2d').getImageData(0,0,width,height).data, width, height);
    check(decoded,'Could not read the ' + kind + ' QR');
    choose(to,'Paste ' + kind);
    get(to,'.sb-paste textarea').value = decoded.data;
    choose(to,kind === 'invite' ? 'Join this lane' : 'Connect');
  };
  const standing = frame => all(frame,'#pinmap i').map(el => Number(el.matches('.standing,.focus'))).join('');
  const turn = async (player,frame,ball,pins) => {
    const owner = player === 1 ? host : guest;
    const other = player === 1 ? guest : host;
    const label = 'P' + player + ' frame ' + frame + ', ball ' + ball;
    await wait(() => both.every(f => !get(f,'#panel').open && text(f,'#player') === 'Player ' + player
      && text(f,'#frameNo') === 'Frame ' + frame && text(f,'#ballNo') === 'Ball ' + ball
      && get(f,'#bowl').disabled === (f !== owner)), label, 30000);
    for (const selector of ['#frames','#score','#versus']) {
      check(text(host,selector) === text(guest,selector), label + ' mismatched ' + selector);
    }
    check(all(host,'#frames .cell').length === 10 && all(guest,'#frames .cell').length === 10, 'Missing frame cells');
    check(standing(host) === standing(guest), label + ' different pins standing');
    check(all(host,'#pinmap .standing,#pinmap .focus').length === pins,label + ' unexpected pin count ' + standing(host));
    get(other,'#bowl').click();
    check(!get(owner,'#bowl').disabled && get(other,'#bowl').disabled, 'Wrong player could bowl');
    log(label + ' • ' + pins + ' standing • both cards match and wrong turn locked');
  };
  const roll = async (frame,nudge,design,hook = 0) => {
    press(frame,'#balls button[data-id="' + design + '"]');
    dial(frame,'#power',65);
    dial(frame,'#hook',hook);
    for (let n = 0; n < Math.abs(nudge); n++) press(frame,nudge < 0 ? '#left' : '#right');
    press(frame,'#bowl');
    await wait(() => both.every(f => get(f,'#bowl').disabled && text(f,'#bowl') === 'Rolling'), 'both devices to show the roll', 4000);
    check(text(host,'#design') === text(guest,'#design'), 'Different fleet balls in flight');
  };

  const rows = frame => all(frame,'#content .score-row').map(row => row.textContent.trim());
  async function nightShift() {
    const names = ['Bay doors','Mutual aid','Cone drill','Cross traffic','Dead man’s curve','All units'];
    const calls = [];
    const points = [[],[]];
    const total = values => values.reduce((sum,n) => sum + n, 0);
    async function checkTurn(player,call) {
      const owner = both[player], other = both[1-player];
      const label = 'Call ' + (call+1) + '/6';
      await wait(() => both.every(f => !get(f,'#panel').open && text(f,'#frameNo') === label
        && text(f,'#player') === 'Player ' + (player+1) && get(f,'#bowl').disabled === (f !== owner)),
        label + ' for player ' + (player+1), 45000);
      for (const selector of ['#callName','#ballNo','#frames','#score','#versus']) {
        check(text(host,selector) === text(guest,selector), label + ' mismatched ' + selector);
      }
      for (const frame of both) {
        check(!get(frame,'#callName').hidden && text(frame,'#callName') === names[call], 'Unexpected call for ' + label);
        check(all(frame,'#frames .cell').length === 6, 'Expected six calls');
        check(Number(text(frame,'#score')) === total(points[player]), label + ' displayed an incorrect score');
        const rack = all(frame,'#pinmap i').map(pin => pin.className).join('|');
        const scene = [text(frame,'#callName'),text(frame,'#ballNo'),rack].join('/');
        calls[call] ??= scene;
        check(scene === calls[call], label + ' changed targets between players');
        check(!!get(frame,'body.convoy') === (call === 5), 'Unexpected convoy mode');
      }
      if (call === 5) {
        check(standing(host) === '1111111111', 'Finale needs a full rack');
        check(/three balls/i.test(text(owner,'#hint')), 'Missing three-ball instructions');
      }
      get(other,'#bowl').click();
      check(get(other,'#bowl').disabled && !get(owner,'#bowl').disabled,'Opposing roll unlocked');
    }
    async function playCall(player,call) {
      await checkTurn(player,call);
      const aim = [[4,-8,-21,4,4,0],[34,8,21,9,9,9]][player][call];
      await roll(both[player],aim,(call + player) % 3,call === 4 ? (player ? -40 : 28) : 0);
      await wait(() => both.every(f => !get(f,'#result').hidden), 'paired call results',45000);
      check(text(host,'#result') === text(guest,'#result'), 'Different call outcomes');
      const earned = /\+(\d+) pts/.exec(text(host,'#result span'));
      check(earned, 'Missing points on call ' + (call+1));
      const value = Number(earned[1]);
      // With a single ball these straight lines leave pins. The two escort
      // balls must carry the rest for the 100-point clear bonus.
      if (call === 5) check(value >= 200, 'Three-ball finale did not clear the deck');
      points[player].push(value);
      log(names[call] + ' • P' + (player+1) + ' +' + value + ' • total ' + total(points[player]));
    }
    for (let call=0; call<6; call++) {
      await playCall(0,call);
      await playCall(1,call);
    }
    await wait(() => both.every(f => get(f,'#panel').open && text(f,'#heading') === 'Shift complete'),
      'both final scorecards');
    check(JSON.stringify(rows(host)) === JSON.stringify(rows(guest)), 'Night Shift scorecards diverged');
    for (const frame of both) {
      const cards = all(frame,'#content .score-row');
      const totals = all(frame,'#content h2 b');
      check(cards.length === 2 && totals.length === 2,'Missing final scorecard');
      for (const [player,card] of cards.entries()) {
        const scores = [...card.querySelectorAll('.cell span')].map(cell => cell.textContent.trim());
        check(scores.join() === points[player].join(), 'Call values do not match the results');
        check(Number(totals[player].textContent) === total(points[player]), 'Incorrect final total');
      }
    }
    log('All six calls and final scores match on both lanes.');
    choose(host,'Play again');
    await wait(() => text(guest,'#content').includes('Accept rematch')
      && text(host,'#content').includes('Waiting for opponent'), 'rematch invitation');
    choose(guest,'Accept rematch');
    points.forEach(row => { row.length = 0; });
    await playCall(0,0);
    await checkTurn(1,0);
    check(points[0][0] > 0, 'Rematch did not score');
    press(host,'#card');
    const saved = rows(host);
    press(host,'#panel .close');
    guest.remove();
    await wait(() => get(host,'#panel').open && text(host,'#heading') === 'Lane disconnected', 'night disconnect', 45000);
    choose(host,'Continue on this device');
    await wait(() => !get(host,'#panel').open && !get(host,'#bowl').disabled, 'local night controls');
    check(text(host,'#player') === 'Player 2' && text(host,'#callName') === names[0], 'Disconnect lost guest turn');
    press(host,'#card');
    check(saved.length === 2 && JSON.stringify(rows(host)) === JSON.stringify(saved), 'Recovery lost night scores');
    press(host,'#panel .close');
    press(host,'#bowl');
    await wait(() => text(host,'#frameNo') === 'Call 2/6' && text(host,'#player') === 'Player 1'
      && !get(host,'#bowl').disabled, 'pass & play to advance to call 2', 45000);
    check(text(host,'#callName') === names[1] && Number(text(host,'#score')) === points[0][0],
      'Recovery lost the route or the score');
    log('Rematch, disconnect and local Night Shift handoff passed.');
  }

  await wait(() => both.every(f => get(f,'#notice')?.hidden), 'two rendered lanes');
  for (const frame of both) press(frame,'#wifi');
  choose(host,night ? 'Host Night Shift' : 'Host a lane');
  choose(guest,'Join a lane');
  await transfer(host,guest,'invite');
  await transfer(guest,host,'reply');
  if (night) {
    await nightShift();
    log('PASS');
    document.title = 'PASS';
    return;
  }
  await turn(1,1,1,10);
  await roll(host,4,0);  // Pocket strike.
  await turn(2,1,1,10);
  await roll(guest,0,2); // Straight down the center.
  await turn(2,1,2,2);
  await roll(guest,35,1); // Gutter, two pins left.
  await turn(1,2,1,10);
  for (const frame of both) press(frame,'#card');
  await wait(() => both.every(f => rows(f).length === 2), 'full two-player cards');
  check(JSON.stringify(rows(host)) === JSON.stringify(rows(guest)), 'Full scorecards diverged');
  const [first,second] = all(host,'#content .score-row .cell:first-child');
  check(first.textContent.includes('X'), 'Missing host strike');
  check(second.textContent.includes('8') && second.textContent.includes('-'), 'Missing guest rolls');
  log('Player 1 strike and Player 2 open frame appear on both scorecards.');
  for (const frame of both) press(frame,'#panel .close');
  await roll(host,35,1);
  await turn(1,2,2,10);
  await roll(host,0,0);
  await turn(2,2,1,10);
  check(text(host,'#score') === '8', 'Guest open frame should score 8');
  press(host,'#card');
  const saved = rows(host);
  check(saved.length === 2 && text(host,'#content .score-row .cell:first-child span') === '10', 'Missing host strike bonus');
  press(host,'#panel .close');
  guest.remove(); // Break the link on the guest's turn, while the host is locked.
  await wait(() => get(host,'#panel').open && text(host,'#heading') === 'Lane disconnected', 'disconnect recovery', 45000);
  choose(host,'Continue on this device');
  await wait(() => !get(host,'#panel').open && !get(host,'#bowl').disabled, 'local controls to unlock');
  check(text(host,'#player') === 'Player 2' && text(host,'#score') === '8', 'Wrong player or score after disconnect');
  press(host,'#card');
  check(JSON.stringify(rows(host)) === JSON.stringify(saved),'Recovery lost the frame history');
  press(host,'#panel .close');
  press(host,'#bowl');
  await wait(() => text(host,'#ballNo') === 'Ball 2' && !get(host,'#bowl').disabled, 'a local player 2 roll');
  log('Pass & play preserved both cards and the host finished a roll for the disconnected player.');
  log('PASS');
  document.title = 'PASS';
}

const path = '/games/station-bowl/';
const night = process.argv.includes('--night');
const types = {mjs:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webp:'image/webp',woff2:'font/woff2',wav:'audio/wav'};
const server = createServer(async (req,res) => {
  if (req.url === '/') {
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end(`<!doctype html><title>Station Bowl match test</title>
      <style>body{background:#111a22;color:#fff;margin:12px}div{display:flex;gap:10px}iframe{width:49%;height:72vh;border:0}pre{white-space:pre-wrap;max-height:18vh;overflow:auto}</style>
      <pre>Starting two local players…\n</pre>
      <div><iframe id="host" title="Host" src="${path}index.html"></iframe><iframe id="guest" title="Guest" src="${path}index.html"></iframe></div>
      <script type="module">(${match})(${night}).catch(error => {
        document.title='FAIL';
        document.querySelector('pre').textContent += 'FAIL ' + error.message;
      })</script>`);
    return;
  }
  const filename = req.url.split('?')[0].slice(path.length);
  const type = types[filename.split('.').at(-1)];
  if (req.url.startsWith(path) && /^[a-z0-9-]+\.[a-z0-9]+$/i.test(filename) && typeof type === 'string') {
    try {
      const bytes = await readFile(new URL('../public' + path + filename,import.meta.url));
      res.writeHead(200, {'Content-Type':type,'Cache-Control':'no-store'}).end(bytes);
      return;
    } catch { /* missing asset */ }
  }
  res.writeHead(404).end();
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/';
if (process.argv.includes('--serve')) console.log(url);
else {
  let browser;
  try {
    browser = await createRequire(import.meta.url)('playwright').chromium.launch();
    const page = await browser.newPage();
    await page.goto(url);
    await page.waitForFunction(() => ['PASS','FAIL'].includes(document.title), null, {timeout:night ? 300000 : 180000});
    console.log(await page.locator('pre').textContent());
    assert.equal(await page.title(),'PASS');
  } finally {
    await browser?.close();
    server.close();
  }
}
