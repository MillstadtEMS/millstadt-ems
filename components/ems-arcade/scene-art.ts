import { SCENE_WIDTHS, isStopper, type Scene, type SceneKind } from "@/lib/ems-arcade/sim/scene";
import { sceneText as copy } from "./copy";
import { cannon, riderTilt } from "./scene-launcher";
import { crew } from "./scene-crew";
import { Ink, sceneLooks } from "./scene-ink";
import { prop } from "./scene-objects";
import { burst, nextLanding, skyMarker, speedometer, touchdown, wind } from "./scene-flight";
import { town, place } from "./scene-town";
import type { View } from "./view";
export { drawCrew } from "./scene-crew";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const feet = (n: number) => n.toLocaleString("en-US") + " " + copy.ft;
// Format the fixed road signs once, outside the frame loop.
const mileposts = [
  { at: 1000, label: copy.landmarks[4].toUpperCase(), distance: feet(1000) },
  { at: 2640, label: copy.half, distance: feet(2640) },
  { at: 5280, label: copy.limits, distance: copy.mile },
  ...[2, 3, 5].map((miles) => ({ at: miles * 5280, label: miles + " MI", distance: feet(miles * 5280) })),
];

function markers(a: Ink, v: View, s: Scene, focus: number, ground: number, ft: number) {
  const p = a.p;
  const size = Math.min(1.16, Math.max(0.8, v.h / 730));
  const sign = (at: number, line1: string, line2: string, y: number, color: string) => {
    const x = focus + (at - s.x) * ft;
    if (x < -70 || x > v.w + 70) return;
    a.push(x, ground - 20, size);
    a.line(0, -y, 0, 0, p.navy, 6);
    a.line(-1, -y, -1, 0, p.grey, 2);
    a.rect(-51, -y - 17, 102, 38, color, 6, p.white, 2);
    a.label(line1, 0, -y - 6, 11, p.white, 94);
    a.label(line2, 0, -y + 9, 14, p.white, 94);
    a.pop();
  };
  if (v.best > 0) sign(v.best, copy.best, feet(v.best), 100, p.navy);
  if (v.rival && s.score < v.rival.score + 1)
    sign(v.rival.score + 1, v.rival.score + 1 - s.score + " " + copy.pass, v.rival.name, 150, p.tealLow);
  for (const post of mileposts) sign(post.at, post.label, post.distance, 55, p.pine);
}

function launchPad(a: Ink, s: Scene, v: View, x: number, y: number, scale: number, age: number) {
  const p = a.p;
  const angle = (s.aim * Math.PI) / 180;
  const dx = Math.cos(angle),
    up = Math.sin(angle);
  const idle = !s.launched;
  const bob = v.reduced ? 0 : 2.75 * Math.sin(v.t * 3.2) + 3 * s.power * s.power;
  // A newly picked crew member pops up, then eases into their seat.
  const choose = v.reduced ? 1 : clamp((v.crewAge ?? 1) / 0.42);
  const settle = 37 * (1 - choose) ** 3 - 13 * Math.sin(choose * Math.PI) * (1 - choose);
  a.push(x, y, scale);
  const headX = -6 + 70 * dx,
    headY = -36 - 70 * up;
  if (idle) {
    // One soft wave of light runs out along the guide, at the meter's pace.
    const glow = v.reduced ? -2 : ((v.t / 1.6) % 1) * 18;
    for (let i = 0; i < 12; i++) {
      const t = 79 + i * 16,
        u = headX + t * dx,
        z = headY - t * up + t * t * 0.0021;
      if (z > 0) break;
      const bright = Math.max(0, 1 - Math.abs(i - glow) / 1.8);
      const r = 3.7 - i * 0.17 + 0.84 * bright;
      if (bright > 0) a.oval(u, z, r + 3 * bright, r + 3 * bright, p.lampHalo);
      a.oval(u, z, r, r, bright > 0.5 ? p.white : p.lemon, p.navy, 1.6);
    }
    const rider = riderTilt(angle);
    const bx = Math.max(-24, headX + 34 * Math.sin(rider) - 86),
      by = headY - 34 * Math.cos(rider) - 49 + 0.46 * bob;
    a.push(bx, by, 0.73);
    a.c.globalAlpha = clamp((choose - 0.12) * 4.6);
    a.path("M26 10L59 32L46 9", p.white, p.navy, 3);
    a.rect(-56, -17, 112, 34, p.white, 14, p.navy, 3);
    a.path("M29 13L54 29L43 11", p.white);
    a.label(copy.greeting, 0, 1, 17, p.navy);
    a.pop();
  }
  const kick =
    !idle && !v.reduced && age < 0.42 ? 21 * Math.sin(age * 15) * Math.exp(-age * 6.5) * (1 - age / 0.42) : 0;
  cannon(a, s.aim, idle ? v.crew : -1, bob, kick, settle);
  if (!idle && age < 0.53 && !v.reduced) {
    const t = age / 0.53;
    a.push(headX, headY, 1, -angle);
    a.c.globalAlpha = (1 - t) * (1 - t);
    a.oval(t * 62, 0, 10 + t * 17, 24 + t * 38, undefined, p.white, 6 - 4 * t);
    a.oval(t * 37, 0, 7 + t * 11, 21 + t * 23, undefined, p.ice, 4 - 3 * t);
    for (let i = 0; i < 12; i++) {
      const phi = i * 2.4;
      const r = 2 + t * (6 + (i % 4));
      a.oval(
        5 + t * (33 + Math.sin(phi) * 30),
        (17 + t * 44) * Math.cos(phi),
        r * 1.25,
        r,
        i % 3 ? p.paper : p.ice,
      );
    }
    a.pop();
    // Small paper streamers tumble away from the air puff and fall back.
    for (let i = 0; i < 12; i++) {
      const phi = i * 2.4;
      const side = i % 2 ? 1 : -1;
      const reach = t * (58 + 28 * Math.cos(phi));
      const spread = side * (18 + t * (27 + 16 * Math.sin(phi)));
      a.push(
        headX + dx * reach + up * spread,
        headY - up * reach + dx * spread + 46 * t * t - 24 * t,
        1,
        phi + t * (6 + (i % 6)),
      );
      a.c.globalAlpha = clamp((1 - t) * 3);
      a.rect(-3, -1.3, 6, 2.6, [p.lemon, p.sky, p.rose, p.mint][i % 4], 1);
      a.pop();
    }
  }
  a.pop();
}

function snow(a: Ink, v: View) {
  if (!v.winter || v.reduced) return;
  const count = Math.min(105, Math.floor((v.w * v.h) / 7400));
  for (let i = 0; i < count; i++) {
    const x = ((i * 79.23) % v.w) + Math.sin(v.t + i) * 7;
    const y = (i * i * 17.55 + v.t * (17 + (i % 19))) % v.h;
    const r = 0.9 + (i % 4) * 0.4;
    a.oval(x, y, r, r, i % 3 ? a.p.flurry : a.p.flake);
  }
}

function landing(a: Ink, s: Scene, v: View, x: number, y: number, size: number) {
  if (!s.ending) return;
  const p = a.p,
    kind = s.ending,
    t = v.endTime;
  a.push(x, y, size / 41);
  const stand = v.reduced ? 1 : clamp((t - 0.13) * 4);
  const turn = v.reduced ? 0 : Math.sin(t * 14);
  if (kind !== "paperwork" && kind !== "dog") {
    prop(a, kind, kind === "stairs" ? 21 : 0, 0, SCENE_WIDTHS[kind] * 2.7, t);
  }
  if (kind === "mud") {
    a.rect(-37, -10, 10, 11, p.navy, 2, p.white, 1.5);
    a.rect(-37, -5, 15, 6, p.navy, 2, p.white, 1.5);
  }
  a.push(0, -(kind === "stairs" ? 12 : 3), 0.57);
  a.c.scale(1, 0.62 + 0.38 * stand);
  const pose = kind === "pool" ? "fold" : kind === "paperwork" ? "pen" : kind === "dog" ? "pet" : "wave";
  crew(a, v.crew, t < 0.74 ? pose : "wave", turn * 5);
  a.pop();
  if (kind === "pool") a.path("M-33 -9Q0 -4 33 -9L30 -2H-30Z", p.pink, p.navy, 1.6);
  if (kind === "paperwork") {
    prop(a, kind, 5, 0, 46 - 23 * clamp((t - 0.2) * 3), t);
    for (let i = 0; i < 5 && t < 0.56 && !v.reduced; i++) {
      a.push((i - 2) * t * 52, -18 - t * (155 + (i % 2) * 35) + 380 * t * t, 1, t * 9 + i);
      a.rect(-4, -5, 9, 12, p.paper, 1, p.slate, 1);
      a.pop();
    }
  }
  if (kind === "dog") prop(a, kind, 11, 0, 32, t);
  a.pop();
}

function flyer(a: Ink, s: Scene, v: View, x: number, y: number, ground: number, size: number) {
  const p = a.p,
    beat = v.reduced ? 0 : Math.sin(v.t * 15) * 4;
  const age = (s.step - s.hitStep) / 120;
  if (s.done) return landing(a, s, v, x, ground, size);
  a.oval(x, ground, size * 0.36, size * 0.067, p.shadow);
  const ride = s.ride;
  if (ride) {
    a.push(x, ground, size / 56);
    if (ride === "meal") {
      crewAt(-11, -2, "fork", 0);
      prop(a, ride, 13, 0, 26);
    } else if (ride === "cot") {
      const tip = v.reduced ? 0 : clamp(1 - s.rideLeft / 18);
      a.c.rotate(-tip * 0.35);
      prop(a, ride, 0, 0, 51);
      crewAt(-6, -31, "seat", 0);
    } else {
      prop(a, ride, 0, 0, 18);
      crewAt(0, -9, "skate", -0.1);
    }
    a.pop();
    return;
  }
  function crewAt(dx: number, dy: number, pose: "fork" | "seat" | "skate", r: number) {
    a.push(dx, dy, 0.53, r);
    crew(a, v.crew, pose, beat);
    a.pop();
  }
  const boost = s.lastHit === "coffee" && age < 0.68;
  const hot = s.vx > 620;
  // The fists point up in the source art. Bank into the arc without turning
  // feet first on a rebound. The pitch kick settles in under half a second.
  const pitch = Math.max(-0.67, Math.min(0.76, Math.atan2(s.vy, s.vx) * 0.72));
  const spring = s.lastHit === "trampoline" || s.lastHit === "house";
  const kick = boost ? 0.21 : spring ? 0.28 : 0.11;
  const reaction = v.reduced ? 0 : Math.sin(age * 15) * clamp(1 - age / 0.45) * kick;
  const angle = Math.PI / 2 - 0.11 - pitch - reaction + beat * 0.008;
  a.push(x, y, size / 100);
  if (s.vx > 36 && !v.reduced) {
    a.push(-15, -43, 1, -Math.atan2(s.vy, s.vx));
    for (let i = 0; i < 3; i++) {
      const len = (boost ? 105 : 43) + s.vx * 0.104 + ((s.step + 13 * i) % 25) * 1.45;
      a.line(-len, -20 + i * 19, -27, -20 + i * 19, boost ? p.lemon : hot ? p.mint : p.trail, boost || hot ? 6 : 3);
    }
    a.pop();
  }
  a.push(0, -43, 1, angle);
  a.push(0, 43);
  crew(a, v.crew, "fly", beat);
  a.pop();
  a.pop();
  if (boost) {
    a.push(-45, -71, 1, -0.4);
    a.path("M-12 -8H12L9 17H-9Z", p.white, p.navy, 3);
    a.rect(-15, -12, 30, 6, p.brown, 2, p.navy, 2);
    a.rect(-10, -1, 20, 10, p.gold);
    a.path("M-7 -16Q-3 -20 -7 -27M3 -15Q-1 -23 5 -29", undefined, p.white, 3);
    a.pop();
  }
  a.pop();
}

// Match the launch angle at the rim, then leave the street in view as
// the rider clears the top edge. Physics are identical on every screen.
export function drawScene(ctx: CanvasRenderingContext2D, s: Scene, v: View) {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const a = new Ink(ctx, v.winter ? sceneLooks.winter : sceneLooks.normal);
  const { w, h } = v;
  if (h <= 0 || w <= 0) {
    ctx.restore();
    return;
  }
  const ground = h * (h < 455 ? 0.63 : h < 675 && w < h ? 0.637 : 0.655);
  const scale = Math.min(w / 299, h / 403, 2.55);
  const age = s.launched ? (s.step - s.launchStep) / 120 : 0;
  // Start at the muzzle, let the flyer lead for a moment, then settle
  // onto the forward-looking quarter-screen tracking point.
  const travel = clamp(age / 0.39);
  const exit = travel * travel * (3 - 2 * travel);
  const aim = (s.aim * Math.PI) / 180;
  const ft0 = Math.min(w / 150, h / 151, 4.25);
  const ft = Math.min(ft0, w / 245, 3.7);
  const focus = w * 0.25;
  const size = Math.max(48, Math.min(139, ft0 * 31, h * 0.197)) * (1 - 0.16 * (1 - ft / ft0));
  const idleScale = scale * (1.04 - Math.max(0, s.aim - 40) * 0.004);
  const muzzleX = (-6 + 82 * Math.cos(aim)) * idleScale;
  const muzzleY = (36 + 82 * Math.sin(aim)) * idleScale;
  const lead = (v.reduced ? 0 : Math.min(s.x * ft, 28 * scale)) * (1 - exit);
  const cx = focus - (s.x * ft + muzzleX * exit) + lead;
  const x = focus + muzzleX * (1 - exit) + lead;
  // Keep tall arcs readable for reduced motion. Otherwise the screen
  // edge is roughly 90 feet above the road on desktop and phone alike.
  const vertical = v.reduced ? ft : ground / 90;
  const lift = s.y * vertical;
  const maxLift = Math.max(44, h * 0.47 - size);
  const fromMuzzle = (muzzleY - size * 0.22 - 12 * vertical) * (1 - exit);
  const y = ground - Math.max(0, fromMuzzle + (v.reduced ? maxLift * Math.tanh(lift / maxLift) : lift));
  town(a, v, s.x, ground, ft, focus);
  snow(a, v);
  if (s.launched) {
    wind(a, v, s, ground);
    markers(a, v, s, focus, ground, ft);
  }
  // Two co-workers watch from the station apron. They leave the frame
  // with the launch pad, at the same speed as the foreground.
  const friends = v.crew === 0 ? [1, 2] : v.crew === 1 ? [0, 2] : [0, 1];
  const lineX = cx + Math.min(Math.max(154 * scale, w * 0.43), 410 * scale);
  for (let j = 0; j < 2; j++) {
    const xx = lineX + j * scale * 44;
    if (xx < -scale * 47 || xx > w + scale * 46 || age > 0.48) continue;
    a.push(xx, ground - 4 * scale, scale * (j ? 0.81 : 0.86));
    a.c.globalAlpha = clamp(1 - age / 0.48);
    a.oval(0, 0, 21, 3, a.p.shadow);
    // Offset the two reactions so the watchers take off and land in turn.
    const phase = clamp((age - j * 0.075) / 0.3);
    const hop = v.reduced ? 0 : 4 * phase * (1 - phase);
    const sway = v.reduced ? 0 : Math.sin(v.t * 2.7 + j * 2.2) * 3;
    a.push(0, -hop * (j ? 12 : 9), 1, hop * (j ? 0.09 : -0.065));
    crew(a, friends[j], "idle", sway + hop * (j ? -6 : 7));
    a.pop();
    a.pop();
  }
  if (cx > -160 * idleScale) launchPad(a, s, v, cx, ground, idleScale, age);
  if (s.launched)
    for (let i = Math.max(0, s.next - 15); i < s.objects.length; i++) {
      const obj = s.objects[i],
        at = focus + (obj.x - s.x) * ft;
      if (at > w + 90) break;
      if (at < -90 || (s.done && obj.x === s.hitX)) continue;
      const struck = obj.x === s.hitX;
      if (struck && (s.lastHit === "cot" || s.lastHit === "skate" || s.lastHit === "meal")) continue;
      const width = obj.width * ft;
      prop(a, obj.kind, at, ground, width, struck ? (s.step - s.hitStep) / 120 : -1);
      const danger = isStopper(obj.kind);
      const tone = danger ? a.p.melon : a.p.mint;
      a.push(at, ground + 10, Math.min(1.1, ft0 / 2.65));
      a.line(-12, 1, -8, 1, tone, 2);
      a.line(8, 1, 12, 1, tone, 2);
      a.path(danger ? "M-4 -3L4 5M4 -3L-4 5" : "M-4 3L0 -2L4 3", undefined, tone, 3);
      a.pop();
    }
  if (s.launched) {
    const next = nextLanding(s);
    if (next) touchdown(a, v, s, focus, ground, ft, next);
    const launch = s.lastHit === "launch";
    burst(a, v, s, launch ? cx + muzzleX : focus + (s.hitX - s.x) * ft,
      launch ? ground - muzzleY : ground, size);
    flyer(a, s, v, x, y, ground, size);
    skyMarker(a, v, s, v.reduced ? focus : x, y, size, next);
    speedometer(a, v, s, ground);
  }
  ctx.restore();
}

export function drawSceneAtlas(ctx: CanvasRenderingContext2D, winter: boolean) {
  ctx.save();
  const a = new Ink(ctx, winter ? sceneLooks.winter : sceneLooks.normal);
  const p = a.p;
  a.rect(0, 0, 850, 770, p.night[1]);
  const labels = [
    copy.crew,
    winter ? copy.winterBoosts : copy.boosts,
    winter ? copy.winterStops : copy.stops,
    copy.landmarks,
  ];
  const kinds = Object.keys(SCENE_WIDTHS) as SceneKind[];
  for (let i = 0; i < copy.crew.length; i++) {
    a.push(74 + (i % 6) * 141, Math.floor(i / 6) * 111 + 78);
    a.rect(-65, -74, 130, 105, p.navy, 9);
    a.push(0, 0, 0.66);
    crew(a, i, "ready");
    a.pop();
    a.label(copy.crew[i], 0, 15, 14, p.white, 121);
    a.pop();
  }
  for (let row = 1; row < 4; row++) {
    const baseline = 323 + (row - 1) * 129;
    for (let i = 0; i < 5; i++) {
      a.push(i * 166 + 93, baseline);
      a.rect(-79, -96, 158, 124, p.navy, 12);
      if (row === 3) {
        a.push(0, 0, [0.87, 1, 0.66, 0.61, 0.38][i]);
        place(a, i);
        a.pop();
      } else prop(a, kinds[(row - 1) * 5 + i], 0, 0, 83);
      a.label(labels[row][i], 0, 15, 15, p.white, 148);
      a.pop();
    }
  }
  a.push(106, 735, 0.75);
  cannon(a, 40, 0, 0, 0);
  a.pop();
  a.label(copy.launch, 106, 754, 15, p.white);
  for (let i = 0; i < 5; i++) {
    a.push(265 + i * 122, 729, 0.86, 0.55);
    crew(a, i, "fly");
    a.pop();
  }
  ctx.restore();
}
