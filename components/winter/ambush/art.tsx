import { MedicPouch } from "../../MedicPouch";

export type Crew = "kalista" | "braeden" | "dylan" | "medical-director";
// Audrey, Debbie and Mylie join the peeks (they don't hang on the lights), and Gabby once she's off
// the lights for good (after her chimney gag).
export type Guest = "audrey" | "debbie" | "mylie" | "gabby";
export const officers = ["lead", "partner"] as const;
export type Person = Crew | Guest | typeof officers[number] | "caroler-curly" | "caroler-straight" | "caroler-little";
export type Kind = "classic" | "wave" | "serenade" | "backflip" | "peek" | "caroler" | "trio";
export type Edge = "drift" | "floor" | "corner-left" | "corner-right";
export type XY = readonly [number, number];
export type Box = { x: number; y: number; w: number; h: number };
/** One picture of a character: its pixel size and where it sits on the stage (top-left, scale). */
export type Frame = { src: string; w: number; h: number; x: number; y: number; s: number };
/** A character's stage (W x H units) with every pose placed on it, plus points in stage units. */
export type Rig = {
  W: number; H: number; frames: Record<string, Frame>;
  /** Share of the stage that shows above the floor (busts hide their cut-off bottom below it). */
  visible: number;
  /** Feet line, for figures standing in a snowbank on the bottom edge. */
  ground?: number;
  /** `ball`: where a thrown snowball leaves the hand. `hand`: the classic thrower's palm while rising. */
  faces: XY[]; head: XY; ball?: XY; hand?: XY; mouth?: XY;
  /**
   * A forearm cut out of one picture (`frame`) for cut-out puppetry, on a picture the same size, so it
   * lies exactly over the stump it was cut from (both keep a joint disc at the elbow). It turns about
   * the elbow for a throw, the snowball (radius `ballR`) in its palm. Points in that picture's px.
   */
  arm?: { src: string; frame: string; elbow: XY; palm: XY; ballR: number };
  /** Radius (stage units) of the snowball as it was held: the flight starts at that size. */
  ballR?: number;
  /** Centre of the snowball held up in the wind-up picture (stage units). */
  cocked?: XY;
  /** The picture to settle into after a throw (default: the release picture). */
  after?: string;
  /** Eye line (stage y): snow piles up to just under it. */
  eyes?: number;
};

const art = (file: string) => `/images/winter/kit/${file}.webp`;
const frame = (file: string, w: number, h: number, x = 0, y = 0, s = 1): Frame => ({ src: art(file), w, h, x, y, s });

// Belt anchors are in each cutout's own pixels, before its stage scale or rotation. Keeping the
// pouch inside the frame means even Dylan's upside-down poses follow his hips through the flip.
const bags: Record<string, readonly [x: number, y: number, width: number, angle: number]> = {
  [art("crew/braeden-snow")]: [233, 421, 70, 10],
  [art("crew/braeden-snow-mad")]: [211, 424, 67, 9],
  [art("pop/braeden-throw-windup")]: [126, 318, 65, 12],
  [art("crew/braeden-throw-release")]: [141, 332, 68, 15],
  [art("pop/braeden-wave")]: [111, 309, 64, 9],
  [art("crew/kalista-throw-windup")]: [236, 293, 60, -15],
  [art("crew/kalista-throw-release")]: [221, 290, 60, -10],
  [art("pop/kalista-wave")]: [82, 290, 48, 5],
  [art("crew/dylan-throw-windup")]: [125, 297, 61, 9],
  [art("crew/dylan-throw-release")]: [115, 305, 68, 14],
  [art("pop/dylan-wave")]: [102, 296, 62, 6],
  [art("crew/medical-director-throw-windup")]: [206, 310, 61, -10],
  [art("crew/medical-director-throw-release")]: [92, 324, 66, 12],
  [art("pop/medical-director-wave")]: [96, 321, 63, 6],
  [art("pop/braeden-serenade-1")]: [78, 314, 65, 5],
  [art("pop/braeden-serenade-2")]: [91, 326, 53, 7],
  [art("pop/braeden-serenade-3")]: [76, 344, 51, 5],
  [art("pop/braeden-serenade-4")]: [94, 343, 49, -8],
  [art("pop/dylan-flip-wave")]: [94, 295, 68, 6],
  [art("pop/dylan-flip-1")]: [94, 235, 62, 18],
  [art("pop/dylan-flip-2")]: [130, 323, 65, 8],
  [art("pop/dylan-flip-3")]: [26, 180, 53, 167],
  [art("pop/dylan-flip-4")]: [132, 272, 62, 163],
  [art("pop/dylan-flip-5")]: [135, 330, 66, 8],
};

export function FieldBag({ pose }: { pose: Frame }) {
  const bag = bags[pose.src];
  if (!bag) return null;
  const [x, y, width, angle] = bag;
  return <MedicPouch x={x} y={y} width={width} angle={angle} />;
}

// The crew's kit poses. Snow poses are 560 px tall, standing poses 620 px; the standing throw poses
// are drawn 172% of the box tall so the head matches the snow pose (the drift hides the legs). The
// wave pose is lined up head-to-head with the windup (its width, scale, and offset in windup px).
// The truck medics in the village (WinterTruckMedics) use the same rig.
export const crewNames: Record<Crew, string> = { kalista: "Kalista", braeden: "Braeden", dylan: "Dylan", "medical-director": "Dr. Hsu" };
// `held`: the snowball painted into the wind-up's raised hand (centre and radius, wind-up px), so the
// ball that leaves the release hand starts at that size. `palm`: the throwing hand's palm in the snow
// pose (snow px), where the ball rests as they burst out of the drift. (Dr. Hsu's snow pose had a
// snowball painted in his other hand, so it switched hands at the wind-up; pop/ has the pose with
// that hand open instead, both hands up in surprise, and his ball starts on the throwing palm too.)
const crewArt: Record<Crew, { snow: number; mad: number; windup: number; release: number; wave: readonly [number, number, number, number]; palm: XY; held: readonly [number, number, number]; face: XY; ball: XY }> = {
  kalista: { snow: 557, mad: 540, windup: 449, release: 434, wave: [238, 1.057, 31, 0], palm: [68, 110], held: [27, 66, 18.5], face: [.5, .25], ball: [.929, .225] },
  braeden: { snow: 626, mad: 567, windup: 404, release: 500, wave: [269, 1.061, 15, 2.5], palm: [85, 123], held: [76.5, 52, 24], face: [.47, .22], ball: [.931, .147] },
  dylan: { snow: 563, mad: 532, windup: 380, release: 449, wave: [265, 1.102, -12, 0], palm: [68, 129], held: [26.5, 75.5, 18.5], face: [.49, .22], ball: [.941, .212] },
  "medical-director": { snow: 530, mad: 508, windup: 330, release: 432, wave: [269, 1.02, -20.6, 0], palm: [79, 214], held: [47, 73.5, 19.3], face: [.46, .27], ball: [.923, .396] },
};
export function crewRig(person: Crew): Rig {
  const a = crewArt[person], W = a.snow, H = 560, k = 1.72 * H / 620, top = -.02 * H;
  const left = (width: number) => (W - width * k) / 2;
  const [waveW, waveScale, waveX, waveY] = a.wave;
  // Braeden's wind-up snowball lost its top to the cut-out; pop/ has it painted whole again.
  const windup = person === "braeden" ? "pop/braeden-throw-windup" : `crew/${person}-throw-windup`;
  return {
    W, H, visible: .86,
    frames: {
      boo: frame(person === "medical-director" ? "pop/medical-director-snow-open" : `crew/${person}-snow`, W, H),
      mad: frame(`crew/${person}-snow-mad`, a.mad, H, (W - a.mad) / 2),
      windup: frame(windup, a.windup, 620, left(a.windup), top, k),
      release: frame(`crew/${person}-throw-release`, a.release, 620, left(a.release), top, k),
      wave: frame(`pop/${person}-wave`, waveW, 619, left(a.windup) + waveX * k, top + waveY * k, k * waveScale),
    },
    faces: [[a.face[0] * W, a.face[1] * H]], head: [a.face[0] * W, 0],
    hand: a.palm,
    ball: [left(a.release) + a.ball[0] * a.release * k, top + a.ball[1] * 620 * k],
    ballR: a.held[2] * k, cocked: [left(a.windup) + a.held[0] * k, top + a.held[1] * k],
  };
}

// Folder 07 portraits for the peek: excited, scared and nauseous are lined up on the hat (width,
// height, scale, x, y against the excited picture). "Hello" (a wave from further back) is scaled so
// its head matches too, so the wave turns straight into the grin without the head jumping.
type Placed = readonly [number, number, number, number, number];
/** A thrower's wind-up: the snowball held up in the raised hand (centre x, y and radius, picture px). */
type Held = readonly [number, number, number];
// The crew's wind-up for a peek is their "hello" wave with the open hand swapped for one holding a
// snowball (pop/<name>-windup, same size and placement as hello); the wave itself is the release.
// Braeden's hello is his guitar, so he only peeks.
const peekArt: Record<Crew, { excited: XY; scared: Placed; nauseous: Placed; hello: Placed; face: XY; held?: Held }> = {
  kalista: { excited: [425, 627], scared: [425, 629, 1, -4.3, 0], nauseous: [427, 625, .975, 12.8, -4.3], hello: [393, 474, 1.4, -128.4, 1.2], face: [.4, .38], held: [77.7, 81.5, 29.6] },
  braeden: { excited: [416, 500], scared: [416, 496, 1, 0, 0], nauseous: [415, 497, 1.002, 0, 0], hello: [550, 538, 1.12, -18.9, 6.8], face: [.55, .42] },
  dylan: { excited: [419, 585], scared: [420, 583, 1.018, -25.1, 0], nauseous: [422, 590, .993, 21, 0], hello: [487, 507, 1.53, -182.5, 4], face: [.54, .38], held: [54.2, 188.7, 34.6] },
  "medical-director": { excited: [396, 634], scared: [395, 634, .993, 0, 0], nauseous: [402, 635, 1.005, 0, 0], hello: [428, 537, 1.74, -214.4, 9.5], face: [.52, .52], held: [66.2, 192.6, 35.1] },
};
// Audrey and Debbie: busts cut from their pop-up videos (one smiling picture for every moment), plus
// a wave from the same videos for their throw: `pitch` is that wave's size and offset against the
// bust (lined up on the face). Every guest's wind-up holds a snowball up in the waving hand.
const guestNames: Record<Guest, string> = { audrey: "Audrey", debbie: "Debbie", mylie: "Mylie", gabby: "Gabby" };
const guestArt: Record<Guest, { size: XY; face: XY; held: Held; pitch?: readonly [number, number, number, number]; eyes?: number }> = {
  audrey: { size: [359, 498], face: [.5, .3], held: [109.2, 214.6, 35.1], pitch: [394, 500, -34, -9] },
  debbie: { size: [407, 502], face: [.47, .3], held: [109.4, 194.2, 33.3], pitch: [427, 501, -37, -7] },
  mylie: { size: [371, 500], face: [.55, .24], held: [81.6, 181.3, 38.1], eyes: 110 },
  gabby: { size: [380, 501], face: [.5, .3], held: [62.1, 151.8, 26.6], eyes: 150 },
};
export const isGuest = (person: Person): person is Guest => person === "audrey" || person === "debbie" || person === "mylie" || person === "gabby";
/** Snow heaps up on these two when they're hit (and buries them to the eyes on the last hit). */
export const snowedIn = (person: Person) => person === "mylie" || person === "gabby";
function peekRig(person: Crew | Guest): Rig {
  if (isGuest(person)) {
    const { size: [W, H], face, held: [bx, by, br], pitch, eyes } = guestArt[person];
    const pose = (name: string) => frame(`pop/${person}-${name}`, W, H);
    const [pw, ph, px, py] = pitch ?? [W, H, 0, 0];
    // The wind-up, and the follow-through just after the snowball leaves the hand (the same picture as
    // her throw, the arm swung forward and down across her (Mylie, Gabby) or the open palm thrust at
    // the viewer (Audrey, Debbie)); then she settles into her wave.
    const throwing = { windup: frame(`pop/${person}-windup`, pw, ph, px, py), follow: frame(`pop/${person}-follow`, pw, ph, px, py) };
    const ball: XY = [px + bx, py + by];
    const base = { W, H, faces: [[face[0] * W, face[1] * H]] as XY[], head: [face[0] * W, H * .02] as XY, ball, cocked: ball, ballR: br, eyes };
    if (person === "gabby") {
      // Gabby (her pose stills, cut to the upper body): a wave, a scratch of the head, hands on hips,
      // and, snowed under, arms folded in a snowbank (lined up on her glasses).
      return {
        ...base, visible: .74,
        frames: { hello: pose("happy"), excited: pose("scratch"), scared: pose("sad"), nauseous: pose("mad"), ...throwing, throw: pose("happy"), buried: frame("pop/gabby-buried", 611, 554, -129, -10) },
      };
    }
    if (person === "mylie") {
      // Mylie (cut from her pop-up clip, one shared box): she waves hello and smiles; with a snowball
      // coming (and the snow piling up on her) she winces, eyes squeezed shut and a hand up.
      return {
        ...base, visible: .74,
        frames: { hello: pose("wave"), excited: pose("smile"), scared: pose("wince"), nauseous: pose("smile"), ...throwing, throw: pose("wave") },
      };
    }
    const bust = pose("excited");
    return {
      ...base, visible: .72,
      frames: { hello: bust, excited: bust, scared: bust, nauseous: bust, ...throwing, throw: frame(`pop/${person}-throw`, pw, ph, px, py) },
    };
  }
  const p = peekArt[person], [W, H] = p.excited;
  const placed = (pose: string, [w, h, s, x, y]: Placed) => frame(`pop/${person}-${pose}`, w, h, x, y, s);
  const [, , hs, hx, hy] = p.hello;
  return {
    W, H, visible: .68,
    frames: {
      hello: placed("hello", p.hello), excited: frame(`pop/${person}-excited`, W, H), scared: placed("scared", p.scared), nauseous: placed("nauseous", p.nauseous),
      ...(p.held ? { windup: placed("windup", p.hello), throw: placed("hello", p.hello) } : {}),
    },
    faces: [[p.face[0] * W, p.face[1] * H]], head: [p.face[0] * W, H * .04],
    ...(p.held ? { ball: [hx + p.held[0] * hs, hy + p.held[1] * hs] as XY, cocked: [hx + p.held[0] * hs, hy + p.held[1] * hs] as XY, ballR: p.held[2] * hs, after: "excited" } : {}),
  };
}

// Braeden's mariachi flip-book, lined up on the sombrero with his boots on the ground line.
const serenadeRig: Rig = {
  W: 410, H: 650, ground: 640, visible: 1,
  frames: {
    s1: frame("pop/braeden-serenade-1", 261, 632, 70, 11), s2: frame("pop/braeden-serenade-2", 365, 608, 4, 35),
    s3: frame("pop/braeden-serenade-3", 292, 635, 90.5, 8), s4: frame("pop/braeden-serenade-4", 317, 625, 83.5, 18),
  },
  faces: [[212, 132]], head: [215, 6], mouth: [208, 300],
};
// Ground poses share a boot line. The three airborne poses share the same mass centre
// (198, 334) on the 360 × 650 stage. The inverted pictures turn about their own centres
// in the stylesheet, so the belt and bag travel with the torso throughout the turn.
const flipRig: Rig = {
  W: 360, H: 650, ground: 640, visible: 1,
  frames: {
    f0: frame("pop/dylan-flip-wave", 274, 624, 55, 18),
    f1: frame("pop/dylan-flip-1", 284, 497, 32, 145), f2: frame("pop/dylan-flip-2", 254, 632, 44, 14),
    f3: frame("pop/dylan-flip-3", 206, 396, 89, 143), f4: frame("pop/dylan-flip-4", 323, 545, 27, 37),
    f5: frame("pop/dylan-flip-5", 317, 612, 21.5, 30),
  },
  faces: [[182, 150]], head: [180, 26],
};
// The caroler girls (cartoon cut-outs). Trio faces run left to right: little, curly, straight. The
// solo carolers hold their hymnals in both mittens, so they never throw (a hit gets a huff and they
// sing on); the little one in the trio waves with her arm up, so she throws for all three: her
// forearm is cut out of the picture and turns about the elbow, the snowball in her mitten.
const carolerRigs: Record<"curlyFull" | "curlyHalf" | "straightHalf" | "trioFull" | "trioHalf", Rig> = {
  curlyFull: { W: 315, H: 760, ground: 757, visible: 1, frames: { sing: frame("pop/caroler-curly", 315, 760) }, faces: [[132, 57]], mouth: [140, 78], head: [138, 10] },
  curlyHalf: { W: 365, H: 640, visible: .8, frames: { sing: frame("pop/caroler-curly-half", 365, 640) }, faces: [[172, 115]], mouth: [175, 160], head: [166, 20] },
  straightHalf: { W: 389, H: 640, visible: .8, frames: { sing: frame("pop/caroler-straight-half", 389, 640) }, faces: [[214, 118]], mouth: [222, 166], head: [196, 20] },
  trioFull: {
    W: 689, H: 640, ground: 637, visible: 1, frames: { sing: frame("pop/carolers-trio-noarm", 689, 640) }, faces: [[110, 128], [324, 109], [524, 109]], mouth: [324, 130], head: [324, 30],
    arm: { src: art("pop/carolers-trio-forearm"), frame: "sing", elbow: [64, 186], palm: [32, 100], ballR: 18 },
  },
  trioHalf: {
    W: 757, H: 600, visible: .9, frames: { sing: frame("pop/carolers-trio-half-noarm", 757, 600) }, faces: [[136, 186], [371, 138], [590, 120]], mouth: [371, 164], head: [371, 40],
    arm: { src: art("pop/carolers-trio-half-forearm"), frame: "sing", elbow: [68, 214], palm: [34, 112], ballR: 19 },
  },
};

export type Casting = { kind: Kind; people: Person[]; release: () => void };
export function costume(c: Casting): { rig: Rig; edges: Edge[]; frame: string; name: string } {
  const narrow = document.documentElement.clientWidth < 700;
  const person = c.people[0] as Crew;
  switch (c.kind) {
    case "classic": return { rig: crewRig(person), edges: ["drift", "drift", "floor"], frame: "boo", name: crewNames[person] };
    case "wave": return { rig: crewRig(person), edges: ["drift", "floor"], frame: "wave", name: crewNames[person] };
    case "peek": {
      const who = c.people[0];
      if (who === "lead" || who === "partner") {
        // Peek above the belt. The snow puff and recoil animate the supplied
        // portrait on contact, without borrowing another person's throw or face.
        const portrait = frame(`joyride/${who}-stand`, 192, 520);
        const rig: Rig = {
          W: 192, H: 260, visible: .74, faces: [[96, 50]], head: [96, 8],
          frames: { hello: portrait, excited: portrait, scared: portrait },
        };
        return { rig, edges: ["floor", "corner-left", "corner-right"], frame: "excited", name: "the Millstadt officer" };
      }
      const guest = isGuest(who);
      // Mylie and Gabby lean in from the sides only.
      const edges: Edge[] = who === "mylie" || who === "gabby" ? ["corner-left", "corner-right"] : ["floor", "floor", "corner-left", "corner-right"];
      return { rig: peekRig(guest ? who : person), edges, frame: "excited", name: guest ? guestNames[who] : crewNames[person] };
    }
    case "serenade": return { rig: serenadeRig, edges: ["floor"], frame: "s1", name: "Braeden" };
    case "backflip": return { rig: flipRig, edges: ["floor"], frame: "f0", name: "Dylan" };
    case "caroler": {
      const rig = c.people[0] === "caroler-straight" ? carolerRigs.straightHalf : Math.random() < .5 ? carolerRigs.curlyFull : carolerRigs.curlyHalf;
      return { rig, edges: rig.ground ? ["floor"] : ["floor", "floor", "corner-left", "corner-right"], frame: "sing", name: "the caroler" };
    }
    case "trio": return { rig: narrow || Math.random() < .5 ? carolerRigs.trioHalf : carolerRigs.trioFull, edges: ["floor"], frame: "sing", name: "the carolers" };
  }
}

// Art is decoded before anyone appears, and each picture keeps a small alpha map so only a hit on
// the character itself (not the transparent space around it) counts.
type Mask = { w: number; h: number; alpha: Uint8Array };
const loading = new Map<string, Promise<void>>();
const masks = new Map<string, Mask | null>();
export function loadArt(src: string) {
  let pending = loading.get(src);
  if (pending) return pending;
  pending = (async () => {
    const image = new window.Image();
    image.decoding = "async";
    image.src = src;
    await image.decode();
    const w = 96, h = Math.max(8, Math.min(220, Math.round(96 * image.naturalHeight / image.naturalWidth)));
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const brush = canvas.getContext("2d", { willReadFrequently: true });
    let mask: Mask | null = null;
    try {
      if (brush) {
        brush.drawImage(image, 0, 0, w, h);
        const data = brush.getImageData(0, 0, w, h).data, alpha = new Uint8Array(w * h);
        for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
        mask = { w, h, alpha };
      }
    } catch { /* No canvas reads: the picture's box counts instead. */ }
    masks.set(src, mask);
  })().catch((error) => { loading.delete(src); throw error; });
  loading.set(src, pending);
  return pending;
}
/** Is a picture loaded with loadArt painted at (u, v), as fractions of its size? null when unknown. */
export function paintedAt(src: string, u: number, v: number) {
  const mask = masks.get(src);
  if (!mask) return null;
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return false;
  return mask.alpha[Math.floor(v * mask.h) * mask.w + Math.floor(u * mask.w)] > 70;
}
