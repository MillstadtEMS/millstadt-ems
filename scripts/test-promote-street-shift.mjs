import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./promote-street-shift.mjs', import.meta.url));
const gameRoot = 'public/games/street-shift';
const game = gameRoot + '/index.html';
const worker = gameRoot + '/street-shift-sw.js';
const envelope = 'app/dev/current.json';
const trustedKey = 'app/dev/signing-public.pem';
const website = 'app/page.tsx';
const assets = ['flight', 'game', 'bay', 'map', 'tour', 'turn'];
const payload = name => 'public/street-shift-dev/' + name + '.bin';
const hash = (bytes, encoding = 'hex') => createHash('sha256').update(bytes).digest(encoding);
const created = Date.UTC(2026, 0, 1);
const initial = '11111111';
const next = '22222222';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'street-shift-promotion-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trimEnd();
  function write(path, value) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), value);
  }
  function commit(subject) {
    git('add', '--all');
    git('-c', 'commit.gpgSign=false', 'commit', '--quiet', '-m', subject);
    return git('rev-parse', 'HEAD');
  }
  // Each fixture has an independent, in-memory signing identity. The test has
  // no production credential and makes no network requests.
  const keys = generateKeyPairSync('ed25519');
  function release(id, timestamp, { keys: identity = keys, legacy, fields, editWorker } = {}) {
    const html = '<!doctype html><title>fixture ' + id + '</title>\n';
    const releaseData = { id, created: timestamp, seed: hash('fixture seed'), webHash: hash(html) };
    const exercises = {};
    for (const name of assets) {
      const blob = Buffer.from('fixture blob\0' + name + ':' + id);
      write(payload(name), blob);
      if (name === 'flight' || name === 'game') releaseData[name] = hash(blob);
      else exercises[name] = hash(blob);
    }
    releaseData.exercises = exercises;
    write(game, html);
    const integrity = { 'index.html': 'sha256-' + hash(html, 'base64') };
    const content = [
      "const prefix='street-shift-app-';",
      "const version=prefix+'" + hash('cache ' + id, 'base64') + "';",
      'const integrity=' + JSON.stringify(integrity) + ';',
      '// Inert service worker fixture', '',
    ].join('\n');
    const script = editWorker ? editWorker(content) : content;
    write(worker, script);
    if (!legacy) Object.assign(releaseData, {
      source: id + 'a'.repeat(32), clearance: 'b'.repeat(40), workerHash: hash(script),
    }, fields);
    const message = JSON.stringify(releaseData);
    write(envelope, JSON.stringify({ message, signature: sign(null, Buffer.from(message), identity.privateKey).toString('base64') }));
  }
  function promote(candidate, args = [], actions = false) {
    const run = spawnSync(process.execPath, [cli, candidate, ...args], {
      cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: String(actions) },
    });
    assert.ifError(run.error);
    return run;
  }
  function candidate(options = {}) {
    git('switch', '--quiet', '-c', 'incoming', 'fixture-baseline');
    release(options.id ?? next, options.timestamp ?? created + 1000, options);
    options.prepare?.(write, dir);
    const sha = commit('Incoming release');
    git('switch', '--quiet', 'main');
    return sha;
  }

  git('init', '--quiet', '-b', 'main');
  git('config', 'user.email', 'street-shift-test@example.invalid');
  git('config', 'user.name', 'Street Shift fixture');
  write(trustedKey, keys.publicKey.export({ type: 'spki', format: 'pem' }));
  write('app/dev/publisher.bin', 'fixture publisher metadata');
  write(website, 'original website\n');
  release(initial, created, { legacy: true });
  commit('Published baseline');
  git('tag', 'fixture-baseline');
  git('tag', 'dev-data-' + initial);
  write(website, 'new main-only content\n');
  commit('Independent website change');
  return { dir, git, write, commit, promote, candidate };
}

test('advances the signed release and preserves independent website edits', t => {
  const repo = fixture(t);
  const incoming = repo.candidate({ prepare(write) {
    write(website, 'older channel-side website\n');
    write('app/irrelevant-preview.tsx', 'preview-only\n');
  } });
  const result = repo.promote(incoming);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /staged.*22222222/i);
  const changed = repo.git('diff', '--cached', '--name-only').split('\n').sort();
  assert.deepEqual(changed, [envelope, game, worker, ...assets.map(payload)].sort());
  // Compare exact blob IDs, including the binary payloads.
  for (const path of changed) {
    assert.equal(repo.git('rev-parse', ':' + path), repo.git('rev-parse', incoming + ':' + path), path);
  }
  assert.equal(repo.git('show', ':' + website), 'new main-only content');
});

test('an identical signed release is a no-op', t => {
  const repo = fixture(t);
  const oldTree = repo.git('write-tree');
  const result = repo.promote(repo.git('rev-parse', 'fixture-baseline'));
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /unchanged.*11111111/i);
  assert.equal(repo.git('write-tree'), oldTree);
});

test('stages a signed rehearsal only with the explicit local flag', t => {
  const repo = fixture(t);
  const incoming = repo.candidate({ fields: { clearance: 'rehearsal' } });
  const result = repo.promote(incoming, ['--rehearse']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'staged ' + next);
  assert.equal(repo.git('rev-parse', ':' + worker), repo.git('rev-parse', incoming + ':' + worker));
});

const invalidCandidates = {
  'public game changed after signing': { prepare: write => write(game, 'damaged fixture') },
  'last exercise changed after signing': { prepare: write => write(payload('turn'), 'incomplete exercise') },
  'release signed with an unrelated test identity': { keys: generateKeyPairSync('ed25519') },
  'older signed release': { timestamp: created - 1000 },
  'a reused ID despite a newer timestamp': { id: initial },
  'a new legacy release': { legacy: true },
  'a missing signed source': { fields: { source: undefined } },
  'a different source prefix': { fields: { source: '1'.repeat(40) } },
  'a shortened source': { fields: { source: next } },
  'uppercase source hex': { fields: { source: next + 'A'.repeat(32) } },
  'missing clearance': { fields: { clearance: undefined } },
  'zero clearance': { fields: { clearance: '0'.repeat(40) } },
  'an uppercase clearance': { fields: { clearance: 'A'.repeat(40) } },
  'an array instead of a clearance': { fields: { clearance: ['c'.repeat(40)] } },
  'a missing worker hash': { fields: { workerHash: undefined } },
  'an invalid worker hash': { fields: { workerHash: 'g'.repeat(64) } },
  'a signed hash of another worker': { fields: { workerHash: hash('another worker') }, error: /Digest mismatch.*street-shift-sw/ },
  'an unauthorized rehearsal': { fields: { clearance: 'rehearsal' } },
  'an actual release in rehearsal mode': { args: ['--rehearse'] },
  'a rehearsal on Actions': { fields: { clearance: 'rehearsal' }, args: ['--rehearse'], actions: true, error: /local only/ },
  'a signed rehearsal with a mismatched worker': {
    fields: { clearance: 'rehearsal', workerHash: hash('bad worker') }, args: ['--rehearse'], error: /Digest mismatch.*street-shift-sw/,
  },
  'a misspelled verification mode': { args: ['--rehearsal'] },
  'a second option after rehearsal': { fields: { clearance: 'rehearsal' }, args: ['--rehearse', '--other'] },
  'different signed release with the same timestamp': { timestamp: created },
  'signed offline integrity differs from content': {
    editWorker: script => script.replace(/sha256-[\w+/=]+/, 'sha256-' + hash('incorrect fixture', 'base64')),
    error: /Digest mismatch.*index\.html/,
  },
  'offline integrity differs from content': { prepare(write, dir) {
    const contents = readFileSync(join(dir, worker), 'utf8').replace(/sha256-[\w+/=]+/, 'sha256-' + hash('wrong fixture', 'base64'));
    write(worker, contents);
  } },
};

for (const [description, options] of Object.entries(invalidCandidates)) {
  test('rejects ' + description + ' without partly staging a release', t => {
    const repo = fixture(t);
    const incoming = repo.candidate(options);
    const oldTree = repo.git('write-tree');
    const oldStatus = repo.git('status', '--porcelain');
    const result = repo.promote(incoming, options.args, options.actions);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    if (options.error) assert.match(result.stderr, options.error);
    assert.equal(repo.git('write-tree'), oldTree);
    assert.equal(repo.git('status', '--porcelain'), oldStatus);
  });
}

test('preserves a pre-existing staged change when refusing a dirty index', t => {
  const repo = fixture(t);
  const incoming = repo.candidate();
  repo.write(website, 'local change already staged\n');
  repo.git('add', '--', website);
  const oldTree = repo.git('write-tree');
  const oldStatus = repo.git('status', '--porcelain');
  const result = repo.promote(incoming);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.equal(repo.git('write-tree'), oldTree);
  assert.equal(repo.git('status', '--porcelain'), oldStatus);
});

test('overlapping game edits are rejected without staging the rest of the release', t => {
  const repo = fixture(t);
  const help = gameRoot + '/help.txt';
  repo.write(help, 'independent main edit\n');
  repo.commit('Edit game help on main');
  const incoming = repo.candidate({ prepare(write) { write(help, 'different channel edit\n'); } });
  const oldTree = repo.git('write-tree');
  const result = repo.promote(incoming);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.equal(repo.git('write-tree'), oldTree);
  assert.equal(repo.git('status', '--porcelain'), '');
  assert.equal(repo.git('show', ':' + help), 'independent main edit');
});
