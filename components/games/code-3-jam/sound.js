import { pressure, eventAudio, fastBreak } from './broadcast.js';
import { createArena, arenaCredit } from './arena-audio.js';
// Short court sounds generated on the device. Simulation time drives contact
// cues even when a LAN client draws the same snapshot more than once.
let ctx, bus, effects, noise;
const arena = createArena('jam');
const levels = { announcer: 100, crowd: 80, music: 40 };
let teams = [],
  lastChance = false,
  previewTimer;
let active = false,
  disposed = false;
let lastTick = -1,
  lastEvent = -1,
  lastMode,
  lastY,
  falling,
  airborne,
  lastClock,
  lastOffense,
  breakCalled = false;
const playing = new Set();

// A pad-only start may precede the browser’s first trusted input gesture.
// Unlock on the next tap or key without replaying a backlog of court sounds.
function resumeAudio() {
  if (active && ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')) ctx.resume().catch(() => {});
}
function openAudio() {
  const API = window.AudioContext || window.webkitAudioContext;
  if (!API) return;
  if (!ctx || ctx.state === 'closed') {
    ctx = new API();
    window.addEventListener('pointerdown', resumeAudio);
    window.addEventListener('keydown', resumeAudio);
    bus = ctx.createDynamicsCompressor();
    bus.threshold.value = -12;
    bus.ratio.value = 6;
    bus.connect(ctx.destination);
    effects = ctx.createGain();
    effects.connect(bus);
    arena.attach(ctx, bus);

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
  gain.connect(effects);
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
    case 'tip':
      break;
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
      for (const hz of [165, 171]) hit('sawtooth', hz, hz, 0.069, 0.69, 0, 0.42);

      break;
  }
}

function pause() {
  active = false;
  clearTimeout(previewTimer);
  arena.stop();
  for (const src of playing) {
    src.stop();
    src.disconnect();
  }
  playing.clear();
  if (ctx?.state === 'running') ctx.suspend().catch(() => {});
}

export const sound = {
  enable(enabled) {
    if (!enabled || disposed) return pause();
    active = true;
    try {
      openAudio();
      arena.start();
    } catch {
      /* Play silently without Web Audio. */
    }
  },
  levels,
  credit: arenaCredit,
  volume(key, n) {
    if (!Object.hasOwnProperty.call(levels, key) || !Number.isFinite(n)) return;
    levels[key] = Math.min(100, Math.max(0, n));
    arena.volume(key, levels[key] / 100);
  },
  begin(names) {
    teams = names;
    lastChance = false;
    lastEvent = lastTick = -1;
    lastMode = lastClock = lastOffense = null;
    airborne = breakCalled = false;
  },
  preview() {
    this.enable(true);
    arena.cue('score', { detail: 'dunk', play: 'dunk' });
    clearTimeout(previewTimer);
    previewTimer = setTimeout(pause, 7800);
  },
  tick(s) {
    if (disposed || (s.time === lastTick && s.event.id === lastEvent)) return;
    if (s.time < lastTick || s.event.id < lastEvent) {
      lastEvent = -1;
      lastChance = false;
      lastMode = null;
    }
    const b = s.ball;
    const changed = lastEvent !== s.event.id;
    const dunk = b.mode === 'held' && s.players[b.owner]?.action === 'dunk';
    if (s.offense !== lastOffense || b.mode === 'net') breakCalled = false;
    if (active) {
      const open = fastBreak(s);
      arena.mix(pressure(s, open));
      if (changed) {
        const [key, options] = eventAudio(s, teams);
        arena.cue(key, options);
      }
      if (!lastChance && s.quarter >= 4 && s.clock <= 10 && s.clock > 0 && s.phase === 'play') {
        lastChance = true;
        arena.cue('last', { play: 'late' });
      }
      if (s.clock > 10) lastChance = false;
      if (open && !changed && !breakCalled) {
        breakCalled = true;
        arena.cue('drive', { play: 'breakaway', detail: 'breakaway', away: s.offense === 1 });
      }
      if (dunk && !airborne && !changed && !breakCalled) arena.cue('drive', { play: 'drive', away: s.offense === 1 });

      if (ctx?.state === 'running' && bus && noise) {
        // Sound the horn as the game clock hits zero, even if the ball
        // is still in flight. The eventual break must not buzz twice.
        if (lastClock > 0 && s.clock === 0) arena.cue('horn', { crowdOnly: true });
        if (changed) cue(s.event);
        if (s.phase === 'play') {
          if (dunk && !airborne) {
            hit('noise', 420, 2100, 0.14, 0.62, 0, 0.19);
          } else if (b.mode === lastMode && (b.mode === 'held' || b.mode === 'loose')) {
            // The ball can cross the floor between two snapshots.
            if (falling && b.y > lastY && lastY < 0.52) bounce();
          } else if (
            b.mode !== lastMode &&
            (b.mode === 'pass' || b.mode === 'lob' || b.mode === 'shot')
          ) {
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
    lastClock = s.clock;
    lastOffense = s.offense;
    lastTick = s.time;
    lastEvent = s.event.id;
  },
  pause,
  dispose() {
    pause();
    disposed = true;
    window.removeEventListener('pointerdown', resumeAudio);
    window.removeEventListener('keydown', resumeAudio);
    ctx?.close().catch(() => {});
    arena.dispose();
    ctx = bus = effects = noise = null;
  },
};
