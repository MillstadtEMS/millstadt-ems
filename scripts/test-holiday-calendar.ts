import assert from "node:assert/strict";
import test from "node:test";
import { getHoliday } from "../lib/seasonal/holiday";

test("greetings switch at Chicago midnight in summer and winter", () => {
  const name = (iso: string) => getHoliday(new Date(iso))?.name;
  assert.equal(name("2026-07-04T04:59:59Z"), undefined);
  assert.equal(name("2026-07-04T05:00:00Z"), "Independence Day");
  assert.equal(name("2027-01-01T05:59:59Z"), "New Year's Eve");
  assert.equal(name("2027-01-01T06:00:00Z"), "New Year's Day");
});

test("remembrance days are static, including the last Monday of May", () => {
  for (const day of ["2026-01-19", "2026-05-25", "2027-05-31", "2026-11-11"]) {
    const holiday = getHoliday(new Date(day + "T18:00:00Z"));
    assert.equal(holiday?.style, "tribute");
    assert.doesNotMatch(holiday.greeting, /happy|!/i);
  }
});
