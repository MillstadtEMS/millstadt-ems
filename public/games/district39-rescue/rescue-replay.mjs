// District 39 watch mode. Each clip advances the same state machines players
// use. Store scene snapshots at action boundaries for deterministic seeking.
import { renderAirway, AIRWAY_LANDMARKS } from "./airway-view.mjs";
import { newRound, advance, play, ROUTES, KEYS } from "./airway-game.mjs";
import { renderIncident } from "./incident-view.mjs";
import { createRescueWorld } from "./rescue-world.mjs";
import { getPracticeHomes } from "./rescue-homes.mjs";

const group = (category, items) => items.map(([id, title]) => Object.freeze({ id, title, category }));
export const REPLAYS = Object.freeze([
  ...group("House fires", [
    ["house-1", "One-room fire"],
    ["house-2", "Two-room fire"],
    ["house-3", "Several rooms burning"],
    ["house-4", "Most of the house"],
    ["house-5", "Fully involved house"],
    ["room-search", "Room search and window rescue"],
    ["window", "Resident escapes through a window"],
    ["officer", "Police officer assists"],
    ["neighbor", "Neighbor helps a resident"],
    ["firefighter", "Backup firefighter rescue"],
  ]),
  ...group("Rescue", [
    ["tower", "Tin Man water tower"],
    ["arch", "ARCH landing and EMS handoff"],
  ]),
  ...group("Airway lab", [
    ...Object.entries(ROUTES).map(([k, v]) => [k, v]),
    ["partial", "Limited view and recovery"],
    ["esophageal", "Esophageal placement and team rescue"],
    ["ng-error", "NG placement alert"],
    ["anatomy", "Identify all four landmarks"],
  ]),
]);
const minmax = (x, a, b) => Math.max(a, Math.min(x, b));
const format = (ms) => Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0");
const notesHz = [330, 392, 494, 587];
const clone = (s) => JSON.parse(JSON.stringify(s));
const seedOf = { window: 0, officer: 1, neighbor: 8, firefighter: 2 };
const isAssist = (id) => Object.hasOwn(seedOf, id);

function incidentStory(id, homeId, add) {
  const kind = id === "tower" || id === "arch" ? id : "house";
  const stage = id.startsWith("house-") ? Number(id.slice(6)) : id === "room-search" ? 3 : 1;
  const seed = seedOf[id] ?? stage * 43 + 9;
  const opts = {};
  if (kind === "house") {
    const homes = getPracticeHomes();
    const selected =
      homeId == null || homeId === "" ? homes[(stage * 53 + seed) % homes.length].id : String(homeId);
    opts.homeId = /^\d+$/.test(selected) ? "home-" + selected : selected;
    opts.occupants = id === "room-search" ? 2 : 1;
    const probe = createRescueWorld({ seed }).start(kind, { ...opts, reportDelay: 0 });
    const intervals = [0, 0, 1, 2, 4, 5][stage];
    opts.reportDelay = Math.min(480, intervals * probe.fire.interval + 8);
  }
  const world = createRescueWorld({ seed });
  let s = world.start(kind, opts);
  const site = s.location.label;
  const frame = (ms, actor, caption, action = "", note = null) =>
    add(ms, { actor, caption, action, site, scene: s, note });
  function act(action, ms, actor, caption) {
    const a = world.actions().find((a) => a.id === action);
    if (!a) throw Error("Unavailable replay action " + action);
    frame(ms, actor, caption || a.label, action);
    const result = world.act(action, { id: actor, service: a.service === "any" ? "solo" : a.service });
    if (!result.ok) throw Error(result.error);
    s = result.state;
  }
  function tick(n, actor, caption, ms = 1000) {
    for (let i = 0; i < n; i++) {
      frame(ms, actor, caption);
      s = world.tick(1);
    }
  }
  if (kind === "house") {
    frame(
      2450,
      "Dispatch",
      s.fire.label + " · Call received " + format(1000 * s.fire.reportDelay) + " after ignition.",
      null,
      740,
    );
    act(
      "respond",
      1850,
      "Engine 32",
      s.people.length === 1 ? "One resident is still inside." : "Two residents are still inside.",
    );
    if (isAssist(id)) {
      const person = s.people[0];
      act(
        "check:" + person.roomId,
        1800,
        "Search team",
        "The flashlight sweeps the " + person.room.toLowerCase() + ".",
      );
      frame(1500, "Search team", "A resident signals from the window.");
      s = world.tick(person.assistAt - 1);
      tick(1, "Dispatch", "Time passes. The backup plan takes over.");
      tick(3, "Rescue", s.events.at(-1).message);
    } else {
      for (const person of s.people) {
        if (id === "room-search") {
          const clear = s.fire.rooms.find((r) => !r.checked && !s.people.some((p) => p.roomId === r.id));
          if (clear)
            act(
              "check:" + clear.id,
              1500,
              "Search team",
              "The " + clear.label.toLowerCase() + " is clear.",
            );
        }
        act(
          "check:" + person.roomId,
          1900,
          "Search team",
          "Looking for " + person.label.toLowerCase() + " in the " + person.room.toLowerCase() + ".",
        );
        act(
          "escort:" + person.id,
          2350,
          "Rescue crew",
          "A firefighter reaches the resident at the window.",
        );
        act(
          "guide:" + person.id,
          2400,
          "Rescue crew",
          "The crew escorts the resident to the assembly point.",
        );
      }
    }
    const unchecked = s.fire.rooms.filter((r) => !r.checked);
    for (const room of unchecked)
      act("check:" + room.id, 500, "Search team", "The crew checks the remaining rooms.");
    const fires = s.fire.rooms.filter((r) => r.burning);
    for (const room of fires)
      act(
        "contain:" + room.id,
        fires.length > 3 ? 1300 : 1950,
        "Engine 32",
        "The crew controls the fire in the " + room.label.toLowerCase() + ".",
      );
    act("clear", 1050, "Command", "All rooms checked. Everyone is accounted for.");
  } else if (kind === "tower") {
    frame(2000, "Dispatch", s.tower.scenario + " · " + s.tower.level + ".", null, 740);
    act("respond", 2000, "Engine 32", "The rescue team arrives at the Tin Man.");
    act(
      "tower-contact",
      1700,
      "Rescue crew",
      "The visitor signals from the " + s.tower.level.toLowerCase() + ".",
    );
    act("tower-team", 3300, "Rescue crew", "The rescue platform rises to the visitor.");
    act("tower-reach", 2250, "Rescue crew", "A firefighter welcomes the visitor aboard.");
    act("tower-return", 3450, "Rescue crew", "The platform brings them both safely to the ground.");
    act("clear", 1200, "Command", "Rescue complete. The crew checks in at the base.");
  } else {
    frame(1900, "Dispatch", "An air medical transfer is requested at " + site + ".", null, 740);
    act("respond", 1700, "Medic 3935", "The ambulance arrives at the transfer point.");
    act("request-arch", 1150, "Medic 3935", "The ground crew requests ARCH.");
    const early = (key, actor, caption) => {
      act(key, 1500, actor, caption);
      s = world.tick(2);
    };
    early("lz:0", "Fire crew", "The fire crew selects the game landing zone.");
    early("care:0", "EMS", "The ambulance crew meets the patient.");
    early("lz:1", "Fire crew", "The landing zone is marked.");
    early("care:1", "EMS", "The team completes its simulated patient check.");
    early("lz:2", "Fire crew", "The crew sends the landing zone status to ARCH.");
    early("care:2", "EMS", "The crew moves the patient to the transfer point.");
    tick(s.arch.eta, "ARCH", "The helicopter approaches the landing zone.", 440);
    tick(s.arch.eta, "ARCH", "The flight crew brings the aircraft down.");
    act("handoff", 2900, "EMS", "The ground crew hands the patient over to ARCH.");
    tick(s.arch.eta, "ARCH", "The flight crew departs with the patient.", 740);
  }
  if (!s.complete) throw Error("Unfinished scene in replay " + id);
  frame(
    2450,
    "Call complete",
    kind === "arch"
      ? "The transfer is complete. Medic 3935 is clear."
      : "Everyone is safe. The crew is ready for the next call.",
    "",
    587,
  );
}
function skillStory(id, add) {
  const catalog = Object.fromEntries(AIRWAY_LANDMARKS.map((m) => [m.id, m.label]));
  if (id === "anatomy") {
    for (const m of AIRWAY_LANDMARKS) {
      add(1700, {
        actor: "Anatomy quiz",
        caption: "Which structure is highlighted?",
        quiz: m.id,
        route: "oral",
        note: 392,
      });
      add(1650, {
        actor: "Landmark " + m.number,
        caption: m.label + ".",
        quiz: m.id,
        route: "oral",
        note: 587,
      });
    }
    add(3750, {
      actor: "Review",
      caption: "All four landmarks in a frozen scope view.",
      labels: true,
      route: "oral",
    });
    return;
  }
  const route = id === "partial" ? "nasal" : id === "esophageal" ? "oral" : id === "ng-error" ? "ng" : id;
  let seed = 930 + id.length;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const r = newRound(route, random);
  const shot = (ms, actor, caption, extra = {}) =>
    add(ms, { actor, caption, route, round: clone(r), ...extra });
  shot(1390, "Skills lab", "Simulated game sequence. The team checks placement separately.");
  play(r, "start");
  advance(r, 400);
  for (const [i, key] of r.pattern.entries()) {
    shot(r.beat, "Listen", "Watch the pattern and listen to the beat.", {
      pads: r.pattern,
      lit: i,
      key,
      note: notesHz[KEYS.indexOf(key)],
    });
    advance(r, r.beat);
  }
  const answers = [];
  shot(540, "Echo", "The player repeats the pattern.");
  for (const [i, key] of r.pattern.entries()) {
    const wrong = (id === "partial" && i === 1) || ((id === "esophageal" || id === "ng-error") && i < 2);
    const echo = wrong ? KEYS[(KEYS.indexOf(key) + 1) % KEYS.length] : key;
    answers.push(echo);
    advance(r, r.beat);
    play(r, echo);
    shot(
      r.beat,
      "Echo",
      wrong ? "Missed cue. The team will review the result." : "The player echoes the rhythm.",
      { pads: [...answers], lit: i, key: echo, wrong, note: notesHz[KEYS.indexOf(echo)], phase: "view" },
    );
  }
  if (r.stage === "quiz") {
    shot(1800, "Anatomy quiz", "The game pauses to identify the marked structure.", { quiz: r.quiz });
    const name = catalog[r.quiz];
    play(r, r.quiz);
    shot(1550, "Landmark identified", name + ". Placement still needs a separate check.", {
      quiz: r.quiz,
      note: 587,
    });
  }
  if (r.stage !== "insert") throw Error("Missing insertion animation " + id);
  shot(
    1900,
    "Simulation",
    r.variant === "partial"
      ? "The view is partly obscured."
      : route === "cric"
        ? "The team works on a bloodless task trainer."
        : "The simulated attempt plays back.",
    { phase: "insert" },
  );
  advance(r, 1900);
  const report =
    route === "ng"
      ? r.confirmed
        ? "The simulated film report confirms gastric placement."
        : "The film report flags the NG tube in the airway."
      : r.confirmed
        ? "The simulated monitor and crew report agree."
        : "The monitor and crew report do not confirm placement.";
  shot(2750, "Placement check", report, { phase: "verify", monitor: route !== "ng" });
  if (!r.confirmed) {
    if (id === "esophageal") {
      shot(2200, "Missed warning", "The warning goes unnoticed as the game clock advances.", {
        phase: "verify",
        monitor: true,
        note: 196,
      });
      advance(r, 20000);
    } else play(r, "stop");
    shot(2300, "Team review", r.reason, { phase: "verify", note: 247 });
    shot(3950, "Backup crew", r.feedback, { phase: "view" });
  } else {
    play(r, "accept");
    play(r, "fastener");
    shot(1400, "Secure", "The game fastener is ready.", { phase: "placed" });
    play(r, "lock");
    shot(1200, "Secure", "The team locks the fastener.", { phase: "secure", note: 494 });
    advance(r, 1200);
    shot(
      1700,
      "Recheck",
      route === "ng"
        ? "The team reviews the simulated film again."
        : "The team checks the placement again.",
      { phase: "secure", monitor: route !== "ng" },
    );
    play(r, "recheck");
    shot(
      2150,
      "Round complete",
      "The team completes the simulation. Rhythm score " + r.quality + " / 100.",
      { phase: "complete", note: 587 },
    );
  }
  if (!["complete", "review"].includes(r.stage)) throw Error("Unfinished skill replay " + id);
}
function buildStory(item, homeId) {
  const frames = [];
  let duration = 0;
  const add = (ms, data) => {
    frames.push({ start: duration, ms, ...data });
    duration += ms;
  };
  if (item.category === "Airway lab") skillStory(item.id, add);
  else incidentStory(item.id, homeId, add);
  return { frames, duration };
}

const styles = `
.d39-watch{--turq:#77efcf;--sand:#f5cd89;--muted:#a9c7cf;background:#081b29;color:#f5faf7;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;box-sizing:border-box;isolation:isolate;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;container-type:size}
.d39-watch *{box-sizing:border-box}
.d39-watch [hidden]{display:none!important}
.d39-watch .stage{position:relative;min-height:0;flex:1;overflow:hidden;background:#0b2130}
.d39-watch canvas{display:block;width:100%;height:100%}
.d39-watch header{display:flex;align-items:center;justify-content:space-between;padding:clamp(8px,2.3cqh,20px) clamp(12px,3.2cqw,32px);gap:12px}
.d39-watch h2{font-size:clamp(15px,2.4cqw,25px);line-height:1.14;margin:0;letter-spacing:-.02em}
.d39-watch .sub{color:var(--muted);text-align:right;font-size:clamp(11px,1.55cqw,15px);line-height:1.25;max-width:40%}
.d39-watch .line{min-height:3.6em;display:flex;align-items:center;gap:1em;padding:9px clamp(12px,3.2cqw,32px);font-size:clamp(14px,2cqw,19px);line-height:1.32;background:#123346}
.d39-watch .speaker{color:var(--turq);font-size:.8em;text-transform:uppercase;letter-spacing:.065em;font-weight:800;flex:0 0 auto;max-width:27%}
.d39-watch .caption{margin:0;text-wrap:pretty}
.d39-watch .rack{padding:4px clamp(8px,2.5cqw,26px) max(5px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:clamp(5px,1.2cqw,14px)}
.d39-watch button{min-height:42px;padding:5px clamp(7px,1.4cqw,17px);border:1px solid #446373;border-radius:9px;color:inherit;background:#153448;font:650 clamp(12px,1.55cqw,15px) system-ui,sans-serif;cursor:pointer;touch-action:manipulation;white-space:nowrap}
.d39-watch button.play{background:var(--turq);color:#06281f;min-width:5.5em;border-color:transparent}
.d39-watch button:focus-visible,.d39-watch input:focus-visible{outline:2px solid #ffc265;outline-offset:2px}
.d39-watch input{margin:0;flex:1;min-width:0;accent-color:var(--turq);cursor:pointer;height:40px;touch-action:pan-y}
.d39-watch .stamp{white-space:nowrap;color:#d2e2ea;font-weight:600;font-size:clamp(11px,1.5cqw,15px);font-variant-numeric:tabular-nums}
.d39-watch .pads{position:absolute;inset:auto 0 5%;display:flex;justify-content:center;gap:clamp(5px,1cqw,12px);pointer-events:none}
.d39-watch .pads span{display:grid;place-items:center;height:clamp(30px,9cqh,62px);aspect-ratio:1;color:#e6f4f8;background:#091d30eb;border:2px solid #668da0;border-radius:50%;font-weight:850;font-size:clamp(16px,4.3cqh,32px);box-shadow:0 4px 10px #040b19ad;transition:transform .1s ease}
.d39-watch .pads .lit{color:#071b2d;background:var(--cue);border-color:#fff;transform:scale(1.14);box-shadow:0 0 23px var(--cue)}
.d39-watch .trace{position:absolute;left:2%;bottom:5%;background:#061d2af2;border:1px solid #7a9e9d75;border-radius:9px;padding:6px 9px;width:clamp(80px,22cqw,226px);font-weight:700;color:var(--sand);font-size:clamp(10px,1.25cqw,14px)}
.d39-watch .trace canvas{width:100%;height:auto}
@container(max-width:540px){.d39-watch .rack{display:grid;grid-template-columns:auto 1fr auto auto;gap:2px 8px}.d39-watch .rack input{grid-column:1/-1;grid-row:1;height:26px;width:100%}.d39-watch .stamp{text-align:center}.d39-watch .line{gap:5px;flex-direction:column;align-items:flex-start;justify-content:center;min-height:88px}.d39-watch .speaker{max-width:100%}.d39-watch .sub{max-width:35%}.d39-watch .trace{bottom:2%}}
@container(max-height:380px){.d39-watch .line{min-height:2.65em;font-size:12px;gap:8px;padding:4px 9px;flex-direction:row;align-items:center;justify-content:flex-start}.d39-watch header{padding:6px 10px}.d39-watch .speaker{max-width:26%}.d39-watch .rack button{min-height:32px}.d39-watch .rack input{height:25px}.d39-watch .trace{width:90px}}
@media(prefers-reduced-motion:reduce){.d39-watch .pads span{transition:none}}
`;
function drawMonitor(canvas, ms, confirmed) {
  const ctx = canvas.getContext("2d"),
    { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.beginPath();
  ctx.strokeStyle = "#ffd288";
  ctx.lineWidth = 4;
  for (let x = 0; x < w; x++) {
    const u = (x + ms * 0.069) % 94;
    const y =
      h * 0.81 -
      (confirmed
        ? minmax(Math.min((u - 7) / 6, (69 - u) / 6), 0, 1) * (h * 0.43 + u * 0.15)
        : Math.sin(u * 0.19) * 1.6);
    if (x) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
}
const controllerByRoot = new WeakMap();
export function startReplay(root, id, { homeId } = {}) {
  if (!root?.ownerDocument) throw Error("A replay container is required");
  const item = REPLAYS.find((r) => r.id === id);
  if (!item) throw Error("Unknown replay: " + id);
  controllerByRoot.get(root)?.();
  const { frames, duration } = buildStory(item, homeId);
  const doc = root.ownerDocument,
    win = doc.defaultView;
  const shell = doc.createElement("section");
  shell.className = "d39-watch";
  shell.setAttribute("aria-label", item.title + " replay");
  shell.innerHTML =
    "<style>" +
    styles +
    '</style><header><h2></h2><div class="sub"></div></header>' +
    '<div class="stage"><canvas class="art" role="img"></canvas><div class="pads" hidden></div><div class="trace" hidden>CO₂ · SIM<canvas width="300" height="78"></canvas></div></div>' +
    '<div class="line"><span class="speaker"></span><p aria-live="polite" aria-atomic="true" class="caption"></p></div>' +
    '<div class="rack"><button type="button" class="play">Pause</button><input type="range" min="0" value="0" step="10" aria-label="Replay timeline"><span class="stamp"></span>' +
    '<button type="button" class="again">Replay</button><button type="button" class="sound">Sound on</button></div>';
  root.replaceChildren(shell);
  const q = (s) => shell.querySelector(s),
    canvas = q(".art"),
    ctx = canvas.getContext("2d"),
    pads = q(".pads"),
    monitor = q(".trace");
  const playButton = q(".play"),
    slider = q("input"),
    soundButton = q(".sound"),
    stamp = q(".stamp");
  q("h2").textContent = item.title;
  q(".sub").textContent = frames[0].site || "Game simulation";
  slider.max = String(duration);
  let offset = 0,
    origin = win.performance.now(),
    playing = true,
    dead = false,
    raf = 0,
    lastFrame = null,
    lastTime = -1;
  let audio = null,
    enabled = true,
    activeTones = new Set();
  const audioAvailable = win.AudioContext || win.webkitAudioContext;
  function audioState() {
    soundButton.disabled = !audioAvailable;
    const live = enabled && audio?.state === "running";
    soundButton.textContent = !audioAvailable ? "No audio" : live ? "Mute" : "Sound on";
    soundButton.setAttribute(
      "aria-label",
      !audioAvailable ? "Audio is unavailable" : live ? "Mute sound" : "Turn sound on",
    );
  }
  function awaken() {
    if (!enabled || !audioAvailable || dead) return;
    try {
      if (!audio) {
        audio = new audioAvailable();
        audio.onstatechange = audioState;
      }
      if (audio.state === "suspended") audio.resume().then(audioState).catch(audioState);
    } catch {}
    audioState();
  }
  function stopSound() {
    for (const o of activeTones) {
      try {
        o.stop();
      } catch {}
    }
    activeTones.clear();
  }
  function tone(hz) {
    if (!hz || !enabled || audio?.state !== "running" || !playing) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime;
    osc.type = "sine";
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.105, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.23);
    activeTones.add(osc);
    osc.onended = () => {
      activeTones.delete(osc);
      osc.disconnect();
      gain.disconnect();
    };
  }
  const now = () => (playing ? minmax(offset + win.performance.now() - origin, 0, duration) : offset);
  function frameAt(t) {
    let l = 0,
      r = frames.length;
    while (l + 1 < r) {
      const m = (l + r) >> 1;
      if (frames[m].start <= t) l = m;
      else r = m;
    }
    return frames[l];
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
      draw(now(), false);
    }
  }
  function draw(t, audible) {
    const f = frameAt(t),
      progress = minmax((t - f.start) / f.ms, 0, 1);
    if (f !== lastFrame) {
      if (audible && t - f.start < 180) tone(f.note);
      lastFrame = f;
      if (q(".speaker").textContent !== f.actor) q(".speaker").textContent = f.actor;
      if (q(".caption").textContent !== f.caption) q(".caption").textContent = f.caption;
      canvas.setAttribute("aria-label", item.title + ". " + f.caption);
      monitor.hidden = !f.monitor;
      pads.hidden = !f.pads;
      if (f.pads) {
        pads.replaceChildren();
        const colors = ["#76f3b0", "#ff9283", "#8ecbff", "#ffdc76"];
        for (let j = 0; j < f.round.pattern.length; j++) {
          const n = doc.createElement("span");
          n.textContent = j <= f.lit ? f.pads[j] : "·";
          if (j === f.lit) {
            n.className = "lit";
            n.style.setProperty("--cue", f.wrong ? "#ff987d" : colors[KEYS.indexOf(f.key)]);
          }
          pads.append(n);
        }
      }
    }
    if (f.pads) pads.children[f.lit]?.classList.toggle("lit", progress < 0.74);
    if (f.monitor) drawMonitor(monitor.querySelector("canvas"), t, f.round.confirmed);
    if (f.scene) renderIncident(ctx, f.scene, { time: t, action: f.action, progress });
    else
      renderAirway(ctx, {
        route: f.route,
        time: t,
        phase: f.phase || "view",
        progress: f.phase === "insert" ? Math.min(1, progress * 1.21) : 0,
        quiz: f.quiz || false,
        labels: !!f.labels,
        variant: f.round?.variant || "clear",
      });
    slider.value = String(Math.round(t));
    const formatted = format(t) + " / " + format(duration);
    if (stamp.textContent !== formatted) {
      stamp.textContent = formatted;
      slider.setAttribute("aria-valuetext", formatted);
    }
    lastTime = t;
  }
  function animate() {
    if (dead || !playing) return;
    const t = now();
    if (t === duration || t - lastTime >= 1000 / 40) draw(t, true);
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
    draw(offset, false);
  }
  function resume(restart = false) {
    win.cancelAnimationFrame(raf);
    stopSound();
    awaken();
    if (restart || offset >= duration) {
      offset = 0;
      lastFrame = null;
    }
    origin = win.performance.now();
    playing = true;
    playButton.textContent = "Pause";
    draw(offset, true);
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
      if (audio?.state === "running") tone(494);
    }
  };
  slider.oninput = () => {
    stopSound();
    offset = minmax(Number(slider.value), 0, duration);
    origin = win.performance.now();
    draw(offset, false);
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
    if (controllerByRoot.get(root) === dispose) controllerByRoot.delete(root);
  }
  controllerByRoot.set(root, dispose);
  awaken();
  audioState();
  resize();
  lastFrame = null;
  resume(true);
  return dispose;
}
