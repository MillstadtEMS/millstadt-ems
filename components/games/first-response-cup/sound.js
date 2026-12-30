// Synthesised engine, exhaust, tire scrub, contact noise and start signals.
export class Sound {
  unlock() {
    if (this.muted) return;
    try {
      if (!this.ctx) {
        const a = (this.ctx = new AudioContext());
        this.out = a.createGain();
        this.out.gain.value = 0.3;
        this.out.connect(a.destination);
        this.engine = a.createGain();
        this.engine.gain.value = 0;
        this.engine.connect(this.out);
        const low = a.createBiquadFilter();
        low.frequency.value = 440;
        low.Q.value = 0.45;
        low.connect(this.engine);
        this.motor = [1, 2, 3.015].map((n, i) => {
          const o = a.createOscillator();
          o.type = i ? "triangle" : "sawtooth";
          o.connect(low);
          o.start();
          return o;
        });
        const buffer = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
          data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const noise = a.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        this.grit = a.createGain();
        this.grit.gain.value = 0;
        const f = a.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = 1300;
        noise.connect(f);
        f.connect(this.grit);
        this.grit.connect(this.out);
        noise.start();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    } catch {
      this.close();
    }
  }
  beep(freq, duration = 0.12) {
    if (!this.ctx || this.muted) return;
    const a = this.ctx,
      o = a.createOscillator(),
      g = a.createGain(),
      t = a.currentTime;
    o.frequency.value = freq;
    o.connect(g);
    g.connect(this.out);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    o.start();
    o.stop(t + duration);
  }
  update(c, gas, hit) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const rev = 27 + c.v * 1.94 - 11 * gear(c.v) + gas * 8;
    this.motor.forEach((o, i) => o.frequency.setTargetAtTime(rev * [1, 2.01, 3.016][i], t, 0.045));
    this.engine.gain.setTargetAtTime(0.13 + 0.08 * gas + 0.035 * c.draft, t, 0.04);
    this.grit.gain.setTargetAtTime(0.035 + c.v * 0.0025 + 0.38 * c.slip + hit * 2, t, 0.023);
    if (hit > 0.55 && !this.impact) this.beep(66, 0.18);
    this.impact = hit > 0.5;
  }
  quiet() {
    if (!this.ctx) return;
    for (const g of [this.grit, this.engine]) g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.018);
  }
  close() {
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}
export const gear = (v) => 1 + [13, 24, 35, 47, 57].filter((n) => v > n).length;
