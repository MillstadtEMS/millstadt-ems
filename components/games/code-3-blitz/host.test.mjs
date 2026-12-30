import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { get } from 'node:http';
import { WebSocket } from 'ws';
import { createHost } from './host.mjs';

async function setup(t) {
  const server = createHost();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin.replace('http:', 'ws:') + '/blitz';
  const clients = [];
  t.after(async () => {
    for (const socket of clients) socket.terminate();
    await new Promise((resolve) => server.close(resolve));
  });
  async function connect() {
    const socket = new WebSocket(url, { origin });
    clients.push(socket);
    const messages = [];
    socket.on('message', (raw) => messages.push(JSON.parse(raw.toString())));
    await once(socket, 'open');
    async function wait(predicate) {
      const deadline = performance.now() + 4000;
      while (performance.now() < deadline) {
        const msg = messages.shift();
        if (msg && predicate(msg)) return msg;
        if (!msg) await new Promise((resolve) => setTimeout(resolve, 8));
      }
      throw new Error('Missing LAN response: ' + predicate);
    }
    return { socket, wait, send: (msg) => socket.send(JSON.stringify(msg)) };
  }
  return { origin, url, connect };
}

const create = { type: 'create', teams: [0, 1], kits: [0, 2] };
const lobby = (m) => m.type === 'lobby';
const error = (m) => m.type === 'error';
const pick = (m) => m.stage === 'pick';

test('LAN serves just the game and checks HTTP Host and socket Origin', async (t) => {
  const { origin, url } = await setup(t);
  const html = await (await fetch(origin)).text();
  assert.match(html, /src="transport.js">[^]*src="play.js">/);
  for (const path of [
    '/games',
    '/games/code-3-blitz/index.html',
    '/transport.js',
    '/style.css',
    '/play.js',
    '/assets/logos/millstadt-ems.png',
  ])
    assert.equal((await fetch(origin + path, { method: 'HEAD' })).status, 200, path);
  for (const path of ['/host.mjs', '/teams.js', '/admin', '/api', '/.env', '/other'])
    assert.equal((await fetch(origin + path)).status, 404, path);
  const request = get(origin, { headers: { Host: 'other.invalid' } });
  const [response] = await once(request, 'response');
  response.resume();
  assert.equal(response.statusCode, 403);
  const rejected = new WebSocket(url, { origin: 'https://other.invalid' });
  const [reason] = await once(rejected, 'error');
  assert.match(reason.message, /403/);
});

test('four devices, closed room, private picks, server movement, pause and host drop', async (t) => {
  const { connect } = await setup(t);
  const [a, b, c, d, e] = await Promise.all(Array.from({ length: 5 }, connect));
  a.send({ ...create, teams: [-1, 0] });
  await a.wait(error);
  a.send(create);
  const info = await a.wait(lobby);
  assert.match(info.code, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.deepEqual(info.teams, create.teams);
  assert.deepEqual(info.kits, create.kits);
  for (const [i, peer] of [b, c, d].entries()) {
    peer.send({ type: 'join', code: info.code.toLowerCase() });
    const msg = await peer.wait(lobby);
    assert.equal(msg.seat, i + 1);
    assert.equal(msg.count, i + 2);
  }
  e.send({ type: 'join', code: info.code });
  assert.match((await e.wait(error)).message, /full/);
  b.send({ type: 'start' });
  assert.match((await b.wait(error)).message, /host/);
  a.send({ type: 'start' });
  const opening = await b.wait(pick);
  assert.deepEqual(opening.s.seats, [0, 1, 0, 1]);
  assert.deepEqual(opening.callers, [0, 1]);
  c.send({ type: 'choose', round: 1, n: 5 });
  a.send({ type: 'choose', round: 1, n: 0 });
  const secret = await b.wait((m) => pick(m) && m.locked[0]);
  assert.deepEqual(secret.locked, [true, false]);
  for (const key of ['picks', 'attack', 'cover']) {
    assert.ok(!(key in secret.s));
    assert.ok(!(key in secret));
  }
  b.send({ type: 'choose', round: 1, n: 2 });
  const first = await a.wait((m) => m.stage === 'live');
  assert.equal(first.s.attack, 0);
  assert.equal(first.s.cover, 2);
  a.send({ type: 'input', x: 100, y: 0, turbo: true });
  const moved = await b.wait((m) => m.stage === 'live' && m.s.players[0].x > 0.15);
  assert.ok(moved.s.players[0].vx > 0 && moved.s.players[0].vx < 13);
  d.send({ type: 'pause', paused: true });
  await d.wait(error);
  a.send({ type: 'pause', paused: true });
  const halted = await c.wait((m) => m.paused);
  a.socket.close();
  const resumed = await c.wait((m) => !m.paused && m.s?.clock < halted.s.clock);
  assert.deepEqual(resumed.s.seats, [null, 1, 0, 1]);
  assert.equal(resumed.s.controls[0], -1);
});

test('lobby closes on owner exit and a solo room gets CPU play calls', async (t) => {
  const { connect } = await setup(t);
  const [host, guest, solo] = await Promise.all([connect(), connect(), connect()]);
  host.send(create);
  const { code } = await host.wait(lobby);
  guest.send({ type: 'join', code });
  await guest.wait(lobby);
  host.socket.close();
  assert.match((await guest.wait(error)).message, /left/);
  solo.send(create);
  await solo.wait(lobby);
  solo.send({ type: 'start' });
  const state = await solo.wait(pick);
  assert.deepEqual(state.callers, [0, -1]);
  assert.deepEqual(state.locked, [false, true]);
});
