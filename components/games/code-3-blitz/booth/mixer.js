// One offline stereo mix per game. The bank contains ready-to-play recordings,
// never URLs. Media is decoded only after the first player gesture.
import { clips, audio, voice } from './bank.js'
import { calls, callAliases, createCaller } from './calls.js'

const groups = {
  win: 'win tie',
  high: 'buzzerBeater posterDunk chaseDown equalizer otGoal conversion rbiDouble goal touchdown dunk three oop shatter safety score homer grandSlam walkoff fire batFire armFire receiverFire sackFire comeback',
  play: 'powerSave basket hit glass save dive wall block first pick sack steal turnover strikeout fight shove turboDouble turboTriple',
  build: 'fourthDown goalLine loaded twoOut drive gap one shot lob gain late',
  miss: 'miss incomplete looking strike flyOut',
  horn: 'buzzer break overtime',
  setup: 'intro matchup tip restart drop',
  quick: 'pass deke spin hurdle rebound tackle out catch single double',
}
const kind = Object.create(null)
for (const [group, list] of Object.entries(groups)) for (const key of list.split(' ')) kind[key] = group
const priorities = {win: 6, high: 5, horn: 4, play: 3, build: 2, setup: 2, miss: 3, quick: 1}
const volume = {announcer: 1, crowd: .84, music: .53}
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)
const choose = list => list[Math.floor(Math.random() * list.length)]
const clamp = v => Math.max(0, Math.min(1, v))
const seconds = () => performance.now() / 1000

function decode(ctx, text, done) {
  if (!text) return
  try {
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(text) : unpack(atob(text))
    // Older WebKit implements only the callback form. A decoder failure leaves
    // captions available without triggering speech or a network request.
    const result = ctx.decodeAudioData(bytes.buffer, done, () => {})
    result?.catch?.(() => {})
  } catch { /* Keep captions if audio is unavailable. */ }
}
function unpack(raw) {
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return bytes
}
function cut(bank, key, buffer) {
  const clip = bank?.[key]
  if (!Array.isArray(clip) || clip.length !== 2) return null
  const [offset, length] = clip
  if (!Number.isFinite(offset) || !Number.isFinite(length) || offset < 0 || offset >= buffer.duration || length <= 0 ||
      offset + length > buffer.duration + .03) return null
  return [offset, Math.min(length, buffer.duration - offset)]
}

// A named line can instead point at an ordered list of cuts such as
// ['intro.a','{away}','intro.b','{home}']. Never play an incomplete phrase.
function sentence(line, names, speech, buffer) {
  const item = speech.clips?.[line.id]
  if (!Array.isArray(item)) return []
  const keys = typeof item[0] === 'number' ? [line.id] : item
  const parts = []
  for (const key of keys) {
    if (typeof key !== 'string') return []
    const slot = /^\{(team|home|away)\}$/.exec(key)?.[1]
    const name = slot && names[slot]
    const range = cut(speech.clips, slot ? (speech.names?.[name] ?? name) : key, buffer)
    if (!range) return []
    parts.push(range)
  }
  return parts
}

export function createBooth(sport) {
  if (!has(calls, sport)) throw new RangeError('Unknown sport ' + sport)
  const next = createCaller(), levels = { ...volume }
  const live = new Set(), buses = {}, recent = new Map()
  let ctx, crowd, lines, mix, fans, backing, tension, finish, inFlight
  let playing = false, paused = false, muted = false, disposed = false, ended = false
  let teams = {}, close = false, late = false, pendingVoice, pendingFans
  let timer, lastGroup, lastAccent = -Infinity, touch = -Infinity, nextChant = 0
  const nextBed = {}
  const audible = () => playing && !disposed && !paused && !muted && !!ctx
  const now = () => ctx.currentTime
  function gain(dest, amount = 1) {
    const node = ctx.createGain()
    node.gain.value = amount
    node.connect(dest)
    return node
  }
  function fade(node, target, speed = .035) {
    const t = now()
    node.gain.cancelScheduledValues(t)
    node.gain.setTargetAtTime(target, t, speed)
  }

  // A fresh source for each one-shot or crossfaded bed. No material outside
  // its sprite range can leak through, even when playback speed varies.
  function play(buffer, range, bus, time, level, attack, release, rate = 1, role = 'fx') {
    const [offset, length] = range
    const end = time + length / rate
    const src = ctx.createBufferSource(), env = gain(bus, 0)
    src.buffer = buffer
    src.playbackRate.value = rate
    src.connect(env)
    const half = (end - time) * .5
    env.gain.setValueAtTime(0, time)
    env.gain.linearRampToValueAtTime(level, time + Math.min(attack, half))
    env.gain.setValueAtTime(level, end - Math.min(release, half))
    env.gain.linearRampToValueAtTime(0, end)
    const item = {src, env, role, time, end}
    live.add(item)
    src.onended = () => {
      live.delete(item)
      src.disconnect()
      env.disconnect()
    }
    src.start(time, offset, length)
    return end
  }
  function halt(onlySpeech = false) {
    const t = now()
    for (const item of live) {
      if (onlySpeech && item.role !== 'voice') continue
      const {src, env, time, end} = item
      live.delete(item)
      env.gain.cancelScheduledValues(t)
      if (onlySpeech && time < t && t < end) {
        env.gain.setTargetAtTime(0, t, .003)
        src.stop(t + .015)
      } else {
        env.disconnect()
        src.stop()
      }
    }
    inFlight = null
  }
  function duck(bus, level, end) {
    fade(bus, level, .018)
    bus.gain.setTargetAtTime(1, end, .16)
  }
  function say(request) {
    if (!audible() || !voice?.audio || !levels.announcer) return
    const {priority, names, phrases} = request
    if (!lines) {
      if (!pendingVoice || priority >= pendingVoice.priority) pendingVoice = request
      return
    }
    const pieces = phrases.map(p => sentence(p, names, voice, lines)).filter(p => p.length)
    if (!pieces.length) return
    halt(true)
    let start = now() + .023
    for (const group of pieces) {
      for (const range of group) {
        start = play(lines, range, buses.announcer, start, 1, .005, .012, 1, 'voice') + .018
      }
      start += .09
    }
    const end = start - .108
    inFlight = {priority, end}
    duck(fans, .73, end)
    duck(backing, .43, end)
  }
  function speak(events, names, priority) {
    const t = ctx ? now() : seconds()
    if (inFlight && inFlight.end > t && priority <= inFlight.priority) return ''
    if (priority <= 2 && t - touch < (priority === 1 ? 1.6 : .74)) return ''
    // Advance the shuffle only for accepted events so suppressed calls
    // cannot burn through a cycle and repeat the last delivered line.
    const phrases = events.map(event => next(sport, event, names))
    touch = t
    say({phrases, names, priority, at: seconds()})
    return phrases.map(p => p.text).join(' ')
  }

  function restLevel() { return .06 + .17 * close + .25 * late + .12 * (close && late) }
  function pressure(isClose, isLate) {
    if (close === !!isClose && late === !!isLate) return
    close = !!isClose
    late = !!isLate
    if (!tension || ended || disposed) return
    fade(tension, restLevel(), .48)
  }
  function build() {
    const t = now()
    tension.gain.cancelScheduledValues(t)
    tension.gain.setTargetAtTime(.46 + .12 * close + .16 * late, t, .22)
    tension.gain.setTargetAtTime(restLevel(), t + 1.28, .48)
  }
  function accent(choices, level, delay = 0, bus = fans) {
    const keys = choices.split(' ').filter(key => cut(clips, key, crowd))
    if (!keys.length) return
    const options = keys.filter(key => key !== recent.get(choices))
    const key = choose(options.length ? options : keys)
    recent.set(choices, key)
    const rate = bus === backing ? 1 : .977 + Math.random() * .046
    return play(crowd, cut(clips, key, crowd), bus, now() + delay, level, .015, .12, rate)
  }
  function react(key, group) {
    if (!audible()) return
    if (!crowd) {
      const priority = priorities[group]
      if (!pendingFans || priority >= pendingFans.priority) pendingFans = {key, group, priority, at: seconds()}
      return
    }
    const t = now()
    if (group === 'win') {
      if (key !== 'tie') accent('ovation', .84)
      accent('applause', .38, .36)
      accent(key === 'tie' ? 'buzzer' : 'horn', .31, .18)
      const tail = Math.max(t + 3, t + (key === 'tie' ? 4 : (clips.ovation?.[1] || 0)))
      finish.gain.setTargetAtTime(0, tail, .36)
      clearTimeout(timer)
      timer = setTimeout(() => {
        for (const item of live) if (item.role !== 'voice') item.src.stop()
      }, (tail - t + 1.8) * 1000)
      return
    }
    if (sport === 'jam' && ['break','buzzerBeater'].includes(key)) accent('whistle whistle-two', .22, .1)
    if (sport === 'slugfest' && key === 'strikeout') accent('boo boo-close', .29, .3)
    if (group === 'build') build()
    const resolves = lastGroup === 'build' && (group === 'miss' || group === 'play')
    if (resolves) fade(tension, restLevel(), .15)
    if (!resolves && t - lastAccent < (group === 'quick' || group === 'build' ? 2.8 : .76) && priorities[group] < 4) return
    if (group === 'high') {
      accent('cheer roar', .87)
      accent('applause claps', .31, .16)
      if (['goal', 'equalizer', 'otGoal', 'touchdown', 'grandSlam', 'buzzerBeater'].includes(key)) accent('horn', .38, .07)
      else if (sport === 'slugfest' || sport === 'ice' || key === 'dunk' || key === 'conversion') accent('organ', .46, .7, backing)
    } else if (group === 'horn') {
      accent('buzzer', .52)
      accent('chant applause', .47, .32)
    } else if (group === 'miss') {
      accent(key === 'strike' || key === 'looking' ? 'groan ohh' : 'ohh ohh-rise groan', .57)
    } else if (group === 'build') {
      accent('gasp-rise ohh-rise', .36)
    } else if (group === 'play') {
      if (key === 'shove' || key === 'sack' || key === 'hit' || key === 'glass' || key === 'fight') {
        accent('gasp gasp-rise', .59)
        accent('boo boo-close', .38, .42)
      } else if (key === 'turnover' || key === 'pick') {
        accent('boo boo-close', .52)
        accent('whistle whistle-two', .21, .02)
      } else if (key === 'powerSave' || key === 'basket' || key === 'wall' || key === 'dive' || key === 'block' || key === 'save') {
        accent('cheer roar', .65)
      } else accent('claps applause rhythm', .55)
    } else if (group === 'setup') {
      if (key === 'tip' && clips.court) accent('court', .44)
      else if (key === 'drop') accent('whistle whistle-two', .25)
      else accent('claps applause', .45)
    } else if (key === 'tackle') {
      accent('gasp gasp-rise', .44)
      accent('whistle whistle-two', .22, .15)
    } else if (key === 'out') accent('whistle whistle-two', .22)
    else if (key === 'catch' || key === 'single' || key === 'double') accent('claps rhythm', .43)
    else return
    lastAccent = t
    lastGroup = group
  }

  // Look ahead on the audio clock. Random entrances and overlapping tails
  // keep the two independent field recordings from cycling in lockstep.
  function beds() {
    if (!audible() || !crowd || ended) return
    const t = now()
    for (const key of ['bed', 'pressure', 'music']) {
      if (nextBed[key] > t + 1.25) continue
      const range = cut(clips, key, crowd)
      if (!range) continue
      const music = key === 'music'
      const fadeTime = Math.min(range[1] / 5, music ? .13 : .84)
      const skip = music ? 0 : Math.random() * range[1] * .16
      const start = Math.max(t, nextBed[key] || 0)
      const rate = music ? 1 : .985 + Math.random() * .03
      const end = play(crowd, [range[0] + skip, range[1] - skip],
        music ? backing : key === 'bed' ? fans : tension, start,
        music ? .48 : key === 'bed' ? .44 : .81, fadeTime, fadeTime, rate, 'loop')
      nextBed[key] = end - fadeTime
    }
    if (nextChant <= t) {
      accent('chant rhythm claps stomps', .39 + .09 * late)
      nextChant = t + 9 + Math.random() * 13 - (late ? 3 : 0)
    }
    clearTimeout(timer)
    timer = setTimeout(beds, 570)
  }
  function begin() {
    if (!audible() || ended) return
    nextBed.bed = nextBed.pressure = nextBed.music = 0
    nextChant = now() + 4 + Math.random() * 8
    fade(finish, 1)
    fade(tension, restLevel(), .48)
    beds()
  }
  function unlock() {
    if (disposed || muted || paused) return
    if (!ctx) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio) return
      try { ctx = new Audio({sampleRate: 24000}) }
      catch { try { ctx = new Audio() } catch { return } }
      mix = ctx.createDynamicsCompressor()
      mix.threshold.value = -8
      mix.knee.value = 6
      mix.ratio.value = 9
      mix.attack.value = .003
      mix.release.value = .19
      mix.connect(ctx.destination)
      finish = gain(mix)
      for (const [key, level] of Object.entries(levels)) {
        buses[key] = gain(key === 'announcer' ? mix : finish, level)
      }
      fans = gain(buses.crowd)
      backing = gain(buses.music)
      tension = gain(fans, 0)
      decode(ctx, audio, data => {
        if (disposed) return
        crowd = data
        begin()
        const event = pendingFans
        pendingFans = null
        if (event && seconds() - event.at < (event.group === 'win' ? 3 : .8)) react(event.key, event.group)
      })
      decode(ctx, voice?.audio, data => {
        if (disposed) return
        lines = data
        const request = pendingVoice
        pendingVoice = null
        // Slow devices can still be decoding the bank during the first snap.
        // Keep the welcome until play replaces it or the game is interrupted.
        if (!request) return
        if (request.phrases[0]?.event === 'intro' ||
            seconds() - request.at < (request.priority === 6 ? 3 : 1.1)) say(request)
      })
    }
    if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {})
  }
  function silence() {
    clearTimeout(timer)
    pendingVoice = pendingFans = null
    touch = lastAccent = -Infinity
    lastGroup = null
    if (!ctx) return
    halt()
    fade(fans, 1)
    fade(backing, 1)
    fade(finish, 1)
  }
  function start(names = {}) {
    if (disposed) return ''
    silence()
    playing = true
    ended = paused = false
    close = late = false
    teams = { home: names.home, away: names.away }
    unlock()
    begin()
    const events = ['intro']
    if (teams.home?.trim() && teams.away?.trim()) events.push('matchup')
    return speak(events, teams, priorities.setup)
  }
  function cue(key, fields = {}) {
    if (!playing || paused || ended || disposed || !has(calls[sport], key)) return ''
    const event = callAliases[sport][key] ?? key
    const group = kind[event]
    if (!group) return ''
    const names = { ...teams, ...fields }
    if ('late' in fields || 'close' in fields) pressure(fields.close ?? close, fields.late ?? late)
    if (group === 'win') ended = true
    react(event, group)
    if (event === 'win' && !names.team?.trim()) return ''
    if (event === 'matchup' && (!names.home?.trim() || !names.away?.trim())) return ''
    const priority = sport === 'jam' && event === 'basket' ? 4 : priorities[group]
    return speak([event], names, priority)
  }
  function pause() {
    if (paused || disposed) return
    paused = true
    silence()
    ctx?.suspend().catch(() => {})
  }
  function resume() {
    if (!paused || disposed) return
    paused = false
    unlock()
    begin()
  }
  function mute(value) {
    if (disposed || muted === !!value) return
    muted = !!value
    if (muted) {
      silence()
      ctx?.suspend().catch(() => {})
    } else {
      unlock()
      begin()
    }
  }
  function stop() {
    if (disposed) return
    playing = paused = ended = false
    silence()
  }
  function dispose() {
    if (disposed) return
    stop()
    disposed = true
    mix?.disconnect()
    ctx?.close().catch(() => {})
    lines = crowd = null
  }
  function mount(element) {
    const doc = element.ownerDocument
    const box = doc.createElement('div')
    box.setAttribute('role', 'group')
    box.setAttribute('aria-label', 'Volume controls')
    box.style.cssText = 'display:grid;gap:4px;background:#111;color:#fff;padding:7px 11px;width:100%;box-sizing:border-box;min-width:0;text-align:left'
    for (const key of Object.keys(levels)) {
      const label = doc.createElement('label'), input = doc.createElement('input'), value = doc.createElement('span')
      const title = key[0].toUpperCase() + key.slice(1)
      label.style.cssText = 'display:grid;grid-template-columns:min(9.5em,39%) minmax(45px,1fr) 3.6em;white-space:pre-line;overflow-wrap:anywhere;align-items:center;gap:9px;margin:0;padding:0;color:#fff;font:bold 14px/1.2 system-ui;text-transform:none;letter-spacing:normal'
      label.textContent = key === 'announcer' ? 'Announcer (AI-generated)' : title
      input.type = 'range'
      input.setAttribute('aria-label', label.textContent)
      if (key === 'announcer') label.textContent = 'Announcer\n(AI-generated)'
      input.min = '0'
      input.max = '100'
      input.step = '1'
      input.value = String(Math.round(levels[key] * 100))
      input.style.cssText = 'width:100%;min-height:36px;min-width:0;height:36px;margin:0;padding:0;accent-color:#ffea00;cursor:pointer;touch-action:pan-y;appearance:auto'
      value.style.cssText = 'white-space:nowrap;color:#fff;background:none;text-align:right;font:inherit;font-variant-numeric:tabular-nums'
      value.textContent = input.value + '%'
      input.addEventListener('input', () => {
        levels[key] = clamp(Number(input.value) / 100)
        value.textContent = input.value + '%'
        input.setAttribute('aria-valuetext', value.textContent)
        if (!ctx || disposed) return
        fade(buses[key], levels[key], .015)
        if (key === 'announcer' && !levels[key]) {
          pendingVoice = null
          halt(true)
          fade(fans, 1)
          fade(backing, 1)
        }
      })
      label.append(input, value)
      box.append(label)
    }
    element.append(box)
    return box
  }
  return { unlock, start, cue, pressure, mount, pause, resume, mute, stop, dispose }
}
