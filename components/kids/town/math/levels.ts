import { shuffle } from "@/lib/kids/play";

export const levels = {
  teddies: [2, 3, 4, 5, 6],
  stars: [9, 8, 6, 4, 3],
  pets: [[1, 3], [4, 2], [3, 4], [3, 5], [5, 4]],
  weights: [2, 3, 5, 7, 8],
  baskets: [[1, 1], [2, 1], [2, 3], [4, 2], [4, 4]],
  bays: [[2, 1], [3, 2], [4, 1], [5, 3], [6, 6]],
  lengths: [2, 4, 3, 6, 5],
  // Each pond shows six consecutive numbers, starting at the first value.
  hops: [[0, 0, 2], [0, 1, 5], [3, 3, 8], [3, 7, 4], [5, 10, 5]],
};

export const weights = [1, 2, 3, 4];
export function sum(numbers: number[]) {
  return numbers.reduce((a, b) => a + b, 0);
}

// A suggestion may need to take off a bag first. Find the closest balanced
// set, then recommend a single move toward it, even when the scale is heavy.
export function weightHint(loaded: number[], target: number) {
  let best: number[] | undefined;
  for (let mask = 0; mask < 1 << weights.length; mask++) {
    const goal = weights.filter((_, i) => mask & (1 << i));
    if (sum(goal) !== target) continue;
    const changes = weights.filter(w => loaded.includes(w) !== goal.includes(w));
    if (!best || changes.length < best.length) best = changes;
  }
  return best?.find(w => loaded.includes(w)) ?? best?.[0];
}

export function numberChoices(answer: number, min = 0) {
  const start = Math.max(min, answer - 1);
  return shuffle([start, start + 1, start + 2]);
}
