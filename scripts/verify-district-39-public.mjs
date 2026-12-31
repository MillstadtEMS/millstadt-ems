// Verify the public game independently of the access-controlled flight viewer.
// The signing workflow authenticates the JSON, which binds paths and bytes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sha256 = b => createHash('sha256').update(b).digest('hex');
const manifest = readFileSync('public/games/district-39-release.json');
const release = JSON.parse(manifest);
const root = 'public/games/street-shift';
const digest = sha256(manifest);
assert.equal(release.root, '/games/street-shift/');
assert.equal(release.name, 'District 39');
assert(Number.isSafeInteger(release.build) && release.build > 0);
if (process.argv.length > 2) {
  assert.equal(process.argv.length, 3);
  assert.equal(process.argv[2], 'release/d39-public-' + release.build + '-' + digest);
}
const retained = new Set(release.retainedFiles);
assert.equal(retained.size, release.retainedFiles.length);
const active = new Map();
const earlier = new Map();
function walk(folder) {
  const source = join(root, folder);
  assert(lstatSync(source).isDirectory(), source);
  for (const part of readdirSync(source)) {
    const relative = folder ? folder + '/' + part : part;
    assert(!/[\x00-\x1f\\]/.test(part) && !part.startsWith('.'), relative);
    const path = join(root, relative);
    const item = lstatSync(path);
    if (item.isDirectory()) {
      walk(relative);
      continue;
    }
    assert(item.isFile() && item.size > 0, relative);
    const target = retained.has(relative) ? earlier : active;
    target.set(relative, sha256(readFileSync(path)));
  }
}
walk('');
const inventory = records => sha256([...records.keys()].sort()
  .map(name => records.get(name) + '  ' + name + '\n').join(''));
assert.equal(earlier.size, retained.size, 'Missing retained asset');
assert.equal(inventory(earlier), release.retainedSha256, 'Retained asset changed');
assert.equal(active.size, release.files);
assert.equal(inventory(active), release.inventorySha256, 'Public package changed');
assert.equal(active.get('index.html'), release.indexSha256);
assert.equal(active.get('street-shift-sw.js'), release.workerSha256);
const games = [...active.keys()].filter(p => /^community\/arcade\/[^/]+\.html$/.test(p));
assert.equal(games.length, release.games);
const worker = readFileSync(join(root, 'street-shift-sw.js'), 'utf8');
const declarations = [...worker.matchAll(/^const integrity=(\{[^\r\n]*\});$/gm)];
assert.equal(declarations.length, 1);
const pins = JSON.parse(declarations[0][1]);
assert(Object.hasOwn(pins, 'index.html'));
assert.equal(Object.keys(pins).length, release.integrityPins);
for (const [path, sri] of Object.entries(pins)) {
  assert(active.has(path), path);
  assert.equal(sri, 'sha256-' + Buffer.from(active.get(path), 'hex').toString('base64'), path);
}
console.log('District 39 build', release.build, 'files', active.size, 'games', games.length,
  'integrity checks', Object.keys(pins).length, 'manifest SHA-256', digest);
