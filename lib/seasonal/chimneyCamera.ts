// Room coordinates, independent of display scale. Follow the walk, hold a wide two-shot
// through the cookie bounce, then track both actors back to the chair.
type Cues = { tSpot: number; tSnap: number; tYank: number; tDrag: number; tGone: number };
function blend(from: number, to: number, t: number) {
  const u = Math.max(0, Math.min(1, t));
  return from + (to - from) * u * u * (3 - 2 * u);
}
export function chimneyCamera(t: number, cues: Cues, width: number, actor?: number) {
  let center: number;
  if (t < cues.tSpot) {
    center = (actor ?? 0) + blend(40, 94, (t - 2200) / 1600);
  } else if (t < cues.tYank) {
    center = blend(530, 544, (t - cues.tSpot) / (cues.tSnap + 380 - cues.tSpot));
  } else if (t < cues.tDrag) {
    center = blend(544, 595, (t - cues.tYank) / 1000);
  } else if (t < cues.tGone) {
    center = actor === undefined ? 0 : actor + 54;
  } else center = 0;
  return Math.max(0, Math.min(760 - width, center - width / 2));
}
