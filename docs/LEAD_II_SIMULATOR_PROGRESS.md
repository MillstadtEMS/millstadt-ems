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

## Continuation plan • 14 December 2026

Copied lead-ii-simulator at f943a9f, checked and applied the binary diff and copied both untracked files. The source checkout remains unchanged. Restore the supplied title art and synchronize its peaks. Audit call safety, responsive behavior and interruptions. Inventory the live A–Z, add independent unranked adult practice, then exercise the isolated preview, checks and production build. No sign-in, live submissions, push or deployment.

### Opening

Restored the original PNG with no edits. Green trace begins at y=873 on the two printed R peaks, centered at x≈967 and 1255. Hold Power until image load, retain Skip and fall back to Continue on image failure. Test the normalized sweep against those pixel positions. Next type generation passed before tsc.

### Adaptive instruments, agency identity and diagnostic evidence

Opening batch 283d90e passed all checks including 60 simulator tests and build. Added persistent Millstadt EMS crest in the common header, the conversion title and each modal. Checked 14 virtual sizes, incl. 11 requested, using a loopback-only fixture. Initial matrix passed 7,850 assertions, then 7,990 with three practice stations and the crest. Coverage includes rotation while frozen, sizing and keyboard, artificial interruptions during CPR, pacing, charging, discharge confirmation and a timed quiz. Escape cannot resume a paused call. An undelivered charge is discarded, active CPR and pacing persist. Off-scale markers distinguish clipping from a flat segment of ECG.

Adult sources, observations, preset clocks and revised AVNRT report logic are in clinical.ts and LEAD_II_CLINICAL_REVIEW.md. No new score modes, authentication changes or clinical approvals.

The first staging dry run accidentally included the new tests without their implementation. Typecheck and build correctly failed. The full candidate passed all seven commands with 70 tests. A further masked review of the existing timed, Lab and call prompts prompted corrections to repolarization, distractors and ACS context. The following check uses the exact staged tree with those changes.

### Learning expansion

9b62e6d passed all six commands and production build with 73 tests. ESLint retained the 36 baseline warnings. The full A–Z audit links 170 positions to 144 targets. The in-game index covers aliases and evidence recall. It opens exact Learn examples or unranked activities. Dedicated coverage is documented in LEAD_II_AZ.md. Clinical banks are exposed through clinical.ts, with item evidence and limitations in the companion sheets.

Added 15 measurement strips, 11 axis and voltage strips, 24 diagnostic cases, 24 conference cases and 11 field encounters. This includes worked examples and transfer cases. They have no route to the boards. Each bank has a local retry path. Held strips and feedback remain accessible across layout changes. All content remains draft.

During development, a combined test ran before updated targets for the 24-case Desk were written. The old 12-case expectation correctly failed. Original tests have been retained and extended to new cases. Browser checks found a short landscape paper region, a 320 px overflow in Field rounds and an empty-query bug in the guide. Corrected all three and retested. A real loss of focus deliberately paused a walkthrough and an intermediate diagnostic check. The Chrome diagnostic run then passed 2,178 checks. Recordings and device results are documented separately.

### Live practice and handoff reliability · continuation from 94b2928

Recovered the existing branch and the work in progress in an isolated local checkout. The earlier work and its uncommitted files remain in the source checkout. The local branch includes the named artwork, standard agency PNG, event-based grid and rate work, pink paper option, variable shock response, medication effects and adverse-event examples. The reference index separates 75 practice targets, 7 illustrations, 14 partial targets, 46 with recall prompts only and two pediatric exclusions.

Added the 15 Guess the Vessel cases, 8 drug comparisons and 6 live Sim Lab encounters to the practice review. The simulation uses an IV/IO workflow, crystalloid trials and an ordered pressor with site monitoring. See LEAD_II_REVIEW_INDEX.md for review sheets and LEAD_II_SIM_LAB.md for scenario-specific limits. The simulation models selected authored responses. It has no comprehensive drug, shock probability, outcome or organ injury model. Advanced refractory arrest medication pathways and final clinical and EP review remain outside this build.

The completion review found and corrected several issues.

- A new cuff measurement no longer renews a stale infusion site check. Early measurements cannot stand in for a later pump response. Pacing changes invalidate outdated examinations without restarting the waveform when capture persists.
- Fluid exhaustion after a warning no longer counts as a deliberate stop. The report and review retain outstanding reassessments and reflect completed actions.
- Medication warnings in Free Monitor reflect the selectable patient. The keyboard guide distinguishes the Source and IV/IO panels. Following practice links preserves the active ECG A–Z study session on return.
- The phone recording exposed an audio suspension race. Finishing a call now ends beat, charge, alarm and device cues while the answer sound can finish. Live interruptions still stop audio and require deliberate resume. Replayed both tours through the debrief. An initial regression assertion counted the newly added test beat as active after cancellation. The corrected test verifies each frequency and checks for an unexpected graph suspension.

### Rhythm skills and site integration · 15 December 2026

The owner subsequently requested a web release, prioritizing untimed teaching and rhythm identification. The release is based on the live site's 2cebdd3 revision with existing public guest practice, opt-in approved nicknames, the protected staff route and the preview-only score restriction preserved. The public route is /games/lead-ii. Only the simulator, its tests and its documentation changed.

Learn now matches the assessed tier and report for every timed rhythm. Each clue has a different strip to compare. Untimed practice uses the same choice generator, exclusion rules, report and 9/19/29 pools as the timed round. Feedback waits for the learner to move on. The practice deck can replay just the misses. Timed results keep the first incorrect choice for each distinct missed rhythm in memory, so reviewing one card no longer clears the others. No selected answer, case ID or trace enters a submitted score. The new mode never submits a score.

The original handoff branch did not include the subsequently published guest and public ranking changes. Those were integrated into the release checkout before verification. An intermediate build of the old checkout saw a new test before the new practice function was present. Both are in the integrated checkout. The website's fingerprint guard rejected a version-only change to the protected package files. Restored the unchanged release files and left the guard intact. The commit revision identifies the release.
