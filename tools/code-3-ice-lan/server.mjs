// A private-LAN relay. The first browser runs the game and owns the score.
// This process handles room membership and sends only player input and game snapshots.
import { randomInt } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { isIPv4 } from 'node:net';
import { networkInterfaces } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const actions = ['shoot', 'pass', 'boost', 'deke', 'check', 'fight'];
const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
const axis = value => Number.isFinite(value) && Math.abs(value) <= 1;
const localIP = ip => isIPv4(ip) && /^(127|10|192\.168|172\.(1[6-9]|2\d|3[01])|169\.254)\./.test(ip);

function readControls(value) {
  if (!object(value) || !axis(value.x) || !axis(value.z)) return;
  const input = { x: value.x, z: value.z };
  for (const name of actions) {
    if (value[name] !== undefined && typeof value[name] !== 'boolean') return;
    input[name] = value[name] === true;
  }
  return input;
}

// A browser controls the simulation, so validate its complete public view
// before sharing it with any guests. Only known enums can contain text.
const integer = (min, max) => n => Number.isSafeInteger(n) && n >= min && n <= max;
const number = n => Number.isFinite(n) && Math.abs(n) <= 1e7;
const bool = n => typeof n === 'boolean';
const team = integer(0, 1), side = integer(-1, 1), count = integer(0, 1e7);
const pair = test => a => Array.isArray(a) && a.length === 2 && a.every(test);
const optional = test => value => value === undefined || test(value);
const record = rules => value => object(value) &&
  Object.keys(value).every(key => Object.hasOwn(rules, key)) &&
  Object.keys(rules).every(key => rules[key](value[key]));
const skater = (i, s) => integer(0, 7)(i) && (i >> 2) === s % 2 && i % 4 !== 3;
const player = record({
  i: integer(0,7), side: team, k: integer(0,3), x:number, z:number, vx:number, vz:number,
  dx:axis, dz:axis, energy:axis, boost:bool, down:number, dodge:number, wind:number, lock:number,
  swing:number, held:number, buffer:number, stride:number, save:number
});
const puck = record({
  x:number, z:number, vx:number, vz:number, owner:integer(-1,7), shot:side, pass:integer(-1,7),
  safe:number, last:integer(-1,7), power:optional(bool)
});
const cue = record({
  type: s => ['one','shot','pass','fight','hit','deke','glass','save','goal','buzzer','drop','drive','steal','miss','powerSave'].includes(s),
  side, x:number, z:number, id:count
});
const duel = record({ pair:pair(skater), mash:pair(integer(0,24)), result:side });
const view = record({
  mode: s => ['play','goal','replay','fight','decision','break','drop','final'].includes(s),
  delay:number, score:pair(count), time:number, period:integer(1,4), fire:side, streak:pair(count),
  cues: a => Array.isArray(a) && a.length <= 5 && a.every(cue),
  totals: pair(record({ shots:count, saves:count, hits:count, passes:count })),
  slots: obj => object(obj) && Object.hasOwn(obj, '0') &&
    Object.entries(obj).every(([key,i]) => /^[0-3]$/.test(key) && skater(i, Number(key))) &&
    new Set(Object.values(obj)).size === Object.keys(obj).length,
  broken: a => Array.isArray(a) && a.length <= 54 && a.every(panel => Array.isArray(panel) &&
    panel.length === 3 && ['x','z'].includes(panel[0]) && [-1,1].includes(panel[1]) &&
    integer(0, panel[0] === 'x' ? 8 : 17)(panel[2])),
  duel: optional(v => v === null || duel(v)), scorer:optional(team), winner:side, cool:number,
  players: a => Array.isArray(a) && a.length === 8 &&
    a.every((p,i) => player(p) && p.i === i && p.side === i >> 2 && p.k === i % 4),
  puck
});
function stateValidator(teamCount) {
  return record({
    lineup:pair(integer(0, teamCount - 1)), uniform:pair(integer(0,2)), round:count, paused:bool,
    view: optional(v => view(v) && !!v.duel === ['fight','decision'].includes(v.mode) &&
      (v.mode !== 'goal' || team(v.scorer)) && (v.mode !== 'final' || team(v.winner)))
  });
}

function connect(ws, rooms, validState) {
  let room, slot;
  let count = 0, start = Date.now();
  const send = (peer, data) => {
    if (peer.readyState !== WebSocket.OPEN) return;
    if (peer.bufferedAmount > 256 * 1024) return peer.terminate();
    peer.send(data);
  };
  const reject = (peer, message) => {
    send(peer, JSON.stringify({ type: 'error', message }));
    peer.close(1008, message);
  };
  const notify = () => {
    const slots = [...room.players.keys()].sort();
    for (const [position, peer] of room.players) {
      send(peer, JSON.stringify({ type: 'room', code: room.code, slot: position, slots }));
    }
  };
  const idle = setTimeout(() => ws.terminate(), 15000).unref();
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => ws.terminate());
  ws.on('close', () => {
    clearTimeout(idle);
    if (!room || !room.players.delete(slot)) return;
    if (slot !== 0) return notify();
    rooms.delete(room.code);
    for (const peer of room.players.values()) reject(peer, 'The host left the match.');
    room.players.clear();
  });
  ws.on('message', (bytes, binary) => {
    if (ws.readyState !== WebSocket.OPEN) return;
    if (Date.now() - start >= 1000) { count = 0; start = Date.now(); }
    if (binary || ++count > 120 || (slot !== 0 && bytes.length > 512)) {
      return reject(ws, 'Invalid message or too many updates.');
    }
    let message;
    try { message = JSON.parse(bytes); } catch { return reject(ws, 'Invalid message.'); }
    if (!object(message)) return reject(ws, 'Invalid message.');
    clearTimeout(idle);
    if (!room && message.type === 'create') {
      let code;
      do {
        code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
      } while (rooms.has(code));
      slot = 0;
      room = { code, players: new Map([[slot, ws]]) };
      rooms.set(code, room);
      return notify();
    }
    if (!room && message.type === 'join') {
      const match = typeof message.code === 'string' && rooms.get(message.code.trim().toUpperCase());
      if (!match) return reject(ws, 'Check the join code and try again.');
      slot = [1, 2, 3].find(i => !match.players.has(i));
      if (slot === undefined) return reject(ws, 'This match is full.');
      room = match;
      room.players.set(slot, ws);
      return notify();
    }
    if (slot > 0 && message.type === 'input') {
      const input = readControls(message.input);
      if (input) return send(room.players.get(0), JSON.stringify({ type: 'input', slot, input }));
    }
    if (slot === 0 && message.type === 'state' && validState(message.state)) {
      const data = JSON.stringify({ type: 'state', state: message.state });
      for (const [position, peer] of room.players) if (position !== 0) send(peer, data);
      return;
    }
    reject(ws, 'Unexpected game message.');
  });
}

export const gameFiles = [
  'index.html', 'style.css', 'teams.js', 'lan.js', 'game.js',
  'menu.webp', 'cover.webp', 'display.woff2', 'text.woff2', 'turbo.woff2',
  'barlow-license.txt', 'manrope-license.txt', 'three-license.txt',
];
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};

// The filesystem is never addressed with a request URL. Only these reviewed
// files and roster-specific PNGs are copied into memory when the host starts.
function readRoster(files) {
  const source = files.get('/teams.js').toString().trim()
    .replace(/^window\.CODE3_TEAMS\s*=\s*/, '').replace(/;$/, '');
  return JSON.parse(source);
}

export function assets(root) {
  const publicRoot = realpathSync(root);
  const read = name => {
    const file = join(publicRoot, name);
    if (realpathSync(file) !== file) throw new Error('Unexpected linked file: ' + name);
    return readFileSync(file);
  };
  const files = new Map();
  for (const name of gameFiles) files.set('/' + name, read('games/code-3-ice/' + name));
  for (const { id } of readRoster(files)) {
    if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid team ID');
    const name = 'assets/logos/' + id + '.png';
    try {
      const image = read(name);
      if (image.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('Expected PNG: ' + name);
      files.set('/' + name, image);
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }
  return files;
}

export function createHost({ root = resolve(import.meta.dirname, '../../public'), tls, name } = {}) {
  const files = assets(root);
  const validState = stateValidator(readRoster(files).length);
  files.set('/lan-config.js', Buffer.from('window.CODE3_LAN=true;'));
  const page = files.get('/index.html').toString();
  if (!page.includes('<head>')) throw new Error('Missing game page head');
  files.set('/index.html', Buffer.from(page.replace('<head>', '<head><script src="/lan-config.js"></script>')));
  const scheme = tls ? 'https' : 'http';
  if (name && !/^[a-z0-9.-]+$/i.test(name)) throw new Error('Invalid ICE_NAME');
  function allowed(req) {
    const { remoteAddress, localAddress, localPort } = req.socket;
    const suffix = localPort === (tls ? 443 : 80) ? '' : ':' + localPort;
    const hosts = [localAddress, name?.toLowerCase()];
    if (localAddress === '127.0.0.1') hosts.push('localhost');
    return localIP(remoteAddress) && localIP(localAddress) &&
      hosts.some(host => host && req.headers.host === host + suffix);
  }
  function serve(req, res) {
    if (!allowed(req)) return res.writeHead(403).end();
    if (!['HEAD', 'GET'].includes(req.method)) return res.writeHead(405).end();
    const path = req.url.split('?', 1)[0];
    const file = path === '/' ? '/index.html' : path;
    const body = files.get(file);
    if (!body) return res.writeHead(404).end();
    const socket = (tls ? 'wss://' : 'ws://') + req.headers.host;
    res.writeHead(200, {
      'Content-Type': types[extname(file)], 'Content-Length': body.length,
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'self'; connect-src 'self' " + socket +
        "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:;" +
        " frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  }
  const server = tls ? https.createServer(tls, serve) : http.createServer(serve);
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 32768, perMessageDeflate: false });
  const rooms = new Map();
  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/play' || !allowed(req) || sockets.clients.size >= 32 ||
        req.headers.origin !== scheme + '://' + req.headers.host) {
      return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    }
    sockets.handleUpgrade(req, socket, head, ws => connect(ws, rooms, validState));
  });
  const heartbeat = setInterval(() => {
    for (const ws of sockets.clients) {
      if (!ws.alive) { ws.terminate(); continue; }
      ws.alive = false;
      ws.ping();
    }
  }, 8000).unref();
  server.on('close', () => { clearInterval(heartbeat); sockets.close(); });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { ICE_PORT = '3939', ICE_CERT, ICE_KEY, ICE_NAME } = process.env;
  if (!!ICE_CERT !== !!ICE_KEY) throw new Error('Set both ICE_CERT and ICE_KEY for TLS.');
  const tls = ICE_CERT && { cert: readFileSync(ICE_CERT), key: readFileSync(ICE_KEY) };
  const server = createHost({ tls, name: ICE_NAME });
  server.listen(Number(ICE_PORT), '0.0.0.0', () => {
    const scheme = tls ? 'https' : 'http';
    const addresses = ICE_NAME ? [ICE_NAME] : Object.values(networkInterfaces()).flat()
      .filter(net => !net.internal && localIP(net.address)).map(net => net.address);
    const url = address => scheme + '://' + address + ':' + server.address().port + '/';
    console.log('Code 3 Ice  •  Keep this window open. Press Ctrl+C to stop.');
    if (!tls) console.log('On this computer open ' + url('127.0.0.1'));
    for (const address of new Set(addresses)) console.log('On your private network open ' + url(address));
    if (!addresses.length) console.log('No private IPv4 address detected. Connect to a private LAN and restart.');
  });
}
