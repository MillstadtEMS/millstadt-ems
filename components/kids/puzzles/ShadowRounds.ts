import { gear, type Gear } from "../../../lib/kids/gear";
import { deal, shuffle } from "../../../lib/kids/play";

export type PictureRound = {
  answer: Gear;
  choices: Gear[];
  tray: Gear[];
  angle: number;
};

const tilts = [0, 0, 18, -32, 50];

// Separate the three similar boxy shapes until the player knows how to match.
const boxy = new Set(["monitor", "bag", "list"]);

export function pictureRounds(mode: "shadow" | "missing"): PictureRound[] {
  const items = shuffle(gear);
  const targets = mode === "shadow"
    ? [...items.filter(item => !boxy.has(item.id)).slice(0, 3), ...items.filter(item => boxy.has(item.id)).slice(0, 2)]
    : items.slice(0, tilts.length);

  const rounds = targets.map((answer, i) => {
    const pool = shuffle(gear.filter(item => item !== answer));
    const decoys = mode === "shadow" && boxy.has(answer.id)
      ? pool.filter(item => boxy.has(item.id))
      : pool.slice(0, 2);
    // A tray decoy should never be visible on the tray. Otherwise players
    // could find the answer by elimination without remembering the picture.
    const fillers = pool.filter(item => !decoys.includes(item)).slice(0, i + 1);
    return {
      answer: answer.id,
      others: [decoys[0].id, decoys[1].id] as [string, string],
      tray: mode === "missing" ? shuffle([answer, ...fillers]) : [],
      angle: tilts[i],
    };
  });
  return deal(rounds).map(({ options, tray, angle }, i) => ({
    answer: targets[i],
    choices: options.map(id => gear.find(item => item.id === id)!),
    tray,
    angle,
  }));
}
