import { fleet } from "../redline/roster.ts";
import { rig, prepareArt } from "../redline/fleet.ts";
import { tracks } from "./tracks.js";
import { Race, grid, mph, points, clamp, gap } from "./race.js";
import { createView, overhead } from "./view.js";
import { Sound, gear } from "./sound.js";

const by = (id) => document.getElementById(id),
  all = (q) => Array.from(document.querySelectorAll(q));
const ids = Object.keys(fleet),
  sound = new Sound(),
  keys = new Set(),
  touches = new Map();
const onTouch = !!navigator.maxTouchPoints;
const digits = (n) => String(n).padStart(2, "0");
const clock = (t) =>
  digits(Math.floor(t / 60)) + ":" + digits(Math.floor(t) % 60) + "." + digits(Math.floor(t * 100) % 100);
const distance = (t) => t.miles.toFixed(2) + " mi";
const selectTrack = (i) => (Number.isInteger(i) && tracks[i]) || tracks[0];
const storage = "millstadt.cup.v1";
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(storage)) || {};
} catch {}
const validId = (id) => ids.includes(id);
const validCup = (c) =>
  c &&
  Number.isInteger(c.round) &&
  c.round >= 0 &&
  c.round < 10 &&
  Array.isArray(c.ids) &&
  c.ids.length === 12 &&
  new Set(c.ids).size === 12 &&
  c.ids.every(validId) &&
  c.ids.every((id) => Number.isInteger(c.scores?.[id])) &&
  [0, 1, 2].includes(c.level);
let cup = validCup(saved.cup) ? saved.cup : null;
let records = Array.from({ length: 10 }, (_, i) =>
  Number.isFinite(saved.records?.[i]) ? saved.records[i] : null,
);
let driver = validId(saved.driver) ? saved.driver : ids[0],
  track = selectTrack(saved.track);
let mode = 0,
  level = [0, 1, 2].includes(saved.level) ? saved.level : 1,
  laps = [1, 3, 5, 10].includes(saved.laps) ? saved.laps : 3;
let auto = typeof saved.auto === "boolean" ? saved.auto : onTouch;
let race = null,
  view = null,
  menu = "",
  suspended = window.district39ArcadeActive?.() === false,
  disposed = false;
let last = 0,
  countdown = 0,
  buffer = 0,
  lapSeen = 0,
  noteTime = 0,
  finishDelay = 0,
  previous = 0,
  raf = 0;
let focusTarget = null,
  pad = false,
  buttons = [],
  nextMove = 0,
  stick = 0,
  rt = 0,
  lt = 0;
sound.muted = saved.muted === true;
function save() {
  try {
    localStorage.setItem(
      storage,
      JSON.stringify({ driver, track: track.index, level, laps, auto, muted: sound.muted, cup, records }),
    );
  } catch {}
}
function paintRig(c, id) {
  if (!c) return;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, c.width, c.height);
  rig(ctx, id, 0, c.height * 0.96, c.width);
}
const clearArt = prepareArt(() => {
  paintRig(by("portrait"), currentDriver());
  if (menu === "fleet") all("[data-rig]").forEach((b) => paintRig(b.querySelector("canvas"), b.dataset.rig));
});
function circuit(canvas, track, cars) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  if (!track.map) {
    const pts = Array.from({ length: 170 }, (_, i) => track.at((track.length * i) / 170));
    const xs = pts.map((p) => p.x),
      zs = pts.map((p) => p.z);
    const lo = Math.min(...zs),
      hi = Math.max(...zs),
      left = Math.min(...xs),
      right = Math.max(...xs);
    track.map = { pts, lo, hi, left, right };
  }
  const { pts, lo, hi, left, right } = track.map;
  const scale = Math.min((w - 50) / (hi - lo), (h - 48) / (right - left));
  const x = (p) => w * 0.5 + ((lo + hi) * 0.5 - p.z) * scale,
    y = (p) => h * 0.5 + (p.x - (right + left) * 0.5) * scale;
  ctx.beginPath();
  for (const p of pts) ctx.lineTo(x(p), y(p));
  ctx.closePath();
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#080a0fce";
  ctx.lineWidth = 22;
  ctx.stroke();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 9;
  ctx.stroke();
  const line = pts[0];
  ctx.fillStyle = "#ed3325";
  ctx.fillRect(x(line) - 6, y(line) - 15, 12, 30);
  for (const c of cars || []) {
    const p = track.at(c.s);
    ctx.beginPath();
    ctx.arc(x(p), y(p), c.i ? 8 : 14, 0, Math.PI * 2);
    ctx.fillStyle = c.i ? "#ed372e" : "#ffde25";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#111";
    ctx.stroke();
  }
}
function currentDriver() {
  return mode === 1 && cup ? cup.ids[0] : driver;
}
function currentTrack() {
  return mode === 1 ? tracks[cup?.round || 0] : track;
}
function refresh() {
  const touring = mode === 1,
    c = currentTrack(),
    id = currentDriver();
  for (const b of all("[data-mode]")) b.setAttribute("aria-pressed", Number(b.dataset.mode) === mode);
  by("unit").textContent = fleet[id][1] + "  /  " + digits(ids.indexOf(id) + 1) + " of " + ids.length;
  by("service").textContent = fleet[id][0];
  by("course").disabled = touring;
  by("truck").disabled = !!(touring && cup);
  by("venue").textContent = c.name;
  by("spec").textContent = (touring ? "Round " + (c.index + 1) + " of 10" : c.shape) + "  /  " + distance(c);
  by("location").textContent =
    c.index === 0 ? "Gateway Regional   /   Madison, IL" : "First Response Cup   /   " + c.place;
  by("laps").textContent = (touring ? 3 : laps) + (!touring && laps === 1 ? " lap" : " laps");
  by("laps").disabled = touring;
  by("level").hidden = mode === 2;
  by("level").disabled = !!(touring && cup);
  by("level").textContent = ["Rookie", "Sport", "Pro"][touring && cup ? cup.level : level];
  by("auto").textContent = auto ? "Auto gas" : "Manual gas";
  by("start").firstElementChild.textContent = touring
    ? cup
      ? "Resume cup"
      : "Start cup"
    : mode === 2
      ? "Start time trial"
      : "Start race";
  for (const b of all('[data-action="sound"]')) {
    b.setAttribute("aria-pressed", String(!sound.muted));
    b.querySelector("use")?.setAttribute("href", sound.muted ? "#muted" : "#volume");
    if (!b.querySelector("svg")) b.textContent = sound.muted ? "Sound off" : "Sound on";
  }
  paintRig(by("portrait"), id);
  circuit(by("circuit"), c);
}
function focus(b) {
  all(".padFocus").forEach((x) => x.classList.remove("padFocus"));
  if (!b) return;
  if (pad) b.classList.add("padFocus");
  b.focus({ preventScroll: true });
  b.scrollIntoView?.({ block: "nearest", inline: "nearest" });
}
function modal(name, title, html, actions = "", wide = false) {
  if (!menu) focusTarget = document.activeElement;
  menu = name;
  by("home").inert = by("race").inert = true;
  by("overlay").hidden = false;
  by("heading").textContent = title;
  by("content").innerHTML = html;
  by("actions").innerHTML = actions;
  by("content").scrollTop = 0;
  by("dismiss").hidden = name === "results";
  document.querySelector(".panel").classList.toggle("wide", wide);
  focus(document.querySelector('#content [aria-pressed="true"],#actions .primary') || by("dismiss"));
}
function hide() {
  menu = "";
  by("overlay").hidden = true;
  by("home").inert = by("race").inert = false;
  by("content").replaceChildren();
  by("actions").replaceChildren();
  if (!race && (pad || !onTouch))
    focus(focusTarget?.isConnected && focusTarget.tagName === "BUTTON" ? focusTarget : by("start"));
  last = 0;
}
const action = (id, text, primary = false) =>
  '<button data-action="' + id + '" class="' + (primary ? "primary" : "") + '">' + text + "</button>";
function fleetList() {
  const cards = ids.map(
    (id) =>
      '<button data-rig="' +
      id +
      '" aria-pressed="' +
      (id === driver) +
      '"><canvas width="440" height="187"></canvas>' +
      fleet[id][0] +
      "<small>" +
      fleet[id][1] +
      "</small></button>",
  );
  modal("fleet", "Choose your rig · " + ids.length, '<div class="grid">' + cards.join("") + "</div>", "", true);
  all("[data-rig]").forEach((b) => paintRig(b.querySelector("canvas"), b.dataset.rig));
}
function trackList() {
  const cards = tracks.map(
    (c) =>
      '<button data-track="' +
      c.index +
      '" aria-pressed="' +
      (c === track) +
      '"><small>' +
      c.place +
      " · " +
      c.mood +
      '</small><canvas width="330" height="142"></canvas>' +
      c.name +
      "<small>" +
      c.shape +
      " · " +
      distance(c) +
      "</small><small>" +
      (records[c.index] ? "Best " + clock(records[c.index]) : "No lap yet") +
      "</small></button>",
  );
  modal("tracks", "Choose a track", '<div class="grid">' + cards.join("") + "</div>", "", true);
  all("[data-track]").forEach((b) => circuit(b.querySelector("canvas"), tracks[+b.dataset.track]));
}
function help() {
  modal(
    "help",
    "How to race",
    "<p><strong>Take the inside line.</strong> Your rig follows the oval. Steer to pass, and turn left through the banking to stay off the outside wall. Lift or brake before tight turns.</p>" +
      "<p><strong>Draft, then pass.</strong> Tuck in behind another rig until the blue bar fills. Pull out while the extra speed lasts.</p>" +
      "<p><strong>Touch</strong> Use the arrows and pedals. Auto gas holds the throttle until you brake.</p>" +
      "<p><strong>Keyboard</strong> Use the arrows or WASD. C switches cameras. P or Esc pauses.</p>" +
      "<p><strong>Controller</strong> Steer with the left stick. RT accelerates, LT brakes, Y changes cameras and Menu pauses. A selects and B returns.</p>" +
      "<p><strong>Cup series</strong> Race three laps on each track. First earns 25 points, second 20, third 16. The highest total wins. Progress saves between rounds on this device.</p>",
    action("dismiss", "Got it", true),
  );
}
function rows(list, scores) {
  return list
    .map(
      (id, i) =>
        '<div class="row ' +
        (id === (race?.player.id ?? currentDriver()) ? "you" : "") +
        '"><i>' +
        digits(i + 1) +
        "</i><span>" +
        fleet[id][0] +
        " · " +
        fleet[id][1] +
        "</span><b>" +
        scores(id, i) +
        "</b></div>",
    )
    .join("");
}
function standings() {
  return [...cup.ids].sort((a, b) => cup.scores[b] - cup.scores[a] || cup.ids.indexOf(a) - cup.ids.indexOf(b));
}
function cupSummary() {
  const list = standings();
  modal(
    "cup",
    "Round " + (cup.round + 1) + " of 10",
    '<p class="summary">' + currentTrack().name + "</p>" + rows(list, (id) => cup.scores[id] + " pts"),
    action("run", "Race next round", true) + action("resetCup", "New cup") + action("dismiss", "Back"),
  );
}
function start() {
  if (mode === 1 && cup && !race) return cupSummary();
  if (mode === 1 && !cup) {
    const field = grid(ids, driver, Date.now());
    cup = { ids: field, round: 0, level, scores: Object.fromEntries(field.map((id) => [id, 0])) };
    save();
  }
  begin();
}
function begin(restart = false) {
  sound.unlock();
  const field = restart
    ? race.cars.map((c) => c.id)
    : mode === 1
      ? cup.ids
      : mode === 2
        ? [driver]
        : grid(ids, driver, Date.now());
  const c = currentTrack();
  clearInputs();
  hide();
  view?.dispose();
  by("home").hidden = true;
  by("race").hidden = false;
  by("count").textContent = "";
  by("notice").textContent = "";
  by("spotter").textContent = "";
  race = new Race(c, field, mode === 1 ? 3 : laps, mode === 1 ? cup.level : level);
  countdown = 3;
  race.roll(countdown);
  previous = 0;
  last = 0;
  buffer = 0;
  lapSeen = 0;
  noteTime = 0;
  finishDelay = 0;
  try {
    view = createView(by("view"), race, lost);
  } catch (e) {
    console.error(e);
    fallback();
  }
  by("rankLabel").textContent = mode === 2 ? "Best" : "Pos";
  document.querySelector('[data-action="camera"]').hidden = !!view.flat;
  hud();
  view.render(0, 0);
  last = 0;
}
function fallback() {
  const canvas = document.createElement("canvas");
  by("view").replaceChildren(canvas);
  view = overhead(canvas, race);
  document.querySelector('[data-action="camera"]').hidden = true;
}
function lost() {
  if (!race || disposed) return;
  pause();
  view?.dispose();
  fallback();
  view.render(race.time, 0);
}
function home() {
  clearInputs();
  sound.quiet();
  view?.dispose();
  view = null;
  race = null;
  by("home").hidden = false;
  by("race").hidden = true;
  hide();
  refresh();
  if (pad) focus(by("start"));
}
function showResults() {
  sound.quiet();
  clearInputs();
  const best = Math.min(...race.player.times),
    index = race.track.index;
  const pb = !records[index] || best < records[index];
  if (pb) records[index] = best;
  let title =
    mode === 2 ? "Time trial complete" : race.position === 1 ? "Race winner!" : "Finished P" + race.position;
  const summary =
    '<p class="summary">' +
    race.track.name +
    " · " +
    clock(race.player.done) +
    "</p><p>" +
    (pb ? "<strong>New best lap</strong>" : "Best lap") +
    " &nbsp; " +
    clock(best) +
    "</p>";
  const field = race.order.map((c) => c.id);
  let table =
    mode === 2
      ? race.player.times
          .map((t, i) => '<div class="row"><span>Lap ' + (i + 1) + "</span>" + clock(t) + "</div>")
          .join("")
      : rows(field, () => "");
  let buttons = action("restart", "Race again", true) + action("home", "Main menu");
  if (mode === 1) {
    const earned = points[race.position - 1];
    field.forEach((id, i) => (cup.scores[id] += points[i]));
    const order = standings();
    ++cup.round;
    table =
      "<p>Round " +
      cup.round +
      " · P" +
      race.position +
      " · +" +
      earned +
      " points</p>" +
      rows(order, (id) => cup.scores[id] + " pts");
    if (cup.round >= tracks.length) {
      title =
        order[0] === race.player.id ? "Cup champion!" : "Cup finish · P" + (1 + order.indexOf(race.player.id));
      buttons = action("home", "Main menu", true);
      cup = null;
    } else {
      title = "Cup standings";
      buttons = action("run", "Next · " + currentTrack().name, true) + action("home", "Save and exit");
    }
  }
  save();
  modal("results", title, summary + table, buttons);
}
function clearInputs() {
  keys.clear();
  touches.clear();
  stick = rt = lt = 0;
  for (const b of all("[data-pedal]")) b.classList.remove("down");
}
function pause() {
  if (!race || menu || race.player.done) return;
  clearInputs();
  sound.quiet();
  modal(
    "pause",
    "Race paused",
    '<p class="summary">' +
      race.track.name +
      "</p><p>Lap " +
      (race.player.lap + 1) +
      " of " +
      race.laps +
      " · " +
      fleet[race.player.id][0] +
      "</p>",
    action("resume", "Resume race", true) +
      action("restart", "Restart") +
      action("sound", sound.muted ? "Sound off" : "Sound on") +
      action("auto", auto ? "Auto gas" : "Manual gas") +
      action("home", "Main menu"),
  );
}
function exit() {
  if (window.district39Back) return window.district39Back();
  // Standalone game document outside the Next router.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.href = "/games";
}
function back() {
  if (menu === "results") {
    home();
    return;
  }
  if (menu) {
    hide();
    return;
  }
  if (race) pause();
  else exit();
}
function camera() {
  if (view?.change && !menu) notify(view.change(), 1);
}
function act(name) {
  if (name !== "sound") sound.unlock();
  switch (name) {
    case "exit":
      return exit();
    case "dismiss":
    case "resume":
      return hide();
    case "help":
      return help();
    case "fleet":
      return fleetList();
    case "tracks":
      return trackList();
    case "run":
      return begin();
    case "start":
      return start();
    case "camera":
      return camera();
    case "restart":
      return begin(true);
    case "level":
      level = (level + 1) % 3;
      break;
    case "laps":
      laps = { 1: 3, 3: 5, 5: 10, 10: 1 }[laps];
      break;
    case "pause":
      return pause();
    case "home":
      return home();
    case "resetCup":
      return modal(
        "reset",
        "Start a new cup?",
        "<p>Your current points and round will be cleared.</p>",
        action("dismiss", "Keep progress", true) + action("erase", "Clear cup"),
      );
    case "erase":
      cup = null;
      hide();
      break;
    case "sound":
      sound.muted = !sound.muted;
      if (sound.muted) sound.close();
      else {
        sound.unlock();
        sound.beep(660);
      }
      break;
    case "auto":
      auto = !auto;
      if (menu === "pause")
        document.querySelector('#actions [data-action="auto"]').textContent = auto ? "Auto gas" : "Manual gas";
      break;
  }
  refresh();
  save();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled || suspended) return;
  if (b.dataset.mode !== undefined) {
    mode = +b.dataset.mode;
    refresh();
  } else if (b.dataset.rig) {
    driver = b.dataset.rig;
    hide();
    refresh();
    save();
  } else if (b.dataset.track !== undefined) {
    track = tracks[+b.dataset.track];
    hide();
    refresh();
    save();
  } else if (b.dataset.action) act(b.dataset.action);
});
for (const b of all("[data-pedal]")) {
  b.addEventListener("pointerdown", (e) => {
    if (menu || !race || suspended) return;
    e.preventDefault();
    sound.unlock();
    b.setPointerCapture?.(e.pointerId);
    touches.set(e.pointerId, b.dataset.pedal);
    b.classList.add("down");
  });
  for (const type of ["pointercancel", "pointerup", "lostpointercapture"])
    b.addEventListener(type, (e) => {
      touches.delete(e.pointerId);
      if (![...touches.values()].includes(b.dataset.pedal)) b.classList.remove("down");
    });
  b.addEventListener("contextmenu", (e) => e.preventDefault());
}
function controls() {
  const pressed = [...touches.values()],
    held = (pedal, key, letter) => Number(pressed.includes(pedal) || keys.has(key) || keys.has(letter));
  const brake = Math.max(lt, held("brake", "ArrowDown", "KeyS"));
  const gas = brake > 0.04 ? 0 : Math.max(rt, held("gas", "ArrowUp", "KeyW"), Number(auto));
  const steer = clamp(held("right", "ArrowRight", "KeyD") - held("left", "ArrowLeft", "KeyA") + stick, -1, 1);
  return { steer, gas, brake };
}
function move(dx, dy) {
  const list = all((menu ? "#overlay" : "#home") + " button:not(:disabled)").filter(
    (b) => b.offsetWidth && !b.hidden,
  );
  if (!list.length) return;
  const here = document.activeElement;
  if (!list.includes(here)) return focus(menu ? list[0] : by("start"));
  const centre = (b) => {
    const r = b.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
  const [x, y] = centre(here);
  let best = Infinity,
    choice = null;
  for (const b of list) {
    const [xx, yy] = centre(b);
    const along = (xx - x) * dx + (yy - y) * dy,
      across = Math.abs((xx - x) * dy - (yy - y) * dx);
    if (along > 5 && along + 2.8 * across < best) {
      choice = b;
      best = along + 2.8 * across;
    }
  }
  focus(choice || here);
}
window.addEventListener("keydown", (e) => {
  if (suspended || e.metaKey || e.ctrlKey || e.altKey) return;
  const key = e.code;
  if (key === "Escape" || (key === "KeyP" && race)) {
    e.preventDefault();
    if (!e.repeat) back();
    return;
  }
  if (race && !menu) {
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "KeyW",
        "KeyS",
        "KeyA",
        "KeyD",
        "Space",
        "KeyC",
      ].includes(key)
    ) {
      e.preventDefault();
      keys.add(key);
      if (key === "KeyC" && !e.repeat) camera();
    }
  } else if (key.startsWith("Arrow")) {
    e.preventDefault();
    pad = true;
    move((key === "ArrowRight") - (key === "ArrowLeft"), (key === "ArrowDown") - (key === "ArrowUp"));
  } else if (key === "Enter" || key === "Space") {
    e.preventDefault();
    if (!e.repeat)
      (document.activeElement?.tagName === "BUTTON"
        ? document.activeElement
        : menu
          ? by("dismiss")
          : by("start")
      ).click();
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener(
  "pointerdown",
  () => {
    pad = false;
    all(".padFocus").forEach((b) => b.classList.remove("padFocus"));
  },
  true,
);
function gamepad(now) {
  let p;
  try {
    p = Array.from(navigator.getGamepads?.() || []).find((p) => p && p.connected !== false);
  } catch {}
  if (!p) {
    if (buttons.length && race && !menu) pause();
    rt = lt = stick = 0;
    buttons = [];
    return;
  }
  const b = p.buttons.map((x) => x.pressed || x.value > 0.5),
    tap = (i) => b[i] && !buttons[i];
  const x = p.axes[0] || 0,
    y = p.axes[1] || 0;
  if (b.some(Boolean) || Math.abs(x) + Math.abs(y) > 0.35) pad = true;
  if (tap(1) || (tap(9) && race)) back();
  else if (menu || !race) {
    if (tap(0)) {
      const selected = document.activeElement;
      (selected?.tagName === "BUTTON"
        ? selected
        : menu
          ? document.querySelector("#actions .primary") || by("dismiss")
          : by("start")
      ).click();
    } else {
      const dx = (b[15] || x > 0.5 ? 1 : 0) - (b[14] || x < -0.5 ? 1 : 0),
        dy = (b[13] || y > 0.5 ? 1 : 0) - (b[12] || y < -0.5 ? 1 : 0);
      if (!dx && !dy) nextMove = 0;
      else if (now > nextMove) {
        move(dx, dx ? 0 : dy);
        nextMove = now + 220;
      }
    }
  } else {
    if (tap(3)) camera();
    rt = p.buttons[7]?.value || 0;
    lt = p.buttons[6]?.value || 0;
    stick = b[14] ? -1 : b[15] ? 1 : Math.sign(x) * Math.max(0, (Math.abs(x) - 0.12) / 0.88);
  }
  buttons = b;
}
function notify(msg, duration = 1.5) {
  noteTime = duration;
  by("notice").textContent = msg;
}
function hud() {
  const c = race.player;
  by("position").textContent =
    mode === 2
      ? records[race.track.index]
        ? clock(records[race.track.index])
        : "—"
      : race.position + "/" + race.cars.length;
  by("lap").textContent = Math.min(c.lap + 1, race.laps) + "/" + race.laps;
  by("clock").textContent = clock(c.done ? c.times.at(-1) : c.lapStart === null ? 0 : race.time - c.lapStart);
  by("speedo").textContent = mph(c.v);
  by("gear").textContent = gear(c.v);
  document.querySelector(".draft div").style.transform = "scaleX(" + c.draft + ")";
  const near = race.cars.filter((o) => o !== c && !o.done && Math.abs(gap(o.s, c.s, race.track.length)) < 7.7);
  const left = near.some((o) => o.d < c.d),
    right = near.some((o) => o.d > c.d);
  by("spotter").textContent = c.contact
    ? "Contact"
    : left && right
      ? "Three wide"
      : left
        ? "Inside"
        : right
          ? "Outside"
          : c.slip > 0.6
            ? "Lift off"
            : c.following
              ? "Drafting"
              : c.draft > 0.04
                ? "Slingshot"
                : auto
                  ? "Auto gas"
                  : "Manual";
  circuit(by("map"), race.track, [...race.cars].reverse());
}
function frame(now) {
  if (disposed) return;
  raf = requestAnimationFrame(frame);
  if (suspended || document.hidden) return;
  gamepad(now);
  if (!race || menu) return;
  const dt = last ? Math.min(0.11, (now - last) * 0.001) : 0;
  last = now;
  const input = controls();
  if (countdown > 0) {
    countdown = Math.max(0, countdown - dt);
    race.roll(countdown);
    const n = Math.ceil(countdown);
    if (n !== previous) {
      previous = n;
      by("count").textContent = n || "GO!";
      sound.beep(n ? 480 : 960, n ? 0.14 : 0.32);
      if (n === 3) notify(race.track.name, 1.8);
      if (!n)
        notify(
          auto
            ? "Steer left through turns"
            : onTouch
              ? "Hold gas to race"
              : pad
                ? "RT to accelerate"
                : "Hold ↑ or W to accelerate",
          2.3,
        );
    }
  } else if (!race.player.done) {
    buffer += dt;
    while (buffer >= 1 / 120 && !race.player.done) {
      race.step(1 / 120, input);
      buffer -= 1 / 120;
    }
    if (race.time > 0.78) by("count").textContent = "";
    if (race.player.lap > lapSeen) {
      lapSeen = race.player.lap;
      if (race.player.done) {
        by("count").textContent = "Finish!";
        sound.beep(870, 0.4);
        by("notice").textContent = "";
      } else {
        notify(
          (lapSeen + 1 === race.laps ? "Final lap  ·  " : "Lap " + lapSeen + "  ·  ") +
            clock(race.player.times[lapSeen - 1]),
          2,
        );
        sound.beep(720);
      }
    }
  } else {
    finishDelay += dt;
    if (finishDelay > 0.92) {
      showResults();
      return;
    }
  }
  noteTime -= dt;
  if (noteTime <= 0) by("notice").textContent = "";
  sound.update(race.player, input.gas, race.hit);
  view.render(3 - countdown + race.time, dt);
  hud();
}
function away() {
  clearInputs();
  pause();
  sound.quiet();
  last = 0;
}
window.addEventListener("blur", away);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) away();
});
window.addEventListener("district39lifecycle", (e) => {
  suspended = !e.detail.active;
  if (suspended) away();
  else last = 0;
});
function dispose() {
  if (disposed) return;
  disposed = true;
  cancelAnimationFrame(raf);
  clearInputs();
  sound.close();
  view?.dispose();
  clearArt();
}
window.addEventListener("district39arcadeexit", dispose);
window.addEventListener("pagehide", (e) => (e.persisted ? away() : dispose()));
refresh();
raf = requestAnimationFrame(frame);
