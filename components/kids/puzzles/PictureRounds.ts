export type Mode = "swap" | "turn";
export type Scene = "patch" | "paint" | "rig" | "bag" | "hearts" | "dispatch" | "crew" | "badge";

export type PictureRound = {
  scene: Scene;
  description: string;
  across: number;
  down: number;
  square?: boolean;
};

export const rounds: Record<Mode, PictureRound[]> = {
  swap: [
    { scene: "patch", description: "Patch the puppy", across: 2, down: 2, square: true },
    { scene: "paint", description: "Rainbow paintbrush", across: 3, down: 2 },
    { scene: "bag", description: "Red rescue bag", across: 3, down: 3, square: true },
    { scene: "crew", description: "Patch and ambulance 3935", across: 4, down: 3 },
  ],
  turn: [
    { scene: "dispatch", description: "Waving dispatcher", across: 2, down: 2, square: true },
    { scene: "hearts", description: "Two heart cards", across: 3, down: 2 },
    { scene: "rig", description: "On the road", across: 3, down: 2 },
    { scene: "badge", description: "Millstadt EMS Kids Club badge", across: 3, down: 3, square: true },
  ],
};

// A swap board stores the home position of each piece. A turning board stores
// clockwise quarter-turns, including 4 so the last turn doesn't spin backwards.
export function newBoard(mode: Mode, level: number): number[] {
  if (!level) return mode === "swap" ? [1, 0, 2, 3] : [3, 0, 0, 3];
  const round = rounds[mode][level];
  const count = round.across * round.down;
  if (mode === "turn") {
    const maxTurns = level === 1 ? 2 : 3;
    return Array.from({ length: count }, (_, i) => {
      if (level === 1 && (i === 1 || i === 5)) return 0;
      return 3 - Math.floor(Math.random() * maxTurns);
    });
  }

  // Swap only with a different index. One cycle leaves no piece in place.
  const board = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * i);
    [board[i], board[j]] = [board[j], board[i]];
  }
  return board;
}

export function fixed(mode: Mode, value: number, pos: number) {
  return mode === "turn" ? value % 4 === 0 : value === pos;
}

export function hint(mode: Mode, board: number[], selected: number | null) {
  if (selected !== null) return board[selected];
  const first = board.findIndex((value, pos) => !fixed(mode, value, pos));
  if (mode === "swap" || first < 0) return first;
  // Prioritize tiles that only need one more turn.
  return board.reduce((best, value, pos) => value < 4 && value > board[best] ? pos : best, first);
}

export function move(mode: Mode, board: number[], pos: number, selected: number | null) {
  if (fixed(mode, board[pos], pos)) return board;
  const next = board.slice();
  if (mode === "turn") next[pos]++;
  else if (selected !== null && !fixed(mode, board[selected], selected)) {
    [next[selected], next[pos]] = [board[pos], board[selected]];
  }
  return next;
}
