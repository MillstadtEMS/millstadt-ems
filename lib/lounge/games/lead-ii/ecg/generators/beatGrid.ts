/**
 * Seekable schedules. Use an absolute beat index rather than integrating the
 * entire session, or resetting the clock at a window boundary. One second
 * of context includes the tails of complexes straddling either boundary.
 */
interface Slot { index: number; time: number }

/** A repeating group may advance (early beat) or delay (pause, run)
 * the sinus clock once per group. firstShift is the first adjusted slot.
 */
export function slotsInWindow(
  start: number, end: number, rr: number,
  period = 1, shift = 0, firstShift = period,
): Slot[] {
  const duration = period * rr + shift;
  const slots: Slot[] = [];
  const firstGroup = Math.max(0, Math.floor((start - 1) / duration) - 1);
  for (let index = firstGroup * period; ; index++) {
    const changes = Math.max(0, Math.floor((index + period - firstShift) / period));
    const time = index * rr + changes * shift;
    if (!(time < end + 1)) break;
    if (time >= start - 1) slots.push({ index, time });
  }
  return slots;
}

/**
 * Store one finite sequence of irregular intervals, including the interval
 * across the wrap. A lookup costs O(log N + visible beats), regardless of
 * elapsed time. Intervals are expressed as multiples of the base RR.
 */
export function irregularGrid(interval: (index: number) => number, normalizeMean = false) {
  const offsets = new Float64Array(512);
  let duration = 0;
  for (let i = 0; i < offsets.length; i++) {
    offsets[i] = duration;
    duration += interval(i);
  }

  // A finite train of random RR multipliers can drift away from the
  // requested mean. Normalize the entire loop once, preserving variability
  // and reproducibility. Never rescale an integer flutter conduction ratio.
  if (normalizeMean) {
    const factor = offsets.length / duration;
    for (let i = 1; i < offsets.length; i++) offsets[i] *= factor;
    duration = offsets.length;
  }
  return (start: number, end: number, rr: number): Slot[] => {
    const from = Math.max(0, (start - 1) / rr);
    let cycle = Math.floor(from / duration);
    const local = from - cycle * duration;
    let lo = 0, hi = offsets.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (offsets[mid] < local) lo = mid + 1;
      else hi = mid;
    }

    const slots: Slot[] = [];
    for (let index = lo; ; index++) {
      if (index === offsets.length) {
        index = 0;
        cycle++;
      }
      const time = (cycle * duration + offsets[index]!) * rr;
      if (!(time < end + 1)) break;
      slots.push({ index, time });
    }
    return slots;
  };
}
