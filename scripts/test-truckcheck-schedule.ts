import assert from "node:assert/strict";
import test from "node:test";
import { checkFrequencies, scheduledTemplate, validateSchedule, type CheckFrequency } from "../lib/truckcheck/schedule";
import { buildTemplate } from "../lib/truckcheck/template";
import { UNITS, type UnitSpec } from "../lib/truckcheck/units";

const truck = UNITS.find(unit => unit.number === "3935")!;
function answers(unit: UnitSpec, frequency: CheckFrequency) {
  return scheduledTemplate(unit, frequency).flatMap(section => section.items)
    .filter(item => item.itemKey.startsWith("scheduled_"))
    .map(item => {
      assert.ok(item.responseType === "status");
      return { itemKey: item.itemKey, status: item.statuses[0], comment: "" };
    });
}

test("each cycle retains the original vehicle inspection once and adds distinct checks", () => {
  assert.deepEqual(checkFrequencies, ["daily", "monthly", "quarterly"]);
  for (const unit of UNITS) {
    const base = buildTemplate(unit);
    for (const frequency of checkFrequencies) {
      const sections = scheduledTemplate(unit, frequency);
      assert.deepEqual(sections.slice(0, base.length), base);
      const keys = sections.flatMap(section => section.items.map(item => item.itemKey));
      assert.equal(new Set(keys).size, keys.length);
      const rows = answers(unit, frequency);
      assert.ok(rows.length && rows.every(row => row.itemKey.startsWith(`scheduled_${frequency}_`)));
      assert.equal(validateSchedule(unit, frequency, rows), null);
      assert.match(validateSchedule(unit, frequency, rows.slice(1))!, /Select a result/);
      assert.match(validateSchedule(unit, frequency, [...rows, rows[0]])!, /twice/);
      assert.match(validateSchedule(unit, frequency, [{ ...rows[0], status: null }, ...rows.slice(1)])!, /Select a result/);
      assert.match(validateSchedule(unit, frequency, [{ ...rows[0], status: "Made up" }, ...rows.slice(1)])!, /Select a result/);
    }
  }
});

test("expiry findings and skipped checks require notes on every cycle", () => {
  for (const frequency of checkFrequencies) {
    const rows = answers(truck, frequency);
    const dates = rows.find(row => row.itemKey.endsWith("_dates"))!;
    for (const status of ["Expired", "Expiring Soon", "Not Checked"]) {
      dates.status = status;
      dates.comment = " ";
      assert.match(validateSchedule(truck, frequency, rows)!, /Add a note/);
      dates.comment = "Details recorded in the check.";
      assert.equal(validateSchedule(truck, frequency, rows), null);
    }
  }
});

test("M3935 zones and monthly records cannot be reused on a different truck or cycle", () => {
  const monthly = answers(truck, "monthly");
  assert.ok(monthly.some(row => row.itemKey.endsWith("_bravo1")));
  for (const unit of UNITS.filter(unit => unit.number !== truck.number)) {
    assert.ok(!JSON.stringify(scheduledTemplate(unit, "monthly")).includes("Bravo 1"));
    assert.match(validateSchedule(unit, "monthly", monthly)!, /does not match/);
  }
  assert.match(validateSchedule(truck, "daily", [...answers(truck, "daily"), ...monthly])!, /does not match/);
  assert.match(validateSchedule(truck, "invalid" as CheckFrequency, monthly)!, /valid check frequency/);
});
