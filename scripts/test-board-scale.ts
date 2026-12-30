// node --import tsx scripts/test-board-scale.ts            (5,000,000 scenarios)
// node --import tsx scripts/test-board-scale.ts --sample   (50,000, every hundredth)
// Offline tests of the quorum calculation used on the board home, meetings
// list and meeting details. These exercise planned attendance, not official
// attendance, login, database access or a browser. Sizes are synthetic.
import assert from "node:assert/strict";
import { computeQuorum, type AttendanceRow, type Quorum } from "../lib/board/governance";

const sample = process.argv.includes("--sample");
assert.ok(process.argv.slice(2).every(arg => arg === "--sample"), "Only --sample is supported");
const started = performance.now();
const statuses: Record<Quorum["status"], number> = {
  "Quorum Confirmed": 0,
  "Quorum Expected": 0,
  "Quorum at Risk": 0,
  "Quorum Not Expected": 0,
  "Quorum Not Yet Known": 0,
};

const labels: AttendanceRow["response"][] = [
  "Attending", "Attending Remotely", "Tentative",
  "Not Attending", "Excused Absence Requested", "No Response",
];
const roster: AttendanceRow[] = Array.from({ length: 21 }, (_, i) => ({
  userId: `test-${i}`, name: `Synthetic ${i}`, officerTitle: null,
  response: "No Response", confirmedStatus: null, note: null,
}));

// Independent oracle: fill seats in order of certainty. Each position gives
// the status of a rule requiring that many seats. Neither kind of absence
// fills a seat. Until someone replies the forecast is unknown even if the
// configured rule requests more members than the current roster contains.
function seatForecast(yes: number, maybe: number, unanswered: number, size: number) {
  const seats: Quorum["status"][] = Array(size + 1).fill("Quorum Not Expected");
  if (unanswered === size) return seats.fill("Quorum Not Yet Known");
  let seat = 0;
  for (let i = 0; i < yes; i++) seats[seat++] = "Quorum Confirmed";
  for (let i = 0; i < maybe; i++) seats[seat++] = "Quorum Expected";
  for (let i = 0; i < unanswered; i++) seats[seat++] = "Quorum at Risk";
  return seats;
}

let total = 0, failures = 0, profiles = 0, candidates = 0;
let defaultRules = 0, overCapacity = 0;
const stride = sample ? 100 : 1;
const sizes: number[] = [];

// Enumerate each weak composition of n members into six responses exactly
// once. A scenario key consists of those six counts and one threshold.
// n=0..20 covers all n+1 thresholds (including an unattainable threshold):
// sum[(n+1) * C(n+5,5)] = 4,177,030. For n=21 take 12 distinct thresholds
// per profile and one extra in 33,610 of the 65,780 profiles. Rotate the
// starting threshold to exercise both low and high rules throughout.
for (let n = 0; n <= 21; n++) {
  let ordinal = 0;
  const before = total;
  for (let present = 0; present <= n; present++)
  for (let remote = 0; remote <= n - present; remote++)
  for (let tentative = 0; tentative <= n - present - remote; tentative++)
  for (let declined = 0; declined <= n - present - remote - tentative; declined++)
  for (let excused = 0; excused <= n - present - remote - tentative - declined; excused++) {
    const unanswered = n - present - remote - tentative - declined - excused;
    const width = n === 21 ? (ordinal < 33_610 ? 13 : 12) : n + 1;
    const start = n === 21 ? (ordinal * 7) % 22 : 0;
    ordinal++;
    const first = (stride - candidates % stride) % stride;
    candidates += width;
    if (first >= width) continue;
    profiles++;
    const counts = [present, remote, tentative, declined, excused, unanswered];
    const attendance = roster.slice(0, n);
    let member = 0;
    for (let group = 0; group < labels.length; group++) {
      for (let i = 0; i < counts[group]; i++) attendance[member++].response = labels[group];
    }
    const seats = seatForecast(present + remote, tentative, unanswered, n);
    for (let offset = first; offset < width; offset += stride) {
      const index = (start + offset) % (n + 1);
      const required = index + 1;
      const isDefault = required === 3 && ordinal % 2 === 0;
      const actual = computeQuorum(attendance, required, isDefault);
      const expected = seats[index];
      total++;
      statuses[expected]++;
      if (isDefault) defaultRules++;
      if (required > n) overCapacity++;
      if (actual.status !== expected || actual.eligible !== n ||
          actual.required !== required || actual.requiredIsDefault !== isDefault ||
          actual.attending !== present || actual.remote !== remote ||
          actual.tentative !== tentative || actual.noResponse !== unanswered ||
          actual.notAttending !== declined + excused) {
        if (++failures <= 5) console.error("Quorum mismatch", { counts, required, isDefault, expected, actual });
      }
    }
  }
  sizes.push(total - before);
  if (n === 20) assert.equal(candidates, 4_177_030);
  if (n === 21) assert.equal(ordinal, 65_780);
}

console.log(JSON.stringify({
  sample, total, profiles, statuses, defaultRules, overCapacity, sizes, failures,
  elapsedMs: Math.round(performance.now() - started),
}));
assert.equal(candidates, 5_000_000);
assert.equal(total, sample ? 50_000 : 5_000_000);
if (!sample) assert.equal(profiles, 296_010);
assert.ok(Object.values(statuses).every(count => count > 0));
assert.equal(failures, 0);
