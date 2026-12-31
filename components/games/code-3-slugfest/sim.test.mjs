import assert from 'node:assert/strict'
import { test } from 'node:test'
import { action, batting, flightTime, inning, newGame, publicState, roles, tick } from './sim.js'

// Reach every situation through the same clock and inputs as the client.
// A bounded wait turns a stalled transition into a useful failure.
const versus = () => newGame([true, true, false, false])
function until(s, phase) {
  for (let step = 0; step < 1200 && s.phase !== phase; step++) tick(s, .01)
  assert.equal(s.phase, phase, 'Expected ' + phase + ', got ' + s.phase + ' in half ' + s.half)
}
function at(s, time) {
  assert.ok(time >= s.t)
  while (s.t + .01 < time) tick(s, .01)
  tick(s, time - s.t)
}
function pitch(s, key = 'a') {
  until(s, 'set')
  action(s, roles(s).pitch, key)
  until(s, 'pitch')
}
function swing(s, offset = 0) {
  pitch(s)
  at(s, s.speed + offset)
  action(s, roles(s).bat, 'a')
  until(s, 'flight')
}
function hit(s, offset = 0) {
  swing(s, offset)
  until(s, 'result')
}
function strikeout(s) {
  for (let i = 0; i < 3; i++) {
    pitch(s)
    until(s, 'result')
  }
  assert.equal(s.call, 'Strikeout')
}
function blankHalf(s) {
  for (let i = 0; i < 3; i++) strikeout(s)
  assert.equal(s.outs, 3)
}
function through(s, halves) {
  for (let i = 0; i < halves; i++) {
    blankHalf(s)
    until(s, 'change')
    assert.equal(s.outs | s.strikes | s.bases, 0)
  }
}

test('five full innings, automatic replay, final line score and frozen game clock', () => {
  const s = versus()
  hit(s)
  until(s, 'replay')
  assert.equal(s.highlight, 'flight')
  assert.deepEqual(s.score, [1, 0])
  until(s, 'set')
  through(s, 9)
  blankHalf(s)
  until(s, 'end')
  assert.equal(s.reason, 'Final')
  assert.equal(inning(s), 5)
  assert.deepEqual(s.line, [[1, 0, 0, 0, 0], [0, 0, 0, 0, 0]])
  assert.deepEqual(s.ks, [15, 15])
  assert.deepEqual(s.lineup, [16, 15])
  const final = structuredClone(s)
  action(s, 1, 'a')
  tick(s, 60)
  assert.deepEqual(s, final)
})

test('a home lead after the top of the fifth skips the bottom half', () => {
  const s = versus()
  through(s, 1)
  hit(s)
  through(s, 7)
  blankHalf(s)
  until(s, 'end')
  assert.equal(s.reason, 'Final')
  assert.equal(s.half, 8)
  assert.deepEqual(s.score, [0, 1])
})

test('tied after five, the away team must still defend its extra-inning lead', () => {
  const s = versus()
  through(s, 10)
  assert.equal(inning(s), 6)
  hit(s)
  through(s, 1)
  assert.equal(batting(s), 1)
  assert.deepEqual(s.score, [1, 0])
  hit(s)
  until(s, 'set')
  assert.deepEqual(s.score, [1, 1])
  hit(s)
  until(s, 'replay')
  action(s, 1, 'a')
  assert.equal(s.phase, 'end')
  assert.equal(s.reason, 'Walk-off')
  assert.deepEqual(s.score, [1, 2])
  assert.deepEqual(s.line.map(l => l[5]), [1, 2])
  assert.equal(s.outs, 0)
})

test('a fifth-inning walk-off does not require three outs', () => {
  const s = versus()
  through(s, 9)
  hit(s)
  until(s, 'end')
  assert.equal(s.reason, 'Walk-off')
  assert.equal(s.half, 9)
  assert.equal(s.outs, 0)
})

test('a ten-run away lead allows the home half and invokes mercy after three innings', () => {
  const s = versus()
  for (let i = 0; i < 10; i++) hit(s)
  through(s, 5)
  assert.equal(s.half, 5)
  blankHalf(s)
  until(s, 'end')
  assert.equal(s.reason, 'Mercy rule')
  assert.deepEqual(s.score, [10, 0])
})

test('nine runs do not end play, but the tenth ends the home third immediately', () => {
  const s = versus()
  through(s, 5)
  for (let i = 0; i < 9; i++) hit(s)
  until(s, 'set')
  assert.deepEqual(s.score, [0, 9])
  hit(s)
  until(s, 'end')
  assert.equal(s.reason, 'Mercy rule')
  assert.deepEqual(s.score, [0, 10])
  assert.equal(s.outs, 0)
})

test('three hits load the bases, boost contact for a grand slam and reset on an out', () => {
  const s = versus()
  for (let i = 1; i <= 3; i++) {
    hit(s, -.12)
    assert.equal(s.hot[0], i)
    assert.equal(s.bases, (1 << i) - 1)
  }
  assert.match(s.lineText, /on fire/)
  hit(s, -.034) // A wall ball with a cold bat.
  assert.equal(s.play.type, 'blast')
  assert.match(s.call, /Grand slam/)
  assert.deepEqual(s.score, [4, 0])
  assert.equal(s.bases, 0)
  until(s, 'replay')
  action(s, 0, 'a')
  assert.deepEqual(s.hits, [4, 0])
  assert.deepEqual(s.line, [[4], [0]])
  hit(s, -.23)
  assert.equal(s.call, 'Fly out')
  assert.equal(s.hot[0], 0)
})

test('three straight Ks carry through the side change, accelerate the pitch and end on contact', () => {
  const s = versus()
  blankHalf(s)
  assert.match(s.lineText, /on fire/)
  assert.deepEqual(s.heatK, [0, 3])
  until(s, 'change')
  through(s, 1)
  pitch(s)
  assert.ok(Math.abs(s.speed - .67) < .00001)
  at(s, s.speed)
  action(s, 0, 'a')
  until(s, 'result')
  assert.deepEqual(s.heatK, [3, 0])
  pitch(s)
  assert.equal(s.speed, .76)
})

for (const [type, offset, call] of [['dive', -.122, 'Diving catch'], ['wall', -.04, 'Robbed!']]) {
  test(type + ' defense rewards a timed catch and permits only one attempt', () => {
    const s = versus()
    swing(s, offset)
    assert.equal(s.play.type, type)
    at(s, flightTime(type) * .8)
    action(s, 1, 'a')
    until(s, 'result')
    assert.equal(s.call, call)
    assert.deepEqual(s.hits, [0, 0])
    until(s, 'replay')
    assert.equal(s.highlight, 'flight')
    action(s, 0, 'a')
    assert.equal(s.outs, 1)
    swing(s, offset)
    action(s, 1, 'a') // Early attempts cannot be corrected by spamming.
    at(s, flightTime(type) * .8)
    action(s, 1, 'a')
    until(s, 'result')
    assert.equal(s.play.caught, false)
    assert.equal(s.outs, 1)
    assert.equal(s.play.earned, type === 'wall' ? 4 : 1)
  })
}

test('turbo adds exactly one base, including on repeated presses, but expires near the bag', () => {
  const s = versus()
  swing(s, -.125)
  action(s, 0, 'b')
  until(s, 'run')
  action(s, 0, 'b')
  until(s, 'result')
  assert.equal(s.call, 'Turbo double')
  assert.equal(s.bases, 2)
  swing(s, -.077)
  until(s, 'run')
  at(s, .51)
  action(s, 0, 'b')
  until(s, 'result')
  assert.equal(s.call, 'Turbo triple')
  assert.equal(s.bases, 4)
  assert.equal(s.score[0], 1)
  swing(s, -.077)
  until(s, 'run')
  at(s, .96)
  action(s, 0, 'b')
  until(s, 'result')
  assert.equal(s.call, 'Double')
  assert.equal(s.bases, 2)
  assert.equal(s.score[0], 2)
})

function cleanRun(s, call) {
  until(s, 'run')
  const start = s.serial
  for (const time of [.01, .47, .89, 1.14]) {
    at(s, time)
    const before = structuredClone(s)
    for (const seat of [0, 1, 2, 3]) {
      action(s, seat, 'x')
      action(s, seat, 'a')
    }
    assert.deepEqual(s, before)
  }
  until(s, 'result')
  assert.equal(s.serial, start + 1, 'Running must lead directly to the result')
  assert.equal(s.call, call)
  assert.equal(s.highlight, null)
  assert.equal(s.outs, 0)
  const { play } = publicState(s)
  for (const key of ['tackle', 'press', 'last', 'winner']) assert.ok(!(key in play))
  until(s, 'set')
  assert.equal(s.serial, start + 2, 'Ordinary base running has no replay')
}

test('former contact inputs do nothing at any bag, even with four players', () => {
  const s = newGame([true, true, true, true])
  swing(s, -.12)
  cleanRun(s, 'Single')
  assert.equal(s.bases, 1)
  swing(s, -.07)
  cleanRun(s, 'Double')
  assert.equal(s.bases, 6)
  swing(s, -.07)
  action(s, roles(s).run, 'b')
  cleanRun(s, 'Turbo triple')
  assert.equal(s.bases, 4)
  assert.deepEqual(s.score, [2, 0])
  assert.deepEqual(s.hits, [3, 0])
  assert.deepEqual(s.line, [[2], [0]])
})

test('CPU defenders cannot interrupt a run, and CPU runners still use turbo', t => {
  // This roll used to trigger a defensive tackle. A gap hit bypasses catching.
  t.mock.method(Math, 'random', () => .2)
  const againstCPU = newGame()
  swing(againstCPU, -.07)
  cleanRun(againstCPU, 'Double')
  assert.equal(againstCPU.bases, 2)
  const withCPU = newGame([false, true, false, false])
  pitch(withCPU)
  cleanRun(withCPU, 'Turbo double')
  assert.equal(withCPU.bases, 2)
})

test('X still throws a changeup and a home run replay scores exactly once', () => {
  const s = versus()
  pitch(s, 'x')
  assert.equal(s.kind, 2)
  assert.equal(s.speed, 1.09)
  at(s, s.speed)
  action(s, 0, 'a')
  until(s, 'result')
  assert.match(s.call, /Home run/)
  assert.equal(s.highlight, 'flight')
  until(s, 'replay')
  assert.deepEqual(s.score, [1, 0])
  until(s, 'set')
  assert.deepEqual(s.score, [1, 0])
  assert.deepEqual(s.hits, [1, 0])
})

test('three and four seats alternate on completed appearances and respect teammate input ownership', () => {
  const s = newGame([true, true, true, false])
  assert.deepEqual(roles(s), {bat: 0, run: 2, pitch: 1, field: 1})
  hit(s, -.12)
  until(s, 'set')
  assert.deepEqual(roles(s), {bat: 2, run: 0, pitch: 1, field: 1})
  s.humans[3] = true
  assert.deepEqual(roles(s), {bat: 2, run: 0, pitch: 3, field: 1})
  action(s, 1, 'b')
  assert.equal(s.phase, 'set')
  action(s, 3, 'x')
  const visible = publicState(s)
  for (const key of ['choice', 'kind', 'speed', 'cpu']) assert.ok(!(key in visible))
  until(s, 'pitch')
  assert.equal(s.kind, 2)
  action(s, 0, 'a')
  assert.equal(s.swing, null)
  at(s, s.speed - .12)
  action(s, 2, 'a')
  until(s, 'flight')
  action(s, 2, 'b')
  action(s, 3, 'a')
  assert.equal(s.play.turbo, 0)
  assert.equal(s.play.attempt, null)
  action(s, 0, 'b')
  assert.equal(s.play.turbo, 1)
  at(s, flightTime('dive') * .79)
  action(s, 1, 'a')
  until(s, 'result')
  assert.equal(s.call, 'Diving catch')
  assert.deepEqual(roles(s), {bat: 0, run: 2, pitch: 1, field: 3})
})

test('remaining players take over disconnected teammate roles mid-play, vacant opponents switch to CPU', () => {
  const s = newGame([true, true, true, true])
  swing(s, -.124)
  s.humans[2] = s.humans[3] = false
  assert.deepEqual(roles(s), {bat: 0, run: 0, pitch: 1, field: 1})
  action(s, 2, 'b')
  assert.equal(s.play.turbo, 0)
  action(s, 0, 'b')
  assert.equal(s.play.turbo, 1)
  until(s, 'result')
  until(s, 'set')
  s.humans[1] = false
  action(s, 1, 'x')
  assert.equal(s.phase, 'set')
  until(s, 'windup')
  until(s, 'pitch')
  until(s, 'result')
  assert.equal(s.strikes, 1)
})

test('a solo player and CPU finish a reproducible game, with no manual advance past results', t => {
  // Replace only the random source. No result, count, base, or phase is injected.
  let seed = 39
  t.mock.method(Math, 'random', () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 2 ** 32
  })
  const s = newGame()
  for (let step = 0; step < 120000 && s.phase !== 'end'; step++) {
    if (s.phase === 'set' && roles(s).pitch === 0) action(s, 0, 'x')
    if (s.phase === 'pitch' && roles(s).bat === 0 && s.t >= s.speed - .064 && s.lineup[0] % 3 === 0) {
      action(s, 0, 'a')
    }
    tick(s, 1 / 60)
  }
  assert.equal(s.phase, 'end')
  assert.ok(s.lineup.every(count => count >= 9))
  assert.notEqual(s.score[0], s.score[1])
  assert.deepEqual(s.line.map(row => row.reduce((a, b) => a + b)), s.score)
})
