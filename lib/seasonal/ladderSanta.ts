// Registration points measured on each transparent illustration. Deck frames
// use the same stance. On the ladder the origin follows the supporting boot.
export const santaArt = {
  ride:  { w: 256, h: 362, foot: [154, 354], hand: [32, 194], shoulder: [133, 97] },
  lift:  { w: 256, h: 362, foot: [154, 354], hand: [32, 194], shoulder: [133, 97] },
  greet: { w: 256, h: 362, foot: [154, 354], hand: [32, 194], shoulder: [133, 97] },
  wave:  { w: 256, h: 362, foot: [154, 354], hand: [32, 194], shoulder: [133, 97] },
  reach: { w: 233, h: 402, foot: [104, 394], hand: [51, 22], shoulder: [153, 111] },
  push:  { w: 233, h: 402, foot: [106, 394], hand: [59, 78], shoulder: [151, 112] },
  pull:  { w: 233, h: 402, foot: [111, 395], hand: [60, 22], shoulder: [152, 111] },
  pass:  { w: 233, h: 402, foot: [106, 394], hand: [61, 78], shoulder: [151, 112] },
  hold:  { w: 227, h: 401, foot: [103, 392], hand: [61, 100], shoulder: [156, 92] },
  look:  { w: 225, h: 401, foot: [110, 392], hand: [35, 41], shoulder: [136, 103] },
  brace: { w: 235, h: 401, foot: [130, 392], hand: [19, 102], shoulder: [139, 119] },
  squat: { w: 265, h: 401, foot: [137, 392], hand: [27, 177], shoulder: [149, 162] },
} as const;
export type SantaPose = keyof typeof santaArt;
export const santaFrames = Object.keys(santaArt) as SantaPose[];
export const santaImage = (pose: SantaPose) => `/images/winter/kit/ladder-rescue/santa-${pose}.webp`;

// The suspension travels under Santa's boots. Only the free arm waves, and
// the truck's brake dip happens after that arm is back down.
const salute = ["ride", "lift", "greet", "wave", "greet", "wave", "greet", "lift", "ride"] as const;
export function deckPose(progress: number): SantaPose {
  return salute[Math.min(salute.length - 1, Math.max(0, Math.floor(progress * salute.length)))];
}

// One triangular truss bay is 106 ladder pixels. Half-bays are the rungs.
// The two raised-boot poses span a full bay. The passing poses sit between
// them, with the bent leg on the next rung. Reverse the same cycle to descend.
export const rungSpacing = 53;
export const stepCount = (distance: number) => Math.ceil(Math.round(Math.abs(distance) / rungSpacing) / 2);
const climbing = ["reach", "push", "pull", "pass"] as const;
export function climbStep(from: number, to: number, progress: number) {
  const count = stepCount(to - from);
  if (!count) return { at: from + (to - from) * progress, pose: "hold" as const };
  const n = count * progress;
  const whole = Math.floor(n);
  const stride = n - whole;
  // Hold the supporting boot still while the opposite knee comes up.
  const u = Math.max(0, Math.min(1, (stride - .1) / .8));
  // A final single rung is a short step. Spreading it across the whole
  // climb would drag each planted boot between two rungs.
  const span = Math.abs(to - from);
  const planted = Math.min(span, whole * 2 * rungSpacing);
  const distance = planted + Math.min(span - planted, 2 * rungSpacing) * u * u * (3 - 2 * u);
  const frame = Math.round(n * 2) % climbing.length;
  return {
    at: from + Math.sign(to - from) * distance,
    pose: climbing[to < from ? frame : (4 - frame) % 4],
  };
}

// Bring the line from the supporting boot to the upper hand onto the
// rail. At low elevations limit forward lean to a supported stance.
export function climberLean(angle: number, pose: SantaPose) {
  const { hand, foot } = santaArt[pose];
  const grip = Math.atan2(foot[1] - hand[1], foot[0] - hand[0]);
  return Math.max(-.55, Math.min(.26, angle - grip));
}
