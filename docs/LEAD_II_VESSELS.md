# Guess the Vessel

**Draft: awaiting clinical review** · 14 December 2026 · Adult teaching simulation · Unranked

The learner first names the pattern in the visible leads, then selects the best supported vessel or group of vessels from the choices. These are separate judgments. A territory name describes a distribution on paper. An artery is a hypothesis about anatomy. A STEMI pattern alone cannot establish the final diagnosis, prove occlusion, determine transmurality or identify every affected segment. This activity offers no treatment recommendations and cannot substitute for clinical assessment or local protocols.

All 15 histories, measurements, waveforms, answers and subsequent catheterization findings are original fictional examples. No patient recordings or copied clinical images are included. The feedback distinguishes a likely vessel from a separate simulated angiogram. In case 10 the actual fictional culprit lies outside the offered branches, deliberately showing how the best pre-angiography hypothesis can be wrong. The angiogram never affects the grade.

## Reading standard

The [2026 Fifth Universal Definition of MI](https://doi.org/10.1093/eurheartj/ehag101), Table 5 and surrounding discussion, and the [2025 multisociety ACS guideline](https://doi.org/10.1161/CIR.0000000000001309), Table 3, inform the conventional acute ECG patterns. At 10 mm/mV, the standard adult criterion uses a new J-point rise in two contiguous leads. The threshold is 1 mm except in V2 and V3. Those leads use 2.5 mm for men under 40, 2 mm for men aged 40 or older and 1.5 mm for women. Cases assume correctly placed electrodes and no bundle branch block, ventricular pacing or left ventricular hypertrophy. The numbers describe these educational examples. A value below threshold cannot exclude occlusion.

V7–V9 add posterior views and V3R–V6R add right ventricular views. All positive supplemental examples use at least 1 mm of elevation, well above the usual 0.5 mm reference for the older adults shown. Smaller changes may matter. See also [2018 Fourth Universal Definition, section 28](https://doi.org/10.1161/CIR.0000000000000617) for acquisition details and age exceptions. The [ACC 2022 chest pain pathway, Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10691881/) covers important patterns beyond conventional ST elevation. The transfer set explicitly tests when a focal vessel assignment would overstate the evidence.

## Clinical review sheet

The complete case record lives in `lib/lounge/games/lead-ii/vesselClinical.ts`. Each entry contains the vignette, observations, signal parameters, both keys, explanations for all six distractors, reasoning, limitations, separate simulated outcome and source links. The first case is worked, 02–11 are practice, and 12–15 assess transfer.

| ID | Evidence to inspect | Supported interpretation and boundary |
| --- | --- | --- |
| 01 | II, III, aVF rise, III greater than II, I and aVL fall | Inferior pattern favors RCA. The direction is a probability clue. |
| 02 | V1–V4 rise with small early R waves | Anteroseptal pattern favors LAD. The label cannot establish septal necrosis. |
| 03 | V1–V3 depression, dominant R in V2, upright T, V7–V9 rise | Isolated posterior pattern favors LCx. RCA branches remain possible. |
| 04 | Inferior rise, V1 above V2, V3R–V6R rise | RV extension favors RCA before substantial RV branches. The exact segment varies. |
| 05 | V2–V5 rise in a man under 40 | Anterior pattern favors LAD even using the higher V2–V3 threshold. |
| 06 | II greater than III, lateral extension and prior CT showing left dominance | Inferolateral pattern favors LCx. The dominance information comes from CT. |
| 07 | All standard chest leads plus I and aVL rise | Extensive anterior pattern favors LAD. The level and final injury size remain uncertain. |
| 08 | II equals III, I flat, posterior mirror pattern and V7–V9 rise | Inferoposterior involvement can come from RCA or LCx. The two need not have equal probabilities. |
| 09 | I, aVL, V5 and V6 rise together | Lateral pattern fits an obtuse marginal, diagonal or ramus branch. |
| 10 | I and aVL rise with an isolated V2 rise and reciprocal depression in III | High lateral pattern classically suggests D1 among the choices. Ramus and circumflex variants are possible. |
| 11 | V3–V6, I and aVL rise, with relative sparing of V1–V2 | Anterolateral pattern favors LAD. Lateral supply overlaps. |
| 12 | V5–V9 and I/aVL rise, horizontal depression V1–V3 | Posterolateral pattern favors LCx. Right posterolateral supply varies. |
| 13 | Depressed J points rise into tall nearly symmetric T waves V2–V5 | Anterior de Winter pattern favors LAD. There is no obligatory conventional anterior ST elevation. |
| 14 | Diffuse depression maximal in V5 with isolated aVR elevation | High-risk subendocardial ischemia pattern. Left main disease, multivessel disease and supply–demand imbalance are possibilities. |
| 15 | Widespread concave rise with pleuritic and positional pain | Consider inflammatory disease. No focal coronary assignment or definitive diagnosis of pericarditis is justified. |

## Evidence and terminology

Sources checked 14 December 2026. Conventional ECG terms follow LITFL. Imaging and angiographic studies qualify the localization claims.

- [Inferior STEMI](https://litfl.com/inferior-stemi-ecg-library/), [RV infarction](https://litfl.com/right-ventricular-infarction-ecg-library/), [coronary dominance anatomy](https://www.ncbi.nlm.nih.gov/books/NBK537207/), [inferior culprit meta-analysis](https://pubmed.ncbi.nlm.nih.gov/36317727/) and [V4R corroboration](https://pubmed.ncbi.nlm.nih.gov/6258417/). III greater than II and reciprocal I depression describe related aspects of one vector, so they must not be counted as independent tests.
- [Posterior MI](https://litfl.com/posterior-myocardial-infarction-ecg-library/), [posterior leads during controlled occlusion](https://pubmed.ncbi.nlm.nih.gov/8721648/) and [18-lead study](https://pubmed.ncbi.nlm.nih.gov/16777513/). Balloon studies demonstrate electrical distributions under particular conditions. They cannot give an individual patient's probability of a culprit vessel.
- [Anterior MI and nomenclature](https://litfl.com/anterior-myocardial-infarction-ecg-library/), [angiographic comparison](https://pubmed.ncbi.nlm.nih.gov/21247545/) and [MRI comparison](https://pubmed.ncbi.nlm.nih.gov/22188884/). Anteroseptal, anterior and extensive describe the lead groups in the table, with limited segment-level precision.
- [Lateral STEMI](https://litfl.com/lateral-stemi-ecg-library/), [high lateral pattern](https://litfl.com/high-lateral-stemi-ecg-library/), [D1 versus main LAD](https://pubmed.ncbi.nlm.nih.gov/19520379/) and [high lateral branch variants](https://pubmed.ncbi.nlm.nih.gov/42466239/). The D1 comparison cannot distinguish every alternative culprit.
- [de Winter waves](https://litfl.com/de-winter-t-wave/), [de Winter case literature](https://pubmed.ncbi.nlm.nih.gov/39514930/), [aVR elevation](https://litfl.com/st-elevation-in-avr/), [pericarditis patterns](https://litfl.com/pericarditis-ecg-library/) and [ESC 2025 myocarditis and pericarditis guideline](https://doi.org/10.1093/eurheartj/ehaf192), Table 4. These transfer cases require clinical context. None supports reassurance from the absence of focal elevation.

## Simulation and verification

The generator in `lib/lounge/games/lead-ii/vessel.ts` synthesizes simultaneous eight-second, 500 Hz potential records. The input basis comprises I, II and V1–V6. III and the augmented limb leads follow the limb-potential identities at every sample. Supplemental views have separate morphologies. The interpolated knots, first onset, voltage scales, nominal cycle lengths, respiratory modulation, P waves, QRS widths and repolarization timing are illustrative model parameters. No rhythm diagnosis or QT grading is derived from them. The printed examples use 25 mm/s and 10 mm/mV. The measurements describe the first beat relative to a zero baseline. The source is purposefully clean, without acquisition noise or competing conduction disease.

An independent automated reader received shuffled case order, shuffled answer choices, context, observations, heart rate and lead measurements, with keys, feedback and outcomes withheld. Both reads agreed on all 30 decisions, including after the voltage variation pass. This was a text and numeric review. No human clinical or hardware validation is implied.

Run `node --import tsx --test scripts/lead-ii/vessels.ts`. Tests compare the independent reads with all 240 choice pairs, check every candidate explanation and source record, sample the signals, verify frontal identities, posterior/right measurements, slopes and timing, and test missing or changed evidence. The grader rejects an altered copy of the loaded clinical evidence. Changing the outcome is irrelevant to grading. Rendering checks inspect each prompt and feedback view, verify hidden reasoning stays out of the initial practice markup, measure SVG paths against the signal, and confirm the first-beat J markers, detail view and continuous lead II row. The eight targeted checks passed on 14 December 2026.

**Clinical acceptance remains open.** Reviewer, credentials, build, date, decisions, exceptions and approved scope are unassigned. Obtain qualified review of the displayed waveforms, nomenclature, uncertainty and all feedback, particularly cases 03, 08–12 and 14–15. Keep the activity unranked and outside clinical use.
