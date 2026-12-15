import assert from "node:assert/strict";
import test from "node:test";
import { act, advance, type Action, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { createSimPatient, simCase, simDebrief, simReady } from "@/lib/lounge/games/lead-ii/simLab";
import { SUPPORT_MODEL as M } from "@/lib/lounge/games/lead-ii/supportClinical";
import { supportStatus } from "@/lib/lounge/games/lead-ii/support";

type Step = Action | number | [Action, number];
function play(p: Patient, ...steps: Step[]) {
  for (const step of steps) {
    p = typeof step === "number" ? advance(p, step) : Array.isArray(step) ? act(p, ...step) : act(p, step);
  }
  return p;
}

const exam: Step[] = ["assess", "pulse", "bp", 13];
const begin = (id: string) => play(createSimPatient(id, 192), "connect", ...exam);
const review = (p: Patient) => simDebrief(p, simCase(p)!.answer);

test("Ongoing support needs both a current site check and a current cuff reading", () => {
  const ready = play(begin("lab-6"), "iv", "checkLine", "consult", "norepi", "fluid",
    M.trialPlaybackSec + 2, "checkLine", ...exam);
  assert.ok(simReady(ready) && review(ready).passed);
  const expired = advance(ready, M.pressureReviewSec + 1);
  assert.ok(expired.support.norepiLevel > 0);
  assert.ok(expired.time - expired.support.checkedAt! > M.pressureReviewSec);
  assert.ok(expired.time - expired.pressureAt! > M.pressureReviewSec);
  assert.equal(simReady(expired), false, "expired observations must close handoff");
  assert.equal(review(expired).passed, false);
  assert.equal(simReady(play(expired, "checkLine", "assess", "pulse")), false, "old cuff");
  assert.equal(simReady(play(expired, ...exam)), false, "old site check");
  const refreshed = play(expired, "checkLine", ...exam);
  assert.ok(simReady(refreshed) && review(refreshed).passed);
});

test("Pacing after an otherwise complete rhythm conversion invalidates the previous examination", () => {
  const prior = play(begin("lab-3"), "iv", "checkLine", "vagal", "adenosine", 6, ...exam);
  assert.ok(simReady(prior) && review(prior).passed);
  const paced = play(prior, 1, "pace", ["current", 100], 8);
  assert.ok(paced.pacing && paced.capturedAt != null && paced.capturedAt > prior.time);
  assert.equal(simReady(paced), false, "pre-pacing evidence no longer applies");
  assert.equal(review(paced).passed, false);
  assert.equal(simReady(play(paced, "pulse", "bp", 13)), false, "missing bedside assessment");
  assert.equal(simReady(play(paced, "assess", "bp", 13)), false, "missing pulse");
  assert.equal(simReady(play(paced, "assess", "pulse")), false, "missing pressure");
  assert.match(review(paced).sbar.a, /Pacer .*100 mA/);
  assert.doesNotMatch(review(paced).sbar.a, /Sinus pattern on reassessment/);
});

test("Letting a warned fluid trial run to completion cannot earn credit for stopping it", () => {
  const prior = play(begin("lab-5"), "twelve", 11, "reviewed", "pci", "aspirin", ...exam);
  assert.ok(simReady(prior) && review(prior).passed);
  const warning = play(prior, "iv", "checkLine", "fluid", M.halfTrialSec + 1);
  assert.ok(warning.support.fluidWarning && warning.support.fluidAt != null);
  const stopped = play(warning, "stopFluid", ...exam);
  assert.ok(stopped.support.fluidMl < M.trialMl && stopped.support.fluidAt == null);
  assert.ok(simReady(stopped) && review(stopped).passed);
  const ignored = play(warning, M.trialPlaybackSec, ...exam);
  assert.equal(ignored.support.fluidMl, M.trialMl);
  assert.equal(ignored.support.fluidAt, undefined);
  const result = review(ignored);
  assert.equal(result.passed, false, "automatic completion is not an interruption by the learner");
  assert.ok(result.checklist.some(item => !item.done && /fluid|crystalloid/i.test(item.label)));
  assert.match(result.sbar.a, /No manual stop/);
  assert.match(review(stopped).sbar.a, /Fluid stopped after warning/);
});

test("A current change with sustained capture keeps the trace but invalidates the last survey", () => {
  const stable = play(begin("lab-1"), "pace", ["current", 100], 6, ...exam);
  assert.ok(simReady(stable));
  assert.ok(simReady(act(stable, "current", 100)), "unchanged control");
  const changed = act(stable, "current", 120);
  assert.equal(changed.capturedAt, stable.capturedAt);
  assert.equal(changed.pacerAt, stable.pacerAt);
  assert.ok(!simReady(changed));
  assert.match(review(changed).sbar.a, /earlier reading/);
  assert.ok(!simReady(play(changed, "bp", 13)));
  assert.ok(simReady(play(changed, ...exam)));
});

test("Early checks cannot verify the later pump response, and the cuff cannot renew a site check", () => {
  const ready = play(begin("lab-6"), "iv", "checkLine", "consult", "norepi", "fluid",
    M.trialPlaybackSec + 2, "checkLine", ...exam);
  const changed = play(ready, "increaseNorepi", 1);
  assert.equal(changed.support.norepiLevel, 2);
  const early = play(changed, "checkLine", ...exam);
  assert.ok(early.time >= changed.support.norepiAt! + M.pumpResponseSec);
  assert.ok(!simReady(early));
  assert.ok(!simReady(act(early, "checkLine")), "survey still predates the pump response");
  const updated = play(early, "checkLine", ...exam);
  assert.ok(simReady(updated));
  const siteDue = advance(updated, updated.support.checkedAt! + M.pressureReviewSec - updated.time);
  assert.ok(siteDue.time - siteDue.pressureAt! < M.pressureReviewSec);
  assert.match(supportStatus(siteDue).join(" "), /Check the IV site now/);
  assert.ok(!simReady(siteDue));
  assert.ok(simReady(act(siteDue, "checkLine")));
});
