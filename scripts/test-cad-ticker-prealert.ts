import assert from "node:assert/strict";
import test from "node:test";
import { isPrealertNature } from "../lib/cad/prealert";
import { isCloseoutEmail, isStatusUpdateEmail, parseDispatchEmail } from "../lib/cad/parser";

const report = "Status: Dispatched\nCategory: TEST CALL\nDate: 12/14/2026\nTime: 10:45";
const dispatch = "[39 EMS CAD] TEST CALL";
const prealert = "[39 EMS Prealert] TEST CALL";

test("skip prealert tags even on dispatch-shaped messages and forwards", () => {
  for (const subject of [prealert, "Fwd: [39 ems PREALERT]", "Re: [ 39 EMS Pre-alert ]", "[39 EMS Pre Alert]"]) {
    assert.ok(isStatusUpdateEmail(subject, report), subject);
    assert.ok(isStatusUpdateEmail(subject, ""), subject);
  }
});

test("only the CAD dispatch counts regardless of delivery order or missing event numbers", () => {
  const received = new Date("2026-12-14T16:45:00Z");
  for (const subjects of [[prealert, dispatch], [dispatch, prealert], [prealert, prealert, dispatch]]) {
    const kept = subjects.filter(subject => !isStatusUpdateEmail(subject, report));
    assert.deepEqual(kept, [dispatch]);
    assert.notEqual(parseDispatchEmail(kept[0], report, received).status, "failed");
  }
});

test("preserve closeouts, real calls and unrelated subject tags", () => {
  assert.equal(isStatusUpdateEmail(dispatch, report + "\nNotes: " + prealert), false);
  assert.equal(isStatusUpdateEmail("[139 EMS Prealert]", report), false);
  assert.equal(isStatusUpdateEmail("[39 EMS Prealerted]", report), false);
  assert.equal(isStatusUpdateEmail("EVENT CLOSEOUT", ""), false);
  assert.ok(isCloseoutEmail("EVENT CLOSEOUT", ""));
  assert.ok(isStatusUpdateEmail(dispatch, "Status: Cleared"));
});

test("use an explicit tag for relayed prealerts and preserve genuine dispatches that quote them", () => {
  assert.ok(isStatusUpdateEmail("Forward", "\n" + prealert));
  assert.ok(isStatusUpdateEmail("Alert", "From: Example\nSubject: Fwd: " + prealert));
  assert.equal(isStatusUpdateEmail(dispatch, prealert + "\n" + report), false);
  assert.equal(isStatusUpdateEmail("EVENT CLOSEOUT", prealert), false);
  assert.equal(isStatusUpdateEmail("Dispatch", "Notes: " + prealert), false);
});

test("public counts omit only identified prealerts, even for otherwise identical descriptions", () => {
  const rows = [prealert, dispatch, "[39 EMS PRE-ALERT] TEST CALL", "TEST CALL", "TEST CALL", "TEST CALL (see [39 EMS Prealert])"];
  assert.deepEqual(rows.filter(value => !isPrealertNature(value)), [dispatch, "TEST CALL", "TEST CALL", "TEST CALL (see [39 EMS Prealert])"]);
  assert.equal(isPrealertNature("[139 EMS Prealert] TEST CALL"), false);
});
