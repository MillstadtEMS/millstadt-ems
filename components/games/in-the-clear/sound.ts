// Original one-shots. Render a short mono sample on first use, then transpose
// the cached buffer. No assets to download or oscillators to keep alive.
const seconds = {
  upright: 0.57,
  keys: 0.48,
  brush: 0.1,
  toe: 0.28,
  shoe: 0.14,
  hum: 0.31,
  breath: 0.47,
  click: 0.065,
  brass: 0.36,
  wood: 0.14,
  paper: 0.17,
};
type Voice = keyof typeof seconds;
const rate = 24000;
const tau = 2 * Math.PI;

function sample(ctx: AudioContext, voice: Voice) {
  const size = Math.round(rate * seconds[voice]);
  const buffer = ctx.createBuffer(1, size, rate);
  const out = buffer.getChannelData(0);
  let phase = 0,
    grain = 0,
    low = 0,
    seed = 711;
  const sin = Math.sin;
  for (let i = 0; i < size; i++) {
    const t = i / rate,
      u = i / size;
    seed = (Math.imul(seed, 48271) + 1) | 0;
    grain += 0.42 * (seed / 2147483648 - grain);
    low += 0.15 * (grain - low);
    const air = grain - low;
    let hz = 0,
      attack = 0.003,
      decay = 2;
    switch (voice) {
      case "upright":
        hz = 110 + 7 * Math.exp(-70 * t);
        break;
      case "keys":
        hz = 220;
        break;
      case "toe":
        hz = 220 + 10 * Math.exp(-90 * t);
        break;
      case "shoe":
        hz = 385 + 220 * sin(4 * u) + 100 * grain;
        break;
      case "hum":
        hz = 155 - 30 * sin(4.5 * u) + 76 * u * u;
        attack = 0.06;
        decay = 0.55;
        break;
      case "breath":
        hz = 190 - 75 * u;
        attack = 0.08;
        decay = 1.3;
        break;
      case "click":
        hz = 730 - 390 * u;
        break;
      case "brass":
        hz = 150 - 20 * u * u + 2 * sin(36 * t);
        attack = 0.032;
        decay = 0.85;
        break;
      case "wood":
        hz = 156 + 55 * Math.exp(-180 * t);
        break;
      case "paper":
        hz = 99 + 58 * Math.exp(-60 * t);
        break;
      case "brush":
        break;
    }
    phase += (tau * hz) / rate;
    const fundamental = sin(phase),
      second = sin(2 * phase),
      third = sin(3 * phase);
    const snap = Math.exp(-70 * t);
    let wave = 0;
    switch (voice) {
      case "upright":
        wave = 0.16 * (fundamental + 0.75 * second + 0.42 * third + 0.6 * snap * grain);
        break;
      case "keys":
        wave = 0.11 * (fundamental + 0.37 * second + 0.3 * sin(4.07 * phase) * Math.exp(-20 * t));
        break;
      case "toe":
        wave = 0.19 * (fundamental + 0.39 * second + snap * (0.5 * sin(4.5 * phase) + 0.7 * air));
        break;
      case "brush":
        wave = air * 0.14;
        break;
      case "shoe":
        wave = 0.085 * (fundamental + 0.5 * third + 1.8 * air);
        break;
      case "hum":
        wave = 0.17 * (fundamental + 0.7 * second + 0.3 * third + 0.3 * low);
        break;
      case "breath":
        wave = 0.29 * low + 0.13 * air + 0.062 * (fundamental + second);
        break;
      case "click":
        wave = 0.15 * (grain * 2 + fundamental + 0.5 * sin(2.65 * phase));
        break;
      case "brass": {
        // A plunger mute opening and closing over a low, buzzy chord.
        const open = sin(Math.PI * u);
        wave =
          0.14 *
          (fundamental + 0.7 * second + open * (third + 0.55 * sin(4 * phase) + 0.31 * sin(5 * phase)));
        break;
      }
      case "wood":
        wave = 0.19 * (fundamental + 0.7 * sin(2.39 * phase) + snap * grain);
        break;
      case "paper":
        wave = 0.24 * (fundamental + 0.45 * second + 1.2 * grain);
        break;
    }
    out[i] = wave * Math.min(1, t / attack) * (1 - u) ** decay;
  }
  return buffer;
}

// Walking bass and offbeat felt keys. Each pair of eighths gets a 2:1 swing.
// Semitones above A, with gaps for the medic's own melody.
const bars = [
  { bass: [0, 7, 12, 10], keys: [null, 3, null, 7, null, null, 10, 7] },
  { bass: [5, 12, 8, 7], keys: [null, 5, null, null, 8, 7, null, null] },
  { bass: [0, 7, 3, 4], keys: [null, 3, null, 7, null, null, 12, 10] },
  { bass: [5, 8, 7, -1], keys: [12, null, null, 8, null, 7, null, null] },
  { bass: [0, 3, 7, 10], keys: [null, null, 3, 7, null, null, 10, 12] },
  { bass: [8, 3, 5, 6], keys: [null, 8, null, null, 5, 3, null, null] },
  { bass: [7, 12, 10, 8], keys: [null, 12, null, 10, null, 7, null, 3] },
  { bass: [7, 2, -1, null], keys: [null, 2, null, null, 7, 5, 2, null] },
];
const steps = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20];

export function createSound() {
  let ctx: AudioContext | undefined;
  let master: GainNode | undefined, band: GainNode | undefined;
  const samples = new Map<Voice, AudioBuffer>();
  const active = new Set<AudioBufferSourceNode>();
  let muted = false,
    music = false,
    lastBeat = -1,
    row = 1,
    pace = 1;

  function dispose() {
    active.clear();
    samples.clear();
    master?.disconnect();
    if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
    ctx = master = band = undefined;
    music = false;
    lastBeat = -1;
  }

  // Call synchronously in a user gesture. Audio can be interrupted at any
  // time by the device, so subsequent taps can also resume a suspended graph.
  function unlock() {
    if (muted || ctx?.state === "running") return;
    try {
      if (!ctx || ctx.state === "closed") {
        dispose();
        const Context =
          window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Context) return;
        ctx = new Context({ latencyHint: "interactive" });
        master = ctx.createGain();
        band = ctx.createGain();
        band.gain.value = 0;
        band.connect(master);
        master.connect(ctx.destination);
      }
      if (ctx.state !== "running") void ctx.resume().catch(() => {});
    } catch {
      // A browser that denies audio should still allow a full shift.
      dispose();
    }
  }

  function mute(value: boolean) {
    muted = value;
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.004);
    if (value) {
      for (const source of active) source.stop(ctx.currentTime + 0.02);
      active.clear();
    }
  }

  function note(voice: Voice, pitch = 0, delay = 0, volume = 1, backing = false) {
    if (!ctx || !master || !band || muted || ctx.state === "closed") return;
    const buffer = samples.get(voice) ?? sample(ctx, voice);
    samples.set(voice, buffer);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 2 ** (pitch / 12);
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(backing ? band : master);
    active.add(source);
    source.onended = () => {
      active.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(ctx.currentTime + delay / pace);
  }

  function cue(name: string) {
    switch (name) {
      case "hop":
        note("toe", steps[row - 1]);
        break;
      case "squeak":
        note("shoe");
        note("shoe", -4, 0.09, 0.55);
        break;
      case "turn":
        note("shoe", -3, 0, 0.38);
        break;
      case "hm":
        note("hum");
        break;
      case "sigh":
        note("breath");
        break;
      case "cap":
        note("click");
        note("click", -6, 0.05, 0.6);
        break;
      case "sad":
        note("brass", 3);
        note("brass", 0, 0.22);
        note("brass", -7, 0.48);
        break;
      case "door":
        note("toe", 7);
        note("toe", 12, 0.08);
        note("keys", 15, 0.15);
        break;
      case "victory":
        [0, 7, 10, 12, 16, 19].forEach((p, i) => note("keys", p, i * 0.1, 1.3));
        break;
      case "knock":
        note("wood");
        note("wood", -1, 0.18);
        break;
      case "stamp":
        note("paper");
        note("click", -10, 0.025);
        break;
      case "hr":
        note("paper");
        note("keys", 3, 0.08);
        note("keys", 12, 0.18);
        break;
      case "hit":
        note("wood", 4);
        note("toe", 12, 0.065);
        break;
    }
  }

  function update(tick: number, currentRow: number, watching: boolean, playing: boolean, slow: boolean) {
    row = currentRow;
    pace = slow ? 0.7 : 1;
    if (!ctx || !band || muted) return;
    // Fade even the tails when the pen goes down. Never queue music ahead
    // of the simulation or replay missed beats after the phone wakes up.
    const audible = playing && !watching;
    if (audible !== music) {
      music = audible;
      band.gain.setTargetAtTime(music ? 0.48 : 0, ctx.currentTime, music ? 0.05 : 0.018);
    }
    const beat = 2 * Math.floor(tick / 36) + (tick % 36 >= 24 ? 1 : 0);
    if (beat === lastBeat) return;
    lastBeat = beat;
    if (!audible || ctx.state !== "running") return;
    const bar = bars[Math.floor(beat / 8) % bars.length];
    const n = beat % 8;
    const bass = bar.bass[n / 2];
    if (n % 2 === 0 && bass !== null) note("upright", bass, 0, 0.8, true);
    if (bar.keys[n] !== null) note("keys", bar.keys[n], 0, 0.83, true);
    if (n === 2 || n === 6) note("brush", -3, 0, 0.84, true);
    if (n === 7) note("brush", 0, 0, 0.5, true);
  }

  return { unlock, cue, mute, update, dispose };
}
