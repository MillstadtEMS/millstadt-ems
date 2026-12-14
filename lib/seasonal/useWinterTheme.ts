"use client";

import { useSyncExternalStore } from "react";

export const themeChangeEvent = "mems:season-change";

function subscribe(onChange: () => void) {
  window.addEventListener(themeChangeEvent, onChange);
  return () => window.removeEventListener(themeChangeEvent, onChange);
}

const currentTheme = () => document.documentElement.dataset.memsSeason ?? "normal";

export function useSeasonName() {
  return useSyncExternalStore(subscribe, currentTheme, () => "normal");
}

const isWinter = () => currentTheme() === "winter";

export function useWinterTheme(initialWinter = false) {
  return useSyncExternalStore(subscribe, isWinter, () => initialWinter);
}
