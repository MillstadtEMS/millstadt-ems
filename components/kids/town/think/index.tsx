"use client";

import { useEffect, useRef, useState } from "react";
import { TagSwitch, RadioFreeze, Turnaround, Picker } from "./Rules";
import { LockerPeek, Search, Swap, Errands } from "./Memory";
import type { thinkGames } from "@/lib/kids/think";
import s from "./games.module.css";
import type { ComponentType } from "react";

export type RoundProps = {
  round: number;
  total: number;
  onWin: () => void;
  onNext: () => void;
};
type Id = (typeof thinkGames)[number]["id"];
const boards: Record<Id, [ComponentType<RoundProps>,number]> = {
  "think-tags": [TagSwitch,4],
  "think-freeze": [RadioFreeze,4],
  "think-turn": [Turnaround,5],
  "think-lockers": [LockerPeek,4],
  "think-search": [Search,4],
  "think-swap": [Swap,4],
  "think-errands": [Errands,4],
  "think-patch": [Picker,4],
};

export default function Think({ id, onWin }: { id: string; onWin: () => void }) {
  const [round,setRound] = useState(1);
  const [Board,total] = boards[id as Id];
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (round > 1) region.current?.focus({preventScroll:true});
  }, [round]);
  return <div className={s.board} ref={region} role="group" aria-label={"Round " + round} tabIndex={-1}>
    <Board key={id+round} round={round} total={total} onNext={()=>setRound(round+1)} onWin={onWin}/>
  </div>;
}
