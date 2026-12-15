import type { CSSProperties } from "react";
import type { Pass, VariantId } from "./passes";

export const JEN = "/images/winter/sleigh.webp";
const DRIVEBY = "/images/winter/driveby";
const RIDERS = "/images/winter/kit/driveby-riders";
export const roofRide = (version: 1 | 2, still = false) => `${DRIVEBY}/roof-ride-${version}${still ? "-still" : ""}.webp`;
/** Mylie's art for a pass: at the wheel of this truck, or in the sleigh it tows. */
const mylieArt = (pass: Pass, cab: Cab, sleigh: readonly string[]) => pass.mylie === "drive" ? cabArt(cab) : pass.mylie === "sleigh" ? [...sleigh] : [];
export const TRUCK_GLOWS = {
  engine: ["twinkle-0", "twinkle-1", "bar", "left", "right"],
  ladder: ["twinkle-0", "twinkle-1", "left", "right"],
} as const;
export function glowArt(name: "engine" | "ladder", glow: string) {
  const truck = name === "engine" ? "engine-3911" : "ladder-3919";
  return `${FIRE_TRUCKS}/${truck}-${glow}.webp`;
}
function fireArt(name: "engine" | "ladder") {
  const truck = name === "engine" ? ENGINE_3911 : LADDER_3919;
  return [truck.art, truck.stages[0], ...TRUCK_GLOWS[name].map(glow => glowArt(name, glow))];
}
const lensArt = (unit: string) => ["red", "blue"].map(color => `/images/winter/fleet/beacons/driveby-${unit}-${color}.webp`);

/** Every image a pass shows at the start: all of it is loaded and decoded before the pass begins. */
export function passArt(pass: Pass): string[] {
  switch (pass.variant) {
    case "classic": return [AMBULANCE.art, JEN, AMBULANCE.stages[0], ...(pass.follower ? fireArt(pass.follower) : []), ...mylieArt(pass, CARTOON_CAB, [MYLIE_SLEIGH.art])];
    case "chaos": return [`${DRIVEBY}/chaos-ambulance.webp`, `${DRIVEBY}/chaos-sleigh.webp`, `${DRIVEBY}/chaos-legs.webp`, `${DRIVEBY}/chaos-props.webp`, ...lensArt("chaos"), ...mylieArt(pass, CHAOS_CAB, [MYLIE_CHAOS.body, MYLIE_CHAOS.wink, MYLIE_CHAOS.hand])];
    case "roof": return [roofRide(pass.version), roofRide(pass.version, true), JEN, GABBY.sheet, ...lensArt(`roof-${pass.version}`), ...mylieArt(pass, CARTOON_CAB, [MYLIE_SLEIGH.art])];
    case "reindeer": return [REINDEER.base, POOF];
    case "engine":
    case "ladder": return fireArt(pass.variant);
  }
}

/** A vehicle that can be snowed in and towed: its five snow-stage overlays and tow geometry. */
export type StuckVehicle = {
  id: "ambulance" | "chaos" | "roof" | "engine" | "ladder";
  art: string;
  stages: readonly string[];
  /** Fractions of the art box: front bumper x, body length, road line y, front tow hook, and the
   *  vehicle's own roof line y (under any riders), which sizes the police pickup beside it. */
  front: number; length: number; floor: number; hook: readonly [number, number]; roof: number;
};
const snowStages = (prefix: string) => [1, 2, 3, 4, 5].map(n => `/images/winter/kit/ambulance-snow/${prefix}${n}.webp`);
export const AMBULANCE: StuckVehicle = {
  id: "ambulance",
  art: "/images/winter/driveby/cartoon-ambo.webp",
  stages: snowStages("stage"),
  front: .018, length: .97, floor: 902 / 1024, hook: [.029, .718], roof: .05,
};
// The painted 3935 in the chaos sleigh and roof-ride passes: snow stages traced from each art's own
// outline (drifts from the road, caps on the roof, hood and windshield).
export const CHAOS_AMBULANCE: StuckVehicle = {
  id: "chaos",
  art: `${DRIVEBY}/chaos-ambulance.webp`,
  stages: snowStages("chaos-stage"),
  front: .015, length: .97, floor: 1, hook: [.025, .76], roof: .05,
};
export const ROOF_AMBULANCE: StuckVehicle = {
  id: "roof",
  art: `${DRIVEBY}/roof-ride-1-still.webp`,
  stages: snowStages("roof-stage"),
  front: .023, length: .96, floor: .993, hook: [.03, .76], roof: .38,
};
// Millstadt Fire's Engine 3911 and Ladder 3919, fitted to the cartoon ambulance's frame (1536 x 1024
// at half size): the same body length, front bumper and road line, so they share its --truck-width,
// lane and speed. Snow stages are traced from each truck's own outline.
export const FIRE_TRUCKS = "/images/winter/kit/fire-trucks";
const fireStages = (truck: string) => [1, 2, 3, 4, 5].map(n => `${FIRE_TRUCKS}/${truck}-stage${n}.webp`);
export const ENGINE_3911: StuckVehicle = {
  id: "engine",
  art: `${FIRE_TRUCKS}/engine-3911.webp`,
  stages: fireStages("engine-3911"),
  front: .009, length: .983, floor: .918, hook: [.014, .766], roof: .2,
};
export const LADDER_3919: StuckVehicle = {
  id: "ladder",
  art: `${FIRE_TRUCKS}/ladder-3919.webp`,
  stages: fireStages("ladder-3919"),
  front: .009, length: .983, floor: .918, hook: [.031, .759], roof: .3,
};
/** Which vehicle gets snowed in on a pass: every ambulance and fire truck can be buried and towed out. */
export function pickStuckVehicle(variant: VariantId): StuckVehicle | null {
  switch (variant) {
    case "classic": return AMBULANCE;
    case "chaos": return CHAOS_AMBULANCE;
    case "roof": return ROOF_AMBULANCE;
    case "engine": return ENGINE_3911;
    case "ladder": return LADDER_3919;
    case "reindeer": return null;
  }
}

export const POOF = "/images/winter/kit/santa-naughty-list/hit_poof.webp";
export const REACTION = { src: "/images/winter/kit/santa-naughty-list/naughty_list_reaction.webp", still: "/images/winter/kit/santa-naughty-list/naughty_list_reaction.png", ms: 5300 };
// ---------------------------------------------------------------------------------------------
// Geometry. Every layer is placed from its own painting's pixel coordinates, so the art scales as
// one piece. Each convoy is sized to the lane the drive-by has always used: Unit 3935's body is
// about one --truck-width long on desktop and phones.
export type Box = readonly [number, number, number, number];

export const pct = (v: number) => `${+(v * 100).toFixed(3)}%`;
export function place(box: Box, frame: Box): CSSProperties {
  const fw = frame[2] - frame[0], fh = frame[3] - frame[1];
  return {
    left: pct((box[0] - frame[0]) / fw), top: pct((box[1] - frame[1]) / fh),
    width: pct((box[2] - box[0]) / fw), height: pct((box[3] - box[1]) / fh),
  };
}
export const shiftBox = (box: Box, dx: number): Box => [box[0] + dx, box[1], box[2] + dx, box[3]];

type VariantSpec = {
  stage: Box;
  /** Road line (source px); below the stage's bottom means the art flies above the road. */
  floor: number;
  /** --truck-width per source pixel. */
  unit: number;
  /** Fractions of the ambulance layer used to place the police tow. */
  ambulance: Pick<StuckVehicle, "front" | "length" | "floor" | "hook"> | null;
  /** Images that must load before the pass starts. */
  images: number;
};

// The opaque footprint of the 1536×1024 original ends at y=902. The follower's
// wheels meet the road at y=940 in its own frame. The artwork and everything
// attached to each body stay in that body’s coordinate system.
export const CLASSIC = {
  art: [0, 0, 1536, 1024] as Box,
  sleigh: [1736, -111, 2827, 909] as Box,
  rope: [1444, 704, 1906, 861] as Box,
};
// Chaos sleigh: ambulance_pulling_sleigh_chaos.png split into the ambulance, the sleigh and crew,
// the dragged crew member's legs and the flying songbooks and hats. The sleigh rides 160px back on
// its tow rope so it can bounce and fishtail behind the steady ambulance.
export const CHAOS_SHIFT = 160;
export const CHAOS = {
  ambulance: [1, 88, 798, 557] as Box,
  sleigh: [699, 1, 1267, 568] as Box,
  legs: [1141, 459, 1259, 607] as Box,
  rope: [588, 282, 818, 432] as Box,
};
// Snow pile in the chaos sleigh: it rises from the rim until only the top row's eyes and hats (and
// the sombrero) are left above it; lumps rise between the faces, never over their eyes.
export type Pile = {
  x: number[]; top: number[]; base: number[]; face: boolean[];
  /** How deep the burial (0-1) has to be before snow starts rising at each point (default 0). */
  delay?: number[];
};
export const CHAOS_PILE: Pile = {
  x: [760, 800, 842, 868, 897, 912, 932, 952, 975, 998, 1015, 1037, 1059, 1084, 1106, 1127, 1134, 1152, 1171, 1195, 1220, 1242],
  top: [302, 250, 170, 164, 168, 98, 95, 98, 86, 82, 80, 78, 80, 106, 106, 108, 176, 180, 180, 215, 258, 296],
  base: [304, 309, 316, 322, 332, 338, 345, 352, 361, 370, 377, 386, 394, 401, 405, 404, 402, 396, 386, 368, 334, 298],
  // Segment i runs from x[i-1] to x[i]; true where it crosses a face (a flat dip under the eyes).
  face: [false, false, false, true, true, false, true, true, false, false, false, true, true, false, true, true, false, true, true, false, false, false],
};
// With Mylie leaning in at the back, the pile heaps up over her too, to just under her eyes, on the
// guitar neck where there's no sleigh under her (her waving hand stays out of it). That part only
// starts once the pile has climbed to the back of the sleigh, so the snow rises up over her instead
// of appearing in mid-air at guitar height.
const withMylie = (pile: Pile, from: number, tail: Required<Pile>): Pile => ({
  x: [...pile.x.slice(0, from), ...tail.x], top: [...pile.top.slice(0, from), ...tail.top],
  base: [...pile.base.slice(0, from), ...tail.base], face: [...pile.face.slice(0, from), ...tail.face],
  delay: [...pile.x.slice(0, from).map(() => 0), ...tail.delay],
});
export const CHAOS_PILE_MYLIE = withMylie(CHAOS_PILE, 19, {
  x: [1186, 1200, 1213, 1226, 1240, 1253, 1266, 1280, 1294],
  top: [150, 128, 112, 98, 100, 108, 120, 140, 178],
  base: [375, 355, 340, 250, 244, 236, 232, 230, 228],
  face: [false, false, false, true, true, true, false, false, false],
  delay: [0, 0, .1, .48, .53, .57, .61, .65, .69],
});
// Flying props on the sprite sheet: sheet x, width and height, and the source box.
export const PROP_SHEET = { w: 294, h: 37 };
export const PROPS: ReadonlyArray<{ name: string; sx: number; sw: number; sh: number; box: Box; from: "hand" | "head" | "back" }> = [
  { name: "book1", sx: 0, sw: 28, sh: 29, box: [806, 62, 853, 111], from: "hand" },
  { name: "book2", sx: 30, sw: 27, sh: 31, box: [851, 34, 896, 85], from: "hand" },
  { name: "paper1", sx: 59, sw: 23, sh: 23, box: [777, 104, 816, 142], from: "hand" },
  { name: "hat1", sx: 84, sw: 34, sh: 25, box: [1060, 3, 1117, 45], from: "head" },
  { name: "hat2", sx: 120, sw: 51, sh: 32, box: [1145, 34, 1230, 88], from: "head" },
  { name: "book3", sx: 173, sw: 26, sh: 29, box: [1212, 112, 1255, 161], from: "back" },
  { name: "paper2", sx: 201, sw: 24, sh: 22, box: [1221, 253, 1261, 290], from: "back" },
  { name: "book4", sx: 227, sw: 32, sh: 37, box: [1208, 316, 1262, 377], from: "back" },
  { name: "paper3", sx: 261, sw: 33, sh: 25, box: [1185, 398, 1240, 440], from: "back" },
];
export const TESLA_PROPS = new Set(["book1", "hat2", "paper2", "book4"]);

// Roof ride: the animated 3935 with the crew on the roof and swinging off the side, towing Jen's
// sleigh. Coordinates are the cropped animation frame (874 x 688) with the sleigh behind it.
export const ROOF = {
  art: [0, 0, 874, 688] as Box,
  sleigh: [884, 341, 1252, 685] as Box,
  rope: [730, 540, 920, 620] as Box,
};

// Gabby and Mylie ride along (art in kit/driveby-riders). Gabby dances on the roof with the crew in
// both roof rides. Mylie drives 3935, seen through its windshield, or rides in the back of Jen's
// sleigh with her coffee, or squeezes into the chaos sleigh with the screaming crew.
export type Cab = {
  /** The windshield region in the vehicle layer's frame: Mylie's layers and the glass fill it. */
  box: Box;
  /** Image prefix (-smile, -wave with the hand cut away, -hand) and the windshield glass. */
  art: string; glass: string;
  /** The windshield opening (clip-path) and the waving hand's pivot, in % of the box. */
  clip: string; pivot: string;
};
const cabArt = (cab: Cab) => [`${cab.art}-smile.webp`, `${cab.art}-wave.webp`, `${cab.art}-hand.webp`, cab.glass];
// The cartoon 3935 (its 1152 x 768 art fills the classic 1536 x 1024 frame).
export const CARTOON_CAB: Cab = {
  box: [528, 186.67, 816, 368], art: `${RIDERS}/mylie-drive-cartoon`, glass: `${RIDERS}/cab-glass-cartoon.webp`,
  clip: "polygon(0% 11.76%, 15.74% 8.82%, 89.81% 6.62%, 51.85% 91.18%, 15.74% 86.03%, 0% 84.56%)", pivot: "16.71% 115.79%",
};
// The painted 3935 in the chaos run, in the chaos stage's pixels (its art sits at 1, 88).
export const CHAOS_CAB: Cab = {
  box: [237, 192, 393, 302], art: `${RIDERS}/mylie-drive-chaos`, glass: `${RIDERS}/cab-glass-chaos.webp`,
  clip: "polygon(0% 16.36%, 41.03% 11.82%, 90.38% 12.73%, 68.59% 91.82%, 41.03% 93.64%, 0% 95.45%)", pivot: "24.18% 109.85%",
};
/** Seconds between Mylie's waves from the driver's seat (the CSS cycle). */
export const WAVE_CYCLE = 6.4;
const polygonPct = (pts: ReadonlyArray<readonly [number, number]>, w: number, h: number) =>
  `polygon(${pts.map(([x, y]) => `${pct(x / w)} ${pct(y / h)}`).join(", ")})`;
// Mylie in Jen's sleigh, in the sleigh art's pixels (741 x 693; the sleigh is drawn flipped, so the art
// faces right here and left on screen). She shows only through the seat between the presents, the
// rail and Jen, so the sleigh's side and Jen stay in front of her.
export const MYLIE_SLEIGH = {
  art: `${RIDERS}/mylie-sleigh-coffee.webp`,
  box: [-13.4, 102.5, 236.6, 473.5] as Box,
  steam: [164, 146, 202, 223] as Box,
  seat: polygonPct([[-120, -40], [202, -40], [202, 148], [233, 152], [232, 190], [234, 216], [228, 240], [223, 270], [225, 300],
    [228, 330], [223, 350], [214, 385], [209, 420], [210, 444], [198, 433], [184, 411], [171, 388], [157, 370], [134, 352],
    [103, 333], [71, 320], [40, 308], [9, 302], [-120, 298]], 741, 693),
};
// Mylie in the chaos sleigh, in its art's pixels (the art sits at 699, 1): she leans in at the back
// behind the sombrero and the guitar, head up clear of the crowd, smiling and waving while everyone
// screams (now and then she winks: the winking body swaps in crisply). She sits under the art, so the
// crew stay in front of her, and shows only above the guitar neck; the hand turns on a pivot hidden
// behind the sombrero.
export const CHAOS_SEAT: Box = [1100, -20, 1340, 300];
export const MYLIE_CHAOS = {
  body: `${RIDERS}/mylie-chaos-open.webp`,
  wink: `${RIDERS}/mylie-chaos-wink.webp`,
  hand: `${RIDERS}/mylie-chaos-wave.webp`,
  box: [1100, -10, 1340, 300] as Box,
  pivot: "23.44% 52.75%",
  // Everything above the guitar neck and the sombrero guy's hand on it.
  clip: polygonPct(([[1100, -20], [1340, -20], [1340, 231], [1260, 233], [1240, 244], [1222, 240], [1216, 252], [1212, 265], [1205, 282], [1195, 300], [1100, 300]] as const)
    .map(([x, y]) => [x - CHAOS_SEAT[0], y - CHAOS_SEAT[1]] as const), CHAOS_SEAT[2] - CHAOS_SEAT[0], CHAOS_SEAT[3] - CHAOS_SEAT[1]),
};

// Gabby on the roof: a sprite sheet of 36 frames, each 240 x 270 at the 720 px roof-ride animation's
// scale (drawn at 1.4x that, so she stays crisp at roof ride 2's bigger scale) with her ground point
// (between the boots) at 120, 250. Frames 0-31 are her dance (a fist pump with a knee bounce, a wave
// with a hip sway, a pump swaying side to side, a kick and its landing), 32-34 knocked off with a mad
// face (the hit, then flailing arms and kicking legs), 35 her mad pose.
export const GABBY = {
  sheet: `${RIDERS}/gabby-roof-dance.webp`,
  frames: 36,
  px: 1.4,
  frame: [0, 0, 240, 270] as Box,
  hit: [78, 50, 166, 254] as Box,
};
/** Her knocked-off gag (4.6 s in the CSS): when her grumble shows, and when it's gone. */
const GAG_SECONDS = 4.6;
export const GRUMBLE = [GAG_SECONDS * .52, GAG_SECONDS * .9] as const;
type Pts = ReadonlyArray<readonly [number, number]>;
type RoofSpot = {
  /** Her sprite frame in the roof ride's 874 px still's pixels, and its scale against the riders' 720 px frames. */
  box: Box; scale: number;
  /** What shows of her (a clip-path in % of the box): while she dances and climbs back on, and while she's knocked off. */
  clip: string; fallClip: string;
  /** "back": she drops behind the roof's back edge; "off": she topples over the far corner and down behind the cab. */
  fall: "back" | "off";
  /** Mirrored (so her kick goes out over open air), and drawn behind the roof-ride art (the riders nearer
   *  the viewer, the light string and the roof's rim stay in front of her). */
  mirror: boolean; under: boolean;
  /** Where she peeks back up before hopping on (a fraction of her box width), and her grumble's side. */
  peek: number; bubble: "left" | "right";
  /** Her contact shadow on the roof's rim: its centre and width as fractions of her box. */
  shadow: readonly [number, number];
};
/** A clip-path showing everything above `edge` (points right to left, in still px), carried level past its ends. */
function clipAbove(box: Box, edge: Pts) {
  const w = box[2] - box[0], h = box[3] - box[1];
  const far = 4 * w, high = 4 * h;
  const pts = [[box[0] - far, box[1] - high], [box[2] + far, box[1] - high], [box[2] + far, edge[0][1]], ...edge, [box[0] - far, edge[edge.length - 1][1]]] as const;
  return polygonPct(pts.map(([x, y]) => [x - box[0], y - box[1]] as const), w, h);
}
/** Gabby's spot on a roof ride: her ground point and scale, and the edges that hide her. */
function roofSpot(at: readonly [number, number], scale: number, o: Omit<RoofSpot, "box" | "scale" | "clip" | "fallClip" | "mirror" | "peek" | "shadow">
  & { edge: Pts; fallEdge?: Pts; mirror?: boolean; peek?: number; shadow?: readonly [number, number] }): RoofSpot {
  const k = 874 / 720 * scale;
  const box: Box = [at[0] - 120 * k, at[1] - 250 * k, at[0] + 120 * k, at[1] + 20 * k];
  return {
    box, scale, clip: clipAbove(box, o.edge), fallClip: clipAbove(box, o.fallEdge ?? o.edge),
    fall: o.fall, mirror: !!o.mirror, under: o.under, peek: o.peek ?? 0, bubble: o.bubble, shadow: o.shadow ?? [.5, .34],
  };
}
export const GABBY_ROOF: Record<1 | 2, RoofSpot> = {
  // Roof 1: at the back of the roof beside the three standing riders and at their scale, boots on the
  // roof's rim behind the light string. Knocked off, she drops behind the roof's back edge (the clip).
  1: roofSpot([694.4, 278], 1, {
    edge: [[745, 293], [700, 284], [650, 274], [600, 264], [540, 252], [455, 242]],
    fall: "back", under: true, bubble: "right",
  }),
  // Roof 2: the two riders up front are painted much bigger, so she stands on the box's far front
  // corner at their scale, just behind the nearer rider's raised hand. Mirrored, her kick goes out
  // over the corner. Knocked off, she topples over the corner and drops out of sight behind the cab;
  // she peeks back up clear of her neighbour's elbow, then hops back onto her corner. Her shadow sits
  // under the boot on the corner (the other is behind her neighbour).
  2: roofSpot([256, 264], 1.5, {
    edge: [[874, 520], [212, 520], [212, 266]], fallEdge: [[874, 505], [0, 505]],
    fall: "off", mirror: true, under: true, peek: -.127, bubble: "left", shadow: [.44, .2],
  }),
};
// Santa's reindeer sleigh (the kit's 680 x 268 art, measured here in its 1235 x 487 source pixels).
export const REINDEER = {
  art: [0, 0, 1235, 487] as Box,
  base: "/images/winter/kit/santa-naughty-list/reindeer-sleigh.webp",
  stages: [1, 2, 3, 4, 5].map(n => `/images/winter/kit/santa-naughty-list/stage${n}.webp`),
};
export const HO_LINES = ["Ho ho ho!", "Ho ho... HO!", "Ho ho ho! Watch it!"];

export const VARIANTS: Record<VariantId, VariantSpec> = {
  classic: {
    stage: [0, -111, 2830, 1024], floor: 902, unit: 1 / 1536, images: 2,
    ambulance: AMBULANCE,
  },
  chaos: {
    stage: [0, 0, 1430, 612], floor: 557, unit: .98 / 797, images: 3,
    ambulance: { front: 0, length: 1, floor: 1, hook: [.024, .815] },
  },
  roof: {
    stage: [0, 0, 1256, 688], floor: 683, unit: .98 / 748, images: 3,
    ambulance: { front: .002, length: .856, floor: .993, hook: [.017, .872] },
  },
  reindeer: {
    // Flies about 150px (source) above the road.
    stage: [0, 0, 1235, 487], floor: 637, unit: .6984 / 585, images: 1,
    ambulance: null,
  },
  // The fire trucks drive alone in the cartoon ambulance's own frame (1536 px = one truck width).
  engine: { stage: [0, 0, 1536, 1024], floor: 940, unit: 1 / 1536, images: 1, ambulance: ENGINE_3911 },
  ladder: { stage: [0, 0, 1536, 1024], floor: 940, unit: 1 / 1536, images: 1, ambulance: LADDER_3919 },
};

export function stageVars(spec: VariantSpec): CSSProperties {
  const [x0, y0, x1, y1] = spec.stage;
  return {
    "--w": ((x1 - x0) * spec.unit).toFixed(4),
    "--ar": `${x1 - x0} / ${y1 - y0}`,
    "--below": ((y1 - spec.floor) * spec.unit).toFixed(4),
  } as CSSProperties;
}

// Seeded so a pass's random choices come from the pass itself and render stays pure.
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------------------------
// A fire truck following the classic convoy rides in the same stage, 270 source px behind Jen's sleigh.
export const FOLLOW_GAP = 270;
export function convoySpec(pass: Pass): VariantSpec {
  const spec = VARIANTS[pass.variant];
  if (!pass.follower) return spec;
  const [x0, y0, x1, y1] = spec.stage;
  return { ...spec, stage: [x0, y0, x1 + FOLLOW_GAP + 1536, y1], images: spec.images + 1 };
}
/** The pass keeps the classic convoy's speed with a longer stage: its run takes proportionally longer. */
export function driveSeconds(pass: Pass) {
  if (typeof window === "undefined" || !pass.follower) return undefined;
  // Match the width used by the lane, including short landscape viewports.
  const truck = Math.min(312, window.innerHeight * .45, Math.max(Math.min(200, window.innerWidth * .52), window.innerWidth * .24));
  const base = VARIANTS[pass.variant], long = convoySpec(pass);
  const width = (s: VariantSpec) => (s.stage[2] - s.stage[0]) * s.unit * truck;
  const travel = (s: VariantSpec) => window.innerWidth + 16 + width(s) + 90;
  return (window.innerWidth <= 767 ? 14.4 : 19.2) * travel(long) / travel(base);
}
