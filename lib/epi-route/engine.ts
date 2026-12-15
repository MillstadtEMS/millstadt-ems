import {
  CURB_PERSON, LANE, LANE_TICKS, PASSED, PENS, PRACTICE, RING_LEAVES, SCORE, STREETS,
  TICKS_PER_SECOND, VEHICLE, type Household, type ObstacleKind, type Severity, type StreetPlan,
} from "./config";
import { severityOf, type ConditionId } from "./clinical";
import { between, createRng, pick, shuffled, type Rng } from "./rng";

/**
 * Epi Route without a screen: a fixed-step simulation that knows nothing about time, pages or
 * drawing. The same seed and the same inputs always give the same score, which is how the server
 * checks a run. Keep it to plain arithmetic: Math.sin and friends may differ between machines.
 *
 * Every run takes the same number of ticks, because the ambulance never changes speed.
 */

/** -1 left, 0 middle, 1 right. */
export type Lane = -1 | 0 | 1;

/**
 * waiting: nobody has decided yet. incoming: a pen is in the air. helped and toppled: it landed.
 * missed: drove past someone who needed epi. cleared: drove past someone who did not.
 */
export type PersonStatus = "waiting" | "incoming" | "helped" | "toppled" | "missed" | "cleared";

export type Person = {
  /** Unique across the whole run. */
  id: number;
  /** Distance along the street, and position across it: below 0 is the left sidewalk, above 0 the right. */
  u: number;
  w: number;
  condition: ConditionId;
  /** Which of the two speech bubbles they use. */
  line: 0 | 1;
  /** Seed for their looks. Neighbours in a pair share one. */
  look: number;
  /** False until the bees lift. Nobody can be thrown to before that. */
  revealed: boolean;
  revealedAt: number;
  status: PersonStatus;
  /** Tick at which the status last changed. */
  since: number;
  /** What the player got for this person, shown beside them. */
  points: number;
};

export type Obstacle = {
  id: number;
  kind: ObstacleKind;
  u: number;
  w: number;
  lane: Lane;
  /** Half the size it is drawn at. The part that counts as a hit is smaller. */
  halfLength: number;
  halfWidth: number;
  /** Tick of the bump, or -1. */
  hitAt: number;
  brushed: boolean;
  /** Travel as a fraction of ambulance speed. u stays the point of encounter. */
  pace: number;
};

export type Kit = { id: number; u: number; w: number; lane: Lane; takenAt: number };

export type Pen = { personId: number; fromU: number; fromW: number; thrownAt: number; landsAt: number; sooner: number };

export type Outcome = "helped" | "missed" | "notNeeded" | "goodCall";

export type StreetReport = {
  name: string;
  /** Everyone on the street, in order. `outcome` is null until they are decided. */
  people: { id: number; condition: ConditionId; look: number; outcome: Outcome | null }[];
  bumps: number;
  /** Everyone who needed epi got it, and nobody else did. Decided when the street ends. */
  clean: boolean;
  /** Points earned on this street, after every bonus and penalty. */
  points: number;
};

export type GameEvent =
  | { type: "streetStart"; street: number }
  /** Half a second before someone can be read: their outline shows in the swarm, and a wheeze can be heard. */
  | { type: "approaching"; person: Person }
  | { type: "revealed"; person: Person }
  | { type: "throw"; person: Person; pensLeft: number }
  | { type: "refused"; reason: "empty" | "bees"; person: Person }
  | { type: "helped"; person: Person; points: number; severity: Severity; streak: number }
  | { type: "notNeeded"; person: Person; points: number }
  | { type: "missed"; person: Person; severity: Severity }
  | { type: "goodCall"; person: Person; points: number }
  | { type: "lane"; lane: Lane }
  | { type: "bump"; obstacle: Obstacle; points: number }
  | { type: "brush"; obstacle: Obstacle }
  | { type: "restock" }
  | { type: "kit"; kit: Kit; pens: number }
  | { type: "streetEnd"; report: StreetReport }
  | { type: "finished" };

/** lane: -1 moves one lane left, 1 moves one lane right. throw: the id of the person. */
export type InputKind = "lane" | "throw";
export type Input = { kind: InputKind; value: number };
export const INPUT_KINDS: readonly InputKind[] = ["lane", "throw"];

export type Run = {
  seed: number;
  /** Practice is never scored or posted. */
  practice: boolean;
  streets: readonly StreetPlan[];
  /** Steps taken so far. It stands still between streets. */
  tick: number;
  /**
   * driving: call step() sixty times a second. between: the street just ended, so show the card and
   * hold; the next step() starts the next street. done: the run is over and step() does nothing.
   */
  phase: "driving" | "between" | "done";
  street: number;
  /** Steps since this street began, and how many it lasts. */
  streetTick: number;
  streetTicks: number;
  /** The ambulance: distance along the street, position across it, and sideways movement per tick. */
  u: number;
  w: number;
  drift: number;
  /** The lane it is in or moving to. */
  lane: Lane;
  /** The wobble after a bump lasts until this tick. */
  wobbleUntil: number;
  pens: number;
  score: number;
  streak: number;
  bestStreak: number;
  people: Person[];
  obstacles: Obstacle[];
  kits: Kit[];
  flying: Pen[];
  report: StreetReport;
  reports: StreetReport[];
  /** What happened in the latest step. Read it before stepping again. */
  events: GameEvent[];
  inputs: Input[];
  /** Every input so far, as flat triples: ticks since the last one, kind, value. This is what gets posted. */
  tape: number[];
  tapeTick: number;
  rng: Rng;
};

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const SIZES: Record<ObstacleKind, readonly [halfLength: number, halfWidth: number]> = {
  can: [14, 14],
  cone: [12, 12],
  car: [56, 25],
  barrier: [12, 26],
  bale: [22, 24],
  tractor: [46, 27],
};

/** Only this share of an obstacle's drawn size counts as a hit. The rest is a near miss. */
const SOLID = 0.6;
const WOBBLE_TICKS = 21;
const SIDESTEP = LANE / LANE_TICKS;

/** The first person of the game gives a new player six seconds to settle. */
const FIRST_PERSON = 900;
/** Leaves time for the last throw to land and be enjoyed before the card comes up. */
const RUN_OUT = 420;
/** How long someone shows as an outline inside the swarm before they can be read. */
const OUTLINE_TICKS = 30;

export const perTick = (plan: StreetPlan) => plan.speed / TICKS_PER_SECOND;

const isPair = (home: Household): home is readonly [ConditionId, ConditionId] => typeof home !== "string";
const needsEpi = (id: ConditionId) => severityOf(id) > 0;

/** Shuffles the street without leaving four of the same answer in a row. Pairs stay next door. */
function dealPeople(plan: StreetPlan, rng: Rng): { condition: ConditionId; paired: boolean }[] {
  const homes = [...plan.people.slice(0, plan.opening), ...shuffled(rng, plan.people.slice(plan.opening))];
  const dealt = homes.flatMap((home) => {
    if (!isPair(home)) return [{ condition: home, paired: false }];
    const [first, second] = rng() < 0.5 ? home : [home[1], home[0]];
    return [{ condition: first, paired: false }, { condition: second, paired: true }];
  });
  if (plan.people.some(isPair)) return dealt;
  for (let i = plan.opening + 3; i < dealt.length; i += 1) {
    const answer = needsEpi(dealt[i].condition);
    if ([1, 2, 3].some((back) => needsEpi(dealt[i - back].condition) !== answer)) continue;
    const swap = dealt.findIndex((item, j) => j > i && needsEpi(item.condition) !== answer);
    if (swap > 0) [dealt[i], dealt[swap]] = [dealt[swap], dealt[i]];
  }
  return dealt;
}

/**
 * Which sidewalk each person is on. The first two are on opposite sides, neighbours in a pair share
 * one, and nobody is third in a row.
 */
function dealSides(dealt: { paired: boolean }[], rng: Rng): (-1 | 1)[] {
  const sides: (-1 | 1)[] = [];
  let inARow = 0;
  dealt.forEach(({ paired }, i) => {
    const last = sides[i - 1];
    const adds = dealt[i + 1]?.paired ? 2 : 1;
    let side: -1 | 1 = rng() < 0.5 ? -1 : 1;
    if (paired) side = last;
    else if (last && (i === 1 || (side === last && inARow + adds > 2))) side = last === 1 ? -1 : 1;
    inARow = side === last ? inARow + 1 : 1;
    sides.push(side);
  });
  return sides;
}

function layStreet(run: Run, street: number) {
  const plan = run.streets[street];
  const { rng } = run;
  const dealt = dealPeople(plan, rng);
  const sides = dealSides(dealt, rng);
  const firstId = run.people.length ? run.people[run.people.length - 1].id + 1 : 0;

  // Everyone gets the smallest allowed gap, then the spare distance is shared out unevenly.
  const length = plan.seconds * plan.speed;
  const start = street === 0 ? FIRST_PERSON : Math.round(plan.reveal + plan.speed * 1.2);
  const shares = dealt.map((item, i) => (i === 0 || item.paired ? 0 : between(rng, 0.6, 1.4)));
  const total = shares.reduce((sum, share) => sum + share, 0);
  const tail = street === run.streets.length - 1 && !run.practice ? plan.speed * 2 + 120 : RUN_OUT;
  const spare = length - tail - start - plan.minGap * (dealt.length - 1);

  let u = start;
  let look = 0;
  const people = dealt.map(({ condition, paired }, i): Person => {
    if (i > 0) u += plan.minGap + (spare * shares[i]) / total;
    if (!paired) look = Math.floor(rng() * 4294967296);
    return {
      id: firstId + i,
      u,
      w: sides[i] * between(rng, CURB_PERSON - 4, CURB_PERSON + 8),
      condition,
      line: rng() < 0.5 ? 0 : 1,
      look,
      revealed: false,
      revealedAt: -1,
      status: "waiting",
      since: 0,
      points: 0,
    };
  });

  // One row per block. Keep identical offsets so even tight pairs leave enough
  // distance for the full two-lane dodge. Bonus kits occupy their own rows.
  const spots = shuffled(rng, people.slice(1));
  const gates = new Set(shuffled(rng, plan.obstacles.map((_, i) => i)).slice(0, plan.doubleGates));
  const obstacles: Obstacle[] = [];
  function blocker(kind: ObstacleKind, lane: Lane, u: number) {
    const [halfLength, halfWidth] = SIZES[kind];
    const pace = street >= 3 && kind === "car" ? 0.16 : 0;
    obstacles.push({ id: obstacles.length, kind, u, w: lane * LANE, lane, halfLength, halfWidth, pace, hitAt: -1, brushed: false });
  }
  const lanes: Lane[] = [-1, 0, 1];
  let lastOpening: Lane = 0;
  const rows = plan.obstacles.map((kind, i) => ({ kind, u: spots[i].u + 104, gate: gates.has(i) }));
  for (const { kind, u, gate } of rows.sort((a, b) => a.u - b.u)) {
    if (gate) {
      const open = pick(rng, lanes.filter(l => l !== lastOpening));
      const [first, second] = shuffled(rng, lanes.filter(l => l !== open));
      blocker(kind, first, u);
      blocker(rng() < .55 ? "cone" : street >= 4 ? "barrier" : "can", second, u);
      lastOpening = open;
    } else {
      const lane = street < 3 && kind === "car" ? 1 : pick(rng, [-1, 0, 0, 1] as const);
      blocker(kind, lane, u);
    }
  }
  const kits = Array.from({ length: plan.kits }, (_, id): Kit => {
    const lane: Lane = rng() < 0.5 ? -1 : 1;
    return { id, u: spots[plan.obstacles.length + id].u + 104, w: lane * LANE, lane, takenAt: -1 };
  });

  run.street = street;
  run.streetTick = 0;
  run.streetTicks = plan.seconds * TICKS_PER_SECOND;
  run.u = 0;
  run.w = 0;
  run.drift = 0;
  run.lane = 0;
  run.wobbleUntil = run.tick;
  run.people = people;
  run.obstacles = obstacles;
  run.kits = kits;
  run.flying = [];
  run.pens = PENS.perStreet;
  run.report = {
    name: plan.name,
    people: people.map(({ id, condition, look: seed }) => ({ id, condition, look: seed, outcome: null })),
    bumps: 0,
    clean: false,
    points: 0,
  };
}

function create(seed: number, streets: readonly StreetPlan[], practice: boolean): Run {
  const run: Run = {
    seed: seed >>> 0,
    practice,
    streets,
    tick: 0,
    phase: "driving",
    street: 0,
    streetTick: 0,
    streetTicks: 0,
    u: 0,
    w: 0,
    drift: 0,
    lane: 0,
    wobbleUntil: 0,
    pens: PENS.perStreet,
    score: 0,
    streak: 0,
    bestStreak: 0,
    people: [],
    obstacles: [],
    kits: [],
    flying: [],
    report: { name: "", people: [], bumps: 0, clean: false, points: 0 },
    reports: [],
    events: [],
    inputs: [],
    tape: [],
    tapeTick: 0,
    rng: createRng(seed),
  };
  layStreet(run, 0);
  return run;
}

export function createRun(seed: number, downtown = false): Run {
  const run = create(seed, STREETS, false);
  // A separate two-street practice run. It has no full-route record.
  if (downtown) layStreet(run, STREETS.length - 2);
  return run;
}

/** The same 15 seconds every time: wheezing on the left, a sore bump on the right, then a trash can dead ahead. */
export function createPractice(): Run {
  const run = create(1, [PRACTICE], true);
  const [patient, bump] = run.people;
  const [can] = run.obstacles;
  Object.assign(patient, { u: 760, w: -CURB_PERSON, look: 7, line: 0 });
  Object.assign(bump, { u: 1320, w: CURB_PERSON, look: 21, line: 1 });
  Object.assign(can, { u: 1860, w: 0, lane: 0 });
  return run;
}

/** Distance from the ambulance to something further up the street. */
export function ahead(run: Run, u: number) {
  return u - run.u;
}

export function canThrowAt(run: Run, person: Person) {
  return person.status === "waiting" && person.revealed && ahead(run, person.u) > PASSED;
}

/**
 * Who the space bar would throw at, and who wears the ring: the nearest person still undecided.
 * It moves on once someone is almost alongside, unless there is nobody else to move on to.
 */
export function nextTarget(run: Run): Person | null {
  let last: Person | null = null;
  for (const person of run.people) {
    if (!canThrowAt(run, person)) continue;
    if (ahead(run, person.u) > RING_LEAVES) return person;
    last ??= person;
  }
  return last;
}

/** Queues an input for the next step. */
export function send(run: Run, kind: InputKind, value: number) {
  run.inputs.push({ kind, value: Math.round(value) });
}

function addPoints(run: Run, points: number) {
  const before = run.score;
  run.score = Math.max(0, run.score + points);
  run.report.points += run.score - before;
}

function settle(run: Run, person: Person, status: PersonStatus, outcome?: Outcome) {
  person.status = status;
  person.since = run.tick;
  if (!outcome) return;
  const entry = run.report.people.find((item) => item.id === person.id);
  if (entry) entry.outcome = outcome;
}

function throwAt(run: Run, id: number) {
  const person = run.people.find((item) => item.id === id);
  // Tapping someone already decided, or the grass, costs nothing.
  if (!person || person.status !== "waiting" || ahead(run, person.u) <= PASSED) return;
  if (!person.revealed) {
    run.events.push({ type: "refused", reason: "bees", person });
    return;
  }
  if (run.pens <= 0) {
    run.events.push({ type: "refused", reason: "empty", person });
    return;
  }
  run.pens -= 1;
  settle(run, person, "incoming");
  const waited = run.tick - person.revealedAt;
  run.flying.push({
    personId: id,
    fromU: run.u,
    fromW: run.w,
    thrownAt: run.tick,
    // 200 to 300 ms in the air, however far away they are.
    landsAt: run.tick + 12 + Math.round(Math.abs(ahead(run, person.u)) * 0.011),
    sooner: clamp((SCORE.soonerGone - waited) / (SCORE.soonerGone - SCORE.soonerFull), 0, 1),
  });
  run.events.push({ type: "throw", person, pensLeft: run.pens });
}

function land(run: Run, pen: Pen) {
  const person = run.people.find((item) => item.id === pen.personId);
  if (!person) return;
  const severity = severityOf(person.condition);
  if (severity === 0) {
    run.streak = 0;
    // A single mistake keeps its original cost. Discourage spamming both
    // buttons without raising the cost of a first mistake on the next street.
    const earlier = run.report.people.filter(p => p.outcome === "notNeeded").length;
    person.points = SCORE.notNeeded - SCORE.notNeededAgain * earlier;
    addPoints(run, person.points);
    settle(run, person, "toppled", "notNeeded");
    run.events.push({ type: "notNeeded", person, points: person.points });
    return;
  }
  run.streak += 1;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  const base = SCORE.severity[severity];
  const sooner = Math.round((base * SCORE.sooner * pen.sooner) / 5) * 5;
  const streak = Math.min(SCORE.streakMax, (run.streak - 1) * SCORE.streakStep);
  person.points = base + sooner + streak;
  addPoints(run, person.points);
  settle(run, person, "helped", "helped");
  run.events.push({ type: "helped", person, points: person.points, severity, streak: run.streak });
}

function drive(run: Run) {
  // Measured from the tick count instead of added up, so it can never drift.
  run.u = ((run.streetTick + 1) * run.streets[run.street].speed) / TICKS_PER_SECOND;
  const left = run.lane * LANE - run.w;
  run.drift = clamp(left, -SIDESTEP, SIDESTEP);
  run.w = Math.abs(left) <= SIDESTEP ? run.lane * LANE : run.w + run.drift;
}

/** Moving and parked vehicles use exactly the same position for drawing and scoring. */
export function roadPosition(o: Obstacle, distance: number) {
  return o.u + (distance - o.u) * o.pace;
}

function meetRoad(run: Run) {
  for (const obstacle of run.obstacles) {
    if (obstacle.hitAt >= 0) continue;
    const along = Math.abs(ahead(run, roadPosition(obstacle, run.u)));
    const across = Math.abs(obstacle.w - run.w);
    if (along < VEHICLE.halfLength + obstacle.halfLength * SOLID
      && across < VEHICLE.halfWidth + obstacle.halfWidth * SOLID) {
      obstacle.hitAt = run.tick;
      run.wobbleUntil = run.tick + WOBBLE_TICKS;
      run.report.bumps += 1;
      addPoints(run, SCORE.bump);
      run.events.push({ type: "bump", obstacle, points: SCORE.bump });
    } else if (!obstacle.brushed && along < VEHICLE.halfLength + obstacle.halfLength
      && across < VEHICLE.halfWidth + obstacle.halfWidth) {
      obstacle.brushed = true;
      run.events.push({ type: "brush", obstacle });
    }
  }
  for (const kit of run.kits) {
    if (kit.takenAt >= 0 || Math.abs(ahead(run, kit.u)) > VEHICLE.halfLength + 14) continue;
    if (Math.abs(kit.w - run.w) > 50) continue;
    kit.takenAt = run.tick;
    run.pens = Math.min(PENS.max, run.pens + PENS.perKit);
    run.events.push({ type: "kit", kit, pens: run.pens });
  }
}

function meetPeople(run: Run) {
  const plan = run.streets[run.street];
  const outline = plan.reveal + OUTLINE_TICKS * perTick(plan);
  for (const person of run.people) {
    if (person.status !== "waiting") continue;
    const distance = ahead(run, person.u);
    if (distance <= outline && distance + perTick(plan) > outline) run.events.push({ type: "approaching", person });
    if (!person.revealed && distance <= plan.reveal) {
      // Long routes have automatic resupply, even for players using only one button.
      const index = person.id - run.people[0].id;
      if (run.street >= 3 && index > 0 && index % 6 === 0 && run.pens < PENS.perStreet) {
        run.pens = PENS.perStreet;
        run.events.push({ type: "restock" });
      }
      person.revealed = true;
      person.revealedAt = run.tick;
      run.events.push({ type: "revealed", person });
    }
    if (distance > PASSED) continue;
    const severity = severityOf(person.condition);
    if (severity !== 0) {
      run.streak = 0;
      settle(run, person, "missed", "missed");
      run.events.push({ type: "missed", person, severity });
    } else {
      person.points = SCORE.goodCall;
      addPoints(run, SCORE.goodCall);
      settle(run, person, "cleared", "goodCall");
      run.events.push({ type: "goodCall", person, points: SCORE.goodCall });
    }
  }
}

function endStreet(run: Run) {
  const { report } = run;
  report.clean = report.people.every(({ outcome }) => outcome === "helped" || outcome === "goodCall");
  if (report.clean) addPoints(run, SCORE.cleanStreet);
  run.reports.push(report);
  run.events.push({ type: "streetEnd", report });
  if (run.street === run.streets.length - 1) {
    run.phase = "done";
    run.events.push({ type: "finished" });
  } else {
    run.phase = "between";
  }
}

function apply(run: Run, { kind, value }: Input) {
  run.tape.push(run.tick - run.tapeTick, INPUT_KINDS.indexOf(kind), value);
  run.tapeTick = run.tick;
  if (kind === "throw") {
    throwAt(run, value);
    return;
  }
  const lane = clamp(run.lane + Math.sign(value), -1, 1) as Lane;
  if (lane === run.lane) return;
  run.lane = lane;
  run.events.push({ type: "lane", lane });
}

/** Advances the run by one sixtieth of a second. `run.events` then holds what just happened. */
export function step(run: Run) {
  run.events.length = 0;
  if (run.phase === "done") return;
  if (run.phase === "between") {
    run.phase = "driving";
    layStreet(run, run.street + 1);
    run.events.push({ type: "streetStart", street: run.street });
  } else if (run.tick === 0) {
    run.events.push({ type: "streetStart", street: run.street });
  }
  for (const input of run.inputs) apply(run, input);
  run.inputs.length = 0;

  drive(run);
  meetRoad(run);
  for (const pen of run.flying) if (run.tick >= pen.landsAt) land(run, pen);
  run.flying = run.flying.filter((pen) => run.tick < pen.landsAt);
  meetPeople(run);

  run.tick += 1;
  run.streetTick += 1;
  if (run.streetTick >= run.streetTicks) endStreet(run);
}

/** The one thing most worth learning from a street: a missed emergency first, worst first. */
export function worstMistake(report: StreetReport): { condition: ConditionId; outcome: "missed" | "notNeeded" } | null {
  let worst: { condition: ConditionId; outcome: "missed" | "notNeeded" } | null = null;
  for (const { condition, outcome } of report.people) {
    if (outcome !== "missed" && outcome !== "notNeeded") continue;
    if (!worst || severityOf(condition) > severityOf(worst.condition)) worst = { condition, outcome };
  }
  return worst;
}

export type RunTotals = {
  score: number;
  seconds: number;
  needed: number;
  helped: number;
  missed: number;
  notNeeded: number;
  goodCalls: number;
  bumps: number;
  cleanStreets: number;
  bestStreak: number;
};

export function totals(run: Run): RunTotals {
  const everyone = run.reports.flatMap((report) => report.people);
  const count = (outcome: Outcome) => everyone.filter((person) => person.outcome === outcome).length;
  return {
    score: run.score,
    seconds: Math.round(run.tick / TICKS_PER_SECOND),
    needed: everyone.filter((person) => needsEpi(person.condition)).length,
    helped: count("helped"),
    missed: count("missed"),
    notNeeded: count("notNeeded"),
    goodCalls: count("goodCall"),
    bumps: run.reports.reduce((sum, report) => sum + report.bumps, 0),
    cleanStreets: run.reports.filter((report) => report.clean).length,
    bestStreak: run.bestStreak,
  };
}
