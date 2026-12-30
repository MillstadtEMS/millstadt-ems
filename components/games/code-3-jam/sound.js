import { createBooth } from './booth/mixer.js';
import { createBroadcast } from './broadcast.js';

const booth = createBooth('jam');
const broadcast = createBroadcast(booth);

// Short court sounds generated on the device. Simulation time drives contact
// cues even when a LAN client draws the same snapshot more than once.
let ctx, bus, noise;
let active = false,
  disposed = false;
let lastTick = -1,
  lastEvent = -1,
  lastMode,
  lastY,
  falling,
  airborne;
const playing = new Set();

function openAudio() {
  const API = window.AudioContext || window.webkitAudioContext;
  if (!API) return;
  if (!ctx || ctx.state === 'closed') {
    ctx = new API();
    bus = ctx.createDynamicsCompressor();
    bus.threshold.value = -12;
    bus.ratio.value = 6;
    bus.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  // Resume also queues behind a pending suspend on a quick pause/unpause.
  ctx.resume().catch(() => {});
}

// For noise, the two frequencies sweep the bandpass center. Otherwise they
// control pitch. No sources loop or wait on wall-clock callbacks.
function hit(kind, from, to, level, length, delay = 0, attack = 0.004) {
  const start = ctx.currentTime + delay;
  const gain = ctx.createGain();
  const src = kind === 'noise' ? ctx.createBufferSource() : ctx.createOscillator();
  let color = src;
  if (kind === 'noise') {
    src.buffer = noise;
    color = ctx.createBiquadFilter();
    color.type = 'bandpass';
    color.Q.value = 0.85;
    src.connect(color);
  } else src.type = kind;
  color.frequency.setValueAtTime(from, start);
  color.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(level, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  color.connect(gain);
  gain.connect(bus);
  playing.add(src);
  src.onended = () => {
    playing.delete(src);
    src.disconnect();
    if (color !== src) color.disconnect();
    gain.disconnect();
  };
  if (kind === 'noise') src.start(start, Math.random() * (noise.duration - length));
  else src.start(start);
  src.stop(start + length);
}
function bounce() {
  hit('sine', 151 + Math.random() * 15, 68, 0.22, 0.16);
  hit('noise', 955, 390, 0.17, 0.09);
}
function shatter() {
  hit('noise', 4100, 850, 0.34, 0.64);
  for (let i = 0; i < 18; i++) {
    const freq = 1450 + Math.random() * 4900;
    hit('sine', freq, freq * 0.98, 0.038, 0.13 + Math.random() * 0.22, 0.55 * Math.random() ** 2);
  }
}
function cue(e) {
  switch (e.type) {
    case 'shove':
    case 'block':
      hit('noise', 1600, 190, 0.48, 0.24);
      hit('sine', 205, 47, 0.33, 0.24);
      break;
    case 'miss':
      hit('triangle', 413, 308, 0.14, 0.27);
      hit('sine', 935, 921, 0.065, 0.2);
      bounce();
      break;
    case 'dunk':
    case 'shatter':
    case 'oop':
    case 'fire':
      hit('sine', 164, 37, 0.47, 0.48);
      hit('noise', 1150, 210, 0.48, 0.32);
      if (e.shatter || e.type === 'shatter') shatter();
      if (e.type === 'fire') hit('noise', 300, 3100, 0.32, 1.1, 0.1, 0.16);
      break;
    case 'basket':
    case 'three':
      hit('noise', 6200, 900, 0.31, 0.37, 0, 0.04);
      hit('noise', 2700, 450, 0.17, 0.27, 0.095);
      break;
    case 'turnover':
    case 'final':
      for (const hz of [165, 171]) hit('sawtooth', hz, hz, 0.069, 0.69, 0, 0.42);
      break;
  }
}

function silenceCourt() {
  active = false;
  for (const src of playing) {
    src.stop();
    src.disconnect();
  }
  playing.clear();
  if (ctx?.state === 'running') ctx.suspend().catch(() => {});
}
function pause() {
  broadcast.pause();
  silenceCourt();
}

export const sound = {
  mount: booth.mount,
  start: broadcast.start,
  stop() {
    pause();
    broadcast.stop();
    lastEvent = lastTick = -1;
    falling = airborne = false;
    lastMode = null;
  },
  enable(enabled) {
    if (disposed) return;
    booth.mute(!enabled);
    // Muted listeners still get the same rotating play-by-play captions.
    booth.resume();
    if (!enabled) return silenceCourt();
    booth.unlock();
    active = true;
    try {
      openAudio();
    } catch {
      /* Play silently without Web Audio. */
    }
  },
  tick(s) {
    if (disposed || (s.time === lastTick && s.event.id === lastEvent)) return;
    if (s.time < lastTick || s.event.id < lastEvent) {
      lastEvent = -1;
      lastMode = null;
    }
    const b = s.ball;
    const changed = lastEvent !== s.event.id;
    const dunk = b.mode === 'held' && s.players[b.owner]?.action === 'dunk';
    const caption = broadcast.tick(s);
    if (active) {
      if (ctx && ctx.state !== 'closed' && bus && noise) {
        if (changed) {
          if (s.event.basket) cue(s.event.basket);
          cue(s.event);
        }
        if (s.phase === 'play') {
          if (dunk && !airborne) {
            hit('noise', 420, 2100, 0.14, 0.62, 0, 0.19);
          } else if (b.mode === lastMode && (b.mode === 'held' || b.mode === 'loose')) {
            // The ball can cross the floor between two snapshots.
            if (falling && b.y > lastY && lastY < 0.52) bounce();
          } else if (b.mode !== lastMode && (b.mode === 'pass' || b.mode === 'lob' || b.mode === 'shot')) {
            hit('noise', 640, 1950, 0.11, 0.23, 0, 0.035);
          } else if (b.mode === 'held' && lastMode && lastMode !== 'net') {
            hit('noise', 950, 410, 0.22, 0.115);
          }
        }
      }
    }
    airborne = dunk;
    falling = b.mode === lastMode && b.y < lastY;
    lastMode = b.mode;
    lastY = b.y;
    lastTick = s.time;
    lastEvent = s.event.id;
    return caption;
  },
  pause,
  dispose() {
    pause();
    disposed = true;
    booth.dispose();
    ctx?.close().catch(() => {});
    ctx = bus = noise = null;
  },
};
