import test from 'node:test'
import assert from 'node:assert/strict'
import { createBout, press, tick } from './sim.mjs'

const up = new Set(['up'])
const down = new Set(['down'])

function advance(b, n, held) {
  for (let i = 0; i < n; i++) tick(b, held)
}
function fight(team = 'police') {
  const b = createBout(team)
  advance(b, 90)
  assert.equal(b.phase, 'fight')
  return b
}
function tell(team) {
  const b = fight(team)
  advance(b, 96)
  assert.equal(b.cpu.pose, 'tell')
  assert.equal(b.cpu.age, 0)
  assert.ok(b.hint.startsWith('DODGE'))
  return b
}
function occurred(b, type, who = 'player') {
  return b.events.some(e => e.type === type && e.who === who)
}

test('both corners are playable, and nothing can hit before the bell', () => {
  for (const team of ['police', 'fire']) {
    const b = createBout(team)
    press(b, 'lp')
    advance(b, 89)
    assert.equal(b.phase, 'intro')
    assert.equal(b.player.pose, 'idle')
    assert.equal(b.player.team, team)
    assert.notEqual(b.cpu.team, team)
    tick(b)
    assert.equal(b.clock, 5400)
    assert.ok(occurred(b, 'bell'))
    tick(b)
    assert.equal(b.clock, 5399)
  }
})

test('both fists hit high with up, low alone, and a covered blow earns no charge', () => {
  for (const hand of ['lp', 'rp']) {
    const b = fight()
    press(b, hand, up)
    assert.equal(b.player.side, hand === 'lp' ? -1 : 1)
    assert.equal(b.player.target, 'head')
    advance(b, 20)
    assert.ok(occurred(b, 'guard'))
    assert.deepEqual([b.ko, b.cpu.hp, b.score], [0, 100, 0])
    press(b, hand)
    assert.equal(b.player.target, 'body')
    advance(b, 20)
    assert.equal(b.cpu.guard, 'body')
    assert.equal(b.ko, 13)
    press(b, hand, up)
    advance(b, 20)
    assert.equal(b.cpu.guard, 'head')
    assert.equal(b.ko, 26)
    assert.equal(b.cpu.hp, 84)
    assert.equal(b.score, 200)
  }
})

test('a normal punch cannot erase a tell, and the hit only lands after the full warning', () => {
  const b = tell()
  press(b, 'lp')
  advance(b, b.cpu.duration + 5)
  assert.equal(b.cpu.pose, 'punch')
  assert.equal(b.cpu.hp, 100)
  assert.equal(b.player.hp, 100)
  assert.ok(b.hint.length)
  tick(b)
  assert.equal(b.player.hp, 85)
  assert.equal(b.hint, '')
  assert.ok(occurred(b, 'hit', 'cpu'))
})

test('either dodge opens a 66-frame window, consumed once by a stronger counter', () => {
  for (const side of ['left', 'right']) {
    const b = tell()
    advance(b, 20)
    press(b, side)
    assert.equal(b.player.side, side === 'left' ? -1 : 1)
    advance(b, b.cpu.duration - b.cpu.age + 6)
    assert.equal(b.counter, 66)
    assert.equal(b.player.hp, 100)
    assert.ok(occurred(b, 'evade'))
    // Buffer an immediate return during the final six frames of the slip.
    press(b, 'rp', up)
    advance(b, 12)
    assert.equal(b.counter, 0)
    assert.ok(occurred(b, 'counter'))
    assert.equal(b.ko, 26)
    assert.equal(b.cpu.hp, 82)
    advance(b, 14)
    press(b, 'lp')
    advance(b, 6)
    assert.equal(b.ko, 39)
  }
})

test('early tap expires, held slip survives contact, and an unused counter expires', () => {
  for (const held of [new Set(), new Set(['left'])]) {
    const b = tell('fire')
    press(b, 'left')
    advance(b, b.cpu.duration + 6, held)
    assert.equal(b.player.hp === 100, held.has('left'))
    assert.equal(b.counter > 0, held.has('left'))
    advance(b, 66, held)
    assert.equal(b.counter, 0)
    assert.equal(b.cpu.guard, 'head')
  }
})

test('block trades stamina for safety, double-tap down ducks high but not low', () => {
  const b = tell()
  press(b, 'down', down)
  advance(b, b.cpu.duration + 6, down)
  assert.equal(b.player.pose, 'block')
  assert.equal(b.player.stamina, 77)
  assert.equal(b.player.hp, 100)
  assert.equal(b.counter, 0)
  assert.ok(occurred(b, 'guard', 'cpu'))
  tick(b)
  assert.equal(b.player.pose, 'idle')

  for (const high of [true, false]) {
    const bout = fight()
    bout.patternIndex = high ? 0 : 1
    advance(bout, 96 + 30)
    press(bout, 'down', down)
    advance(bout, 8)
    press(bout, 'down', down)
    assert.equal(bout.player.pose, 'duck')
    advance(bout, bout.cpu.duration - bout.cpu.age + 6)
    assert.equal(bout.player.hp === 100, high)
    assert.equal(bout.counter > 0, high)
  }
})

test('a full meter grants exactly one power strike through the opponent’s guard', () => {
  const b = fight()
  b.ko = 99
  press(b, 'ko')
  assert.equal(b.player.pose, 'idle')
  press(b, 'rp')
  advance(b, 20)
  assert.ok(occurred(b, 'ready'))
  assert.equal(b.ko, 100)
  press(b, 'ko')
  assert.equal(b.ko, 0)
  assert.equal(b.player.pose, 'power')
  advance(b, 32)
  assert.equal(b.cpu.hp, 51)
  assert.ok(occurred(b, 'power'))
  assert.equal(b.ko, 0)
  press(b, 'ko')
  assert.equal(b.player.pose, 'idle')
})

test('fatigue prevents punching until recovered', () => {
  const b = fight()
  b.player.stamina = 0
  press(b, 'lp')
  assert.equal(b.player.pose, 'idle')
  assert.ok(occurred(b, 'tired'))
  advance(b, 45)
  press(b, 'rp')
  assert.equal(b.player.pose, 'punch')
})

test('a count freezes the clock and held buttons never count as repeated punches', () => {
  const b = tell()
  b.player.hp = 1
  advance(b, b.cpu.duration + 6)
  assert.equal(b.phase, 'count')
  assert.equal(b.down, 'player')
  const left = b.clock
  const held = new Set(['lp', 'rp'])
  press(b, 'ko', held)
  press(b, 'lp', held)
  advance(b, 599, held)
  assert.equal(b.mash, 1)
  assert.equal(b.count, 9)
  assert.equal(b.clock, left)
  tick(b)
  assert.equal(b.count, 10)
  assert.equal(b.winner, 'cpu')
  assert.equal(b.method, 'KO')
  assert.equal(b.events.filter(e => e.type === 'count').length, 10)
})

test('unassisted fight through two successful recoveries and a third-fall TKO', () => {
  const b = fight('fire')
  let attempts = 0
  for (let i = 0; i < 5400 && b.phase !== 'end'; i++) {
    if (b.phase === 'count' && b.down === 'player' && b.phaseAge % 8 === 0) {
      press(b, attempts++ % 2 ? 'rp' : 'lp')
    }
    tick(b)
  }
  assert.equal(attempts, 8 + 11)
  assert.equal(b.events.filter(e => e.type === 'rise').length, 2)
  assert.equal(b.player.downs, 3)
  assert.equal(b.round, 1)
  assert.equal(b.method, 'TKO')
  assert.equal(b.winner, 'cpu')
})

test('both sides can win a complete fight by reading tells and using earned power', () => {
  for (const team of ['fire', 'police']) {
    const b = fight(team)
    for (let i = 0; i < 5400 && b.phase !== 'end'; i++) {
      const c = b.cpu
      if (c.pose === 'tell' && c.age === 40) press(b, c.side < 0 ? 'right' : 'left')
      if (b.counter && b.player.pose === 'idle') press(b, 'lp')
      if (b.ko === 100) press(b, 'ko')
      tick(b)
    }
    assert.equal(b.winner, 'player')
    assert.equal(b.method, 'KO')
    assert.equal(b.count, 10)
    assert.equal(b.player.hp, 100)
    assert.ok(b.score > 4000)
    assert.equal(b.events.filter(e => e.type === 'power').length, 2)
  }
})

test('a fall at the bell completes before the round changes, then downs reset', () => {
  const b = fight()
  b.clock = 6
  b.cpu.hp = 1
  press(b, 'lp')
  advance(b, 6)
  assert.equal(b.clock, 0)
  assert.equal(b.phase, 'count')
  assert.equal(b.cpu.downs, 1)
  advance(b, 4 * 60 + 50)
  assert.equal(b.phase, 'break')
  advance(b, 240 + 90)
  assert.equal(b.phase, 'fight')
  assert.equal(b.round, 2)
  assert.equal(b.cpu.downs, 0)
  assert.equal(b.clock, 5400)
  assert.equal(b.ko, 13)
  assert.equal(b.player.points, 21)
})

test('three full 90-second rounds give a draw or a decision by points', () => {
  for (const result of ['draw', 'player', 'cpu']) {
    const b = fight()
    if (result === 'player') press(b, 'lp')
    let live = 0, skipped = false
    for (let i = 0; i < 18000 && b.phase !== 'end'; i++) {
      if (b.phase === 'fight') live++
      if (b.cpu.pose === 'tell' && b.cpu.age === 35) {
        if (result === 'cpu' && !skipped) skipped = true
        else press(b, 'left')
      }
      tick(b)
    }
    assert.equal(live, 3 * 90 * 60)
    assert.equal(b.round, 3)
    assert.equal(b.winner, result)
    assert.equal(b.method, result === 'draw' ? 'DRAW' : 'DECISION')
    assert.equal(b.events.filter(e => e.type === 'bell').length, 6)
    const final = structuredClone(b)
    press(b, 'lp')
    tick(b)
    assert.deepEqual(b, final)
  }
})

test('a charge cut short before contact survives a hit or the bell', () => {
  const b = tell()
  advance(b, b.cpu.duration + 1)
  b.ko = 100
  press(b, 'ko')
  advance(b, 5)
  assert.equal(b.player.pose, 'hit')
  assert.equal(b.ko, 100)
  assert.equal(b.cpu.hp, 100)
  advance(b, 18)
  b.clock = 8
  press(b, 'ko')
  advance(b, 8)
  assert.equal(b.phase, 'break')
  assert.equal(b.ko, 100)
  advance(b, 240 + 90)
  press(b, 'ko')
  advance(b, 10)
  assert.equal(b.ko, 0)
  assert.equal(b.cpu.hp, 58)
})
