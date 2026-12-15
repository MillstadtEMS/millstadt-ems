"use client";

import { Sparkles, Star } from "lucide-react";
import type { Gear } from "@/lib/kids/gear";
import { GearArt } from "../GearArt";
import ShadowBoard, { type StageProps } from "./ShadowBoard";
import styles from "./ShadowGames.module.css";

const shapes: Record<Gear["id"], string> = {
  radio: "A tall box with a long antenna",
  monitor: "A wide box with a short handle",
  bag: "A round bag with two side pockets",
  cot: "A bed with two wheels",
  gloves: "A hand with five fingers",
  light: "A long handle with three rays of light",
  scope: "A curved tube with a round end",
  list: "A flat board with a clip on top",
};

function Theater({ round: { answer, angle }, phase, peek }: StageProps) {
  const hidden = phase === "play" && !peek;
  return (
    <div className={styles.theater} role="img" aria-label={hidden ? shapes[answer.id] : answer.name}>
      <Star aria-hidden className={styles.star} fill="#ffda39" />
      <Sparkles aria-hidden className={styles.spark} fill="#ffda39" />
      <div className={styles.spotlight}>
        <div style={{ transform: `rotate(${hidden ? angle : 0}deg)` }}>
          <GearArt id={answer.id} className={hidden ? styles.shadow : styles.reveal} />
        </div>
      </div>
    </div>
  );
}

export default function ShadowMatch({ onWin }: { onWin: () => void }) {
  return <ShadowBoard mode="shadow" Stage={Theater} onWin={onWin} />;
}
