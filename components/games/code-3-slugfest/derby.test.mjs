import test from 'node:test'
import assert from 'node:assert/strict'
import { balls, derbyHit, distanceFeet, pitchFor, round, standings, tied } from './derby.js'
import { action, newGame, pitches, publicState, roles, tick } from './sim.js'
import { wallDistance } from './field.js'

function derby(n) {
  const entrants = [2, 0, 6, 3].slice(0, n)
  return newGame([0, 1, 2, 3].map(seat => seat < n), { teams: [1, 4], kits: [0, 2], entrants })
}

function until(s, phase) {
  for (let i = 0; i < 400 && s.phase !== phase; i++) tick(s, 1 / 60)
  assert.equal(s.phase, phase)
}

function hidden(s) {
  const view = publicState(s)
  for (const key of ['choice', 'cpu', 'speed', 'kind', 'sequence']) assert.ok(!(key in view), key)
}

for (let n = 1; n <= 4; n++) {
  test(n + '-player derby gives each seat the same ten pitches, power and scoring', () => {
    const s = derby(n)
    const timing = [0, 0, 0, 0, .164, null, -.27, .011, -.012, 0]
    const sequences = []
    assert.equal(balls, 10)
    assert.equal(s.derby.rounds.length, n)
    for (let seat = 0; seat < n; seat++) {
      assert.equal(s.phase, 'change')
      assert.deepEqual(roles(s), { bat: seat, pitch: -1, field: -1, run: -1 })
      const r = round(s)
      assert.equal(r.team, s.config.entrants[seat])
      assert.equal(s.config.teams[0], r.team)
      assert.equal(s.pitchCount, 0)
      assert.equal(s.hot[0], 0, 'hot streak resets for each hitter')
      const order = []
      sequences.push(order)
      action(s, seat, 'a')
      for (const [i, offset] of timing.entries()) {
        assert.equal(s.phase, 'set')
        hidden(s)
        action(s, seat, 'a')
        assert.equal(s.phase, 'windup')
        hidden(s)
        assert.equal(s.pitchCount, i + 1)
        until(s, 'pitch')
        assert.equal(s.kind, pitchFor(i))
        assert.ok(pitches[s.kind] && s.speed > 0)
        order.push([s.kind, s.speed])
        if (offset !== null) {
          tick(s, s.speed + offset)
          action(s, seat, 'a')
        }
        until(s, 'result')
        assert.equal(r.shots.length, i + 1)
        if (i < 3) assert.equal(r.shots[i], distanceFeet(148))
        if (i === 3) assert.equal(r.shots[i], distanceFeet(157))
        if (i === 4) {
          assert.equal(s.play.type, 'gap')
          assert.ok(s.play.distance > 0)
          assert.equal(s.hot[0], 0)
        }
        if (i === 5) assert.equal(s.swing, null)
        if (i === 6) assert.ok(s.swing < s.speed)
        if (i >= 4 && i <= 6) assert.equal(r.shots[i], 0)
        if (s.highlight) {
          until(s, 'replay')
          action(s, seat, 'a')
        } else until(s, 'set')
        assert.equal(r.shots.length, i + 1, 'a replay never scores a second hit')
      }
      assert.equal(r.hr, 7)
      assert.equal(r.best, Math.max(...r.shots))
      assert.equal(r.total, r.shots.reduce((sum, feet) => sum + feet, 0))
      assert.deepEqual(order, sequences[0])
      assert.deepEqual(r.shots, s.derby.rounds[0].shots)
    }
    assert.equal(s.phase, 'end')
    assert.equal(s.reason, 'Home Run Derby')
    assert.equal(s.derby.index, n - 1)
    assert.deepEqual(s.score, [0, 0])
    assert.deepEqual(s.hits, [0, 0])
    assert.deepEqual([s.bases, s.outs, s.strikes, s.half], [0, 0, 0, 0])
    const final = structuredClone(s)
    tick(s, 30)
    for (let i = 0; i < n; i++) action(s, i, 'a')
    assert.deepEqual(s, final)
  })
}

test('Other seats, held buttons and ordinary baseball commands cannot change a turn', () => {
  const s = derby(4)
  const inactive = () => {
    const before = structuredClone(s)
    for (const seat of [1, 2, 3]) for (const key of ['a', 'b', 'x']) action(s, seat, key)
    for (const key of ['b', 'x', 'bad']) action(s, 0, key)
    assert.deepEqual(s, before)
  }
  inactive()
  action(s, 0, 'a')
  inactive()
  action(s, 0, 'a')
  inactive()
  until(s, 'pitch')
  inactive()
  tick(s, s.speed)
  action(s, 0, 'a')
  action(s, 0, 'a', 0)
  assert.equal(s.swing, s.speed)
  until(s, 'flight')
  inactive()
  action(s, 0, 'a')
  assert.equal(s.play.attempt, null)
  assert.equal(s.play.turbo, 0)
  until(s, 'replay')
  assert.equal(s.play.attempt, null, 'the CPU never tries to field a derby ball')
  assert.equal(s.play.turbo, 0)
  inactive()
  assert.deepEqual(round(s).shots, [distanceFeet(148)])
  tick(s, 2.5)
  assert.equal(s.phase, 'set')
  assert.equal(s.pitchCount, 1)
})

test('Contact respects the actual fence, directional timing and finite launch values', () => {
  const s = derby(1)
  s.speed = .9
  assert.equal(derbyHit(s), null)
  for (let ms = -190; ms <= 190; ms++) {
    s.swing = s.speed + ms / 1000
    const p = derbyHit(s)
    if (Math.abs(s.swing - s.speed) > .184) {
      assert.equal(p, null)
      continue
    }
    assert.equal(Math.sign(p.angle), Math.sign(ms))
    assert.ok(Math.abs(p.angle) < Math.PI / 4)
    assert.equal(p.wall, wallDistance(p.angle))
    assert.equal(p.type, p.distance > p.wall + 3.6 ? 'blast' : 'gap')
    assert.ok(Number.isFinite(p.exitMph) && Number.isFinite(p.launch))
    assert.ok(p.distance >= 35 && p.distance <= 148)
  }
})

test('Ranking compares HR, then longest, then total and allows an exact tie without reordering seats', () => {
  const rounds = [
    { seat: 0, hr: 2, best: 498, total: 950 },
    { seat: 1, hr: 3, best: 465, total: 1230 },
    { seat: 2, hr: 3, best: 451, total: 1330 },
    { seat: 3, hr: 3, best: 465, total: 1290 },
  ]
  const order = standings({ rounds })
  assert.deepEqual(order.map(r => r.seat), [3, 1, 2, 0])
  assert.deepEqual(rounds.map(r => r.seat), [0, 1, 2, 3])
  assert.equal(tied(order[0], order[1]), false)
  assert.equal(tied(order[0], { ...order[0], seat: 0 }), true)
  assert.equal(tied(order[0], undefined), false)
})

test('No input still finishes every pitch, even if a hitter disconnects in flight or mid-pitch', () => {
  const s = derby(4)
  until(s, 'pitch')
  s.humans[0] = false
  s.cpu.swing = s.speed
  action(s, 0, 'a', 0)
  assert.equal(s.swing, null)
  until(s, 'flight')
  assert.equal(s.swing, s.speed)
  s.humans[1] = false
  s.humans[3] = false
  for (let i = 0; i < 30000 && s.phase !== 'end'; i++) tick(s, 1 / 60)
  assert.equal(s.phase, 'end')
  assert.equal(s.derby.rounds[0].shots[0], distanceFeet(148))
  assert.deepEqual(s.derby.rounds[2].shots, Array(balls).fill(0))
  for (const r of s.derby.rounds) {
    assert.equal(r.shots.length, balls)
    assert.equal(r.hr, r.shots.filter(Boolean).length)
    assert.equal(r.total, r.shots.reduce((sum, feet) => sum + feet, 0))
  }
})
