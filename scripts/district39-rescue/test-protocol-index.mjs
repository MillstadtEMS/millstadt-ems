import test from "node:test";
import assert from "node:assert/strict";
import { PROTOCOLS } from "../../public/games/district39-rescue/protocol-index.mjs";
import { FORMULARY } from "../../public/games/district39-rescue/medication-catalog.mjs";

test("The March 2026 phone index assigns each indexed page to exactly one topic", () => {
  assert.equal(PROTOCOLS.length, 208);
  assert.equal(new Set(PROTOCOLS.map((p) => p.id)).size, 208);
  const pages = new Set();
  for (const p of PROTOCOLS) {
    assert.ok(p.title && p.doc && p.pages.length, p.id);
    for (const [index, page] of p.pages.entries()) {
      assert.ok(Number.isInteger(page) && page > 0 && page <= 702, p.id);
      assert.ok(!index || page > p.pages[index - 1], p.id);
      assert.ok(!pages.has(page), p.id);
      pages.add(page);
    }
  }
  assert.equal(pages.size, 545);
  for (const med of FORMULARY) assert.ok(pages.has(med.page), med.name);
  assert.deepEqual(PROTOCOLS.find((p) => p.title === "Medical Shock").pages, [77, 78, 79, 80, 81, 82, 83]);
});
