import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once, on } from 'node:events';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { request } from 'node:http';
import { unzipSync } from 'fflate';
import WebSocket from 'ws';
import { createHost, gameFiles } from './server.mjs';
import { pack } from './pack.mjs';
import { Match } from '../code-3-ice/sim.js';

const snapshot = match => ({
  type: 'state', state: { lineup: [0, 1], uniform: [0, 2], round: 1, paused: false, view: match?.view() }
});

const png = Buffer.from('89504e470d0a1a0a', 'hex');
function fixture(t) {
  mkdirSync('.cache', { recursive: true });
  const root = mkdtempSync(join(process.cwd(), '.cache/test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const game = join(root, 'games/code-3-ice');
  const logos = join(root, 'assets/logos');
  mkdirSync(game, { recursive: true });
  mkdirSync(logos, { recursive: true });
  for (const file of gameFiles) writeFileSync(join(game, file), file);
  writeFileSync(join(game, 'index.html'), '<html><head><title>Ice</title></head></html>');
  writeFileSync(join(game, 'teams.js'), 'window.CODE3_TEAMS = [{"id":"alpha"},{"id":"beta"}];\n');
  writeFileSync(join(logos, 'alpha.png'), png);
  writeFileSync(join(logos, 'unrelated.png'), png);
  writeFileSync(join(game, 'private.pem'), 'excluded');
  writeFileSync(join(root, 'employee.html'), 'excluded');
  writeFileSync(join(game, 'lan-host.zip'), 'excluded');
  return root;
}

async function listen(t, root, options = {}) {
  const server = createHost({ root, ...options });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = (options.tls ? 'https' : 'http') + '://127.0.0.1:' + server.address().port;
  return origin;
}

async function player(t, origin, options = {}) {
  const ws = new WebSocket(origin.replace('http', 'ws') + '/play', { origin, ...options });
  t.after(() => ws.terminate());
  await once(ws, 'open');
  const inbox = on(ws, 'message', { close: ['close'] });
  async function next() {
    const { value } = await inbox.next();
    if (!value) throw new Error('Connection closed early');
    return JSON.parse(value[0].toString());
  }
  return { ws, next, send: data => ws.send(JSON.stringify(data)) };
}

const settings = { timeout: 8000 };
test('Only exact game resources and matching logo IDs are served', settings, async t => {
  const root = fixture(t);
  const origin = await listen(t, root);
  for (const file of gameFiles) {
    const res = await fetch(origin + '/' + file + '?version=1');
    assert.equal(res.status, 200, file);
    assert.equal(res.headers.get('set-cookie'), null);
    await res.arrayBuffer();
  }
  const page = await fetch(origin);
  assert.match(page.headers.get('content-security-policy'), /connect-src 'self' ws:\/\/127\.0\.0\.1:/);
  assert.match(await page.text(), /<head><script src="\/lan-config.js"><\/script>/);
  assert.match(await (await fetch(origin + '/lan-config.js')).text(), /CODE3_LAN=true/);
  assert.equal((await fetch(origin + '/assets/logos/alpha.png')).status, 200);
  for (const path of [
    '/assets/logos/beta.png', '/assets/logos/unrelated.png', '/private.pem',
    '/employee.html', '/%2e%2e/employee.html', '/..%2Femployee.html', '/api/login',
    '/lan-host.zip', '/tools/code-3-ice-lan/server.mjs', '/play', '/.env'
  ]) assert.equal((await fetch(origin + path)).status, 404, path);
  assert.equal((await fetch(origin, { method: 'POST' })).status, 405);
  const req = request(origin, { headers: { host: 'outside.invalid' } });
  req.end();
  assert.equal((await once(req, 'response'))[0].statusCode, 403);
  symlinkSync(join(root, 'employee.html'), join(root, 'assets/logos/beta.png'));
  assert.throws(() => pack(root), /linked file/);
});

test('Invalid origins, paths, join codes, malformed inputs and impersonation are rejected', settings, async t => {
  const origin = await listen(t, fixture(t));
  for (const [path, site] of [['/play', undefined], ['/play', 'https://outside.invalid'], ['/other', origin]]) {
    const ws = new WebSocket(origin.replace('http', 'ws') + path, { origin: site });
    await assert.rejects(once(ws, 'open'), /403/);
  }
  const host = await player(t, origin);
  host.send({ type: 'create' });
  const { code } = await host.next();
  const invalid = await player(t, origin);
  invalid.send({ type: 'join', code: 'WRONG0' });
  assert.equal((await invalid.next()).type, 'error');
  for (const packet of [
    { type: 'state', state: { score: 100 } },
    { type: 'input', input: { x: 2, z: 0 } },
    { type: 'input', input: { x: 0, z: 0, boost: 'yes' } }
  ]) {
    const guest = await player(t, origin);
    guest.send({ type: 'join', code });
    assert.equal((await guest.next()).slot, 1);
    assert.deepEqual((await host.next()).slots, [0, 1]);
    guest.send(packet);
    assert.equal((await guest.next()).type, 'error');
    assert.deepEqual((await host.next()).slots, [0]);
  }
  const big = await player(t, origin);
  big.ws.send('x'.repeat(33000));
  assert.equal((await once(big.ws, 'close'))[0], 1009);
});

test('Four seats, scoped messages, stable slots, vacancy recovery and host loss', settings, async t => {
  const origin = await listen(t, fixture(t));
  const host = await player(t, origin);
  const other = await player(t, origin);
  host.send({ type: 'create' });
  other.send({ type: 'create' });
  const { code } = await host.next();
  assert.match(code, /^[A-Z2-9]{6}$/);
  const otherCode = (await other.next()).code;
  assert.notEqual(otherCode, code);
  const players = [host];
  async function sync(slots) {
    for (const slot of slots) {
      assert.deepEqual(await players[slot].next(), { type: 'room', code, slot, slots });
    }
  }
  for (let i = 1; i < 4; i++) {
    const guest = await player(t, origin);
    guest.send({ type: 'join', code: code.toLowerCase() });
    players.push(guest);
    await sync([...players.keys()]);
  }
  const extra = await player(t, origin);
  extra.send({ type: 'join', code });
  assert.match((await extra.next()).message, /full/);
  const input = { x: 0.2, z: -1, shoot: true, boost: true, pass: false, check: true, deke: false, fight: false };
  players[3].send({ type: 'input', slot: 1, input: { ...input, unrelated: 1 } });
  assert.deepEqual(await host.next(), { type: 'input', slot: 3, input });
  const match = new Match([0, 1, 2, 3]);
  async function broadcast(packet) {
    const message = JSON.parse(JSON.stringify(packet));
    host.send({ ...message, ignored: '<untrusted>' });
    for (const guest of players.slice(1)) assert.deepEqual(await guest.next(), message);
  }
  await broadcast(snapshot());
  await broadcast(snapshot(match));
  while (match.mode === 'drop') match.step();
  match.step({ 3: input });
  for (const key of ['drive', 'steal', 'miss', 'powerSave']) match.cue(key, 1);
  await broadcast(snapshot(match));
  match.fight(match.players[0], match.players[4]);
  await broadcast(snapshot(match));
  while (match.mode === 'fight') match.step();
  await broadcast(snapshot(match));
  while (match.mode === 'decision') match.step();
  match.broken = [['x', 1, 3], ['z', -1, 11]];
  match.period = 4;
  match.goal(1);
  await broadcast(snapshot(match));
  while (match.mode === 'goal') match.step();
  await broadcast(snapshot(match));
  while (match.mode === 'replay') match.step();
  await broadcast(snapshot(match));
  players[2].ws.close();
  await sync([0, 1, 3]);
  players[2] = await player(t, origin);
  players[2].send({ type: 'join', code });
  await sync([0, 1, 2, 3]);
  host.ws.close();
  for (const guest of players.slice(1)) assert.match((await guest.next()).message, /host left/);
  const expired = await player(t, origin);
  expired.send({ type: 'join', code });
  assert.equal((await expired.next()).type, 'error');
  const visitor = await player(t, origin);
  visitor.send({ type: 'join', code: otherCode });
  // The other room should have received none of the first match's events.
  assert.deepEqual(await other.next(), { type: 'room', code: otherCode, slot: 0, slots: [0, 1] });
  assert.equal((await visitor.next()).slot, 1);
});

test('Guests never receive malformed host data, unexpected text or out-of-range indices', settings, async t => {
  const origin = await listen(t, fixture(t));
  const text = '<untrusted>';
  const invalid = [
    s => { s.lineup = [0, 2]; },
    s => { s.uniform = [0]; },
    s => { s.round = text; },
    s => { s.paused = 1; },
    s => { s.view.mode = text; },
    s => { s.view.score[0] = text; },
    s => { s.view.totals[1].shots = text; },
    s => { s.view.players.pop(); },
    s => { s.view.players[1].extra = text; },
    s => { s.view.puck.owner = 20; },
    s => { s.view.slots = { 0: 5 }; },
    s => { s.view.broken = [['x', 1, null]]; },
    s => { s.view.cues = [{ type: text, side: 0, x: 0, z: 0, id: 1 }]; },
    s => { s.view.mode = 'fight'; },
    s => { s.view.mode = 'goal'; },
    s => { s.view.mode = 'fight'; s.view.duel = { pair: [0, 4], result: -1, mash: [0, text] }; }
  ];
  for (const alter of invalid) {
    const host = await player(t, origin), guest = await player(t, origin);
    host.send({ type: 'create' });
    const { code } = await host.next();
    guest.send({ type: 'join', code });
    await host.next();
    await guest.next();
    const packet = snapshot(new Match([0, 1]));
    alter(packet.state);
    host.send(packet);
    assert.equal((await host.next()).type, 'error');
    assert.match((await guest.next()).message, /host left/);
  }
});

test('The offline ZIP runs with only its packaged files and Node', settings, async t => {
  const root = fixture(t);
  const bundle = pack(root);
  assert.deepEqual(bundle, pack(root));
  const files = unzipSync(bundle);
  const paths = Object.keys(files);
  assert.ok(paths.includes('Code-3-Ice/tools/code-3-ice-lan/node_modules/ws/LICENSE'));
  assert.ok(paths.includes('Code-3-Ice/public/assets/logos/alpha.png'));
  for (const name of paths) {
    assert.doesNotMatch(name, /unrelated|private|employee|\.zip|fflate|\.pem/i);
    const file = join(root, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, files[name]);
  }
  const cwd = join(root, 'Code-3-Ice');
  const child = spawn(process.execPath, ['tools/code-3-ice-lan/server.mjs'], {
    cwd, env: { ICE_PORT: '0', PATH: process.env.PATH }
  });
  t.after(() => child.kill());
  let output = '';
  for await (const chunk of child.stdout) {
    output += chunk;
    if (output.includes('127.0.0.1:')) break;
  }
  const origin = output.match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  assert.match(await (await fetch(origin)).text(), /lan-config/);
  const host = await player(t, origin);
  host.send({ type: 'create' });
  assert.equal((await host.next()).slot, 0);
});

test('HTTPS with a trusted local test certificate opens a WSS room', settings, async t => {
  const root = fixture(t);
  const key = join(root, 'key.pem'), cert = join(root, 'cert.pem');
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-keyout', key, '-out', cert,
      '-days', '1', '-nodes', '-subj', '/CN=localhost'], { stdio: 'ignore' });
  } catch (err) {
    if (err.code === 'ENOENT') return t.skip('OpenSSL unavailable');
    throw err;
  }
  const tls = { key: readFileSync(key), cert: readFileSync(cert) };
  const origin = await listen(t, root, { tls });
  const host = await player(t, origin, { ca: tls.cert, servername: 'localhost' });
  host.send({ type: 'create' });
  assert.equal((await host.next()).slot, 0);
});
