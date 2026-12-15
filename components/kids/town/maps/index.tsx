"use client";

import { useState, type ComponentType } from "react";
import type { mapsGames } from "@/lib/kids/maps";
import { FindCall, MirrorMedic, ShortestTrip, TurnRig } from "./TownViews";
import { Bridge, Cones, Garage, StopOrder } from "./Planning";

export type Round = { round: number; total: number; variant: number; onNext: () => void; onWin: () => void };
type MapId = (typeof mapsGames)[number]["id"];
const boards: Record<MapId, ComponentType<Round>> = {
  "maps-find": FindCall,
  "maps-jam": Garage,
  "maps-mirror": MirrorMedic,
  "maps-trip": ShortestTrip,
  "maps-stops": StopOrder,
  "maps-bridge": Bridge,
  "maps-cones": Cones,
  "maps-turn": TurnRig,
};

export default function Maps({ id, onWin }: { id: string; onWin: () => void }) {
  const [round, setRound] = useState(1);
  const [variant, setVariant] = useState(0);
  const Board = boards[id as MapId];
  function next() {
    setRound(round + 1);
    setVariant(Math.floor(Math.random() * 4));
  }
  return <Board key={round} round={round} total={4} variant={variant} onNext={next} onWin={onWin} />;
}
