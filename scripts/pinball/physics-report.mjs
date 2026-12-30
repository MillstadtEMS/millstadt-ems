// Combine disjoint recorded trial ranges only when they are complete and
// correspond to the source under test. Usage: node physics-report.mjs file...
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { missions } from '../../public/games/first-responder-pinball/rules.js';
const physics = createHash('sha256').update(readFileSync(new URL('../../public/games/first-responder-pinball/physics.js', import.meta.url))).digest('hex');
const runs = process.argv.slice(2).map(file => JSON.parse(readFileSync(file, 'utf8')));
assert.ok(runs.length);
const count = runs[0].count, offsets = new Set();
for (const r of runs) {
  assert.equal(r.sha256, physics);
  assert.equal(r.stride, runs.length);
  assert.equal(r.count, count);
  assert.ok(Number.isInteger(r.start) && r.start >= 0 && r.start < r.stride);
  assert.ok(!offsets.has(r.start));
  offsets.add(r.start);
}
const summaries = [];
const total = name => summaries.reduce((acc, s) => acc + s[name], 0);
const tableNames = ['Code 3', 'Working Fire', 'Night Patrol', 'All Call'];
for (const [i, name] of tableNames.entries()) {
  const summary = {name};
  for (const run of runs) {
    const r = run.reports[i];
    assert.equal(r.table, i);
    for (const [k, value] of Object.entries(r)) {
      if (k === 'table' || k === 'ms') continue;
      if (k.startsWith('max')) summary[k] = Math.max(summary[k] || 0, value);
      else if (typeof value === 'number') summary[k] = (summary[k] || 0) + value;
      else {
        const nested = summary[k] ||= {};
        for (const [key, n] of Object.entries(value)) {
          if (k === 'routes') nested[key] = Math.min(nested[key] ?? Infinity, n);
          else nested[key] = (nested[key] || 0) + n;
        }
      }
    }
  }
  summary.seconds = Math.round(summary.seconds * 10) / 10;
  summary.witnessedMissions = Object.keys(summary.routes).length;
  summary.missingMissions = missions[i].filter(c => !(c.id in summary.routes)).map(c => c.id);
  summaries.push(summary);
  assert.equal(summary.trials, count);
}
const fails = runs.flatMap(run => run.fails);
const totals = Object.fromEntries(['trials', 'launches', 'exited', 'multi', 'quick', 'assisted', 'stillPlaying45s', 'drains', 'seconds', 'witnessedMissions', 'jammed', 'bounds', 'crossed', 'misses'].map(k => [k, total(k)]));
console.log(JSON.stringify({ physics, totals, fails, summaries }, null, 2));
if (fails.length || totals.witnessedMissions < 100 || totals.exited !== totals.launches || totals.launches !== totals.trials) process.exitCode = 1;
