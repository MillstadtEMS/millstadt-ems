import { atmosphere, callDeck, eventFor } from './calls.js'
import { teams } from './teams.js'
import { round, standings, tied } from './derby.js'

// Levels live only for this tab. The announcer and stands have their own
// channels, independent of the bat, glove and pitch effects.
export const defaults = { crowd: 80, music: 40, announcer: 100, effects: 80 }

function optionsFor(s, event) {
  const [visitor, home] = s.config.teams
  const options = { away: event.away, play: event.event }
  if (event.event === 'deep') options.detail = 'deep'
  if (s.derby) {
    if (s.phase === 'change') options.hitter = teams[round(s).team].name
    if (s.phase === 'pitch') options.detail = 'pitch'
    if (s.phase === 'result' && s.play?.type === 'blast') options.detail = 'homer'
    if (s.phase === 'end') {
      const [first, next] = standings(s.derby)
      if (!next) options.solo = true
      else if (tied(first, next)) options.tie = true
      else options.winner = teams[first.team].name
    }
    return options
  }
  if (event.cue === 'matchup') options.teams = [teams[home].name, teams[visitor].name]
  if (event.cue === 'win') {
    if (s.score[0] === s.score[1]) options.tie = true
    else options.winner = teams[s.score[0] > s.score[1] ? visitor : home].name
  }
  if (s.phase === 'pitch') options.detail = 'pitch'
  if (s.phase === 'flight' && event.event === 'ground') options.detail = 'drive'
  if (s.phase === 'result') {
    if (!s.play) {
      options.detail = s.call === 'Strikeout' ? 'strikeout' : 'strike'
      if (options.detail === 'strike' && s.swing == null) options.looking = true
    } else if (s.play.fieldOut) options.detail = 'out'
    else if (s.play.caught) options.detail = s.play.type === 'wall' ? 'robbery' : 'out'
    else options.detail = s.play.earned === 4 ? 'homer' : 'basehit'
  }
  return options
}

export function booth(arena) {
  const call = callDeck(), levels = { ...defaults }
  const effects = new Set()
  let enabled = true, playing = false, disposed = false
  let ctx, noise, fx, previewTimer
  function volume(key, value) {
    if (!Object.prototype.hasOwnProperty.call(levels, key) || !Number.isFinite(value) || disposed) return
    levels[key] = Math.min(100, Math.max(0, value))
    if (key === 'effects') {
      if (fx) fx.gain.value = levels.effects / 100
    } else arena.volume(key, levels[key] / 100)
  }
  for (const [key, value] of Object.entries(defaults)) volume(key, value)

  function unlock() {
    if (!enabled || disposed) return
    try {
      if (!ctx) {
        ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)()
        fx = ctx.createGain()
        fx.gain.value = levels.effects / 100
        fx.connect(ctx.destination)
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const samples = noise.getChannelData(0)
        for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1
        arena.attach(ctx, ctx.destination)
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
    } catch {
      // A disabled audio device must not block play or captions.
    }
  }

  function impact(hz, duration, level, peak = .003) {
    if (!ctx || !noise || !levels.effects) return
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), amp = ctx.createGain()
    src.buffer = noise
    filter.type = 'bandpass'
    filter.Q.value = .85
    filter.frequency.value = hz
    const t = ctx.currentTime
    amp.gain.setValueAtTime(.0001, t)
    amp.gain.exponentialRampToValueAtTime(level, t + peak)
    amp.gain.exponentialRampToValueAtTime(.0001, t + duration)
    src.connect(filter).connect(amp).connect(fx)
    effects.add(src)
    src.onended = () => effects.delete(src)
    src.start()
    src.stop(t + duration)
  }

  function start() {
    if (disposed) return
    if (previewTimer) stop()
    playing = true
    if (enabled) {
      ctx?.resume().catch(() => {})
      arena.start()
    }
  }
  function stop() {
    clearTimeout(previewTimer)
    previewTimer = null
    arena.stop()
    for (const src of effects) src.stop()
    effects.clear()
    ctx?.suspend().catch(() => {})
  }
  function hush() {
    playing = false
    if (!disposed) stop()
  }
  function preview() {
    if (disposed || playing || !enabled) return
    unlock()
    clearTimeout(previewTimer)
    arena.start()
    arena.cue('score', { detail: 'homer', play: 'homer', away: false })
    previewTimer = setTimeout(stop, 7800)
  }
  function toggle() {
    if (disposed) return false
    enabled = !enabled
    if (!enabled) stop()
    else {
      unlock()
      if (playing) start()
    }
    return enabled
  }

  // The caller dispatches once per simulation serial, never on replay frames.
  function cue(s) {
    const event = eventFor(s)
    const text = event ? call(event.event, s) : ''
    if (!enabled || !playing || disposed) return text
    if (s.phase === 'pitch') impact(1250, .36, .11, .05)
    if (s.phase === 'flight') {
      impact(1950, .23, .98)
      impact(480, .29, 1.26)
    }
    if (s.phase === 'result' && (!s.play || (s.play.caught && !s.play.fieldOut))) impact(285, .22, .77)
    if (event) arena.cue(event.cue, optionsFor(s, event))
    return text
  }
  // A LAN snapshot replaces the play object and can revise a throw time.
  // Track each sound by its role in this play, never by object identity.
  const stages = ['pickup', 'release', 'arrive', 'relay', 'finish']
  const heard = new Set()
  let runSerial = -1
  function mix(s) {
    if (disposed) return
    const audible = playing && enabled
    if (audible) arena.mix(atmosphere(s))
    const race = s.play?.race
    if (!race || s.derby) {
      runSerial = -1
      return
    }
    if (s.phase !== 'run' && s.phase !== 'result') return
    if (s.phase === 'run' && runSerial !== s.serial) {
      runSerial = s.serial
      heard.clear()
    }
    // A short final frame can move directly from a throw to the result.
    const at = s.phase === 'run' ? s.t : race.finish
    if (!Number.isFinite(at)) return
    for (const stage of stages) {
      const when = race[stage]
      if (!Number.isFinite(when) || when > at || heard.has(stage)) continue
      heard.add(stage)
      if (!audible || at - when > .15) continue
      if (stage === 'arrive' && when === race.finish) continue
      if (stage === 'release' || stage === 'relay') impact(1410, .14, .17, .036)
      else if (stage === 'pickup') impact(370, .115, .41)
      else impact(285, .17, .66)
    }
  }
  function dispose() {
    if (disposed) return
    hush()
    disposed = true
    arena.dispose()
    ctx?.close().catch(() => {})
  }
  return { unlock, start, cue, mix, volume, levels, toggle, preview, hush, dispose }
}
