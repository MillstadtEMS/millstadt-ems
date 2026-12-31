import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { calls as recordings } from './crew.js'
import { atmosphere, callDeck, eventFor, lines } from './calls.js'
import { booth } from './sound.js'
import { newGame, tick, action, publicState, roles } from './sim.js'
import { teams } from './teams.js'

function mixer() {
  const calls = [], events = [], volumes = {}
  const sound = booth({
    start: () => events.push('start'),
    stop: () => events.push('stop'),
    dispose: () => events.push('dispose'),
    volume: (key, level) => { volumes[key] = level },
    mix: pressure => events.push(pressure),
    attach: (ctx, node) => {
      assert.equal(node, ctx.destination, 'Arena channels must bypass the effects volume')
      events.push('attach')
    },
    cue: (key, options) => calls.push({key, ...options}),
  })
  return { sound, calls, events, volumes }
}

test('the recorded commentary index covers all agency names and baseball calls', () => {
  const data = readFileSync(new URL('./crew.mp3', import.meta.url)).toString('base64')
  const clubs = new Set(), voices = new Set(), keys = new Set()
  for (const [key, voice, text, offset, length, seconds] of recordings) {
    assert.ok(offset >= 0 && length > 0 && offset + length <= data.length && seconds > 0, text)
    const header = Buffer.from(data.slice(offset, offset + 4), 'base64')
    assert.ok(header.toString() === 'ID3' || (header.readUInt16BE() & 0xffe0) === 0xffe0, text)
    if (key === 'teams') clubs.add(text)
    voices.add(voice)
    keys.add(key)
  }
  assert.deepEqual([...voices], [0])
  for (const team of teams) assert.ok(clubs.has(team.name.replace(/–/g, '-')), team.name)
  for (const key of ['slugfestIntro', 'pitch', 'homer', 'basehit', 'strike', 'strikeout', 'out', 'robbery', 'slugfestScore', 'extras', 'win']) {
    assert.ok(keys.has(key), key)
  }
})

test('each caption deck exhausts before repeating, including the shuffle boundary', () => {
  const game = newGame()
  for (const random of [() => 0, () => .999, Math.random]) {
    const say = callDeck(random)
    for (const [event, pool] of Object.entries(lines)) {
      assert.ok(pool.length >= 10, event)
      const length = pool.length
      const spoken = Array.from({ length: length * 4 }, () => say(event, game))
      for (let i = 0; i < spoken.length; i += length) {
        assert.equal(new Set(spoken.slice(i, i + length)).size, length, event)
        if (i) assert.notEqual(spoken[i], spoken[i - 1], event)
      }
      assert.ok(!spoken.some(line => /undefined|[{}<>]/.test(line)))
    }
  }
})

test('all agency IDs resolve to the correct home/away names, winners and batting turns', () => {
  const { sound, calls } = mixer()
  const say = callDeck()
  sound.start()
  teams.forEach((away, i) => {
    const home = teams[(i + 1) % teams.length]
    const game = newGame()
    game.config.teams = [i, (i + 1) % teams.length]
    const title = sound.cue(game)
    assert.ok(title.includes(away.name) && title.includes(home.name))
    assert.deepEqual(calls.pop().teams, [home.name, away.name])
    game.half = 1
    game.phase = 'change'
    game.serial++
    assert.ok(say('intro', game).includes(home.name))
    sound.cue(game)
    assert.equal(calls.pop().teams, undefined, 'No repeat introductions at inning changes')
    game.phase = 'end'
    game.score = [0, 0]
    sound.cue(game)
    const tie = calls.pop()
    assert.equal(tie.winner, undefined)
    assert.equal(tie.tie, true)
    game.score = [3, 1]
    sound.cue(game)
    assert.equal(calls.pop().winner, away.name)
    game.score = [3, 4]
    sound.cue(game)
    assert.equal(calls.pop().winner, home.name)
  })
})

test('actual pitches and results agree on LAN and locally, with one call per event', () => {
  const { sound, calls } = mixer()
  sound.start()
  for (const [swing, catchIt, expected] of [
    [0, false, 'homer'], [.125, false, 'basehit'], [.125, true, 'out'],
    [.045, true, 'robbery'], [.16, false, 'out'], [null, false, 'strike'],
  ]) {
    const game = newGame([true, true, false, false])
    const tickUntil = phase => {
      for (let i = 0; i < 1200 && game.phase !== phase; i++) tick(game, .01)
      assert.equal(game.phase, phase)
    }
    function cue() {
      const before = structuredClone(game)
      const frame = publicState(game)
      assert.deepEqual(eventFor(frame), eventFor(game))
      sound.cue(frame)
      assert.deepEqual(game, before)
      assert.equal(calls.length, 1)
      assert.equal(calls[0].play, eventFor(frame).event)
      return calls.pop()
    }
    action(game, roles(game).pitch, 'a')
    tickUntil('pitch')
    assert.equal(cue().detail, 'pitch')
    if (swing != null) {
      tick(game, game.speed + swing)
      action(game, roles(game).bat, 'a')
      tickUntil('flight')
      if (catchIt) {
        tick(game, game.play.type === 'dive' ? 1.26 : 1.57)
        action(game, roles(game).field, 'a')
      }
    }
    tickUntil('result')
    const result = cue()
    assert.equal(result.detail, expected)
    if (swing == null) assert.equal(result.looking, true)
    if (game.highlight) {
      tickUntil('replay')
      sound.cue(game)
      assert.equal(calls.length, 0, 'A slow-motion replay must not duplicate a reaction')
    }
  }
})

test('grand slams, lead changes, strikeout streaks, pressure and extra innings take priority', () => {
  const game = newGame()
  Object.assign(game, { phase: 'result', serial: 5, play: { from: 7, earned: 4 }, score: [4, 2] })
  assert.equal(eventFor(game).event, 'slam')
  game.play.from = 3
  assert.equal(eventFor(game).event, 'comeback')
  game.score[1] = 4
  assert.equal(eventFor(game).event, 'tied')
  Object.assign(game, { play: null, call: 'Strikeout', heatK: [0, 3] })
  const { sound, calls } = mixer()
  sound.start()
  sound.cue(game)
  assert.deepEqual(calls.pop(), {key: 'fire', away: false, detail: 'strikeout', play: 'hotArm'})
  Object.assign(game, { half: 9, outs: 2, phase: 'set' })
  assert.equal(eventFor(game).event, 'last')
  assert.equal(atmosphere(game).late, 1)
  assert.equal(atmosphere(game).closeness, 1)
  game.score = [3, 11]
  assert.equal(atmosphere(game).closeness, 0)
  Object.assign(game, { half: 10, phase: 'change', score: [3, 3] })
  assert.equal(eventFor(game).cue, 'overtime')
  for (const phase of ['set', 'windup', 'pitch', 'flight', 'run', 'result', 'replay', 'end']) {
    const data = atmosphere({ ...game, phase, play: { n: 4, turbo: 1 }, strikes: 2, bases: 7 })
    assert.ok(Object.values(data).every(v => v >= 0 && v <= 1), phase)
  }
})

test('session levels, trusted unlock, mute, pause, captions and teardown are independent', t => {
  const { sound, events, calls, volumes } = mixer()
  const game = newGame()
  let closes = 0
  globalThis.AudioContext = class {
    sampleRate = 8
    destination = {}
    createGain() { return { gain: {}, connect() {} } }
    createBuffer() { return {getChannelData: () => new Float32Array(8)} }
    async suspend() { this.state = 'suspended' }
    async resume() { this.state = 'running' }
    async close() { closes++ }
  }
  t.after(() => { delete globalThis.AudioContext })
  assert.deepEqual(volumes, { crowd: .8, music: .4, announcer: 1 })
  assert.deepEqual(events, [], 'No AudioContext on page load')
  sound.volume('music', 150)
  sound.volume('effects', -10)
  sound.volume('crowd', 30)
  sound.volume('announcer', 75)
  assert.equal(sound.levels.effects, 0)
  assert.deepEqual(volumes, { crowd: .3, music: 1, announcer: .75 })
  sound.unlock()
  sound.unlock()
  sound.start()
  assert.deepEqual(events, ['attach', 'start'])
  sound.mix(game)
  assert.deepEqual(events.pop(), atmosphere(game))
  assert.equal(sound.toggle(), false)
  assert.equal(events.pop(), 'stop')
  assert.ok(sound.cue(game))
  assert.equal(calls.length, 0)
  assert.equal(sound.toggle(), true)
  assert.equal(events.pop(), 'start')
  sound.hush()
  sound.mix(game)
  assert.equal(events.pop(), 'stop')
  sound.cue(game)
  assert.equal(calls.length, 0)
  sound.dispose()
  sound.dispose()
  assert.equal(events.at(-1), 'dispose')
  assert.equal(closes, 1)
})

test('derby calls rotate through four hitters, flag the final pitch, and resolve ties and solo play', () => {
  const { sound, calls } = mixer()
  const entrants = [2, 5, 7, 3]
  const game = newGame([true, true, true, true], { teams: [2, 1], kits: [0, 0], entrants })
  sound.start()
  for (const [i, id] of entrants.entries()) {
    game.derby.index = i
    game.config.teams[0] = id
    game.phase = 'change'
    const name = teams[id].name
    const caption = sound.cue(publicState(game))
    if (i) assert.ok(caption.includes(name))
    assert.deepEqual(calls.pop(), { key: i ? 'break' : 'intro', hitter: name, away: false, play: i ? 'derbyTurn' : 'derbyIntro' })
    game.phase = 'set'
    game.serial++
    game.derby.rounds[i].shots = Array(9).fill(0)
    assert.equal(atmosphere(game).late, 1)
    sound.cue(game)
    assert.equal(calls.pop().key, 'last')
    game.phase = 'result'
    game.play = { type: 'blast', distance: 150 }
    assert.equal(eventFor(game).event, 'moonshot')
    sound.cue(game)
    assert.deepEqual(calls.pop(), { key: 'score', away: false, detail: 'homer', play: 'moonshot' })
    game.play = { type: 'gap', distance: 83 }
    sound.cue(game)
    assert.equal(calls.pop().key, 'miss')
    game.phase = 'replay'
    sound.cue(game)
    assert.equal(calls.length, 0)
  }
  game.phase = 'end'
  sound.cue(game)
  assert.deepEqual(calls.pop(), { key: 'win', away: false, tie: true, play: 'derbyEnd' })
  game.derby.rounds[1].hr = 1
  const champion = teams[entrants[1]].name
  assert.ok(sound.cue(game).includes(champion))
  assert.deepEqual(calls.pop(), { key: 'win', away: false, winner: champion, play: 'derbyWin' })
  game.derby.rounds.splice(1)
  game.derby.index = 0
  sound.cue(game)
  assert.deepEqual(calls.pop(), { key: 'win', away: false, solo: true, play: 'derbyEnd' })
})

test('The mixer preview respects mute and cannot stop a later live game', () => {
  const { sound, calls, events } = mixer()
  sound.preview()
  assert.deepEqual(calls.pop(), { key: 'score', detail: 'homer', play: 'homer', away: false })
  sound.toggle()
  sound.preview()
  assert.equal(calls.length, 0)
  sound.toggle()
  sound.preview()
  sound.start()
  assert.deepEqual(events.slice(-2), ['stop', 'start'])
  sound.preview()
  assert.equal(calls.length, 1)
  sound.dispose()
})

test('Taken derby pitches never get a swing call or a strikeout', () => {
  const { sound, calls } = mixer()
  const s = newGame([true], { teams: [0, 1], kits: [0, 0], entrants: [0] })
  Object.assign(s, { phase: 'result', serial: 5, swing: null })
  sound.start()
  assert.ok(lines.derbyTake.includes(sound.cue(s)))
  assert.deepEqual(calls.pop(), { key: 'boo', away: false, play: 'derbyTake' })
  s.swing = .2
  sound.cue(s)
  assert.deepEqual(calls.pop(), { key: 'miss', away: false, play: 'miss' })
  sound.dispose()
})
