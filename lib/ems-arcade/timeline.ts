import { HZ, type Tap } from "./sim/core";
import type { Run } from "./rules";
import { createScene, stepScene, type Scene } from "./sim/scene";
import { seedFor } from "./rules";

export function eventStep(milliseconds: number) {
  return Math.max(0, Math.floor((milliseconds * HZ) / 1000));
}

import { createStand, stepStand, type Stand } from "./sim/stand";
export type State = Scene | Stand;

function initial(run: Run, practice: boolean): State {
  if (run.game === "stand-clear") return createStand(seedFor(run), practice);
  return createScene(seedFor(run), run.aim);
}

// A late DOM event is inserted at its real step. Rebuild only if that step
// has already been drawn. A slow frame never throws elapsed steps away.
export class Timeline {
  state: State;
  private cursor = 0;
  constructor(
    readonly run: Run,
    readonly practice = false,
  ) {
    this.state = initial(run, practice);
  }

  record(tap: Tap) {
    const taps = this.run.taps;
    let i = taps.length;
    while (i && taps[i - 1].step > tap.step) --i;
    if (this.run.game === "scene-safe" && taps[i - 1]?.step === tap.step) return;
    taps.splice(i, 0, tap);
    if (tap.step < this.state.step) {
      this.state = initial(this.run, this.practice);
      this.cursor = 0;
    }
  }

  advance(until: number) {
    const { taps } = this.run;
    const s = this.state;
    while (!s.done && s.step < until) {
      const first = this.cursor;
      while (taps[this.cursor]?.step === s.step) this.cursor++;
      const action = first === this.cursor ? undefined : taps[first];
      if ("launched" in s) stepScene(s, action);
      else stepStand(s, this.cursor - first > 1 ? taps.slice(first, this.cursor) : action);
    }
    return s;
  }
}
