import {
  CASES,
  createCase,
  advanceCase,
  inputCase,
  caseCaption,
  casePhase,
  drawCase,
  caseVitals,
} from "./airway-cases.mjs";
import { showProtocols } from "./protocol-view.mjs";
import { openMedication } from "./medication-host.mjs";
import { createRescueWorld } from "./rescue-world.mjs";
import { renderIncident } from "./incident-view.mjs";
import { renderAirway, AIRWAY_LANDMARKS } from "./airway-view.mjs";
import { newRound, play, advance, ROUTES, KEYS } from "./airway-game.mjs";

const el = (id) => document.getElementById(id);
const controls = el("controls"),
  canvas = el("scene"),
  ctx = canvas.getContext("2d");
const world = createRescueWorld({ seed: crypto.getRandomValues(new Uint32Array(1))[0] });
const demo = createRescueWorld().start("house", { reportDelay: 187, occupants: 2 });
demo.arrived = true;
const escape = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const clock = (s) =>
  [Math.floor(s / 60), Math.floor(s % 60)].map((n) => String(n).padStart(2, "0")).join(":");
const icons = {
  random: "M2 6h4c5 0 7 12 12 12h4m-4-4 4 4-4 4M2 18h4c2 0 3-2 4-4m4-5c1-2 2-3 4-3h4m-4-4 4 4-4 4",
  house: "M2 11 12 3l10 8M5 9v12h14V9M11 20c-4-3 2-5 1-9 5 4 5 8 1 9",
  tower: "M5 6q7-7 14 0v5l-3 3H8l-3-3V6Zm0 2h14M9 14l-2 8m8-8 2 8m-9-2 8-5m0 5-8-5",
  arch: "M5 4h16m-8 0v4M2 8l3 5 4-5h6q7 1 7 8H10l-5-3H2m9 3v4m6-4v4M7 20h14m-6-12v5h6",
  lab: "M2 12h5l3-8 4 16 3-8h5",
};
const button = (id, text, cls = "", disabled = false) =>
  '<button class="' +
  cls +
  '" data-id="' +
  escape(id) +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  escape(text) +
  "</button>";
const choice = (id, title, note, icon, primary = false) =>
  '<button class="choice ' +
  (primary ? "primary" : "") +
  '" data-id="' +
  escape(id) +
  '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  icons[icon] +
  '"/></svg><span>' +
  escape(title) +
  "<small>" +
  escape(note) +
  '</small></span><b aria-hidden="true">›</b></button>';
const head = (section, title, lead = "") =>
  '<div class="eyebrow">' +
  escape(section) +
  "</div><h1>" +
  escape(title) +
  "</h1>" +
  (lead ? '<p class="lead">' + escape(lead) + "</p>" : "");
const flex = (...items) => '<div class="flex">' + items.join("") + "</div>";
const meters = (...items) =>
  '<div class="meters">' +
  items
    .map(([k, v]) => '<div class="meter"><small>' + escape(k) + "</small>" + escape(v) + "</div>")
    .join("") +
  "</div>";
const bar = '<div class="progress"><i id="meter"></i></div>';
let mode = "home",
  scene = null,
  pending = null,
  paused = false,
  round = null,
  attached = false,
  practice = false,
  extinguish = false,
  logOpen = false;
let sim = 0,
  total = 0,
  time = 0,
  net = null,
  remote = null,
  audio = null,
  sound = true,
  flash = null,
  previous = "",
  padFocus = false;
let patient = null,
  caseId = 1,
  method = "stylet",
  lastAlarm = 0,
  medOpen = false;
function prepare(route) {
  if (route === "ng") {
    patient = null;
    round = newRound(route, Math.random, practice);
  } else {
    patient = createCase(caseId, route === "oral" ? method : route, practice);
    round = patient.round;
  }
}
function openMed(id) {
  if (medOpen) return;
  medOpen = true;
  openMedication(document, {
    page: id,
    onExit: () => {
      medOpen = false;
      last = 0;
      refresh();
    },
  });
}
const guest = () => !!net?.guest;
const connected = () => !!net?.connected;
function wakeAudio() {
  if (!sound) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!audio && Audio) audio = new Audio();
    if (audio?.state === "suspended") audio.resume().catch(() => {});
  } catch {
    sound = false;
  }
}
function tone(hz, length = 0.14, delay = 0) {
  if (!sound || !audio || audio.state !== "running") return;
  const wave = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + delay;
  wave.type = "sine";
  wave.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.085, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  wave.connect(gain);
  gain.connect(audio.destination);
  wave.start(t);
  wave.stop(t + length + 0.01);
}
function ping(key) {
  tone([330, 392, 494, 587][KEYS.indexOf(key)] || 440, 0.22);
}
function radio(feed, from, message, stats = "", timer = "") {
  el("feed").parentElement.hidden = mode === "study";
  el("feed").textContent = feed;
  el("speaker").textContent = from;
  if (el("message").textContent !== message) el("message").textContent = message;
  el("stats").innerHTML = stats;
  el("clock").textContent = timer;
  canvas.ariaLabel = feed + " · " + message;
}
function homePanel() {
  const waiting = guest();
  radio(
    "Millstadt · Station 39",
    "CenCom",
    waiting
      ? "Your crew is connected. Waiting for the host to dispatch a call."
      : "Engine 32, Medic 3935. You’re up for the next call.",
    total ? meters(["Calls cleared", total], ["Station", "District 39"]) : "",
  );
  const heading = head(waiting ? "Nearby crew" : "On duty  /  District 39", "Rescue Shift");
  if (waiting) return heading + button("leave", "Disconnect from host");
  return (
    heading +
    choice("call-random", "Take the next call", "Let dispatch choose your assignment", "random", true) +
    choice("call-house", "House fire", "Search rooms and guide residents out", "house") +
    choice("call-tower", "Water tower rescue", "Bring a stranded visitor down safely", "tower") +
    choice("call-arch", "ARCH air medical", "Work the landing zone and patient handoff", "arch") +
    (connected()
      ? button("leave", "Disconnect nearby crew")
      : choice("lab", "Airway lab", "Play back the beat and read the scope", "lab"))
  );
}
function labPanel() {
  radio(
    "Skills lab · Video scope",
    "Training officer",
    "These are fictional game scenarios. Follow your service’s training and protocols in real life.",
  );
  return (
    head(
      "Medic 3935  /  Skills",
      "Airway lab",
      "Watch the buttons, repeat the rhythm and check the result. Each attempt plays out differently.",
    ) +
    Object.entries(ROUTES)
      .map(([k, v]) =>
        button(
          "route-" + k,
          v + (k === "ng" ? " · Hospital follow-up" : ""),
          k === "oral" ? "primary" : "",
        ),
      )
      .join("") +
    button("meds", "Medication movies · Emma & partner") +
    button("library", "Ten-Eight · Protocol library") +
    button("study", "Review anatomy") +
    flex(
      button("pace", practice ? "Pace · Relaxed" : "Pace · Standard", "current"),
      button("home", "Back", "subtle"),
    )
  );
}
function actions() {
  return guest() ? remote?.actions || [] : world.actions();
}
function fieldPanel() {
  const s = scene,
    f = s.fire,
    a = s.arch,
    all = actions(),
    safe = s.people.filter((p) => p.status === "safe").length;
  const locked = !!(pending || remote?.busy);
  const status = f ? f.label : s.tower ? s.tower.level : a.zone.label;
  const flight = a.stage + (a.eta ? " · " + a.eta + "s" : "");
  const details = [
    ["Scene", status],
    ["People safe", safe + " / " + s.people.length],
    a.requested
      ? ["ARCH", flight]
      : f
        ? ["Report delay", clock(f.reportDelay)]
        : ["Crew", guest() ? "Nearby" : "District 39"],
  ];
  const last = s.events.at(-1)?.message || s.title;
  radio(
    s.location.label,
    s.complete ? "Call closed" : pending ? pending.owner : "Radio traffic",
    pending ? pending.label : last,
    meters(...details),
    clock(s.elapsed),
  );
  const summary = () =>
    '<div class="strip">' +
    s.events
      .slice(-7)
      .reverse()
      .map((e) => clock(e.at) + "  " + escape(e.message))
      .join("<br>") +
    "</div>";
  if (s.complete) {
    return (
      head(
        "All clear  /  " + clock(s.elapsed),
        s.title,
        s.assisted ? "Everyone is safe. Backup crews assisted." : "Your crew finished the call safely.",
      ) +
      (guest()
        ? "<p>Waiting for the next dispatch.</p>"
        : flex(button("call-random", "Next call", "primary"), button("home", "Dispatch desk"))) +
      summary()
    );
  }
  let html = head(
    guest() ? "Nearby crew  /  " + s.phase : "District 39  /  " + s.phase,
    s.title,
    !s.arrived
      ? f
        ? "Reported after " +
          clock(f.reportDelay) +
          ". Origin in the " +
          f.origin.toLowerCase() +
          ". " +
          s.people.length +
          " reported inside."
        : s.tower
          ? s.tower.scenario + "."
          : "Request air medical support and coordinate both crews."
      : "",
  );
  const control = (action, cls = "") =>
    button(
      "act-" + action.id,
      (action.service === "any" ? "" : action.service.toUpperCase() + " · ") + action.label,
      cls,
      locked,
    );
  if (locked) html += pending ? bar : '<p class="notice">Your partner is working…</p>';
  const rooms = all.filter((b) => /^(check|contain):/.test(b.id));
  for (const act of all.filter((b) => /^(respond|escort|guide|tower-|clear|handoff)/.test(b.id)))
    html += control(act, "primary");
  if (rooms.length) {
    const canSearch = rooms.some((b) => b.id.startsWith("check:")),
      canFight = rooms.some((b) => b.id.startsWith("contain:"));
    if (!canFight) extinguish = false;
    if (!canSearch) extinguish = true;
    html += flex(
      button("search", "Search rooms", extinguish ? "" : "current", !canSearch),
      button("contain", "Control fire", extinguish ? "current" : "", !canFight),
    );
    html +=
      '<div class="grid">' +
      f.rooms
        .map((r) => {
          const id = (extinguish ? "contain:" : "check:") + r.id;
          const condition =
            (r.burning ? "Fire" : "Clear of fire") + " · " + (r.checked ? "Checked" : "Unchecked");
          return (
            '<button class="room ' +
            (r.burning ? "hot" : "") +
            '" data-id="act-' +
            escape(id) +
            '" ' +
            (locked || !rooms.some((b) => b.id === id) ? "disabled" : "") +
            ">" +
            escape(r.label) +
            "<small>" +
            condition +
            "</small></button>"
          );
        })
        .join("") +
      "</div>";
  }
  for (const b of all.filter((b) => /^(request-arch|lz:|care:)/.test(b.id))) {
    html += control(b, b.id === "request-arch" && s.kind !== "arch" ? "subtle" : "");
    if (b.id === "care:1" && !guest())
      html += button("case-air", "EMS · Play airway challenge", "current", locked);
  }
  if (!all.length && a.eta > 0)
    html +=
      "<p>ARCH " +
      escape(flight) +
      ".</p>" +
      button("skip", "Advance flight by 5 s", "", guest() || locked);
  if (a.requested)
    html += "<p>Fire · LZ " + a.lzStep + "/3 &nbsp; EMS · Care " + Math.min(3, a.careStep) + "/3</p>";
  return (
    html + button("radio", logOpen ? "Hide radio log" : "Radio log", "subtle") + (logOpen ? summary() : "")
  );
}
function airwayPanel() {
  const r = round,
    k = r.stage,
    ng = r.route === "ng",
    name = ROUTES[r.route];
  const rank = r.quality === 100 ? "Perfect beat" : r.quality >= 80 ? "Good run" : "Try for a cleaner run";
  const notes = meters(
    ["Pattern", r.accuracy + " / " + r.pattern.length],
    ["On beat", r.rhythm + " / " + r.pattern.length],
    ["Score", r.quality + " / 100"],
  );
  const info = ng
    ? "This hospital scenario includes a separate NG order. Read the simulated film report."
    : "The game scores memory and rhythm. Your crew still needs to check placement.";
  const live = ["show", "echo", "brief"].includes(k);
  radio(
    r.route === "cric" ? "Task trainer" : ng ? "Hospital · NG case" : "Video scope · " + r.route,
    "Partner",
    k === "review"
      ? r.feedback
      : k === "quiz"
        ? "The clock is paused. Select the name of the marked structure."
        : live
          ? info
          : k === "verify"
            ? "Read both the monitor and the crew report."
            : k === "insert" && r.feedback
              ? r.feedback
              : rank,
    live ? "" : notes,
  );
  if (patient) {
    const p = patient.profile;
    const code = String(p.seed).padStart(2, "0");
    const text = caseCaption(patient);
    const v = caseVitals(patient);
    const alert = k === "crisis" || k === "escalate";
    radio(
      "Sim " + code + " · " + p.name,
      k === "crisis" ? "Backup crew" : "Partner",
      text,
      alert
        ? meters(["Pulse", v.hr], ["BP", v.sys + "/" + v.dia], ["SpO₂", v.spo2 + "%"], ["Last CO₂", v.co2])
        : live
          ? ""
          : notes,
    );
    if (k === "review" && r.route !== "cric")
      return (
        head("Difficult airway", r.complication ? "Backup took over" : "Attempt paused", r.reason) + bar
      );
    if (k === "crisis")
      return (
        head(
          "Simulated emergency",
          { igel: "i-gel unsuccessful", bag: "Poor ventilation", alarm: "Oxygen falling" }[
            casePhase(patient)
          ],
          "The team is trying backup options. Watch the monitor.",
        ) + bar
      );
    if (k === "escalate")
      return (
        head(
          "Fictional scenario",
          "Rescue airway",
          "The team has declared an oxygenation emergency. Take over the bloodless trainer challenge.",
        ) +
        button("air-cric", "Begin cric challenge", "primary") +
        button("relieve", "Have the backup team finish")
      );
  }
  const title = (t) => head(name + "  /  " + (r.practice ? "Relaxed" : "Standard"), t);
  const back = button("back-lab", attached ? "Return to call" : "Back to lab", "subtle");
  const chooser =
    k === "brief" && patient
      ? (patient.escalated
          ? ""
          : flex(
              button("prev-case", "‹ Patient"),
              button("next-case", "Patient ›"),
              button("patients", caseId + " of 20 · All", "subtle"),
            )) +
        (r.route === "oral"
          ? flex(
              button("stylet", "Stylet", method === "stylet" ? "current" : ""),
              button("bougie", "Bougie", method === "bougie" ? "current" : ""),
            )
          : "") +
        (r.route === "cric"
          ? '<p class="strip">' +
            escape(patient.profile.kitLabel + " · " + patient.profile.setting) +
            "</p>"
          : "")
      : "";
  if (k === "brief")
    return (
      title("Catch the rhythm") +
      chooser +
      '<p class="lead">Watch ' +
      r.pattern.length +
      " cues. When you see “Your turn”, repeat them in order at the same speed. Tap the pads or use A, B, X and Y.</p>" +
      (r.route === "cric"
        ? '<p class="strip">Bloodless cricothyrotomy manikin challenge. This is a rhythm game, with no cutting or procedural steps.</p>'
        : "") +
      button("air-start", "Play pattern", "primary") +
      (r.route === "oral"
        ? flex(
            button("ketamine", "Ketamine movie", "subtle"),
            button("rocuronium", "Rocuronium movie", "subtle"),
          )
        : "") +
      button("pace", practice ? "Relaxed · No timer" : "Standard · Rhythm bonus", "current") +
      back
    );
  if (k === "show" || k === "echo") {
    const echo = k === "echo";
    return (
      title(echo ? "Your turn" : "Watch and listen") +
      "<p>" +
      (echo
        ? "Repeat the pattern. Match the pulse for bonus points."
        : "Remember the colors, letters and timing.") +
      "</p>" +
      '<div id="notes">' +
      r.pattern.map(() => "<span>·</span>").join("") +
      "</div>" +
      bar +
      '<div class="pads">' +
      KEYS.map(
        (key) =>
          '<button class="pad" data-pad="' +
          key +
          '" data-id="air-' +
          key +
          '" ' +
          (echo ? "" : "disabled") +
          ">" +
          key +
          "</button>",
      ).join("") +
      "</div>" +
      button("air-replay", "Replay pattern", "subtle")
    );
  }
  if (k === "quiz")
    return (
      title("Name the landmark") +
      "<p>Which structure is marked on the scope?</p>" +
      AIRWAY_LANDMARKS.map((item) =>
        button("air-" + item.id, item.label, "", r.wrong.includes(item.id)),
      ).join("") +
      (r.feedback ? '<p class="notice">' + escape(r.feedback) + "</p>" : "")
    );
  if (k === "insert")
    return (
      title(ng ? "Gastric tube view" : "Attempt in progress") + bar + "<p>Watch the simulated path.</p>"
    );
  if (k === "verify") {
    const text = ng
      ? r.confirmed
        ? "Radiologist’s report · Gastric position confirmed."
        : "Radiologist’s report · Tube projects into the airway. Gastric position unconfirmed."
      : r.confirmed
        ? "Sustained exhaled CO₂ waveform. The crew’s clinical assessment supports tracheal placement."
        : "No sustained exhaled CO₂ waveform. The crew cannot confirm tracheal placement.";
    return (
      title(ng ? "Read the report" : "Placement check") +
      '<div class="evidence">' +
      text +
      "</div>" +
      (r.feedback ? "<p>" + escape(r.feedback) + "</p>" : "") +
      (!r.confirmed && !r.practice
        ? '<p>Partner takes over in <span id="left">20</span> game seconds</p>' + bar
        : "") +
      button("air-stop", "Flag uncertain placement") +
      button("air-accept", "Accept placement")
    );
  }
  if (k === "secure" || k === "fasten")
    return (
      title("Secure the tube") +
      "<p>Placement confirmed. Finish both parts of the fastening challenge.</p>" +
      button(
        "air-fastener",
        r.secureStep ? "✓ Holder fitted" : "Fit the holder",
        r.secureStep ? "good" : "primary",
        !!r.secureStep,
      ) +
      button(
        "air-lock",
        r.secureStep === 2 ? "✓ Locked" : "Lock the fastener",
        r.secureStep === 1 ? "primary" : "",
        r.secureStep !== 1,
      ) +
      (k === "fasten" ? bar : "")
    );
  if (k === "recheck")
    return (
      title("Final check") +
      '<p class="evidence">' +
      (ng
        ? "The team reconfirmed the tube position and securement."
        : "The team reassessed the airway. The CO₂ waveform persists and the tube is secure.") +
      "</p>" +
      button("air-recheck", "Record the recheck", "primary")
    );
  if (k === "review" && patient)
    return (
      title("Regroup with your crew") +
      "<p>" +
      escape(r.reason) +
      "</p>" +
      button("air-retry", "Retry the cric challenge", "primary") +
      button("relieve", "Have the backup team finish")
    );
  if (k === "review")
    return (
      title(r.complication ? "Backup took over" : "Attempt paused") +
      "<p>" +
      escape(r.reason) +
      "</p>" +
      button("retry", "Try another pattern", "primary") +
      back
    );
  return (
    title(
      r.feedback === "Backup team completed the rescue."
        ? "Crew rescue complete"
        : ng
          ? "NG case complete"
          : "Airway secured",
    ) +
    "<p>" +
    (ng
      ? "The receiving team has the placement report."
      : "Your crew confirmed placement, secured the tube and completed the recheck.") +
    "</p>" +
    (attached ? button("finish-care", "Return to ARCH handoff", "primary") : "") +
    (!ng && !attached ? button("route-ng", "Play the ordered NG follow-up", "primary") : "") +
    (!attached ? button("retry", "Play again") + back : "")
  );
}
function setFocus(node) {
  document.querySelectorAll("#shell .focused").forEach((n) => n.classList.remove("focused"));
  if (!node) return;
  node.focus({ preventScroll: true });
  if (padFocus) node.classList.add("focused");
  const rect = node.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > innerHeight) node.scrollIntoView({ block: "nearest" });
}
function refresh() {
  const old = document.activeElement?.dataset?.id;
  el("pause").hidden = mode === "home" || guest();
  el("pause").textContent = paused ? "Resume" : "Pause";
  el("exit").textContent = guest()
    ? "Leave"
    : mode === "home"
      ? "Exit shift ↗"
      : mode === "lab" || mode === "study" || paused || scene?.complete
        ? "Desk"
        : "Menu";
  el("nearby").hidden = mode !== "home" || guest();
  el("trace").hidden = true;
  let html = "";
  if (paused) {
    html =
      head("District 39", "Shift paused", "Your call is on hold.") +
      button("resume", "Resume", "primary") +
      (scene && !scene.complete ? button("relief", "Let backup finish the call") : "") +
      button("home", "Return to dispatch", "subtle");
  } else if (mode === "home") html = homePanel();
  else if (mode === "scene") html = fieldPanel();
  else if (mode === "lab") html = labPanel();
  else if (mode === "patients") {
    radio(
      "Training roster",
      "Partner",
      "Choose a fictional adult. Each patient has a separate airway profile and rescue challenge.",
    );
    html =
      head("Medic 3935", "Choose a patient") +
      button("close-patients", "Back to case", "subtle") +
      '<div class="grid">' +
      CASES.map((p) =>
        button(
          "patient-" + p.seed,
          p.seed + " · " + p.name + " · " + p.age + " yr",
          caseId === p.seed ? "current" : "",
        ),
      ).join("") +
      "</div>";
  } else if (mode === "study") {
    radio(
      "Study mode",
      "Partner",
      "Match each label to the marker. The anatomy challenge will hide the names.",
    );
    html =
      head("Airway lab", "Anatomy review") +
      AIRWAY_LANDMARKS.map((d) => "<p>" + d.number + " · " + escape(d.label) + "</p>").join("") +
      button("lab", "Back to airway lab", "primary");
  } else html = airwayPanel();
  if (html !== previous) {
    previous = html;
    controls.innerHTML = html;
    const choices = [...controls.querySelectorAll("button:not(:disabled)")];
    if (old || padFocus)
      setFocus(choices.find((b) => b.dataset.id === old) || (padFocus ? choices[0] : null));
  }
}
function go(next) {
  paused = false;
  mode = next;
  previous = "";
  refresh();
  window.scrollTo(0, 0);
}
function updateScene(s) {
  if (!scene?.complete && s.complete) {
    total++;
    tone(494);
    tone(659, 0.28, 0.16);
  }
  if (scene && s.events.length > scene.events.length && !s.complete) tone(460, 0.08);
  scene = s;
  refresh();
}
function command(id, owner = "Your crew") {
  if (mode !== "scene" || paused || pending || scene?.complete) return;
  const act = actions().find((v) => v.id === id);
  if (!act) return;
  if (guest()) {
    net.send(id);
    return;
  }
  pending = {
    id,
    owner,
    label: act.label,
    age: 0,
    limit:
      id === "respond" ? 1450 : id.startsWith("tower-") ? 1800 : id.startsWith("contain:") ? 1350 : 880,
  };
  tone(345);
  refresh();
}
function exit() {
  if (window.parent !== window)
    window.parent.postMessage({ type: "district39-rescue-exit" }, location.origin);
  else if (globalThis.STREET_SHIFT_LOCAL_ACTIVITIES) location.replace("./index.html#calls");
  else {
    const back = document.createElement("a");
    back.href = "/games/emergency-response-39#calls";
    back.click();
  }
}
function menuBack() {
  if (mode === "patients") {
    go("air");
    return;
  }
  if (net?.isOpen) {
    net.gamepad("back");
    return;
  }
  if (guest()) {
    handle("leave");
    return;
  }
  if (mode === "home") {
    net?.disconnect();
    exit();
    return;
  }
  if (mode === "lab" || mode === "study" || scene?.complete) {
    handle("home");
    return;
  }
  paused = !paused;
  refresh();
}
function handle(id) {
  wakeAudio();
  if (id === "resume") {
    paused = false;
    refresh();
    return;
  }
  if (id === "leave") {
    net?.disconnect();
    remote = null;
    scene = null;
    go("home");
    return;
  }
  if (id === "home" || id === "relief") {
    if (!guest() && scene && !scene.complete) scene = world.standDown();
    round = null;
    attached = false;
    pending = null;
    if (id === "relief") {
      go("scene");
      return;
    }
    scene = null;
    go("home");
    return;
  }
  if (id === "radio") {
    logOpen = !logOpen;
    refresh();
    return;
  }
  if (id === "skip" && !pending && !guest()) {
    updateScene(world.tick(5));
    return;
  }
  if (id === "search" || id === "contain") {
    extinguish = id === "contain";
    refresh();
    return;
  }
  if (id.startsWith("call-") && !guest()) {
    scene = world.start(id.slice(5));
    pending = null;
    sim = 0;
    logOpen = false;
    extinguish = false;
    tone(740, 0.16);
    tone(550, 0.28, 0.19);
    go("scene");
    return;
  }
  if (id.startsWith("act-")) {
    command(id.slice(4));
    return;
  }
  if (id === "library") {
    medOpen = true;
    showProtocols(document, { library: true }, () => {
      medOpen = false;
      last = 0;
      refresh();
    });
    return;
  }
  if (id === "meds" || id === "ketamine" || id === "rocuronium") {
    openMed({ ketamine: 658, rocuronium: 680 }[id]);
    return;
  }
  if (id === "patients") {
    go("patients");
    return;
  }
  if (id === "close-patients") {
    go("air");
    return;
  }
  if (id === "relieve" && patient) {
    round.stage = "complete";
    round.feedback = "Backup team completed the rescue.";
    round.age = 0;
    refresh();
    return;
  }
  if (id === "prev-case" || id === "next-case" || id.startsWith("patient-")) {
    caseId = id.startsWith("patient-")
      ? Number(id.slice(8))
      : ((caseId + (id === "next-case" ? 0 : 18)) % 20) + 1;
    prepare(round.route);
    go("air");
    return;
  }
  if (id === "stylet" || id === "bougie") {
    method = id;
    prepare("oral");
    refresh();
    return;
  }
  if (id === "pace") {
    practice = !practice;
    if (patient) patient.practice = practice;
    if (round) round.practice = practice;
    if (round) round.beat = practice ? 950 : 640;
    refresh();
    return;
  }
  if (id === "lab" || id === "back-lab" || id === "study") {
    round = null;
    if (attached) {
      attached = false;
      go("scene");
      return;
    }
    go(id === "study" ? "study" : "lab");
    return;
  }
  if (id === "case-air" && !guest()) {
    attached = true;
    caseId = 1 + Math.floor(Math.random() * 20);
    prepare("oral");
    go("air");
    return;
  }
  if (id === "finish-care" && attached && round?.stage === "complete") {
    attached = false;
    round = null;
    go("scene");
    command("care:1");
    return;
  }
  if (id === "retry" || id.startsWith("route-")) {
    prepare(id === "retry" ? round.route : id.slice(6));
    go("air");
    return;
  }
  if (id.startsWith("air-") && mode === "air" && !paused) {
    const key = id.slice(4),
      before = round.stage;
    if (KEYS.includes(key) && before === "echo") {
      flash = { key, until: time + 170 };
      ping(key);
    } else tone(410, 0.1);
    if (patient) {
      inputCase(patient, key);
      round = patient.round;
      if (before === "echo") el("message").textContent = caseCaption(patient);
    } else play(round, key);
    if (before !== round.stage || before !== "echo") refresh();
  }
}
function trace(confirmed) {
  const c = el("trace").getContext("2d");
  c.fillStyle = "#061723";
  c.fillRect(0, 0, 320, 80);
  c.font = "bold 16px monospace";
  c.fillStyle = "#ffe490";
  c.fillText("CO₂  /  SIM", 10, 19);
  c.lineWidth = 3;
  c.strokeStyle = "#ffe490";
  c.beginPath();
  for (let x = 0; x < 320; x++) {
    const t = (x + time * 0.055) % 90;
    const y = confirmed
      ? Math.max(0, Math.min(1, (t - 8) / 6, (65 - t) / 5)) * (29 + t * 0.09)
      : Math.sin(t * 0.2) * 1.2;
    c.lineTo(x, 65 - y);
  }
  c.stroke();
}
function drawAir() {
  const r = round,
    stage = r.stage;
  let phase = "view";
  if (stage === "insert") phase = "insert";
  else if (["verify", "review", "secure"].includes(stage)) phase = "verify";
  else if (["fasten", "recheck", "complete"].includes(stage)) phase = "secure";
  if (patient) drawCase(ctx, patient, time);
  else
    renderAirway(ctx, {
      time,
      route: r.route,
      phase,
      progress: stage === "insert" ? Math.min(1, r.age / 1550) : 0,
      variant: r.variant,
      quiz: stage === "quiz" ? r.quiz : false,
    });
  const monitor = r.route !== "ng" && ["verify", "secure", "fasten", "recheck"].includes(stage);
  el("trace").hidden = !monitor;
  if (monitor) trace(r.confirmed);
  if (stage === "show" || stage === "echo") {
    const lit = r.pattern[r.lit];
    controls
      .querySelectorAll(".pad")
      .forEach((b) =>
        b.classList.toggle("flash", b.dataset.pad === (lit || (flash?.until > time ? flash.key : null))),
      );
    controls.querySelectorAll("#notes span").forEach((node, i) => {
      const hit = r.answers[i];
      node.textContent = hit?.key || (i === r.lit ? lit : "·");
      node.className = i === r.lit ? "active" : hit ? (hit.match ? "good" : "miss") : "";
    });
  }
  if (el("left")) el("left").textContent = Math.ceil((20000 - r.age) / 1000);
  const fractions = {
    review: r.age / 3600,
    crisis: r.age / 11000,
    show: Math.max(0, (r.age - 400) / (r.beat * r.pattern.length)),
    echo: (r.age % r.beat) / r.beat,
    insert: r.age / 1900,
    fasten: r.age / 1200,
    verify: 1 - r.age / 20000,
  };
  if (el("meter")) el("meter").style.width = 100 * Math.min(1, fractions[stage]) + "%";
}
function draw() {
  if (mode === "air") drawAir();
  else if (mode === "lab" || mode === "study") renderAirway(ctx, { time, labels: mode === "study" });
  else {
    const progress = pending ? Math.min(1, pending.age / pending.limit) : 0;
    renderIncident(ctx, scene || demo, { time, action: pending?.id || null, progress });
    if (el("meter")) el("meter").style.width = 100 * progress + "%";
  }
}
function tick(delta) {
  time += delta;
  if (mode === "air") {
    const before = round.stage,
      lit = round.lit;
    if (patient) {
      const prev = casePhase(patient),
        sec = Math.floor(round.age / 500);
      advanceCase(patient, delta);
      round = patient.round;
      if (round.stage === "crisis" || round.stage === "escalate") {
        if (prev !== casePhase(patient) || sec !== Math.floor(round.age / 500)) refresh();
        if (time - lastAlarm > (casePhase(patient) === "alarm" ? 830 : 1350)) {
          tone(820, 0.12);
          tone(745, 0.12, 0.16);
          lastAlarm = time;
        }
      }
    } else advance(round, delta);
    if (before !== round.stage) {
      if (round.stage === "echo") tone(780, 0.09);
      if (round.stage === "complete") {
        tone(525);
        tone(659, 0.18, 0.14);
      }
      refresh();
    }
    if (round.lit >= 0 && round.lit !== lit) ping(round.pattern[round.lit]);
  } else if (mode === "scene" && !guest() && !scene.complete) {
    sim += delta;
    if (sim >= 1000) {
      sim -= 1000;
      updateScene(world.tick(1));
    }
    if (pending) {
      pending.age += delta;
      if (pending.age >= pending.limit) {
        const { id, owner } = pending;
        pending = null;
        const result = world.act(id, { id: owner, service: "solo" });
        updateScene(result.state);
      }
    }
  }
}
function navigate(key) {
  if (net?.isOpen) {
    net.gamepad(key);
    return;
  }
  if (key === "back") {
    menuBack();
    return;
  }
  const choices = [
    ...document.querySelectorAll(
      "#controls button:not(:disabled), #nearby:not([hidden]) button:not(:disabled)",
    ),
  ];
  const i = choices.indexOf(document.activeElement);
  padFocus = true;
  if (key === "confirm") {
    if (i < 0) setFocus(choices[0]);
    else choices[i].click();
    return;
  }
  const next = ["left", "up"].includes(key) ? -1 : 1;
  setFocus(
    choices[i < 0 ? (next === 1 ? 0 : choices.length - 1) : (i + next + choices.length) % choices.length],
  );
}
function press(key) {
  if (!paused && mode === "air" && ["echo", "show"].includes(round.stage) && KEYS.includes(key)) {
    handle("air-" + key);
    return;
  }
  if (key === "A") navigate("confirm");
  else if (key === "B") navigate("back");
  else if (key === "pause") {
    if (!el("pause").hidden) el("pause").click();
  } else if (!KEYS.includes(key)) navigate(key);
}
const held = new Map();
function pads() {
  let list;
  try {
    list = navigator.getGamepads?.() || [];
  } catch {
    return;
  }
  for (const [index, pad] of Array.from(list).entries()) {
    if (!pad) {
      held.delete(index);
      continue;
    }
    const before = held.get(index),
      now = new Set();
    for (const [i, key] of [
      [0, "A"],
      [1, "B"],
      [2, "X"],
      [3, "Y"],
      [9, "pause"],
      [12, "up"],
      [13, "down"],
      [14, "left"],
      [15, "right"],
    ]) {
      if (pad.buttons[i]?.pressed) now.add(key);
    }
    if (Math.abs(pad.axes[1]) > 0.65) now.add(pad.axes[1] > 0 ? "down" : "up");
    held.set(index, now);
    if (before)
      for (const key of now)
        if (!before.has(key)) {
          el("input").textContent = "D-pad · A select · B back · Menu pause";
          press(key);
          break;
        }
  }
}
let last = 0,
  lastDraw = -100,
  lastNet = -100;
function loop(now) {
  const delta = Math.max(0, Math.min(120, now - (last || now)));
  last = now;
  if (!document.hidden && !medOpen) pads();
  if (now - lastNet >= 90) {
    net?.tick();
    lastNet = now;
  }
  if (!medOpen && !paused && !document.hidden && !net?.isOpen) {
    tick(delta);
    if (now - lastDraw >= 30) {
      draw();
      lastDraw = now;
    }
  }
  requestAnimationFrame(loop);
}
controls.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-id]");
  if (b && !b.disabled) handle(b.dataset.id);
});
el("exit").onclick = () => {
  if (mode !== "home" && !guest() && paused) handle("home");
  else menuBack();
};
el("pause").onclick = () => {
  paused = !paused;
  refresh();
};
el("audio").onclick = () => {
  sound = !sound;
  el("audio").ariaPressed = String(sound);
  el("audio").textContent = sound ? "Sound on" : "Sound off";
  if (sound) {
    wakeAudio();
    tone(523);
  }
};
document.addEventListener(
  "pointerdown",
  () => {
    padFocus = false;
    wakeAudio();
    document.querySelectorAll(".focused").forEach((n) => n.classList.remove("focused"));
  },
  { passive: true },
);
document.addEventListener("keydown", (e) => {
  if (medOpen || e.metaKey || e.altKey || e.ctrlKey || net?.isOpen) return;
  const key = e.key.toUpperCase();
  if (e.repeat && KEYS.includes(key)) {
    e.preventDefault();
    return;
  }
  if (KEYS.includes(key) && mode === "air" && !paused && ["show", "echo"].includes(round.stage)) {
    e.preventDefault();
    press(key);
  } else if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    navigate(e.key.slice(5).toLowerCase());
  } else if (e.key === "Escape" && !e.repeat) {
    e.preventDefault();
    menuBack();
  } else if (e.key === "Enter" && document.activeElement === document.body) navigate("confirm");
});
document.addEventListener("visibilitychange", () => {
  held.clear();
  last = 0;
  if (document.hidden && !guest() && ["air", "scene"].includes(mode) && !scene?.complete) {
    paused = true;
    refresh();
  }
});
window.addEventListener("pagehide", () => net?.disconnect());
refresh();
draw();
requestAnimationFrame(loop);
import("./rescue-lan.mjs")
  .then(({ setupNearby }) => {
    net = setupNearby({
      root: el("nearby"),
      readHost: () => ({
        scene: mode === "scene" || attached ? scene : null,
        actions: mode === "scene" && !paused && !pending ? world.actions() : [],
        busy: paused || !!pending || attached,
      }),
      onCommand: (id, owner) => command(id, owner),
      onGuest: (data) => {
        remote = data;
        scene = data?.scene || null;
        pending = null;
        paused = false;
        const next = scene ? "scene" : "home";
        if (mode !== next) go(next);
        else refresh();
      },
      onChange: (msg) => {
        el("network").textContent = String(msg || "");
        if (net) refresh();
      },
    });
    refresh();
  })
  .catch(() => {
    el("network").textContent = "Nearby play unavailable. Solo calls are ready.";
  });
