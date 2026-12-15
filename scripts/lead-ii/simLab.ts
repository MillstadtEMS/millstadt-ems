import test from "node:test";
import assert from "node:assert/strict";
import { act, advance, CALLS, createPatient, debrief, type Action, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { CASES, physiology } from "@/lib/lounge/games/lead-ii/clinical";
import { SIM_LAB, createSimPatient, hint, isSimLab, simCase, simChecklist, simDebrief, simFindings, simReady } from "@/lib/lounge/games/lead-ii/simLab";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

type Cue = Action | [Action, number] | number;
function run(p: Patient, ...cues: Cue[]): Patient {
  for (const cue of cues) {
    p = typeof cue === "number" ? advance(p, cue) : Array.isArray(cue) ? act(p,...cue) : act(p, cue);
  }
  return p;
}
const interventions: Cue[][] = [
  ["pace", ["current", 100], 6],
  ["sync", ["energy", 100], "charge", 4, "shock", 6],
  ["iv", "checkLine", "vagal", "adenosine", 6],
  ["iv", "checkLine", "consult", "calcium", 65],
  ["twelve", 11, "reviewed", "pci", "aspirin"],
  ["iv", "checkLine", "consult", "norepi", "fluid", 62, "checkLine"],
];
const arrival = (i: number, seed = 192) => createSimPatient(SIM_LAB[i].id, seed);
const exam = (p: Patient) => run(p, "assess", "pulse", "bp", 13);
const assessed = (i: number, seed = 192) => exam(act(arrival(i, seed), "connect"));

test("six standalone simulation cases are separate from scored calls and have no automatic deadline", () => {
  assert.equal(SIM_LAB.length, 6);
  // Independent decision reading without the case keys.
  assert.deepEqual(SIM_LAB.map(c => c.answer + 1), [2,3,1,2,3,1]);
  assert.equal(new Set(SIM_LAB.map(c => c.id)).size, 6);
  for (const [i, c] of SIM_LAB.entries()) {
    const p = arrival(i);
    assert.ok(p.simLab && isSimLab(p) && simCase(p) === c);
    assert.ok(!CASES.some(x => x.id === c.id) && !CALLS.some(x => x.id === c.id) && !isScoreLevel(c.id));
    assert.equal(c.choices.length, c.reasons.length);
    assert.ok(c.sources.every(s => s.label && new URL(s.href).protocol === "https:"));
    assert.equal(simReady(p), false);
    assert.ok(!JSON.stringify(simFindings(p)).includes(c.history));
    const initial = assessed(i);
    const findings = JSON.stringify(simFindings(initial));
    for (const detail of [c.exam,c.history,c.meds,c.allergies,c.labs]) assert.ok(findings.includes(detail));
    assert.ok(!findings.includes(c.why) && hint(initial));
    const delayed = advance(initial, 9000);
    assert.equal(delayed.outcome, "playing");
    assert.equal(delayed.rhythm, c.rhythm);
    assert.equal(debrief(delayed).score, 0);
    assert.ok(!simDebrief(delayed, c.answer).passed);
  }
  assert.ok(!isSimLab(createPatient(1, "01")));
  assert.ok(!simReady(createPatient(2)));
  assert.throws(() => createSimPatient("01", 1), RangeError);
  assert.throws(() => simDebrief(createPatient(2), 0), RangeError);
});

test("all six monitored interventions need a fresh examination, pulse and pressure before handover", () => {
  for (const [i, c] of SIM_LAB.entries()) {
    const p = run(assessed(i), ...interventions[i]);
    assert.equal(simReady(p), false, c.id);
    assert.ok(!simReady(run(p, "pulse", "bp", 13)), c.id + " missing reassessment");
    assert.ok(!simReady(run(p, "assess", "bp", 13)), c.id + " missing pulse");
    assert.ok(!simReady(run(p, "assess", "pulse")), c.id + " missing pressure");
    const done = exam(p);
    assert.deepEqual(simChecklist(done).filter(item => !item.done), [], c.id);
    assert.deepEqual(done.unsafe, [], c.id);
    assert.ok(simReady(done));
    assert.equal(done.outcome, "playing");
    assert.equal(debrief(done).score, 0);
    for (const choice of [-1, 0, 1, 2, 3, 0.5, NaN]) {
      const result = simDebrief(done, choice);
      assert.equal(result.passed, choice === c.answer);
      assert.ok(result.feedback && result.why === c.why);
      assert.ok(result.sbar.a.includes(done.nibp));
      assert.ok(result.sbar.s && result.sbar.b && result.sbar.r);
    }
  }
});

test("mechanical pacing response must persist and cannot be inferred from current alone", () => {
  const initial = run(assessed(0), "pace", ["current", 10]);
  assert.ok(!simReady(exam(initial)));
  const capturing = run(initial, ["current", 100], 5);
  assert.ok(physiology(capturing).perfusing);
  const complete = exam(capturing);
  assert.ok(simReady(complete));
  assert.ok(!simReady(act(complete, "pace")));
});

test("a recurrent regular narrow rhythm requires another monitored reassessment", () => {
  const p = run(assessed(2, 193), ...interventions[2]);
  assert.ok(!simReady(exam(p)));
  assert.equal(p.rhythm, "atrial.svt");
  const recovered = run(p, "adenosine", 6);
  assert.ok(simReady(exam(recovered)));
});

test("calcium needs an order and verified IV. Electrical improvement leaves potassium management open", () => {
  const p = assessed(3);
  assert.equal(run(p, "consult", "calcium").calciumAt, undefined);
  assert.equal(run(p, "iv", "checkLine", "calcium").calciumAt, undefined);
  const treated = run(p, "iv", "checkLine", "consult", "calcium");
  assert.equal(advance(treated, 59).rhythm, "electrolyte.hyperk-progression");
  assert.equal(advance(treated, 60).rhythm, "electrolyte.hyperk-peaked-t");
  const report = simDebrief(exam(advance(treated, 65)), SIM_LAB[3].answer);
  assert.ok(report.passed && report.sbar.r.includes("potassium"));
});

test("vascular access, the infusion site and a new cuff matter during support", () => {
  const p = assessed(5);
  const withoutLine = run(p, "consult", "norepi");
  assert.equal(withoutLine.support.norepiLevel, 0);
  const withoutOrder = run(p, "iv", "checkLine", "norepi");
  assert.equal(withoutOrder.support.norepiLevel, 0);
  const running = run(p, "iv", "checkLine", "consult", "norepi", "fluid", 62);
  assert.equal(running.support.norepiLevel, 1);
  assert.ok(!simReady(exam(running)));
  const reviewed = exam(act(running, "checkLine"));
  assert.ok(simReady(reviewed));
  assert.ok(!simReady(act(reviewed, "stopNorepi")));
  const congested = run(assessed(3), "iv", "checkLine", "fluid", 31);
  assert.ok(congested.support.fluidWarning && congested.spo2 < p.spo2);
});

test("completed charts retain the presenting evidence, prior readings cannot substitute for a new assessment", () => {
  const unstable = run(assessed(1), ...interventions[1]);
  assert.match(JSON.stringify(simFindings(unstable)), /uniform shape/);
  const before = assessed(4);
  assert.doesNotMatch(JSON.stringify(simFindings(before)), /aVF/);
  const after = run(before, ...interventions[4]);
  assert.match(JSON.stringify(simFindings(after)), /aVF/);
  const overload = run(assessed(3), "iv", "checkLine", "fluid", 31);
  assert.match(simFindings(overload).find(f => f.label === "Bedside update")!.text, /worsening crackles/);
  const ill = run(assessed(1), ["energy", 200], "charge", 4, "shock", 5);
  assert.equal(ill.outcome, "playing");
  assert.equal(simReady(ill), false);
  assert.ok(!simDebrief(ill, SIM_LAB[1].answer).passed);
});

test("subsequent shock requires fresh assessment even if a prior pathway had succeeded", () => {
  const stable = exam(run(assessed(1), ...interventions[1]));
  assert.ok(simReady(stable));
  const later = run(stable, ["energy", 200], "charge", 4, "shock", 7);
  assert.ok(later.lastShockAt != null && later.lastShockAt > stable.time);
  assert.ok(!simReady(later));
  assert.ok(!simDebrief(later, SIM_LAB[1].answer).passed);
});

test("a missed vagal maneuver prompts a retrospective discussion and never a post-conversion instruction", () => {
  const p = exam(run(assessed(2), "iv", "checkLine", "adenosine", 6));
  assert.equal(p.rhythm, "sinus.normal");
  assert.ok(simReady(p));
  assert.doesNotMatch(hint(p), /vagal/);
  const result = simDebrief(p, SIM_LAB[2].answer);
  assert.ok(!result.passed);
  assert.match(result.feedback, /unnecessary after conversion/);
});
