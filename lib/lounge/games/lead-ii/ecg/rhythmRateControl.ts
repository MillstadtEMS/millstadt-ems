/** Look up a teaching preset. The monitor measures HR from the resulting
 * ventricular events, which can differ from a nominal pacer or sinus rate. */
import { RHYTHM_RATE_CONTROL, type RhythmRateControl } from '../clinical';
import type { RhythmId } from './canonicalRhythmIds';
export { RHYTHM_RATE_CONTROL, type RhythmRateControl };

export function getRateControl(id: RhythmId): RhythmRateControl | undefined {
  return RHYTHM_RATE_CONTROL[id];
}

/** True iff the user can change the heart rate via the UI for this rhythm. */
export function isHrAdjustable(id: RhythmId): boolean {
  const c = RHYTHM_RATE_CONTROL[id];
  return c?.kind === 'adjustable';
}

/**
 * Resolve `settings.heartRate` against the rhythm's rate-control policy.
 * Generators call this so the same clamp/lock logic lives in one place.
 *
 *   - adjustable  → clamp to [minBpm, maxBpm], default if not finite
 *   - locked-fixed → always returns `fixedBpm`
 *   - locked-zero  → always returns 0
 *   - unregistered → returns the requested HR (no clamp); generators handle
 */
export function resolveHrFor(id: RhythmId, requestedBpm: number): number {
  const c = RHYTHM_RATE_CONTROL[id];
  if (!c) return requestedBpm;
  if (c.kind === 'locked-fixed') return c.fixedBpm;
  if (c.kind === 'locked-zero') return 0;
  // adjustable
  const hr = Number.isFinite(requestedBpm) ? requestedBpm : c.defaultBpm;
  if (hr < c.minBpm) return c.minBpm;
  if (hr > c.maxBpm) return c.maxBpm;
  return hr;
}

/** What the vitals panel should display for this rhythm + requested HR. */
export function vitalsHrFor(id: RhythmId, requestedBpm: number): number {
  return resolveHrFor(id, requestedBpm);
}
