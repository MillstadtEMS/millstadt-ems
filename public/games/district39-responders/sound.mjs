import { MOVIES } from "./timeline.mjs";

// One 24 kHz track per chore. Stretch the work sounds in short overlapping
// grains to preserve pitch. Play the three-note ending once at the very end.
export function score(input, task, rate = 24000) {
  const seconds = MOVIES[task][0];
  const out = new Float32Array(seconds * rate);
  const grain = Math.round(0.08 * rate),
    hop = grain >> 1;
  if (task === "trash") {
    // Footfalls on the bay floor and concrete, the lid, bag and clean liner.
    let seed = 1217;
    const hit = (at, length, volume, hz = 0) => {
      let noise = 0;
      for (let i = 0; i < length * rate; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        noise = 0.48 * noise + 0.52 * (seed / 2147483648 - 1);
        const t = i / rate;
        out[Math.round(at * rate) + i] +=
          volume * Math.exp((-5 * t) / length) * (noise + (hz ? 0.62 * Math.sin(2 * Math.PI * hz * t) : 0));
      }
    };
    for (const [a, b] of [
      [3.1, 8.65],
      [13, 17.25],
    ])
      for (let at = a; at < b; at += 0.46) hit(at, 0.24, 0.23, 87);
    for (const at of [0.26, 2.74, 9.27, 12.41, 18.29, 21.75]) hit(at, 0.3, 0.27, 154);
    hit(11.21, 0.5, 0.4, 72);
    for (const [a, b] of [
      [0.82, 2.65],
      [9.5, 11.22],
      [17.7, 21.08],
    ])
      for (let at = a; at < b; at += 0.134) hit(at, 0.45, 0.14);
  } else {
    for (let i = 0; i < out.length - 0.85 * rate; i += hop) {
      const start = Math.floor((i * 6.04) / (seconds - 0.85));
      for (let j = 0; j < grain; j++)
        out[i + j] += input[start + j] * (0.5 - 0.5 * Math.cos((2 * Math.PI * j) / grain));
    }
  }
  const tail = input.subarray(Math.round(6.15 * rate));
  out.set(tail, out.length - tail.length);
  return out;
}

// Only contexts created inside the isolated duty dialog can own these clips.
// Leave the original volume, mute, stop, unlock and visibility controls intact.
export function dutySound(view, dialog, getTask) {
  const Native = view.AudioContext;
  if (!Native) return () => {};
  const buffers = new WeakMap();
  const buffer = Object.getOwnPropertyDescriptor(view.AudioBufferSourceNode?.prototype ?? {}, "buffer");
  if (!buffer?.set || !buffer.get) return () => {};
  class StationAudio extends Native {
    createBufferSource() {
      const node = super.createBufferSource(),
        start = node.start;
      let ratio = 1;
      Object.defineProperty(node, "buffer", {
        configurable: true,
        get: () => buffer.get.call(node),
        set: (src) => {
          const task = getTask();
          if (
            dialog.isConnected &&
            Object.hasOwn(MOVIES, task) &&
            src?.numberOfChannels === 1 &&
            src.sampleRate === 24000 &&
            src.length === 168000
          ) {
            let track = buffers.get(src);
            if (!track) {
              const samples = score(src.getChannelData(0), task);
              track = this.createBuffer(1, samples.length, src.sampleRate);
              track.copyToChannel(samples, 0);
              buffers.set(src, track);
            }
            ratio = track.duration / src.duration;
            return buffer.set.call(node, track);
          }
          ratio = 1;
          return buffer.set.call(node, src);
        },
      });
      node.start = (when = 0, offset = 0, ...args) => start.call(node, when, offset * ratio, ...args);
      return node;
    }
  }
  view.AudioContext = StationAudio;
  return () => {
    if (view.AudioContext === StationAudio) view.AudioContext = Native;
  };
}
