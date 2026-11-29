/**
 * Authorization for the CAD poll (/api/cad/poll).
 *
 * The poll reads the dispatch mailbox, writes ticker rows and can send SMS,
 * so every caller must present CAD_POLL_SECRET. Three transports are accepted
 * so the existing scheduler keeps working however it is configured:
 *
 *   1. Authorization: Bearer <secret>      (the admin "poll now" button)
 *   2. ?secret=<secret>                    (cron-job.org URL parameter)
 *   3. x-vercel-cron-signature: <secret>   (legacy header; the VALUE must be the secret)
 *
 * The presence of a header alone never authorizes a request, a missing or
 * empty CAD_POLL_SECRET refuses everything, and comparisons are constant-time.
 */
import { createHash, timingSafeEqual } from "node:crypto";

export type CadPollCredentials = {
  authorization: string | null;
  legacyCronHeader: string | null;
  querySecret: string | null;
};

export function secretsMatch(supplied: string | null | undefined, configured: string | undefined): boolean {
  if (!configured || configured.trim().length === 0 || !supplied) return false;
  const expected = createHash("sha256").update(configured).digest();
  const actual = createHash("sha256").update(supplied).digest();
  return timingSafeEqual(expected, actual);
}

export function isAuthorizedCadPoll(credentials: CadPollCredentials, configuredSecret: string | undefined): boolean {
  if (!configuredSecret || configuredSecret.trim().length === 0) return false;

  const bearer = credentials.authorization?.startsWith("Bearer ")
    ? credentials.authorization.slice("Bearer ".length)
    : null;

  return (
    secretsMatch(bearer, configuredSecret) ||
    secretsMatch(credentials.querySecret, configuredSecret) ||
    secretsMatch(credentials.legacyCronHeader, configuredSecret)
  );
}
