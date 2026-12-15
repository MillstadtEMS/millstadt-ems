import { rinkToScreen } from "@/lib/seasonal/winterMotion";
import { flightTime, MITTEN_RELEASE, visitorStart, type Point } from "@/lib/seasonal/snowballFlight";
import { rinkDepthZ } from "../../WinterRinkRescue";
import {
  clamp, depthScale, figurePose, hittable, LEAD, LIE_LENGTH, lyingPose, predict, puckAtBlade, rand, restFacing, skaterArt, TAU,
  type Sim, type SkaterId, type World,
} from "./simulation";
import { rigs, type Bend } from "./skateRig";
import styles from "../../WinterStreet.module.css";

type Lane = {
  lane: HTMLElement; figure: HTMLElement; reflection: HTMLElement; shadow: HTMLElement; button: HTMLButtonElement;
  leadLane: HTMLElement; lead: HTMLElement; lie: HTMLElement;
  track: SVGPathElement; marks: string[];
  joints: { part: keyof Bend; node: SVGGElement; pivot: string; last: number }[];
  on: boolean; z: number; facing: number; frame: number; blur: boolean; leadOn: boolean; leadFacing: number; lying: boolean;
};

export type RinkWorld = World & {
  width: number;
  height: number;
  clock: number;
  still: boolean;
  loosePuck: { x: number; f: number; vx: number; t0: number } | null;
};

// Bind the painted layers once. Per-frame changes stay in the existing DOM.
export function createRenderer(layer: HTMLElement, rink: HTMLElement, world: RinkWorld, tesla: boolean) {
  const { sims } = world;
  const lanes = new Map<SkaterId, Lane>();
  for (const art of skaterArt) {
    const lane = layer.querySelector<HTMLElement>(`[data-skater="${art.id}"]`);
    const leadLane = layer.querySelector<HTMLElement>(`[data-lead="${art.id}"]`);
    const part = (name: string) => lane?.querySelector<HTMLElement>(`[data-part="${name}"]`) ?? null;
    const figure = part("figure"), reflection = part("reflection"), shadow = part("shadow"), lie = part("lie");
    const track = layer.querySelector<SVGPathElement>(`[data-track="${art.id}"]`);
    const button = lane?.querySelector("button"), lead = leadLane?.querySelector<HTMLElement>("[data-snow-fighter]");
    // Every part is rendered with the rink; if any is missing (a stale hot reload), leave the ice still.
    if (!lane || !leadLane || !figure || !reflection || !shadow || !button || !lead || !lie || !track) return;
    // A fresh start (the rink scrolled back into view, Time Out ended): nobody is lying on the ice.
    lane.dataset.lying = "false";
    lie.style.transform = "";
    figure.style.opacity = "";
    const rig = rigs[art.id];
    const joints: Lane["joints"] = [];
    if (rig) {
      for (const part of ["free", "hip", "knee", "ankle"] as const) {
        const node = figure.querySelector<SVGGElement>(`[data-joint="${part}"]`);
        if (node) joints.push({ part, node, pivot: rig[part].pivot.join(" "), last: NaN });
      }
    }
    lanes.set(art.id, {
      lane, leadLane, figure, reflection, shadow, button, lead, lie, track, marks: [], joints,
      on: false, z: -1, facing: 1, frame: 0, blur: false, leadOn: false, leadFacing: 1, lying: false,
    });
  }
  const puckPart = layer.querySelector<HTMLElement>("[data-part='puck']");
  if (!puckPart) return;
  const puck: HTMLElement = puckPart;

  function screenOf(s: Sim, at: { x: number; f: number; facing: number; lift?: number }, fx: number, fy: number): Point {
    const box = rink.getBoundingClientRect(), shrink = depthScale(at.f);
    const height = s.art.tall / 100 * world.height * shrink, width = height * s.art.width / s.art.height;
    const across = (at.facing > 0 ? fx : 1 - fx) - .5;
    return rinkToScreen(box, {
      x: at.x * world.width + across * width,
      y: world.height - at.f * world.height - (1 - fy) * height - (at.lift ?? 0) * height / s.art.height,
    });
  }

  // Lead a moving skater: aim where they'll be when the visitor's ball arrives.
  function interceptFor(s: Sim, from: Point | null) {
    const now = { x: s.x, f: s.f, facing: s.facing, lift: figurePose(s, world.clock, world.still).lift };
    let to = screenOf(s, now, s.art.chest[0], s.art.chest[1]);
    if (world.still) return to;
    for (let i = 0; i < 3; i++) {
      const start = from ?? visitorStart(to);
      const ahead = (from ? 0 : MITTEN_RELEASE) + flightTime(start, to);
      to = screenOf(s, predict(s, ahead, world.clock, world), s.art.chest[0], s.art.chest[1]);
    }
    return to;
  }

  // Keep body-level effects bounded to the lifetime of the rink, too.
  const particles = new Map<Animation, HTMLElement>();
  function particle(node: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) {
    const animation = node.animate(frames, options);
    particles.set(animation, node);
    const remove = () => { particles.delete(animation); node.remove(); };
    void animation.finished.then(remove, remove);
  }
  function clearParticles() {
    for (const [animation, node] of particles) { animation.cancel(); node.remove(); }
    particles.clear();
  }

  function puff(host: HTMLElement, x: number, y: number, size: number, fixed = false) {
    const blob = document.createElement("i");
    blob.className = styles.puff;
    Object.assign(blob.style, { left: x + "px", top: y + "px", width: size + "px", height: size + "px", position: fixed ? "fixed" : "absolute" });
    host.appendChild(blob);
    particle(blob, [{ transform: "translate(-50%, -50%) scale(.35)", opacity: 1 }, { transform: "translate(-50%, -50%) scale(1.25)", opacity: 0 }],
      { duration: 210, easing: "ease-out" });
    if (tesla || world.still) return;
    for (let i = 0; i < 5; i++) {
      const chip = document.createElement("i");
      chip.className = styles.chip;
      const r = size * rand(.12, .2), angle = rand(-Math.PI, 0) + (i % 2 ? Math.PI * .1 : -Math.PI * .1), reach = size * rand(.55, .95);
      Object.assign(chip.style, { left: x + "px", top: y + "px", width: r + "px", height: r + "px", position: fixed ? "fixed" : "absolute" });
      host.appendChild(chip);
      particle(chip, [
        { transform: "translate(-50%, -50%)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * reach}px), calc(-50% + ${Math.sin(angle) * reach + size * .35}px))`, opacity: 0 },
      ], { duration: rand(190, 245), easing: "cubic-bezier(.2,.6,.4,1)" });
    }
  }

  // Ice chips kicked up by a hard stop, a landing or a fall.
  function spray(s: Sim, along: number, size = 1) {
    if (tesla || world.still || !world.width) return;
    const scale = s.art.tall / 100 * world.height * depthScale(s.f) / 60;
    const contact = s.mode === "fall" ? lyingPose(s.art, s.forward).centre * s.facing : figurePose(s, world.clock, world.still).bladeX;
    const x = s.x * world.width + contact * scale * 60 / s.art.height, y = world.height - s.f * world.height;
    for (let i = 0; i < 6; i++) {
      const chip = document.createElement("i");
      chip.className = styles.iceChip;
      const r = rand(1.4, 2.8) * scale * size;
      Object.assign(chip.style, { left: x + "px", top: y + "px", width: r + "px", height: r + "px", zIndex: String(rinkDepthZ(s.f) + 1) });
      layer.appendChild(chip);
      const reach = rand(10, 26) * scale * size, rise = rand(4, 13) * scale * size;
      particle(chip, [
        { transform: "translate(-50%, -50%)", opacity: .95 },
        { transform: `translate(calc(-50% + ${along * reach * .6}px), calc(-50% - ${rise}px))`, opacity: .9, offset: .45 },
        { transform: `translate(calc(-50% + ${along * reach}px), calc(-50% + ${rise * .2}px))`, opacity: 0 },
      ], { duration: rand(200, 250), easing: "ease-out" });
    }
  }

  function render(s: Sim) {
    const lane = lanes.get(s.id)!;
    const on = s.mode !== "gone" && s.mode !== "rest";
    if (on !== lane.on) { lane.on = on; lane.lane.dataset.on = String(on); lane.button.disabled = !on; }
    if (!on || !world.width) return;
    const shrink = depthScale(s.f), height = s.art.tall / 100 * world.height, width = height * s.art.width / s.art.height;
    lane.lane.style.transform = `translate3d(${(s.x * world.width - width / 2).toFixed(1)}px, ${(-s.f * world.height).toFixed(1)}px, 0) scale(${shrink.toFixed(4)})`;
    const z = rinkDepthZ(s.f);
    if (z !== lane.z) { lane.z = z; lane.lane.style.zIndex = String(z); }
    if (s.facing !== lane.facing) { lane.facing = s.facing; lane.lane.dataset.facing = String(s.facing); }
    if (s.frame !== lane.frame) { lane.frame = s.frame; lane.lane.dataset.pose = String(s.frame); }
    const pose = figurePose(s, world.clock, world.still), k = height / s.art.height;
    // Down on the ice: the toppled skater settles into their posed fall, where the medics find them.
    const lying = s.mode === "down";
    if (lying !== lane.lying) {
      lane.lying = lying;
      lane.lane.dataset.lying = String(lying);
      if (lying) {
        const end = lyingPose(s.art, s.forward), w = s.art.height * LIE_LENGTH * k;
        lane.lie.style.width = `${w.toFixed(1)}px`;
        lane.lie.style.transform = `translateX(${(s.facing * end.centre * k - w / 2).toFixed(1)}px) scaleX(${restFacing(s)})`;
      }
    }
    for (const joint of lane.joints) {
      const degrees = Math.round(pose.joints[joint.part] * 10) / 10;
      if (joint.last === degrees) continue;
      joint.last = degrees;
      joint.node.setAttribute("transform", `rotate(${degrees} ${joint.pivot})`);
    }
    lane.figure.style.transform = `translate(${(pose.tx * k).toFixed(2)}px, ${(pose.ty * k).toFixed(2)}px) rotate(${pose.rot.toFixed(2)}deg) scale(${pose.sx.toFixed(3)}, ${pose.sy.toFixed(3)})`;
    const air = clamp(pose.lift / (s.art.height * .3), 0, 1);
    // Mirror the actual blade contact and compressed angle on the ice.
    lane.reflection.style.transform = `translate(${(pose.tx * k).toFixed(2)}px, ${(-pose.ty * k * .5).toFixed(2)}px) scaleY(-.5) rotate(${pose.rot.toFixed(2)}deg) scale(${pose.sx.toFixed(3)}, ${(-2 * pose.sy).toFixed(3)})`;
    lane.reflection.style.opacity = String(Math.max(0, 1 - pose.lying * 3) * (1 - air * .7));
    const shade = pose.lying ? s.facing * lyingPose(s.art, s.forward).centre * pose.lying : pose.bladeX * .45;
    lane.shadow.style.transform = `translateX(${(shade * k).toFixed(2)}px) scale(${(1 + pose.lying * .9 - air * .4).toFixed(3)}, ${(1 - air * .3).toFixed(3)})`;
    lane.shadow.style.opacity = String(1 - air * .55);
    const blur = pose.blur && !tesla && !world.still;
    if (blur !== lane.blur) { lane.blur = blur; lane.figure.style.filter = blur ? "url(#winter-rink-spin)" : ""; }
  }

  function placeLead(s: Sim) {
    const lane = lanes.get(s.id)!;
    const on = lane.on && hittable(s) && !world.still;
    if (on !== lane.leadOn) { lane.leadOn = on; lane.leadLane.dataset.snowOff = String(!on); }
    if (!on) return;
    const at = predict(s, LEAD, world.clock, world);
    const shrink = depthScale(at.f), height = s.art.tall / 100 * world.height, width = height * s.art.width / s.art.height;
    lane.leadLane.style.transform = `translate3d(${(at.x * world.width - width / 2).toFixed(1)}px, ${(-at.f * world.height - (at.lift ?? 0) * height * shrink / s.art.height).toFixed(1)}px, 0) scale(${shrink.toFixed(4)})`;
    if (at.facing !== lane.leadFacing) { lane.leadFacing = at.facing; lane.leadLane.dataset.facing = String(at.facing); }
  }

  // The puck rides the Red Wings player's blade on the ice; after the hit it slides loose and stops.
  function renderPuck(dt: number) {
    const red = sims.get("redwings")!;
    let x = 0, f = 0, scale = 1, show = !!world.width && red.mode === "rush" && lanes.get("redwings")!.on;
    if (show) {
      const shrink = depthScale(red.f), height = red.art.tall / 100 * world.height * shrink, width = height * red.art.width / red.art.height;
      const pose = figurePose(red, world.clock), angle = pose.rot * Math.PI / 180;
      x = (red.x * world.width + (puckAtBlade[0] - .5) * width * pose.sx * Math.cos(angle) + Math.sin(TAU * red.stride) * height * .025 * red.facing) / world.width;
      f = red.f + (1 - puckAtBlade[1]) * height / world.height; scale = shrink;
    } else if (world.loosePuck && world.width && world.clock - world.loosePuck.t0 < 2.2) {
      world.loosePuck.x += world.loosePuck.vx * dt * depthScale(world.loosePuck.f);
      world.loosePuck.vx *= Math.exp(-dt * 1.6);
      x = world.loosePuck.x; f = world.loosePuck.f; scale = depthScale(f); show = x > -.05 && x < 1.05;
    }
    puck.dataset.on = String(show);
    if (!show) return;
    puck.style.transform = `translate3d(${(x * world.width).toFixed(1)}px, ${(world.height - f * world.height).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    puck.style.zIndex = String(rinkDepthZ(f) + 1);
    puck.style.opacity = world.loosePuck && red.mode !== "rush" ? String(clamp(2.2 - (world.clock - world.loosePuck.t0), 0, 1)) : "1";
  }

  // A short scuff follows each moving blade. The path is in rink space,
  // breaks on jumps, and ages out without growing DOM nodes or timers.
  function trace(s: Sim) {
    const { track, marks, on } = lanes.get(s.id)!;
    if (!on || world.still || tesla) {
      if (marks.length) { marks.length = 0; track.removeAttribute("d"); }
      return;
    }
    const pose = figurePose(s, world.clock, world.still);
    const gliding = ["loop", "rush", "charge", "show", "exit", "brake"].includes(s.mode)
      && (s.mode === "show" || Math.hypot(s.ux, s.uz) > .12) && pose.lift <= 0;
    if (!gliding && !marks.length) return;
    const contact = s.x + pose.bladeX * s.art.tall / 100 * depthScale(s.f) / (s.art.height * world.aspect);
    marks.push(gliding ? `${(contact * 490).toFixed(1)} ${((1 - s.f) * 100).toFixed(1)}` : "");
    if (marks.length > 13) marks.shift();
    const path = marks.map((point, i) => point && (marks[i - 1] ? "L" : "M") + point).join("");
    if (path) track.setAttribute("d", path);
    else { track.removeAttribute("d"); marks.length = 0; }
  }

  return { lanes, screenOf, interceptFor, puff, spray, clearParticles, render, placeLead, renderPuck, trace };
}
