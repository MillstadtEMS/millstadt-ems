import assert from "node:assert/strict";
import {test} from "node:test";
import { blank, dispatch, rank, readHistory, completeRun } from "../../lib/lounge/games/lead-ii/runs";
import { advance, createPatient } from "../../lib/lounge/games/lead-ii/patient";
import { parseScore } from "../../lib/lounge/games/lead-ii/scoring/submission";

test("Shift progresses through three tiers without repeating the previous dispatch", () => {
  let run = dispatch("shift", 1);
  let history = blank;
  for (let i = 0; i < 50; i++) {
    assert.equal(run.patient.scenario?.difficulty,i < 2 ? 1 : i < 5 ? 2 : 3);
    const win = completeRun(run,{...run.patient,outcome:"won",time:120},history);
    assert.equal(win.submission,null);
    assert.equal(win.completed.cleared,i+1);
    assert.equal(win.history.streak,i+1);
    history = win.history;
    const previous = run.patient.caseId;
    run = dispatch("shift",i+2,undefined,previous,win.completed);
    assert.notEqual(run.patient.caseId,previous);
  }
  const loss = completeRun(run,advance(run.patient,1800),history);
  assert.equal(loss.history.streak,0);
  assert.equal(loss.history.bestStreak,50);
  assert.equal(rank(loss.history.won),"Platinum");
  assert.ok(parseScore(loss.submission));
  assert.equal(loss.submission?.calls,50);
  assert.equal(loss.submission?.score,run.points);
  assert.equal(loss.submission?.level,"shift");
});

test("Only completed competitive summaries are submitted, and records tolerate bad storage", () => {
  assert.deepEqual(readHistory(null),blank);
  assert.deepEqual(readHistory("{broken"),blank);
  assert.deepEqual(readHistory('{"won":-9}'),blank);
  const guided = dispatch("guided",1);
  assert.equal(completeRun(guided,advance(guided.patient,1800),blank).submission,null);
  const actual = dispatch("call",2);
  assert.throws(()=>completeRun(actual,actual.patient,blank));
  assert.throws(()=>completeRun(actual,createPatient(1),blank));
  const end = completeRun(actual,advance(actual.patient,1800),blank);
  assert.ok(parseScore(end.submission));
  assert.equal(end.submission?.level,"call");
  assert.deepEqual(Object.keys(end.submission!).sort(),["calls","difficulty","durationMs","level","score","won"]);
  assert.deepEqual(readHistory(JSON.stringify(end.history)),end.history);
});
