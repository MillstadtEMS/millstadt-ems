import test from 'node:test'
import assert from 'node:assert/strict'
import { createRush, pressRush, tickRush } from './rush.mjs'
import { roster } from './roster.mjs'

const high = new Set(['up'])
function advance(b, frames, held) {
  for (let i = 0; i < frames; i++) tickRush(b, held)
}
function start(difficulty) {
  const b = createRush('police', 0, difficulty)
  advance(b, 240)
  assert.equal(b.phase, 'fight')
  return b
}
function match(b) {
  pressRush(b, b.side < 0 ? 'lp' : 'rp', b.target === 'head' ? high : undefined)
  advance(b, b.delay)
}

test('all twelve fighters can train, including a skippable, untimed intro', () => {
  for (const team of ['police', 'fire']) {
    for (const fighter of roster[team]) {
      const b = createRush(team, fighter.id)
      assert.equal(b.player.name, fighter.name)
      assert.notEqual(b.player, fighter)
      pressRush(b, 'lp')
      assert.equal(b.phase, 'intro')
      advance(b, 23)
      pressRush(b, 'lp')
      assert.equal(b.phase, 'intro')
      tickRush(b)
      pressRush(b, 'rp')
      assert.equal(b.phase, 'fight')
      assert.equal(b.score, 0)
      assert.equal(b.clock, 2400)
      assert.deepEqual(b.events.map(e => e.type), ['bell'])
    }
  }
  assert.throws(() => createRush('referee'), TypeError)
  assert.throws(() => createRush('fire', 6), RangeError)
  assert.throws(() => createRush('police', 0, 'other'), TypeError)
})

test('left and right low teach body shots first, then up plus punch aims high', () => {
  const b = start()
  for (const [action, aim] of [['lp'], ['rp'], ['lp', high], ['rp', high]]) {
    const count = b.clean
    pressRush(b, action, aim)
    assert.equal(b.clean, count + 1)
    assert.equal(b.ko, 20 * b.clean)
    assert.equal(b.player.side, action === 'lp' ? -1 : 1)
    assert.equal(b.player.target, aim ? 'head' : 'body')
    assert.equal(b.player.pose, 'punch')
    pressRush(b, 'rp')
    advance(b, b.delay, new Set([action]))
    assert.equal(b.player.pose, 'idle')
    assert.equal(b.clean, count + 1)
    assert.equal(b.misses, 0)
  }
  assert.equal(b.combo, 4)
  assert.equal(b.score, 150 + 160 + 170 + 180)
  assert.equal(b.events.filter(e => e.type === 'hit').length, 4)
})

test('a wrong hand, wrong height or expired mitt breaks the combo without draining charge', () => {
  const b = start()
  match(b)
  pressRush(b, 'lp')
  assert.equal(b.feedback, 'TRY RIGHT')
  assert.deepEqual([b.score, b.combo, b.bestCombo, b.clean, b.ko], [150, 0, 1, 1, 20])
  advance(b, b.delay)
  pressRush(b, 'lp')
  assert.equal(b.feedback, 'HOLD UP')
  advance(b, b.delay)
  advance(b, b.span - 1)
  assert.equal(b.left, 1)
  match(b)
  assert.equal(b.score, 250)
  assert.equal(b.combo, 1)
  advance(b, b.span)
  assert.equal(b.feedback, 'NEXT MITT')
  assert.equal(b.combo, 0)
  assert.equal(b.misses, 3)
  assert.equal(b.score, 250)
  const low = start()
  pressRush(low, 'lp', high)
  assert.equal(low.feedback, 'RELEASE UP')
  assert.equal(low.score, 0)
})

test('bank one KO per five matches and spend each just once on any live target', () => {
  const b = start()
  pressRush(b, 'ko')
  assert.equal(b.delay, 0)
  for (let n = 1; n <= 11; n++) {
    match(b)
    assert.equal(b.bonus, Math.floor(n / 5))
  }
  assert.equal(b.ko, 100)
  assert.equal(b.events.filter(e => e.type === 'ready').length, 2)
  const before = b.score
  for (let n = 1; n <= 2; n++) {
    pressRush(b, 'ko')
    assert.equal(b.player.pose, 'power')
    assert.equal(b.player.side, b.side)
    assert.equal(b.player.target, b.target)
    pressRush(b, 'ko')
    assert.equal(b.powerHits, n)
    assert.equal(b.bonus, 2 - n)
    assert.equal(b.clean, 11)
    advance(b, b.delay)
  }
  pressRush(b, 'ko')
  assert.equal(b.score, before + 600)
  assert.equal(b.ko, 20)
  assert.equal(b.bestCombo, 13)
  assert.equal(b.powerHits, 2)
})

test('each bag trains all four punches without repeating the last, and the pace rises', () => {
  for (const difficulty of ['rookie', 'classic', 'pro']) {
    const b = start(difficulty)
    const initial = b.span
    let previous = ''
    for (let j = 0; j < 12; j++) {
      const punches = new Set()
      for (let n = 0; n < 4; n++) {
        const cue = b.side + b.target
        assert.notEqual(cue, previous)
        punches.add(cue)
        previous = cue
        match(b)
        assert.equal(b.stars, [5, 12, 20].filter(goal => goal <= b.clean).length)
      }
      assert.equal(punches.size, 4)
    }
    assert.ok(b.span < initial)
    assert.ok(b.span >= 48)
    assert.equal(b.events.filter(e => e.type === 'cheer').length, 3)
  }
  assert.ok(start('rookie').span > start('classic').span)
  assert.ok(start('classic').span > start('pro').span)
})

test('exactly forty seconds, scoring through the last frame and one final bell', () => {
  const b = start()
  advance(b, 2399)
  assert.equal(b.clock, 1)
  assert.equal(b.phase, 'fight')
  assert.equal(b.score, 0)
  if (!b.delay) pressRush(b, b.side < 0 ? 'lp' : 'rp', b.target === 'head' ? high : undefined)
  assert.equal(b.clean, 1)
  tickRush(b)
  assert.equal(b.clock, 0)
  assert.equal(b.phase, 'end')
  assert.deepEqual(b.events.slice(-2).map(e => e.type), ['bell', 'end'])
  const final = structuredClone(b)
  pressRush(b, 'rp')
  advance(b, 60)
  assert.deepEqual(b, final)
})
