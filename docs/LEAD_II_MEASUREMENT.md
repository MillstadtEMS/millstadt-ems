# Strip workshop · clinical review

**Draft: awaiting clinical review** · December 14, 2026 · Fictional adult training simulation. This is not a medical device or a substitute for protocol. No treatment choices, unlocks, server records or leaderboard points.

## How to check the paper

Open **Strip workshop**. Each of the three exercises offers a worked example and an independent deck ending with transfer cases. A check requires both markers and an interpretation or rate. Compare the submitted marks with the worked marks, retry immediately or return to the deck for missed strips. Only the latest pass or miss per practice case is kept locally for the player.

The fictional Lead II strips are original finite signals sampled every 2 ms. Paper uses the simulator grid at 25 mm/s and 10 mm/mV. A small box represents 40 ms horizontally and 0.1 mV vertically. Zoom magnifies both axes together. Screen dimensions are virtual. Replay sweeps the same frozen samples, and reduced motion returns to the start without animation. Text tracing gives wave times and nominal deflections relative to baseline. No raw patient signals are used.

Review at normal size and zoomed. Before checking the key, independently mark the peaks or boundaries and choose the best supported conclusion. A marker can be placed by tap or by keyboard, adjusted in 10 ms steps and inspected again after rotation. These are **game tolerances**. Beat detective allows ±40 ms per peak. The other two activities allow ±20 ms per landmark and ±20 ms per measured span. Rate tolerance is ±3 beats/min from the nearest integer. Rate uses 60,000 divided by R–R in ms. No clinical precision or diagnostic cut point follows from these allowances.

## Case evidence and limitations

Identifiers below follow the on-screen order within each workshop. All times are milliseconds. The supporting reports and alternatives are embedded in the clinical case definitions. Source keys refer to the references below.

| Case | Visible observations and supported reasoning | Alternative or limit | Sources |
|---|---|---|---|
| D1 · worked | P1 250, R1 400. Early inverted peak 2930, followed by narrow QRS. Sinus R peaks span 1760 instead of 2000. Conducted PAC favored. | The pause alone cannot identify the focus. | A, B |
| D2 | P1 250, R1 400. Early broad peak 2540, discordant T, no earlier atrial signal in the report. The surrounding R peaks span two 800 ms cycles. PVC favored. | Aberrant PAC can be wide. Sinus timing within the wide beat is unresolved. | A, B |
| D3 | P1 250, R1 400. Inverted peak 2710 arrives after 620 instead of 920. Narrow QRS follows despite baseline wander. | Blocked ectopy would lack that response. Exact focus unknown. | A, B |
| D4 | P1 250, R1 400. Early inverted peak 2810 lacks a following QRS. The second channel corroborates the atrial deflection. | A nonconducted sinus P would be on schedule. | A, B, C |
| C1 · worked | R–R 800, rate 75, PR 160, QRS 80, QT 360, QTcF 388. | Use the second beat and first two R peaks. | G, H, I |
| C2 | R–R 1000, rate 60, PR 200, QRS 100, QT 420, QTcF 420. | The first negative Q deflection precedes the R peak. | G, H, I |
| C3 | R–R 680, rate 88, PR 140, QRS 80, QT 340, QTcF 387. | Convert R–R to seconds before the cube root. | G, H, I |
| C4 | R–R 960, rate 62.5, PR 220, QRS 100, QT 400, QTcF 405. | Count T through its return to baseline. Exclude the separate U. | G, H, I |
| M1 · worked | P peaks 250 and 1050 project a missing fourth P and recovery in phase at 3450. Possible SA exit block pattern. | Surface leads cannot establish sinus node firing. | A, D, E |
| M2 | P peaks 250 and 1150. The altered P after only 580 is early and lacks an associated QRS. Blocked PAC favored. | A fixed conduction ratio would preserve P timing. | B, C, D |
| M3 | P peaks 250 and 1250. Next long gap is 3400, off schedule, with no P visible on other leads. Sinus pause pattern. | Mechanism and sinus node disease are unproven. | A, D, E |
| M4 | P peaks 250 and 1130. The 1760 gap spans exactly two cycles. Possible SA exit block. | Doubling alone is suggestive. Check for intervening atrial activity. | A, D, E |
| M5 | P peaks 250 and 1050. Every second P conducts at the same PR. The longer recording supports conduction. | No adjacent conducted P waves for Mobitz subtyping. | B, D, F |
| M6 | P peaks 250 and 930. Two consecutive nonconducted Ps separate conducted beats. High-grade 3:1 pattern. | The supplied report supports some AV conduction. The block level remains unknown. | D, F |
| M7 | P peaks 250 and 1050, matching M1. Signal loss from 2360 through 3180 obscures the critical tick. | Insufficient information. Reacquire before diagnosing a pause. | A, D, E |

## References checked December 14, 2026

- **A** · [Reviewing the causes of electrocardiographic pauses](https://pmc.ncbi.nlm.nih.gov/articles/PMC5642031/), 2017, causes of pauses and differential figures. Adult case discussion and teaching review. Its morphology clues do not establish sensitivity or specificity.
- **B** · LITFL [PAC](https://litfl.com/premature-atrial-complex-pac/) and [PVC](https://litfl.com/premature-ventricular-complex-pvc-ecg-library/), August 2020, ECG features and pause examples. Timing and morphology are combined, since pause type alone can mislead.
- **C** · [Blocked atrial bigeminy](https://pmc.ncbi.nlm.nih.gov/articles/PMC12640588/), 2025, adult case report and discussion. Illustrates a mimic. A single blocked beat here does not imply bigeminy.
- **D** · [ACC/AHA/HRS bradycardia guideline](https://doi.org/10.1161/CIR.0000000000000628), 2018, adult definitions in Table 3. The example exceeding 3 s teaches a pattern. Pause length alone cannot diagnose symptomatic disease. Isolated 2:1 block cannot establish Mobitz II.
- **E** · [LITFL SA exit block](https://litfl.com/sinoatrial-exit-block-ecg-library/), 2018, second-degree type II timing. Assess pattern compatibility only. The waveform cannot reveal sinus node action potentials.
- **F** · [ESC pacing guideline](https://academic.oup.com/eurheartj/article/42/35/3427/6358547), 2021, §5.2.1.3, and [LITFL fixed ratios](https://litfl.com/av-block-2nd-degree-fixed-ratio-blocks/), 2020. Adult 2:1 versus advanced conduction patterns. Use the specific ACC/AHA/HRS definitions in D. No new treatment algorithms or subtype grading.
- **G** · [Rotterdam Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC10299895/), June 2023, ECG parameter assessment in 12,212 adults. Used for interval endpoints only. Automated multi-lead measurements differ from this manual single-lead exercise.
- **H** · [ESC CardioGenomics](https://www.escardio.org/communities/councils/genomics/scientific-documents-and-publications/cardiogenomics-insights/volume-9/how-to-measure-the-qt-interval/), March 12, 2024, Fig. 1, and [LITFL QT interval](https://litfl.com/qt-interval-ecg-library/), August 2020. ESC describes threshold and tangent methods. LITFL illustrates the tangent method. Here the stated threshold method ends at baseline return. Separate U waves are excluded. Fused T/U boundaries are deliberately untested.
- **I** · [Methods of assessment and clinical relevance of QT dynamics](https://pmc.ncbi.nlm.nih.gov/articles/PMC1431595/), July 2005, steady-state formulas. QTcF is QT in ms divided by the cube root of R–R in seconds, rounded to whole ms. This is a mathematical exercise with stable regular rhythms. Different correction methods and rate adaptation limit comparisons. No long-QT diagnosis or risk estimate is assigned.

A search for updated definitions located the ACC/AHA/HRS and ESC documents above. Reviewers should recheck for revisions before approval.

## Validation and sign-off

The answer-hidden technical cross-read used the same deflection text and supplemental reports shown in the interface. An independent AI reader recovered all 15 cases, including the marker positions, rates, intervals, correction values and ambiguity in M7. The wording of M3 was narrowed to visible atrial deflections. This does not constitute clinical review. The four tests in `scripts/lead-ii/measurement.ts` exercise the rendered worksheets, sample-derived landmarks, placement limits, alternatives, feedback, rates, U wave, noise and lost signal. The finite teaching strips do not add selectable rhythms to Free Monitor.

**Clinical reviewer and credentials** __________  **Date** __________  **Build** __________

**Cases checked** __________  **Acceptable alternatives or corrections** __________  **Decision and approved scope** __________  **Exceptions** __________
