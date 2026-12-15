import { JoyFace, skinTones } from "./JoyFaces";

type Pose = "idle" | "ride" | "walk" | "run" | "sit" | "point" | "pull" | "wave" | "jump" | "tuck";
type ActorProps = {
  id: number;
  step: number;
  pose: Pose;
  amount?: number;
  blink?: boolean;
  mood?: "grin" | "stern" | "shocked" | "shout";
  talk?: number;
  mirrored?: boolean;
};
type Point = readonly [number, number];
type Gesture = "fist" | "palm" | "index";

const ink = "#2a1920";
const gilt = "#ffce56";
const red = "#d52d46";
const cream = "#fff6dd";
const navy = { cloth: "#224a79", light: "#4674a3", dark: "#142e54", pants: "#1a3456" };
const black = { cloth: "#292d3a", light: "#505768", dark: "#151825", pants: "#242736" };
const tau = 2 * Math.PI;
const degree = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const at = ([x, y]: Point) => `translate(${x} ${y})`;

function bone(a: Point, b: Point) {
  const x = b[0] - a[0], y = b[1] - a[1];
  return { length: Math.hypot(x, y), transform: `${at(a)} rotate(${Math.atan2(-x, y) / degree})` };
}

// Heel strike, weight transfer, toe-off, flight and recovery. Both legs use
// the same periodic curve half a turn apart, including at negative steps.
const sprintX = [-23, -5, 20, 34, 32, 16, -5, -22];
const sprintLift = [0, 0, 1, 9, 20, 23, 14, 5];
const sprintPitch = [12, -2, -27, -53, -66, -42, -12, 7];
const bounce = [-51, -48, -53, -57, -51, -48, -53, -57];

function cycle(values: number[], phase: number) {
  const u = phase * 8 / tau;
  const i = Math.floor(u), t = u - i;
  const a = values[(i - 1) & 7], b = values[i & 7], c = values[(i + 1) & 7], d = values[(i + 2) & 7];
  return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

function Leg({ hip, ankle, pitch, knee, police, near, seated }: {
  hip: Point; ankle: Point; pitch: number; knee: Point; police: boolean; near: boolean; seated: number;
}) {
  const cloth = police ? black : navy;
  const thigh = bone(hip, knee), shin = bone(knee, ankle);
  const toe = -17 + 6 * seated;
  return (
    <g stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
      <g transform={thigh.transform}>
        <path d={`M-10 -5Q0 -10 11 -4L10 ${thigh.length}Q0 ${thigh.length + 10} -10 ${thigh.length}Z`} fill={cloth.pants} />
        <path d={`M-7 -1Q-4 ${thigh.length * .5} -6 ${thigh.length - 4}`} stroke={cloth.light} opacity=".7" fill="none" />
        {near && <path d="M-5 6L10 5 10 16Q6 19 -4 17ZM-4 9L2 12 9 9" fill={cloth.cloth} strokeWidth="1.25" />}
      </g>
      <g transform={shin.transform}>
        <path d={`M-10 0Q-9 -8 9 -3L10 ${shin.length - 4}Q4 ${shin.length + 1} -9 ${shin.length - 3}Z`} fill={cloth.pants} />
        <path d="M-7 -1L1 2 -5 5" stroke={cloth.light} fill="none" strokeWidth="1.6" />
        {!police && <path d={`M-8 ${shin.length - 12}q9 3 17 0`} fill="none" stroke="#c8e5e3" strokeWidth="3" />}
      </g>
      {seated > 0 && (
        <g transform={at(knee)} opacity={seated}>
          <path d="M-11 2Q-15 -11 -3 -12Q9 -13 11 -2L10 5" fill={cloth.pants} />
          <path d="M-8 -4Q-5 -9 5 -7" fill="none" stroke={cloth.light} strokeWidth="3.5" />
        </g>
      )}
      <g transform={`${at(ankle)} rotate(${pitch})`}>
        <path d={`M-8 -7Q-1 -5 8 -7L9 8Q-1 11 ${toe} 8Q${toe - 2} 2 -10 0Z`} fill="#272737" />
        <path d={`M${toe} 6Q-4 7 9 5L9 9Q-2 11 ${toe} 9Z`} fill="#141420" strokeWidth="1.6" />
        <path d={`M${toe + 2} 4Q${toe + 5} 1 -6 2M-8 -3L-2 -2`} stroke="#8994aa" strokeWidth="1.6" fill="none" />
        {seated > 0 && (
          <g opacity={seated}>
            <path d="M-12 1Q-13 -10 -2 -10Q9 -11 10 0V6Q9 11 -2 10Q-12 11 -12 5Z" fill="#252738" />
            <path d="M-8 -4Q-3 -8 5 -5" stroke="#96a7be" fill="none" strokeWidth="2.8" />
            <path d="M-11 2Q-1 -1 9 2M-7 4V8M-2 4V8M3 4V8" fill="none" stroke="#0e1320" />
          </g>
        )}
      </g>
    </g>
  );
}

function Insignia({ police }: { police: boolean }) {
  return police ? (
    <g strokeLinejoin="round">
      <path d="M0 -10L2.9 -3.2 10 -3 4.6 1.9 6.5 9 0 5 -6.5 9 -4.6 1.9 -10 -3 -2.9 -3.2Z" fill={gilt} stroke={ink} strokeWidth="1.6" />
      <circle r="3" fill="#f3a72b" stroke="#fff3b0" strokeWidth="1.5" />
    </g>
  ) : (
    <g strokeLinecap="butt">
      <path d="M0 -8V8M-7 -4L7 4M-7 4L7 -4" stroke={cream} strokeWidth="5" />
      <path d="M0 -5V5" stroke="#2c76af" strokeWidth="1.8" />
    </g>
  );
}

function Uniform({ police, mirrored }: { police: boolean; mirrored: boolean }) {
  const cloth = police ? black : navy;
  const badge = police ? "POLICE" : "EMS";
  return (
    <g stroke={ink} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-24 -4Q-28 7 -19 11L-3 11 0 6 6 11 21 10Q26 5 24 -4Z" fill={cloth.dark} />
      <path d="M-25 -3Q-27 -17 -27 -35Q-30 -56 -18 -59Q-3 -64 16 -59Q27 -57 27 -39L25 -15 27 -4Q5 2 -25 -3Z" fill={cloth.cloth} />
      <path d="M-25 -14L-9 -10 -18 -16Q5 -11 15 -24L21 -46Q26 -40 24 -27L23 -12 14 -9 24 -8 23 -4Q0 0 -24 -4Z" fill={cloth.dark} stroke="none" />
      <path d="M-23 -35Q-23 -52 -16 -54M-21 -19L-22 -23M12 -53Q21 -51 21 -43" fill="none" stroke={cloth.light} strokeWidth="3.2" />
      <path d="M-4 -46V-6M-21 -29V-19L-14 -16 -7 -19V-29M3 -29V-19L10 -16 18 -19V-29" strokeWidth="1.5" stroke={cloth.dark} fill="none" />
      <path d="M-21 -29L-15 -26 -8 -29M3 -29L10 -26 17 -29" strokeWidth="1.6" stroke={cloth.light} fill="none" />
      <path d="M-19 -43H-7V-39H-19Z" fill={police ? gilt : "#cfe6ee"} strokeWidth="1" />
      <path d="M-23 -37H-4V-29H-23Z" fill={cloth.dark} strokeWidth="1" />
      <text transform={mirrored ? "translate(-27 0) scale(-1 1)" : undefined} x="-13.5" y="-30.5" textAnchor="middle" textLength="17" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, sans-serif" fontSize="7.5" fontWeight="900" fill={cream} stroke="none">{badge}</text>
      <g transform="translate(9 -37) scale(.91)"><Insignia police={police} /></g>
      <path d="M-10 -59L-4 -48 5 -59Z" fill={cream} strokeWidth="1.5" />
      <path d="M-14 -61L-21 -57 -15 -46 -5 -51 -4 -44 11 -50 14 -58 7 -60 -4 -52Z" fill={cloth.light} strokeWidth="1.7" />
      {!police && (
        <g>
          <path d="M-15 -61L-4 -53 9 -61" fill="none" stroke={red} strokeWidth="5" />
          <path d="M-11 -60L-13 -57M-5 -55L-7 -52M5 -60L7 -57" fill="none" stroke={cream} strokeWidth="2.6" />
          <path d="M9 -50L5 -54 5 -58 11 -56 13 -52 17 -57 21 -56 18 -50 12 -49Z" fill="#4caa6a" strokeWidth="1.4" />
          <circle cx="12" cy="-50" r="3" fill="#ec3345" strokeWidth="1.3" />
        </g>
      )}
      <path d="M-26 -10Q0 -6 26 -10L26 0Q2 4 -26 0Z" fill="#1a1c2a" />
      <path d="M-26 -8L-12 -6M5 -6L22 -8" stroke="#5c6270" fill="none" strokeWidth="1.5" />
      <rect x="-11" y="-8" width="14" height="10" rx="2" fill={police ? gilt : "#cbd7de"} strokeWidth="1.8" />
      <path d="M-7 -3H0" stroke={cloth.dark} />
      <path d="M10 -10L23 -11 24 2 11 3Z" fill={cloth.dark} strokeWidth="1.8" />
      <path d="M12 -7L22 -8" stroke={cloth.light} strokeWidth="1.7" />
      <circle cx="17" cy="-4" r="1.3" fill={cream} stroke="none" />
    </g>
  );
}

function Hand({ point, gesture, flip, skin, tilt }: {
  point: Point; gesture: Gesture; flip: boolean; skin: string; tilt: number;
}) {
  return (
    <g transform={`${at(point)} rotate(${tilt}) scale(${flip ? -1 : 1} 1)`} fill={skin} stroke={ink} strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
      {gesture === "index" ? (
        <>
          <path d="M7 -4Q0 -10 -5 -4L-7 -1 -17 2C-21 3 -20 8 -15 7L-7 6Q-6 10 -1 9L6 5Q10 2 7 -4Z" />
          <path d="M-7 6L-2 4M-5 1Q-1 -2 2 0" fill="none" strokeWidth="1.5" />
        </>
      ) : gesture === "palm" ? (
        <>
          <path d="M-5 6Q-9 2 -9 -5L-12 -11Q-12 -15 -8 -14L-5 -9 -6 -18Q-4 -22 -1 -18L1 -10 3 -17Q7 -20 8 -15L7 -6 10 -10Q15 -12 14 -7L10 1Q5 11 -5 6Z" />
          <path d="M-4 -4Q1 -6 5 -2M-3 3Q1 5 4 2" strokeWidth="1.5" opacity=".54" fill="none" />
        </>
      ) : (
        <>
          <path d="M4 -7Q-1 -11 -5 -7Q-10 -5 -8 1Q-10 6 -3 8Q4 10 8 4L8 -1Q7 -6 4 -7Z" />
          <path d="M-8 -1Q-1 -5 3 -2Q4 2 -2 3M-5 6L-3 4" strokeWidth="1.6" fill="none" />
        </>
      )}
    </g>
  );
}

function Arm({ shoulder, elbow, wrist, police, near, skin }: {
  shoulder: Point; elbow: Point; wrist: Point; police: boolean; near: boolean; skin: string;
}) {
  const upper = bone(shoulder, elbow);
  const cuff = Math.min(22, Math.max(13, upper.length - 4));
  const cloth = police ? black : navy;
  const contour = `M${shoulder.join(" ")}L${elbow.join(" ")} ${wrist.join(" ")}`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={contour} stroke={ink} strokeWidth="17" fill="none" />
      <path d={contour} stroke={skin} strokeWidth="12.5" fill="none" />
      <path d={contour} transform="translate(1.3 2.6)" stroke="#863c37" opacity=".34" strokeWidth="5" fill="none" />
      <g transform={upper.transform}>
        <path d={`M-10 0C-10 -13 9 -13 10 -1L11 ${cuff}Q0 ${cuff + 4} -11 ${cuff}Z`} stroke={ink} strokeWidth="2.2" fill={cloth.cloth} />
        <path d={`M5 -5Q6 6 1 ${cuff}L9 ${cuff - 1} 8 0Z`} fill={cloth.dark} stroke="none" />
        <path d="M-7 1Q-6 -6 2 -6" stroke={cloth.light} strokeWidth="2.6" fill="none" />
        <path d={`M-9 ${cuff - 3}q9 3 18 0`} stroke={police ? gilt : red} strokeWidth="3.4" fill="none" />
        {!police && <path d={`M-9 ${cuff - 5}q9 3 18 0`} stroke={cream} strokeWidth="1.9" fill="none" />}
        {near && (
          <g transform={`translate(0 ${(cuff - 6) / 2}) scale(.82)`}>
            <path d="M-9 -7Q0 -12 9 -7V1Q8 7 0 10Q-8 7 -9 1Z" stroke={police ? gilt : cream} strokeWidth="1.8" fill={police ? "#141f37" : "#1169af"} />
            <g transform="scale(.72)"><Insignia police={police} /></g>
          </g>
        )}
      </g>
    </g>
  );
}

// Ground is y=0. All joints are in actor space so a planted boot and an
// outstretched hand can stay put while the chest moves independently.
export function JoyActor({ id, step, pose, amount = 1, blink = false, mood = "grin", talk = 0, mirrored = false }: ActorProps) {
  const t = Math.max(0, Math.min(1, amount));
  const police = id === 0, skin = skinTones[id] ?? skinTones[0];
  const seated = pose === "sit" ? t : 0;
  const tuck = pose === "tuck" ? t : 0;
  const compression = 1 - .17 * tuck - .08 * seated;
  const spring = Math.sin(step + id * 1.37);
  const stride = Math.sin(step);
  const flutter = Math.sin(2 * step + id * .85);
  const swagger = [1, 1.13, .93, 1.04, .83, 1.18, .97][id] ?? 1;
  let angle = 0, height = -55, nod = 0, sway = 0;
  switch (pose) {
    case "walk":
      height = -53 - 2.5 * stride * stride;
      angle = -4 + 2 * stride;
      sway = 1.3 * flutter;
      nod = 3 * Math.cos(step);
      break;
    case "run":
      height = cycle(bounce, step);
      angle = -13 * swagger + 2.5 * flutter;
      sway = 1.7 * spring;
      nod = 4 * Math.cos(2 * step - .65);
      break;
    case "sit":
      height = -38;
      angle = -10 + 2 * spring;
      nod = -3 + spring * 2;
      break;
    case "tuck":
      // Curl the neck toward the knees as the hips swing round the flip axis.
      height = -58;
      angle = -39;
      sway = 34;
      nod = -28;
      break;
    case "pull":
      height = -51 + 1.5 * flutter;
      angle = 8 + 2 * stride;
      sway = 2 * stride;
      nod = -5 + 2 * flutter;
      break;
    case "point":
      angle = -5 + stride;
      nod = -6 + spring;
      break;
    case "jump":
      height = -64 - 2 * spring;
      angle = 6 * spring;
      nod = 5 * flutter;
      break;
    case "wave":
    case "ride":
      angle = spring * 4;
      height = pose === "ride" ? -54 - 3 * flutter : -55 + spring;
      nod = 4 * flutter;
      break;
    default:
      height += .7 * spring;
      angle = .85 * spring;
      nod = 1.8 * spring;
  }
  angle *= t;
  height = mix(-55, height, t);
  sway *= t;
  const c = Math.cos(angle * degree), s = Math.sin(angle * degree);
  const torso = (x: number, y: number): Point => [sway + c * x - s * y * compression, height + s * x + c * y * compression];

  function leg(near: boolean) {
    const side = near ? 1 : -1;
    const phase = step + (near ? 0 : Math.PI);
    const hip: Point = [sway + side * 10 - tuck * 13, height + 1];
    let x = 13 * side, lift = 0, pitch = 0;
    if (pose === "walk") {
      x = side * 7 - 19 * Math.cos(phase);
      lift = 12 * Math.pow(Math.max(0, -Math.sin(phase)), 1.4);
      pitch = -4 + 12 * Math.cos(phase);
    } else if (pose === "run") {
      x = side * 6 + cycle(sprintX, phase) * (.65 + .35 * swagger);
      lift = Math.max(0, cycle(sprintLift, phase));
      pitch = cycle(sprintPitch, phase);
    } else if (pose === "sit") {
      x = side * 16 - 24;
    } else if (pose === "pull") {
      x = side * 23;
    } else if (pose === "jump") {
      x = near ? 25 : -24;
      lift = near ? 25 - spring * 3 : 13 + spring * 4;
      pitch = near ? -38 : 14;
    }
    x = mix(side * 13, x, t);
    pitch *= t;
    const sin = Math.sin(pitch * degree);
    // Transfer weight from heel to toe without pushing the soles below the ground.
    const sole = 10 * Math.cos(pitch * degree) + Math.max(9 * sin, -17 * sin);
    const ankle = blend([x, -sole - lift * t], [near ? 0 : -24, near ? -55 : -52], tuck);
    pitch = mix(pitch, 28, tuck);
    const dx = x - hip[0], dy = ankle[1] - hip[1];
    const span = Math.max(1, Math.hypot(dx, dy));
    const bend = Math.sqrt(Math.max(0, 22.5 ** 2 - .25 * span ** 2)) / span;
    const baseKnee: Point = [hip[0] + dx / 2 - dy * bend, hip[1] + dy / 2 + dx * bend];
    const knee = blend(blend(baseKnee, [side * 17 - 24, -36], seated),
      [near ? 7 : -15, near ? -80 : -79], tuck);
    return <Leg {...{ hip, knee, ankle, pitch, police, near, seated }} />;
  }

  function arm(near: boolean) {
    const side = near ? 1 : -1;
    const shoulder = torso(21 * side, -51);
    const [x, y] = shoulder;
    const relaxed: Point = [x + side * 7, y + 43];
    const hinge: Point = [x + side * 12, y + 21];
    let joint: Point = hinge, hand: Point = relaxed;
    let gesture: Gesture = "fist", tilt = 0;
    const swing = side * Math.cos(step - .18);
    const flourish = side * Math.sin(2 * step + id);
    const arc = 4 * t * (1 - t);
    if (pose === "walk") {
      joint = [x + side * 6 + swing * 10 + 4, y + 21];
      hand = [x + side * 5 + swing * 24 * swagger, y + 43 - 8 * swing ** 2];
      tilt = swing * -25;
    } else if (pose === "run") {
      joint = [x + 12 + swing * 16, y + 21 - 10 * swing];
      hand = [x + swing * 31 * swagger - 3, y + 10 + 11 * swing + 4 * flutter];
      tilt = -35 * swing;
    } else if (pose === "sit") {
      joint = [x + side * 9, y + 25];
      hand = [near ? 1 : -34, -45 + 1.4 * spring];
    } else if (pose === "tuck") {
      joint = near ? [28, -77] : [-28, -66];
      hand = near ? [6, -70] : [-19, -67];
    } else if (pose === "pull") {
      joint = near ? [x + 23, y + 14] : [-43, -96 + 2 * stride];
      hand = near ? [x + 11, y + 36] : [-74, -108];
      tilt = near ? -22 : 0;
    } else if (pose === "point") {
      joint = near ? [x + 19, y + 19] : [-49, -94];
      hand = near ? [x + 5, y + 38] : [-70, -84];
      if (!near && t > .48) gesture = "index";
    } else if (pose === "jump" || pose === "ride" || (pose === "wave" && !near)) {
      joint = [x + side * 22, y - 8 - 3 * flutter];
      hand = [x + side * (34 + 7 * flourish), y - 33 + 4 * spring];
      tilt = side * 17 + 19 * flourish;
      if (t > .35) gesture = "palm";
    } else if (pose === "wave") {
      joint = [x + 18, y + 17];
      hand = [x + 4, y + 37];
    } else {
      hand = [relaxed[0] + 1.5 * spring, relaxed[1] + flutter];
    }
    const raised = pose === "jump" || pose === "ride" || (!near && ["wave", "pull", "point"].includes(pose));
    const mid = blend(hinge, joint, t);
    const end = blend(relaxed, hand, t);
    const elbow: Point = [mid[0] + (raised ? 8 * side * arc : 0), mid[1]];
    const wrist: Point = [end[0] + (raised ? 23 * side * arc : 0), end[1]];
    return {
      sleeve: <Arm {...{ shoulder, elbow, wrist, police, near, skin }} />,
      hand: <Hand point={wrist} gesture={gesture} flip={near} skin={skin} tilt={tilt * t} />,
    };
  }

  const far = arm(false), near = arm(true);
  const legs = <>{leg(false)}{leg(true)}</>;
  const fold = tuck > .32;
  return (
    <g data-joy-actor={id}>
      {far.sleeve}
      {!fold && far.hand}
      {!fold && legs}
      <g transform={`translate(${sway} ${height}) rotate(${angle}) scale(1 ${compression})`}>
        <path d="M-12 -78H9V-56Q-3 -47 -12 -56Z" fill={skin} stroke={ink} strokeWidth="2.3" />
        <path d="M-11 -70H8V-59Q-3 -55 -11 -59Z" fill="#8d4238" opacity=".45" />
        <Uniform police={police} mirrored={mirrored} />
      </g>
      {fold && legs}
      {near.sleeve}
      <g transform={`${at(torso(-3, -65))} rotate(${.42 * angle + nod * t})`}>
        <JoyFace {...{ id, blink, mood, talk, mirrored }} />
      </g>
      {fold && far.hand}
      {near.hand}
    </g>
  );
}
