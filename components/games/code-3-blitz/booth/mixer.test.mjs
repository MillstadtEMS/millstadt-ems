// Run with node --test mixer.test.mjs. No browser, media files or audio devices
// are needed. These tests check scheduling, not the recordings themselves.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, afterEach } from 'node:test'
import { calls } from './calls.js'

const keys = ('bed pressure music organ cheer roar ovation applause chant rhythm claps stomps ' +
  'boo boo-close gasp gasp-rise groan ohh ohh-rise horn whistle whistle-two buzzer').split(' ')
const clips = Object.fromEntries(keys.map((key, i) => [key, [i * 30, i < 3 ? 15 : key === 'ovation' ? 6 : 2]]))
const voiceClips = {}
for (const [sport, bank] of Object.entries(calls)) {
  for (const [name, variants] of Object.entries(bank)) {
    variants.forEach((_, i) => {
      const id = [sport, name, i].join('/')
      voiceClips[id] = name === 'matchup' ? ['{away}', 'vs', '{home}']
        : name === 'win' ? ['{team}', 'win'] : [100 + i * 10, 1.2]
    })
  }
}
Object.assign(voiceClips, { vs: [30, .23], fire: [31, .85], ems: [32, .82], win: [33, .76] })
const names = { home: 'Millstadt Fire', away: 'Millstadt EMS', team: 'Millstadt EMS' }
const voice = { audio: 'Ag==', clips: voiceClips, names: { 'Millstadt EMS': 'ems', 'Millstadt Fire': 'fire' } }
const source = readFileSync(new URL('./mixer.js', import.meta.url), 'utf8')
const load = async (input = voice) => {
  const fixture = 'const { clips, audio, voice } = ' + JSON.stringify({clips, audio:'AQ==', voice: input})
  const code = source.replace("import { clips, audio, voice } from './bank.js'", fixture)
    .replace("'./calls.js'", JSON.stringify(new URL('./calls.js', import.meta.url).href))
  return await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
}
const {createBooth} = await load()
const contexts = []
class Node {
  connect(dest) { this.dest = dest; return dest }
  disconnect() { this.dest = null }
}
class Source extends Node {
  playbackRate = {value: 1}
  start(t, offset, length) {
    assert.ok(length > 0)
    assert.ok(offset >= 0 && offset + length <= this.buffer.duration)
    this.time = t
    this.end = t + length / this.playbackRate.value
    this.offset = offset
    this.clip = this.buffer.id === 1 ? keys[Math.floor(offset/30)] : 'voice'
  }
  stop(time) {
    this.end = Math.min(this.end, time ?? 0)
    this.stopped = true
  }
}
class Param {
  changes = []
  setValueAtTime(value, time) { this.changes.push({value, time}) }
  linearRampToValueAtTime(value, time) { this.setValueAtTime(value, time) }
  setTargetAtTime(value, time) { this.setValueAtTime(value, time) }
  cancelScheduledValues(time) { this.changes = this.changes.filter(item => item.time < time) }
}
class Context {
  state = 'suspended'
  currentTime = 0
  destination = new Node()
  sources = []
  deferred = []
  static defer = false
  constructor() { contexts.push(this) }
  createBufferSource() { const src = new Source(); this.sources.push(src); return src }
  createGain() { const gain = new Node(); gain.gain = new Param(); return gain }
  createDynamicsCompressor() { return Object.assign(new Node(), {threshold:{}, knee:{}, ratio:{}, attack:{}, release:{}}) }
  decodeAudioData(bytes, cb) {
    const finish = () => cb({id: new Uint8Array(bytes)[0], duration: 800})
    if (Context.defer) this.deferred.push(finish)
    else finish()
  }
  async resume() { this.state = 'running' }
  async suspend() { this.state = 'suspended' }
  async close() { this.state = 'closed' }
  get speech() { return this.sources.filter(s => s.clip === 'voice' && !s.stopped && s.end > this.currentTime) }
}
globalThis.AudioContext = Context
const booths = []
function open(sport, factory = createBooth) {
  const booth = factory(sport)
  booths.push(booth)
  booth.unlock()
  return [booth, contexts.at(-1)]
}
afterEach(() => {
  for (const booth of booths.splice(0)) booth.dispose()
  Context.defer = false
})
test('all event groups route the correct caption and at least one voice segment', () => {
  for (const [sport, banks] of Object.entries(calls)) {
    for (const [event, choices] of Object.entries(banks)) {
      const [booth, ctx] = open(sport)
      assert.equal(ctx.sources.length, 0, 'unlock must not start the game')
      booth.start(names)
      const before = ctx.sources.length
      ctx.currentTime += 12
      const text = booth.cue(event, names)
      assert.ok(choices.some(choice => choice.replace(/\{(\w+)\}/g, (_, key) => names[key]) === text), sport + '/' + event)
      const spoken = ctx.sources.slice(before).filter(s => s.clip === 'voice')
      assert.ok(spoken.length > 0, sport + '/' + event)
      assert.ok(spoken[0].time - ctx.currentTime < .05)
      assert.equal(booth.cue('unknown'), '')
      booth.dispose()
    }
  }
})
test('one voice at a time, even when a high priority call interrupts a chain of names', () => {
  const [booth, ctx] = open('ice')
  assert.match(booth.start(names), /Millstadt Fire/)
  assert.deepEqual(ctx.speech.slice(-3).map(s => s.offset), [32,30,31])
  for (let i = 1; i < ctx.speech.length; i++) assert.ok(ctx.speech[i].time >= ctx.speech[i-1].end)
  ctx.currentTime = 1.4
  assert.equal(booth.cue('pass'), '')
  const interrupted = ctx.speech
  assert.ok(booth.cue('goal'))
  assert.equal(ctx.speech.length, 1)
  assert.ok(interrupted.every(s => s.end < ctx.speech[0].time))
  assert.equal(booth.cue('shot'), '')
  ctx.currentTime += .2
  assert.match(booth.cue('final', names), /Millstadt EMS/)
  assert.deepEqual(ctx.speech.map(s => s.offset), [32,33])
  assert.equal(booth.cue('goal'), '')
  assert.ok(ctx.sources.some(s => s.clip === 'ovation'))
  const bedBus = ctx.sources.find(s => s.clip === 'bed').dest.dest
  const musicBus = ctx.sources.find(s => s.clip === 'music').dest.dest
  assert.ok(bedBus.gain.changes.at(-2).value < 1)
  assert.ok(musicBus.gain.changes.at(-2).value < bedBus.gain.changes.at(-2).value)
  assert.equal(bedBus.gain.changes.at(-1).value, 1)
  assert.ok(bedBus.dest.dest.gain.changes.at(-1).time >= ctx.currentTime + 3)
})
test('pressure builds and each sport has appropriate accents without a voice bank', async () => {
  const blank = await load({})
  const examples = [['ice','goal','horn'],['blitz','sackFire','cheer roar'],
    ['jam','shove','gasp gasp-rise'],['slugfest','grandSlam','horn']]
  for (const [sport, key, expected] of examples) {
    const [booth, ctx] = open(sport, blank.createBooth)
    booth.start(names)
    const tension = ctx.sources.find(s => s.clip === 'pressure').dest.dest.gain
    const level = () => tension.changes.at(-1).value
    const base = level()
    booth.pressure(true, false)
    const close = level()
    booth.pressure(true, true)
    assert.ok(base < close && close < level())
    assert.ok(booth.cue(key))
    assert.ok(ctx.sources.some(s => expected.split(' ').includes(s.clip)))
    assert.equal(ctx.speech.length, 0)
  }
})
test('missing name, invalid range or absent recording never substitutes another voice', async () => {
  const partial = await load({audio:'Ag==', clips:{...voice.clips, fire: [1200,9]}, names:voice.names})
  const [booth, ctx] = open('ice', partial.createBooth)
  booth.start(names)
  assert.equal(ctx.speech.length, 1, 'omit the entire matchup when one name is missing')
  ctx.currentTime += 6
  booth.cue('win', {team:'Swansea PD'})
  assert.equal(ctx.speech.length, 0)
  assert.ok(ctx.sources.some(s => s.clip === 'ovation'))
})
test('muting, pausing and stopping cut playback and suppress delayed decodes', () => {
  Context.defer = true
  const [booth, ctx] = open('jam')
  booth.start(names)
  booth.cue('dunk')
  booth.pause()
  ctx.deferred.forEach(fn => fn())
  assert.equal(ctx.sources.length, 0)
  assert.equal(ctx.state, 'suspended')
  booth.resume()
  assert.equal(ctx.sources.length, 3)
  assert.equal(ctx.state, 'running')
  booth.mute(true)
  assert.ok(ctx.sources.every(s => s.stopped))
  assert.equal(ctx.state, 'suspended')
  booth.mute(false)
  assert.equal(ctx.sources.length, 6)
  booth.stop()
  booth.unlock()
  assert.equal(ctx.sources.length, 6)
  assert.ok(ctx.sources.every(s => s.stopped))
  assert.equal(booth.cue('basket'), '')
  booth.dispose()
  assert.equal(ctx.state, 'closed')
  assert.equal(booth.start(names), '')
})
test('three independently labeled sliders work before the first interaction', () => {
  const doc = { createElement(tag) {
    return {tag, style:{}, children:[], ownerDocument:doc, setAttribute(key, value){ this[key] = value },
      addEventListener(key, fn){ this[key] = fn }, append(...items){ this.children.push(...items) }}
  }}
  const booth = createBooth('slugfest')
  booths.push(booth)
  const box = booth.mount(doc.createElement('footer'))
  const inputs = box.children.map(el => el.children[0])
  assert.deepEqual(inputs.map(i => i['aria-label']), ['Announcer (AI-generated)','Crowd','Music'])
  assert.ok(inputs.every(i => i.type === 'range'))
  inputs[0].value = '0'
  inputs[0].input()
  booth.start(names)
  const ctx = contexts.at(-1)
  assert.equal(ctx.speech.length, 0)
  const bus = key => ctx.sources.find(s => s.clip === key).dest.dest.dest.gain
  inputs[1].value = '30'; inputs[1].input()
  inputs[2].value = '5'; inputs[2].input()
  assert.equal(bus('bed').changes.at(-1).value, .30)
  assert.equal(bus('music').changes.at(-1).value, .05)
  inputs[0].value = '100'; inputs[0].input()
  booth.cue('homer')
  assert.equal(ctx.speech.length, 1)
})

test('miss, save and score immediately resolve the preceding shot, both crowd and voice', () => {
  for (const [outcome, expected] of [['miss','ohh ohh-rise groan'], ['save','cheer roar'], ['goal','horn']]) {
    const [booth, ctx] = open('ice')
    booth.start(names)
    ctx.currentTime = 6
    assert.ok(booth.cue('shot'))
    const shot = ctx.speech.at(-1)
    ctx.currentTime += .08
    const index = ctx.sources.length
    assert.ok(booth.cue(outcome))
    assert.ok(shot.stopped)
    assert.ok(shot.end < ctx.speech[0].time)
    assert.ok(ctx.sources.slice(index).some(s => expected.split(' ').includes(s.clip)))
  }
})

test('a tied football final interrupts a drive and ends play without declaring a winner', () => {
  const [booth, ctx] = open('blitz')
  booth.start(names)
  ctx.currentTime = 9
  booth.cue('drive')
  assert.ok(booth.cue('tie'))
  assert.ok(ctx.sources.some(s => s.clip === 'buzzer'))
  assert.ok(!ctx.sources.some(s => s.clip === 'ovation'))
  assert.equal(booth.cue('touchdown'), '')
})
test('a slow decode preserves the intro until play starts, without repeating it after a touchdown', t => {
  Context.defer = true
  let ms = 0
  t.mock.method(performance, 'now', () => ms)
  const [booth, ctx] = open('blitz')
  booth.start(names)
  ms = 3200
  ctx.deferred.forEach(fn => fn())
  assert.equal(ctx.speech.length, 4)
  assert.deepEqual(ctx.speech.slice(-3).map(s => s.offset), [32, 30, 31])
  const [other, game] = open('blitz')
  other.start(names)
  ms += 3000
  other.cue('touchdown')
  game.deferred.forEach(fn => fn())
  assert.equal(game.speech.length, 1)
})
