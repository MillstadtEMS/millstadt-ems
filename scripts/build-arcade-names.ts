// Offline only. Does not modify the running allowlist in candidate mode.
// Usage, attribution and review process are in docs/EMS_ARCADE_NAMES.md.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { approvedFingerprint, forbiddenPart, plain } from "../lib/ems-arcade/names/policy";
import { validShape } from "../lib/ems-arcade/names";
import blocked from "../lib/ems-arcade/names/blocked.json";

const hashes = new Set(blocked);
const [dir, dictionary, out, refused, starter] = process.argv.slice(2);
const header = "decision,name,review_note";

if (dir === "--publish-reviewed") {
  // The release manager must explicitly approve every retained row in the CSV.
  const [first, ...rows] = readFileSync(dictionary, "utf8").trim().split(/\r?\n/);
  if (first !== header || !rows.length) throw Error("Expected a reviewed CSV");
  const names = new Set<string>();
  const seen = new Set<string>();
  for (const [i, row] of rows.entries()) {
    const columns = row.split(",");
    const [decision, name] = columns;
    // A second row must never turn an earlier exclusion into an approval.
    if (columns.length !== 3 || !/^[A-Za-z'-]+$/.test(name ?? "") || seen.has(name.toLowerCase())) {
      throw Error("Malformed or duplicate entry on row " + (i + 2));
    }
    seen.add(name.toLowerCase());
    if (decision === "EXCLUDE") continue;
    if (decision !== "APPROVE" || !validShape(name) || forbiddenPart(plain(name), hashes)) {
      throw Error("Unreviewed or disallowed entry on row " + (i + 2));
    }
    names.add(approvedFingerprint(plain(name)));
  }
  if (!names.size) throw Error("No names approved");
  writeFileSync("lib/ems-arcade/names/approved.json", JSON.stringify([...names].sort(), null, 2) + "\n");
} else {
  const years = readdirSync(dir).filter(f => /^yob\d{4}\.txt$/.test(f)).sort();
  const latest = Number(years.at(-1)?.slice(3, 7));
  if (!out || !latest || latest < 2025) throw Error("Expected national SSA files through at least 2025");
  const since = latest - 9;
  const total = new Map<string, number>();
  const recent = new Map<string, number>();
  for (let year = 1940; year <= latest; year++) {
    const data = readFileSync(join(dir, "yob" + year + ".txt"), "utf8").trim();
    for (const row of data.split(/\r?\n/)) {
      if (!/^[A-Za-z]+,[MF],\d+$/.test(row)) throw Error("Malformed national file for " + year);
      const [name, , births] = row.toLowerCase().split(",");
      total.set(name, (total.get(name) ?? 0) + Number(births));
      if (year >= since) recent.set(name, (recent.get(name) ?? 0) + Number(births));
    }
  }
  const top = [...recent].sort(([a, n], [b, m]) => m - n || (a < b ? -1 : 1)).slice(0, 20000);
  if (top.length !== 20000) throw Error("Incomplete input");
  const candidates = new Set(top.map(([n]) => n));
  for (const [name, births] of total) if (births >= 1000) candidates.add(name);
  const ssaCount = candidates.size;
  if (starter) {
    for (const name of readFileSync(starter, "utf8").toLowerCase().split(/\r?\n/)) {
      if (/^[a-z'-]+$/.test(name)) candidates.add(name);
    }
  }
  const words = new Set(readFileSync(dictionary, "utf8").split(/\r?\n/).filter(w => /^[a-z]+$/.test(w)));
  const plateMatches = new Set(refused ? readFileSync(refused, "utf8").toLowerCase().split(/\r?\n/) : []);
  const review: string[] = [];
  const excluded: string[] = [];
  let ordinary = 0;
  for (const n of [...candidates].sort()) {
    if (!validShape(n) || forbiddenPart(n, hashes)) {
      excluded.push("EXCLUDE," + n + "," + (validShape(n) ? "policy" : "length"));
      continue;
    }
    const common = words.has(n);
    if (common) ordinary++;
    const priority = plateMatches.has(n) || ["molly", "peter", "karen"].includes(n);
    review.push("REVIEW," + n + "," + (priority ? "check_context" : common ? "dictionary" : "name"));
  }
  const rank = (row: string) => row.endsWith("check_context") ? 0 : row.endsWith("dictionary") ? 1 : 2;
  review.sort((a, b) => rank(a) - rank(b));
  writeFileSync(out, [header, ...review, ...excluded].join("\n") + "\n");
  console.log({since, latest, ssaCount, total: candidates.size, excluded: excluded.length, ordinary, review: review.length});
}
