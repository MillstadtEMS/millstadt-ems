import { isBoardGame, rulesFor, seedFor, weekKey, type BoardRun } from "./rules";
import { replay as replayRoute } from "../epi-route/replay";
import { Timeline } from "./timeline";
import { HZ } from "./sim/core";
import { FLIGHT_LIMIT, MAX_AIM, MIN_AIM } from "./sim/scene";
import { MAX_STAND_STEPS } from "./sim/stand";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

// The trace contains actions only. A syntactically valid different sequence
// is another possible play, never evidence that a human made those moves.
export function replay(run: BoardRun): number | null {
  if (
    !run ||
    typeof run !== "object" ||
    Array.isArray(run) ||
    !isBoardGame(run.game) ||
    run.rules !== rulesFor(run.game) ||
    typeof run.runId !== "string" ||
    !uuid.test(run.runId) ||
    run.week !== weekKey()
  )
    return null;
  if (run.game === "epi-route") {
    // Epi Route validates the complete tape, including timing, length and target IDs.
    if (Object.keys(run).length !== 5) return null;
    const result = replayRoute(seedFor(run), run.tape);
    return result?.phase === "done" ? result.score : null;
  }
  if (
    Object.keys(run).length !== 6 ||
    !Number.isInteger(run.aim) ||
    !Array.isArray(run.taps) ||
    run.taps.length > 1800
  )
    return null;
  const scene = run.game === "scene-safe";
  if (scene ? !run.taps.length || run.aim < MIN_AIM || run.aim > MAX_AIM : run.aim !== 0) return null;
  let prior = -1;
  for (const t of run.taps) {
    if (
      !t ||
      typeof t !== "object" ||
      Object.keys(t).length !== 3 ||
      !Number.isInteger(t.step) ||
      t.step < 0 ||
      t.step < prior ||
      t.step >= (scene ? 600 * HZ + FLIGHT_LIMIT : MAX_STAND_STEPS) ||
      (scene && (t.step === prior || t.side !== 1)) ||
      (t.input !== "touch" && t.input !== "key") ||
      (t.side !== -1 && t.side !== 1)
    )
      return null;
    prior = t.step;
  }
  const line = new Timeline(run);
  if (scene) {
    if (run.taps[0].step >= 600 * HZ) return null;
    // Only the launch phase matters before the first tap.
    line.state.step = run.taps[0].step;
  }
  const state = line.advance(scene ? line.state.step + FLIGHT_LIMIT : MAX_STAND_STEPS);
  return state.done && prior < state.step ? state.score : null;
}
