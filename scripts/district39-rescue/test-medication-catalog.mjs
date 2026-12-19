import test from "node:test";
import assert from "node:assert/strict";
import {
  MEDICATION_SOURCE,
  MEDICATIONS,
  FORMULARY,
  DRILL_PAGES,
  medicationForButton,
  formularyForButton,
} from "../../public/games/district39-rescue/medication-catalog.mjs";

function control(dataset, heading, disabled = false) {
  const parent = {
    querySelector: (selector) => (selector === "h3" && heading ? { textContent: heading } : null),
  };
  const button = {
    disabled,
    dataset,
    closest: (selector) => (selector === ".crew-console" ? parent : button),
  };
  return { closest: () => button };
}

test("Native drill inventory covers all protocol exercises including the slow case exception", () => {
  assert.equal(MEDICATION_SOURCE.pages, 702);
  assert.equal(MEDICATIONS.length, 13);
  assert.equal(new Set(MEDICATIONS.map((m) => m.id)).size, 13);
  assert.equal(Object.keys(DRILL_PAGES).length, 19);
  for (const key in DRILL_PAGES) {
    const available = MEDICATIONS.filter((m) => m.cases.includes(key));
    assert.equal(available.length, 4, key);
    for (const m of available) for (const page of DRILL_PAGES[key]) assert(m.pages.includes(page));
  }
  assert.deepEqual(
    MEDICATIONS.filter((m) => m.cases.includes("slow"))
      .map((m) => m.id)
      .sort(),
    ["adenosine", "atropine", "epi", "fluid"],
  );
});

test("Only native medication actions or exact active drill headings resolve to medication records", () => {
  for (const m of MEDICATIONS) {
    assert.equal(medicationForButton(control({ drill: "act-" + m.id })), m);
    for (const drill of ["check", "give"])
      assert.equal(medicationForButton(control({ drill }, m.label)), m);
    for (const drill of [
      "cancel",
      "override",
      "act-survey",
      "act-oxygen",
      "act-unknown",
      "exception",
      "tab-meds",
    ])
      assert.equal(medicationForButton(control({ drill }, m.label)), null);
    assert.equal(medicationForButton(control({ drill: "give" }, m.label, true)), null);
  }
  assert.equal(medicationForButton(control({ drill: "give" }, "not in the game")), null);
  assert.equal(medicationForButton(null), null);
});

test("Reference selections preserve the game’s warnings and cannot create a new administration action", () => {
  assert.deepEqual(
    FORMULARY.map((m) => m.page),
    Array.from({ length: 60 }, (_, i) => 628 + i),
  );
  assert.deepEqual(
    FORMULARY.filter((m) => m.conflict).map((m) => m.page),
    [639, 670],
  );
  for (const [page, name] of [
    [658, "Ketamine"],
    [680, "Rocuronium"],
  ]) {
    const button = control({ phone: "page", page: String(page) });
    assert.equal(formularyForButton(button).name, name);
    assert.equal(medicationForButton(button), null);
    assert(!MEDICATIONS.some((m) => m.name.toLowerCase() === name.toLowerCase()));
  }
  for (const entry of FORMULARY) {
    for (const phone of ["raw", "page", "part"]) {
      const button = control({ phone, page: String(entry.page) });
      assert.equal(formularyForButton(button), entry);
    }
    assert(Object.isFrozen(entry));
  }
  assert.equal(formularyForButton(control({ phone: "page", page: "627" })), null);
  assert.equal(formularyForButton(control({ phone: "group", page: "658" })), null);
  assert.equal(formularyForButton(null), null);
});
