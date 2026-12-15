"use client";

import { useState } from "react";
import { ComfortKit, Feelings, Bubbles, Stickers } from "./Comfort";
import { Handoff, Story, Xray, Voice } from "./Visit";
import type { clinicGames } from "@/lib/kids/clinic";
import s from "./Clinic.module.css";

type Game = (typeof clinicGames)[number]["id"];
export type Level = {
  stage: number;
  frame: { round: number; total: number; onNext: () => void; onWin: () => void };
};

const boards = {
  "clinic-kit": ComfortKit,
  "clinic-faces": Feelings,
  "clinic-bubbles": Bubbles,
  "clinic-stickers": Stickers,
  "clinic-handoff": Handoff,
  "clinic-story": Story,
  "clinic-xray": Xray,
  "clinic-voice": Voice,
} satisfies Record<Game, React.ComponentType<Level>>;

export default function Clinic({ id, onWin }: { id: string; onWin: () => void }) {
  const [stage, setStage] = useState(0);
  const Board = boards[id as Game];
  const frame = { round: stage + 1, total: 4, onNext: () => setStage(stage + 1), onWin };
  return <div className={s.clinic}><Board key={id + stage} stage={stage} frame={frame} /></div>;
}
