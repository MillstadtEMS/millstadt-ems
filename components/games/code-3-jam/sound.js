// Short court sounds generated on the device. Simulation time drives contact
// cues even when a LAN client draws the same snapshot more than once.
let ctx, bus, noise, speaking;
let active = false,
  disposed = false;
let lastTick = -1,
  lastEvent = -1,
  lastLine = -Infinity,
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
function crowd(loud) {
  const gain = loud ? 0.21 : 0.13;
  hit('noise', 530, 1000, gain, 1.65, 0.03, 0.29);
  hit('noise', 1870, 950, gain * 0.52, 1.4, 0.18, 0.18);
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
      crowd(false);
      break;
    case 'shove':
    case 'block':
      hit('noise', 1600, 190, 0.48, 0.24);
      hit('sine', 205, 47, 0.33, 0.24);
      if (e.type === 'block') crowd(false);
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
      crowd(true);
      break;
    case 'basket':
    case 'three':
      hit('noise', 6200, 900, 0.31, 0.37, 0, 0.04);
      hit('noise', 2700, 450, 0.17, 0.27, 0.095);
      crowd(e.type === 'three');
      break;
    case 'break':
    case 'turnover':
    case 'final':
      for (const hz of [165, 171]) hit('sawtooth', hz, hz, 0.069, 0.69, 0, 0.42);
      if (e.type === 'final') crowd(true);
      break;
  }
}

function quietVoice() {
  if (!speaking) return;
  speaking = null;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* Some embedded browsers disable speech. */
  }
}
function announce(e, time) {
  const priority = ['fire', 'shatter', 'final', 'break'].includes(e.type);
  if (
    !e.text ||
    (!priority &&
      (time - lastLine < 2.35 ||
        !['tip', 'dunk', 'oop', 'block', 'three', 'basket', 'turnover'].includes(e.type)))
  )
    return;
  try {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return;
    // An empty voice list is normal in WebViews. Never fall back to the
    // system default, which may send the call to an online speech service.
    const voice = synth.getVoices().find((v) => v.localService === true && /^en(?:[-_]|$)/i.test(v.lang));
    if (!voice || (!priority && synth.speaking)) return;
    quietVoice();
    const line = new window.SpeechSynthesisUtterance(e.text);
    line.voice = voice;
    line.lang = voice.lang;
    line.rate = 1.14;
    line.pitch = 0.87;
    line.volume = 0.8;
    line.onend = line.onerror = () => {
      if (speaking === line) speaking = null;
    };
    speaking = line;
    synth.speak(line);
    lastLine = time;
  } catch {
    speaking = null;
  } // The game always displays its own captions.
}

function pause() {
  active = false;
  quietVoice();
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
    } catch {
      /* Play silently without Web Audio. */
    }
    try {
      window.speechSynthesis?.getVoices();
    } catch {
      /* Captions only. */
    }
  },
  tick(s) {
    if (disposed || (s.time === lastTick && s.event.id === lastEvent)) return;
    if (s.time < lastTick || s.event.id < lastEvent) {
      lastEvent = -1;
      lastLine = -Infinity;
      lastMode = null;
    }
    const b = s.ball;
    const changed = lastEvent !== s.event.id;
    const dunk = b.mode === 'held' && s.players[b.owner]?.action === 'dunk';
    if (active) {
      if (changed) announce(s.event, s.time);
      if (ctx && ctx.state !== 'closed' && bus && noise) {
        if (changed) cue(s.event);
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
  },
  pause,
  dispose() {
    pause();
    disposed = true;
    ctx?.close().catch(() => {});
    ctx = bus = noise = null;
  },
};
