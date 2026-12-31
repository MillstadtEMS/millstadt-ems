// Exercise the actual offline mixer with a deterministic Web Audio clock.
// Match decoded voice bytes against the index, including independently recorded
// team names. No device, microphone, filesystem writes or network are needed.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'
import { calls } from '../crew.js'
import { teams } from '../teams.js'

const source = (await build({
  entryPoints: [fileURLToPath(new URL('../arena-audio.js', import.meta.url))],
  bundle: true, write: false, format: 'iife', globalName: 'Audio',
  loader: { '.mp3': 'base64' },
})).outputFiles[0].text
const world = { console, atob }
runInNewContext(source, world)
const voice = readFileSync(new URL('../crew.mp3', import.meta.url)).toString('base64')
const segments = new Map(calls.map(([key, speaker, text, from, length, duration]) =>
  [voice.slice(from, from + length), { text, key, speaker, duration }]))
const beds = new Map(['stands', 'music'].map((key, index) => [
  readFileSync(new URL('../' + key + '.mp3', import.meta.url)).length,
  { key, duration: index ? 69 : 294.05 },
]))
const flush = () => new Promise(resolve => setImmediate(resolve))

function recorder() {
  const live = new Set(), events = []
  const param = () => ({
    value: 1, cancelScheduledValues() {}, setTargetAtTime() {},
    linearRampToValueAtTime() {}, setValueAtTime() {},
  })
  const node = () => ({ gain: param(), playbackRate: param(), connect: target => target, disconnect() {} })
  const clock = {
    currentTime: 0,
    createGain: node,
    createDynamicsCompressor: () => ({ ...node(), threshold: param(), ratio: param(), knee: param() }),
    async decodeAudioData(buffer) {
      const data = beds.get(buffer.byteLength) || segments.get(Buffer.from(buffer).toString('base64'))
      assert.ok(data, 'Every requested segment must resolve to an indexed recording')
      return data
    },
    createBufferSource: () => ({
      ...node(),
      start(at, from, duration = Infinity) {
        assert.ok(from >= 0 && from < this.buffer.duration && duration > 0)
        this.at = at
        this.end = at + duration
        live.add(this)
        events.push(this)
      },
      stop(time = clock.currentTime) {
        this.end = time
        if (time <= clock.currentTime) live.delete(this)
      },
    }),
  }
  const advance = (seconds = 12) => {
    clock.currentTime += seconds
    for (const item of live) {
      if (item.end > clock.currentTime) continue
      live.delete(item)
      item.onended?.()
    }
  }
  const arena = world.Audio.createArena('slugfest')
  arena.attach(clock, node())
  arena.start()
  const dialogue = () => events.filter(src => src.buffer.speaker != null)
  const say = async (key, details) => {
    const offset = dialogue().length
    arena.cue(key, details)
    await flush()
    const batch = dialogue().slice(offset)
    for (let i = 1; i < batch.length; i++) assert.ok(batch[i].at >= batch[i - 1].end)
    return batch.map(src => src.buffer)
  }
  return { arena, live, events, advance, dialogue, say }
}

test('all 25 clubs play their correct name, including an en dash, with no overlapping voices', async () => {
  const { arena, advance, say } = recorder()
  for (const team of teams) {
    const batch = await say('intro', { hitter: team.name })
    assert.equal(batch.at(-1)?.key, 'teams')
    assert.equal(batch.at(-1).text, team.name.replace(/–/g, '-'))
    advance()
  }
  arena.dispose()
})

test('normal play and derby dispatch sport-specific calls, tiebreaks and solo endings', async () => {
  const { arena, advance, say, events } = recorder()
  const names = [teams[0].name, teams[1].name]
  assert.deepEqual((await say('matchup', { teams: names })).filter(c => c.key === 'teams').map(c => c.text), names)
  for (const [key, detail, expected] of [
    ['drive', 'pitch'], ['miss', 'strike'], ['block', 'strikeout'], ['block', 'out'],
    ['hit', 'basehit'], ['save', 'robbery'], ['score', 'homer'], ['score', 'basehit', 'slugfestScore'],
    ['overtime', null, 'extras'], ['break', null, 'break'],
  ]) {
    advance()
    const batch = await say(key, { detail })
    assert.equal(batch[0]?.key, expected || detail)
  }
  for (const [details, expected] of [[{ winner: names[0] }, 'win'], [{ tie: true }, 'tie'], [{ solo: true }, 'cheer']]) {
    advance()
    const batch = await say('win', details)
    assert.equal(batch[0]?.key, expected)
    assert.equal(batch.find(c => c.key === 'teams')?.text, details.winner)
    advance()
    arena.start()
    assert.equal((await say('intro', { hitter: names[0] })).at(-1).text, names[0])
  }
  assert.ok(events.some(n => n.buffer.key === 'music'))
  assert.ok(events.some(n => n.buffer.key === 'stands' && n.loop))
  arena.dispose()
})

test('an important play interrupts routine chatter and mute, stop and disposal silence delayed clips', async () => {
  const { arena, advance, say, live, dialogue } = recorder()
  await say('drive', { detail: 'pitch' })
  const pitch = dialogue().at(-1)
  assert.ok(live.has(pitch))
  await say('score', { detail: 'homer' })
  assert.ok(!live.has(pitch))
  arena.volume('announcer', 0)
  assert.ok(![...live].some(n => n.buffer.speaker != null))
  advance()
  assert.equal((await say('score', { detail: 'homer' })).length, 0)
  arena.volume('announcer', 1)
  arena.cue('win', { winner: teams[0].name })
  arena.stop()
  await flush()
  assert.equal(live.size, 0)
  arena.start()
  arena.cue('intro', { hitter: teams[1].name })
  arena.dispose()
  await flush()
  assert.equal(live.size, 0)
})
