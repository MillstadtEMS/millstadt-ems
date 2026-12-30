// Separate process for a trusted LAN. No Next server, proxy, account, cookie,
// leaderboards or persistent sessions. Rooms live only in this process.
import { createServer as http } from 'node:http';
import { createServer as https } from 'node:https';
import { networkInterfaces } from 'node:os';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomInt } from 'node:crypto';
import { isIPv4 } from 'node:net';
import { WebSocket, WebSocketServer } from 'ws';
import { Match, tick } from './match.js';
import { teams } from './teams.js';

const assetPath = '/games/code-3-blitz/';
const prefix = new URL('../../../public' + assetPath, import.meta.url);
const mime = {
  'index.html': 'text/html; charset=utf-8',
  'style.css': 'text/css; charset=utf-8',
  'play.js': 'text/javascript; charset=utf-8',
  'transport.js': 'text/javascript; charset=utf-8',
  'cover.webp': 'image/webp',
  'anton.woff2': 'font/woff2',
  'barlow.woff2': 'font/woff2',
};

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const pair = (xs, max) =>
  Array.isArray(xs) && xs.length === 2 && xs.every((n) => Number.isInteger(n) && n >= 0 && n < max);
const axis = (n) => (Number.isFinite(n) ? Math.max(-1, Math.min(n, 1)) : 0);
const sides = [0, 1, 0, 1];
const actions = ['a', 'b', 'c', 'd'];

function privateAddress(ip) {
  return isIPv4(ip) && /^(?:127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|169\.254\.)/.test(ip);
}

function validHost(req, tls) {
  const { localAddress, remoteAddress, localPort } = req.socket;
  if (!privateAddress(localAddress) || !privateAddress(remoteAddress)) return false;
  const port = localPort === (tls ? 443 : 80) ? '' : ':' + localPort;
  const host = req.headers.host;
  return host === localAddress + port || (localAddress === '127.0.0.1' && host === 'localhost' + port);
}

// Preload only the game files. No directory lookup or user-supplied filename
// reaches the filesystem. Inject the connector only into this local HTML.
function loadGame() {
  const files = new Map();
  for (const [name, type] of Object.entries(mime)) {
    const path = new URL(name, name === 'transport.js' ? import.meta.url : prefix);
    let data = readFileSync(path);
    if (name === 'index.html') {
      const script = '<script src="play.js"></script>';
      if (!data.toString().includes(script)) throw new Error('Check the play.js script tag before hosting.');
      data = Buffer.from(data.toString().replace(script, '<script src="transport.js"></script>\n' + script));
    }
    for (const base of ['/', assetPath]) files.set(base + name, { data, type });
  }
  for (const { logo } of teams) {
    if (!/^[a-z0-9-]+\.png$/.test(logo)) continue;
    const path = '/assets/logos/' + logo;
    const file = new URL('../../../public' + path, import.meta.url);
    if (existsSync(file)) files.set(path, { data: readFileSync(file), type: 'image/png' });
  }
  for (const name of ['/', '/games', assetPath]) files.set(name, files.get('/index.html'));
  return files;
}

function send(socket, message) {
  if (socket.readyState === WebSocket.OPEN && socket.bufferedAmount < 256000)
    socket.send(typeof message === 'string' ? message : JSON.stringify(message));
}

const error = (socket, message) => send(socket, { type: 'error', message });

function lobby(room) {
  room.clients.forEach((client, seat) => {
    client.seat = seat;
    send(client, {
      type: 'lobby',
      code: room.code,
      teams: room.teams,
      kits: room.kits,
      count: room.clients.length,
      seat,
    });
  });
}

function publish(room) {
  const state = JSON.stringify({ type: 'state', ...room.match.state(), paused: room.paused });
  for (const client of room.clients) if (client) send(client, state);
}

function leave(socket, rooms) {
  const room = socket.room;
  if (!room) return;
  const seat = socket.seat;
  if (!room.match) {
    if (seat === 0) {
      rooms.delete(room.code);
      for (const peer of room.clients.slice(1)) {
        peer.room = null;
        error(peer, 'Host left the lobby.');
        peer.close(1000);
      }
    } else {
      room.clients.splice(seat, 1);
      lobby(room);
    }
    return;
  }
  // Never renumber live seats. Dropped inputs become CPU decisions, future
  // calls rotate through remaining players, and nobody gets stuck on pause.
  room.clients[seat] = null;
  room.inputs[seat] = null;
  if (!room.clients.some(Boolean)) {
    rooms.delete(room.code);
    return;
  }
  if (seat === 0) room.paused = false;
  const { s, callers, stage, picks } = room.match;
  s.seats[seat] = null;
  s.controls[seat] = -1;
  const team = callers.indexOf(seat);
  if (team !== -1 && stage === 'pick') {
    callers[team] = s.seats.indexOf(team);
    if (callers[team] < 0 && picks[team] === null) room.match.auto(team);
  }
  publish(room);
}

function receive(socket, msg, rooms) {
  if (!msg || typeof msg.type !== 'string') return error(socket, 'Invalid message.');
  const room = socket.room;
  if (!room) {
    if (msg.type === 'create') {
      if (!pair(msg.teams, teams.length) || !pair(msg.kits, 3))
        return error(socket, 'Check teams and uniforms.');
      let code;
      do {
        code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
      } while (rooms.has(code));
      socket.room = { code, teams: msg.teams, kits: msg.kits, clients: [socket], paused: false, match: null };
      rooms.set(code, socket.room);
    } else if (msg.type === 'join') {
      const code = typeof msg.code === 'string' ? msg.code.trim().toUpperCase() : '';
      const target = rooms.get(code);
      if (!target || target.match) return error(socket, 'Room unavailable. Check the code.');
      if (target.clients.length >= 4) return error(socket, 'That room is full.');
      socket.room = target;
      target.clients.push(socket);
    } else return error(socket, 'Create or join a room first.');
    lobby(socket.room);
    return;
  }
  const seat = socket.seat;
  if ((msg.type === 'start' || msg.type === 'skip' || msg.type === 'pause') && seat !== 0)
    return error(socket, 'Only the host can do that.');
  if (!room.match) {
    if (msg.type !== 'start') return;
    room.match = new Match(sides.slice(0, room.clients.length));
    room.inputs = room.clients.map(() => ({}));
    publish(room);
    return;
  }
  const match = room.match;
  if (msg.type === 'pause' && typeof msg.paused === 'boolean') {
    room.paused = msg.paused;
    room.inputs = room.clients.map((c) => (c ? {} : null));
    publish(room);
    return;
  }
  if (room.paused) return;
  if (msg.type === 'skip') match.skip();
  if (msg.type === 'choose') match.choose(seat, msg.n, msg.round);
  if (msg.type === 'input' && match.stage === 'live') {
    const input = room.inputs[seat];
    input.x = axis(msg.x);
    input.y = axis(msg.y);
    input.turbo = msg.turbo === true;
    for (const k of actions) if (msg[k] === true) input[k] = true;
    socket.lastInput = performance.now();
  }
}

function update(room, now, broadcast) {
  const match = room.match;
  if (!match || room.paused || match.stage === 'final') return;
  for (const socket of room.clients) {
    if (socket && now - socket.lastInput > 350) room.inputs[socket.seat] = {};
  }
  match.update(room.inputs);
  for (const c of room.inputs) if (c) for (const k of actions) c[k] = false;
  if (broadcast || match.stage === 'final') publish(room);
}

export function createHost(tls) {
  const rooms = new Map(),
    files = loadGame();
  const origin = tls ? 'https://' : 'http://';
  const server = tls ? https(tls) : http();
  const ws = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false });
  server.on('request', (req, res) => {
    if (!validHost(req, tls)) {
      res.writeHead(403);
      res.end();
      return;
    }
    const file = files.get(req.url.split('?')[0]);
    if (!file || !['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': file.type,
      'Content-Length': file.data.byteLength,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy':
        "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' " +
        (tls ? 'wss://' : 'ws://') +
        req.headers.host +
        "; object-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    });
    res.end(req.method === 'HEAD' ? undefined : file.data);
  });
  server.on('upgrade', (req, socket, head) => {
    if (
      !validHost(req, tls) ||
      req.url !== '/blitz' ||
      req.headers.origin !== origin + req.headers.host ||
      ws.clients.size >= 32
    ) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      return;
    }
    ws.handleUpgrade(req, socket, head, (peer) => ws.emit('connection', peer));
  });
  ws.on('connection', (socket) => {
    socket.alive = true;
    socket.lastInput = 0;
    socket.on('pong', () => {
      socket.alive = true;
    });
    socket.on('error', () => socket.terminate());
    socket.on('close', () => leave(socket, rooms));
    let epoch = performance.now(),
      count = 0;
    socket.on('message', (raw, binary) => {
      const now = performance.now();
      if (now - epoch >= 1000) {
        epoch = now;
        count = 0;
      }
      if (++count > 240 || binary) {
        socket.close(1008);
        return;
      }
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return error(socket, 'Invalid message.');
      }
      receive(socket, msg, rooms);
    });
  });

  // Fixed 60 Hz game clock independent of setInterval rounding and short
  // event-loop stalls. Slow clients drop snapshots, never simulation steps.
  let last = performance.now(),
    acc = 0,
    frames = 0;
  const timer = setInterval(() => {
    const now = performance.now();
    acc += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (acc >= tick) {
      acc -= tick;
      frames++;
      for (const room of rooms.values()) update(room, now, frames % 2 === 0);
    }
  }, 8);
  const heartbeat = setInterval(() => {
    for (const socket of ws.clients) {
      if (!socket.alive) {
        socket.terminate();
        continue;
      }
      socket.alive = false;
      socket.ping();
    }
  }, 10000);
  timer.unref();
  heartbeat.unref();
  server.on('close', () => {
    clearInterval(timer);
    clearInterval(heartbeat);
    ws.close();
  });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { TLS_CERT, TLS_KEY, PORT = '3939' } = process.env;
  if (Boolean(TLS_CERT) !== Boolean(TLS_KEY)) throw new Error('Set both TLS_CERT and TLS_KEY.');
  const tls = TLS_CERT ? { cert: readFileSync(TLS_CERT), key: readFileSync(TLS_KEY) } : null;
  const server = createHost(tls);
  server.listen(Number(PORT), '0.0.0.0', () => {
    console.log('Code 3 Blitz • trusted LAN only • Ctrl+C to stop');
    for (const { address } of Object.values(networkInterfaces()).flat()) {
      if (privateAddress(address))
        console.log((tls ? 'https://' : 'http://') + address + ':' + server.address().port + '/');
    }
  });
}
