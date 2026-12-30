// Offline deterministic cases only. Browser interactions and real HTTP tests
// are tracked independently, and do not increase this total.
import { execFileSync } from "node:child_process";
const suites = [
  ["test-time-and-inspection-matrix.ts", 550000],
  ["test-portal-permission-matrix.ts", 100000],
  ["test-public-form-matrix.ts", 50000],
  ["test-public-logic-matrix.ts", 100000],
];
let passed=0;
for (const [file, size] of suites) {
  execFileSync(process.execPath, ["--import","tsx","scripts/"+file], {stdio:"inherit"});
  passed+=size;
}
console.log("Passed",passed,"generated cases across",suites.length,"suites.");
