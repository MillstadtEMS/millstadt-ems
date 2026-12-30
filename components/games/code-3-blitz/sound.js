import { createArena, arenaCredit } from './arena-audio.js';

const arena = createArena('blitz');
const levels = { crowd: 80, music: 40, announcer: 100 };
for (const [channel, percent] of Object.entries(levels)) arena.volume(channel, percent / 100);
let ctx,
  master,
  previewTimer,
  active = false,
  enabled = true;

// A gamepad can open the game before a browser accepts autoplay. Retry
// suspension on a real key or tap, including the on-field touch controls.
function resume() {
  if (enabled && ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')) ctx.resume().catch(() => {});
}
function unlock() {
  if (!enabled) return;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.connect(ctx.destination);
      arena.attach(ctx, master);
      window.addEventListener('keydown', resume);
      window.addEventListener('pointerdown', resume);
    }
    resume();
  } catch {
    // The HUD still supplies every call when audio is unavailable.
  }
}

// Only the short menu click and pad impacts use local oscillators.
function fx(start, end, duration, level, type = 'sine') {
  if (!enabled || !master || ctx.state !== 'running') return;
  const t = ctx.currentTime,
    g = ctx.createGain(),
    o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(start, t);
  o.frequency.exponentialRampToValueAtTime(end, t + duration);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + duration);
}
function hush() {
  active = false;
  clearTimeout(previewTimer);
  previewTimer = null;
  arena.stop();
}

export const sound = {
  unlock,
  levels,
  credit: arenaCredit,
  get on() {
    return enabled;
  },
  toggle() {
    enabled = !enabled;
    if (master) master.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.008);
    if (!enabled) hush();
    else unlock();
  },
  volume(channel, percent) {
    if (!Object.hasOwnProperty.call(levels, channel) || !Number.isFinite(percent)) return;
    levels[channel] = Math.max(0, Math.min(100, percent));
    arena.volume(channel, levels[channel] / 100);
  },
  tap() {
    unlock();
    fx(490, 790, 0.095, 0.085, 'triangle');
  },
  preview() {
    if (!enabled || active) return;
    unlock();
    clearTimeout(previewTimer);
    arena.start();
    arena.cue('score', { detail: 'touchdown', play: 'touchdown', away: false });
    previewTimer = setTimeout(hush, 7800);
  },
  endPreview() {
    if (previewTimer) hush();
  },
  play() {
    if (!enabled || active) return;
    if (previewTimer) hush();
    active = true;
    arena.start();
  },
  mix(levels) {
    if (active) arena.mix(levels);
  },
  cue(key, data, hit) {
    if (!active) return;
    if (hit) {
      fx(156, 31, 0.4, 0.45);
      fx(430, 45, 0.155, 0.13, 'sawtooth');
    }
    arena.cue(key, data);
  },
  hush,
  dispose() {
    hush();
    window.removeEventListener('keydown', resume);
    window.removeEventListener('pointerdown', resume);
    arena.dispose();
    ctx?.close().catch(() => {});
    ctx = master = null;
  },
};
