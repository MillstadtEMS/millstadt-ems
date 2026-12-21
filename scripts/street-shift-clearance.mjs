// Used by both the DEV reader and the trusted promotion command. Call these
// only after verifying each envelope with the existing site signing key.
// The publisher checks the private decision. The site verifies the signed
// references without needing credentials for the private source repository.
const commit = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value) && !/^0+$/.test(value);

function requireClearance(release, rehearse) {
  if (!commit(release.source) || release.source.slice(0, 8) !== release.id) {
    throw Error('Signed source commit must match the release ID');
  }
  if (rehearse ? release.clearance !== 'rehearsal' : !commit(release.clearance)) {
    throw Error('Signed clearance does not match the requested release mode');
  }
  if (typeof release.workerHash !== 'string' || !/^[a-f0-9]{64}$/.test(release.workerHash) ||
      /^0+$/.test(release.workerHash)) {
    throw Error('Missing or invalid signed offline worker hash');
  }
}

// The installed, signed build can predate the policy. Never accept a
// rehearsal or a partially populated new manifest as the local fallback.
export function checkBundledRelease(release) {
  if (['source', 'clearance', 'workerHash'].some(field => Object.hasOwn(release, field))) {
    requireClearance(release, false);
  }
}

// Only a byte-identical signed message and signature count as unchanged.
// The timestamp and ID must both advance for any replacement.
export function isReleaseUpdate(current, next, rehearse = false) {
  if (!rehearse && next.message === current.message && next.signature === current.signature) return false;
  const { release } = next;
  if (release.created < current.release.created) throw Error('Refusing a stale signed release');
  if (release.created === current.release.created || release.id === current.release.id) {
    throw Error('Conflicting release identity or timestamp');
  }
  requireClearance(release, rehearse);
  return true;
}
