import { createBooth } from './booth/mixer.js';

// Both local play and LAN use the same public game snapshot. Do not infer any
// upcoming play from private picks or replay a call from the slow-motion tape.
export function commentary(mix, impact) {
  let teams, lastEvent, lastSnap, driveRound, late, ended, caption;
  function start(home, away) {
    teams = [home, away];
    lastEvent = lastSnap = driveRound = -1;
    late = ended = false;
    caption = '';
    mix.start({ home, away });
  }
  function tick({ stage, round, s }) {
    if (ended || stage === 'replay') return caption;
    const close = Math.abs(s.score[0] - s.score[1]) <= 7;
    const finalSeconds = s.quarter === 4 && s.clock <= 15;
    mix.pressure(close, finalSeconds);
    const call = (key, fields) => (caption = mix.cue(key, fields));
    if (stage === 'final') {
      ended = true;
      const winner = Number(s.score[1] > s.score[0]);
      return s.score[0] === s.score[1] ? call('tie') : call('win', { team: teams[winner] });
    }
    if (stage !== 'live' && stage !== 'dead') return '';
    const snap = lastSnap !== round;
    if (snap) {
      lastSnap = round;
      caption = '';
    }
    if (s.callKey && s.event !== lastEvent) {
      lastEvent = s.event;
      if (s.hit) impact();
      // A score that erases a deficit deserves the rally call.
      const lead = s.score[s.off] - s.score[1 - s.off];
      if (s.callKey === 'touchdown' && lead >= 0 && lead < 7) return call('comeback');
      return call(s.callKey);
    }
    if (s.end || stage !== 'live') return caption;
    if (snap && s.down === 4) return call('fourthDown');
    if (snap && s.los > 90) return call('goalLine');
    if (finalSeconds && !late && s.clock > 0) {
      late = true;
      return call('late');
    }
    const runner = s.players[s.carrier];
    if (driveRound !== round && !s.flight && runner.y >= s.los + 8 && runner.vy > 6) {
      driveRound = round;
      return call('drive');
    }
    return caption;
  }
  return { start, tick };
}

const mix = createBooth('blitz');
let ctx, enabled = true, paused = false;
function unlock() {
  if (!enabled || paused) return;
  mix.unlock();
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch {}
}
function fx(start, end, duration, level, type = 'sine', delay = 0) {
  if (!enabled || !ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay,
    g = ctx.createGain(),
    o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(start, t);
  o.frequency.exponentialRampToValueAtTime(end, t + duration);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(t);
  o.stop(t + duration);
}

const announcer = commentary(mix, () => {
  fx(156, 31, 0.4, 0.45);
  fx(430, 45, 0.155, 0.13, 'sawtooth');
});
export const sound = {
  mount: mix.mount,
  start(home, away) {
    paused = false;
    unlock();
    announcer.start(home, away);
  },
  tick: announcer.tick,
  get on() {
    return enabled;
  },
  toggle() {
    enabled = !enabled;
    mix.mute(!enabled);
    if (!enabled) ctx?.suspend().catch(() => {});
    else unlock();
  },
  tap() {
    unlock();
    fx(490, 790, 0.095, 0.085, 'triangle');
  },
  snap() {
    fx(1400, 1790, 0.21, 0.053);
    fx(1750, 1550, 0.14, 0.044, 'sine', 0.15);
  },
  pause() {
    paused = true;
    mix.pause();
    ctx?.suspend().catch(() => {});
  },
  resume() {
    paused = false;
    mix.resume();
    unlock();
  },
  hush() {
    paused = false;
    mix.stop();
  },
  dispose() {
    mix.dispose();
    ctx?.close().catch(() => {});
    ctx = null;
  },
};
