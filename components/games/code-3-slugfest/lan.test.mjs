import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { setTimeout as sleep } from 'node:timers/promises'
import { WebSocket } from 'ws'
import { teams } from './teams.js'
import { startHost } from './host.mjs'

const config = { teams: [0, 1], kits: [1, 0] }
const connector = readFileSync(new URL('./lan.js', import.meta.url), 'utf8')
async function host(t) {
  const app = await startHost({ address: '127.0.0.1', port: 0 })
  t.after(() => app.close())
  return app.origin
}

// Run the actual browser connector against the real host. The Node client must
// supply the same Origin header that browsers add during the upgrade.
function player(origin, options) {
  class Client extends WebSocket {
    constructor(url) { super(url, { origin }) }
  }
  const window = { addEventListener() {} }
  runInNewContext(connector, { window, location: new URL(origin), WebSocket: Client })
  const events = []
  window.slugLAN.connect(options, data => events.push(structuredClone(data)))
  async function wait(filter = () => true) {
    const end = Date.now() + 4000
    while (Date.now() < end) {
      const event = events.find(filter)
      if (event) return event
      await sleep(10)
    }
    assert.fail('Timed out waiting for room update. Last message ' + JSON.stringify(events.at(-1)))
  }
  return { ...window.slugLAN, events, wait }
}

test('LAN host injects the connector locally and limits HTTP and socket access', async t => {
  const origin = await host(t)
  const page = await fetch(origin)
  assert.equal(page.status, 200)
  const html = await page.text()
  assert.match(html, /<script src="\/lan\.js"><\/script><script src="play\.js">/)
  assert.doesNotMatch(html, /connect-src 'none'/)
  const policy = "connect-src 'self' " + origin.replace('http:', 'ws:')
  assert.ok(page.headers.get('Content-Security-Policy').includes(policy))
  assert.ok(html.includes(policy))
  const published = readFileSync(new URL('../../../public/games/code-3-slugfest/index.html', import.meta.url), 'utf8')
  assert.doesNotMatch(published, /lan\.js/)
  assert.match(published, /connect-src 'none'/)
  assert.equal(await (await fetch(origin + '/lan.js')).text(), connector)
  for (const path of ['/index.html', '/play.js', '/style.css', '/cover.webp',
    '/redline/barlow-condensed-latin-800-normal.woff2', '/redline/racing-sans-one-latin-400-normal.woff2',
    ...teams.filter(t => t.logo).map(t => '/assets/logos/' + t.logo)]) {
    assert.equal((await fetch(origin + path, { method: 'HEAD' })).status, 200, path)
  }
  for (const path of ['/host.mjs', '/.env', '/api', '/board', '/lounge', '/games', '/assets/logos/', '/assets/logos/unknown.png',
    '/%2e%2e%2fpackage.json', '/play.js?file=package.json']) {
    assert.equal((await fetch(origin + path)).status, 404, path)
  }
  assert.equal((await fetch(origin + '/', { method: 'POST' })).status, 404)
  for (const [suffix, opts] of [
    ['/game', {}], ['/game', { origin: 'https://example.org' }],
    ['/game', { origin: 'http://example.org', headers: { Host: 'example.org' } }],
    ['/other', { origin }],
  ]) {
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(origin.replace('http:', 'ws:') + suffix, opts)
      ws.once('open', () => reject(Error('Invalid socket accepted')))
      ws.once('error', err => /403/.test(err.message) ? resolve() : reject(err))
    })
  }
})

test('four clients share one simulation, pitch choices stay private and empty seats revert to CPU', async t => {
  const origin = await host(t)
  const bad = player(origin, { create: true, config: { ...config, teams: [-1, 999] } })
  assert.match((await bad.wait()).error, /teams/)
  assert.match((await player(origin, { code: '?' }).wait()).error, /code/)
  const p0 = player(origin, { create: true, config })
  const { code, state, seat, humans } = await p0.wait()
  assert.match(code, /^[A-HJ-NP-Z2-9]{6}$/)
  assert.equal(seat, 0)
  assert.equal(state, null)
  assert.deepEqual(humans, [true, false, false, false])
  const players = [p0]
  for (let i = 1; i < 4; i++) {
    const p = player(origin, { code: code.toLowerCase(), config: { teams: [5, 7], kits: [1, 2] } })
    const joined = await p.wait()
    assert.equal(joined.seat, i)
    assert.deepEqual(joined.urls, [origin + "/"])
    assert.deepEqual(joined.config, config)
    players.push(p)
  }
  assert.match((await player(origin, { code }).wait()).error, /full/)
  const [, p1, p2, p3] = players
  p1.start()
  await sleep(80)
  assert.ok(p0.events.every(e => e.state === null))
  p0.start()
  const { state: s } = await p1.wait(e => e.state)
  assert.deepEqual(s.humans, [true, true, true, true])
  assert.deepEqual(s.config, config)
  p0.action('x', s.serial, s.t) // batting seat cannot choose an opponent's pitch
  p1.action('a', s.serial - 1, s.t)
  await sleep(90)
  assert.equal(p0.events.at(-1).state.serial, s.serial)
  p1.action('b', s.serial, s.t)
  await Promise.all(players.map(p => p.wait(e => e.state?.phase === 'pitch')))
  for (const p of players) {
    const messages = p.events.map(e => e.state).filter(Boolean)
    assert.ok(messages.some(s => s.phase === 'windup'))
    for (const state of messages) {
      for (const field of ['choice', 'cpu', 'rng', 'seed']) assert.ok(!(field in state), field)
      if (state.phase === 'set' || state.phase === 'windup') {
        assert.ok(!('kind' in state) && !('speed' in state))
      }
      if (state.phase === 'pitch') assert.equal(state.kind, 1)
    }
  }
  const pitch = p0.events.at(-1).state
  p0.action('a', pitch.serial, 99)
  const swing = (await p1.wait(e => e.state?.swing != null)).state
  assert.ok(swing.swing <= swing.t, 'client cannot swing in the future')
  p2.leave()
  const empty = await p0.wait(e => e.state && !e.humans[2])
  assert.deepEqual(empty.state.humans, [true, true, false, true])
  const replacement = player(origin, { code })
  const restored = await replacement.wait()
  assert.equal(restored.seat, 2)
  assert.deepEqual(restored.state.humans, [true, true, true, true])
  p0.leave()
  for (const p of [p1, replacement, p3]) assert.match((await p.wait(e => e.error)).error, /host left/)
  assert.match((await player(origin, { code }).wait()).error, /code/)
})

test('a departing pitcher yields to the CPU without resetting the match', async t => {
  const origin = await host(t)
  const batter = player(origin, { create: true, config })
  const { code } = await batter.wait()
  const pitcher = player(origin, { code })
  await pitcher.wait()
  batter.start()
  await pitcher.wait(e => e.state?.phase === 'set')
  pitcher.leave()
  const { state } = await batter.wait(e => e.state?.phase === 'pitch')
  assert.deepEqual(state.humans, [true, false, false, false])
  assert.equal(state.pitchCount, 1)
  batter.leave()
})
