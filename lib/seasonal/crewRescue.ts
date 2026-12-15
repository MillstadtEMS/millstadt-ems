import type { CrewChief } from "@/components/WinterRoofline";

// The ladder clock drives all six rigs, including pauses and reduced motion.
// A held hand follows the rope at the centre of the art, a free one swings
// about the painted shoulder with the forearm a little behind the elbow.
const ease = (a: number, b: number, t: number) => {
  const n = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return n * n * (3 - 2 * n);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const arm = (angle: number, bend: number, hold = 0, center = 0) => ({ angle, bend, hold, center });
const leadsRight = (name: CrewChief) => name === "jen" || name === "dylan" || name === "gabby";

export function groundPose(name: CrewChief, bend: number, wave: number, flutter: number, stride: number) {
  function hand(right: boolean) {
    const sign = right ? 1 : -1;
    const hello = leadsRight(name) === right ? wave : 0;
    const pump = sign * stride;
    const rest = name === "braeden" ? 148 : 163;
    return arm(sign * mix(rest - bend * 45 + pump * 20, 95 + 5 * flutter, hello),
      sign * mix(17 + bend * 27 + Math.max(0, pump) * 45, -78 + 21 * flutter, hello));
  }
  return { left: hand(false), right: hand(true), hipL: 9 * bend + 17 * stride, hipR: -9 * bend - 17 * stride,
    kneeL: 19 * bend + 17 * Math.max(0, stride), kneeR: 21 * bend + 17 * Math.max(0, -stride) };
}

export type RescuePose = ReturnType<typeof groundPose>;

export function lowerPose(name: CrewChief, progress: number) {
  const rest = groundPose(name, 0, 0, 0, 0);
  const lead = leadsRight(name);
  const swing = Math.sin(Math.PI * progress);
  const lag = Math.sin(progress * (name === "dylan" ? 17 : 11) + (lead ? 1 : 0)) * swing;
  function hand(right: boolean) {
    const sign = right ? 1 : -1;
    const neutral = right ? rest.right : rest.left;
    // Transfer the load to one hand. The other checks the hat or balances
    // the body while the boots search for a foothold.
    const center = ease(0, .14, progress);
    if (name === "kenny" && right) return neutral; // His other hand carries the coal.
    if (name === "kenny" || right !== lead) {
      const free = ease(.79, .985, progress);
      return arm(neutral.angle * free, neutral.bend * free - sign * 34 * Math.sin(free * Math.PI), 1 - ease(.79, .84, progress), center);
    }
    const open = ease(.06, .34, progress), relax = ease(.57, .97, progress);
    const reach = name === "braeden" ? 90 : name === "gabby" ? 164 : 116;
    const fold = name === "braeden" ? -106 : name === "gabby" ? 84 : -25;
    return arm(mix(sign * (reach + 14 * lag) * open, neutral.angle, relax),
      mix(sign * (fold - 12 * lag) * ease(.115, .385, progress), neutral.bend, relax));
  }
  return { ...rest, left: hand(false), right: hand(true), hipL: swing * 6 + lag * 9, hipR: -swing * 5 - lag * 7 };
}

export function carryPose(name: CrewChief, amount: number, sway: number, settingDown = false) {
  // During the quarter turn the local left side points down. The shins
  // follow the thighs over the shoulder, then swing independently on steps.
  const rest = settingDown ? groundPose(name, 0, 0, 0, 0) : lowerPose(name, 0);
  if (amount <= 0) return rest;
  const t = ease(0, 1, amount), trailing = ease(.1, 1, amount);
  return {
    left: arm(mix(rest.left.angle, -103 + 10 * sway, t), mix(rest.left.bend, 17 + 9 * sway, trailing)),
    right: arm(mix(rest.right.angle, 184 + 7 * sway, t), mix(rest.right.bend, 95 - 11 * sway, trailing)),
    hipL: t * (38 + 3 * sway), hipR: t * (29 - 4 * sway),
    kneeL: trailing * (21 + 8 * sway), kneeR: trailing * (31 - 9 * sway),
  };
}
