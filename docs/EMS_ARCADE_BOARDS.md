# Arcade score review

## Decisions before launch

Games and personal bests work without a public leaderboard. Public score collection stays disabled pending the decisions below. The local demonstration uses fictional submissions in process memory. Its contents disappear when the process restarts.

1. Approve this draft addition to the privacy page. “If you post a game score, the name you choose and your score are shown to everyone. Use a first name or a nickname, not a full name.” Publish the approved language before collecting public scores. Confirm whether the page should also describe waiting names, device preferences and retention.
2. Ask counsel whether COPPA covers this agency and whether old scores may be deleted under Illinois records law. Resolve any required changes before enabling collection.
3. Review the alias combinations and the proposed name list. See [the name review notes](EMS_ARCADE_NAMES.md). The review thresholds for rules 4 are 45,000 feet, 300 snowmen and 23,675 route points. Staff review scores above the thresholds. Recheck this threshold when the scoring rules or roster change.
4. Before public rollout, test the Neon schema, concurrency, staff permissions, Undo and retention against a separate, disposable database with fictional data. The development and test routes intentionally cannot perform this database test.

## Release controls

All flags are private server settings. No flag, credential or decision was changed by this work.

| Setting | Effect when set to `yes` |
| --- | --- |
| `EMS_ARCADE_PRIVACY_APPROVED` | Confirms the owner has approved the published notice. |
| `EMS_ARCADE_COUNSEL_CLEARED` | Confirms the two legal questions and associated requirements are resolved for collecting scores. The first two flags together allow production boards with aliases. |
| `EMS_ARCADE_NAMES_REVIEWED` | Enables the staff switch for reviewed typed names. The switch starts off in production. |
| `EMS_ARCADE_RETENTION_APPROVED` | Separately permits the daily retention job to remove unranked scores. Leave unset pending explicit deletion approval. |

The production adapter requires the deployed Vercel production environment and DATABASE_URL. The existing request limiter requires one of SECURITY_RATE_LIMIT_KEY, ANALYTICS_HASH_KEY or LOUNGE_ENCRYPTION_KEY. It creates its own tables on first authorized use. A missing database or unavailable score service produces a 503, without a false success or an empty placeholder leaderboard. A missing switch value cannot enable typed names. Vercel previews are closed. Local development and Node test workers use memory, including when DATABASE_URL is present. Local development starts with aliases. Non-Vercel production builds stay closed. Only isolated test workers start with typed names enabled. Existing Lounge authentication remains mandatory for the admin page and routes.

## What gets stored

- Every accepted score contains a random run UUID, game, rules version, score, time, generated or chosen alias and optional reference to a proposed name. A sequence orders equal scores and moderation metadata separates outliers. No submitted score, taps, player identifier, cookie, IP address or request body is stored in the score record. The browser sends a trace and the server calculates the score. The route uses a separate engine version and a compact tape of tick delays, actions and arguments. The server derives the seed from the game, version, Chicago week and run UUID. Client scores, supplied seeds, invalid actions and IDs, oversized tapes and stale runs are refused.
- One spelling retains its original alias and takes only its best place per game and period, including while waiting and while names are disabled. A browser tab remembers the requested spelling in session storage for the next submission. The displayed alias is stored on the device. Approval applies to the exact uppercase spelling and still passes through the current checker at every read. An unrecognized eligible spelling waits behind an alias. Blocked and reserved input is discarded before storage. A staff Hide removes proposed text and retains a digest to suppress resubmission. Short name hashes are guessable and should stay private.
- The existing request limiter stores its keyed bucket separately. Public and admin responses are private, excluded from indexing and never cached. Scores are sorted highest first, first arrival winning ties. A previous week’s personal high does not block a new weekly entry.
- Ranking, outlier review and score cleanup only consider the current rules for each game. Unversioned legacy scores stay stored as version zero. The daily analytics retention job has a separate opt-in check. When authorized, it keeps both current top tens per game and unresolved high scores. It removes the other score rows and unused waiting names. For an eliminated current-week run, only its ID and timestamp remain to prevent reposting until the next Monday at midnight Central. Subsequent cleanup removes expired guards. Staff approvals, refusal digests and audits have separate lifetimes and are outside this job.

## Staff actions

Use `/admin/game-scores` with an existing named administrator account. Approve or hide only the waiting names attached to a current board. When typed names are disabled, existing typed labels also become aliases. Look for a separate review item when a run exceeds the threshold. Approving an unusual score never approves the spelling. Replays ensure consistent scoring but cannot prove a human played.

The dashboard shows a waiting count. The “On the boards now” section shows each current entry once across both lists for that game. Remove score takes that run off the board. Remove name hides the spelling across games, blocks its reuse and replaces it with aliases. These two confirmed removals have no Undo.

For queue decisions, the admin browser receives a one-use Undo token, valid for five minutes and bound to that reviewer and decision. Keep it in memory only. A hidden proposal can be recovered for Undo from this short-lived token. The server stores just a digest of the token. A later decision on the same target supersedes it. The `arcade_moderation_audit` table records action, target type, actor ID, time and the applicable run ID. It contains no proposed name, contact information or token. Moderation sends no messages.

## Verification

Run `node --import tsx --test scripts/test-arcade-boards.ts` alongside the full arcade suite. These tests call handlers directly without network traffic. They cover request framing, replay rejection, duplicate IDs, ties, both tabs, aliases, blocked names, direct endpoint access, concurrency, admin authentication failure, visibility controls, outliers, Undo, deletion safeguards and storage failures. No authorized staff session or live database was exercised.


## Local verification

Run the optional SQL checks as documented at the top of scripts/test-arcade-board-sql.cjs. They exercise the real query adapter with a disposable PGlite database. Neon integration and staff sign-in need separate verification before public boards open. The standard, full-length Epi Route is eligible. Expert practice, downtown practice and Slower ride scores stay on the device.
