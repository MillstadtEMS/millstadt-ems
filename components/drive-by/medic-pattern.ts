// All of 3935's lamps share a clock. Stagger the participating banks within
// each burst, keeping even the combined pattern to three beats per second.
export const DRIVE_MS = 4900;
export const flashes = [
  [   0, "roofRed", "sideBlue"],
  [ 245, "roofRed", "grilleBlue", "sideRed"],
  [ 595, "roofBlue", "grilleRed"],
  [1080, "sideBlue", "roofBlue", "grilleRed"],
  [1310, "roofRed", "sideRed"],
  [1670, "grilleBlue", "sideRed", "roofBlue"],
  [2130, "grilleRed", "roofRed", "sideBlue"],
  [2470, "roofBlue", "grilleRed"],
  [2730, "sideRed", "roofBlue", "grilleBlue"],
  [3210, "roofRed", "sideBlue"],
  [3540, "grilleBlue", "sideBlue", "roofRed"],
  [3820, "grilleRed", "roofBlue", "sideRed"],
  [4280, "grilleBlue", "roofRed"],
  [4590, "roofBlue", "grilleRed", "sideBlue"],
] as const;

export type Bank = Exclude<(typeof flashes)[number][number], number>;

export function lampFrames(bank: Bank): Keyframe[] {
  const frames: Keyframe[] = [];
  for (const [time, ...banks] of flashes) {
    const index = banks.findIndex(candidate => candidate === bank);
    if (index < 0) continue;
    const start = time + index * 17;
    // Fast LED attack, short hold, then a softer falloff in the lens.
    for (const [delay, opacity] of [[0, 0], [22, 1], [85, .96], [143, .38], [196, 0]]) {
      frames.push({ offset: (start + delay) / DRIVE_MS, opacity });
    }
  }
  return frames;
}

// Perspective compresses the distance along the road in the 3/4 view.
// Both axles turn together even though the distant rear tire looks smaller.
export function wheelTurns(viewport: number, width: number) {
  const tireRadius = width * (72 + 54) / 2 / 760;
  return -(viewport + width + 40) / (2 * Math.PI * tireRadius * .78);
}
