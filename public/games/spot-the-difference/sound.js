// Narration is static audio. Never pass any entered text or progress to a
// speech service. Keep the short "hit" effect from ems-arcade/audio.ts.
let ctx, playingButton;
const voice = new Audio();
voice.preload = "none";
voice.volume = 0.84;
let muted = false;
let unlocked = false;
export function unlock() {
  unlocked = true;
  if (muted || !window.AudioContext) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
  } catch {
    /* Text and the native audio player still work. */
  }
}
export function quiet() {
  voice.pause();
  if (playingButton) {
    playingButton.classList.remove("playing");
    if (playingButton.matches(".read"))
      playingButton.setAttribute("aria-pressed", "false");
    playingButton = undefined;
  }
}
voice.onended = quiet;
voice.onerror = quiet;
export function toggle() {
  muted = !muted;
  if (muted) {
    quiet();
    if (ctx) void ctx.suspend().catch(() => {});
  } else if (unlocked) unlock();
  return muted;
}
export function read(id, button) {
  const stopping = button === playingButton;
  quiet();
  if (muted || !unlocked || stopping) return;
  playingButton = button;
  button.classList.add("playing");
  if (button.matches(".read")) button.setAttribute("aria-pressed", "true");
  voice.src = "voice/" + id + ".mp3";
  void voice.play().catch(() => {
    if (playingButton === button) quiet();
  });
}
export function pop(perfect = false) {
  if (!ctx || muted || !unlocked) return;
  const note = (f, end, seconds, level, offset, wave = "sine") => {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + offset;
    o.type = wave;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + seconds);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level * 0.32, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + seconds + 0.01);
  };
  note(225, 108, 0.11, 0.2, 0);
  note(266, 392, 0.23, 0.16, 0.12, "triangle");
  if (perfect) note(493, 520, 0.15, 0.09, 0.24);
}
