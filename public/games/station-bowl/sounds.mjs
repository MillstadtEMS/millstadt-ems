// Original, locally synthesized effects. A small bank of one-shots keeps the
// work out of the contact solver, even when several pins collide at once.
const random = (lo, hi) => lo + Math.random() * (hi - lo)
const unit = n => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0
const noise = () => Math.random() * 2 - 1

function buffer(context, seconds, channels = 1) {
  return context.createBuffer(channels, Math.ceil(seconds * context.sampleRate), context.sampleRate)
}

function normalize(sample) {
  let peak = .0001
  for (let c = 0; c < sample.numberOfChannels; c++) {
    const data = sample.getChannelData(c)
    for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]))
  }
  for (let c = 0; c < sample.numberOfChannels; c++) {
    const data = sample.getChannelData(c)
    for (let i = 0; i < data.length; i++) data[i] *= .95 / peak
  }
  return sample
}

function room(context) {
  // The first reflections arrive from the side walls and the back of the pit.
  // Slightly different paths per ear give a wide tail with a centered attack.
  const impulse = buffer(context, 1.3, 2)
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c)
    const rate = impulse.sampleRate
    let low = 0
    for (let i = Math.floor(.034 * rate); i < data.length; i++) {
      low += .48 * (noise() - low)
      data[i] = low * .026 * Math.exp(-5.8 * i / rate)
    }
    for (const delay of [.012, .021, .043, .058, .092, .117]) {
      data[Math.floor((delay + random(0, .005)) * rate)] += .32 * Math.exp(-14 * delay)
    }
  }
  return impulse
}

function rumble(context) {
  const sample = buffer(context, 1.85)
  const data = sample.getChannelData(0), rate = sample.sampleRate
  const overlap = Math.floor(.08 * rate)
  let bass = 0, grain = 0, top = 0, pressure = 0
  const low = 1 - Math.exp(-2 * Math.PI * 135 / rate)
  const mid = 1 - Math.exp(-2 * Math.PI * 520 / rate)
  const high = 1 - Math.exp(-2 * Math.PI * 2800 / rate)
  for (let i = 0; i < data.length + overlap; i++) {
    const n = noise()
    bass += low * (n - bass)
    grain += mid * (n - grain)
    top += high * (n - top)
    pressure += .001 * (noise() - pressure)
    const load = 1 + 4 * pressure + .13 * Math.sin(i * 68 / rate)
    const value = (bass + .25 * (grain - bass) + .035 * (top - grain)) * load
    if (i < data.length) data[i] = value
    else {
      const j = i - data.length
      data[j] = value + (data[j] - value) * j / overlap
    }
  }
  return normalize(sample)
}

// Resonant body plus a short, noisy contact patch. A hard plastic pin has a
// brighter, shorter ring than the approach boards or the hollow gutter.
function knock(context, kind) {
  const rate = context.sampleRate, sample = buffer(context, .44)
  const data = sample.getChannelData(0)
  const modes = {
    board: [[75,1,.055],[128,.73,.044],[244,.25,.03],[689,.15,.014]],
    pin: [[335,.49,.035],[761,.57,.028],[1640,.84,.018],[2941,.65,.011],[4230,.34,.01]],
    gutter: [[159,.7,.065],[396,.63,.042],[615,.46,.037],[1280,.36,.032],[2740,.21,.022]]
  }[kind]
  const snap = kind === 'pin' ? 1.9 : kind === 'board' ? .35 : .95
  const times = kind === 'gutter' ? [0,.048,.107,.193] : [0,random(.007,.02)]
  for (const start of times) {
    const offset = Math.floor(start * rate), energy = start === 0 ? 1 : random(.17,.43)
    let filtered = 0
    for (let i = 0; i < .06 * rate; i++) {
      filtered += .6 * (noise() - filtered)
      data[i + offset] += filtered * energy * snap * Math.exp(-i / (.008 * rate))
    }
    for (const [frequency, gain, decay] of modes) {
      const w = 2 * Math.PI * frequency * random(.93, 1.07) / rate
      const r = Math.exp(-1 / (rate * decay)), coefficient = 2 * r * Math.cos(w)
      let current = 0, previous = -gain * energy * Math.sin(w)
      const length = Math.min(data.length - offset, 7 * decay * rate)
      for (let i = 0; i < length; i++) {
        const value = coefficient * current - r * r * previous
        data[offset + i] += value
        previous = current
        current = value
      }
    }
  }
  return normalize(sample)
}

function applause(context) {
  const sample = buffer(context, 2.3, 2), rate = sample.sampleRate
  const left = sample.getChannelData(0), right = sample.getChannelData(1)
  // Each spectator has their own position, pace, arrival and stopping time.
  for (let person = 0; person < 22; person++) {
    const pan = random(.1, .9), pace = random(.17, .29), length = random(1.05, 2.12)
    const pitch = random(.26, .78)
    for (let t = random(0, .27); t < length; t += pace * random(.8, 1.2)) {
      const start = Math.floor(t * rate)
      const gain = random(.4,1) * Math.min(1, (2.12 - t) * 2)
      let high = 0, low = 0
      for (let j = 0; j < .1 * rate; j++) {
        high += pitch * (noise() - high)
        low += .09 * (high - low)
        const tap = (high - low) * gain * Math.exp(-j / (.014 * rate))
        left[start + j] += tap * (1 - pan)
        right[start + j] += tap * pan
      }
    }
  }
  return normalize(sample)
}

export class LaneAudio {
  muted = false
  closed = false

  unlock() {
    if (this.closed) return
    try {
      if (!this.ctx) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
        if (!Audio) return
        const ctx = this.ctx = new Audio()
        const dry = this.dry = ctx.createGain(), output = this.output = ctx.createGain()
        const limiter = ctx.createDynamicsCompressor(), reflections = ctx.createConvolver()
        const highpass = ctx.createBiquadFilter()
        highpass.type = 'highpass'
        highpass.frequency.value = 38
        limiter.threshold.value = -13
        limiter.knee.value = 9
        limiter.ratio.value = 6
        limiter.attack.value = .002
        limiter.release.value = .17
        output.gain.value = this.muted ? 0 : .53
        dry.connect(highpass)
        reflections.normalize = false
        reflections.buffer = room(ctx)
        dry.connect(reflections).connect(highpass)
        highpass.connect(limiter).connect(output).connect(ctx.destination)
        this.samples = {
          roll: rumble(ctx), board: knock(ctx,'board'), gutter: knock(ctx,'gutter'),
          pins: Array.from({length: 6}, () => knock(ctx,'pin'))
        }
      }
      if (this.ctx.state !== 'running') this.ctx.resume()?.catch?.(() => {})
    } catch {
      // Some in-app browsers provide only a partial Web Audio implementation.
      this.close()
    }
  }

  mute(value) {
    this.muted = !!value
    if (!this.ctx) return
    this.output.gain.setTargetAtTime(this.muted ? 0 : .53, this.ctx.currentTime, .012)
  }

  play(sample, level, rate = 1, pan = 0, loop = false) {
    const ctx = this.ctx
    if (!ctx || this.muted || ctx.state === 'closed') return
    const source = ctx.createBufferSource(), volume = ctx.createGain()
    source.buffer = sample
    source.loop = loop
    source.playbackRate.value = rate
    volume.gain.value = unit(level)
    source.connect(volume)
    if (pan && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner()
      panner.pan.value = pan
      volume.connect(panner).connect(this.dry)
    } else volume.connect(this.dry)
    source.start()
    return {source, gain: volume.gain}
  }

  roll(power) {
    this.stop()
    if (!this.ctx || this.muted) return
    const p = unit(power)
    this.play(this.samples.board, .39 + .23 * p, .86 + .24 * p)
    this.rolling = this.play(this.samples.roll, .20 + .14 * p, .7 + .52 * p, 0, true)
    if (this.rolling) {
      const now = this.ctx.currentTime
      this.rolling.gain.setTargetAtTime(.11, now + .18, 1.8)
      this.rolling.source.playbackRate.setTargetAtTime(.64 + .50 * p, now, 2.2)
    }
  }

  hit({type, strength}) {
    if (!this.ctx) return
    if (this.muted) {
      if (type === 'ball') this.stop()
      return
    }
    const energy = Math.sqrt(unit(strength))
    if (type === 'gutter') {
      this.play(this.samples.gutter, .78 * energy, random(.9,1.1), random(-.35,.35))
      return
    }
    if (type === 'ball' && this.rolling) {
      this.stop()
      this.play(this.samples.board, .79 * energy, 1.45)
    }
    const pins = this.samples.pins
    this.play(pins[Math.floor(Math.random() * pins.length)], .77 * energy,
      random(.82,1.25), random(-.58,.58))
  }

  celebrate() {
    if (!this.ctx || this.muted) return
    this.samples.crowd ??= applause(this.ctx)
    this.play(this.samples.crowd, .59, random(.95,1.05))
  }

  stop() {
    if (!this.rolling) return
    const now = this.ctx.currentTime
    this.rolling.gain.cancelScheduledValues(now)
    this.rolling.gain.setTargetAtTime(0, now, .012)
    this.rolling.source.stop(now + .08)
    this.rolling = null
  }

  close() {
    this.closed = true
    this.stop()
    this.ctx?.close?.()?.catch?.(() => {})
    this.ctx = null
    this.samples = null
  }
}
