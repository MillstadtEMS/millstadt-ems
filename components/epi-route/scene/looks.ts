import type { ConditionId } from "@/lib/epi-route/clinical";
import { blend, chance, choose, darker, lighter } from "./ink";

/**
 * Who lives on the street. Reactions have to be readable on every skin tone, so welts are drawn as
 * raised bumps first and redness second, and pale or low-oxygen skin turns gray rather than white.
 */
export type Skin = {
  base: string;
  shade: string;
  flush: string;
  welt: string;
  weltTop: string;
  weltEdge: string;
  pale: string;
  lips: string;
  lowOxygen: string;
};

function skin(base: string, depth: number): Skin {
  return {
    base,
    shade: darker(base, 0.14),
    flush: blend(base, "#e2483c", 0.42 - depth * 0.16),
    welt: blend(base, "#d8352f", 0.66 - depth * 0.3),
    weltTop: lighter(blend(base, "#f08b78", 0.5 - depth * 0.12), 0.34 - depth * 0.08),
    weltEdge: blend(darker(base, 0.3), "#8f1d1d", 0.6),
    pale: blend(base, "#c6ccd6", 0.5 - depth * 0.12),
    lips: blend(base, "#b2433f", 0.5),
    // Blue on light skin, gray-blue on dark skin, and always clearly cooler than the face around it.
    lowOxygen: blend("#5f7fd0", "#98a6cf", depth),
  };
}

const SKINS: readonly Skin[] = [
  skin("#ffe0c7", 0), skin("#f4c7a0", 0.1), skin("#dfa177", 0.3),
  skin("#b97b4e", 0.55), skin("#8d5838", 0.8), skin("#643f2a", 1),
];

export type HairStyle =
  | "crop" | "bob" | "long" | "pony" | "curls" | "bald" | "bun" | "spikes" | "pigtails" | "scarf" | "cap" | "sunhat";

export type Look = {
  skin: Skin;
  hair: string;
  hairStyle: HairStyle;
  top: string;
  trim: string;
  topStyle: "tee" | "stripes" | "apron" | "overalls" | "tank" | "cardigan" | "number" | "suit";
  bottom: string;
  bottomStyle: "pants" | "shorts" | "skirt";
  shoes: string;
  glasses: boolean;
  beard: boolean;
  /** 1 for adults, smaller for children. */
  size: number;
};

const TOPS = ["#3f7fd8", "#2fa37c", "#f2b632", "#7a63d2", "#f4f1e8", "#2f4b7c", "#58b7d6", "#9ac24c", "#e08a3c"] as const;
const BOTTOMS = ["#3a4f7d", "#5a5f73", "#8a7352", "#2f3b57", "#6c7f9f"] as const;
const HAIR = ["#2b1f1c", "#4a2f22", "#7a4a2a", "#b9793f", "#e0b45f", "#1d1b22", "#93421f"] as const;
const GRAY = ["#d9dbe2", "#b8bcc8", "#efeee9"] as const;

const cache = new Map<string, Look>();

export function lookFor(condition: ConditionId, seed: number): Look {
  const key = `${condition === "sunburn" || condition === "beekeeper" ? condition : ""}${seed}`;
  let look = cache.get(key);
  if (!look) {
    if (cache.size > 400) cache.clear();
    look = dress(condition, seed);
    cache.set(key, look);
  }
  return look;
}

function dress(condition: ConditionId, seed: number): Look {
  const roll = chance(seed, 1);
  const age = roll < 0.26 ? "child" : roll < 0.82 ? "adult" : "senior";
  const top = choose(seed, 2, TOPS);
  const look: Look = {
    skin: choose(seed, 3, SKINS),
    hair: age === "senior" ? choose(seed, 4, GRAY) : choose(seed, 4, HAIR),
    hairStyle: age === "child"
      ? choose(seed, 5, ["spikes", "pigtails", "curls", "crop", "cap", "bob"] as const)
      : age === "senior"
        ? choose(seed, 5, ["bun", "bald", "curls", "crop", "sunhat", "bob"] as const)
        : choose(seed, 5, ["crop", "bob", "long", "pony", "curls", "bald", "scarf", "cap", "sunhat"] as const),
    top,
    trim: choose(seed, 6, ["#f4f1e8", "#1f2f4f", "#f2b632"] as const),
    topStyle: age === "child"
      ? choose(seed, 7, ["tee", "stripes", "overalls", "number"] as const)
      : age === "senior"
        ? choose(seed, 7, ["cardigan", "apron", "tee"] as const)
        : choose(seed, 7, ["tee", "stripes", "apron", "overalls", "tank", "tee"] as const),
    bottom: choose(seed, 8, BOTTOMS),
    bottomStyle: choose(seed, 9, ["pants", "shorts", "shorts", "skirt"] as const),
    shoes: choose(seed, 10, ["#f4f1e8", "#27314d", "#8a5a36", "#3f7fd8"] as const),
    glasses: chance(seed, 11) < (age === "senior" ? 0.55 : 0.14),
    beard: age !== "child" && chance(seed, 12) < 0.2,
    size: age === "child" ? 0.8 : age === "senior" ? 0.95 : 1,
  };
  if (look.trim === look.top) look.trim = "#1f2f4f";
  if (look.beard && ["long", "bob", "bun", "pony", "scarf", "pigtails"].includes(look.hairStyle)) look.beard = false;
  if (condition === "sunburn") {
    Object.assign(look, {
      skin: SKINS[0], topStyle: "tank", top: "#58b7d6", trim: "#f4f1e8", bottomStyle: "shorts", bottom: "#f2b632",
      glasses: false, beard: false, hairStyle: choose(seed, 5, ["crop", "pony", "bob", "spikes"] as const),
      hair: choose(seed, 4, ["#b9793f", "#e0b45f", "#7a4a2a"] as const),
    });
  }
  if (condition === "beekeeper") {
    Object.assign(look, {
      topStyle: "suit", top: "#f3f0e6", trim: "#cfc9b8", bottomStyle: "pants", bottom: "#f3f0e6",
      shoes: "#6f7486", hairStyle: "crop", size: 1, beard: false,
    });
  }
  return look;
}
