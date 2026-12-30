// Only this local process owns rooms, private pitch selections and game clocks.
import { randomInt } from 'node:crypto'
import { readFileSync, realpathSync } from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import { networkInterfaces } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { WebSocketServer, WebSocket } from 'ws'
import { newGame, action, tick, publicState } from './sim.js'
import { pitchKeys } from './pitches.js'
import { teams } from './teams.js'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const code = () => Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
const loopback = ip => ip === '127.0.0.1'
const privateIP = ip => /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(ip)

// Load exactly these files once, with no filesystem access from request paths.
function assets() {
  const files = new Map()
  function add(route, source, type) {
    const path = fileURLToPath(new URL(source, import.meta.url))
    if (realpathSync(path) !== path) throw Error('Symlinks are not allowed in LAN assets')
    files.set(route, { type, body: readFileSync(path) })
  }
  const root = '../../../public/'
  const game = root + 'games/code-3-slugfest/'
  add('/', game + 'index.html', 'text/html')
  add('/play.js', game + 'play.js', 'text/javascript')
  add('/style.css', game + 'style.css', 'text/css')
  add('/cover.webp', game + 'cover.webp', 'image/webp')
  add('/lan.js', './lan.js', 'text/javascript')
  for (const { logo } of teams) {
    if (!logo) continue
    if (!/^[a-z0-9-]+\.png$/.test(logo)) throw Error('Invalid SlugFest logo name')
    const path = 'assets/logos/' + logo
    try { add('/' + path, root + path, 'image/png') }
    catch (error) { if (error.code !== 'ENOENT') throw error } // Missing crest uses player numbers.
  }
  for (const font of ['barlow-condensed-latin-800-normal', 'racing-sans-one-latin-400-normal']) {
    const path = 'redline/' + font + '.woff2'
    add('/' + path, root + 'games/' + path, 'font/woff2')
  }
  const page = files.get('/').body.toString()
  const script = '<script src="play.js"></script>'
  if (!page.includes(script)) throw Error('Missing SlugFest script tag')
  files.get('/').body = page.replace(script, '<script src="/lan.js"></script>' + script)
  files.set('/index.html', files.get('/'))
  return files
}

function validConfig(config) {
  const pair = (a, size) => Array.isArray(a) && a.length === 2 &&
    a.every(n => Number.isInteger(n) && n >= 0 && n < size)
  if(config?.entrants!==undefined&&(!Array.isArray(config.entrants)||config.entrants.length!==4||
    !config.entrants.every(i=>Number.isInteger(i)&&i>=0&&i<teams.length)))return false
  return pair(config?.teams, teams.length) && pair(config?.kits, 3)
}

export async function startHost({ port = 39453, address = '0.0.0.0', tls } = {}) {
  const files = assets()
  const rooms = new Map()
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false })
  const scheme = tls ? 'https' : 'http'
  const hosts = new Set()
  const urls = []
  function allowed(req) {
    const ip = req.socket.remoteAddress
    return (loopback(ip) || privateIP(ip)) && hosts.has(req.headers.host)
  }
  function serve(req, res) {
    const file = allowed(req) && ['GET', 'HEAD'].includes(req.method) && files.get(req.url)
    if (!file) return res.writeHead(404).end()
    // Explicit matching socket URL for browsers that exclude WebSockets from 'self'.
    const connect = "connect-src 'self' " + (tls ? 'wss://' : 'ws://') + req.headers.host
    const body = file.type === 'text/html'
      ? file.body.replace("connect-src 'none'", connect) : file.body
    res.writeHead(200, {
      'Content-Type': file.type,
      'Cache-Control': 'no-store',
      'Content-Security-Policy': [
        "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:", "font-src 'self'", "media-src blob: data:",
        "frame-ancestors 'none'", "base-uri 'none'", "form-action 'none'", connect,
      ].join('; '),
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    })
    res.end(req.method === 'HEAD' ? null : body)
  }
  const server = tls ? https.createServer(tls, serve) : http.createServer(serve)
  server.on('upgrade', (req, socket, head) => {
    if (!allowed(req) || req.url !== '/game' || wss.clients.size >= 32 ||
        req.headers.origin !== scheme + '://' + req.headers.host) {
      return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
    }
    wss.handleUpgrade(req, socket, head, ws => attach(ws, loopback(req.socket.remoteAddress)))
  })

  function sync(room) {
    const humans = room.seats.map(Boolean)
    if (room.game) room.game.humans = humans
    const state = room.game ? publicState(room.game) : null
    room.seats.forEach((ws, seat) => {
      if (ws?.readyState !== WebSocket.OPEN) return
      if (ws.bufferedAmount > 65536 && state?.phase !== 'end') return
      ws.send(JSON.stringify({ code: room.code, seat, humans, state, config: room.config, urls: seat === 0 ? urls : [] }))
    })
  }
  function attach(ws, local) {
    let room, seat, count = 0, since = performance.now()
    ws.alive = true
    ws.on('pong', () => { ws.alive = true })
    ws.on('error', () => ws.terminate())
    function reject(error) {
      if (ws.readyState !== WebSocket.OPEN) return
      ws.send(JSON.stringify({ error }))
      ws.close(1008)
    }
    const timeout = setTimeout(() => reject('Join timed out.'), 10000)
    ws.on('close', () => {
      clearTimeout(timeout)
      if (!room || !rooms.has(room.code)) return
      room.seats[seat] = null
      if (seat !== 0) return sync(room) // vacant positions switch back to CPU
      rooms.delete(room.code)
      for (const guest of room.seats) guest?.close(1000, 'The host left the game.')
    })
    ws.on('message', (bytes, binary) => {
      if (ws.readyState !== WebSocket.OPEN) return
      const now = performance.now()
      if (now - since >= 1000) { count = 0; since = now }
      if (binary || ++count > 60) return reject('Invalid input.')
      let msg
      try { msg = JSON.parse(bytes) } catch { return reject('Invalid input.') }
      if (!msg || typeof msg !== 'object') return reject('Invalid input.')
      if (!room) {
        clearTimeout(timeout)
        if (msg.type === 'create') {
          if (!local) return reject('Create a room on the host computer at localhost.')
          if (!validConfig(msg.config)) return reject('Choose two teams and uniforms.')
          const { teams, kits } = msg.config
          let id = code()
          while (rooms.has(id)) id = code()
          room = { code: id, config: { teams, kits }, seats: [ws, null, null, null], game: null }
          if(msg.config.entrants)room.config.entrants=msg.config.entrants
          rooms.set(id, room)
          seat = 0
        } else {
          const target = msg.type === 'join' && rooms.get(msg.code)
          if (!target) return reject('Check the join code.')
          const active=target.game?.derby&&target.game.phase!=='end'
          seat = active ? (target.game.derby.rounds.find(r=>!target.seats[r.seat])?.seat??-1)
            : target.seats.indexOf(null)
          if(active&&seat<0)return reject('Derby in progress. Join the next round.')
          if (seat < 0) return reject('Room full. All four seats are taken.')
          room = target
          room.seats[seat] = ws
        }
        return sync(room)
      }
      const s = room.game
      if (msg.type === 'start' && seat === 0 && (!s || s.phase === 'end')) {
        let config=room.config
        if(config.entrants){
          const slots=room.seats.flatMap((ws,i)=>ws?[i]:[])
          config={...config,entrants:slots.map(seat=>config.entrants[seat])}
          room.game=newGame(room.seats.map(Boolean),config)
          room.game.derby.rounds.forEach((r,i)=>{r.seat=slots[i]})
        }else room.game = newGame(room.seats.map(Boolean), config)
        return sync(room)
      }
      if (msg.type !== 'action' || !s || s.phase === 'end' || s.serial !== msg.serial ||
          !pitchKeys.includes(msg.key)) return
      // Compensate for at most 100 ms of transit within the current phase.
      const at = Number.isFinite(msg.t) ? Math.max(0, s.t - .1, Math.min(s.t, msg.t)) : s.t
      action(s, seat, msg.key, at)
      // Skipping the last replay can end the match before another tick runs.
      if (s.phase === 'end') sync(room)
    })
  }

  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, address, resolve)
  })
  const origin = ip => new URL(scheme + '://' + ip + ':' + server.address().port)
  for (const name of ['localhost', '127.0.0.1']) hosts.add(origin(name).host)
  for (const nic of Object.values(networkInterfaces()).flat()) {
    if (!nic.internal && nic.family === 'IPv4' && privateIP(nic.address) && address !== '127.0.0.1') {
      hosts.add(origin(nic.address).host)
      urls.push(origin(nic.address).href)
    }
  }
  let last = performance.now(), elapsed = 0, step = 0
  const clock = setInterval(() => {
    const now = performance.now()
    elapsed += Math.min(.1, (now - last) / 1000)
    last = now
    while (elapsed >= 1 / 60) {
      elapsed -= 1 / 60
      step++
      for (const room of rooms.values()) {
        const s = room.game
        if (!s || s.phase === 'end') continue
        tick(s, 1 / 60)
        if (step % 2 === 0 || s.phase === 'end') sync(room)
      }
    }
  }, 1000 / 60)
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) ws.terminate()
      else if (ws.readyState === WebSocket.OPEN) { ws.alive = false; ws.ping() }
    }
  }, 10000)
  return {
    origin: origin('127.0.0.1').origin, urls,
    close() {
      clearInterval(clock)
      clearInterval(heartbeat)
      for (const ws of wss.clients) ws.terminate()
      wss.close()
      return new Promise(resolve => { server.close(resolve); server.closeAllConnections() })
    },
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { PORT = '39453', TLS_CERT, TLS_KEY } = process.env
  if (!!TLS_CERT !== !!TLS_KEY) throw Error('Provide both TLS_CERT and TLS_KEY for HTTPS')
  const tls = TLS_CERT && { cert: readFileSync(TLS_CERT), key: readFileSync(TLS_KEY) }
  const app = await startHost({ port: Number(PORT), tls })
  console.log('Create a room on this computer at', app.origin + '/')
  for (const url of app.urls) console.log('Join over local Wi-Fi at', url)
  if (!app.urls.length) console.log('No private IPv4 interface found. Reconnect to Wi-Fi and restart.')
}
