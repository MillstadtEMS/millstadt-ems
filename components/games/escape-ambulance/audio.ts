// One-shots and a loop, mixed on the audio clock rather than the UI clock.
const rate = 24000;
const tau = Math.PI * 2;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
type Voice = "pluck" | "bell" | "wood" | "bark";
type Hit = [
  delay: number,
  pitch: number,
  voice?: Voice,
  level?: number,
  bend?: number,
];
const durations = { wood: 0.088, bell: 0.86, pluck: 0.49, bark: 0.19 };

const cues = {
  tap: [[0, 76, "wood", 0.1, -8]],
  tick: [[0, 88, "wood", 0.065, -4]],
  pop: [[0, 64, "wood", 0.13, 12]],
  open: [
    [0, 57, "wood"],
    [0.05, 67, "pluck", 0.085, 2],
    [0.12, 74, "pluck", 0.07],
  ],
  unlock: [
    [0, 65, "wood", 0.12, -10],
    [0.08, 84, "wood"],
    [0.13, 59, "wood", 0.16, -8],
    [0.19, 74, "bell", 0.065],
    [0.26, 81, "bell", 0.06],
  ],
  hint: [
    [0, 74, "bell"],
    [0.14, 81, "bell"],
    [0.36, 81, "bell", 0.025],
  ],
  found: [
    [0, 69],
    [0.075, 74],
    [0.15, 78, "bell"],
    [0.22, 81, "bell", 0.06],
  ],
  solved: [
    [0, 62],
    [0.095, 66],
    [0.19, 69],
    [0.285, 74, "bell"],
    [0.42, 78, "bell"],
    [0.42, 57],
    [0.55, 81, "bell", 0.065],
  ],
  wrong: [
    [0, 64, "pluck", 0.09, -2],
    [0.145, 57, "pluck", 0.09, -1],
  ],
  squeak: [
    [0, 84, "wood", 0.14, 9],
    [0.12, 89, "wood", 0.14, -12],
  ],
  woof: [
    [0, 64, "bark"],
    [0.24, 61, "bark", 0.075],
  ],
  win: [
    [0, 50],
    [0, 69],
    [0.1, 74],
    [0.2, 78],
    [0.32, 81, "bell"],
    [0.55, 55],
    [0.55, 79],
    [0.68, 78],
    [0.8, 76],
    [0.8, 57],
    [1.04, 50],
    [1.04, 74, "bell"],
    [1.1, 66],
    [1.16, 69],
    [1.22, 78, "bell", 0.065],
    [1.28, 81, "bell", 0.055],
    [1.36, 86, "bell", 0.045],
  ],
} satisfies Record<string, Hit[]>;
type Cue = keyof typeof cues;
const radio = [62, 66, 69, 74];

// A little pitch scoop on the attack. Higher partials damp faster than the body.
function strike(voice: Voice, pitch: number, bend = 0) {
  const duration = durations[voice];
  const samples = new Float32Array(Math.ceil(duration * rate));
  const step = (hz(pitch) * tau) / rate;
  const shift = 2 ** (bend / 12) - 1;
  let phase = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = i / samples.length;
    const tail = 1 - x;
    const decay = tail * tail * tail;
    const attack = decay * decay * decay;
    const start = Math.min(1, i / 86);
    const tilt =
      voice === "bark"
        ? 0.74 +
          0.53 * Math.sin(Math.PI * x ** 0.6) +
          0.035 * Math.sin(i * 0.009)
        : 1 + shift * (1 - decay) + 0.016 * attack * attack;
    phase += step * tilt;
    const body = Math.sin(phase);
    if (voice === "bark") {
      const yap =
        body +
        0.74 * Math.sin(2 * phase) +
        0.45 * Math.sin(3 * phase) +
        0.22 * Math.sin(4 * phase) +
        0.24 * (Math.random() - 0.5);
      samples[i] = Math.sin(Math.PI * x ** 0.5) ** 2 * Math.tanh(1.6 * yap);
    } else {
      const ring =
        voice === "bell"
          ? 0.42 * Math.sin(phase * 2.008) + 0.19 * Math.sin(phase * 4.06)
          : 0.43 * Math.sin(phase * 2) +
            0.22 * Math.sin(phase * 3.01) +
            0.1 * Math.sin(phase * 5);
      samples[i] = start * decay * (body + ring * decay * tail);
    }
  }
  return samples;
}

// Swing eighths. Each bar gives a bass, two strings on the offbeats and a
// tune. The middle eight visit F major before the detective tiptoes back.
type Bar = [bass: number, low: number, high: number, ...tune: number[]];
const score: Bar[] = [
  [50, 57, 65, 0, 0, 69, 72, 74, 0, 0, 69],
  [43, 59, 65, 71, 0, 67],
  [48, 55, 64, 0, 0, 67, 71, 72, 0, 76, 74],
  [53, 57, 64, 72],
  [46, 57, 62, 0, 0, 65, 69, 70, 0, 69, 65],
  [43, 58, 62, 67, 0, 0, 0, 62],
  [45, 55, 61, 64, 0, 69, 0, 73, 76, 0, 73],
  [45, 55, 61, 69],
  [41, 57, 64, 72, 0, 69, 72, 77, 0, 76, 72],
  [45, 55, 64, 69, 0, 0, 0, 67],
  [46, 53, 62, 65, 0, 70, 0, 74, 0, 72, 70],
  [48, 58, 64, 67, 0, 0, 0, 0, 0, 64, 67],
  [41, 57, 64, 69, 0, 72, 76, 77, 0, 0, 76],
  [46, 57, 62, 74, 0, 70, 0, 69],
  [43, 58, 62, 67, 0, 62, 0, 65, 0, 67, 70],
  [45, 55, 61, 69],
  [50, 57, 65, 0, 0, 69, 72, 74, 0, 0, 77],
  [43, 59, 65, 76, 0, 74, 0, 71],
  [48, 55, 64, 0, 0, 67, 71, 72, 0, 0, 76],
  [53, 57, 64, 72],
  [46, 57, 62, 0, 0, 65, 69, 70, 0, 74, 0],
  [45, 55, 61, 73, 0, 0, 69, 76, 0, 73],
  [50, 57, 65, 74, 0, 0, 0, 69, 0, 65],
  [50, 57, 64, 62],
];

function render(ctx: AudioContext, name: Cue | "music" | number) {
  const beat = 60 / 106;
  const seconds =
    name === "music"
      ? score.length * beat * 4
      : typeof name === "number"
        ? durations.bell
        : Math.max(
            ...cues[name].map(
              ([time, , voice]) => time + durations[voice ?? "pluck"],
            ),
          );
  const buffer = ctx.createBuffer(1, Math.ceil(seconds * rate), rate);
  const mix = buffer.getChannelData(0);
  const cache = new Map<string, Float32Array>();
  function add(
    at: number,
    pitch: number,
    voice: Voice = "pluck",
    gain = 0.1,
    bend = 0,
  ) {
    // Sample the orchestra once per octave to keep the first gesture cheap.
    const root = name === "music" ? Math.round(pitch / 12) * 12 : pitch;
    const step = 2 ** ((pitch - root) / 12);
    const key = voice + root + "/" + bend;
    const wave = cache.get(key) ?? strike(voice, root, bend);
    cache.set(key, wave);
    const start = Math.round(rate * at);
    for (let i = 0, pos = 0; pos < wave.length - 1; i++, pos += step) {
      const j = Math.floor(pos);
      mix[start + i] += gain * (wave[j] + (pos - j) * (wave[j + 1] - wave[j]));
    }
  }
  if (typeof name === "number") {
    add(0, name, "bell", 0.135);
    add(0, name + 12, "wood", 0.04);
  } else if (name !== "music") {
    const notes: Hit[] = cues[name];
    notes.forEach((hit) => add(...hit));
  } else {
    score.forEach(([bass, low, high, ...tune], bar) => {
      const at = 4 * beat * bar;
      add(at, bass, "pluck", 0.042);
      if (bar % 8 !== 7) {
        add(at + 2 * beat, bass + 7, "pluck", 0.025);
        add(at + beat, low, "pluck", 0.015);
        add(at + beat + 0.016, high, "pluck", 0.012);
        add(at + 3 * beat, high, "wood", 0.017);
      }
      tune.forEach((pitch, slot) => {
        if (!pitch) return;
        const time = at + (Math.floor(slot / 2) + (slot % 2) * 0.62) * beat;
        const soft = slot % 2 ? 0.014 : 0.022;
        add(time, pitch, bar >= 8 && bar < 16 ? "bell" : "pluck", soft);
        if (slot === 0 && bar % 2)
          add(time + beat * 1.6, pitch + 12, "bell", 0.007);
      });
    });
  }
  return buffer;
}

export class EscapeAudio {
  private ctx?: AudioContext;
  private music?: GainNode;
  private loop?: AudioBufferSourceNode;
  private clips = new Map<Cue | number, AudioBuffer>();
  private playing = new Set<AudioBufferSourceNode>();
  private muted = false;
  private musicOn = true;

  // Unlock only on a gesture. A suspended context can already accept the
  // first tap's sound while its resume promise is still pending on iOS.
  unlock() {
    if (typeof window === "undefined" || document.hidden) return;
    try {
      if (this.ctx?.state === "closed") this.destroy();
      if (!this.ctx) {
        const Context =
          window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!Context) return;
        this.ctx = new Context();
        this.music = this.ctx.createGain();
        this.music.gain.value = 0;
        this.music.connect(this.ctx.destination);
        document.addEventListener("visibilitychange", this.sync);
        this.sync();
      } else if (!this.muted && this.ctx.state !== "running") {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      this.destroy();
    }
  }

  private sync = () => {
    const ctx = this.ctx;
    if (!ctx || !this.music || ctx.state === "closed") return;
    if (document.hidden || this.muted) {
      for (const node of this.playing) node.stop();
      this.playing.clear();
      // The player can toggle sound back on before suspension finishes.
      void ctx
        .suspend()
        .then(() => {
          if (this.ctx === ctx && !document.hidden && !this.muted)
            return ctx.resume();
        })
        .catch(() => {});
      return;
    }
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    if (this.musicOn && !this.loop) {
      this.loop = ctx.createBufferSource();
      this.loop.buffer = render(ctx, "music");
      this.loop.loop = true;
      this.loop.connect(this.music);
      this.loop.start();
    }
    this.music.gain.setTargetAtTime(
      this.musicOn ? 1 : 0,
      ctx.currentTime,
      0.025,
    );
  };

  setMuted(muted: boolean) {
    this.muted = muted;
    this.sync();
  }

  setMusic(on: boolean) {
    this.musicOn = on;
    this.sync();
  }

  play(cue: Cue) {
    this.effect(cue);
  }

  note(index: number) {
    if (radio[index] !== undefined) this.effect(radio[index]);
  }

  private effect(name: Cue | number) {
    const ctx = this.ctx;
    if (!ctx || ctx.state === "closed" || this.muted || document.hidden) return;
    const buffer = this.clips.get(name) ?? render(ctx, name);
    this.clips.set(name, buffer);
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(ctx.destination);
    // Bound polyphony even when a key is held down.
    if (this.playing.size >= 6) {
      const oldest = this.playing.values().next().value!;
      oldest.stop();
      this.playing.delete(oldest);
    }
    this.playing.add(node);
    node.onended = () => this.playing.delete(node);
    node.start();
  }

  destroy() {
    const ctx = this.ctx;
    if (!ctx) return;
    document.removeEventListener("visibilitychange", this.sync);
    this.ctx = this.music = this.loop = undefined;
    this.clips.clear();
    this.playing.clear();
    if (ctx.state !== "closed") void ctx.close().catch(() => {});
  }
}
