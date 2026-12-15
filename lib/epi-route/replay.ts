import { STREETS, TICKS_PER_SECOND } from "./config";
import { createRun, INPUT_KINDS, send, step, type Input, type Run } from "./engine";

/** Every run is exactly this long. */
export const RUN_TICKS = STREETS.reduce((sum, plan) => sum + plan.seconds, 0) * TICKS_PER_SECOND;

/** Three numbers per input. Cap recording length at twenty inputs per second on average. */
export const MAX_TAPE = 3 * 20 * RUN_TICKS / TICKS_PER_SECOND;

/** People are numbered from 0 in the order they are met, across every street. */
export const PEOPLE = STREETS.flatMap((plan) => plan.people.flat()).length;

const LANE_INPUT = INPUT_KINDS.indexOf("lane");
const THROW_INPUT = INPUT_KINDS.indexOf("throw");

const whole = (value: unknown, low: number, high: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= low && value <= high;

function readInput(kind: unknown, value: unknown): Input | null {
  if (kind === LANE_INPUT && (value === -1 || value === 1)) return { kind: "lane", value };
  if (kind === THROW_INPUT && whole(value, 0, PEOPLE - 1)) return { kind: "throw", value };
  return null;
}

/** Plays a recording back from its seed. Returns null for anything that is not a complete, valid run. */
export function replay(seed: unknown, tape: unknown): Run | null {
  if (!whole(seed, 0, 0xffffffff)) return null;
  if (!Array.isArray(tape) || tape.length % 3 !== 0 || tape.length > MAX_TAPE) return null;
  const inputs: (Input & { at: number })[] = [];
  let at = 0;
  for (let i = 0; i < tape.length; i += 3) {
    const wait: unknown = tape[i];
    const input = readInput(tape[i + 1], tape[i + 2]);
    if (!input || !whole(wait, 0, RUN_TICKS - 1)) return null;
    at += wait;
    // An input after the finish could never have been recorded.
    if (at >= RUN_TICKS) return null;
    inputs.push({ at, ...input });
  }

  const run = createRun(seed);
  let next = 0;
  while (run.phase !== "done") {
    for (; next < inputs.length && inputs[next].at === run.tick; next += 1) {
      send(run, inputs[next].kind, inputs[next].value);
    }
    step(run);
  }
  return run;
}
