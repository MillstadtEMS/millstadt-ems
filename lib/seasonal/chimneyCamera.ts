// All coordinates are room pixels. Establish the chimney before following the
// entrance. A phone only sees about a third of the room at any one time.
type Cues = { tWalk: number; tSpot: number; tSnap: number; tYank: number; tDrag: number; tGone: number };
function blend(from: number, to: number, t: number) {
  const u = Math.max(0, Math.min(1, t));
  return from + (to - from) * u * u * (3 - 2 * u);
}
export function chimneyCamera(t: number, cues: Cues, width: number, actor?: number) {
  const half = width / 2;
  const frame = (center: number) => Math.max(0, Math.min(760 - width, center - half));
  if (t < cues.tWalk + 460) {
    return blend(frame(610), 0, (t - 3290) / (cues.tWalk + 460 - 3290));
  }
  if (t < cues.tSpot) {
    return frame((actor ?? 0) + blend(40, 94, (t - cues.tWalk - 1550) / 1600));
  }
  if (t < cues.tYank) {
    return frame(blend(530, 544, (t - cues.tSpot) / (cues.tSnap + 380 - cues.tSpot)));
  }
  if (t < cues.tDrag) return frame(blend(544, 595, (t - cues.tYank) / 1000));
  if (t >= cues.tGone || actor === undefined) return 0;
  // Ease out of the two-shot and brake before the chair, without an abrupt stop.
  const offset = frame(actor + 54);
  return offset < 48 ? offset * offset / 48 * (2 - offset / 48) : offset;
}
