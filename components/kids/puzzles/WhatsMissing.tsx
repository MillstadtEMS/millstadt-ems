"use client";

import { GearArt } from "../GearArt";
import ShadowBoard, { type StageProps } from "./ShadowBoard";
import styles from "./ShadowGames.module.css";

function Tray({ round: { answer, tray }, phase }: StageProps) {
  return (
    <div className={styles.tray} role="group" aria-label="Equipment tray" data-count={tray.length}>
      {tray.map(item => {
        const missing = item === answer && phase === "play";
        const found = item === answer && phase === "solved";
        return (
          <div key={item.id} role="img" aria-label={missing ? "Empty spot" : item.name}
            className={styles.slot} data-state={missing ? "empty" : found ? "found" : "full"}>
            {missing ? "?" : <GearArt id={item.id} />}
          </div>
        );
      })}
    </div>
  );
}

export default function WhatsMissing({ onWin }: { onWin: () => void }) {
  return <ShadowBoard mode="missing" Stage={Tray} onWin={onWin} />;
}
