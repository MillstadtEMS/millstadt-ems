// Disconnected runs only. Count successful inputs reported by each child.
// Browser, HTTP, sample and previous regression runs are never added to this total.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const suites = [["public", 5000000], ["board", 5000000], ["operations", 20000000]];
let passed = 0;
for (const [area, count] of suites) {
  const output = execFileSync(process.execPath, ["--import","tsx","scripts/test-"+area+"-scale.ts"], {encoding:"utf8"});
  process.stdout.write(output);
  const result = JSON.parse(output.trim().split("\n").at(-1));
  assert.equal(result.sample, false);
  assert.equal(result.failures, 0);
  assert.equal(result.total, count);
  passed += result.total;
}
assert.equal(passed, 30000000);
console.log(JSON.stringify({passed, failed:0}));
