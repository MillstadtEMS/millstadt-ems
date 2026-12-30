// Offline operational tests. One distinct production input counts as one case.
// Expected results come from calendar cutoffs, independent label sets and policies.
// A failing index is reproducible, and --sample runs a subset without adding cases.
import assert from "node:assert/strict";
import { appearanceAt } from "../lib/seasonal/season-clock";
import { chicagoDateTimeKey, type SeasonalThemePublicConfig } from "../lib/seasonal/themes";
import { withinDispatchWindow } from "../lib/cad/dispatch-window";
import { normalizeHoverSettings } from "../lib/cad/hoverSettings";
import { toPublicCall } from "../lib/cad/public-feed";
import { expirationStatus, expirationError, checkPeriod } from "../lib/truckcheck/expiration";
import { validateSchedule } from "../lib/truckcheck/schedule";
import { UNITS } from "../lib/truckcheck/units";

const sample = process.argv.includes("--sample");
assert.ok(process.argv.slice(2).every(v => v === "--sample"));
let total = 0, failures = 0;
function check(group: string, count: number, run: (i: number) => boolean) {
  const started = performance.now();
  let tested = 0, failed = 0;
  // A prime stride samples different combinations across the full input range.
  for (let i = 0; i < count; i += sample ? 101 : 1) {
    tested++;
    if (!run(i) && ++failed <= 5) console.error(group, "index", i);
  }
  failures += failed;
  total += tested;
  console.log(JSON.stringify({ group, tested, failed, elapsedMs: Math.round(performance.now() - started) }));
}

const fields = ["closed","totalTime","units","disposition","emsMutualAid","complaint","category","notes"];
const preferences = Array.from({length:256}, (_,mask) =>
  Object.fromEntries(fields.map((key,i) => [key, Boolean(mask & (1 << i))])));
const notes = [
  "", " (PRIVATE)", " (PRIVATE (INTERNAL))", " (PRIVATE) INTERNAL)",
  " (PRIVATE (Mutual Aid Given) INTERNAL)", " (PRIVATE (INTERNAL)", " (PRIVATE) (INTERNAL)", " (PRIVATE; INTERNAL)",
  " (PRIVATE ".repeat(9) + ")".repeat(9), " (PRIVATE ".repeat(12), " (PRIVATE\nINTERNAL)", " (PRIVATE   (INTERNAL)   PRIVATE)",
  " (PRIVATE\tINTERNAL)", " (PRIVATE (INTERNAL) (INTERNAL))", " (PRIVATE (INTERNAL; PRIVATE))", " (PRIVATE (INTERNAL))) PRIVATE",
];
const kinds = ["Exercise", "Training", "Test", "Practice", "Equipment drill", "Radio check", "Drill", "Test activity"];
const units = Array.from({ length:128 }, (_,mask) =>
  Array.from({length:7}, (_,i) => "TEST-" + i).filter((_,i) => mask & (1 << i)));
check("Dispatch visibility and staff note exclusion", 256*128*16*8, i => {
  const flags = i & 255;
  const setting = normalizeHoverSettings(preferences[flags]);
  const team = units[(i >> 8) & 127], kind = kinds[i >> 19];
  const label = [...team.map(x => "[" + x + "]"), kind].join(" ");
  const record = { units: team, category: kind, dispatchNature: label + notes[(i >> 15) & 15],
    classification:"Test", unitDispositions:{}, emsMutualAidAgencies:[],
    notes:"PRIVATE", editedBy:"PRIVATE", editedAt:"PRIVATE", gmailMessageId:"PRIVATE", eventNumber:"PRIVATE" };
  const out = toPublicCall(record, setting);
  return !setting.notes && out.dispatchNature === label && out.category === kind && out.units === team
    && !["notes","editedBy","editedAt","gmailMessageId","eventNumber"].some(k => Object.hasOwn(out,k))
    && Object.hasOwn(out, "classification") === Boolean(flags & 64)
    && Object.hasOwn(out, "unitDispositions") === Boolean(flags & 8)
    && Object.hasOwn(out, "emsMutualAidAgencies") === Boolean(flags & 16);
});

const unit = UNITS.find(v => v.number === "3935")!;
const keys = ["front","bravo1","bravo3","charlie","delta12","delta34","bay","dates","counts"];
const stock = ["Stocked","Low","Missing","Expired","Issue","Not Checked"];
const choices = [...Array<string[]>(7).fill(stock),
  ["All In Date","Expiring Soon","Expired","Not Checked"], ["Verified","Discrepancy","Not Checked"]];
check("All monthly M3935 status tuples", 6**7 * 4 * 3, i => {
  let n = i;
  let missingNote = false;
  const rows = choices.map((options,k) => {
    const finding = n % options.length;
    n = Math.floor(n / options.length);
    const comment = (i + k) % 13 ? "Recorded" : "  ";
    if (finding !== 0 && comment === "  ") missingNote = true;
    return { itemKey:"scheduled_monthly_" + keys[k], status: options[finding], comment };
  });
  const message = validateSchedule(unit,"monthly",rows);
  return missingNote ? !!message?.startsWith("Add a note") : message === null;
});

const day = 86400000;
const daily = Array.from({length: 5300}, (_,i) => new Date(Date.UTC(2024,0,1)+i*day).toISOString().slice(0,10));
const offsets = [-366,-365,-181,-91,-61,-31,-30,-29,-7,-2,-1,0,1,2,7,14,27,28,29,30,31,32,60,90,365];
const quantities = [-1,0,0.5,1,2,12,50,99999,100000,100001];
check("Supply expiration and inspection periods", 4000*25*10*5, i => {
  const delta = offsets[i % 25], quantity = quantities[Math.floor(i/25)%10];
  const variant = Math.floor(i/250)%5, base = Math.floor(i/1250) + 366;
  const today = daily[base], unknown = variant === 4;
  const row = {item: variant===2?" ":"Test", location: variant===3?"":"Bay", lot:"",
    expiresOn:daily[base+delta], quantity, unknown, action: variant===1?"":"Recorded"};
  const valid = quantity >= 1 && quantity <= 100000 && (variant===0 || (variant===1 && delta>30));
  const status = unknown ? "Unknown date" : delta<0 ? "Expired" : delta<=30 ? "Due soon" : "Current";
  const quarter = "111222333444"[Number(today.slice(5,7))-1];
  return expirationStatus(row,today) === status && (expirationError([row],today) === null) === valid
    && checkPeriod(today,"quarterly") === today.slice(0,4) + "-Q" + quarter;
});

// 500 dispatch instants on both sides of DST transitions, the turn of the
// year and the leap day. Exercise every millisecond within 2.5 s of each edge.
const changes = ["2026-03-08T08:00Z","2026-11-01T07:00Z","2027-01-01T06:00Z","2028-02-29T06:00Z","2028-03-12T08:00Z"].map(s=>Date.parse(s));
check("Dispatch start and two-hour expiry", 500 * 10000, i => {
  const launch = changes[Math.floor(i/1000000)] + (Math.floor(i/10000)%100 - 50)*60000;
  const end = i%10000 >= 5000;
  const now = launch + (end ? 7200000 : 0) + i%5000 - 2500;
  return withinDispatchWindow(launch, now, 120) === (end ? i%5000 < 2500 : i%5000 >= 2500);
});

// Independent UTC cutoffs for Chicago, with a one-time exception for 2026.
const windows = [2025,2026,2027,2028,2029,2030].map(y => [
  Date.UTC(y,10,18,6), y===2026 ? Date.UTC(2026,11,29,6) : Date.UTC(y+1,0,2,6),
]);
const summer = [[9,2],[8,1],[14,7],[12,5],[11,4],[10,3]].map(([march,nov],i) =>
  [Date.UTC(i+2025,2,march,8), Date.UTC(i+2025,10,nov,7)]);
const config: SeasonalThemePublicConfig = {disabled:false, override:null, windows:[], initialTheme:"normal"};
const query = new URLSearchParams();
check("Consecutive Chicago minutes and seasonal status", 2446464, i => {
  const instant = Date.UTC(2025,10,17) + i*60000;
  const local = instant - (summer.some(([from,to]) => instant>=from && instant<to) ? 5 : 6)*3600000;
  const expected = windows.some(([from,to]) => instant>=from && instant<to);
  const utc = new Date(instant);
  return chicagoDateTimeKey(utc)===new Date(local).toISOString().slice(0,16)
    && appearanceAt(config,query,utc)===(expected?"winter":"normal");
});
console.log(JSON.stringify({ sample, total, failures }));
assert.equal(failures, 0);
if (!sample) assert.equal(total, 20000000);
