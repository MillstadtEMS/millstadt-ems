// Unequal firing pulses a half crank turn apart. All sound is synthesized
// locally using built-in Web Audio nodes, including the two exhaust chambers.
const clamp01 = (n) => Math.max(0, Math.min(1, Number(n) || 0));
export class Motor {
  start() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    if (this.ctx && this.ctx.state !== 'closed') {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const c = (this.ctx = new Audio({ latencyHint: 'interactive' }));
    const gain = (dest, value = 0) => {
      const n = c.createGain();
      n.gain.value = value;
      n.connect(dest);
      return n;
    };
    const filter = (dest, type, hz, q) => {
      const n = c.createBiquadFilter();
      n.type = type;
      n.frequency.value = hz;
      n.Q.value = q;
      n.connect(dest);
      return n;
    };
    const limit = c.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.knee.value = 8;
    limit.ratio.value = 5;
    limit.attack.value = 0.002;
    limit.release.value = 0.11;
    limit.connect(gain(c.destination, 0.62)); // headroom for the separate soundtrack
    this.master = gain(limit);
    this.load = gain(this.master);
    this.pipe = gain(this.load);
    const real = new Float32Array(47),
      imag = new Float32Array(47);
    for (let k = 1; k < 47; k++) {
      const amp = (1 + (k % 2 ? -0.74 : 0.74)) * Math.exp(-k * 0.059);
      real[k] = amp * Math.sin(k * 0.073);
      imag[k] = amp * Math.cos(k * 0.073);
    }
    const motor = (this.engine = c.createOscillator());
    this.waves = [
      c.createPeriodicWave(real, imag),
      ...[0.125, 0.069].map((decay, i) => {
        const harmonics = Float32Array.from(imag, (_, n) =>
          n === 0
            ? 0
            : (i ? 1 + 0.24 * Math.sin(n * 0.72) : 1 + 0.7 * Math.cos(n * 1.75)) * Math.exp(-n * decay),
        );
        return c.createPeriodicWave(new Float32Array(47), harmonics);
      }),
    ];
    this.select(this.index || 0);
    motor.frequency.value = 1600 / 60;
    motor.connect(gain(this.load, 0.76));
    motor.connect(filter(gain(this.load, 1.16), 'bandpass', 315, 1.95));
    motor.connect(filter(this.pipe, 'bandpass', 1170, 4.3));
    motor.connect(filter(this.pipe, 'bandpass', 1230, 4.55));
    motor.connect(filter(gain(this.pipe, 0.61), 'bandpass', 2620, 2.4));
    const wobble = (this.wobble = c.createOscillator());
    wobble.frequency.value = 12.7;
    wobble.connect(gain(motor.detune, 10));
    const noise = (this.noise = c.createBufferSource());
    noise.buffer = c.createBuffer(1, Math.floor(c.sampleRate * 2.7), c.sampleRate);
    let r = 23155;
    const values = noise.buffer.getChannelData(0);
    for (let i = 0; i < values.length; i++) {
      r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
      values[i] = r / 2147483648 - 1;
    }
    noise.loop = true;
    noise.connect(filter(gain(motor.detune, 125), 'lowpass', 39, 0.7));
    const layer = (kind, hz, q) => {
      const output = gain(this.master);
      noise.connect(filter(output, kind, hz, q));
      return output;
    };
    this.wind = layer('lowpass', 470, 0.7);
    this.gravel = layer('bandpass', 1850, 0.85);
    this.skid = layer('bandpass', 3960, 1.3);
    this.thud = layer('bandpass', 82, 6.3);
    this.landing = 0;
    this.contact = true;
    // A passing opponent moves across the stereo field and fades out with distance.
    this.rain = layer('highpass', 2500, 0.36);
    this.traffic = Array.from({ length: 3 }, (_, idx) => {
      const pan = c.createStereoPanner?.();
      if (pan) pan.connect(this.master);
      const level = gain(pan || this.master);
      const source = c.createOscillator();
      source.setPeriodicWave(c.createPeriodicWave(real, imag));
      source.connect(filter(level, 'lowpass', 920 + idx * 150, 0.75));
      source.start();
      return { source, pan, level };
    });
    motor.start();
    noise.start();
    wobble.start();
    if (c.state === 'suspended') c.resume().catch(() => {});
  }
  select(index) {
    this.index = index;
    if (this.waves) this.engine.setPeriodicWave(this.waves[index]);
  }
  tick(dt, rpm, gas, speedMS, grounded, impact, slide, boost, muted) {
    if (!this.ctx || this.ctx.state === 'closed') return;
    const now = this.ctx.currentTime;
    const set = (param, value, lag = 0.025) => param.setTargetAtTime(value, now, lag);
    const hz = Math.min(11500, Math.max(1200, Number(rpm) || 1600)) / 60;
    const throttle = clamp01(gas),
      speed = clamp01(speedMS / 39);
    const hit = clamp01(impact),
      tires = grounded ? speed : 0;
    const band = clamp01((hz - 98) / 26);
    this.landing = Math.max(
      hit,
      grounded && !this.contact ? 0.42 : 0,
      this.landing * Math.exp(-Math.max(0, Number(dt) || 0) * 13),
    );
    this.contact = grounded;
    set(this.master.gain, muted ? 0 : 0.8, 0.009);
    set(this.engine.frequency, hz * [1, 0.44, 1.13][this.index], this.index === 1 ? 0.05 : 0.019);
    set(this.load.gain, 0.37 + 0.33 * throttle + 0.1 * band + 0.08 * clamp01(boost));
    set(this.pipe.gain, (0.34 + 0.34 * throttle + 0.85 * band) * [1, 0.27, 0.81][this.index]);
    set(this.wind.gain, speed * speed * 0.8);
    set(this.gravel.gain, 0.16 * tires + 0.32 * this.landing, 0.009);
    set(this.skid.gain, 0.37 * tires * clamp01(Math.abs(slide)));
    set(this.thud.gain, this.landing * 4.2, 0.006);
  }
  field(r, bots, wet, length) {
    if (!this.ctx || this.ctx.state === 'closed') return;
    const now = this.ctx.currentTime;
    this.rain.gain.setTargetAtTime(wet ? 0.049 : 0, now, 0.1);
    this.traffic.forEach(({ source, pan, level }, i) => {
      const rival = bots?.[i];
      if (!rival || rival.retired) {
        level.gain.setTargetAtTime(0, now, 0.05);
        return;
      }
      let dx = rival.s - r.s;
      dx -= Math.round(dx / length) * length;
      const side = rival.d - r.d,
        dist = Math.hypot(dx, side, rival.z - r.z);
      const offset = ((rival.speed - r.speed) * dx) / (1 + dist);
      source.frequency.setTargetAtTime(
        ((rival.rpm / 60) * (1.02 + i * 0.015) * 340) / (340 + offset),
        now,
        0.04,
      );
      level.gain.setTargetAtTime(0.21 / (1 + 0.042 * dist * dist), now, 0.035);
      pan?.pan.setTargetAtTime(Math.tanh(side * 0.56), now, 0.055);
    });
  }
  signal(go = false) {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    const now = c.currentTime,
      osc = c.createOscillator(),
      gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.value = go ? 1120 : 590;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.23, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (go ? 0.5 : 0.22));
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(now + 0.55);
  }
  stop() {
    const c = this.ctx;
    if (!c) return;
    this.ctx = null;
    this.master.gain.setTargetAtTime(0, c.currentTime, 0.005);
    setTimeout(() => {
      if (c.state !== 'closed') c.close().catch(() => {});
    }, 35);
  }
}
