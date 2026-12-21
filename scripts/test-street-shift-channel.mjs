// node --import tsx --test scripts/test-street-shift-channel.mjs
// Exercise the real channel with a short-lived signing identity, a copy of
// its bundled data, and a stubbed request. No site key or network is used.
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const base = {
  id: '11111111', created: 1700000000000, seed: 'c'.repeat(64),
  webHash: 'd'.repeat(64), game: 'e'.repeat(64), flight: 'f'.repeat(64),
};
const next = {
  ...base, id: '22222222', created: base.created + 1, seed: 'a'.repeat(64),
  source: '2'.repeat(40), clearance: 'b'.repeat(40), workerHash: '9'.repeat(64),
};

async function fixture(t, local = base) {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  function signed(data) {
    const message = JSON.stringify(data);
    return { message, signature: sign(null, Buffer.from(message), privateKey).toString('base64') };
  }
  const root = mkdtempSync(join(tmpdir(), 'district39-channel-'));
  const cwd = process.cwd();
  t.after(() => {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  });
  for (const file of ['app/dev/channel.ts', 'scripts/street-shift-clearance.mjs']) {
    const to = join(root, file);
    mkdirSync(join(to, '..'), { recursive: true });
    copyFileSync(new URL('../' + file, import.meta.url), to);
  }
  writeFileSync(join(root, 'package.json'), '{"type":"module"}');
  writeFileSync(join(root, 'app/dev/signing-public.pem'), publicKey.export({ type: 'spki', format: 'pem' }));
  const baseline = signed(local);
  writeFileSync(join(root, 'app/dev/current.json'), JSON.stringify(baseline));
  const { currentBuild } = await import(pathToFileURL(join(root, 'app/dev/channel.ts')).href);
  process.chdir(root);
  let response = baseline;
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(response));
  return {
    signed, baseline, fetch,
    read(envelope) { response = envelope; return currentBuild(); },
  };
}

test('identical signed legacy, signed replacement and stale or unapproved DEV builds', async t => {
  const { signed, baseline, read, fetch } = await fixture(t);
  const local = { release: base, base: '/street-shift-dev', backup: false };
  assert.deepEqual(await read(baseline), local);
  const result = await read(signed(next));
  assert.equal(result.backup, false);
  assert.deepEqual(result.release, next);
  assert.match(result.base, /\/dev-data-22222222\/public\/street-shift-dev$/);
  assert.equal(fetch.mock.callCount(), 2);
  const bad = [
    { ...base, id: next.id, created: next.created },
    { ...next, id: base.id, source: '1'.repeat(40) },
    { ...next, created: base.created }, { ...next, created: base.created - 1 },
    { ...next, source: 'e'.repeat(40) }, { ...next, source: next.id },
    { ...next, clearance: 'rehearsal' }, { ...next, clearance: undefined },
    { ...next, clearance: 'E'.repeat(40) }, { ...next, workerHash: undefined },
    { ...next, workerHash: '9'.repeat(63) }, { ...next, workerHash: ['9'.repeat(64)] },
  ];
  for (const release of bad) {
    assert.deepEqual(await read(signed(release)), { ...local, backup: true }, JSON.stringify(release));
  }
  assert.deepEqual(await read({ ...signed(next), signature: baseline.signature }), { ...local, backup: true });
  assert.equal(fetch.mock.callCount(), bad.length + 3);
});

test('a modern baseline remains valid and rejects a staged rollback', async t => {
  const { signed, baseline, read } = await fixture(t, next);
  const local = { release: next, base: '/street-shift-dev', backup: false };
  assert.deepEqual(await read(baseline), local);
  assert.deepEqual(await read(signed(base)), { ...local, backup: true });
});

test('a local rehearsal cannot become a valid fallback', async t => {
  const { read, baseline, fetch } = await fixture(t, { ...next, clearance: 'rehearsal' });
  await assert.rejects(read(baseline), /clearance/);
  assert.equal(fetch.mock.callCount(), 0);
});
