import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { setImmediate as flush } from 'node:timers/promises'
import { WebSocket } from 'ws'
import { startHost } from './host.mjs'
import { balls, pitchFor } from './derby.js'
import { teams } from './teams.js'

const config = { teams: [4, 1], kits: [0, 1], entrants: [4, 2, 0, 3] }

// Use actual WebSocket clients and the production host. Drive just its clock
// so a complete derby (including the CPU's turn) takes no real-time minutes.
async function fixture(t) {
  let clock = 0
  t.mock.timers.enable({ apis: ['setInterval'] })
  t.mock.method(performance, 'now', () => clock)
  const host = await startHost({ address: '127.0.0.1', port: 0 })
  t.after(() => host.close())
  async function connect(message) {
    const ws = new WebSocket(host.origin.replace('http:', 'ws:') + '/game', { origin: host.origin })
    const send = data => ws.send(JSON.stringify(data))
    const events = []
    ws.on('message', bytes => events.push(JSON.parse(bytes)))
    await once(ws, 'open')
    send(message)
    await once(ws, 'message')
    return {
      get last() { return events.at(-1) },
      events,
      send,
      leave: async () => { ws.close(); await once(ws, 'close') },
    }
  }
  async function advance(ms = 50) {
    for (let i = 0; i < ms; i += 50) {
      clock += 50
      t.mock.timers.tick(50)
      await flush()
    }
    await flush()
  }
  async function until(player, predicate) {
    for (let i = 0; i < 6000; i++) {
      if (predicate(player.last)) return player.last
      await advance()
    }
    assert.fail('Derby stalled in ' + player.last.state?.phase)
  }
  return { connect, advance, until }
}

test('Derby rooms reject invalid team rosters and only the host starts a round', { timeout: 10000 }, async t => {
  const { connect, advance, until } = await fixture(t)
  for (const entrants of [null, [0], [0, 1, 2, -1], [0, 1, 2, teams.length], [0, 1, 2, '3']]) {
    const bad = await connect({ type: 'create', config: { ...config, entrants } })
    assert.ok(bad.last.error)
  }
  const owner = await connect({ type: 'create', config })
  const join = { type: 'join', code: owner.last.code }
  const guests = []
  for (let seat = 1; seat <= 3; seat++) {
    const guest = await connect(join)
    assert.equal(guest.last.seat, seat)
    guests.push(guest)
  }
  assert.ok((await connect(join)).last.error)
  guests[0].send({ type: 'start' })
  await advance(100)
  assert.equal(owner.last.state, null)
  owner.send({ type: 'start' })
  for (const client of [owner, ...guests]) {
    const { state } = await until(client, e => e.state)
    assert.deepEqual(state.derby.rounds.map(r => r.seat), [0, 1, 2, 3])
    assert.deepEqual(state.derby.rounds.map(r => r.team), config.entrants)
    assert.equal(state.phase, 'change')
  }
})

test('LAN reserves active seats, validates swing times and finishes after a disconnect', { timeout: 20000 }, async t => {
  const { connect, advance, until } = await fixture(t)
  const owner = await connect({ type: 'create', config })
  const join = { type: 'join', code: owner.last.code }
  const first = await connect(join), second = await connect(join)
  await first.leave()
  await until(owner, e => !e.humans[1] && e.humans[2])
  owner.send({ type: 'start' })
  const { state } = await until(second, e => e.state)
  assert.deepEqual(state.derby.rounds.map(r => r.seat), [0, 2])
  assert.deepEqual(state.config.entrants, [4, 0])
  assert.ok((await connect(join)).last.error, 'a vacant lobby seat cannot create an extra turn')
  await second.leave()
  await until(owner, e => !e.humans[2])
  const guest = await connect(join)
  assert.equal(guest.last.seat, 2, 'rejoin the active roster even when seat 1 is vacant')

  const { state: pitch } = await until(owner, e => e.state?.phase === 'pitch')
  assert.equal(pitch.kind, pitchFor(0))
  const swing = { type: 'action', key: 'a', serial: pitch.serial, t: pitch.speed }
  guest.send(swing)
  owner.send({ ...swing, serial: pitch.serial - 1 })
  owner.send({ ...swing, key: 'b' })
  await advance(150)
  assert.equal(owner.last.state.swing, null)
  owner.send({ ...swing, t: 999 })
  const early = (await until(guest, e => e.state?.swing != null)).state
  assert.ok(early.swing >= 0 && early.swing <= early.t && early.swing < early.speed)
  owner.send(swing)
  owner.send({ type: 'start' })
  await advance(100)
  assert.equal(owner.last.state.swing, early.swing, 'the first swing is final')
  await until(owner, e => e.state?.derby.index === 1 && e.state.phase === 'pitch')
  assert.deepEqual(owner.last.state.derby.rounds[0].shots, Array(balls).fill(0))
  await guest.leave()
  const vacant = await until(owner, e => !e.humans[2])
  assert.equal(vacant.state.humans[2], false)
  assert.equal(vacant.state.derby.rounds[1].seat, 2)
  const end = (await until(owner, e => e.state?.phase === 'end')).state
  assert.equal(end.reason, 'Home Run Derby')
  for (const r of end.derby.rounds) {
    assert.equal(r.shots.length, balls)
    assert.equal(r.hr, r.shots.filter(Boolean).length)
  }
  const orders = [new Map(), new Map()]
  for (const { state: s } of owner.events) {
    if (!s) continue
    assert.ok(!('choice' in s) && !('cpu' in s) && !('sequence' in s))
    if (['set', 'windup'].includes(s.phase)) assert.ok(!('kind' in s) && !('speed' in s))
    if (s.phase === 'pitch') orders[s.derby.index].set(s.pitchCount, [s.kind, s.speed])
  }
  assert.equal(orders[0].size, balls)
  assert.deepEqual(orders[0], orders[1])
  owner.send({ type: 'start' })
  const next = (await until(owner, e => e.state?.phase === 'change')).state
  assert.equal(next.derby.rounds.length, 1)
  assert.deepEqual(next.derby.rounds[0].shots, [])
  assert.equal(next.pitchCount, 0)
})

test('Skipping a final home run replay delivers exactly one result to the room', { timeout: 10000 }, async t => {
  const { connect, until, advance } = await fixture(t)
  const owner = await connect({ type: 'create', config })
  owner.send({ type: 'start' })
  const { state } = await until(owner, ({ state: s }) =>
    s?.phase === 'pitch' && s.pitchCount === balls && s.t >= s.speed)
  owner.send({ type: 'action', key: 'a', serial: state.serial, t: state.speed })
  const replay = (await until(owner, e => e.state?.phase === 'replay')).state
  assert.equal(replay.derby.rounds[0].hr, 1)
  const skip = { type: 'action', key: 'a', serial: replay.serial, t: replay.t }
  owner.send(skip)
  owner.send(skip)
  await advance(250)
  assert.equal(owner.last.state.phase, 'end')
  assert.equal(owner.events.filter(e => e.state?.phase === 'end').length, 1)
  assert.deepEqual(owner.last.state.derby.rounds, replay.derby.rounds)
})

test('nine pitches stay private on both screens until release, including new LAN messages', { timeout: 15000 }, async t => {
  const { pitchKeys, arsenal } = await import('./pitches.js')
  const { connect, until, advance } = await fixture(t)
  const owner = await connect({ type:'create', config:{teams:[0,1],kits:[0,0]} })
  const visitor = await connect({type:'join',code:owner.last.code})
  owner.send({type:'start'})
  const users=[owner,visitor]
  for (const [kind,key] of pitchKeys.entries()) {
    const {state:s}=await until(owner,e=>e.state?.phase==='set')
    const pitcher=users[1-s.half%2]
    pitcher.send({type:'action',key,serial:s.serial,t:0})
    await advance(120)
    for (const client of users) {
      const {state}=client.last
      assert.equal(state.phase,'windup')
      for(const field of ['kind','speed','choice','cpu'])assert.ok(!(field in state))
    }
    const {state:released}=await until(pitcher,e=>e.state.phase==='pitch')
    await advance(80)
    assert.equal(released.kind,kind)
    for(const client of users){
      assert.equal(client.last.state.kind,kind)
      assert.equal(client.last.state.speed,arsenal[kind][1])
    }
    // Always swing on time. Keep the same two teams in a normal inning.
    const batter=users[s.half%2]
    await until(batter,e=>e.state.phase==='pitch'&&e.state.t>=released.speed)
    batter.send({type:'action',key:'a',serial:released.serial,t:released.speed})
    await until(owner,e=>e.state.phase==='result')
  }
})
