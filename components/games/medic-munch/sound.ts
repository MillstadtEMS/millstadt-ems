import type { Game } from "@/lib/games/medic-munch/engine";
import { TOTAL } from "@/lib/games/medic-munch/maze";
import { INTERVAL } from "@/lib/games/medic-munch/rules";

// A short scale of rounded, percussive sounds. Build the samples in memory
// once, so a long run only needs a source per note and no audio fetches.
const length = {
  bass: 0.38, keys: 0.33, brush: 0.085, bite: 0.056, snap: 0.053,
  gulp: 0.24, sole: 0.085, thump: 0.19,
};
type Voice = keyof typeof length;
const RATE = 24000;
const TAU = 2 * Math.PI;

function sample(ctx: AudioContext, voice: Voice) {
  const buffer = ctx.createBuffer(1, Math.round(RATE * length[voice]), RATE);
  const bits = buffer.getChannelData(0);
  let phase = 0;
  let seed = 37;
  let rustle = 0;
  for (let i = 0; i < bits.length; i++) {
    const t = i / RATE;
    const u = i / bits.length;
    // A fixed brushed texture with its top end rolled off.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    rustle = 0.73 * rustle + 0.27 * (seed / 2147483648 - 1);
    let v = 0;
    switch (voice) {
      case "bass":
        // D2, played with a short pitch scoop and a muted string attack.
        phase += TAU * 73.416 * (1 + 0.25 * Math.exp(-120 * t)) / RATE;
        // Keep the groove audible on speakers that roll off the fundamental.
        v = 0.18 * (Math.sin(phase) + 0.62 * Math.sin(phase * 2)
          + 0.54 * Math.sin(phase * 3) + 0.34 * Math.sin(phase * 4) * Math.exp(-6 * t));
        break;
      case "keys":
        phase = TAU * 293.665 * t;
        v = 0.134 * (Math.sin(phase) + 0.38 * Math.sin(2 * phase)
          + 0.21 * Math.sin(4.08 * phase) * Math.exp(-30 * t));
        break;
      case "brush":
        v = 0.17 * rustle;
        break;
      case "bite":
      case "snap":
        phase += TAU * (voice === "bite" ? 162 + 232 * u : 292 - 218 * u) / RATE;
        v = 0.12 * (Math.sin(phase) + 0.33 * Math.sin(2 * phase) + rustle);
        break;
      case "gulp":
        phase += TAU * (190 + 124 * Math.sin(u * TAU) - 58 * u) / RATE;
        v = 0.28 * (Math.sin(phase) + 0.35 * Math.sin(phase * 3));
        break;
      case "sole":
        phase += TAU * (460 + 235 * Math.sin(5 * u) + 88 * rustle) / RATE;
        v = 0.058 * (Math.sin(phase) + 1.5 * rustle);
        break;
      case "thump":
        phase += TAU * (54 + 160 * Math.exp(-42 * t)) / RATE;
        v = 0.28 * (Math.sin(phase) + 0.64 * rustle);
        break;
    }
    const attack = Math.min(1, t * 300);
    bits[i] = v * attack * (1 - u) ** (voice === "gulp" ? 1 : 2.5);
  }
  return buffer;
}

// Two bars, swung sixteenths. Nulls leave room for the footsteps and bites.
const line = [
  0, null, null, 7, null, null, 10, null, 12, null, null, null, 7, null, 3, null,
  0, null, 0, null, null, 3, null, null, 7, null, 10, null, null, null, -2, null,
];
const lift = [0, 2, 3, 5, 7, 10];
const coffee = [0, 7, 10, 7, 3, 5, 7, 3];

export class Sound {
  private audio?: AudioContext;
  private output?: GainNode;
  private bank = new Map<Voice, AudioBuffer>();
  private active = new Set<AudioBufferSourceNode>();
  private muted = false;
  private step = 0;
  private wait = 0;
  private shoe = 0;
  private foot = false;

  constructor(private readonly onBlocked: (blocked: boolean) => void = () => {}) {}

  // Run synchronously inside Start, Resume, a direction key or a touch.
  // A suspended context can leave resume() pending until the next gesture.
  wake(): void {
    if (this.muted || this.audio?.state === "running") return;
    try {
      if (!this.audio || this.audio.state === "closed") {
        this.dispose();
        const Context = window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Context) { this.onBlocked(true); return; }
        const ctx = new Context();
        this.audio = ctx;
        const output = ctx.createGain();
        output.gain.value = 1.7;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -8;
        limiter.knee.value = 6;
        limiter.ratio.value = 8;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.12;
        output.connect(limiter);
        limiter.connect(ctx.destination);
        this.output = output;
        ctx.onstatechange = () => {
          if (this.audio === ctx) this.onBlocked(ctx.state !== "running");
        };
      }
      const ctx = this.audio;
      this.onBlocked(ctx.state !== "running");
      if (ctx.state !== "running") {
        void ctx.resume().then(() => {
          if (this.audio === ctx) this.onBlocked(ctx.state !== "running");
        }, () => {
          if (this.audio === ctx) this.onBlocked(true);
        });
      }
    } catch {
      // Leave the game playable and let the next gesture try a fresh device.
      this.dispose();
      this.onBlocked(true);
    }
  }

  /** A short chord gives immediate feedback on unmute, test and resume. */
  preview(): void {
    this.wake();
    this.silence();
    this.play("keys", 0);
    this.play("keys", 7, 0.05);
    this.play("bass", 12, 0.01);
  }

  mute(value: boolean): void {
    this.muted = value;
    if (value) this.silence();
  }

  silence(): void {
    for (const note of this.active) {
      note.stop();
      note.disconnect();
    }
    this.active.clear();
    this.wait = this.shoe = this.step = 0;
  }

  dispose(): void {
    this.silence();
    this.bank.clear();
    const ctx = this.audio;
    this.audio = undefined;
    this.output?.disconnect();
    this.output = undefined;
    if (ctx) {
      ctx.onstatechange = null;
      if (ctx.state !== "closed") void ctx.close().catch(() => {});
    }
  }

  private play(voice: Voice, offset = 0, delay = 0) {
    const ctx = this.audio;
    if (!ctx || !this.output || ctx.state === "closed" || this.muted) return;
    let clip = this.bank.get(voice);
    if (!clip) {
      clip = sample(ctx, voice);
      this.bank.set(voice, clip);
    }
    const note = ctx.createBufferSource();
    note.buffer = clip;
    note.playbackRate.value = 2 ** (offset / 12);
    note.connect(this.output);
    this.active.add(note);
    note.onended = () => {
      note.disconnect();
      this.active.delete(note);
    };
    note.start(ctx.currentTime + delay);
  }

  opening(): void {
    this.silence();
    this.play("bass");
    this.play("keys", 3, 0.03);
    this.play("keys", 7, 0.06);
    this.play("brush", 0, 0.21);
    this.play("bass", 7, 0.3);
    this.play("keys", 5, 0.36);
    this.play("keys", 3, 0.45);
    this.play("bass", 10, 0.57);
    this.play("keys", 0, 0.75);
    this.play("bass", 12, 0.92);
    this.play("keys", 7, 0.94);
    this.play("keys", 10, 0.98);
    this.play("keys", 12, 1.12);
  }

  private groove(root: number, caffeinated: boolean) {
    if (this.wait > 0) {
      this.wait--;
      return;
    }
    const i = this.step;
    this.step = (i + 1) % line.length;
    this.wait = (i % 2 ? 7 : 9) - (caffeinated ? 2 : 0);
    const note = line[i];
    if (note !== null) this.play("bass", root + note);
    if (i % 8 === 4) this.play("brush");
    if (caffeinated && i % 2 === 0) {
      this.play("keys", root - 5 + coffee[(i / 2) % coffee.length]);
    } else if (i === 6 || i === 11 || i === 21 || i === 27) {
      this.play("keys", root - 12 + 3);
      this.play("keys", root - 12 + 7, 0.016);
    }
  }

  /** Called once per engine tick. There are no timers to keep running on pause. */
  tick(game: Game): void {
    if (this.muted || this.audio?.state !== "running") return;
    const root = lift[Math.min(lift.length - 1, Math.floor((TOTAL - game.left) / INTERVAL))];
    for (const event of game.events) {
      switch (event) {
        case "bean":
          this.play("bite");
          this.play("snap", 0, 0.044);
          break;
        case "cup":
          this.play("gulp", 5);
          this.play("gulp", 10, 0.09);
          this.wait = this.step = 0;
          break;
        case "gulp":
          this.play("thump");
          this.play("gulp", -3, 0.05);
          this.play("snap", -5, 0.26);
          break;
        case "bonus":
          this.play("brush");
          this.play("keys", root + 7);
          this.play("keys", root + 3, 0.07);
          this.play("keys", root + 10, 0.14);
          break;
        case "extra":
          [0, 3, 5, 7, 12].forEach((n, i) => this.play("keys", n, 0.095 * i));
          this.play("bass", 12, 0.38);
          break;
        case "caught":
          this.silence();
          this.play("thump");
          this.play("bass", 7, 0.09);
          this.play("bass", 3, 0.24);
          this.play("bass", -2, 0.43);
          this.play("brush", -6, 0.52);
          break;
        case "clear":
          this.silence();
          [0, 7, 10, 12].forEach((n, i) => this.play("bass", n, 0.12 * i));
          this.play("keys", 3, 0.36);
          this.play("keys", 7, 0.39);
          this.play("keys", 10, 0.42);
          break;
        case "handoff":
          this.play("brush", -4);
          this.play("brush", 3, 0.09);
          break;
      }
    }
    if (game.phase === "play") this.groove(root, game.coffee > 0);
    if (game.phase === "play" || game.phase === "gulp") {
      if (this.shoe > 0) this.shoe--;
      else if (game.crew.some(p => p.status === "shoes")) {
        this.foot = !this.foot;
        this.play("sole", this.foot ? -4 : 0);
        this.shoe = this.foot ? 6 : 10;
      }
    }
  }
}
