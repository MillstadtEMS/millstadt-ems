import type { SkaterId } from "./simulation";

type Point = readonly [number, number];
type Joint = { pivot: Point; mask: string };
export type Rig = {
  blade: Point;
  thigh: string;
  free: Joint;
  knee: Joint;
  ankle: Joint;
  hip: Joint;
};
export type Bend = Record<"free" | "knee" | "ankle" | "hip", number>;

// Coordinates in the two original paintings. Cut through the dark folds of the
// trousers, leaving an overlap around each pivot. The boot moves with the shin
// and can then roll onto its own edge. The kit belongs to the upper body.
export const rigs: Partial<Record<SkaterId, Rig>> = {
  dylan: {
    blade: [89, 365],
    thigh: "M46 157 L155 177 V245 L111 252 L80 229 L46 201 Z",
    free: { pivot: [90, 206], mask: "M45 187 L93 194 L112 230 L86 262 L65 282 L40 317 H0 V224 H44 Z" },
    knee: { pivot: [115, 235], mask: "M91 231 L126 213 L154 214 V308 L88 321 L65 314 V293 L78 277 L92 248 Z" },
    ankle: { pivot: [82, 315], mask: "M66 307 L104 312 L122 330 V367 H40 V330 Z" },
    hip: { pivot: [100, 181], mask: "M0 0 H236 V225 H162 L150 202 L47 179 H0 Z" },
  },
  speed: {
    blade: [182, 381],
    thigh: "M136 161 L210 179 Q220 197 227 206 L255 233 V241 L216 253 L155 212 L121 206 Z",
    free: { pivot: [165, 200], mask: "M108 172 L157 174 L197 224 L172 258 L112 313 L36 332 H0 V210 H106 Z" },
    knee: { pivot: [220, 237], mask: "M194 234 Q220 213 238 215 L265 225 V315 L179 334 L152 321 L154 305 L177 269 Z" },
    ankle: { pivot: [170, 322], mask: "M157 314 L194 323 L228 343 V383 H117 V346 Z" },
    hip: { pivot: [181, 184], mask: "M0 0 H382 V203 H253 Q230 208 213 201 L111 176 H0 Z" },
  },
};

export const straight: Bend = { knee: 0, ankle: 0, free: 0, hip: 0 };

// Rotate the painted contact point through the ankle and knee in the same
// order as the nested SVG groups. This lets the hips sink while a blade stays
// planted, instead of shrinking the skater or pushing a boot through the ice.
function rotate(point: Point, pivot: Point, degrees: number): Point {
  const a = degrees * Math.PI / 180;
  const x = point[0] - pivot[0], y = point[1] - pivot[1];
  return [pivot[0] + x * Math.cos(a) - y * Math.sin(a), pivot[1] + x * Math.sin(a) + y * Math.cos(a)];
}

export function bladePoint(rig: Rig, bend: Bend) {
  const boot = rotate(rig.blade, rig.ankle.pivot, bend.ankle);
  return rotate(boot, rig.knee.pivot, bend.knee);
}
