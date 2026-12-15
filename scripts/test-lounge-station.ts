import assert from "node:assert/strict";
import test from "node:test";
import { canSendReport, isUsableEta, stationDate } from "../components/lounge/stationInputs";

test("new reports use the station calendar day in both daylight and standard time", () => {
  assert.equal(stationDate(new Date("2027-01-01T05:59:59Z")), "2026-12-31");
  assert.equal(stationDate(new Date("2027-01-01T06:00:00Z")), "2027-01-01");
  assert.equal(stationDate(new Date("2027-07-01T04:59:59Z")), "2027-06-30");
  assert.equal(stationDate(new Date("2027-07-01T05:00:00Z")), "2027-07-01");
});

test("a partial directory response falls back without formatting malformed miles or minutes", () => {
  const valid = { source: "estimate", minutes: 9, miles: 4, rush: false };
  assert.ok(isUsableEta(valid));
  assert.ok(isUsableEta({ ...valid, source: "osrm", rush: true }));
  for (const value of [null, {}, { ...valid, miles: "4" }, { ...valid, minutes: NaN },
    { ...valid, minutes: -1 }, { ...valid, miles: Infinity }, { ...valid, source: "" }]) {
    assert.equal(isUsableEta(value), false);
  }
});

test("a report needs a summary and a decision on incomplete attachments before sending", () => {
  for (let mask = 0; mask < 16; mask++) {
    assert.equal(canSendReport(mask & 1 ? "written" : "  ", !!(mask & 2), !!(mask & 4), !!(mask & 8)), mask === 1);
  }
});
