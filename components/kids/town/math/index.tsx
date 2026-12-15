"use client";

import { useState } from "react";
import type { GameProps } from "./Board";
import { Teddies, Stars, Pets } from "./Counting";
import { Scales, Picnic, Bays } from "./Operations";
import { Measure, Hops } from "./Length";

const boards: Record<string, (props: GameProps) => React.ReactNode> = {
  "math-bus": Teddies,
  "math-stars": Stars,
  "math-pets": Pets,
  "math-scales": Scales,
  "math-picnic": Picnic,
  "math-firehouse": Bays,
  "math-rig": Measure,
  "math-hops": Hops,
};

export default function MathGames({ id, onWin }: { id: string; onWin: () => void }) {
  const [index, setIndex] = useState(0);
  const Game = boards[id];
  return <Game key={index} index={index} onNext={() => setIndex(i => Math.min(4, i+1))} onWin={onWin}/>;
}
