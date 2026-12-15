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
| 9–10 min | Test Quiz, Basics and Shift. Try the keyboard and screen reader. Quit mid-call. | Tab and Return reach controls. In play, keys 1–5 select Patient, Defib, Pacer, Drugs and Monitor. Key 6 selects Source in Free Monitor. Quiz keys 1–4 answer. Escape closes the top dialog or pauses. No diagnosis is announced in a live scored call. |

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
