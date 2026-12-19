// Fictional rhythm rules. Points and game delays do not predict clinical outcomes.
export const ROUTES = {
  oral: "Oral intubation",
  nasal: "Nasal intubation",
  cric: "Cric trainer",
  ng: "NG tube",
};
export const KEYS = ["A", "B", "X", "Y"];
export const LANDMARKS = ["epiglottis", "arytenoids", "false-cords", "true-cords"];
export function newRound(route, random = Math.random, practice = false) {
  if (!Object.hasOwn(ROUTES, route)) throw Error("Unknown route");
  const pick = (a) => a[Math.floor(random() * a.length)];
  const length = { oral: 4, nasal: 5, cric: 5, ng: 4 }[route];
  const pattern = [];
  while (pattern.length < length) pattern.push(pick(KEYS.filter((key) => key !== pattern.at(-1))));
  const quiz = ["oral", "nasal"].includes(route) ? pick(LANDMARKS) : null;
  return {
    route,
    practice,
    pattern,
    quiz,
    stage: "brief",
    beat: practice ? 950 : 640,
    age: 0,
    lit: -1,
    answers: [],
    accuracy: 0,
    rhythm: 0,
    quality: 0,
    wrong: [],
    variant: "clear",
    confirmed: false,
    secureStep: 0,
    complication: false,
    feedback: "",
    reason: "",
  };
}
function change(s, stage) {
  s.stage = stage;
  s.age = 0;
  s.lit = -1;
}
export function advance(s, ms) {
  if (!Number.isFinite(ms) || ms < 0) return;
  s.age += ms;
  if (s.stage === "show") {
    const t = s.age - 400;
    s.lit = t >= 0 && t % s.beat < s.beat * 0.74 ? Math.floor(t / s.beat) : -1;
    if (t >= s.beat * s.pattern.length) change(s, "echo");
  } else if (s.stage === "insert" && s.age >= 1900) {
    change(s, "verify");
  } else if (s.stage === "verify" && !s.practice && !s.confirmed && s.age >= 20000) {
    recover(s, true);
  } else if (s.stage === "fasten" && s.age >= 1200) change(s, "recheck");
}
function recover(s, late) {
  const misplaced = s.variant === "esophageal";
  s.complication = misplaced && late;
  s.reason =
    s.route === "ng"
      ? "The film showed the NG tube in the airway. The team held it out of use."
      : misplaced
        ? "Team review found esophageal placement."
        : "The team could not confirm the airway.";
  s.feedback = s.complication
    ? "Vomiting and aspiration occurred in the simulation. The backup team took over. The patient is safe."
    : late
      ? "The backup team intervened. The patient is safe."
      : "Good catch. The team paused the attempt and the patient is safe.";
  change(s, "review");
}
export function play(s, key) {
  switch (s.stage) {
    case "brief":
      if (key === "start") change(s, "show");
      break;
    case "show":
    case "echo": {
      if (key === "replay") {
        s.answers = [];
        change(s, "show");
        break;
      }
      if (s.stage !== "echo" || !KEYS.includes(key)) break;
      const i = s.answers.length,
        delta = i ? s.age - s.answers[i - 1].at : 0;
      const match = s.pattern[i] === key;
      s.answers.push({
        key,
        at: s.age,
        match,
        timed: match && (s.practice || !i || Math.abs(delta - s.beat) <= s.beat * 0.38),
      });
      if (s.answers.length === s.pattern.length) {
        s.accuracy = s.answers.filter((a) => a.match).length;
        s.rhythm = s.answers.filter((a) => a.timed).length;
        s.quality = Math.round((80 * s.accuracy + 20 * s.rhythm) / s.pattern.length);
        const miss = s.pattern.length - s.accuracy;
        s.variant =
          miss >= 2
            ? s.route === "ng"
              ? "airway"
              : s.route === "cric"
                ? "difficult"
                : "esophageal"
            : miss === 1
              ? "difficult"
              : s.quality < 95
                ? "partial"
                : "clear";
        if (s.route === "ng" && miss) s.variant = "airway";
        s.confirmed = miss === 0;
        change(s, s.quiz ? "quiz" : "insert");
      }
      break;
    }
    case "quiz":
      if (!LANDMARKS.includes(key)) break;
      if (key !== s.quiz) {
        if (!s.wrong.includes(key)) s.wrong.push(key);
        s.feedback = "Try again. Look at the pulsing marker.";
      } else {
        // A correct landmark can rescue one missed cue. Placement is checked separately.
        if (s.variant === "difficult" && !s.wrong.length) {
          s.variant = "partial";
          s.confirmed = true;
        }
        s.feedback = "Landmark identified";
        change(s, "insert");
      }
      break;
    case "verify":
      if (!["accept", "stop"].includes(key)) break;
      if (!s.confirmed) recover(s, key === "accept");
      else if (key === "stop") {
        s.feedback = "The team repeated the check. The findings still agree.";
        change(s, "verify");
      } else {
        s.feedback = "";
        change(s, "secure");
      }
      break;
    case "secure":
      if (key === ["fastener", "lock"][s.secureStep]) {
        if (++s.secureStep === 2) change(s, "fasten");
      }
      break;
    case "recheck":
      if (key === "recheck") change(s, "complete");
      break;
  }
  return s;
}
