// Run the trusted main copy in a clean checkout. The caller supplies the SHA
// it fetched from street-shift-dev and handles concurrency and publication.
// Only the index is updated. No code from the candidate is checked out or run.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { checkBundledRelease, isReleaseUpdate } from './street-shift-clearance.mjs';

const site = 'public/games/street-shift/';
const data = 'public/street-shift-dev/';
const manifest = 'app/dev/current.json';
const sw = site + 'street-shift-sw.js';
const practice = ['bay', 'map', 'tour', 'turn'];
const payloads = ['game', 'flight', ...practice].map(name => data + name + '.bin');
const roots = [manifest, site.slice(0, -1), ...payloads];
const idPattern = /^[a-f0-9]{40}$/;
const digestPattern = /^[a-f0-9]{64}$/;
// Preserve ordinary names, including spaces. Dot paths, controls, and backslashes
// are unsuitable for a public release or a portable Git index.
function publicPath(path) {
  return path.split('/').every(part => part.length && !part.startsWith('.') &&
    !/[\x00-\x1f\x7f\\]/.test(part));
}

function cachePath(path) {
  return path !== '__proto__' && publicPath(path) && path === path.trim() && !/[#%?:]/.test(path);
}
const zero = '0'.repeat(40);
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function requireState(value, message) {
  if (!value) throw new Error(message);
}

function git(args, input) {
  return execFileSync('git', args, { input, maxBuffer: 128 * 1024 * 1024, stdio: ['pipe', 'pipe', 'pipe'] });
}

function line(args) {
  return utf8.decode(git(args)).trim();
}

function tree(ref) {
  const files = new Map();
  for (const row of utf8.decode(git(['ls-tree', '-r', '-z', '--full-tree', ref, '--', ...roots])).split('\0')) {
    if (!row) continue;
    const entry = /^(100644|100755) blob ([a-f0-9]{40})\t(.+)$/.exec(row);
    requireState(entry, 'A release path contains a non-regular file');
    const [, mode, oid, path] = entry;
    requireState(path === manifest || (path.startsWith(site) && publicPath(path.slice(site.length))) ||
      payloads.includes(path),
    'Unexpected release path: ' + path);
    files.set(path, { mode, oid });
  }
  return files;
}

function blob(entry, label) {
  requireState(entry, 'Missing ' + label);
  return git(['cat-file', 'blob', entry.oid]);
}

function fileText(files, path) {
  return utf8.decode(blob(files.get(path), path));
}

function signedRelease(files, key) {
  const envelope = JSON.parse(fileText(files, manifest));
  requireState(typeof envelope.message === 'string' && envelope.message.length <= 1200 &&
    typeof envelope.signature === 'string' && /^[A-Za-z0-9+/]{86}==$/.test(envelope.signature) &&
    verify(null, Buffer.from(envelope.message), key, Buffer.from(envelope.signature, 'base64')),
  'Invalid Street Shift release signature');
  const release = JSON.parse(envelope.message);
  requireState(typeof release.id === 'string' && /^[a-f0-9]{8}$/.test(release.id) &&
    Number.isSafeInteger(release.created) && release.created >= 0 &&
    [release.seed, release.webHash, release.flight, release.game].every(v => typeof v === 'string' && digestPattern.test(v)),
  'Malformed signed release');
  if (release.exercises !== undefined) {
    requireState(release.exercises && !Array.isArray(release.exercises) &&
      Object.keys(release.exercises).sort().join(',') === practice.join(',') &&
      Object.values(release.exercises).every(v => typeof v === 'string' && digestPattern.test(v)),
    'Malformed signed practice asset list');
  }
  return { release, message: envelope.message, signature: envelope.signature };
}

const hashes = new Map();
function checkHash(files, path, expected, encoding = 'hex') {
  const entry = files.get(path);
  requireState(entry, 'Missing ' + path);
  if (!hashes.has(entry.oid)) {
    hashes.set(entry.oid, createHash('sha256').update(blob(entry, path)).digest());
  }
  requireState(hashes.get(entry.oid).toString(encoding) === expected, 'Digest mismatch for ' + path);
}

function worker(files) {
  const text = fileText(files, sw);
  const versionLine = /^const version=prefix\+'([A-Za-z0-9+/]{43}=)';$/gm;
  const assetsLine = /^const integrity=(\{[^\r\n]*\});$/gm;
  const versions = [...text.matchAll(versionLine)];
  const maps = [...text.matchAll(assetsLine)];
  requireState(versions.length === 1 && maps.length === 1, 'Unrecognized offline worker');
  const assets = JSON.parse(maps[0][1]);
  requireState(Object.hasOwn(assets, 'index.html'), 'Offline worker does not cache the game');
  for (const [path, integrity] of Object.entries(assets)) {
    requireState(cachePath(path) && typeof integrity === 'string' &&
      /^sha256-[A-Za-z0-9+/]{43}=$/.test(integrity), 'Invalid offline asset declaration');
    checkHash(files, site + path, integrity.slice(7), 'base64');
  }
  return {
    template: text.replace(versionLine, '<VERSION>').replace(assetsLine, '<INTEGRITY>'),
    version: versions[0][1],
    values: Object.entries(assets).sort(([a], [b]) => a.localeCompare(b)),
  };
}

function verifyFiles(files, release) {
  checkHash(files, site + 'index.html', release.webHash);
  if (release.workerHash !== undefined) checkHash(files, sw, release.workerHash);
  for (const [name, digest] of Object.entries({
    game: release.game, flight: release.flight, ...release.exercises,
  })) checkHash(files, data + name + '.bin', digest);
  return worker(files);
}

function compareWorkers(main, next) {
  requireState(main.template === next.template,
    'Offline worker logic changed; review it on main first');
  requireState(main.version !== next.version || JSON.stringify(main.values) === JSON.stringify(next.values),
    'Offline content changed without rotating the cache version');
}

function equal(left, right) {
  return left?.oid === right?.oid && left?.mode === right?.mode;
}

function ancestor(older, newer) {
  const test = spawnSync('git', ['merge-base', '--is-ancestor', older, newer]);
  requireState([0, 1].includes(test.status), 'Unable to verify release ancestry');
  return test.status === 0;
}

function baseline(head, source, currentFiles, current) {
  const common = line(['merge-base', head, source]);
  if (common === head) return currentFiles;
  // A previous path-only promotion may have a different commit ID from its
  // source. Use its immutable published tag only when it carries the exact
  // manifest already trusted on main and is further along this source history.
  const tag = spawnSync('git', ['rev-parse', '--verify', '--quiet', 'refs/tags/dev-data-' + current.id + '^{commit}'], {encoding: 'utf8'});
  requireState([0, 1].includes(tag.status), 'Unable to inspect previous release tag');
  if (tag.status === 0) {
    const prior = tag.stdout.trim();
    if (ancestor(common, prior) && ancestor(prior, source)) {
      const tagged = tree(prior);
      if (equal(tagged.get(manifest), currentFiles.get(manifest))) return tagged;
    }
  }
  return tree(common);
}

function promote(source) {
  const rehearse = process.argv.length === 4 && process.argv[3] === '--rehearse';
  requireState(idPattern.test(source ?? '') && (process.argv.length === 3 || rehearse),
    'Supply one full candidate commit SHA and optionally --rehearse');
  requireState(!rehearse || process.env.GITHUB_ACTIONS !== 'true', 'Rehearsal is local only');
  const head = line(['rev-parse', '--verify', 'HEAD^{commit}']);
  requireState(line(['rev-parse', '--verify', source + '^{commit}']) === source, 'Candidate must be a commit');
  requireState(!git(['status', '--porcelain=v1', '-z']).length, 'Start from a clean checkout and index');
  const key = createPublicKey(git(['show', head + ':app/dev/signing-public.pem']));
  requireState(key.asymmetricKeyType === 'ed25519', 'Expected the trusted Ed25519 release key');
  const mainFiles = tree(head);
  const sourceFiles = tree(source);
  const current = signedRelease(mainFiles, key);
  const next = signedRelease(sourceFiles, key);
  checkBundledRelease(current.release);
  const updated = isReleaseUpdate(current, next, rehearse);
  const mainWorker = verifyFiles(mainFiles, current.release);
  const sourceWorker = verifyFiles(sourceFiles, next.release);
  compareWorkers(mainWorker, sourceWorker);
  const {id} = next.release;
  if (!updated) return 'unchanged ' + id;
  const base = baseline(head, source, mainFiles, current.release);
  const result = new Map(mainFiles);
  const updates = [];
  for (const path of new Set([...base.keys(), ...sourceFiles.keys()])) {
    const old = base.get(path), candidate = sourceFiles.get(path), main = mainFiles.get(path);
    // Older releases signed game and flight only. Never copy other binary payloads
    // without a digest, even when the source retains these files.
    if (candidate && path.startsWith(data) && !next.release.exercises &&
        path !== data + 'game.bin' && path !== data + 'flight.bin') continue;
    if (equal(old, candidate) || equal(main, candidate)) continue;
    requireState(equal(main, old), 'Conflicting changes on main: ' + path);
    if (candidate) result.set(path, candidate);
    else result.delete(path);
    updates.push((candidate ? candidate.mode + ' ' + candidate.oid : '0 ' + zero) + '\t' + path + '\0');
  }
  // git update-index otherwise permits a/b to implicitly remove a (or a/extra).
  // Reject file/directory collisions created by combining independent edits.
  for (const path of result.keys()) {
    let slash = path.indexOf('/');
    while (slash !== -1) {
      requireState(!result.has(path.slice(0, slash)), 'File/directory conflict on main: ' + path);
      slash = path.indexOf('/', slash + 1);
    }
  }
  requireState(equal(result.get(manifest), sourceFiles.get(manifest)), 'New manifest cannot be staged');
  compareWorkers(mainWorker, verifyFiles(result, next.release));
  git(['update-index', '-z', '--index-info'], Buffer.from(updates.join('')));
  return 'staged ' + id;
}

try {
  console.log(promote(process.argv[2]));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
