import type { Box, Edge, Kind, Person, Rig } from "./art";

export type Wait = (ms: number) => Promise<void>;
type Run = { dead: boolean; timers: Set<number>; frames: Set<number> };
export type Actor = {
  id: number; kind: Kind; people: Person[]; name: string; rig: Rig;
  edge: Edge; box: Box; cut: number; tilt: number; hide: number; talk: "left" | "right" | "center";
  /** How far a peek pops up (share of its height) to throw, so the raised snowball clears the floor. */
  lift: number;
  phase: string; frame: string; bubble: string; mood: string; notes: string; fast: boolean; slow: boolean;
  hits: number; toughness: number; hittable: boolean; incoming: boolean; girl: number;
  /** How deep the snow is piled on them (0-1, 1 = up to the eyes). */
  bury: number;
  /** A caroler holding a snowball in her mitten, about to lob it. */
  holding: boolean;
  /** A duet: the companion leaves with its lead (not the other way round). */
  release: () => void; run: Run | null; lead: Actor | null; companion: Actor | null;
};
export type View = Pick<Actor, "id" | "kind" | "people" | "name" | "rig" | "edge" | "box" | "cut" | "tilt" | "hide" | "lift" | "talk" |
  "phase" | "frame" | "bubble" | "mood" | "notes" | "fast" | "slow" | "hits" | "toughness" | "hittable" | "bury" | "holding" | "girl">;
export const toView = (a: Actor): View => ({
  id: a.id, kind: a.kind, people: a.people, name: a.name, rig: a.rig, edge: a.edge, box: a.box, cut: a.cut, tilt: a.tilt, hide: a.hide, lift: a.lift,
  talk: a.talk, phase: a.phase, frame: a.frame, bubble: a.bubble, mood: a.mood, notes: a.notes, fast: a.fast, slow: a.slow, hits: a.hits, toughness: a.toughness, hittable: a.hittable,
  bury: a.bury, holding: a.holding, girl: a.girl,
});
export type Env = {
  host: () => HTMLDivElement | null; fx: () => HTMLDivElement | null;
  render: (views: View[]) => void; say: (text: string) => void; dismissed: (people: string) => void; history: (entry: string) => void;
};

export const between = (min: number, max: number) => min + Math.random() * (max - min);
export const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

// Each act is a little script; a hit (or leaving) cancels it mid-step and starts another.
export function play(actor: Actor, script: (wait: Wait) => Promise<void>) {
  halt(actor);
  const run: Run = { dead: false, timers: new Set(), frames: new Set() };
  actor.run = run;
  const wait: Wait = (ms) => new Promise(resolve => after(actor, resolve, ms));
  void script(wait).catch(() => {});
}
export function halt(actor: Actor) {
  if (!actor.run) return;
  actor.run.dead = true;
  actor.run.timers.forEach(timer => window.clearTimeout(timer));
  actor.run.frames.forEach(frame => window.cancelAnimationFrame(frame));
  actor.run = null;
}

// Short arm releases and snow bursts belong to the same script as the pose that launched them.
export function atFrame(actor: Actor, action: () => void) {
  const run = actor.run;
  if (!run) return;
  const frame = window.requestAnimationFrame(() => {
    run.frames.delete(frame);
    if (!run.dead) action();
  });
  run.frames.add(frame);
}

export function after(actor: Actor, action: () => void, delay: number) {
  const run = actor.run;
  if (!run) return;
  const timer = window.setTimeout(() => {
    run.timers.delete(timer);
    if (!run.dead) action();
  }, delay);
  run.timers.add(timer);
}
