export function shuffle<T>(source: readonly T[]): T[] {
  const items = [...source];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// A random shuffle alone can still make the first button correct every
// time. Spread correct answers across all three positions in each game.
export function deal<T extends {answer: string; others: [string, string]}>(rounds: T[]) {
  const positions = shuffle([0, 1, 2]);
  const slots = shuffle(rounds.map((_, i) => positions[i % 3]));
  return rounds.map((round, i) => {
    const options = shuffle(round.others);
    options.splice(slots[i], 0, round.answer);
    return { ...round, options };
  });
}
