import test from 'node:test'
import assert from 'node:assert/strict'
import {createShot, fullRack, laneX} from '../public/games/station-bowl/physics.mjs'
import {score, isSplit} from '../public/games/station-bowl/scoring.mjs'

const nineOpen = Array(18).fill(0)

test('perfect game, all spares and gutter game', () => {
  for (const [log, expected] of [[Array(12).fill(10), 300], [Array(21).fill(5), 150], [Array(20).fill(0), 0]]) {
    const result = score(log)
    assert.equal(result.done, true)
    assert.equal(result.total, expected)
    assert.equal(result.frames.at(-1).total, expected)
    assert.equal(result.frame, 10)
    assert.equal(result.fresh, false)
    assert.throws(() => score([...log, 0]), RangeError)
  }
})

test('waiting for bonuses, mixed game and proper display marks', () => {
  const log = [10,7,3,9,0,10,0,8,8,2,0,6,10,10,10,8,1]
  const expected = [20,39,48,66,74,84,90,120,148,167]
  assert.deepEqual(score(log).frames.map(frame => frame.total), expected)
  const waiting = score([10,7])
  assert.equal(waiting.frame, 2)
  assert.equal(waiting.ball, 2)
  assert.equal(waiting.standing, 3)
  assert.equal(waiting.frames[0].total, null)
  assert.equal(waiting.fresh, false)
  const next = score([10,7,3])
  assert.equal(next.total, 20)
  assert.equal(next.frames[1].total, null)
  assert.deepEqual(next.frames[1].marks, ['7','/'])
  assert.equal(next.fresh, true)
  assert.equal(next.ball, 1)
  assert.deepEqual(score([0,10]).frames[0].marks, ['-', '/'])
  assert.deepEqual(score([10]).frames[0].marks, ['X'])
})

test('tenth frame resets after a strike, a spare or two strikes, but not after X 7', () => {
  for (const [tail, standing, fresh] of [[[10],10,true], [[6,4],10,true], [[10,10],10,true],
      [[10,7],3,false], [[10,0],10,false]]) {
    const result = score([...nineOpen, ...tail])
    assert.equal(result.frame, 10)
    assert.equal(result.done, false)
    assert.equal(result.ball, tail.length + 1)
    assert.equal(result.standing, standing)
    assert.equal(result.fresh, fresh)
  }
  for (const [tail, marks] of [[[10,7,3],['X','7','/']], [[10,0,10],['X','-','/']],
      [[6,4,10],['6','/','X']], [[10,10,7],['X','X','7']], [[0,9],['-','9']]]) {
    const result = score([...nineOpen, ...tail])
    assert.equal(result.done, true)
    assert.equal(result.total, tail.reduce((a,b) => a+b))
    assert.deepEqual(result.frames[9].marks, marks)
  }
  for (const bad of [[...nineOpen,10,7,4], [8,3], [6.2], [NaN], [-1], ['9'], [11]]) {
    assert.throws(() => score(bad), RangeError)
  }
})

test('split, baby split, sleeper and headpin leaves', () => {
  const leave = (...ids) => fullRack().filter(p => ids.includes(p.id))
  assert.ok(isSplit(leave(7,10)))
  assert.ok(isSplit(leave(3,10)))
  assert.ok(isSplit(leave(5,6)))
  assert.ok(isSplit(leave(5,6,9)))
  assert.ok(!isSplit(leave(2,8)))
  assert.ok(!isSplit(leave(1,7,10)))
  assert.ok(!isSplit(leave(2,4,5,8)))
})

test('the guide follows skid, break, speed and handedness', () => {
  const right = {x:.28, aim:.42, power:.65, hook:-.6}
  const left = {x:-.28, aim:-.42, power:.65, hook:.6}
  assert.equal(laneX(right, 0), right.x)
  assert.equal(laneX(right, 9), laneX({...right, hook:0}, 9))
  assert.equal(laneX(right, 18.288), -laneX(left, 18.288))
  assert.ok(laneX(right, 18.288) < laneX({...right, power:1}, 18.288))
  const shot = createShot(right)
  shot.step(2)
  assert.equal(shot.ball.x, laneX(right, -shot.ball.z))
  assert.ok(Math.abs(Math.hypot(...shot.ball.q) - 1) < 1e-6)
})

test('a ball that leaves the lane cannot hook back or clip the corner pin', () => {
  for (const input of [{aim:.53}, {aim:-.95}, {x:.49, aim:.68, hook:-1}]) {
    const shot = createShot(input)
    shot.step(8)
    assert.ok(shot.done && shot.gutter)
    assert.deepEqual(shot.remaining, fullRack())
    assert.deepEqual(shot.hits.map(h => h.type), ['gutter'])
    assert.ok(Math.abs(shot.ball.x) > .527)
  }
})

test('straight pocket and a hook both carry, with impacts and falling pins', () => {
  for (const input of [{aim:.08, power:.8}, {x:.28, aim:.42, power:.65, hook:-.6}]) {
    const shot = createShot(input)
    shot.step(8)
    assert.ok(shot.done && !shot.gutter)
    assert.deepEqual(shot.remaining, [])
    assert.equal(shot.hits[0].type, 'ball')
    assert.ok(shot.hits.some(event => event.type === 'pin'))
    assert.ok(shot.pins.some(pin => Math.abs(pin.q[0]) + Math.abs(pin.q[2]) > .3))
  }
})

test('identical replay at different frame rates, including a carried leave and sound queue', () => {
  const input = {aim:.21}
  const original = fullRack()
  const a = createShot(input, original), b = createShot(input, original)
  a.step(8)
  for (let i = 0; i < 8*60 && !b.done; i++) b.step(1 / 60)
  assert.ok(a.done && b.done)
  assert.ok(a.remaining.length > 0 && a.remaining.length < 10)
  assert.deepEqual(original, fullRack())
  for (const key of ['time','remaining','ball','pins','hits']) assert.deepEqual(a[key], b[key])
  const miss = createShot({aim:1}, a.remaining)
  miss.step(8)
  assert.deepEqual(miss.remaining, a.remaining)
  const spare = createShot({aim:.42}, fullRack().slice(-1))
  spare.step(8)
  assert.deepEqual(spare.remaining, [])
})
