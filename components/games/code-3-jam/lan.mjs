// Optional standalone host. Only this process reads the join code or opens a
// socket. The website and packaged cabinet use the same game without a bridge.
import { createServer as http } from 'node:http';
import { createServer as https } from 'node:https';
import { randomInt } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import { newMatch, step } from './sim.js';
import { teams, logoName } from './teams.js';
import { looks, defaultLooks } from './looks.js';
import { courts, defaultCourt } from './courts.js';

const base = '/games/code-3-jam/';
const publicRoot = new URL('../../../public/', import.meta.url);
const bridge =
  "window.jamLink=()=>new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/jam-ws');";
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  png: 'image/png',
  webp: 'image/webp',
  woff2: 'font/woff2',
};
const local = (ip) => /^(?:127\.|192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(ip);
const index = (n, length) => Number.isInteger(n) && n >= 0 && n < length;
function gameFiles() {
  // Never use a request path as a filename. The host serves exactly this
  // game's published resources, independent of the rest of the site.
  const files = new Map([['/jam-link.js', bridge]]);
  const paths = ['index.html', 'play.js', 'style.css', 'cover.webp'].map((file) => base + file);
  paths.push(
    '/games/redline/racing-sans-one-latin-400-normal.woff2',
    '/games/redline/barlow-condensed-latin-800-normal.woff2',
  );
  for (const t of teams) if (/^[\w-]+$/.test(t.id)) paths.push('/assets/logos/' + logoName(t.id));
  for (const path of paths) {
    const url = new URL(path.slice(1), publicRoot);
    if (!existsSync(url) && /\.(png|webp)$/.test(path)) continue;
    let body = readFileSync(url);
    if (path.endsWith('.html')) {
      body = body.toString().replace('<head>', '<head><script src="/jam-link.js"></script>');
      if (!body.includes('/jam-link.js')) throw Error('Missing game head');
    }
    files.set(path, body);
  }
  return files;
}
function settingsFor(s) {
  const valid = (list, size, max) =>
    Array.isArray(list) && list.length === size && list.every((x) => index(x, max));
  // Older clients omit this field. Explicit bad values must not silently
  // change the lineup, even when the affected seat is CPU controlled.
  const lineup = s?.looks === undefined ? defaultLooks : s.looks;
  if (
    !valid(s?.teams, 2, teams.length) ||
    !valid(s.kits, 2, 3) ||
    !valid(lineup, 4, looks.length) ||
    !index(s.court, courts.length) ||
    typeof s.big !== 'boolean'
  )
    return;
  return { teams: s.teams, kits: s.kits, looks: lineup, big: s.big, court: s.court };
}
const defaults = () => ({ teams: [0, 1], kits: [0, 0], looks: defaultLooks, big: false, court: defaultCourt });

export async function startLan({ port = 3932, address = '0.0.0.0', tls } = {}) {
  const files = gameFiles(),
    scheme = tls ? 'https' : 'http',
    code = String(randomInt(100000, 1000000));
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false });
  const seats = [null, null, null, null];
  let match = null,
    paused = false,
    settings = defaults(),
    host = -1;
  function allowed(req) {
    const { remoteAddress, localAddress, localPort } = req.socket;
    if (!local(remoteAddress) || !local(localAddress)) return false;
    const suffix = localPort === (tls ? 443 : 80) ? '' : ':' + localPort;
    return (
      req.headers.host === localAddress + suffix ||
      (localAddress === '127.0.0.1' && req.headers.host === 'localhost' + suffix)
    );
  }
  function serve(req, res) {
    const path = req.url.split('?', 1)[0];
    const reject = (status) => res.writeHead(status).end();
    if (!allowed(req)) return reject(403);
    if (!['GET', 'HEAD'].includes(req.method)) return reject(405);
    if (path === '/' || path === base || path === '/games')
      return res.writeHead(302, { Location: base + 'index.html' }).end();
    if (!files.has(path)) return reject(404);
    const connect = (tls ? 'wss://' : 'ws://') + req.headers.host;
    res.writeHead(200, {
      'Content-Type': types[path.split('.').at(-1)],
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' data: blob:; connect-src " +
        connect +
        "; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    });
    res.end(req.method === 'HEAD' ? undefined : files.get(path));
  }
  const server = tls ? https(tls, serve) : http(serve);
  server.on('upgrade', (req, socket, head) => {
    if (
      req.url !== '/jam-ws' ||
      !allowed(req) ||
      req.headers.origin !== scheme + '://' + req.headers.host ||
      sockets.clients.size >= 16
    )
      return socket.destroy();
    sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit('connection', ws));
  });
  function send(ws, packet) {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(packet));
  }
  function room() {
    const packet = {
      type: 'room',
      phase: match ? 'play' : 'lobby',
      seats: seats.map(Boolean),
      host,
      settings,
      paused,
    };
    for (const ws of seats) if (ws) send(ws, packet);
  }
  function snapshot() {
    const packet = JSON.stringify({ type: 'state', state: match });
    for (const ws of seats)
      if (ws?.readyState === WebSocket.OPEN && ws.bufferedAmount < 65536) ws.send(packet);
  }
  function clearInputs() {
    for (const ws of seats)
      if (ws) {
        ws.input = {};
        ws.edge = {};
      }
  }
  let failures = 0,
    retryAfter = 0;
  sockets.on('connection', (ws) => {
    ws.on('error', () => ws.terminate());
    ws.alive = true;
    ws.on('pong', () => {
      ws.alive = true;
    });
    let seat = -1,
      messages = 0,
      since = performance.now();
    const deadline = setTimeout(() => {
      if (seat === -1) ws.close(1008, 'Join timeout');
    }, 20000);
    const error = (message) => send(ws, { type: 'error', message });
    ws.on('message', (bytes, binary) => {
      const now = performance.now();
      if (now - since > 1000) {
        since = now;
        messages = 0;
      }
      if (++messages > 250 || binary) return ws.close(1008, 'Bad input');
      let m;
      try {
        m = JSON.parse(bytes.toString());
      } catch {
        return error('Invalid request');
      }
      if (!m || typeof m.type !== 'string') return error('Invalid request');
      if (seat < 0) {
        if (m.type !== 'join') return error('Join first');
        if (now < retryAfter) return error('Too many attempts. Wait 15 seconds.');
        if (m.code !== code) {
          if (++failures >= 8) {
            failures = 0;
            retryAfter = now + 15000;
          }
          return error('Check the six-digit code');
        }
        const pick = m.seat ?? seats.indexOf(null);
        if (!index(pick, 4) || seats[pick]) return error('Seat unavailable. Choose another.');
        clearTimeout(deadline);
        seat = pick;
        seats[seat] = ws;
        ws.input = {};
        ws.edge = {};
        if (host < 0) host = seat;
        send(ws, { type: 'welcome', seat });
        room();
        if (match) send(ws, { type: 'state', state: match });
        return;
      }
      if (m.type === 'input') {
        if (!match || paused || match.phase === 'final') return;
        const axis = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(-1, n)) : 0);
        const down = (button) => button === true || button === 1;
        const next = { x: axis(m.x), z: axis(m.z), turbo: down(m.turbo) };
        // Preserve a tap if both press and release arrive between ticks.
        for (const k of ['pass', 'shoot', 'oop']) {
          next[k] = down(m[k]);
          if (next[k] && !ws.input[k]) ws.edge[k] = true;
        }
        ws.input = next;
        ws.lastInput = now;
        return;
      }
      if (m.type === 'pause' && match && match.phase !== 'final' && typeof m.paused === 'boolean') {
        paused = m.paused;
        clearInputs();
        room();
        snapshot();
        return;
      }
      if (host !== seat) return error('Only the host can set up the game');
      if (m.type === 'lobby') {
        match = null;
        paused = false;
        clearInputs();
        room();
      } else if (
        (m.type === 'settings' && !match) ||
        (m.type === 'start' && (!match || match.phase === 'final'))
      ) {
        const next = settingsFor(m.settings);
        if (!next) return error('Check team, player and court selections');
        // A lobby redraw can send the same normalized settings back. Ignore
        // that echo without suppressing a start request for the same lineup.
        if (m.type === 'settings' && JSON.stringify(next) === JSON.stringify(settings)) return;
        settings = next;
        if (m.type === 'settings') return room();
        match = newMatch();
        paused = false;
        clearInputs();
        room();
        snapshot();
      } else error('Return to the lobby first');
    });
    ws.on('close', () => {
      clearTimeout(deadline);
      if (seat < 0) return;
      seats[seat] = null;
      if (host === seat) host = seats.findIndex(Boolean);
      if (host === -1) {
        match = null;
        paused = false;
        settings = defaults();
      }
      room();
    });
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, address, () => {
      server.off('error', reject);
      resolve();
    });
  });
  const ping = setInterval(() => {
    for (const ws of sockets.clients) {
      if (!ws.alive) ws.terminate();
      else {
        ws.alive = false;
        ws.ping();
      }
    }
  }, 5000);
  const tick = 1000 / 60;
  let last = performance.now(),
    debt = 0,
    frame = 0;
  const timer = setInterval(() => {
    const now = performance.now();
    debt += Math.min(100, now - last);
    last = now;
    if (!match || paused || match.phase === 'final') {
      debt = 0;
      return;
    }
    while (debt >= tick) {
      debt -= tick;
      const inputs = seats.map((ws) => {
        if (!ws) return null;
        if (now - ws.lastInput > 500) return {};
        const u = { ...ws.input, ...ws.edge };
        ws.edge = {};
        return u;
      });
      step(match, inputs, 1 / 60);
      if (++frame % 2 === 0 || match.phase === 'final') snapshot();
      if (match.phase === 'final') break;
    }
  }, 8);
  return {
    port: server.address().port,
    code,
    close: async () => {
      clearInterval(timer);
      clearInterval(ping);
      for (const ws of sockets.clients) ws.terminate();
      sockets.close();
      await new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      });
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { JAM_PORT, JAM_TLS_CERT, JAM_TLS_KEY } = process.env;
  if (Boolean(JAM_TLS_CERT) !== Boolean(JAM_TLS_KEY))
    throw Error('Supply both JAM_TLS_CERT and JAM_TLS_KEY');
  const tls = JAM_TLS_CERT
    ? { cert: readFileSync(JAM_TLS_CERT), key: readFileSync(JAM_TLS_KEY) }
    : undefined;
  const lan = await startLan({ port: Number(JAM_PORT || 3932), tls });
  const ips = Object.values(networkInterfaces())
    .flat()
    .filter((x) => x.family === 'IPv4' && local(x.address));
  console.log('Code 3 Jam   •   Join code ' + lan.code);
  for (const { address } of ips)
    console.log((tls ? 'https' : 'http') + '://' + address + ':' + lan.port + '/');
  console.log('Open the same LAN address on each device. First player hosts. Ctrl+C to close.');
}
