"use client";

import { useState, type ComponentType } from "react";
import type { buildGames } from "@/lib/kids/build";
import type { Props } from "./play";
import { Badges, Dots, Shapes } from "./Shapes";
import { Fit, Stacks } from "./Packing";
import { Dress, Mix, Stickers } from "./Studio";

type BuildId = (typeof buildGames)[number]["id"];

const boards: Record<BuildId, ComponentType<Props>> = {
  "build-shapes": Shapes,
  "build-mirror": Badges,
  "build-fit": Fit,
  "build-stacks": Stacks,
  "build-dress": Dress,
  "build-mix": Mix,
  "build-layers": Stickers,
  "build-dots": Dots,
};

export default function Build({ id, onWin }: { id: string; onWin: () => void }) {
  const [level, setLevel] = useState(0);
  const Board = boards[id as BuildId];
  return <Board key={id + level} level={level} onNext={() => setLevel(level + 1)} onWin={onWin} />;
}
