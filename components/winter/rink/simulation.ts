/* ---------------------------------------------------------------------------------------------
   The Christmas rink. Painted skaters glide laps on their own lines: stride pushes, a lean into
   the turns, a quick turn-around at the ends, a shadow and a reflection on the ice. The speed
   skater hops cracks, the skater in red spins and the green-jacket skater stops to throw snowballs
   (flip-book swaps between his skating and throwing poses). Visitors tap any skater to throw:
   three hits in a couple of seconds knock them flat and the Millstadt medics haul them off. Dylan
   skates out for a triple axel every half minute or so, and every few minutes a Red Wings player and a Blues player burst in and collide.
   Positions are fractions of the rink: x across, f (floor) up from the bottom edge, which is depth.
   --------------------------------------------------------------------------------------------- */

import { bladePoint, rigs, straight, type Bend } from "./skateRig";

export type SkaterId = "speed" | "girl" | "green" | "redwings" | "blues" | "dylan";
type Box = readonly [number, number, number, number];
export type SkaterArt = {
  id: SkaterId;
  name: string;
  alt: string;
  /** Shared canvas of every frame, px. Frames are centred on the skater's body axis. */
  width: number;
  height: number;
  /** Canvas height on the ice at the front edge, percent of the rink's height. */
  tall: number;
  /** 0: the skating pose, 1: the alternate (throwing pose, or a second glide pose). */
  frames: readonly { src: string; body: Box }[];
  chest: readonly [number, number];
  /** The skating pose turned (about 90 degrees, more for skaters leaning hard into a stride) until
      the body lies flat, head to the left; offsets are from the canvas centre in canvas heights. */
  down: { src: string; angle: number; width: number; height: number; ox: number; oy: number; rest: number };
  /** The posed fall: the skater lying on their side, propped on an elbow (painted, head to the left,
      resting on its bottom edge). They settle into it once they're down, and ride the cot in it. */
  lie: { src: string; width: number; height: number };
};

const rinkArt = "/images/winter/rink/";
export const skaterArt: readonly SkaterArt[] = [
  { id: "speed", name: "the speed skater", alt: "A speed skater in a red and navy puffer jacket races around the rink.",
    width: 382, height: 383, tall: 62, frames: [{ src: rinkArt + "speed.webp", body: [.14, .008, .69, .987] }], chest: [.61, .324],
    down: { src: rinkArt + "speed-down.webp", angle: -114, width: 410, height: 297, ox: -.0274, oy: -.0078, rest: .86 },
    lie: { src: rinkArt + "speed-lie.webp", width: 400, height: 154 } },
  { id: "girl", name: "the skater in the red coat", alt: "A skater in a red coat and white knit hat glides with her arms out.",
    width: 358, height: 373, tall: 58, chest: [.456, .32],
    frames: [{ src: rinkArt + "girl-a.webp", body: [.14, .003, .55, .992] }, { src: rinkArt + "girl-b.webp", body: [.14, .051, .55, .941] }],
    down: { src: rinkArt + "girl-down.webp", angle: -101, width: 365, height: 269, ox: -.0013, oy: .0858, rest: .747 },
    lie: { src: rinkArt + "girl-lie.webp", width: 400, height: 152 } },
  { id: "green", name: "the skater in the green jacket", alt: "A skater in a green jacket and plaid scarf, never without a snowball.",
    width: 348, height: 373, tall: 60, chest: [.519, .349],
    frames: [{ src: rinkArt + "green-skate.webp", body: [.16, .046, .58, .949] }, { src: rinkArt + "green-throw.webp", body: [.141, .003, .701, .992] }],
    down: { src: rinkArt + "green-down.webp", angle: -107, width: 356, height: 232, ox: 0, oy: .0295, rest: .88 },
    lie: { src: rinkArt + "green-lie.webp", width: 398, height: 144 } },
  { id: "redwings", name: "the Red Wings player", alt: "A Detroit Red Wings hockey player rushes up the ice with the puck.",
    width: 450, height: 386, tall: 59, frames: [{ src: rinkArt + "redwings.webp", body: [.25, .003, .45, .992] }], chest: [.519, .32],
    down: { src: rinkArt + "redwings-down.webp", angle: -94, width: 397, height: 388, ox: .0065, oy: -.0959, rest: .845 },
    lie: { src: rinkArt + "redwings-lie.webp", width: 400, height: 129 } },
  { id: "blues", name: "the Blues player", alt: "A St. Louis Blues hockey player charges in to check him.",
    width: 446, height: 386, tall: 59, frames: [{ src: rinkArt + "blues.webp", body: [.22, .003, .45, .992] }], chest: [.477, .32],
    down: { src: rinkArt + "blues-down.webp", angle: -90, width: 384, height: 393, ox: 0, oy: -.0609, rest: .758 },
    lie: { src: rinkArt + "blues-lie.webp", width: 400, height: 129 } },
  { id: "dylan", name: "Dylan", alt: "Dylan from Millstadt EMS, in uniform and a Santa hat, skates out for a triple axel.",
    width: 236, height: 367, tall: 57, frames: [{ src: rinkArt + "dylan.webp", body: [.12, .003, .72, .989] }], chest: [.509, .319],
    down: { src: rinkArt + "dylan-down.webp", angle: -88, width: 364, height: 228, ox: -.0014, oy: .0204, rest: .82 },
    lie: { src: rinkArt + "dylan-lie.webp", width: 398, height: 148 } },
];
export const snowballInHand = [.134, .107] as const; // the green-jacket skater's throwing pose
export const puckAtBlade = [.965, .985] as const;   // in front of the Red Wings player's stick

type Loop = { cx: number; cf: number; ax: number; af: number; n: number; dir: 1 | -1 };
type Route = { loop?: Loop; cruise: number; accel: number; period: number; start?: number };
// Laps are rounded rectangles seen in perspective (n is the squareness); the public skate runs
// counter-clockwise. Speeds are rink heights a second. The hockey players have no laps: they only
// burst in for their rare collision.
const routes: Record<Exclude<SkaterId, "dylan">, Route> = {
  speed: { loop: { cx: .48, cf: .2, ax: .3, af: .15, n: 2.6, dir: 1 }, cruise: .95, accel: 2.3, period: .9, start: -1.9 },
  girl: { loop: { cx: .34, cf: .2, ax: .13, af: .075, n: 2.2, dir: 1 }, cruise: .48, accel: 1.3, period: 1.25, start: 1.9 },
  green: { loop: { cx: .63, cf: .13, ax: .13, af: .07, n: 2.4, dir: 1 }, cruise: .52, accel: 1.6, period: 1.1, start: -.6 },
  redwings: { cruise: 1.02, accel: 2.8, period: .74 },
  blues: { cruise: 1.02, accel: 2.8, period: .76 },
};
// Where the everyday skaters stand when motion is reduced.
export const stillSpots: Partial<Record<SkaterId, readonly [number, number, 1 | -1]>> = {
  speed: [.68, .08, -1], girl: [.3, .2, 1], green: [.49, .1, 1], dylan: [.38, .14, 1],
};

type Mode = "loop" | "hold" | "brake" | "aim" | "throw" | "spin" | "rush" | "charge" | "fall" | "down" | "getup" | "rest" | "exit" | "gone" | "show";
export type Sim = {
  id: SkaterId; art: SkaterArt; route?: Route;
  x: number; f: number; ux: number; uz: number;
  facing: 1 | -1; flipFrom: 1 | -1; turn: number;
  lean: number; ax: number; stride: number;
  wob: number; wobV: number; stun: number; bump: number; hop: number;
  mode: Mode; t0: number; until: number; next: Mode | null; spinTurns: number;
  holdX: number; holdF: number; lookX: number; rival: SkaterId | null;
  forward: boolean; entryLean: number;
  frame: number; flail: number; pendingFall: boolean; hits: number[]; nextEvent: number;
};
export type World = { aspect: number; sims: Map<SkaterId, Sim> };

export const TAU = Math.PI * 2;
export const K = 3;              // a step in depth covers K times the ground of the same step across
const LOOK = .45;         // pursuit lookahead along the lap, radians
const FLIP = .17;         // seconds to turn around
export const FALL = .95, IMPACT = .66, GETUP = .75;
export const HOP = { launch: .13, land: .59, end: .79 };
export const LIE_LENGTH = 1.06;  // a posed fall's length, in the skater's standing heights
export const CREW = .9;          // the painted medics stand a little taller than the skaters' scale
export const LEAD = .95;         // the fight's target box sits where each skater will be this many seconds ahead
export const SHOW = [2.5, .24, .8, .28, 3.4].reduce<number[]>((ends, part) => [...ends, (ends.at(-1) ?? 0) + part], []);
export const depthScale = (f: number) => 1 - .85 * f;
export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
export const rand = (low: number, high: number) => low + Math.random() * (high - low);
const loopAngle = (l: Loop, x: number, f: number) => Math.atan2((f - l.cf) / l.af, (x - l.cx) / l.ax);
function loopPoint(l: Loop, phi: number) {
  const c = Math.cos(phi), s = Math.sin(phi), e = 2 / l.n;
  return [l.cx + l.ax * Math.sign(c) * Math.abs(c) ** e, l.cf + l.af * Math.sign(s) * Math.abs(s) ** e] as const;
}

// Where the lying-down art lands when a skater facing right falls backward (canvas px, the figure
// turning about its blades): the back on the ice line, the feet a short slide past where they stood.
export function lyingPose(art: SkaterArt, forward = false) {
  const H = art.height, d = art.down, a = d.angle * Math.PI / 180, slide = .06 * H;
  const cx = slide - d.ox * H - d.width / 2, cy = H * (.5 - d.oy) + d.height * (.5 - d.rest);
  const tx = cx - H / 2 * Math.sin(a), ty = cy - H / 2 * (1 - Math.cos(a)), centre = slide - d.width / 2;
  // A trip pitches toward the toes. Turn the same painting the other way
  // around its centre, then give the medics the head end on that side too.
  return forward
    ? { tx: -tx, ty: d.height * (1 - 2 * d.rest) - ty, centre: -centre, angle: 180 + d.angle }
    : { tx, ty, centre, angle: d.angle };
}

export function restFacing(s: Sim): 1 | -1 {
  return s.forward ? (s.facing === 1 ? -1 : 1) : s.facing;
}

export function inJump(s: Sim, now: number) {
  if (s.mode === "show") return now > s.t0 + SHOW[1] && now < s.t0 + SHOW[2];
  return s.hop >= 0 && now > s.hop + HOP.launch && now < s.hop + HOP.land;
}

// Accelerate into a turn, conserve the rate through the tight middle, then
// check it as the arms open. Integrating the ramps keeps the exact turn count.
export function spinPhase(p: number, wind: number, check: number) {
  const area = 1 - (wind + check) / 2;
  if (p < wind) return p * p / (2 * wind * area);
  if (p > 1 - check) return 1 - (1 - p) ** 2 / (2 * check * area);
  return (p - wind / 2) / area;
}

// Even edge-on, the skater has depth. Never flatten a painted face to a line.
function turnWidth(angle: number, depth: number) {
  const c = Math.cos(angle);
  return (c < 0 ? -1 : 1) * Math.hypot(c, depth * Math.sin(angle));
}

function dip(p: number, deepest: number) {
  return p < deepest ? smooth(p / deepest) : smooth((1 - p) / (1 - deepest));
}

// A stride or landing flexes the joints; a jump straightens the supporting
// knee and brings the free leg up, then opens it before the blade touches.
function bend(load: number, tuck: number, kick: number): Bend {
  return {
    knee: 28 * load - 13 * tuck, ankle: -20 * load + 8 * tuck,
    hip: 17 * load - 14 * tuck, free: 18 * load + 17 * tuck + kick,
  };
}

// Dylan keeps his entry speed through takeoff and checks onto a backward edge.
// The timed dip, 3½ turns, landing and exit still use the original SHOW cues.
export function dylanShow(t: number, H: number) {
  const [enter, prep, air, land, out] = SHOW;
  let x = 1.13, f = .1, facing: 1 | -1 = -1, sx = -1, lift = 0, rot = -3, blur = false;
  let load = 0, tuck = 0, kick = 0;
  const glide = (.5 - .37) / (air - prep);
  if (t < enter) {
    const p = t / enter, stride = t * TAU / .72, push = 1 - smooth(Math.max(0, (p - .85) / .15));
    x = lerp(-.09, .33, p); f = lerp(.11, .15, smooth(p)); facing = 1; sx = 1;
    load = .18 * (1 - Math.cos(stride)) * push / 2;
    kick = 7 * Math.sin(stride) * push;
    rot = 4 + 1.8 * Math.sin(stride) * push;
  } else if (t < prep) {
    const p = (t - enter) / (prep - enter);
    x = .37 - (prep - t) * lerp(.04 / (prep - enter), glide, p ** 4);
    f = .15; facing = 1; sx = 1;
    load = dip(p, .56); rot = 4 * (1 - smooth(p)) - 9 * load;
  } else if (t < air) {
    const p = (t - prep) / (air - prep);
    x = lerp(.37, .5, p); f = .15; facing = 1;
    lift = .34 * H * 4 * p * (1 - p);
    tuck = smooth(Math.min(1, p / .18, (1 - p) / .22));
    sx = turnWidth(7 * Math.PI * spinPhase(p, .13, .18), .66) * (1 - .1 * tuck);
    rot = 2 * sx * tuck;
    blur = tuck > .45;
  } else if (t < land) {
    const p = (t - air) / (land - air);
    const edge = .04 / (land - air);
    x = .5 + (t - air) * (edge + (glide - edge) * (1 - p) ** 2);
    f = .15; load = dip(p, .31); rot = 10 * load - 3 * smooth(p);
    kick = -7 * Math.sin(Math.PI * p);
  } else if (t < out) {
    const p = (t - land) / (out - land);
    x = .54 + .59 * (.81 * p + .19 * p * p); f = lerp(.15, .1, smooth(p));
    rot = -3 + 2 * Math.sin((t - land) * TAU / 1.6);
    kick = -6 * Math.sin(Math.PI * p);
  }
  return { x, f, facing, sx, sy: 1, lift, rot, blur, bend: bend(load, tuck, kick) };
}

export function newSim(art: SkaterArt): Sim {
  const route = art.id === "dylan" ? undefined : routes[art.id];
  const loop = route?.loop;
  const [x, f] = loop ? loopPoint(loop, route.start ?? 0) : [-.2, .12];
  return {
    id: art.id, art, route, x, f, ux: loop ? route.cruise * loop.dir : 0, uz: 0,
    facing: loop?.dir ?? 1, flipFrom: loop?.dir ?? 1, turn: 1,
    lean: 0, ax: 0, stride: Math.random(), wob: 0, wobV: 0, stun: 0, bump: -1, hop: -1,
    mode: loop ? "loop" : "gone", t0: 0, until: 0, next: null, spinTurns: 2,
    holdX: .5, holdF: .4, lookX: .5, rival: null, forward: false, entryLean: 0, frame: 0, flail: 0, pendingFall: false, hits: [], nextEvent: rand(5, 11),
  };
}

function startFlip(s: Sim, to: 1 | -1) {
  if (s.facing === to) return;
  s.flipFrom = s.facing; s.facing = to; s.turn = 0;
}

// One step of a skater's travel. Pure apart from the skater itself, so it also runs on copies to
// predict where they'll be (to lead a throw, or to place the fight's target box).
export function step(s: Sim, dt: number, now: number, world: World) {
  // A first frame can share the observer's timestamp. Don't poison the
  // acceleration and lean with 0/0, which freezes the CSS transform.
  if (dt <= 0) return;
  if (s.wob || s.wobV) {
    s.wobV += (-120 * s.wob - 7 * s.wobV) * dt;
    s.wob = clamp(s.wob + s.wobV * dt, -28, 28);
    if (Math.abs(s.wob) < .05 && Math.abs(s.wobV) < .4) s.wob = s.wobV = 0;
  }
  if (s.turn < 1) s.turn = Math.min(1, s.turn + dt / FLIP);
  if (s.mode === "show") {
    const at = dylanShow(now - s.t0, s.art.height);
    s.x = at.x; s.f = at.f; s.facing = s.flipFrom = at.facing;
    return;
  }
  if (s.mode === "fall" || s.mode === "down" || s.mode === "getup" || s.mode === "rest" || s.mode === "gone") return;
  const A = world.aspect, route = s.route;
  const cruise = route?.cruise ?? .8;
  let accel = route?.accel ?? 2, dx = s.ux, dz = s.uz, want = 0;
  if (s.mode === "hold") {
    dx = (s.holdX - s.x) * A; dz = (s.holdF - s.f) * K;
    const distance = Math.hypot(dx, dz);
    want = distance < .05 ? 0 : Math.min(cruise * .6, distance * 1.4);
  } else if (s.mode === "exit") {
    dx = (s.x < .5 ? -.3 - s.x : 1.3 - s.x) * A; dz = 0; want = cruise;
  } else if (s.mode === "rush") {
    // The puck carrier drives straight up the ice.
    dx = (s.holdX - s.x) * A; dz = (s.holdF - s.f) * K; want = cruise * (1 + .1 * Math.sin(TAU * s.stride));
  } else if (s.mode === "charge") {
    // The checker lines up the puck carrier and comes in hard.
    const target = s.rival ? world.sims.get(s.rival) : undefined;
    if (target) { dx = (target.x - s.x) * A; dz = (target.f - s.f) * K; }
    want = cruise * 1.15; accel *= 1.4;
  } else if (s.mode === "loop" && route?.loop) {
    const l = route.loop;
    const [px, pf] = loopPoint(l, loopAngle(l, s.x, s.f) + l.dir * LOOK);
    dx = (px - s.x) * A; dz = (pf - s.f) * K;
    want = cruise * (1 + .16 * Math.sin(TAU * s.stride));
    if (now < s.stun) want *= .45;
  } else accel *= 2.2; // brake, aim, throw, spin: stop on the edges
  const length = Math.hypot(dx, dz) || 1;
  let ex = dx / length * want - s.ux, ez = dz / length * want - s.uz;
  const change = Math.hypot(ex, ez), most = accel * dt;
  if (change > most) { ex *= most / change; ez *= most / change; }
  const before = s.ux;
  s.ux += ex; s.uz += ez;
  const shrink = depthScale(s.f);
  s.x += s.ux * dt * shrink / A;
  s.f = clamp(s.f + s.uz * dt * shrink / K, .015, .46);
  s.ax += ((s.ux - before) / dt - s.ax) * Math.min(1, dt * 8);
  const speed = Math.hypot(s.ux, s.uz);
  if (s.turn >= 1 && s.mode !== "brake") {
    if (s.ux * s.facing < -.08) startFlip(s, s.ux > 0 ? 1 : -1);
    else if (speed < .06 && (s.mode === "hold" || s.mode === "aim")) {
      const face = s.lookX >= s.x ? 1 : -1;
      if (face !== s.facing) startFlip(s, face);
    }
  }
  const pace = clamp(speed / cruise, 0, 1.3);
  s.stride = (s.stride + dt / (route?.period ?? 1) * pace) % 1;
  const lean = clamp(s.ax * 4.5 + s.facing * Math.min(1, pace) * 4, -12, 12);
  s.lean += (lean - s.lean) * Math.min(1, dt * 7);
}

export function predict(s: Sim, ahead: number, now: number, world: World) {
  if (s.mode === "show") return { ...dylanShow(now + ahead - s.t0, s.art.height) };
  const copy = { ...s };
  const steps = Math.max(1, Math.ceil(ahead * 40)), dt = ahead / steps;
  for (let i = 0; i < steps; i++) step(copy, dt, now + i * dt, world);
  const lift = copy.hop >= 0 && now + ahead - copy.hop < HOP.end ? figurePose(copy, now + ahead).lift : 0;
  return { x: copy.x, f: copy.f, facing: copy.facing, lift };
}

// Blade tips for the unsplit paintings, including the alternate frames.
const edges: Partial<Record<SkaterId, readonly number[]>> = {
  girl: [201, 222], green: [189, 290], redwings: [247], blues: [241],
};

// The blade is the pivot on the ice. Airborne, release that constraint so
// drawing in the legs cannot pull the body's centre off its ballistic arc.
export function figurePose(s: Sim, now: number, still = false) {
  const H = s.art.height, rig = rigs[s.id], dir = s.facing;
  // The interaction clock can keep ticking after motion is switched off.
  // Hold the original artwork even if a jump or spin was in progress.
  if (still && s.mode !== "down") {
    return { tx: 0, ty: 0, rot: 0, sx: dir, sy: 1, lift: 0, blur: false, lying: 0, joints: straight, bladeX: 0 };
  }
  let sx = s.turn < 1 ? s.flipFrom * turnWidth(Math.PI * smooth(s.turn), .3) : dir;
  let tx = 0, ty = 0, rot = s.lean + s.wob, sy = 1, lift = 0, blur = false, lying = 0;
  let joints = straight, spinCentre = 0;
  const pace = clamp(Math.hypot(s.ux, s.uz) / (s.route?.cruise ?? 1), 0, 1);
  const stride = TAU * s.stride, push = pace * (1 - Math.cos(stride)) / 2;
  if (s.id === "speed") {
    const t = now - s.hop;
    let load = .22 * push, tuck = 0, kick = 8 * pace * Math.sin(stride);
    if (s.hop >= 0 && t >= 0 && t < HOP.end) {
      if (t < HOP.launch) load += .62 * dip(t / HOP.launch, .55);
      else if (t < HOP.land) {
        const p = (t - HOP.launch) / (HOP.land - HOP.launch);
        tuck = Math.sin(Math.PI * p);
        lift = .12 * H * 4 * p * (1 - p);
        kick += 6 * Math.sin(TAU * p);
      } else load += .73 * dip((t - HOP.land) / (HOP.end - HOP.land), .33);
    }
    joints = bend(load, tuck, kick);
    rot += dir * (3 * tuck - 9 * load);
  } else if (!rig) sy -= .012 * push;
  if (s.bump >= 0 && now - s.bump < .3) lift += .035 * H * Math.sin(Math.PI * (now - s.bump) / .3);
  if (s.mode === "spin") {
    const p = clamp((now - s.t0) / Math.max(.01, s.until - s.t0), 0, 1);
    const angle = s.spinTurns * TAU * spinPhase(p, .24, .27);
    sx = dir * turnWidth(angle, .4);
    // Hold one edge under the centre of the turn until the shoulders
    // check against the last half-turn and the exit foot slides out.
    spinCentre = smooth(Math.min(1, p / .24, (1 - p) / .27));
    rot = s.wob + s.lean * (1 - spinCentre) + 3 * spinCentre * Math.sin(angle);
    sy -= .018 * Math.sin(TAU * p) ** 2;
    blur = p > .14 && p < .86;
  } else if (s.mode === "show") {
    const at = dylanShow(now - s.t0, H);
    sx = at.sx; joints = at.bend; lift += at.lift; rot = at.rot + s.wob; blur = at.blur;
  } else if (s.mode === "fall" || s.mode === "down" || s.mode === "getup") {
    const end = lyingPose(s.art, s.forward);
    let pitch = 1, slide = 1, recoil = 0, brace = 0;
    if (s.mode === "fall") {
      const p = clamp((now - s.t0) / FALL, 0, 1);
      const tip = Math.min(1, p / IMPACT);
      // Knees give first. As the centre of mass passes the supporting
      // skate, gravity accelerates the pitch. The hips slide past impact.
      pitch = tip * (.12 + .88 * tip);
      brace = Math.sin(Math.PI * tip);
      slide = smooth(Math.min(1, p / .9));
      const after = Math.max(0, (p - IMPACT) / (1 - IMPACT));
      recoil = Math.sin(TAU * after) * Math.exp(-4 * after);
    } else if (s.mode === "getup") {
      const p = clamp((now - s.t0) / GETUP, 0, 1);
      pitch = 1 - smooth(p); slide = pitch ** 1.5; brace = dip(p, .72);
    }
    sx = dir; sy = 1; lift = 0; lying = pitch;
    joints = rig ? bend(.55 * brace, 0, 7 * brace) : straight;
    const entry = s.mode === "fall" ? s.entryLean * (1 - pitch) ** 3 : 0;
    rot = entry + end.angle * dir * (pitch - .055 * recoil);
    const slip = (s.forward ? -1 : 1) * .095 * H * brace;
    tx = dir * (end.tx * slide + slip);
    ty = end.ty * pitch ** 2 - .025 * H * Math.max(0, recoil);
  }
  if (now < s.flail && s.mode !== "spin" && !lying) rot += 2.5 * Math.sin(now * 46);

  // Both original poses tip forward. Roll the ankle to lay the runner
  // down during the glide, releasing it for flight and falls.
  const planted = (1 - smooth(lying)) * (1 - smooth(clamp(lift / (.09 * H), 0, 1)));
  if (rig && joints !== straight) joints.ankle -= (s.id === "dylan" ? 20 : 12) * planted;
  const blade = rig ? bladePoint(rig, joints) : null;
  const bx = (blade?.[0] ?? edges[s.id]?.[s.frame] ?? s.art.width / 2) - s.art.width / 2;
  const by = (blade?.[1] ?? H - 2) - H;
  const a = rot * Math.PI / 180;
  const edgeX = bx * sx * Math.cos(a) - by * sy * Math.sin(a);
  const edgeY = bx * sx * Math.sin(a) + by * sy * Math.cos(a);
  tx -= edgeX * spinCentre;
  if (rig) tx += ((rig.blade[0] - s.art.width / 2) * sx - edgeX) * planted;
  ty -= lift + edgeY * planted;
  return { tx, ty, rot, sx, sy, lift, blur, lying, joints, bladeX: tx + edgeX };
}

export const hittable = (s: Sim) => s.mode !== "fall" && s.mode !== "down" && s.mode !== "getup" && s.mode !== "rest" && s.mode !== "gone";
