// Original four-part score. Each course changes key, tempo, syncopation and lead.
// Each melody triple is [sixteenth, pitch from tonic, length in sixteenths].
const tune = [
  [
    [0, 7, 1],
    [3, 9, 2],
    [6, 12, 2],
    [9, 16, 3],
    [13, 14, 1],
    [14, 12, 1],
  ],
  [
    [0, 9, 4],
    [6, 4, 2],
    [10, 7, 1],
    [11, 9, 2],
    [14, 12, 1],
  ],
  [
    [0, 16, 3],
    [4, 17, 1],
    [6, 16, 2],
    [9, 12, 3],
    [13, 9, 2],
  ],
  [
    [0, 7, 3],
    [5, 11, 1],
    [6, 14, 4],
    [12, 9, 1],
    [14, 11, 1],
  ],
  [
    [0, 12, 1],
    [3, 14, 2],
    [6, 16, 2],
    [9, 19, 3],
    [13, 16, 1],
    [14, 14, 1],
  ],
  [
    [0, 12, 4],
    [6, 9, 2],
    [10, 12, 2],
    [14, 9, 1],
  ],
  [
    [0, 5, 2],
    [3, 9, 1],
    [6, 14, 2],
    [8, 12, 2],
    [11, 9, 1],
    [13, 5, 2],
  ],
  [
    [0, 7, 5],
    [7, 9, 1],
    [9, 11, 3],
    [14, 7, 1],
  ],
  [
    [0, 9, 2],
    [3, 12, 2],
    [6, 16, 6],
    [14, 19, 1],
  ],
  [
    [0, 16, 2],
    [3, 14, 2],
    [6, 11, 5],
    [12, 7, 1],
    [14, 11, 1],
  ],
  [
    [0, 12, 3],
    [4, 9, 1],
    [6, 12, 2],
    [9, 16, 4],
  ],
  [
    [0, 19, 4],
    [6, 16, 1],
    [8, 14, 1],
    [10, 12, 3],
  ],
  [
    [0, 9, 1],
    [2, 14, 2],
    [5, 17, 2],
    [8, 21, 3],
    [14, 17, 1],
  ],
  [
    [0, 16, 2],
    [3, 14, 2],
    [6, 11, 2],
    [9, 7, 3],
    [14, 11, 1],
  ],
  [
    [0, 12, 2],
    [3, 9, 1],
    [5, 12, 2],
    [8, 17, 3],
    [12, 16, 2],
  ],
  [
    [0, 14, 4],
    [6, 11, 2],
    [9, 7, 1],
    [11, 9, 1],
    [13, 11, 2],
  ],
];
// Bass and upper chord voicings, relative to each course's key.
const I = [0, 0, 4, 7, 9],
  ii = [2, 0, 5, 9, 14],
  iii = [4, 2, 7, 11, 16];
const IV = [5, 0, 4, 9, 14],
  V = [7, -1, 2, 5, 9],
  vi = [-3, 0, 4, 7, 12];
const chords = [I, vi, IV, V, I, IV, ii, V, vi, iii, IV, I, ii, iii, IV, V];
const styles = [
  // tempo, tonic, lead instrument, bass hits, guitar chops
  [143, 60, 'horn', [0, 3, 6, 8, 11, 14], [2, 6, 10, 14]],
  [151, 57, 'reed', [0, 2, 5, 8, 10, 13, 15], [3, 7, 10, 14]],
  [138, 62, 'keys', [0, 3, 7, 10, 12, 14], [2, 5, 9, 14]],
  [146, 58, 'horn', [0, 3, 6, 7, 10, 14], [2, 6, 9, 12, 15]],
  [155, 64, 'reed', [0, 2, 4, 6, 8, 11, 13, 14], [2, 6, 10, 14]],
];
const partials = {
  horn: [1, 0.62, 0.33, 0.24, 0.13, 0.11, 0.06, 0.035, 0.02],
  reed: [1, 0.11, 0.37, 0.04, 0.2, 0.03, 0.09, 0.01, 0.05],
  keys: [1, 0.26, 0.09, 0.025, 0.04, 0.01, 0.018],
  bass: [1, 0.54, 0.28, 0.16, 0.095, 0.08, 0.06, 0.03, 0.01],
  motor: [0.42, 0.84, 0.21, 0.31, 0.13, 0.1, 0.07, 0.03, 0.055, 0.025, 0.01, 0.02],
};
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
const target = (param, value, t, tau = 0.035) => param.setTargetAtTime(value, t, tau);
function gain(ctx, dest, level) {
  const out = ctx.createGain();
  out.gain.value = level;
  out.connect(dest);
  return out;
}
function pan(ctx, dest, x) {
  if (!x || !ctx.createStereoPanner) return dest;
  const node = ctx.createStereoPanner();
  node.pan.value = x;
  node.connect(dest);
  return node;
}

// Generate one short drum kit at initialization rather than building filter
// graphs for every drum hit. The noise loop doubles as road and tire texture.
function kit(ctx) {
  const sample = (length, fn) => {
    const n = Math.ceil(length * ctx.sampleRate);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const x = buf.getChannelData(0);
    let prev = 0,
      prev2 = 0;
    for (let i = 0; i < n; i++) {
      const noise = Math.random() * 2 - 1;
      x[i] = fn(i / ctx.sampleRate, noise, prev, prev2) * Math.min(1, (n - i) / 128);
      prev2 = prev;
      prev = noise;
    }
    return buf;
  };
  const sin = Math.sin,
    exp = Math.exp,
    tau = 2 * Math.PI;
  return {
    noise: sample(1.3, (_, r) => r),
    kick: sample(
      0.34,
      (t, r) => sin(tau * (54 * t + 2.35 * (1 - exp(-51 * t)))) * exp(-13 * t) + r * 0.27 * exp(-350 * t),
    ),
    snare: sample(
      0.21,
      (t, r, p) =>
        0.45 * sin(tau * (172 * t + 0.5 * (1 - exp(-75 * t)))) * exp(-35 * t) +
        (r - 0.39 * p) * 0.64 * exp(-19 * t) * (0.83 + 0.17 * Math.cos(410 * t)),
    ),
    hat: sample(0.19, (t, r, p, q) => (r - 2 * p + q) * 0.28 * exp(-28 * t)),
    rim: sample(0.1, (t, r) => (0.32 * sin(tau * 480 * t) + 0.32 * sin(tau * 820 * t) + 0.26 * r) * exp(-64 * t)),
  };
}

export class Sound {
  constructor() {
    this.state = 'off';
    this.course = 0;
    this.musicOn = true;
    this.muted = false;
    this.speed = 0;
    this.lastFx = {};
    this.visibility = () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.ctx.suspend().catch(() => {});
      } else {
        this.unlock();
      }
    };
  }

  // Call synchronously from a click, touch or keyboard event, including on iOS.
  unlock() {
    if (this.unavailable || globalThis.document?.hidden) return;
    try {
      if (!this.ctx) {
        const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Context) {
          this.unavailable = true;
          return;
        }
        const c = (this.ctx = new Context());
        if (c.state !== 'running') c.resume().catch(() => {});
        const limiter = c.createDynamicsCompressor();
        limiter.threshold.value = -12;
        limiter.knee.value = 8;
        limiter.ratio.value = 5;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.15;
        // Catch instantaneous transients (several pickups at once) that
        // make it through the compressor's attack. Leave the mix below .7 alone.
        const ceiling = c.createWaveShaper();
        ceiling.curve = Float32Array.from({ length: 2049 }, (_, i) => {
          const v = i / 1024 - 1;
          return Math.abs(v) <= 0.7 ? v : Math.sign(v) * (0.7 + 0.24 * Math.tanh((Math.abs(v) - 0.7) / 0.24));
        });
        limiter.connect(ceiling);
        ceiling.connect(c.destination);
        this.master = gain(c, limiter, this.muted ? 0 : 0.82);
        this.fx = gain(c, this.master, 1);
        this.waves = {};
        for (const [name, amps] of Object.entries(partials)) {
          this.waves[name] = c.createPeriodicWave(
            new Float32Array(amps.length + 1),
            Float32Array.from([0, ...amps]),
          );
        }
        this.kit = kit(c);
        this._start();
        globalThis.document?.addEventListener('visibilitychange', this.visibility);
      } else if (this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Audio is optional, e.g. the browser disallowed creating a context.
      this.unavailable = true;
      this.dispose();
    }
  }

  _note(out, t, voice, freq, duration, volume, slide = freq, attack = 0.006, hold = 0.48, bend = duration * 0.84) {
    const c = this.ctx,
      osc = c.createOscillator(),
      env = gain(c, out, 0);
    if (this.waves[voice]) osc.setPeriodicWave(this.waves[voice]);
    else osc.type = voice;
    osc.frequency.setValueAtTime(freq, t);
    if (slide !== freq) osc.frequency.exponentialRampToValueAtTime(slide, t + bend);
    const a = env.gain;
    a.setValueAtTime(0, t);
    a.linearRampToValueAtTime(volume, t + attack);
    a.exponentialRampToValueAtTime(volume * hold, t + duration * 0.62);
    a.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  _drum(out, t, id, level, rate = 1) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.kit[id];
    src.playbackRate.value = rate;
    src.connect(gain(this.ctx, out, level));
    src.start(t);
  }

  _hiss(out, t, duration, from, to, level) {
    const c = this.ctx,
      src = c.createBufferSource(),
      filter = c.createBiquadFilter();
    const env = gain(c, out, 0);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + duration);
    filter.Q.value = 0.82;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + duration * 0.17);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.buffer = this.kit.noise;
    src.connect(filter);
    filter.connect(env);
    src.start(t);
    src.stop(t + duration + 0.01);
  }

  _start() {
    if (!this.ctx) return;
    const c = this.ctx,
      t = c.currentTime,
      race = this.state === 'race';
    this._stopScore();
    if (!race || this.muted) this._stopMotor();
    if (this.muted || !['menu', 'race', 'results'].includes(this.state)) return;
    if (race && !this.motor) this._motor();
    if (!this.musicOn) return;
    const [tempo, key, voice, bass, chops] = styles[this.course];
    const step = 15 / (race ? tempo : this.state === 'results' ? 126 : 109);
    const bus = gain(c, this.master, race ? 0.65 : 0.55);
    const lead = pan(c, bus, -0.09),
      delay = c.createDelay();
    delay.delayTime.value = 3 * step;
    lead.connect(delay);
    delay.connect(gain(c, pan(c, bus, 0.42), 0.18));
    this.score = {
      step,
      key,
      voice,
      bass,
      chops,
      race,
      bus,
      lead,
      left: pan(c, bus, -0.42),
      right: pan(c, bus, 0.4),
      time: t + (this.state === 'results' ? 1.2 : 0.05),
      tick: 0,
    };
    this._schedule();
    this.timer = setInterval(() => this._schedule(), 50);
  }

  _schedule() {
    const s = this.score;
    if (!s || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    // Skip stale ticks after a long frame instead of playing them in a burst.
    if (s.time < now) {
      const jump = Math.ceil((now - s.time) / s.step);
      s.tick += jump;
      s.time += jump * s.step;
    }
    while (s.time < now + 0.2) {
      const swing = s.tick % 2 ? (s.race ? 0.075 : 0.16) * s.step : 0;
      this._beat(s, s.time + swing, s.tick++);
      s.time += s.step;
    }
  }

  _beat(s, t, tick) {
    const { bus, left, right, step, key, voice, bass, chops, race } = s;
    const n = tick % 16,
      bar = Math.floor(tick / 16) % 16;
    const round = Math.floor(tick / 256) % 3;
    const chord = chords[bar],
      fill = bar % 4 === 3;
    const breakDown = round === 1 && bar < 4;
    const punch = race && !breakDown;
    if (n === 0 || n === 8 || (punch && (n === 6 || n === (bar % 2 ? 14 : 11)))) {
      this._drum(bus, t, 'kick', n % 4 ? 0.24 : 0.37);
    }
    if (n === 4 || n === 12) this._drum(bus, t + 0.006, 'snare', punch ? 0.26 : 0.2);
    if (fill && n > 12) this._drum(left, t, 'snare', n === 15 ? 0.18 : 0.1, 1.2 - (n - 13) * 0.19);
    if (n % 2 === 0 || (punch && this.speed > 17 && n % 4 === 3)) {
      this._drum(right, t, 'hat', n % 4 === 2 ? 0.14 : n % 2 ? 0.042 : 0.079, n === 14 ? 0.66 : 1.35);
    }
    if ((punch && (n === 3 || n === 10)) || (!race && n === 6))
      this._drum(left, t, 'rim', 0.115, bar % 2 ? 0.96 : 1.19);
    if (bass.includes(n)) {
      const root = key + chord[0] - 24;
      const next = key + chords[(bar + 1) % 16][0] - 24;
      const pitch = n >= 14 ? next - 1 : root + ([3, 6, 10, 11].includes(n) ? 12 : n === 7 || n === 13 ? 7 : 0);
      const len = (bass[bass.indexOf(n) + 1] ?? 16) - n;
      this._note(bus, t, 'bass', hz(pitch), step * Math.min(2.4, len), 0.22, hz(pitch), 0.004, 0.41);
    }
    if (chops.includes(n)) {
      for (let i = 1; i <= 4; i++) {
        const pitch = key + chord[i];
        this._note(
          i % 2 ? left : right,
          t + i * 0.002,
          punch ? 'reed' : 'keys',
          hz(pitch),
          step * (punch ? 1.28 : 1.7),
          0.055,
          hz(pitch),
          0.004,
          0.21,
        );
      }
    }
    const hit = tune[bar].find(([start]) => start === n);
    if (hit && !breakDown && (race || bar % 4 < 3)) {
      const [, note, length] = hit;
      const pitch = key + note - (race ? 0 : 12);
      const len = step * (length + 0.36);
      const f = hz(pitch);
      const solo = race ? (round === 2 ? 'keys' : voice) : 'keys';
      this._note(s.lead, t, solo, f * 0.985, len, 0.113, f, 0.012, solo === 'keys' ? 0.26 : 0.62, 0.035);
      if (punch && length >= 2) {
        const third = [0, 2, 5, 7].includes(note % 12) ? 3 : 4;
        const low = hz(pitch - third);
        this._note(right, t + 0.01, 'keys', low, len, 0.062, low, 0.012, 0.48);
      }
    }
    if (breakDown || (fill && n >= 10 && n % 2 === 0)) {
      const f = hz(key + chord[1 + (Math.floor(n / 2) % 4)] + 12);
      if (n % 2 === 0) this._note(s.lead, t, 'keys', f, step * 2.4, 0.071, f, 0.004, 0.24);
    }
  }

  _stopScore() {
    clearInterval(this.timer);
    if (this.score) target(this.score.bus.gain, 0, this.ctx.currentTime, 0.024);
    this.score = null;
  }

  _motor() {
    const c = this.ctx,
      mix = gain(c, this.master, 0);
    const voice = c.createOscillator(),
      gravel = c.createBufferSource();
    voice.setPeriodicWave(this.waves.motor);
    voice.frequency.value = 42;
    const throttle = gain(c, mix, 0.019);
    voice.connect(throttle);
    const skid = pan(c, mix, 0.01);
    const noise = (type, freq, q, out = mix) => {
      const f = c.createBiquadFilter(),
        env = gain(c, out, 0);
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      gravel.connect(f);
      f.connect(env);
      return { freq: f.frequency, vol: env.gain };
    };
    const road = noise('lowpass', 240, 0.45);
    const tires = noise('bandpass', 1030, 10, skid);
    const air = noise('bandpass', 1500, 0.48);
    gravel.buffer = this.kit.noise;
    gravel.loop = true;
    gravel.start();
    voice.start();
    target(mix.gain, 1, c.currentTime, 0.1);
    this.motor = { mix, voice, gravel, throttle, road, tires, air, skid, last: -1 };
  }

  _stopMotor() {
    const m = this.motor;
    if (!m) return;
    const t = this.ctx.currentTime;
    target(m.mix.gain, 0, t, 0.02);
    m.voice.stop(t + 0.14);
    m.gravel.stop(t + 0.14);
    this.motor = null;
  }

  drive(speed, drifting, boosting, steer = 0) {
    this.speed = Number.isFinite(speed) ? Math.abs(speed) : 0;
    const m = this.motor;
    if (!m) return;
    const t = this.ctx.currentTime;
    if (t - m.last < 0.024) return;
    m.last = t;
    const v = clamp(this.speed / 34),
      turn = clamp(Math.abs(steer) || 0);
    const rpm = 42 + v * 74 + ((v * 3.6) % 1) * 23 + Math.sin(t * 16) * 1.1;
    target(m.voice.frequency, boosting ? rpm * 1.17 : rpm, t, 0.06);
    target(m.throttle.gain, 0.026 + 0.044 * v + (boosting ? 0.019 : 0), t);
    target(m.road.freq, 180 + v * 710, t);
    target(m.road.vol, v * 0.089, t);
    target(m.tires.freq, 1050 + Math.sin(27 * t) * 66 - turn * 211, t);
    target(m.tires.vol, drifting ? clamp(v * 3) * 0.34 : 0, t);
    if (m.skid.pan) target(m.skid.pan, clamp(-steer * 0.44 || 0, -0.44, 0.44), t);
    target(m.air.vol, boosting ? 0.176 : 0, t);
  }

  effect(id) {
    const c = this.ctx;
    if (!c || this.muted || globalThis.document?.hidden) return;
    if (c.state === 'suspended') this.unlock();
    const t = c.currentTime + 0.005;
    if (t - this.lastFx[id] < 0.055) return;
    this.lastFx[id] = t;
    const out = this.fx,
      key = styles[this.course][1];
    const sweep = (a, b, len, vol, wave = 'keys', delay = 0) => this._note(out, t + delay, wave, a, len, vol, b);
    const hiss = (len, a, b, vol) => this._hiss(out, t, len, a, b, vol);
    const chime = (notes, spacing, voice = 'keys', len = 0.24, vol = 0.19) => {
      notes.forEach((pitch, i) => {
        const f = hz(key + pitch);
        this._note(pan(c, out, i % 2 ? 0.2 : -0.2), t + i * spacing, voice, f, len, vol, f, 0.005, 0.24);
      });
    };
    switch (id) {
      case 'select':
        sweep(530, 775, 0.075, 0.13);
        break;
      case 'confirm':
        chime([4, 12, 19], 0.052);
        break;
      case 'count':
        sweep(494, 494, 0.158, 0.29, 'reed');
        this._drum(out, t, 'kick', 0.18);
        break;
      case 'go':
        sweep(988, 988, 0.36, 0.23, 'reed');
        chime([0, 7, 12, 16], 0.04, 'horn', 0.28, 0.11);
        this._drum(out, t, 'kick', 0.42);
        break;
      case 'pickup':
        chime([16, 23, 28], 0.058, 'keys', 0.24, 0.16);
        break;
      case 'boost':
        hiss(0.67, 340, 6300, 0.54);
        sweep(62, 570, 0.42, 0.19, 'reed');
        sweep(145, 1350, 0.33, 0.087, 'keys', 0.045);
        break;
      case 'cone':
        this._drum(out, t, 'rim', 0.37, 0.67);
        sweep(325, 98, 0.19, 0.19);
        break;
      case 'hit':
        hiss(0.32, 1840, 230, 0.73);
        sweep(153, 46, 0.26, 0.34, 'bass');
        this._drum(out, t, 'snare', 0.35, 0.72);
        break;
      case 'shield':
        chime([7, 14, 19, 23, 26], 0.043, 'keys', 0.42, 0.118);
        hiss(0.46, 1000, 5400, 0.18);
        break;
      case 'pulse':
        sweep(860, 110, 0.26, 0.2, 'reed');
        sweep(1290, 165, 0.26, 0.12, 'keys', 0.05);
        hiss(0.34, 3300, 320, 0.33);
        break;
      case 'drift':
        sweep(420, 1240, 0.18, 0.135);
        hiss(0.28, 1120, 5300, 0.28);
        break;
      case 'lap':
        chime([7, 12, 16, 19], 0.083, 'horn', 0.24, 0.155);
        break;
      case 'finish':
        chime([4, 7, 12, 7, 16], 0.102, 'horn', 0.37, 0.158);
        this._drum(out, t, 'kick', 0.36);
        break;
      case 'win':
        chime([0, 4, 7, 12, 16, 14, 16, 19], 0.105, 'horn', 0.32, 0.18);
        chime([-12, 0, -5, 7], 0.21, 'bass', 0.26, 0.18);
        for (const note of [0, 4, 7, 12]) sweep(hz(key + note), hz(key + note), 0.56, 0.1, 'horn', 0.735);
        this._drum(out, t + 0.735, 'kick', 0.4);
        hiss(1.15, 6900, 1800, 0.26);
        break;
    }
  }

  mode(state, courseIndex = 0) {
    const course = clamp(Math.floor(+courseIndex || 0), 0, styles.length - 1);
    if (state === this.state && course === this.course) return;
    this.state = state;
    this.course = course;
    if (state !== 'race') this.speed = 0;
    this._start();
  }

  mute(muted) {
    if (this.muted === !!muted) return;
    this.muted = !!muted;
    if (this.ctx) target(this.master.gain, this.muted ? 0 : 0.82, this.ctx.currentTime, 0.012);
    this._start();
  }

  music(enabled) {
    if (this.musicOn === !!enabled) return;
    this.musicOn = !!enabled;
    if (this.musicOn) this._start();
    else this._stopScore();
  }

  dispose() {
    if (!this.ctx) return;
    globalThis.document?.removeEventListener('visibilitychange', this.visibility);
    this._stopScore();
    this._stopMotor();
    this.ctx.close().catch(() => {});
    this.ctx = null;
    this.lastFx = {};
  }
}
