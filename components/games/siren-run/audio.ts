// Each cue is a short stack of struck notes, pitch bends and brushed impacts.
// Render once per sound, so timing stays steady even on a busy frame.
type Note = [delay: number, duration: number, hz: number, endHz: number, level: number, grit?: number];
const score = {
  go: [
    [0, 0.19, 330, 660, 0.14],
    [0.11, 0.2, 660, 440, 0.12],
    [0.23, 0.31, 880, 880, 0.12],
  ],
  star: [
    [0, 0.085, 880, 880, 0.115],
    [0.04, 0.17, 1320, 1320, 0.095],
  ],
  fuel: [
    [0, 0.15, 220, 330, 0.16],
    [0.07, 0.17, 330, 440, 0.13],
    [0.15, 0.25, 660, 660, 0.12],
  ],
  jump: [
    [0, 0.23, 84, 370, 0.17, 0.18],
    [0.05, 0.28, 210, 880, 0.075],
  ],
  land: [
    [0, 0.16, 142, 48, 0.26, 0.35],
    [0.046, 0.09, 197, 120, 0.1, 0.7],
  ],
  bonus: [
    [0, 0.14, 554, 554, 0.13],
    [0.06, 0.16, 660, 660, 0.12],
    [0.12, 0.25, 880, 880, 0.12],
  ],
  flip: [
    [0, 0.12, 660, 880, 0.1],
    [0.08, 0.15, 990, 990, 0.1],
    [0.16, 0.23, 1320, 1320, 0.1],
    [0.24, 0.29, 1760, 1760, 0.075],
  ],
  upgrade: [
    [0, 0.1, 210, 95, 0.18, 0.8],
    [0.08, 0.2, 440, 440, 0.15],
    [0.16, 0.27, 554, 554, 0.14],
    [0.23, 0.33, 880, 880, 0.13],
  ],
  crash: [
    [0, 0.36, 186, 42, 0.32, 0.75],
    [0.08, 0.24, 390, 95, 0.18, 1.2],
    [0.21, 0.32, 130, 54, 0.19, 0.65],
  ],
  empty: [
    [0, 0.23, 330, 247, 0.15],
    [0.16, 0.21, 247, 165, 0.15],
    [0.28, 0.32, 165, 93, 0.18, 0.2],
  ],
  best: [
    [0, 0.21, 440, 440, 0.13],
    [0.09, 0.21, 554, 554, 0.13],
    [0.18, 0.18, 660, 660, 0.11],
    [0.32, 0.45, 880, 880, 0.12],
    [0.32, 0.52, 440, 440, 0.12],
    [0.39, 0.39, 1320, 1320, 0.065],
  ],
  click: [[0, 0.067, 580, 310, 0.11, 0.14]],
  low: [
    [0, 0.12, 494, 494, 0.1],
    [0.16, 0.15, 370, 370, 0.1],
  ],
} satisfies Record<string, Note[]>;
type Cue = keyof typeof score;
type Sample = Cue | "motor" | "road";
const rate = 24000;
const tau = Math.PI * 2;

function render(ctx: AudioContext, name: Sample) {
  const notes: Note[] = name === "motor" || name === "road" ? [] : score[name];
  const length = notes.length ? Math.max(...notes.map(([at, duration]) => at + duration)) : 1;
  const buffer = ctx.createBuffer(1, Math.ceil(length * rate), rate);
  const data = buffer.getChannelData(0);
  let dust = 0;
  const grit = () => (dust = dust * 0.81 + (Math.random() - 0.5) * 0.38);
  if (!notes.length) {
    for (let i = 0; i < data.length; i++) {
      const t = (tau * i) / rate;
      // Taper the nonperiodic texture for a millisecond at the loop seam.
      const texture = grit() * Math.min(1, i / 24, (data.length - 1 - i) / 24);
      if (name === "road") {
        data[i] = texture;
        continue;
      }
      // Eight uneven exhaust pulses per cycle. Whole cycles in one second
      // keep the loop smooth as its playback rate follows engine speed.
      const cycle = 12 * t + 0.014 * Math.sin(7 * t) + 0.007 * Math.sin(29 * t);
      const p = 8 * cycle + 0.24 * Math.sin(3 * cycle);
      const pulse =
        0.55 * Math.sin(p) +
        0.24 * Math.sin(2 * p) +
        0.13 * Math.sin(3 * p) +
        0.09 * Math.sin(5 * p) +
        0.17 * Math.sin(4 * cycle) +
        0.21 * Math.sin(11 * cycle);
      data[i] = pulse * (0.72 + 0.16 * Math.sin(cycle) + 0.41 * texture);
    }
  }
  for (const [at, duration, hz, endHz, level, noise = 0] of notes) {
    let phase = 0;
    const start = Math.round(at * rate);
    const count = Math.min(data.length - start, Math.round(duration * rate));
    for (let j = 0; j < count; j++) {
      const t = j / rate;
      const tail = (1 - t / duration) ** 2;
      phase += (tau * (endHz + (hz - endHz) * tail)) / rate;
      const tone = Math.sin(phase) + 0.26 * Math.sin(phase * 2.01) + tail * 0.11 * Math.sin(phase * 4.07);
      data[start + j] += level * Math.min(1, t * 280) * tail * (tone + noise * grit());
    }
  }
  return buffer;
}

type Loop = { source: AudioBufferSourceNode; gain: GainNode };
const ratios = [20, 13, 9, 7];
const shifts = [5.6, 9, 13.5];

export class Sound {
  private ctx?: AudioContext;
  private samples = new Map<Sample, AudioBuffer>();
  private motor?: Loop;
  private road?: Loop;
  private muted = false;
  private gear = 0;
  private streak = 0;
  private last: Partial<Record<Cue, number>> = {};
  private pending?: Cue;

  // Only a user gesture can reliably open or resume audio on phones.
  unlock() {
    if (this.muted || this.ctx?.state === "running" || typeof window === "undefined") return;
    try {
      if (!this.ctx || this.ctx.state === "closed") {
        if (this.ctx) this.dispose();
        const Context =
          window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Context) return;
        this.ctx = new Context();
      }
      const ctx = this.ctx;
      if (ctx.state !== "running") {
        const request = Date.now();
        this.pending = undefined;
        void ctx
          .resume()
          .then(() => {
            if (ctx !== this.ctx || ctx.state !== "running") return;
            // A phone may resume just after the first tap. Keep its cue, but
            // never replay old pickups after a long browser interruption.
            if (this.pending && Date.now() - request < 350) this.play(this.pending);
            this.pending = undefined;
          })
          .catch(() => {});
      }
    } catch {
      this.dispose();
    }
  }

  setMuted(value: boolean) {
    if (this.muted === value) return;
    this.muted = value;
    if (value) this.dispose();
    else this.unlock();
  }

  private source(ctx: AudioContext, name: Sample) {
    const clip = this.samples.get(name) ?? render(ctx, name);
    this.samples.set(name, clip);
    const source = ctx.createBufferSource();
    source.buffer = clip;
    return source;
  }

  private loop(ctx: AudioContext, name: "motor" | "road") {
    const source = this.source(ctx, name);
    const gain = ctx.createGain();
    source.loop = true;
    gain.gain.value = 0;
    source.connect(gain).connect(ctx.destination);
    source.start();
    return { source, gain };
  }

  drive(speed: number, gas: number, brake: number, grounded: boolean) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const motor = (this.motor ??= this.loop(ctx, "motor"));
    const road = (this.road ??= this.loop(ctx, "road"));
    const now = ctx.currentTime;
    const velocity = Math.min(25, Math.abs(speed));
    // A gap between upshifts and downshifts keeps the truck in gear on crests.
    if (grounded) {
      while (this.gear < shifts.length && velocity > shifts[this.gear]) this.gear++;
      while (this.gear > 0 && velocity < shifts[this.gear - 1] - 1.6) this.gear--;
    }
    const power = speed < 0 ? brake : gas;
    const revs = grounded ? 49 + velocity * ratios[this.gear] + 16 * power : 55 + 158 * gas;
    motor.source.playbackRate.setTargetAtTime(revs / 96, now, 0.092);
    motor.gain.gain.setTargetAtTime(0.064 + 0.065 * power + velocity * 0.001, now, 0.054);
    road.source.playbackRate.setTargetAtTime(0.65 + velocity * 0.045, now, 0.1);
    const skid = speed > 0 ? brake : gas;
    road.gain.gain.setTargetAtTime(grounded ? Math.min(1, velocity / 9) * (0.06 + 0.21 * skid) : 0, now, 0.045);
  }

  idle() {
    const now = this.ctx?.currentTime ?? 0;
    for (const loop of [this.motor, this.road]) {
      if (!loop) continue;
      loop.gain.gain.setTargetAtTime(0, now, 0.012);
      loop.source.stop(now + 0.08);
    }
    this.motor = this.road = undefined;
    this.gear = 0;
  }

  play(cue: Cue) {
    const ctx = this.ctx;
    if (!ctx || ctx.state === "closed") return;
    if (ctx.state !== "running") {
      this.pending = cue;
      return;
    }
    const since = ctx.currentTime - (this.last[cue] ?? -Infinity);
    if (since < (cue === "low" ? 1.8 : cue === "land" ? 0.16 : 0.04)) return;
    this.last[cue] = ctx.currentTime;
    const note = this.source(ctx, cue);
    if (cue === "star") {
      this.streak = since < 0.55 ? Math.min(this.streak + 1, 4) : 0;
      note.playbackRate.value = 2 ** ([0, 2, 4, 7, 9][this.streak] / 12);
    }
    note.connect(ctx.destination);
    note.start();
  }

  dispose() {
    const ctx = this.ctx;
    this.ctx = undefined;
    this.pending = undefined;
    this.motor = this.road = undefined;
    this.gear = this.streak = 0;
    this.samples.clear();
    this.last = {};
    if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
  }
}
