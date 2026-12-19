// DEV patient-case playback. This is a deterministic timeline of the real
// game state machine, not a separate clinical model or invented outcome.
// Build only the selected clip on demand; the catalog itself is lightweight.
import { CASES, createCase, inputCase, advanceCase, drawCase, caseCaption } from "./airway-cases.mjs";
import { KEYS } from "./airway-game.mjs";

const OUTCOMES = {
  clean: "Clean attempt",
  recovery: "Missed cue and recovery",
  failure: "Failed attempt and backup rescue",
  smooth: "Smooth attempt",
  missed: "Missed cues and retry",
};
const TECHNIQUES = { stylet: "Stylet", bougie: "Bougie", cric: "Cric" };
const entries = [];
for (const p of CASES) {
  for (const technique of ["stylet", "bougie", "cric"]) {
    for (const outcome of technique === "cric" ? ["smooth", "missed"] : ["clean", "recovery", "failure"]) {
      entries.push(
        Object.freeze({
          id: `case-${p.seed}-${technique}-${outcome}`,
          title: `${p.name} · ${p.age} yr · ${TECHNIQUES[technique]}${technique === "cric" ? " · " + p.kitLabel : ""} · ${OUTCOMES[outcome]}`,
          category: `Airway patient cases · ${TECHNIQUES[technique]}`,
        }),
      );
    }
  }
}
export const CASE_REPLAYS = Object.freeze(entries);
const rhythmHz = [330, 392, 494, 587],
  STEP = 50;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const format = (ms) => Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0");
const actorFor = (s) =>
  ({
    brief: "Skills lab",
    show: "Watch and listen",
    echo: "Rhythm",
    quiz: "Anatomy quiz",
    insert: "Game simulation",
    verify: "Placement check",
    secure: "Secure",
    fasten: "Secure",
    recheck: "Recheck",
    complete: "Case complete",
    review: "Team review",
    crisis: "Monitor alert",
    escalate: "Backup crew",
  })[s] ?? "Team";
const isAlarm = (c) =>
  ["crisis", "escalate"].includes(c.round.stage) || (c.round.stage === "verify" && !c.round.confirmed);
function prng(seed, technique) {
  let s = (seed * 1664525 + { stylet: 917, bougie: 437, cric: 137 }[technique]) >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function decode(id) {
  const key = /^case-(\d+)-(stylet|bougie|cric)-(clean|recovery|failure|smooth|missed)$/.exec(id);
  if (!key || !CASE_REPLAYS.some((row) => row.id === id)) throw Error("Unknown patient case replay");
  return { seed: Number(key[1]), technique: key[2], outcome: key[3] };
}
function capture(c, actor, extra = "") {
  const caption = String(caseCaption(c) ?? "Fictional game simulation.");
  return {
    case: structuredClone(c),
    actor: actor || actorFor(c.round.stage),
    caption: extra ? caption + " " + extra : caption,
  };
}
// Replay building is pure apart from the selected game rules. Export this
// helper to validate all cases without allocating a browser canvas.
export function buildCaseTimeline(id) {
  const { seed, technique, outcome } = decode(id);
  const c = createCase(seed, technique, false, prng(seed, technique));
  if (!c?.round) throw Error("Patient case could not be created");
  const frames = [],
    sounds = [];
  let cursor = 0,
    lastCue = "",
    lastAlarm = -Infinity;
  const stage = () => c.round.stage;
  const note = (hz, duration = 0.22, alarm = false) => sounds.push({ at: cursor, hz, duration, alarm });
  function sample(actor = "", extra = "") {
    const live = c.round;
    const current = live.stage === "show" && live.lit >= 0 ? live.pattern[live.lit] : "";
    if (current && current !== lastCue) note(rhythmHz[KEYS.indexOf(current)] || 392);
    lastCue = current;
    if (isAlarm(c) && cursor - lastAlarm >= 950) {
      lastAlarm = cursor;
      note(660, 0.18, true);
    }
    const value = { at: cursor, ...capture(c, actor, extra) };
    if (frames.at(-1)?.at === cursor) frames[frames.length - 1] = value;
    else frames.push(value);
  }
  function hold(ms, actor = "", extra = "") {
    const limit = cursor + ms;
    while (cursor < limit) {
      sample(actor, extra);
      const delta = Math.min(STEP, limit - cursor);
      advanceCase(c, delta);
      cursor += delta;
    }
    sample(actor, extra);
  }
  function key(value, actor = "", extra = "") {
    const tone = KEYS.includes(value)
      ? rhythmHz[KEYS.indexOf(value)]
      : ["start", "cric", "retry"].includes(value)
        ? 345
        : value === "recheck"
          ? 587
          : 494;
    note(tone);
    inputCase(c, value);
    sample(actor, extra);
  }
  function requireStage(expected) {
    if (stage() !== expected)
      throw Error("Case replay " + id + ": expected " + expected + ", got " + stage());
  }
  function untilChange(from, max, actor = "", extra = "") {
    requireStage(from);
    const end = cursor + max;
    while (stage() === from && cursor < end) hold(Math.min(STEP, end - cursor), actor, extra);
    if (stage() === from) throw Error("Case replay " + id + ": timed out at " + from);
  }
  function repeatPattern(strategy) {
    requireStage("brief");
    hold(1400);
    key("start");
    untilChange("show", Math.max(20000, (c.round.beat || 640) * (c.round.pattern.length + 3)));
    requireStage("echo");
    hold(500);
    const pattern = [...c.round.pattern],
      beat = c.round.beat;
    for (const [i, expected] of pattern.entries()) {
      const wrong = strategy === "all" || (strategy === "one" && i === 0);
      const answer = wrong ? KEYS[(KEYS.indexOf(expected) + 1) % KEYS.length] : expected;
      key(answer, "Rhythm", wrong ? "A cue was missed." : "");
      if (i + 1 < pattern.length) hold(beat, "Rhythm", wrong ? "A cue was missed." : "");
    }
    if (stage() === "quiz") {
      hold(1550);
      const choice = c.round.quiz;
      key(choice, "Anatomy quiz", "The marked landmark is identified.");
    }
    untilChange("insert", 10000);
    requireStage("verify");
  }
  function finishConfirmed() {
    requireStage("verify");
    if (!c.round.confirmed) throw Error("Confirmed path did not verify in " + id);
    hold(1800);
    key("accept");
    requireStage("secure");
    hold(650);
    key("fastener");
    hold(800);
    key("lock");
    untilChange("fasten", 10000);
    requireStage("recheck");
    hold(1250);
    key("recheck");
    requireStage("complete");
    hold(2500);
  }
  function failAttempt() {
    requireStage("verify");
    if (c.round.confirmed) throw Error("Missed-cue path unexpectedly verified " + id);
    hold(2200, "Placement check", "The monitor warning is active.");
    // An intentionally unsuccessful simulated attempt; the model, rather
    // than this player, decides the review/backup outcome.
    key("accept", "Team review");
    requireStage("review");
  }
  if (technique === "cric") {
    repeatPattern(outcome === "missed" ? "all" : "clean");
    if (outcome === "missed") {
      failAttempt();
      hold(2400, "Team review");
      key("retry", "Skills lab");
      requireStage("brief");
      repeatPattern("clean");
    }
    finishConfirmed();
  } else {
    repeatPattern(outcome === "failure" ? "all" : outcome === "recovery" ? "one" : "clean");
    if (outcome === "failure") {
      failAttempt();
      untilChange("review", 8000);
      requireStage("crisis");
      untilChange("crisis", 18000);
      requireStage("escalate");
      hold(1500, "Backup crew");
      key("cric", "Backup crew");
      requireStage("brief");
      repeatPattern("clean");
      finishConfirmed();
    } else finishConfirmed();
  }
  if (stage() !== "complete") throw Error("Unfinished patient case replay " + id);
  return { frames, sounds, duration: cursor };
}

const styles = `
.d39-case-watch{--turq:#77efcf;--muted:#a9c7cf;display:flex;flex-direction:column;box-sizing:border-box;isolation:isolate;background:#081b29;color:#f5faf7;font:500 15px/1.35 system-ui,-apple-system,sans-serif;width:100%;height:100%;min-height:0;min-width:0;overflow:hidden;container-type:size}
.d39-case-watch *{box-sizing:border-box}
.d39-case-watch [hidden]{display:none!important}
.d39-case-watch header{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:clamp(8px,2.2cqh,20px) clamp(12px,3cqw,30px)}
.d39-case-watch h2{margin:0;font-size:clamp(15px,2.5cqw,24px);line-height:1.15}
.d39-case-watch .sub{color:var(--muted);font-size:clamp(11px,1.5cqw,14px);text-align:right;max-width:35%}
.d39-case-watch .stage{position:relative;flex:1;min-height:0;background:#0b2130;overflow:hidden}
.d39-case-watch .art{display:block;width:100%;height:100%}
.d39-case-watch .line{display:flex;gap:1em;align-items:center;padding:9px clamp(12px,3cqw,30px);background:#123346;min-height:3.8em;font-size:clamp(14px,2.1cqw,19px)}
.d39-case-watch .speaker{color:var(--turq);font-size:.78em;font-weight:850;text-transform:uppercase;letter-spacing:.045em;max-width:27%;flex-shrink:0}
.d39-case-watch .caption{margin:0;text-wrap:pretty}
.d39-case-watch .rack{display:flex;align-items:center;gap:clamp(5px,1.2cqw,14px);padding:5px clamp(8px,2.4cqw,24px) max(6px,env(safe-area-inset-bottom))}
.d39-case-watch button{border:1px solid #446373;border-radius:9px;color:#fff;background:#153448;min-height:42px;cursor:pointer;padding:6px clamp(8px,1.4cqw,15px);white-space:nowrap;font:650 clamp(12px,1.55cqw,15px) system-ui,sans-serif;touch-action:manipulation}
.d39-case-watch button.play{background:var(--turq);color:#06281f;min-width:5.5em;border-color:transparent}
.d39-case-watch :is(button,input):focus-visible{outline:2px solid #ffc265;outline-offset:2px}
.d39-case-watch input{margin:0;height:40px;flex:1;min-width:0;accent-color:var(--turq);cursor:pointer;touch-action:pan-y}
.d39-case-watch .stamp{font-size:clamp(11px,1.5cqw,15px);font-variant-numeric:tabular-nums;color:#d2e2ea;white-space:nowrap}
.d39-case-watch .pads{display:flex;justify-content:center;gap:clamp(5px,1cqw,12px);pointer-events:none;position:absolute;inset:auto 0 5%}
.d39-case-watch .pads span{display:grid;place-items:center;height:clamp(32px,9cqh,61px);aspect-ratio:1;background:#0a2237ee;border:2px solid #7892a7;color:#e6f4f8;font-weight:850;font-size:clamp(17px,4.2cqh,31px);border-radius:50%;box-shadow:0 4px 10px #040b19ad}
.d39-case-watch .pads .lit{border-color:#fff;background:var(--cue);color:#091520;box-shadow:0 0 21px var(--cue);transform:scale(1.12)}
.d39-case-watch .alarm{position:absolute;z-index:1;right:2%;top:3%;border:1px solid #ff7b72a8;background:#341827dd;color:#ffcdc8;padding:6px 10px;border-radius:8px;font:bold clamp(11px,1.5cqw,14px) system-ui}
.d39-case-watch .alarm .light{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff7e71;margin-right:6px}
@container(max-width:540px){.d39-case-watch .rack{display:grid;grid-template-columns:auto 1fr auto auto;gap:3px 8px}.d39-case-watch .rack input{grid-row:1;grid-column:1/-1;width:100%;height:28px}.d39-case-watch .stamp{text-align:center}.d39-case-watch .line{flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;min-height:87px}.d39-case-watch .speaker{max-width:100%}.d39-case-watch .sub{max-width:28%}}
@container(max-height:380px){.d39-case-watch header{padding:6px 10px}.d39-case-watch .line{flex-direction:row;align-items:center;min-height:2.6em;padding:5px 9px;font-size:12px;gap:8px}.d39-case-watch .speaker{max-width:26%}.d39-case-watch .rack button{min-height:32px}.d39-case-watch .rack input{height:25px}}
`;
const byRoot = new WeakMap();
export function startCaseReplay(root, id) {
  if (!root?.ownerDocument) throw Error("A patient case replay container is required");
  const item = CASE_REPLAYS.find((row) => row.id === id);
  if (!item) throw Error("Unknown patient case replay");
  byRoot.get(root)?.();
  const { frames, sounds, duration } = buildCaseTimeline(id);
  const doc = root.ownerDocument,
    win = doc.defaultView;
  const shell = doc.createElement("section");
  shell.className = "d39-case-watch";
  shell.setAttribute("aria-label", item.title + " replay");
  shell.innerHTML =
    "<style>" +
    styles +
    '</style><header><h2></h2><div class="sub">Fictional game simulation</div></header>' +
    '<div class="stage"><canvas class="art" role="img"></canvas><div class="pads" hidden aria-hidden="true"></div><div class="alarm" hidden role="status"><span class="light"></span>Monitor alarm · SIM</div></div>' +
    '<div class="line"><span class="speaker"></span><p class="caption" aria-live="polite" aria-atomic="true"></p></div>' +
    '<div class="rack"><button class="play" type="button">Pause</button><input type="range" value="0" min="0" step="10" aria-label="Replay timeline"><span class="stamp"></span>' +
    '<button class="again" type="button">Replay</button><button class="sound" type="button">Sound on</button></div>';
  root.replaceChildren(shell);
  const q = (s) => shell.querySelector(s),
    canvas = q(".art"),
    ctx = canvas.getContext("2d");
  const slider = q("input"),
    playButton = q(".play"),
    stamp = q(".stamp"),
    soundButton = q(".sound"),
    pads = q(".pads"),
    alarm = q(".alarm");
  q("h2").textContent = item.title;
  slider.max = String(duration);
  const cueColors = ["#76f3b0", "#ff9283", "#8ecbff", "#ffdc76"];
  for (const [i, key] of KEYS.entries()) {
    const el = doc.createElement("span");
    el.textContent = key;
    el.style.setProperty("--cue", cueColors[i]);
    pads.append(el);
  }
  let offset = 0,
    origin = win.performance.now(),
    playing = true,
    raf = 0,
    dead = false,
    lastTime = -1,
    lastSound = -1;
  let audio = null,
    enabled = true,
    activeTones = new Set(),
    lastCaption = "",
    lastActor = "",
    lastLit = "";
  const Audio = win.AudioContext || win.webkitAudioContext;
  const audioState = () => {
    const active = enabled && audio?.state === "running";
    soundButton.disabled = !Audio;
    soundButton.textContent = Audio ? (active ? "Mute" : "Sound on") : "No audio";
    soundButton.setAttribute(
      "aria-label",
      Audio ? (active ? "Mute sound" : "Turn sound on") : "Audio unavailable",
    );
  };
  function awaken() {
    if (!enabled || !Audio || dead) return;
    try {
      if (!audio) {
        audio = new Audio();
        audio.onstatechange = audioState;
      }
      if (audio.state === "suspended") audio.resume().then(audioState).catch(audioState);
    } catch {}
    audioState();
  }
  function stopSound() {
    for (const tone of activeTones) {
      try {
        tone.stop();
      } catch {}
    }
    activeTones.clear();
  }
  function tone(ev) {
    if (!enabled || audio?.state !== "running" || !playing || !ev.hz) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime;
    osc.type = ev.alarm ? "triangle" : "sine";
    osc.frequency.value = ev.hz;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(ev.alarm ? 0.07 : 0.105, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + ev.duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + ev.duration + 0.01);
    activeTones.add(osc);
    osc.onended = () => {
      activeTones.delete(osc);
      osc.disconnect();
      gain.disconnect();
    };
  }
  const now = () => (playing ? clamp(offset + win.performance.now() - origin, 0, duration) : offset);
  function frameAt(t) {
    let l = 0,
      r = frames.length;
    while (l + 1 < r) {
      const i = (l + r) >> 1;
      if (frames[i].at <= t) l = i;
      else r = i;
    }
    return frames[l];
  }
  function render(t, audible) {
    const f = frameAt(t),
      c = f.case,
      r = c.round;
    if (audible && t >= lastSound) {
      // Ignore stale events after a background/suspended browser frame.
      for (const ev of sounds) if (ev.at > lastSound && ev.at <= t && t - ev.at < 220) tone(ev);
      lastSound = t;
    }
    if (lastCaption !== f.caption) {
      q(".caption").textContent = f.caption;
      lastCaption = f.caption;
      canvas.setAttribute("aria-label", item.title + ". " + f.caption);
    }
    if (lastActor !== f.actor) {
      q(".speaker").textContent = f.actor;
      lastActor = f.actor;
    }
    pads.hidden = !["show", "echo"].includes(r.stage);
    const lit =
      r.stage === "show" && r.lit >= 0
        ? r.pattern[r.lit]
        : r.stage === "echo" && r.answers.length && r.age - r.answers.at(-1).at <= 220
          ? r.answers.at(-1).key
          : "";
    if (lastLit !== lit) {
      for (const [i, k] of KEYS.entries()) pads.children[i].classList.toggle("lit", k === lit);
      lastLit = lit;
    }
    alarm.hidden = !isAlarm(c);
    alarm.querySelector(".light").style.opacity = t % 950 < 450 ? "1" : ".45";
    drawCase(ctx, c, t);
    slider.value = String(Math.round(t));
    const formatted = format(t) + " / " + format(duration);
    if (stamp.textContent !== formatted) {
      stamp.textContent = formatted;
      slider.setAttribute("aria-valuetext", formatted);
    }
    lastTime = t;
  }
  function resize() {
    if (dead) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(win.devicePixelRatio || 1, 2, 1800 / Math.max(1, rect.width));
    const w = Math.max(1, Math.round(rect.width * ratio)),
      h = Math.max(1, Math.round(rect.height * ratio));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      render(now(), false);
    }
  }
  function animate() {
    if (dead || !playing) return;
    const t = now();
    if (t === duration || t - lastTime >= 1000 / 30) render(t, true);
    if (t >= duration) {
      offset = duration;
      playing = false;
      playButton.textContent = "Play";
      return;
    }
    raf = win.requestAnimationFrame(animate);
  }
  function pause() {
    offset = now();
    playing = false;
    win.cancelAnimationFrame(raf);
    stopSound();
    playButton.textContent = "Play";
    render(offset, false);
  }
  function resume(restart = false) {
    win.cancelAnimationFrame(raf);
    stopSound();
    awaken();
    if (restart || offset >= duration) {
      offset = 0;
      lastSound = -1;
    } else lastSound = offset - 1;
    origin = win.performance.now();
    playing = true;
    playButton.textContent = "Pause";
    render(offset, true);
    raf = win.requestAnimationFrame(animate);
  }
  playButton.onclick = () => (playing ? pause() : resume());
  q(".again").onclick = () => resume(true);
  soundButton.onclick = () => {
    if (enabled && audio?.state === "running") {
      enabled = false;
      stopSound();
      audioState();
    } else {
      enabled = true;
      awaken();
    }
  };
  slider.oninput = () => {
    stopSound();
    offset = clamp(Number(slider.value), 0, duration);
    origin = win.performance.now();
    lastSound = offset;
    render(offset, false);
  };
  const visibility = () => {
    if (doc.hidden && playing) pause();
  };
  doc.addEventListener("visibilitychange", visibility);
  const observer = win.ResizeObserver ? new win.ResizeObserver(resize) : null;
  observer?.observe(q(".stage"));
  win.addEventListener("resize", resize);
  function dispose() {
    if (dead) return;
    dead = true;
    playing = false;
    win.cancelAnimationFrame(raf);
    stopSound();
    observer?.disconnect();
    doc.removeEventListener("visibilitychange", visibility);
    win.removeEventListener("resize", resize);
    if (audio) {
      audio.onstatechange = null;
      audio.close().catch(() => {});
    }
    shell.remove();
    if (byRoot.get(root) === dispose) byRoot.delete(root);
  }
  byRoot.set(root, dispose);
  awaken();
  audioState();
  resize();
  resume(true);
  return dispose;
}
