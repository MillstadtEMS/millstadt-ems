"use client";

import { useSyncExternalStore } from "react";
import type { HangingChief } from "@/components/WinterRoofline";

export type StationPhase = "starting" | "hanging" | "falling" | "heist" | "gag" | "ladder" | "calm";

// A little store for the debug panel (and html[data-station-phase] for tests).
let state = { phase: "starting" as StationPhase, loop: 0, since: 0, order: [] as HangingChief[] };
const listeners = new Set<() => void>();
export function announce(next: Partial<typeof state>) {
  state = { ...state, ...next, since: next.phase ? Date.now() : state.since };
  document.documentElement.dataset.stationPhase = state.phase;
  listeners.forEach(listener => listener());
}
export function useStationLoop() {
  return useSyncExternalStore(
    listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    () => state,
    () => state,
  );
}

export function startLoop() {
  announce({ phase: "hanging", loop: state.loop + 1 });
}

export function clearLoop() {
  state = { ...state, phase: "starting", since: 0, loop: 0, order: [] };
  delete document.documentElement.dataset.stationPhase;
  listeners.forEach(listener => listener());
}
