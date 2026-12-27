import test from "node:test";
import assert from "node:assert/strict";
import { expirationError, expirationRows, expirationStatus, failedResult, stationDate, checkPeriod } from "../lib/truckcheck/expiration";
import { truckCheckSubmissionSchema } from "../lib/truckcheck/submission-schema";
import { inspectionError } from "../lib/truckcheck/check-results";
import { scheduledTemplate, checkFrequencies } from "../lib/truckcheck/schedule";
import { UNITS } from "../lib/truckcheck/units";

const today = "2026-12-31";
const lot = { item: "Sample", location: "Example", quantity: 1, expiresOn: "2026-12-30", unknown: false, lot: "A", action: "Removed" };
test("Station midnight and calendar periods do not follow the server UTC date", () => {
  assert.equal(stationDate(new Date("2027-01-01T05:59:59Z")), today);
  assert.equal(stationDate(new Date("2027-01-01T06:00:00Z")), "2027-01-01");
  assert.equal(stationDate(new Date("2026-07-01T04:59:00Z")), "2026-06-30");
  assert.equal(checkPeriod(today,"quarterly"), "2026-Q4");
  assert.equal(checkPeriod("2027-01-01","quarterly"), "2027-Q1");
  assert.equal(checkPeriod(today,"monthly"), "2026-12");
  assert.equal(checkPeriod(today,"daily"), today);
});
test("Only real dates count. Same day and 30 days are due soon", () => {
  const flag = (expiresOn: string) => expirationStatus({ expiresOn, unknown: false }, today);
  assert.equal(flag("2026-02-29"), "Enter date");
  assert.equal(flag("2026-12-30"), "Expired");
  assert.equal(flag(today), "Due soon");
  assert.equal(flag("2027-01-30"), "Due soon");
  assert.equal(flag("2027-01-31"), "Current");
  assert.ok(expirationError([{ ...lot, action: "" }], today));
  assert.ok(expirationError([{ ...lot, quantity: 0 }], today));
  assert.equal(expirationError([lot], today), null);
});
test("Each lot survives submission and produces one structured history row with a derived flag", () => {
  const lots = [lot,{ ...lot, lot: "B", expiresOn: "", unknown: true },{ ...lot, lot: "C", expiresOn: "2027-03-01" }];
  const form = truckCheckSubmissionSchema.parse({ frequency: "monthly", expirations: lots });
  const rows = expirationRows(form.expirations!, today, "2026-12-31T12:00:00Z");
  assert.deepEqual(rows.map(row => row.status), ["Expired", "Unknown date", "Current"]);
  assert.deepEqual(rows.map(row => row.requiresFollowUp), [true, true, false]);
  assert.equal(rows.filter(row => failedResult(row.status)).length, 1);
  assert.equal(new Set(rows.map(row => row.itemKey)).size, lots.length);
  assert.match(rows[0].comment, /2026-12-30.*Example.*Lot A.*Qty 1.*Removed/);
  assert.equal(truckCheckSubmissionSchema.safeParse({ frequency: "test" }).success, false);
});
test("No scheduled check can pass with only training entries or incomplete physical work", () => {
  for (const unit of UNITS) for (const frequency of checkFrequencies) {
    const items = scheduledTemplate(unit, frequency).flatMap(group => group.items).flatMap(item => {
      const base = {itemKey: item.itemKey, status: "Pass", numericValue: 1, amountAdded: null, comment: "Test"};
      if (item.responseType === "tire_psi") return unit.tires.map(t => ({ ...base, itemKey: "tire_" + t.key, numericValue: t.minPsi }));
      if (item.responseType === "repeatable_numeric") return [{ ...base, itemKey: item.itemKey + "_1" }];
      if (item.responseType === "fluid" || item.responseType === "status") return [{ ...base, status: item.statuses[0] }];
      if (item.responseType === "stock") return [{ ...base, status: "Stocked" }];
      return [base];
    });
    assert.equal(inspectionError(unit,frequency,items),null);
    assert.ok(inspectionError(unit,frequency,items.filter(i => i.itemKey.startsWith("scheduled_"))));
    assert.ok(inspectionError(unit,frequency,items.filter(i => i.itemKey !== "airway")));
  }
});
