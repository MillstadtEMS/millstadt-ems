# Lead II | Ten-minute station check

**Draft: awaiting clinical review** · 14 December 2026

Run once on each device or in parallel with three testers. Use a test build with fictional identities and stubbed scores, away from clinical equipment. Never enter patient data. Record device, OS, browser, orientation, sound setting and the last successful step if anything fails. The Mac localhost URL works only on the host Mac.

| Time | Action | What to look for |
|---|---|---|
| 0–1 min | On iPhone Safari, iPad Safari and the station browser, open Lead II. Tap Power on. Mute, refresh, unmute and replay. | First gesture enables sound where the OS permits it. One charge, one discharge and a frozen title. Mute survives refresh. With Reduce Motion, power goes straight to the last frame. |
| 1–2 min | Choose Learn Rhythms. Compare normal sinus rhythm and AF. Rotate both ways. On desktop change the window width. | The trace stays full width on narrow displays. More time fits as width increases. No stretched beats, timer or scoring. |
| 2–3 min | Open Free Monitor. Change the lead and gain. Run NIBP, freeze and open a strip. Move both calipers. | Pressure takes time to appear. Each 5 mm horizontal division is 200 ms. The paper remains readable through rotation. Closing returns to the same frozen trace. |
| 3–4 min | In Source, compare a rhythm with a pulse, PEA and motion artifact. Check the patient. Change alarm limits and silence an alarm. | A QRS can remain without a pulse or pleth. The well patient still has a pulse through artifact. Alarm text remains visible while silenced. |
| 4–5 min | Begin Guided call. During the call, switch apps and lock the device for 10 seconds. On desktop switch tabs. Test an incoming call when practical. | Silence immediately. Return to Pause with the clock stopped. Resume explicitly. No catch-up burst of tones, automatic shock or surprise score. Quit must leave play in one tap. |
| 5–6 min | Continue the tutorial from the pause. Follow the prompts, complete a full cycle using the skip control and reassess. | Charge takes time. The shock control stays protected during compressions. The timeline and captured strip appear at review. |
| 6–7 min | In Free Monitor try a slow rhythm. Turn on pacing and increase current. Check the pulse and pressure, then try electrical capture without output. | Electrical spikes, captured complexes and a mechanical response are distinguishable. Changing settings calls for a new assessment. |
| 7–8 min | Select an inferior pattern and acquire a 12-lead. Check the sheet in Fit and at paper scale. | Twelve lead labels, calibrated grid and usable calipers. No clipped close control. On a regular fast rhythm, also check that Sync markers track QRS complexes. |
| 8–9 min | Enter Rhythm Lab. Compare four AVNRT examples. Miss one exercise, return to the tiers and retry it. | Same rate, changed timing diagram. The missed exercise is available for practice. Feedback appears from the top. Check VoiceOver focus on the explanation and Continue. |
| 9–10 min | Test Quiz, Basics and Shift. Try the keyboard and screen reader. Quit mid-call. | Tab and Return reach controls. Keys 1–5 select Patient, Defib, Pacer, Drugs and Monitor. Key 6 opens IV/IO during calls and Sim Lab. In Free Monitor, 6 opens Source and 7 opens IV/IO. Quiz keys 1–4 answer. Escape closes the top dialog or pauses. No diagnosis is announced in a live scored call. |

**Hold for fixes** if sound continues in the background, a discharge is possible accidentally, the patient clock runs through a pause, controls are unreachable or a scored call reveals its diagnosis. Record clinical concerns separately on the [review sheet](LEAD_II_CLINICAL_REVIEW.md).

## Measured renderer performance

A continuous 1,800.00 s run completed on a Mac with Apple M5 Pro, 18 logical CPUs, in-app Chromium 159, device pixel ratio 2 and a 593 × 989 browser viewport. A separate Next production build ran a 390 × 320 CSS pixel, three-channel canvas using the real patient clock and renderer, AF seed 413, 250 samples/s, Lead II and standard gain. Audio was off. The tab was visible throughout. The simulated clock reached 1,799.99 s.

The browser received a 4× CPU throttling request before the run and was reset afterward. The harness also spent at least 10 ms of main-thread time per frame on synthetic work. The actual slowdown factor was not independently measured. Browser animation callbacks are counted here, so display refresh, GPU presentation and touch latency require a physical-device check.

| Elapsed seconds | Frames | Average fps | Interval fps | Cumulative p95 interval, ms | Intervals over 33.34 ms | JS heap, MiB |
|---:|---:|---:|---:|---:|---:|---:|
| 60.01 | 3,582 | 59.69 | 59.69 | 32 | 176 | 8.97 |
| 300.01 | 25,863 | 86.21 | 92.84 | 14 | 210 | 9.32 |
| 600.01 | 54,121 | 90.20 | 94.19 | 13 | 216 | 8.35 |
| 900.01 | 82,611 | 91.79 | 94.97 | 12 | 216 | 8.31 |
| 1,200.07 | 109,758 | 91.46 | 90.47 | 13 | 317 | 8.91 |
| 1,500.00 | 136,176 | 90.78 | 88.08 | 13 | 504 | 8.48 |
| 1,800.00 | 162,560 | 90.31 | 87.95 | 13 | 614 | 8.89 |

The JavaScript heap sampled about once per second started at 7.50 MiB and peaked at 9.42 MiB. The primary ring holds 208,000 bytes. Mean measured patient and draw time was 0.102 ms, excluding compositing. The added load averaged 10.29 ms. The worst frame interval was 533.4 ms in the first minute. About 0.38% exceeded 33.34 ms.

This run used the early production renderer before later capnography, paper, patient and learning changes. It excludes full application UI, audio, OS memory, thermal behavior and mobile hardware. A sustained final-build test on an actual mid-range phone remains open. The walkthroughs use browser viewports, a synthetic player and a stub score service. The demo score confirmations are local.

## Handoff retest · 14 December 2026

### Browser layout matrix

Mac desktop Chrome, local score stubs, simulated player, build 94b2928. The browser resized the working game inside a same-origin test frame. These are logical pixels. The canvas dimensions are for Free Monitor with the Monitor panel selected. Tall phone layouts devote the full width to the trace. In short landscape the controls sit to its right.

| Browser width × height | Canvas width × height | Browser checks |
|---|---|---|
| 320 × 568 | 320 × 227 | Pass |
| 390 × 844 | 390 × 466 | Pass |
| 844 × 390 | 458 × 268 | Pass |
| 412 × 915 | 412 × 537 | Pass |
| 768 × 1024 | 593 × 710 | Pass |
| 820 × 1180 | 645 × 866 | Pass |
| 1024 × 768 | 819 × 484 | Pass |
| 1280 × 720 | 1020 × 443 | Pass |
| 1366 × 768 | 1106 × 489 | Pass |
| 1440 × 900 | 1166 × 602 | Pass |
| 1920 × 1080 | 1555 × 753 | Pass |
| 375 × 740 | 375 × 381 | Pass |
| 640 × 360 | 302 × 238 | Pass |
| 568 × 320 | 230 × 198 | Pass |

The 8,116 assertions cover game and region overflow, accessible controls at least 44 × 44 CSS pixels, all six monitor banks and number keys, canvas allocation, AF in Learn, held EP comparison and timed question state across these sizes. Additional transitions exercised paper calipers at three widths, Pause, Basics, Shift and alarm controls. The script sent blur during charge, pagehide during confirmation and a timed question, audio interruption during pacing and freeze during CPR. The clock held until Resume. Charge and pending confirmation cleared. No automatic discharge. The same patient retained pacing or compressions. A real focus loss also stopped an earlier recording.

Browser checks use the game components with a training identity and isolated score handlers. No live sign-in, public play, board writes or other games were exercised.

## Browser retest · live practice before the rhythm coaching update

The isolated training client used the same simulator components, engine, styles and images as the branch, with local score stubs and a preview-only recording hook. The build of the full site was checked separately. The matrix repeated all 14 browser widths and heights listed above. It passed 9,743 assertions for layout, inputs, retained state, focus and interruption handling. Separate runs covered a further 8,215 assertions.

| Additional coverage | Checks passed |
|---|---:|
| Calcium, paired responses, Sim Lab and bedside behavior | 344 |
| Opening and practice menu | 303 |
| Guess the Vessel | 1,324 |
| Rate checks and grid calibration | 442 |
| Axis, ECG A–Z and Field rounds | 1,281 |
| Strip workshop, Rhythm conference and Diagnostic desk | 4,521 |

These are individual assertions across multiple runs. They are separate from the Node tests. Browser testing included the practice guide return, current IV checks, order gating, drug error response, graded feedback and rotating through the case displays. In the 80 bpm example the measured rates were 80.01 and 80.02 bpm. Measured screen scales in the checks were 25.00 and 24.99 mm/s, with gains of 9.98 and 9.92 mm/mV in CSS coordinates. Physical screen rulers and device display scaling were not tested.

The final debrief audio fix followed the matrix. Both fresh recorded walkthroughs completed on that revision with the unblocked debrief. The tours show the powered opening, guided VF, pacing and pulse assessment, the 12-lead, four AVNRT patterns, pink paper, territory practice, a paired response and the IV/order workflow. Lead-II-Phone.mp4 is a 390 × 844 browser viewport. Lead-II-Desktop.mp4 is a 1280 × 800 browser viewport. Both have the application's audio track. They show a sample of the activities. The portable HTML also opened the Sim Lab picker independently.

These checks do not establish physical iPhone, iPad or Android behavior, native Safari or Edge compatibility, assistive technology performance, haptic output, carrier interruptions or clinical validity. Actual hardware, external tablet keyboard, screen reader, device zoom, speaker and phone-lock checks remain open.

### Renderer sample · 14 December

The owner shortened the run. In 387.44 s, the preview rendered 35,588 animation callbacks, averaging 91.85/s with p95 interval 12 ms, maximum 118.8 ms, and 25 intervals above 33.34 ms. The simulation clock reached 387.43 s. The tab stayed visible. Sampled JS heap started at 13.79 MiB, peaked at 16.15 and ended at 9.53. The isolated three-channel 390 × 320 desktop Chromium panel used a 250 Hz signal, synthetic AF, 10 ms additional work per frame and no audio. No hardware emulation or CPU multiplier. This sample predates the final learning interface. It is not a 30-minute, physical-device or clinical validation.

### Rhythm skill stations · 15 December

On the integrated release candidate, the browser selected all 29 assessed rhythms, opened each comparison trace and returned to the original. Learn was checked for overall horizontal fit and control height at 320 × 568, 390 × 844, 844 × 390, 768 × 1024 and 1280 × 720, returning to 390 × 844. Played a full untimed nine-strip set and verified that only missed strips came back. The local training identity uses preview mode with no score writes. No real leaderboard entry was created.

The browser completed a 90-second Expert quiz, recorded two distinct missed rhythms, opened Learn from the result, returned to the original score, retried only the misses and returned to the same result again. The first complete integrated Node suite passed 221 tests, including score separation and all three recognition pools.
