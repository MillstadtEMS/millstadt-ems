/** Preserve the two beat-synced reveal landmarks when the Ten Eight
 * wordmark scales. Only the opening uses this timing. */
export const peaks = [967 / 1536, 1255 / 1536] as const;
export function revealAt(seconds:number, shock:number, beats:readonly number[]) {
  const [first,second] = beats;
  if (!(second > first && first > shock)) return 1;
  if (seconds <= shock) return 0.5;
  if (seconds === first) return peaks[0];
  if (seconds === second) return peaks[1];
  if (seconds <= first) return 0.5 + (peaks[0] - 0.5) * (seconds-shock)/(first-shock);
  return Math.min(1,peaks[0]+(peaks[1]-peaks[0])*(seconds-first)/(second-first));
}
