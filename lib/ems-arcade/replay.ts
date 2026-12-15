import { RULES, weekKey, type Run } from "./rules";
import { Timeline } from "./timeline";
import { HZ } from "./sim/core";
import { FLIGHT_LIMIT, MAX_AIM, MIN_AIM } from "./sim/scene";
import { MAX_STAND_STEPS } from "./sim/stand";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

// The trace contains actions only. A syntactically valid different sequence
// is another possible play, never evidence that a human made those moves.
export function replay(run: Run): number | null {
  if (
    !run ||
    typeof run !== "object" ||
    Object.keys(run).length !== 6 ||
    (run.game !== "scene-safe" && run.game !== "stand-clear") ||
    run.rules !== RULES ||
    typeof run.runId !== "string" ||
    !uuid.test(run.runId) ||
    !Number.isInteger(run.aim) ||
    !Array.isArray(run.taps) ||
    run.taps.length > 1800 ||
    run.week !== weekKey()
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
