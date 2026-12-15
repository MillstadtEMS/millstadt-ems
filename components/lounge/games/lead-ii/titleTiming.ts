/** Land the sweep on the two R peaks already printed in the supplied
 * title illustration. Fractional coordinates stay fixed under resizing.
 * Only the opening uses this mapping. */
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
