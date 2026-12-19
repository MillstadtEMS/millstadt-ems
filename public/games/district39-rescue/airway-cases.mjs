// Fictional adults. Inputs drive branching animation, never clinical predictions.
import { newRound, play, advance, KEYS } from "./airway-game.mjs";
import { renderAirway } from "./airway-view.mjs";
import { renderPatient } from "./patient-view.mjs";

const kits = {
  hook: "Trach hook",
  finger: "Scalpel–finger–bougie",
  bougie: "Scalpel–bougie",
  trainer: "Cric trainer kit",
};
const data = [
  ["Alex", 38, "Central view", 0.04, 0, 0.1, 0.4, "hook", "Station bay"],
  ["Morgan", 61, "Leftward view", 0.19, -0.7, 0.35, 0.8, "finger", "Night transfer"],
  ["Riley", 26, "Swollen folds", 0.78, 0.2, 0.55, 0.15, "bougie", "Field lights"],
  ["Cameron", 45, "Narrow view", 0.23, 0.4, 0.81, 0.59, "trainer", "Partner assist"],
  ["Avery", 71, "Partly obscured", 0.37, -0.6, 0.42, 0.95, "finger", "Tight framing"],
  ["Jordan", 52, "High arched inlet", 0.06, 0.8, 0.17, 0.24, "hook", "Side lighting"],
  ["Taylor", 33, "Mild swelling", 0.38, -0.22, 0.41, 0.66, "trainer", "Station bay"],
  ["Sam", 49, "Off-center folds", 0.12, 0.91, 0.48, 0.48, "bougie", "Low light"],
  ["Drew", 57, "Marked swelling", 0.94, -0.31, 0.79, 0.76, "hook", "Partner assist"],
  ["Devon", 30, "Wide view", 0.02, 0.16, 0.08, 0.35, "bougie", "Transfer bay"],
  ["Cory", 64, "Asymmetric view", 0.41, -0.87, 0.54, 0.09, "finger", "Field lights"],
  ["Quinn", 27, "Partially hidden folds", 0.6, 0.56, 0.56, 0.68, "trainer", "Night transfer"],
  ["Robin", 72, "Narrow inlet", 0.46, -0.13, 0.94, 0.52, "bougie", "Partner assist"],
  ["Skyler", 39, "Rightward view", 0.24, 0.82, 0.34, 0.89, "trainer", "Side lighting"],
  ["Casey", 43, "Edematous view", 0.84, -0.2, 0.59, 0.32, "hook", "Transfer bay"],
  ["Harper", 55, "Steep approach view", 0.32, -0.98, 0.58, 0.62, "finger", "Station bay"],
  ["Sidney", 23, "Clear but offset", 0.03, 0.6, 0.14, 0.96, "trainer", "Field lights"],
  ["Parker", 70, "Deep shadow", 0.51, -0.58, 0.66, 0.2, "hook", "Night transfer"],
  ["Jamie", 31, "Swollen inlet", 0.82, 0.67, 0.57, 0.54, "bougie", "Station bay"],
  ["Lee", 47, "Limited window", 0.95, -0.74, 0.83, 0.83, "finger", "Transfer bay"],
];
export const CASES = Object.freeze(
  data.map(([name, age, description, swelling, angle, narrow, tone, cricKit, setting], i) =>
    Object.freeze({
      seed: i + 1,
      name,
      age,
      description,
      swelling,
      angle,
      narrow,
      tone,
      cricKit,
      kitLabel: kits[cricKit],
      setting,
    }),
  ),
);
const sources = new WeakMap();
function exercise(c, route, random = Math.random) {
  const r = newRound(route, random, c.practice);
  const id = c.profile.seed;
  if (route === "cric") {
    // Each kit has a unique, repeatable call sign and a shuffled tail.
    r.pattern = [
      KEYS[(id - 1) % 4],
      KEYS[Math.floor((id - 1) / 4) % 4],
      KEYS[id > 16 ? 3 : 0],
      ...r.pattern.slice(0, 2 + (id % 4)),
    ];
  } else if (route === "oral") {
    if (c.technique === "bougie") r.pattern.push(KEYS[(KEYS.indexOf(r.pattern.at(-1)) + 2) % 4]);
    if (c.profile.swelling > 0.7) r.pattern.push(KEYS[(id + KEYS.indexOf(r.pattern.at(-1))) % 4]);
  }
  r.beat = c.practice ? 970 : 680 - (id % 5) * 20;
  c.round = r;
  c.wobble = 0;
  c.position = 0;
  c.streak = 0;
  c.misses = 0;
  c.rescued = false;
  return r;
}
export function createCase(seed, technique, practice = false, random = Math.random) {
  if (
    !Number.isInteger(seed) ||
    !CASES[seed - 1] ||
    !["stylet", "bougie", "cric", "nasal"].includes(technique)
  )
    throw Error("Unknown scenario");
  const c = { profile: CASES[seed - 1], technique, practice, escalated: false, round: null };
  sources.set(c, random);
  exercise(c, technique === "cric" ? "cric" : technique === "nasal" ? "nasal" : "oral", random);
  return c;
}
function review(c) {
  const r = c.round;
  if (r.stage !== "review") return;
  if (r.route === "cric") {
    r.feedback = "The backup crew maintains support. Rejoin the beat on a new attempt.";
    return;
  }
  r.feedback = r.complication
    ? "The crew reports vomiting and possible aspiration. Backup ventilation is being attempted."
    : "Placement remains unconfirmed. The backup crew takes over.";
}
export function inputCase(c, key) {
  const r = c.round;
  if (r.stage === "escalate" && key === "cric") {
    c.escalated = true;
    exercise(c, "cric", sources.get(c));
    return;
  }
  if (r.stage === "review" && r.route === "cric" && key === "retry") {
    exercise(c, "cric", sources.get(c));
    return;
  }
  if (key === "replay") {
    c.wobble = 0;
    c.position = 0;
    c.streak = 0;
    c.misses = 0;
    c.rescued = false;
  }
  if (r.stage === "echo" && KEYS.includes(key)) {
    const match = r.pattern[r.answers.length] === key;
    if (match) {
      c.streak++;
      c.position = Math.min(0.78, c.position + 0.74 / r.pattern.length);
      if (c.streak >= 2 && c.wobble > 0) c.rescued = true;
      c.wobble = Math.max(0, c.wobble - 0.5);
    } else {
      c.streak = 0;
      c.misses++;
      c.wobble = 1;
      c.position = Math.max(0, c.position - 0.08);
    }
  }
  const stage = r.stage;
  play(r, key);
  if (
    stage === "echo" &&
    r.answers.length === r.pattern.length &&
    c.rescued &&
    c.streak >= 2 &&
    c.misses <= Math.floor(r.pattern.length / 3)
  ) {
    r.variant = "partial";
    r.confirmed = true;
    r.feedback = "The view has settled.";
  }
  if (r.stage === "quiz" && stage === "echo") r.feedback = "";
  if (r.stage === "insert" && r.confirmed) c.wobble = 0;
  review(c);
}
export function advanceCase(c, ms) {
  const r = c.round;
  if (!Number.isFinite(ms) || ms < 0) return;
  advance(r, ms);
  if (r.stage === "review" && r.route !== "cric" && r.age >= 3600) {
    r.stage = "crisis";
    r.age = 0;
  }
  if (r.stage === "crisis" && r.age >= 11000) {
    r.stage = "escalate";
    r.age = 0;
  }
  review(c);
}
export function casePhase(c) {
  const r = c.round;
  if (r.stage === "complete") return "recovered";
  if (r.stage === "escalate") return "alarm";
  if (r.stage === "crisis") return r.age < 3600 ? "igel" : r.age < 7700 ? "bag" : "alarm";
  return r.stage === "brief" && r.route !== "cric" ? "brief" : null;
}
export function caseVitals(c) {
  const r = c.round,
    phase = casePhase(c),
    k = c.profile.seed % 6;
  const t =
    phase === "recovered"
      ? 0
      : phase === "alarm" || c.escalated
        ? 1
        : r.stage === "crisis"
          ? Math.min(1, r.age / 7900)
          : 0;
  return {
    hr: 81 + k + Math.round(t * 62),
    sys: 122 - k - Math.round(44 * t),
    dia: 77 - k - Math.round(34 * t),
    spo2: 98 - Math.round(24 * t),
    co2: 37 + k + Math.round(26 * t),
  };
}
export function caseCaption(c) {
  const r = c.round,
    p = c.profile;
  const phase = casePhase(c);
  if (phase === "igel")
    return "Backup crew · The i-gel will not seat. The crew tries another way to ventilate.";
  if (phase === "bag")
    return "Mask ventilation is poor. The pulse climbs, blood pressure falls and oxygen saturation drops.";
  if (phase === "alarm")
    return "The team cannot maintain oxygenation. The monitor shows the last sampled CO₂. The rescue crew calls for a cric.";
  if (phase === "recovered")
    return "Recheck complete. Your patient is safe and the team is ready for handoff.";
  if (r.stage === "review") return r.feedback;
  if (r.stage === "verify")
    return r.confirmed
      ? "Read the waveform and the crew assessment."
      : "The crew cannot confirm placement. Review the signal.";
  if (r.stage === "quiz") return "The case clock is paused. Identify the highlighted structure.";
  if (r.stage === "echo" && c.wobble > 0)
    return r.route === "cric"
      ? "Lost the beat. Find the next two cues."
      : "The view is drifting. Match the next beats to bring the cords into view.";
  if (r.stage === "echo" && c.rescued) return "You found the rhythm. The view has settled.";
  if (r.stage === "insert" && !r.confirmed)
    return "The attempt was difficult. Check the simulated placement.";
  if (r.stage === "recheck" || r.stage === "secure" || r.stage === "fasten")
    return "Placement confirmed. Finish the safety check.";
  return r.route === "cric"
    ? p.kitLabel + " · " + p.setting + " · Bloodless trainer"
    : p.name +
        ", " +
        p.age +
        " · " +
        p.description +
        " · " +
        (c.technique === "nasal" ? "Nasal view" : c.technique === "bougie" ? "Bougie" : "Stylet");
}
export function drawCase(ctx, c, time) {
  const r = c.round,
    stage = r.stage,
    phase = casePhase(c);
  if (phase) {
    const progress =
      stage === "crisis"
        ? phase === "igel"
          ? r.age / 3600
          : phase === "bag"
            ? (r.age - 3600) / 4100
            : (r.age - 7700) / 3300
        : 1;
    renderPatient(ctx, { profile: c.profile, time, phase, progress, vitals: caseVitals(c) });
    return;
  }
  const view =
    stage === "echo" || stage === "insert"
      ? "insert"
      : ["verify", "review", "secure"].includes(stage)
        ? "verify"
        : ["fasten", "recheck"].includes(stage)
          ? "secure"
          : "view";
  renderAirway(ctx, {
    profile: c.profile,
    route: r.route,
    phase: view,
    time,
    wobble: c.wobble,
    technique: c.technique,
    cricKit: c.profile.cricKit,
    progress:
      stage === "insert"
        ? c.position + (1 - c.position) * Math.min(1, r.age / 1600)
        : stage === "echo"
          ? c.position
          : 0,
    variant: r.variant,
    quiz: stage === "quiz" ? r.quiz : false,
  });
}
