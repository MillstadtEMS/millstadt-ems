// All speech must stay on-device. Captions still work without a local voice.
let ctx,
  enabled = true,
  spoken = false;
function unlock() {
  if (!enabled) return;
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
function hush() {
  if (spoken) window.speechSynthesis?.cancel();
  spoken = false;
}
export const sound = {
  unlock,
  get on() {
    return enabled;
  },
  toggle() {
    enabled = !enabled;
    if (!enabled) hush();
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
  call(s) {
    if (!enabled || !s.call) return;
    if (s.hit) {
      fx(156, 31, 0.4, 0.45);
      fx(430, 45, 0.155, 0.13, 'sawtooth');
    }
    if (s.end?.kind === 'touchdown') for (const f of [164, 204, 246]) fx(f * 0.97, f, 1.3, 0.075, 'sawtooth');
    try {
      const voice = window.speechSynthesis.getVoices().find((v) => v.localService && /^en[-_]/i.test(v.lang));
      if (!voice) return;
      hush();
      const line = new SpeechSynthesisUtterance(s.call);
      line.voice = voice;
      line.pitch = 0.88;
      line.rate = 1.13;
      line.volume = 0.88;
      window.speechSynthesis.speak(line);
      spoken = true;
    } catch {}
  },
  hush,
  dispose() {
    hush();
    ctx?.close().catch(() => {});
    ctx = null;
  },
};
