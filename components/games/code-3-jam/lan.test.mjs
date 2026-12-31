import { teams, logoName } from './teams.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { WebSocket } from 'ws';
import { startLan } from './lan.mjs';
import { looks, defaultLooks } from './looks.js';
import { defaultCourt } from './courts.js';

const legacy = { teams: [1, 0], kits: [2, 1], big: true, court: 2 };
const settings = { ...legacy, looks: [15, 8, 8, 0] };
async function serveTestGame(t) {
  const game = await startLan({ address: '127.0.0.1', port: 0 });
  t.after(game.close);
  const origin = 'http://127.0.0.1:' + game.port;
  const url = origin.replace('http:', 'ws:') + '/jam-ws';
  async function connect() {
    const ws = new WebSocket(url, { origin });
    const packets = [];
    ws.on('message', (msg) => packets.push(JSON.parse(msg.toString())));
    await once(ws, 'open');
    const send = (type, body = {}) => ws.send(JSON.stringify({ type, ...body }));
    async function receive(type, check = () => true) {
      const start = Date.now();
      for (;;) {
        while (packets.length) {
          const packet = packets.shift();
          if (packet.type === type && check(packet)) return packet;
        }
        if (Date.now() - start > 2500) assert.fail('Timed out waiting for ' + type);
        await delay(5);
      }
    }
    async function join(seat) {
      send('join', { code: game.code, seat });
      const welcome = await receive('welcome');
      if (seat !== undefined) assert.equal(welcome.seat, seat);
      return receive('room');
    }
    return { send, receive, join, close: () => ws.close() };
  }
  return { origin, url, connect, code: game.code };
}
test('Serves only the game, fonts and logo files. The local bridge is same-origin.', async (t) => {
  const { origin, url, code } = await serveTestGame(t);
  assert.match(code, /^\d{6}$/);
  const index = await fetch(origin);
  assert.equal(index.url, origin + '/games/code-3-jam/index.html');
  const html = await index.text();
  assert.ok(html.indexOf('/jam-link.js') >= 0 && html.indexOf('/jam-link.js') < html.indexOf('play.js'));
  assert.ok(!html.includes(code));
  assert.ok(
    index.headers.get('Content-Security-Policy').includes('connect-src ' + url.slice(0, -7) + ';'),
  );
  for (const path of [
    '/jam-link.js',
    '/games/code-3-jam/play.js',
    '/games/code-3-jam/style.css',
    '/games/redline/racing-sans-one-latin-400-normal.woff2',
    '/games/redline/barlow-condensed-latin-800-normal.woff2',
    ...teams.map(({ id }) => '/assets/logos/' + logoName(id)),
  ]) {
    const r = await fetch(origin + path);
    assert.equal(r.status, 200, path);
    assert.ok((await r.arrayBuffer()).byteLength > 0);
  }
  for (const path of [
    '/board',
    '/employee',
    '/api',
    '/games/another/index.html',
    '/assets/logos/unrelated.png',
    '/assets/logos/../secret',
    '/games/code-3-jam/%2e%2e%2f%2e%2e%2fpackage.json',
    '/lan.mjs',
    '/package.json',
  ]) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
  const foreign = new WebSocket(url, { origin: 'https://other.invalid' });
  await new Promise((resolve) => foreign.once('error', resolve));
  assert.notEqual(foreign.readyState, WebSocket.OPEN);
});
test('Join code, seat conflicts, host-only start and authoritative synchronized play', async (t) => {
  const { connect, code } = await serveTestGame(t);
  const a = await connect(),
    b = await connect();
  a.send('join', { code: '000000', seat: 0 });
  assert.match((await a.receive('error')).message, /code/);
  const first = await a.join(0);
  assert.equal(first.host, 0);
  assert.equal(first.phase, 'lobby');
  assert.deepEqual(first.seats, [true, false, false, false]);
  assert.deepEqual(first.settings.looks, defaultLooks);
  b.send('join', { code, seat: 0 });
  assert.match((await b.receive('error')).message, /Seat/);
  await b.join(2);
  b.send('start', { settings });
  assert.match((await b.receive('error')).message, /host/);
  a.send('start', { settings: { ...settings, teams: [-1, 999] } });
  assert.match((await a.receive('error')).message, /team/);
  a.send('start', { settings });
  for (const client of [a, b]) {
    const room = await client.receive('room', (r) => r.phase === 'play');
    assert.deepEqual(room.settings, settings);
    const { state } = await client.receive('state');
    assert.equal(state.clock, 120);
    assert.equal(state.ball.owner, 0);
  }
  a.send('input', { x: 1, z: 0, turbo: true });
  const { state: moving } = await b.receive('state', (p) => p.state.players[0].x > -5.5);
  assert.ok(moving.players[0].turbo < 1);
  const echoed = await a.receive('state', (p) => p.state.time === moving.time);
  assert.deepEqual(echoed.state, moving);
  b.send('pause', { paused: true });
  await a.receive('room', (r) => r.paused);
  const paused = await a.receive('state');
  await delay(125);
  a.send('pause', { paused: false });
  await a.receive('room', (r) => !r.paused);
  assert.deepEqual((await a.receive('state')).state, paused.state);
  await b.receive('state', (p) => p.state.clock < paused.state.clock);
});
test('Four hot seats, CPU replacement on disconnect, host handoff and empty-room reset', async (t) => {
  const { connect, code } = await serveTestGame(t);
  const players = await Promise.all(Array.from({ length: 5 }, connect));
  const [host, guest, third, fourth, fifth] = players;
  const initial = await host.join(3);
  assert.equal(initial.host, 3);
  host.send('start', { settings });
  await host.receive('state');
  await guest.join(0);
  await third.join(1);
  const room = await fourth.join(2);
  assert.equal(room.phase, 'play');
  assert.deepEqual(room.settings, settings);
  assert.deepEqual(room.seats, [true, true, true, true]);
  assert.equal((await fourth.receive('state')).state.players.length, 4);
  fifth.send('join', { code });
  assert.match((await fifth.receive('error')).message, /Seat/);
  host.close();
  const changed = await guest.receive('room', (r) => r.host === 0);
  assert.deepEqual(changed.seats, [true, true, true, false]);
  assert.deepEqual(changed.settings.looks, settings.looks);
  await guest.receive('state', (p) => p.state.players[3].action === 'run');
  guest.send('lobby');
  assert.equal((await fourth.receive('room', (r) => r.phase === 'lobby')).host, 0);
  guest.close();
  third.close();
  await fourth.receive('room', (r) => r.host === 2);
  fourth.close();
  await delay(30);
  const reset = await fifth.join(1);
  assert.equal(reset.host, 1);
  assert.equal(reset.phase, 'lobby');
  assert.deepEqual(reset.seats, [false, true, false, false]);
  assert.equal(reset.settings.big, false);
  assert.deepEqual(reset.settings.looks, defaultLooks);
  assert.equal(reset.settings.court, defaultCourt);
});
test('Only the host changes the lineup. Late joiners inherit all four looks, including CPU slots.', async (t) => {
  const { connect } = await serveTestGame(t);
  const host = await connect();
  const guest = await connect();
  const late = await connect();
  await host.join(1);
  await guest.join(2);
  guest.send('settings', { settings });
  assert.match((await guest.receive('error')).message, /host/);
  host.send('settings', { settings });
  const lobby = await guest.receive('room');
  assert.equal(lobby.phase, 'lobby');
  assert.deepEqual(lobby.settings, settings);
  assert.deepEqual(lobby.seats, [false, true, true, false]);

  // The next update must be the start packet, even if the host UI sends a
  // duplicate preview with the keys in a different order.
  host.send('settings', { settings: { looks: settings.looks, ...legacy } });
  host.send('start', { settings });
  const play = await guest.receive('room');
  assert.equal(play.phase, 'play');
  assert.deepEqual(play.settings, settings);
  host.send('settings', { settings: legacy });
  assert.match((await host.receive('error')).message, /lobby/);
  const joined = await late.join(3);
  assert.deepEqual(joined.settings, settings);
  assert.equal(joined.phase, 'play');
  host.send('lobby');
  const rematch = await late.receive('room');
  assert.equal(rematch.phase, 'lobby');
  assert.deepEqual(rematch.settings, settings);
});
test('Invalid profile arrays are rejected. Legacy starts restore the original defaults.', async (t) => {
  assert.equal(looks.length, 16);
  assert.deepEqual(defaultLooks, [0, 1, 2, 3]);
  const { connect } = await serveTestGame(t);
  const host = await connect();
  await host.join(0);
  host.send('settings', { settings });
  await host.receive('room');
  for (const lineup of [
    null,
    '1234',
    {},
    [],
    [0, 1, 2],
    [0, 1, 2, 3, 4],
    [-1, 1, 2, 3],
    [0, 16, 2, 3],
    [0, 1, 2.5, 3],
    [0, 1, 2, '3'],
    [false, 1, 2, 3],
  ]) {
    for (const type of ['settings', 'start']) {
      host.send(type, { settings: { ...legacy, looks: lineup } });
      assert.match((await host.receive('error')).message, /player/);
    }
  }
  const guest = await connect();
  assert.deepEqual((await guest.join(1)).settings, settings);
  host.send('start', { settings: legacy });
  const started = await guest.receive('room');
  assert.equal(started.phase, 'play');
  assert.deepEqual(started.settings, { ...legacy, looks: defaultLooks });
});

test('LAN mirrors every gym from lobby through tip-off and rejects invalid court IDs', async (t) => {
  const { connect } = await serveTestGame(t);
  const host = await connect();
  const guest = await connect();
  assert.equal((await host.join(0)).settings.court, defaultCourt);
  assert.equal((await guest.join(1)).settings.court, defaultCourt);
  for (const court of [-1, 6, 3.5, '4', null]) {
    for (const type of ['settings', 'start']) {
      host.send(type, { settings: { ...settings, court } });
      assert.match((await host.receive('error')).message, /court/);
    }
  }
  for (const court of [4, 5, 3]) {
    const next = { ...settings, court };
    host.send('settings', { settings: next });
    assert.deepEqual((await guest.receive('room')).settings, next);
    host.send('start', { settings: next });
    const playing = await guest.receive('room');
    assert.equal(playing.phase, 'play');
    assert.deepEqual(playing.settings, next);
    host.send('lobby');
    const lobby = await guest.receive('room');
    assert.equal(lobby.phase, 'lobby');
    assert.deepEqual(lobby.settings, next);
  }
});
