import test from "node:test";
import assert from "node:assert/strict";
import { daysUntil } from "../lib/lounge/certs";

test("a credential remains current through the last Chicago calendar day", () => {
  for (const [expiration, instant, expected] of [
    ["2026-12-29", "2026-12-30T05:59:59Z", 0],
    ["2026-12-29", "2026-12-30T06:00:00Z", -1],
    ["2027-01-01", "2027-01-01T05:59:59Z", 1],
    ["2027-03-15", "2027-03-14T07:59:59Z", 1],
    ["2027-03-15", "2027-03-14T08:00:00Z", 1],
    ["2027-06-10", "2027-06-11T04:59:59Z", 0],
    ["2027-06-10", "2027-06-11T05:00:00Z", -1],
    ["2027-11-08", "2027-11-07T06:59:59Z", 1],
    ["2027-11-08", "2027-11-07T07:00:00Z", 1],
  ] as const) {
    assert.equal(daysUntil(expiration, new Date(instant)), expected, instant);
  }
});
