// [start, length, pitch, ending pitch, level, air] in seconds and Hz.
type Voice = [number, number, number, number, number, number?];
const shift: Voice[] = [
  [0, 0.07, 480, 122, 0.17, 0.7],
  [0.036, 0.14, 185, 53, 0.26, 0.25],
];
const sounds = {
  tap: [[0, 0.074, 880, 540, 0.14]],
  buy: [
    [0, 0.13, 230, 73, 0.2, 0.55],
    [0.05, 0.18, 659, 659, 0.13],
    [0.13, 0.31, 988, 988, 0.12],
  ],
  amber: [[0, 0.17, 440, 440, 0.2]],
  green: [
    [0, 0.42, 880, 880, 0.19],
    [0.04, 0.32, 1320, 1320, 0.08],
  ],
  launch: [
    [0, 0.37, 193, 43, 0.31, 0.53],
    [0.05, 0.39, 550, 1180, 0.062, 0.83],
  ],
  shift,
  perfect: [...shift, [0.052, 0.14, 988, 988, 0.12], [0.112, 0.21, 1318, 1318, 0.09]],
  miss: [
    [0, 0.14, 196, 135, 0.19, 0.4],
    [0.115, 0.18, 147, 82, 0.17, 0.48],
  ],
  boost: [
    [0, 0.45, 242, 48, 0.32, 0.57],
    [0.025, 0.72, 390, 1640, 0.096, 0.89],
  ],
  win: [
    [0, 0.36, 110, 110, 0.16],
    [0, 0.17, 440, 440, 0.16],
    [0.102, 0.2, 554, 554, 0.16],
    [0.205, 0.24, 659, 659, 0.15],
    [0.37, 0.67, 220, 220, 0.16],
    [0.37, 0.6, 880, 880, 0.16],
    [0.37, 0.58, 554, 554, 0.1],
    [0.53, 0.58, 1318, 1318, 0.07],
  ],
  lose: [
    [0, 0.28, 440, 440, 0.13],
    [0.15, 0.27, 392, 392, 0.12],
    [0.31, 0.5, 330, 247, 0.14],
  ],
} satisfies Record<string, Voice[]>;
type Cue = keyof typeof sounds;
const tau = Math.PI * 2;

// Schedule the entire cue in one buffer. No timers or animation-frame quantization.
function clip(ctx: AudioContext, voices: Voice[]) {
  const rate = 24000;
  const length = Math.max(...voices.map(([start, duration]) => start + duration));
  const buffer = ctx.createBuffer(1, Math.ceil(length * rate), rate);
  const data = buffer.getChannelData(0);
  for (const [start, duration, from, to, volume, air = 0] of voices) {
    let phase = 0,
      noise = 0;
    const at = Math.round(rate * start);
    for (let i = 0; i < duration * rate; i++) {
      const u = i / (duration * rate);
      phase += (tau * (to + (from - to) * (1 - u) ** 3)) / rate;
      noise = noise * 0.75 + 0.58 * (Math.random() - 0.5);
      const tone = Math.sin(phase) + 0.27 * Math.sin(phase * 2.004) + 0.13 * Math.sin(phase * 3);
      data[at + i] += volume * Math.min(1, i / 88) * (1 - u) ** 1.6 * (tone * (1 - air) + 2.2 * air * noise);
    }
  }
  return buffer;
}

function powertrain(ctx: AudioContext) {
  function channel(source: OscillatorNode | AudioBufferSourceNode, pan: number) {
    const filter = ctx.createBiquadFilter();
    const volume = ctx.createGain();
    volume.gain.value = 0;
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    source.connect(filter).connect(volume).connect(stereo).connect(ctx.destination);
    source.start();
    return { filter, gain: volume.gain, stop: () => source.stop(ctx.currentTime + 0.12) };
  }

  // A V8 fires eight times per two revolutions. The two exhaust banks have
  // unequal spacing, so the lower orders give each motor a distinct rumble.
  function motor(rival: boolean) {
    const source = ctx.createOscillator();
    const spectrum = [
      0, 0.04, 0.16, 0.5, 0.45, 0.34, 0.2, 0.11, 1, 0.14, 0.06, 0.25, 0.18, 0.13, 0, 0, 0.5, 0, 0, 0.17, 0.08, 0.13, 0,
      0.1, 0.27, 0, 0, 0.13, 0, 0, 0, 0, 0.2,
    ];
    source.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(spectrum.length), spectrum));
    const { filter, gain, stop } = channel(source, rival ? 0.34 : -0.14);
    return {
      stop,
      update(rpm: number, gas: boolean, time: number) {
        const flutter = Math.sin(time * 52) * 7 + Math.sin(time * 31.7) * 11;
        const power = gas ? 1 : 0.48;
        source.frequency.setTargetAtTime((Math.max(750, rpm) + flutter) / 120, time, 0.026);
        filter.frequency.setTargetAtTime(255 + rpm * power * (rival ? 0.12 : 0.22), time, 0.036);
        gain.setTargetAtTime(rpm ? power * (rival ? 0.104 : 0.29) : 0, time, 0.018);
      },
    };
  }
  const home = motor(false);
  const away = motor(true);
  const wind = ctx.createBufferSource();
  wind.buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = wind.buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  wind.loop = true;
  const road = channel(wind, 0);
  road.filter.type = "bandpass";
  return (rpm: number, gas: boolean, boost: boolean, speed: number, opponent: number) => {
    const t = ctx.currentTime;
    home.update(rpm, gas, t);
    away.update(opponent, true, t);
    const running = rpm > 0 || opponent > 0;
    road.filter.frequency.setTargetAtTime(boost ? 1850 : 320 + speed * 5, t, 0.08);
    road.gain.setTargetAtTime(running ? Math.min(0.11, speed * 0.001) + (boost ? 0.16 : 0) : 0, t, 0.018);
    if (!running) {
      home.stop();
      away.stop();
      road.stop();
    }
  };
}

export class RaceSound {
  private ctx?: AudioContext;
  private drive?: ReturnType<typeof powertrain>;
  private muted = false;
  private clips = new Map<Cue, AudioBuffer>();
  private last: Partial<Record<Cue, number>> = {};
  private pending?: { name: Cue; time: number };

  unlock() {
    if (this.muted || typeof AudioContext === "undefined") return;
    try {
      if (this.ctx?.state === "closed") this.dispose();
      const ctx = (this.ctx ??= new AudioContext({ latencyHint: "interactive" }));
      if (ctx.state !== "running") {
        void ctx
          .resume()
          .then(() => {
            if (this.ctx !== ctx || ctx.state !== "running") return;
            const note = this.pending;
            this.pending = undefined;
            if (note && performance.now() - note.time < 250) this.cue(note.name);
          })
          .catch(() => {});
      }
    } catch {
      // Gameplay stays available when the browser denies audio.
      this.dispose();
    }
  }

  mute(value: boolean) {
    this.muted = value;
    if (value) this.dispose();
    else this.unlock();
  }

  engine(rpm: number, throttle: boolean, boost: boolean, speed: number, opponentRpm: number) {
    const ctx = this.ctx;
    if (!ctx || ctx.state === "closed") return;
    if (!rpm && !opponentRpm) {
      this.drive?.(0, false, false, 0, 0);
      this.drive = undefined;
    } else if (ctx.state === "running") {
      this.drive ??= powertrain(ctx);
      this.drive(rpm, throttle, boost, speed, opponentRpm);
    }
  }

  cue(name: Cue) {
    const ctx = this.ctx;
    if (!ctx || ctx.state === "closed" || ctx.currentTime - (this.last[name] ?? -1) < 0.065) return;
    // Don't queue an entire race of sounds while waiting for a touch gesture.
    if (ctx.state !== "running") {
      this.pending = { name, time: performance.now() };
      return;
    }
    this.last[name] = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.clips.get(name) ?? clip(ctx, sounds[name]);
    this.clips.set(name, source.buffer);
    source.connect(ctx.destination);
    source.start();
  }

  dispose() {
    const ctx = this.ctx;
    this.ctx = this.drive = undefined;
    this.pending = undefined;
    this.clips.clear();
    this.last = {};
    if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
  }
}
