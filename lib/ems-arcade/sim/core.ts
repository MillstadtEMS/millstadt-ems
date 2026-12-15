export const HZ = 120;
export type Tap = { step: number; side: -1 | 1; input: "touch" | "key" };

export function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}
