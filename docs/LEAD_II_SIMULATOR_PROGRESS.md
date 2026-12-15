# Lead II simulator • work log

Branch `lead-ii-simulator` starts at `0452482` in an isolated local clone. The protected page keeps its existing session check. No sign-in, live data, pushes or deployment.

## Plan • December 14, 2026

1. Preserve the existing waveform registry. Test differences between whole and chunked windows at 0 and 1,800 seconds. Fix timing, alarm and intervention metadata. Validate the existing API before registering separate call and shift levels.
2. Use a fixed-density Canvas 2D sweep. Append only new samples to a ring, derive rate and audio from QRS events, and draw pleth from perfusing events. Reuse the signal for paper, freeze and calipers. Inspect Free Monitor at phone and desktop sizes before opening scored calls.
3. Keep deterministic adult state and timed actions in `lib/lounge/games/lead-ii/patient.ts`. Keep guidance, scenario assumptions and instrument presets in `clinical.ts`. Start with a guided arrest and test both timely care and neglect.
4. Add the remaining dispatches, Shift, quiz and Basics. Restrict disclosure of the case to the debrief. Reuse existing scoring rules for the quiz. Store only aggregate results on the server.
5. Verify rendering, sound controls, accessibility, performance and replay. Record review decisions and physical-device checks. The client, screen and instrument controls live in `components/lounge/games/lead-ii`, tests in `scripts/lead-ii`.

## Baseline

Clean checkout before Next type generation reported four missing image type declarations in election and station pages. Next generates the missing next-env.d.ts during typegen/build. No change to those pages. Lint passed with existing warnings. Public experience, elite protection and all 44 protected fingerprints passed. A separate local preview uses synthetic identity and stub scores only.

## Engine and score boundary

Replaced catalog runtime requires with typed selectors. The generators now agree across windows, including atypical flutter, pacing, rapid rhythms and live pattern adapters. Irregular clocks reuse complete beat schedules, preserving phase. Alarms use measured signals only. Shocks report conversion explicitly and synchronization waits for an eligible QRS. Pacing tracks capture and perfusion separately. The session-protected score and leaderboard routes reject unknown modes. Only bounded summary fields pass validation.

Baseline build passed. A development build caught a possibly undefined rate policy in a new test while it was being authored. The test now asserts that every selectable rhythm has a rate policy before reading it.

All six requested checks and the production build passed for this step. The simulator suite contained 11 tests.

## Free Monitor

Replaced the default quiz entry with a working monitor and a separate quiz entry. Added three-channel sweep, event-derived heart rate, perfusion coupling, audio, alarm controls, interventions, timed cuff and 12-lead, paper and calipers. The existing ABG audio module is untouched. The draft patient engine includes the first scenario for unit tests. No scored scenarios are exposed in this checkpoint.

Local preview ran outside the application repository with dummy identity and stub endpoints. Reviewed 390 × 844, 844 × 390 and 1280 × 800. Fixed a clipped gain setting, made the rate/current control position visible and constrained Fit to show the full sheet. Confirmed both acquisitions can run concurrently and a rotation preserves timing. Headless Chromium could not start under macOS process restrictions. Used the in-app Chromium browser instead.

All six checks passed, including 28 simulator tests and unchanged lint warnings. Production build passed.

## Guided arrest

On a local 390 × 844 viewport, completed dispatch → assessment → pulse → connection → CPR and oxygen → charge → pause → clear and shock → resume → cycle → stop compressions → mechanical check → debrief. Verified CPR disabled shock and pulse assessment. The first walkthrough exposed an issue after fast-forwarding a cycle. New perfusion could fill the old trace. Discard skipped history, reacquire heart rate after artifact and show the last observation before switching to review. Added a regression test. Debrief includes time, interventions, rhythm timeline and stored strips.

All six checks including 29 simulator tests passed. Production build passed.

## Owner addition • opening title and wide displays

Integrated the existing Millstadt EMS crest, a slow reveal, an engine-generated VF → discharge → sinus waveform with synchronized Web Audio and a frozen Lead II title frame. The title artwork uses a separate cinematic scale. Power on provides the first gesture for browser sound. Skip, mute and reduced motion are supported. Increased the title art and removed desktop dock width caps while retaining the live instrument scale.

Verified phone and desktop title in the browser, including final frozen state. All six checks and production build passed.

## Calls, Shift and study modes

Added thirteen adult scenarios at three levels with seeded dispatch variations, a non-diagnostic initial impression, timed care, safety and interruption penalties. Debrief is redacted during play. The walkthrough stays unranked. Shift scores successful calls until a missed objective, increases difficulty with the streak and avoids repeating the immediately preceding call. Personal records are keyed to the signed-in employee on this device. No case data is included in submitted summaries.

Reconnected timed and untimed quiz levels to the new sweep and existing scoring rules. Retired the old canvas. Added Basics lessons and question practice. ABG continues importing the unmodified legacy sound module. Reused the existing session and leaderboard table.

## Practice and crew records

Restored one-tap rhythm picking in Learn Rhythms, matching the original app’s three sets and adding a separate all-pattern library. No timer, treatment prompts or submissions in Learn. Added rank patches, next-rank progress, personal records and all five lounge boards. Expanded wide-screen paper and quiz layouts. Scoped Escape to the current dialog. Entering a therapy bank brings back the live trace.

Regression tests cover fresh pulse/pressure after a pacing rate change, delayed first compressions, a charge during a drug effect, printed pacing spikes, rank boundaries, invalid quiz summaries and actual rendered markup for all 13 calls. The browser walkthrough also verified two successive Shift dispatches, timed quiz, pause, Basics and the wider monitor controls.

All six checks passed, including 52 simulator tests, followed by a successful production build.

## Website front page

At the owner’s request, added a small illustrated Games tab to the homepage shortcuts. It links to the existing lounge arcade without prefetch. A signed-out click uses the existing sign-in flow with a fixed return path. There is no simulator code in the public tab. No kids, public ECG or ABG page was changed.

Verified the tab in an isolated copy of the shortcut row. All six checks passed (53 simulator tests) and the production build succeeded.

## Recording review

The phone walkthrough exposed a small vertical step when the numeric EtCO₂ changed in mid-exhalation. The waveform now holds the plateau amplitude for that breath. Added a regression test and a short original discharge cue tied to actual delivery. The 13-call clinical review sheet records local decisions and simulator assumptions.

The owner requested deeper interpretation tiers. The next step extends the existing SVT generator for timing examples and separates surface ECG findings from additional EP observations. The original quiz pools and scoring stay unchanged.

## Rhythm Lab • 14 December

Added 31 adult exercises with synthetic strips, explanations, source links and private missed-case review. The three tiers contain 6 Field recognition, 10 Advanced ECG and 15 Electrophysiology exercises. These are untimed and unranked. The 81-setting monitor and original timed boards retain their existing pools. An A–Z crosswalk records gaps in the simulation.

Compared slow–fast, fast–slow, slow–slow and indeterminate atypical AVNRT on the same 360 ms clock. Added a second, explicitly simulated intracardiac timing display. Confirmed that changing cases and answering brings the findings panel back to the top. Checked the live examples and feedback at phone and desktop dimensions and reviewed the comparison on a tablet viewport.

Minute-long QRS counts exposed inherited nominal rates that did not describe the generated rhythm. Corrected fixed flutter, 2:1 and complete block plus the two grouped block presets. The complete block scenario now starts at the actual escape rate. Variable HR continues to be measured from events.

All six checks including 59 simulator tests and the production build passed. ESLint retained 36 baseline warnings. Score submissions in local browser runs went only to the temporary stub.

## Owner preview • 14 December

The owner requested an online preview. The GitHub feature branch targets the existing preview workflow. The public production site stays unchanged. Kept lounge authentication, added the game return path and disabled Lead II score storage and leaderboard queries in Vercel previews. The solo game still records personal progress locally. The title and arcade use the supplied 1536 × 1024 defibrillator illustration. The reveal follows the two returning QRS cues. The local recording and benchmark routes remain outside the repository.

Added a ten-minute physical device checklist and the earlier 30-minute renderer measurements to LEAD_II_DEVICE_CHECK.md. Newer work in the separate handoff workspace is excluded from this snapshot.

## Public practice • 14 December

The owner subsequently requested public access and publication. The homepage Games shortcut now goes directly to /games/lead-ii. This standalone route always starts a guest session. No employee identity, score write or leaderboard request is needed. Personal records use a separate device-only key. The existing lounge route and APIs still require staff authentication. The simulator remains an unapproved adult training draft. The protected preview checkpoint passed all six checks with 61 tests and the production build.

A laptop-sized browser check exposed a 144 px scroll offset when the charge control disappeared. Constrained the flash to the scene and removed the overflow scroll container so the title, Mute and Skip remain visible.

## Optional public leaderboards

The owner added a public leaderboard requirement after the guest version passed 62 tests and build. The public player may explicitly post a positive completed result under an approved nickname. There is no free-text name field. The route checks exact membership, request origin, size, score details and posting frequency. A random browser cookie provides a server-derived numeric suffix. Clearing cookies resets that identity. A device can have one best per board. This is recreational scoring from bounded client summaries, without server verification of every action.

The five public top-25 files contain only numbered display names and points. Storage uses the existing Blob service with conditional updates and bounded retries. Staff scores still require the lounge session. Local tests use memory, with no production test posts or database writes.

Integrated the new Games tab from main (43be2aa) and listed Lead II alongside Medic Munch. Both games retain their standalone views. During testing an invalid array was converted to valid text by the test itself. The test now sends each invalid value in its original type and still checks every approved nickname.
