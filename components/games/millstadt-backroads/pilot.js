import { unit, clip, curvature } from './ride.js';
export function pilot(a) {
  let desired = 38;
  for (let m = 0; m < 65; m += 3) {
    const k = Math.abs(curvature(a.s + m));
    const cap = Math.min(38, Math.sqrt(16 / Math.max(0.0001, k)));
    desired = Math.min(desired, Math.sqrt(cap * cap + 22 * Math.max(0, m - 7)));
  }
  const c = curvature(a.s + a.speed * 0.22),
    target = clip(-a.d * 0.082, -0.34, 0.34);
  return {
    gas: unit((desired - a.speed) * 0.85 + 0.45),
    brake: unit((a.speed - desired) * 0.35),
    steer: clip(
      a.grounded
        ? (a.speed * c + 3.4 * (target - a.travel) - 0.95 * (a.yaw - a.travel)) / Math.max(0.1, a.turnRate())
        : (target - a.travel) * 4,
      -1,
      1,
    ),
    trick: !a.grounded && a.air > 0.09 && a.vz > -0.9 && a.high > 1.2,
    pitch: !a.grounded && a.vz < 0 ? 0.25 : 0,
    tuck: (a.s > 68 && a.s < 89) || (a.s > 196 && a.s < 219),
    boost: a.s > 145 && a.s < 205,
  };
}
