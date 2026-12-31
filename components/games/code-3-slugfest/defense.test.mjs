import assert from 'node:assert/strict'
import { test } from 'node:test'
import { action, flightTime, newGame, publicState, roles, tick } from './sim.js'
import { position, strong } from './defense.js'

// Control the spray angle. Build every base and out through actual at-bats.
function start(t, roll = .2) {
  t.mock.method(Math, 'random', () => roll)
  return newGame([true, true, true, true])
}
function until(s, phase) {
  for (let i = 0; i < 1000 && s.phase !== phase; i++) tick(s, .01)
  assert.equal(s.phase, phase)
}
function swing(s, offset) {
  until(s, 'set')
  action(s, roles(s).pitch, 'a')
  until(s, 'pitch')
  tick(s, s.speed + offset)
  action(s, roles(s).bat, 'a')
  until(s, 'flight')
  return s.play
}
function hit(s, offset) {
  swing(s, offset)
  until(s, 'result')
}
function score(s, outs, bases, hits, runs) {
  assert.equal(s.outs, outs)
  assert.equal(s.bases, bases)
  assert.deepEqual(s.hits, [hits, 0])
  assert.deepEqual(s.score, [runs, 0])
  assert.deepEqual(s.line, [[runs], [0]])
}
function loadedRoller(s, outs = 0) {
  for (let i = 0; i < outs; i++) hit(s, .17)
  for (let i = 0; i < 3; i++) hit(s, .12)
  score(s, outs, 7, 3, 0)
  const p = swing(s, -.14) // Hot bat after three hits, toward short.
  assert.equal(p.type, 'ground')
  const { field, pitch, bat } = roles(s)
  tick(s, flightTime(p.type) * .78)
  action(s, pitch, 'a')
  action(s, bat, 'b')
  assert.equal(p.attempt, null)
  assert.equal(p.turbo, 0)
  action(s, field, 'a')
  assert.ok(strong(p))
  until(s, 'run')
  assert.equal(p.defense.bag, 2)
  assert.ok(p.race.arrive < p.race.leadRunner)
  return p
}

test('6-4-3 double play scores the lead runner with no outs and replays only once', t => {
  const s = start(t)
  const p = loadedRoller(s)
  const { lead, cover } = p.defense
  assert.deepEqual([lead, cover[2], cover[1]].map(i => position[i]), ['SS', '2B', '1B'])
  const r = p.race
  assert.ok(r.pivot && r.arrive < r.relay && r.relay < r.finish && r.finish < r.runner)
  tick(s, .4)
  action(s, roles(s).run, 'b') // Too late to change the race.
  action(s, roles(s).field, 'b') // Grounders use the original scoop timing.
  assert.equal(p.turbo, 0)
  assert.equal(p.throwAt, undefined)
  until(s, 'result')
  assert.equal(s.call, 'Double play')
  assert.equal(p.fieldOut, 2)
  assert.equal(p.earned, 0)
  assert.equal(s.hot[0], 0)
  score(s, 2, 4, 3, 1)
  until(s, 'replay')
  assert.equal(s.highlight, 'run')
  assert.deepEqual(publicState(s).play.race, r)
  until(s, 'set')
  assert.equal(s.lineup[0], 4)
  score(s, 2, 4, 3, 1)
})

test('runner turbo breaks up the same double play, leaving a fielder’s choice', t => {
  const s = start(t)
  const p = loadedRoller(s)
  const original = p.race
  tick(s, .16)
  action(s, roles(s).run, 'b')
  assert.ok(p.race.runner < original.runner)
  assert.ok(p.race.arrive < p.race.leadRunner && p.race.runner < p.race.finish)
  until(s, 'result')
  assert.equal(s.call, 'Force at second')
  assert.equal(p.fieldOut, 1)
  assert.equal(p.earned, 0)
  score(s, 1, 5, 3, 1)
})

for (const outs of [1, 2]) {
  test('loaded bases with ' + outs + ' out, no run on an inning-ending force', t => {
    const s = start(t)
    const p = loadedRoller(s, outs)
    assert.equal(p.race.pivot, outs === 1)
    if (outs === 2) {
      assert.equal(p.race.relay, null)
      assert.equal(p.race.arrive, p.race.finish)
    }
    until(s, 'result')
    assert.equal(p.fieldOut, 3 - outs)
    assert.equal(s.outs, 3)
    assert.equal(s.score[0], 0)
    until(s, 'change')
    score(s, 0, 0, 3, 0)
  })
}

test('a slow roller to third beats a late throw but a clean pickup gets the out', t => {
  const s = start(t, .8)
  const p = swing(s, -.145)
  assert.equal(position[p.defense.lead], '3B')
  tick(s, flightTime(p.type) * .3)
  action(s, roles(s).field, 'a')
  tick(s, flightTime(p.type) * .5)
  action(s, roles(s).field, 'a')
  assert.ok(!strong(p), 'A second press cannot erase the miss')
  until(s, 'result')
  assert.ok(p.race.runner < p.race.finish)
  assert.equal(s.call, 'Infield single')
  score(s, 0, 1, 1, 0)

  hit(s, .07) // Runners at second and third. First is now open.
  const q = swing(s, -.145)
  tick(s, flightTime(q.type) * .78)
  action(s, roles(s).field, 'a')
  until(s, 'result')
  assert.ok(q.race.finish < q.race.runner)
  assert.equal(s.call, 'Ground out')
  score(s, 1, 4, 2, 1)
})

test('pitcher covers first when the first baseman charges a roller', t => {
  const s = start(t, .8)
  hit(s, .145)
  const { lead, cover, bag } = s.play.defense
  assert.equal(position[lead], '1B')
  assert.equal(bag, 1)
  assert.equal(position[cover[bag]], 'P')
  assert.equal(s.call, 'Ground out')
  score(s, 1, 0, 0, 0)
})

test('only the fielding teammate can time B to tag a runner stretching a single', t => {
  const s = start(t)
  hit(s, .12)
  hit(s, .12)
  const p = swing(s, .12)
  const { bat, pitch, run, field } = roles(s)
  until(s, 'run')
  tick(s, .4)
  action(s, bat, 'b')
  action(s, pitch, 'b')
  assert.equal(p.turbo, 0)
  assert.equal(p.throwAt, undefined)
  action(s, run, 'b')
  assert.ok(p.race.runner < p.race.tag)
  tick(s, .16)
  action(s, field, 'b')
  assert.ok(strong(p) && p.race.finish < p.race.tag && p.race.tag < p.race.runner)
  assert.equal(p.race.relay, null)
  until(s, 'result')
  assert.equal(s.call, 'Out at second')
  assert.equal(p.earned, 1)
  assert.equal(p.fieldOut, 1)
  score(s, 1, 4, 3, 1)
  until(s, 'replay')
  action(s, run, 'a')
  assert.equal(s.phase, 'set')
  score(s, 1, 4, 3, 1)
})

test('early throw cannot be retried and turbo earns the extra base', t => {
  const s = start(t)
  const p = swing(s, .12)
  action(s, roles(s).run, 'b')
  until(s, 'run')
  const { field } = roles(s)
  tick(s, .1)
  action(s, field, 'b')
  tick(s, .4)
  action(s, field, 'b')
  assert.equal(p.throwAt, .1)
  assert.ok(!strong(p) && p.race.runner < p.race.tag)
  until(s, 'result')
  assert.equal(s.call, 'Turbo double')
  score(s, 0, 2, 1, 0)
})

for (const turbo of [false, true]) {
  test('left gap cutoff relay ' + (turbo ? 'tags at third without erasing earlier runs' : 'holds the batter to two'), t => {
    const s = start(t, .8)
    hit(s, .17)
    hit(s, .17)
    hit(s, .12)
    hit(s, .12)
    const p = swing(s, -.07)
    if (turbo) action(s, roles(s).run, 'b')
    until(s, 'run')
    tick(s, .56)
    action(s, roles(s).field, 'b')
    const { thrower, cut, cutPoint, cover, bag } = p.defense
    assert.equal(bag, 3)
    assert.ok(cutPoint.every(Number.isFinite))
    assert.equal(new Set([thrower, cut, cover[bag]]).size, 3)
    const { pickup, release, arrive, relay, finish, tag, end } = p.race
    assert.ok(pickup < release && release < arrive && arrive < relay && relay < finish && finish < tag && tag < end)
    until(s, 'result')
    assert.equal(p.earned, 2)
    if (turbo) {
      assert.equal(s.call, 'Out at third')
      score(s, 3, 0, 3, 2)
      until(s, 'change')
      score(s, 0, 0, 3, 2)
    } else {
      assert.equal(s.call, 'Double')
      score(s, 2, 6, 3, 1)
    }
  })
}

test('LAN snapshots expose live paths and committed throws, never the CPU plan', t => {
  t.mock.method(Math, 'random', () => .2)
  const s = newGame()
  const p = swing(s, -.07)
  const snapshot = () => JSON.parse(JSON.stringify(publicState(s)))
  const flight = snapshot()
  assert.deepEqual(flight.play.defense, p.defense)
  assert.ok(!('cpu' in flight) && !('choice' in flight))
  until(s, 'run')
  tick(s, .1)
  const early = snapshot()
  assert.ok(!('cpu' in early) && !('throwAt' in early.play))
  assert.deepEqual(early.play.race, p.race)
  tick(s, .6)
  const committed = snapshot()
  assert.ok(!('cpu' in committed))
  assert.ok(strong(committed.play))
  assert.ok(committed.play.race.finish < early.play.race.finish)
  until(s, 'result')
  assert.equal(s.call, 'Double')
})

// Exercise the drawing path with runners aboard, including frames in which
// the fielding decision is still unknown and the same play in slow motion.
test('loaded bases stay drawable while runners read a fly, advance or retreat', async t => {
  const { fieldPlay } = await import('./field-play.js')
  const { Object3D, Vector3 } = await import('three')
  const s = start(t)
  const actors = Array.from({length:13}, () => ({
    body:Object.assign(new Object3D(), {glovePoint:new Vector3(),throwPoint:new Vector3()}),
  }))
  const ball = new Object3D()
  const check = values => assert.ok(values.every(Number.isFinite), s.phase+' '+s.play.type+' '+s.t)
  const context = {
    actors, ball, focus:new Object3D(), mark:new Object3D(), narrow:1, batNo:3, a:0, d:1,
    place(i,side,number,[x,z],yaw,act,u=0,lift=0) {
      check([x,z,yaw,u,lift])
      actors[i].body.position.set(x,lift,z)
      actors[i].body.rotation.y = yaw
    },
    shot(eye,target,fov) { check([...eye,...target,fov]) },
  }
  for (const [offset,catchIt] of [[.12,true],[.12,false],[.17,false],[.04,true],[.04,false],[.07,false],[.10,true],[.02,false]]) {
    Object.assign(s,newGame([true,true,true,true]),{bases:7})
    const p = swing(s,offset)
    assert.equal(p.from,7)
    if (catchIt) action(s,roles(s).field,'a',flightTime(p.type)*.78)
    for (let frame=0; frame<360; frame++) {
      if (!['flight','run','result','replay'].includes(s.phase)) break
      if (s.phase==='run' && !p.turbo) action(s,roles(s).run,'b')
      ball.visible=false
      fieldPlay(publicState(s),context)
      assert.ok(ball.visible)
      check(ball.position.toArray())
      tick(s,.04)
    }
    assert.equal(s.phase,'set')
  }
})
