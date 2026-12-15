// Soft rubber, wood and plucked strings. No samples or operational sounds.
const score = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 2, -3];
const sounds = {
  voices: [272, 191, 310, 280, 244, 217, 332, 162, 351, 299, 175, 256],
  swing: 110,
  tune: score,
  bells: false,
  land: 110,
  sip: 330,
  spring: 175,
  wheel: 138,
  pop: 266,
  pad: 225,
};
export const looks = {
  normal: { panel: "#071428", trim: "#274d83", ink: "#fff7df", sound: sounds },
  winter: { panel: "#00653a", trim: "#b60c27", ink: "#fff5e8", sound: { ...sounds, bells: true } },
};

export class Sound {
  ctx?: AudioContext;
  bus?: GainNode;
  beat = -1;
  muted = false;
  winter = false;
  unlock() {
    if (this.muted || !window.AudioContext) return;
    try {
      if (!this.ctx) {
        const ctx = (this.ctx = new AudioContext());
        this.bus = ctx.createGain();
        this.bus.gain.value = 0.32;
        this.bus.connect(ctx.destination);
      }
      if (this.ctx.state !== "running") void this.ctx.resume().catch(() => {});
    } catch {
      /* Audio is optional on restricted devices. */
    }
  }
  sleep() {
    if (this.ctx?.state === "running") void this.ctx.suspend().catch(() => {});
  }
  stop() {
    void this.ctx?.close().catch(() => {});
  }
  private note(
    f: number,
    end: number,
    duration: number,
    level: number,
    offset = 0,
    wave: OscillatorType = "sine",
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.bus || this.muted) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + offset;
    o.type = wave;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g);
    g.connect(this.bus);
    o.start(t);
    o.stop(t + duration + 0.01);
  }
  private jingle() {
    for (const n of [1640, 2330, 3180, 4120]) this.note(n, n * 0.992, 0.11, 0.019);
  }
  private get kit() {
    return looks[this.winter ? "winter" : "normal"].sound;
  }
  music(t: number) {
    const k = this.kit;
    const index = Math.floor((t * k.swing) / 60);
    if (index === this.beat) return;
    this.beat = index;
    const f = 196 * 2 ** (k.tune[index % k.tune.length] / 12);
    this.note(f, f * 0.996, 0.41, 0.095, 0, "triangle");
    this.note(f * 1.5, f * 1.5, 0.22, 0.04, 0.265);
    this.note(index % 2 ? 98 : 65, 54, 0.17, 0.21);
    if (k.bells) this.jingle();
  }
  effect(id: string, crew: number) {
    const k = this.kit;
    if (id === "launch") {
      this.note(155, 32, 0.28, 0.7);
      const v = k.voices[crew];
      this.note(v, v * 2.35, 0.42, 0.27, 0.055, "triangle");
      this.note(v * 2, v * 4.7, 0.34, 0.05, 0.06);
    } else if (id === "coffee") {
      this.note(k.sip, k.sip * 1.5, 0.18, 0.22);
      this.note(412, 690, 0.12, 0.17, 0.08);
    } else if (id === "perfect" || id === "hit") {
      this.note(k.pad, k.pad * 0.48, 0.11, 0.2);
      this.note(k.pop, 392, 0.23, 0.16, 0.12, "triangle");
      if (id === "perfect") this.note(493, 520, 0.15, 0.09, 0.24);
    } else if (id === "trampoline" || id === "house" || id === "meal") {
      this.note(k.spring, k.spring * 3, 0.32, 0.22, "house" === id ? 0.06 : 0, "triangle");
    } else if (id === "skate" || id === "cot") {
      for (let i = 0; i < 5; i++) this.note(k.wheel + i * 3, 80, 0.08, 0.15, i * 0.09);
    } else this.note(k.land, 43, 0.18, 0.25);
    if (k.bells && (id === "cot" || id === "launch")) this.jingle();
  }
}
