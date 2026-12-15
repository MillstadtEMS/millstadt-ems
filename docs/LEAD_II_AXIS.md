# Axis and voltage · review sheet

**Draft: awaiting clinical review** · December 14, 2026. Fictional adult teaching strips. This unranked simulation is not a medical device or a substitute for protocol.

Select a worked example or practice without prerequisites. Place the vector with the wheel, keyboard or slider. Use a separate slider for each voltage estimate. Check both the measurement and conclusion, then compare your estimate with the reference. Replay resets that exercise. Missed exercise IDs stay on the device, keyed separately by player. No server mode or treatment action is added.

## Paper and scoring

The paper shows original synthetic QRS excerpts at 25 mm/s and 10 mm/mV. The first and second deflections are at 20 and 60 ms with return at 100 ms. These times are design choices. The horizontal grid and vertical measurements share the same virtual millimeter. The text tracing presents the signed deflections. Electrode placement, contact and gain are explicitly verified in the report. The reported prior ECG, repolarization, history and imaging findings are separate observations.

Each simultaneous limb set derives from I and II at both deflections. III = II − I, aVR = −(I + II)/2, aVL = I − II/2 and aVF = II − I/2. In these idealized examples the approximate frontal axis uses each lead’s algebraic deflection sum, with I as the horizontal coordinate and (2 × II − I)/√3 vertically. This simplified model is unsuitable for precise clinical axis determination in complex morphologies. The normal sector here is −30° to +90°. The game allows ±15° or ±1 mm for the estimate. The interpretation still uses the original measurements. No ambiguous near-boundary axis is graded.

## Case-by-case check

Each track starts with a demonstration. The final case tests transfer. The app shows alternative explanations and limits. Review the active paper first, then use this key.

| Case | Measurements and supported conclusion | Competing explanation or limitation | References |
|---|---|---|---|
| A1 | I +5, II +10, aVL balanced. Positive II selects +60°. | Perpendicular also admits −120° before checking polarity. | A |
| A2 | I −5, II +5, aVF positive. +120° with rS in I and aVL, inferior qR. | Echo establishes competing RV pressure overload. Isolated left posterior fascicular block cannot be confirmed. | A, B, C |
| A3 | I +5, II −5, axis −60°. Inferior rS, qR in aVL, aVL R peak 60 ms and 100 ms QRS support an anterior fascicular pattern. | Check inferior infarct, hypertrophy and prior tracing. No anatomic lesion is proven. | A, B |
| A4 | I +11, II +3, aVF −2.5. Approximately −15°, within sector. | aVF alone overcalls left deviation. | A |
| A5 | I −5, II −10, aVL balanced. Extreme axis near −120°. | Opposite of A1. A rhythm mechanism needs other evidence. | A |
| V1 | Largest limb span 4 mm, chest 12 mm. Limb group qualifies. | Balanced polarity can coexist with sizable amplitude. | D |
| V2 | Largest limb and chest spans both 9 mm. Chest group alone qualifies. | Different group cutoffs apply. | D |
| V3 | Lead II spans 5 mm and V2 spans 10 mm. Neither group qualifies. | The specified inequalities are strict. | D |
| H1 | 18 + 20 = 38 mm. Voltage criterion met. Lateral T inversion is reported. | Imaging pending. No anatomic confirmation. | E |
| H2 | 14 + 18 = 32 mm. Below threshold. | Use V6 here. Failure to reach threshold cannot exclude LVH. | E |
| H3 | 16 + 19 = 35 mm. Voltage criterion met. | Normal indexed mass on echo. The threshold is inclusive. | E |

## Sources and limits checked December 14, 2026

- **A** · [LITFL frontal axis](https://litfl.com/ecg-axis-interpretation/), 2021, quadrant and isoelectric examples. Verify lead orientation and use II in the superior leftward quadrant. Boundary conventions vary.
- **B** · [ACC/AHA/HRS 2018 bradycardia and conduction guideline](https://doi.org/10.1161/CIR.0000000000000628), Table 3, adult fascicular patterns, and [LITFL anterior fascicular block](https://litfl.com/left-anterior-fascicular-block-lafb-ecg-library/), 2021. The guideline uses at least 45 ms for aVL R peak time and the teaching page uses greater than 45 ms. A3 is clear of that difference.
- **C** · [2018 posterior fascicular review](https://pmc.ncbi.nlm.nih.gov/articles/PMC6302819/), frontal criteria and differential, and [LITFL posterior fascicular block](https://litfl.com/left-posterior-fascicular-block-lpfb-ecg-library/), 2021. Descriptions of aVF peak timing differ. No posterior diagnosis or single timing rule is graded.
- **D** · [LITFL low voltage](https://litfl.com/low-qrs-voltage-ecg-library/), 2020, diagnostic criteria, and [athlete ECG review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11207195/), 2024, section on low QRS voltage. Use a strictly lower peak-to-peak span than 5 mm in every limb lead or 10 mm in every chest lead. Alternative aggregate definitions exist. No athlete clearance or disease inference is made.
- **E** · [LITFL ECG criteria for LVH](https://litfl.com/ecg-criteria-for-left-ventricular-hypertrophy/), Sokolow–Lyon section, [2020 prospective hypertensive cohort with echo LVH](https://pmc.ncbi.nlm.nih.gov/articles/PMC7462184/), voltage definitions, and [2007 systematic review in arterial hypertension](https://pubmed.ncbi.nlm.nih.gov/17726091/). Use the stated inclusive 35 mm criterion. Other definitions and thresholds exist. No sensitivity, prognosis or therapy is inferred.

An independent AI reader received the signed deflections, contextual observations and choices without the key. All eleven measurements and interpretations matched, including a second read of A4 after refining the early deflection. This technical check cannot approve the exercise. Tests in `scripts/lead-ii/axis.ts` cover rendered coordinates, alternatives, tolerances, polarity, threshold changes and limb relationships.

**Reviewer and credentials** __________  **Date** __________  **Build** __________

**Cases checked** __________  **Exceptions and revisions** __________  **Decision and approved scope** __________
