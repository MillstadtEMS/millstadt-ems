# Lead II · A–Z evidence and coverage register

**Draft: awaiting clinical review** · 14 December 2026 · Fictional adult training only. This simulator is not a medical device or a substitute for protocol.

The [LITFL ECG diagnosis index](https://litfl.com/ecg-library/diagnosis/) had **170 entries linking to 120 different URLs** at this audit. We grouped them into **144 teaching targets**. For example, three names point to fascicular VT. In contrast, the index sends AVNRT, sinus node reentry and SVT to one page. Those questions require different evidence and have separate rows.

| Support | Targets | Index entries | What to expect |
|---|---:|---:|---|
| Practice | 75 | 92 | A lesson, call or exercise addresses the named skill. The requested evidence sets a review standard. No answer has clinical approval. |
| Explore | 7 | 7 | A selectable illustration is available for comparison. No dedicated exercise is counted here. |
| Partial | 14 | 14 | Only part of the target is represented. Keep the missing distinction out of grading. |
| Defer | 46 | 55 | No dedicated activity. The row names the missing case evidence or reason to hold. |
| Exclude | 2 | 2 | Outside the present adult scope. |
| **Total** | **144** | **170** | **0 clinically approved** |

## Study in the simulator

Open **ECG A–Z** and search by name, alias or index code. Filter by family or availability. The 142 adult study cards each ask a recall question. Describe the evidence you would seek before pressing **Reveal evidence**. The two excluded entries explain the scope limit only. Use the bookmark to keep a short list for this visit. Use **Back** from a linked strip or the **← A–Z** header button from related practice to return to the same card. Your search, filters, bookmarks and revealed evidence stay in place. **Quit** and **All modes** end the visit and clear that list. Practice opened from the main menu has no guide attached.

Use **Learn Rhythms** for a specific single-lead example, or follow a related practice link and choose the named activity. Some illustrations show only a clue. Distinct cases remain deferred for 46 reading-only topics. These cards prompt evidence review without scoring diagnoses. Scored scenarios and answer keys are absent from the guide. The authoring references below are for review.

## How to use this register

- The index column gives the original letter and position within that letter. A01 means the first bullet under A. Search by code to find any alias. For example, Y01 leads to A04. The topic links use the actual index destinations, including redirecting links. Some entries, such as F01 and Y01, are grouped under a different letter. Labels are normalized for retrieval. The bibliography after Y is outside the index.
- Adult eligibility means the topic can be studied using an adult example. The evidence column specifies what a reviewer would need for a defensible interpretation, including what a simulation may lack. Do not use a topic, preset, timer or internal case ID as evidence.
- Reviewers should open the exercise with its answer hidden, document their interpretation and reasonable alternatives, then compare feedback. Record build, reviewer, credentials, date, exceptions and accepted scope on the [clinical review sheet](LEAD_II_CLINICAL_REVIEW.md). An electrophysiologist should review all circuit and localization questions. Pending includes deferred rows.
- The test column identifies the relevant software suite under [scripts/lead-ii](../scripts/lead-ii/). A dash means no topic-specific test. The [inventory test](../scripts/lead-ii/inventory.ts) checks indexing and references across every row, including deferrals. It does not validate clinical accuracy.

| Key | Where to look | Test file and limit |
|---|---|---|
| M | Free Monitor or Learn Rhythms · exact setting ID | [generators.ts](../scripts/lead-ii/generators.ts) checks samples, event timing and lead projection. |
| L | Rhythm Lab · exact exercise ID | [lab.ts](../scripts/lead-ii/lab.ts) checks the exercise deck, strips and EP examples. |
| K | Adult call · scenario number | [patient.ts](../scripts/lead-ii/patient.ts) covers simulated actions and responses. |
| B | ECG Basics · concept ID after `basics.` | [quiz.ts](../scripts/lead-ii/quiz.ts) checks question and lesson links. Some lessons are reading only. |
| R | Beat detective, Caliper rounds or The missing beat | [measurement.ts](../scripts/lead-ii/measurement.ts) covers timing and measurement tasks. |
| C | Rhythm conference · Irregular pairs, Narrow tachycardia, Wide-complex rounds, Polymorphic VT, EP conference, Cycle changes, Conduction rounds or EP return | [conference.ts](../scripts/lead-ii/conference.ts) covers comparative interpretation. |
| D | Twelve-lead desk, Repair or Toxicology | [desk.ts](../scripts/lead-ii/desk.ts) covers serial findings, signal quality and chemistry. |
| V | Guess the Vessel · coronary territories | [vessels.ts](../scripts/lead-ii/vessels.ts) checks regional patterns and the limits of culprit prediction. |
| X | Axis and voltage | [axis.ts](../scripts/lead-ii/axis.ts) covers limb leads, frontal axis and voltage criteria. |
| F | Pulse versus electricity, Pacer troubleshooting or Mixed shift | [field.ts](../scripts/lead-ii/field.ts) covers field decisions. |

Two non-indexed adult arrest scenarios complete the reconciliation of the 81 settings and 13 calls. For pulseless electrical activity (`M:vent.pea`, `K:04`, `F:Pulse`), verify the patient and pulse despite organized electrical activity. For asystole (`M:vent.asystole`, `K:05`), check electrode contact, signal and additional leads before interpreting apparent standstill. Both are pending clinical review. A surface trace alone cannot establish circulation.

## Priorities and diagnostic limits

1. **Identify the evidence that changes the answer.** Compare PACs and pauses (A10, S08, S10), fixed AV block (A16), and motion (M02). Remove the key interval or obscure atrial activity and see whether uncertainty is preserved. For symptomatic sinus disease and conduction terminology see [ACC/AHA/HRS, 2018, definitions and clinical evaluation](https://www.acc.org/~/media/Non-Clinical/Files-PDFs-Excel-MS-Word-etc/Guidelines/2018/Guidelines_Made_Simple_2018_Bradycardia.pdf).
2. **Separate the surface finding from the mechanism.** For A19, A20 and V11, compare the evidence available before and after the simulated EP report. Use [ESC SVT guidance, 2019, section 9 and Table 12](https://academic.oup.com/eurheartj/article/41/5/655/5556821) and [limitations of AVNRT subgrouping](https://doi.org/10.1093/europace/eut100). In P08 and T02, a twisting contour does not supply the preceding QT. See [AHA Adult ALS, 2025, polymorphic VT](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support).
3. **Separate a pattern from a diagnosis.** For L09, S14 and T05, the same source describes several possible causes. The exercise tests recognition of widespread depression with aVR elevation and the limits of localization. Left main and three-vessel disease require anatomic evidence. For O01, the index discusses an alternative naming framework. Retain the [2025 ACS guideline, Table 3 and section 3](https://doi.org/10.1161/CIR.0000000000001309) as the clinical reference for serial ECG assessment. In B08, Q02 and the cardiomyopathy rows, require appropriate specialist assessment beyond the waveform. See [ESC ventricular arrhythmia guidance, 2022, sections 7.2.2 and 7.2.4](https://academic.oup.com/eurheartj/article/43/40/3997/6675633) and [ESC cardiomyopathy guidance, 2023, section 6.3](https://academic.oup.com/eurheartj/article/44/37/3503/7246608).
4. **Interpret a territory before proposing an artery.** Guess the Vessel links 13 topics to a shared practice set. Start with lead groups, symptoms and reciprocal findings. Use posterior or right-sided leads where appropriate. The [inferior STEMI meta-analysis](https://pubmed.ncbi.nlm.nih.gov/36317727/) and [high lateral branch study](https://pubmed.ncbi.nlm.nih.gov/19520379/) support associations with imperfect specificity. Review [supplemental leads during balloon occlusion](https://pubmed.ncbi.nlm.nih.gov/16777513/) and [ECG localization compared with MRI](https://pubmed.ncbi.nlm.nih.gov/22188884/). A fictional angiogram shown after the answer illustrates one possible outcome. Grade only the evidence available before the reveal.

### Differences that matter for grading

- **QRS boundary (I01).** At exactly 120 ms, [AHA adult wide-complex tachycardia guidance, 2025](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support) includes the boundary, while [ESC SVT Table 6, 2019](https://academic.oup.com/eurheartj/article/41/5/655/5556821) places it on the narrow side. Name the convention in a threshold question. Withhold a categorical call if the measured uncertainty straddles a boundary. Rate and width alone do not identify the source.
- **Brugada (B08).** The linked educational article calls for associated clinical criteria. [ESC section 7.2.4, 2022](https://academic.oup.com/eurheartj/article/43/40/3997/6675633) distinguishes spontaneous type 1 after exclusion of other heart disease and phenocopies from a drug- or fever-induced pattern requiring additional clinical evidence. The monitor does not establish that history. Keep these illustrations outside syndrome-level grading.
- **QT (Q02, T02).** Use the correction formula displayed for that exercise. The caliper exercises use Fridericia. The polymorphic comparison uses Bazett on interpretable baseline examples at a one-second RR, where the two formulas coincide. A noisy automated reading cannot supply a trustworthy T endpoint.

## Rechecking the snapshot

When the index changes, enumerate all linked list items beneath each single-letter heading in document order. Include links nested in spans, particularly O01. Retain the original href before redirects. Compare the resulting pairs of index code and URL with this table. Resolve each changed or new target before updating the pinned digest. Do not make the training client fetch the index. Source links support follow-up reading and belong outside the scored encounter. This audit checked the live index and opened all 120 destinations. The teaching notes summarize the scope of the simulator. Each proposed diagnostic distinction still needs independent review.

## A

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| A01 | [AIVR](https://litfl.com/accelerated-idioventricular-rhythm-aivr/) | Rhythm | Yes | Compare P–QRS timing, rate and transition to sinus beats. Consider competing ventricular rhythms. | Practice | `M:vent.aivr` `L:after-reperfusion` | L M | Pending |
| A02 | [Accelerated junctional rhythm](https://litfl.com/accelerated-junctional-rhythm-ajr/) | Rhythm | Yes | Compare junctional and sinus rates, retrograde P timing and dissociation. Rate alone cannot establish automaticity. | Explore | `M:junctional.accelerated` | M | Pending |
| A03 S15 | [Anterior STEMI pattern](https://litfl.com/anterior-myocardial-infarction-ecg-library/) | Pattern | Yes | Measure contiguous anterior ST shifts using age and sex criteria in V2–V3. Compare symptoms, serial changes and mimics. The left anterior descending artery is a common culprit, but the ECG cannot locate a lesion precisely. | Practice | `M:ischemia.anterior-stemi` `M:ischemia.anterolateral-stemi` `M:ischemia.septal-stemi` `V:Territory` | M V | Pending |
| A04 Y01 | [Apical HCM · Yamaguchi](https://litfl.com/apical-hypertrophic-cardiomyopathy-ahc/) | State | Yes | Pair T-wave distribution and ventricular voltages with apical imaging and an ischemia evaluation. | Defer | — | — | Pending |
| A05 | [Arrhythmogenic RV cardiomyopathy · ARVD](https://litfl.com/arrhythmogenic-right-ventricular-cardiomyopathy-arvc/) | State | Yes | Review right-precordial depolarization and repolarization, arrhythmia history, imaging and family evaluation. | Defer | — | — | Pending |
| A06 | [Ashman aberrancy](https://litfl.com/ashman-phenomenon/) | Mimic | Yes | Inspect long–short intervals, bundle morphology and competing PVCs across a long irregular recording. | Practice | `C:Cycle` | C | Pending |
| A07 | [Aslanger pattern](https://litfl.com/aslanger-pattern/) | Pattern | Yes | Provide calibrated inferior and precordial ST relationships, ischemic symptoms and independent outcome data. | Practice | `D:Twelve` | D | Pending |
| A08 | [Atrial flutter](https://litfl.com/atrial-flutter-ecg-library/) | Rhythm | Yes | Compare atrial cadence in inferior leads and V1 against QRS timing through changing conduction ratios. | Practice | `M:atrial.flutter` `M:atrial.flutter-atypical` `L:waves-through-qrs` `C:Irregular` | C L M | Pending |
| A09 | [AF](https://litfl.com/atrial-fibrillation-ecg-library/) | Rhythm | Yes | Inspect a long clean strip for variable RR and lack of consistent P waves. Compare flutter, MAT and artifact. | Practice | `M:atrial.fib` `M:atrial.fib-rvr` `L:irregular-spacing` `C:Irregular` `K:09` `C:Wide` | C K L M | Pending |
| A10 P12 | [PAC · atrial premature beat](https://litfl.com/premature-atrial-complex-pac/) | Rhythm | Yes | Find the early non-sinus P, any following QRS and subsequent pause. Check for a P hidden in T. | Practice | `M:atrial.pac` `L:early-reset` `R:Beat` `R:Missing` `C:Irregular` | C L M R | Pending |
| A11 E02 | [Atrial tachycardia · ectopic AT](https://litfl.com/atrial-tachycardia-ecg-library/) | Rhythm | Yes | Compare atrial morphology, rate, conduction and onset against the sinus baseline and other SVTs. | Practice | `M:atrial.focal-atrial-tach` `L:atrial-driver` `C:Narrow` | C L M | Pending |
| A12 | [Automatic junctional tachycardia](https://litfl.com/accelerated-junctional-rhythm-ajr/) | Mechanism | Yes | Supply onset and offset, atrial relationship and independent mechanism evidence. The generic junctional example cannot confirm automaticity. | Partial | `M:junctional.tachycardia` | M | Pending |
| A13 | [First-degree AV delay](https://litfl.com/first-degree-heart-block-ecg-library/) | Pattern | Yes | Measure prolonged PR across multiple consecutive, consistently conducted sinus impulses. | Practice | `M:av-block.first-degree` `B:intervals.pr` `R:Calipers` | B M R | Pending |
| A14 | [Wenckebach · Mobitz I](https://litfl.com/av-block-2nd-degree-mobitz-i-wenckebach-phenomenon/) | Rhythm | Yes | Follow the evolving PR sequence through a dropped beat and reset. Exclude premature atrial activity. | Practice | `M:av-block.second-mobitz-i` `L:pr-reset` | L M | Pending |
| A15 | [Mobitz II · Hay](https://litfl.com/av-block-2nd-degree-mobitz-ii-hay-block/) | Rhythm | Yes | Establish a stable sinus clock, unchanged conducted PRs before and after block, and absence of premature mimics. Avoid subtyping isolated 2:1. | Practice | `M:av-block.second-mobitz-ii` `L:constant-pr-gap` | L M | Pending |
| A16 | [Fixed-ratio AV block](https://litfl.com/av-block-2nd-degree-fixed-ratio-blocks/) | Rhythm | Yes | March P waves through QRS and T. Count conducted beats and retain subtype uncertainty at 2:1 or 3:1. | Practice | `M:av-block.2-1` `L:alternate-conduction` `R:Missing` | L M R | Pending |
| A17 | [High-grade AV block](https://litfl.com/av-block-2nd-degree-high-grade-av-block/) | Rhythm | Yes | Show successive nonconducted atrial beats plus intermittent true conduction. Compare independent ventricular escape. | Practice | `M:av-block.high-grade` `L:rare-conduction` `R:Missing` | L M R | Pending |
| A18 | [Complete AV block](https://litfl.com/av-block-3rd-degree-complete-heart-block/) | Rhythm | Yes | Show independent clocks and failure to conduct at plausible opportunities. Exclude interference dissociation. | Practice | `M:av-block.third-degree` `M:av-block.dissociation` `L:independent-clocks` `K:10` | K L M | Pending |
| A19 | [AV nodal reentry](https://litfl.com/supraventricular-tachycardia-svt-ecg-library/) | Mechanism | Yes | Compare RP with alternate mechanisms. Require independent circuit confirmation and intracardiac AH, HA and VA before subtyping, including indeterminate timing. | Practice | `M:atrial.avnrt` `L:timing-0` `L:timing-1` `L:timing-2` `L:timing-3` `C:Narrow` `C:EP` | C L M | Pending |
| A20 | [AV reciprocating tachycardia](https://litfl.com/pre-excitation-syndromes-ecg-library/) | Mechanism | Yes | Compare baseline and tachycardia. Require evidence of pathway participation, including concealed versus bystander pathways. | Practice | `M:atrial.avrt` `L:concealed` `L:bystander` `L:return-time` `C:Narrow` `C:EP` `C:Return` | C L M | Pending |
| A21 | [Frontal axis](https://litfl.com/ecg-axis-interpretation/) | Skill | Yes | Compare net limb-lead deflections, resolve quadrants with II and address nearly isoelectric leads. | Practice | `B:axis.quadrant` `X:Axis` | B X | Pending |

## B

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| B01 F01 V07 | [Fascicular VT · Belhassen](https://litfl.com/idiopathic-fascicular-left-ventricular-tachycardia/) | Mechanism | Yes | Pair QRS contour with measured axis, ventricular origin and EP findings. Specific fascicle needs confirmation. | Practice | `M:vent.fascicular-vt` `L:rapid-recruitment` | L M | Pending |
| B02 H01 | [Early repolarization · high take-off](https://litfl.com/benign-early-repolarisation-ecg-library/) | Mimic | Yes | Compare J morphology, lead distribution, symptoms and serial ECGs. Avoid reassurance from one concave ST segment. | Defer | — | — | Pending |
| B03 | [Beta blocker toxicity](https://litfl.com/beta-blocker-and-calcium-channel-blocker-toxicity/) | State | Yes | Document exposure, co-ingestants, AV conduction, blood pressure, glucose and serial ECG. Bradycardia alone is nonspecific. | Defer | — | — | Pending |
| B04 | [Bidirectional VT](https://litfl.com/bidirectional-ventricular-tachycardia-bvt-ecg-library/) | Rhythm | Yes | Verify ventricular origin and alternating frontal axes in multiple leads. Establish cause separately. | Practice | `M:vent.bidirectional-vt` `L:paired-axes` | L M | Pending |
| B05 | [Bifascicular block](https://litfl.com/bifascicular-block-ecg-library/) | Pattern | Yes | Supply full bundle morphology and axis with competing causes excluded. Do not assume two lesions from width alone. | Practice | `C:Conduction` | C | Pending |
| B06 | [Biventricular hypertrophy](https://litfl.com/biventricular-hypertrophy-ecg-library/) | Pattern | Yes | Compare competing right and left ventricular voltage vectors with adult imaging. | Defer | — | — | Pending |
| B07 | [Biatrial enlargement](https://litfl.com/biatrial-enlargement-ecg-library/) | Pattern | Yes | Measure P components in II and V1 against atrial imaging. Account for conduction and placement. | Defer | — | — | Pending |
| B08 | [Brugada syndrome](https://litfl.com/brugada-syndrome-ecg-library/) | Syndrome | Yes | Compare correctly placed right-precordial leads and fever or drug context. Exclude phenocopies. Only pattern examples are available. | Partial | `M:conduction.brugada-pattern` `M:special.brugada-type-1` `M:special.brugada-type-2` | M | Pending |
| B09 | [Bundgaard · familial ST depression](https://litfl.com/bundgaard-syndrome/) | Syndrome | Yes | Require persistent multilead findings, exclusion of acquired causes and family phenotype. | Defer | — | — | Pending |

## C

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| C01 | [Calcium channel blocker toxicity](https://litfl.com/beta-blocker-and-calcium-channel-blocker-toxicity/) | State | Yes | Supply exposure and formulation, serial hemodynamics, conduction and metabolic findings. Compare beta blocker exposure. | Defer | — | — | Pending |
| C02 | [Carbamazepine cardiotoxicity](https://litfl.com/carbamazepine-cardiotoxicity-ecg-library/) | State | Yes | Require verified drug history, serial levels, QRS changes and competing sodium channel blockers. | Defer | — | — | Pending |
| C03 D06 | [Dilated cardiomyopathy](https://litfl.com/dilated-cardiomyopathy-dcm-ecg-library/) | State | Yes | Document ventricular dimensions and function with imaging alongside conduction and rhythm findings. | Defer | — | — | Pending |
| C04 H05 | [Hypertrophic cardiomyopathy](https://litfl.com/hypertrophic-cardiomyopathy-hcm-ecg-library/) | Syndrome | Yes | Pair hypertrophy features, Q waves and symptoms with family history and imaging. Exclude loading causes. | Defer | — | — | Pending |
| C05 R02 | [Restrictive cardiomyopathy · infiltrative differential](https://litfl.com/restrictive-cardiomyopathy-ecg-library/) | State | Yes | Correlate voltage and conduction with filling physiology, imaging and etiology. Restriction and infiltration are distinct. | Defer | — | — | Pending |
| C06 P15 | [Chronic pulmonary disease · COPD](https://litfl.com/ecg-in-chronic-obstructive-pulmonary-disease/) | State | Yes | Supply pulmonary history, lung function and validated axis and precordial findings. MAT cannot diagnose COPD. | Defer | — | — | Pending |
| C07 | [Crochetage](https://litfl.com/crochetage-sign-ecg-library/) | Pattern | Yes | Show reproducible inferior R notching and independent assessment for a septal defect. | Defer | — | — | Pending |

## D

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| D01 | [Delta wave](https://litfl.com/delta-wave-ecg-library/) | Pattern | Yes | Compare the start of QRS in several leads with PR, width and a baseline tracing. A pattern cannot establish pathway participation. | Practice | `M:conduction.wpw` `B:waves.delta-wave` | B M | Pending |
| D02 | [De Winter pattern](https://litfl.com/de-winter-t-wave-ecg-library/) | Pattern | Yes | Look for precordial J-point depression with an upsloping ST segment and tall symmetric T waves. Check symptoms, serial ECGs and potassium. This can signal acute occlusion, often of the left anterior descending artery. | Practice | `D:Twelve` `V:Territory` | D V | Pending |
| D03 | [Dextrocardia](https://litfl.com/dextrocardia-ecg-library/) | Mimic | Yes | Compare limb polarity with chest progression. Verify placement, repeat with appropriate leads and corroborate anatomy. | Defer | — | — | Pending |
| D04 | [Digoxin effect](https://litfl.com/digoxin-effect-ecg-library/) | Pattern | Yes | Compare serial ST shape and intervals in a patient taking digoxin. Drug effect alone cannot diagnose toxicity. | Practice | `D:Toxicology` | D | Pending |
| D05 | [Digoxin toxicity](https://litfl.com/digoxin-toxicity-ecg-library/) | State | Yes | Supply symptoms, timing of last dose and drug level, renal function, electrolytes and rhythm changes. | Practice | `D:Toxicology` | D | Pending |

## E

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| E01 | [ECG assessment after poisoning](https://litfl.com/ecg-in-toxicology/) | Skill | Yes | Compare serial intervals, exposure history, sample quality and hemodynamics. The exercise covers selected mechanisms only. | Practice | `D:Toxicology` | D | Pending |
| E03 | [Electrical alternans](https://litfl.com/ecg-findings-in-massive-pericardial-effusion/) | Pattern | Yes | Distinguish repetitive changes in amplitude or axis from alternating ectopy and movement. Seek a cause separately. | Defer | — | — | Pending |
| E04 | [Emphysema](https://litfl.com/ecg-in-chronic-obstructive-pulmonary-disease/) | State | Yes | Supply lung imaging and clinical context before attributing an axis or voltage pattern to hyperinflation. | Defer | — | — | Pending |
| E05 | [Epsilon deflection](https://litfl.com/epsilon-wave-ecg-library/) | Pattern | Yes | Require high-quality right-precordial recordings, consistent terminal deflections, filter settings and specialist review. | Defer | — | — | Pending |
| E06 J04 | [Junctional escape](https://litfl.com/junctional-escape-rhythm-ecg-library/) | Rhythm | Yes | Identify a late rescue beat and its relation to sinus activity. Compare early junctional ectopy. | Practice | `M:junctional.rhythm` `C:Cycle` | C M | Pending |
| E07 V03 | [Ventricular escape](https://litfl.com/ventricular-escape-rhythm-ecg-library/) | Rhythm | Yes | Identify delayed ventricular activity after a pause. Compare repeated escape, aberrancy and premature beats. | Practice | `M:vent.ventricular-escape` `M:vent.idioventricular` `C:Cycle` | C M | Pending |

## F

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| F02 | [Fusion complex](https://litfl.com/fusion-beat-dressler-beat-ecg-library/) | Pattern | Yes | Compare a hybrid complex with both baseline and tachycardia morphologies and concurrent atrial timing. | Practice | `C:Wide` | C | Pending |

## H

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| H02 | [Hypercalcemia](https://litfl.com/hypercalcaemia-ecg-library/) | State | Yes | Compare QT and ST changes with reliable calcium measurement, baseline ECG and other interval modifiers. | Practice | `D:Toxicology` | D | Pending |
| H03 | [Hyperkalemia](https://litfl.com/hyperkalaemia-ecg-library/) | State | Yes | Pair ECG trends with a trustworthy potassium result, renal history and sample quality. A morphology sequence cannot quantify potassium. | Practice | `M:electrolyte.hyperk-peaked-t` `M:electrolyte.hyperk-progression` `M:electrolyte.hyperk-sine-wave` `L:new-t-waves` `D:Toxicology` `K:12` | D K L M | Pending |
| H04 | [Hyperthyroidism](https://litfl.com/hyperthyroidism-ecg-library/) | State | Yes | Supply thyroid studies, examination, medications and rate history before attributing tachycardia or AF. | Defer | — | — | Pending |
| H06 | [Hypocalcemia](https://litfl.com/hypocalcaemia-ecg-library/) | State | Yes | Require measured calcium, QT and ST timing with medication and electrolyte confounders. | Practice | `D:Toxicology` | D | Pending |
| H07 | [Hypokalemia](https://litfl.com/hypokalaemia-ecg-library/) | State | Yes | Compare T and U contours and QU versus QT. Check measured potassium and coexisting electrolyte problems. | Practice | `D:Toxicology` | D | Pending |
| H08 | [Hypomagnesemia](https://litfl.com/hypomagnesaemia-ecg-library/) | State | Yes | Supply magnesium and potassium levels, QT context and relevant drugs. A twisting rhythm cannot identify the deficiency. | Defer | — | — | Pending |
| H09 | [Hypothermia](https://litfl.com/hypothermia-ecg-library/) | State | Yes | Pair core temperature and exposure with serial J waves, rate and shivering assessment. The monitor supplies morphology only. | Partial | `M:special.hypothermia` | M | Pending |
| H10 | [Hypothyroidism](https://litfl.com/hypothyroidism-ecg-library/) | State | Yes | Require thyroid studies and clinical history. Compare alternative causes of bradycardia, low voltage or effusion. | Defer | — | — | Pending |

## I

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| I01 Q01 | [Wide QRS · intraventricular delay](https://litfl.com/interventricular-conduction-delay-qrs-widening/) | Pattern | Yes | Measure onset to offset and compare baseline morphology, pacing, pre-excitation, rate and toxic causes. | Practice | `B:intervals.qrs-duration` `R:Calipers` `C:Wide` `D:Toxicology` | B C D R | Pending |
| I02 | [Intracranial hemorrhage](https://litfl.com/raised-intracranial-pressure-ecg-library/) | State | Yes | Correlate acute neurologic findings and brain imaging with serial ECG and competing cardiac injury. | Defer | — | — | Pending |
| I03 R11 | [R-peak time · intrinsicoid deflection](https://litfl.com/r-wave-peak-time-rwpt-ecg-library/) | Skill | Yes | Specify the lead, QRS onset and appropriate peak. Include a calibrated, notched-complex example. | Defer | — | — | Pending |

## J

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| J01 | [J-point elevation](https://litfl.com/benign-early-repolarisation-ecg-library/) | Pattern | Yes | Measure against a defensible baseline across contiguous leads. Elevation alone does not identify early repolarization. | Practice | `B:segments.j-point` `D:Twelve` | B D | Pending |
| J02 | [Jervell–Lange-Nielsen syndrome](https://litfl.com/jervell-and-lange-nielsen-syndrome/) | Syndrome | Yes | Require an adult case with hearing history, repeated QT assessment, family and genetic evidence. | Defer | — | — | Pending |
| J03 P13 | [PJC · premature junctional beat](https://litfl.com/premature-junctional-complex-pjc/) | Rhythm | Yes | Compare coupling interval, retrograde P timing and QRS with an early low-atrial impulse or late escape. | Practice | `M:junctional.pjc` `C:Cycle` | C M | Pending |
| J05 | [Junctional tachycardia](https://litfl.com/accelerated-junctional-rhythm-ajr/) | Rhythm | Yes | Assess rate and atrial relation with the onset pattern. A junctional-appearing trace leaves the mechanism open. | Explore | `M:junctional.tachycardia` | M | Pending |

## K

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| K01 | [Katz–Wachtel phenomenon](https://litfl.com/katz-wachtel-phenomenon/) | Pattern | No | Pediatric-heavy congenital examples require separate review. No validated adult comparison is available. | Exclude | — | — | Excluded |
| K02 | [High-risk ECG survey](https://litfl.com/killer-ecg-patterns/) | Skill | Yes | Compare danger signs with actual clinical status and repeat assessment. Only selected patterns such as pre-excitation, hyperkalemia and QT prolongation are represented. | Partial | `C:Wide` `C:Polymorphic` `K:12` `F:Shift` | C F K | Pending |
| K03 | [Kounis syndrome](https://litfl.com/kounis-syndrome/) | Syndrome | Yes | Supply allergic exposure, systemic findings and corroborating ischemic evaluation. Check alternative causes of shock. | Defer | — | — | Pending |

## L

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| L01 S18 | [Lateral STEMI pattern](https://litfl.com/lateral-stemi-ecg-library/) | Pattern | Yes | Compare I, aVL, V5 and V6 with inferior leads and prior tracings. Lateral injury can involve a circumflex branch, a diagonal branch or a ramus intermedius. | Practice | `M:ischemia.lateral-stemi` `D:Twelve` `V:Territory` | D M V | Pending |
| L02 | [Limb electrode reversals](https://litfl.com/ecg-limb-lead-reversal-ecg-library/) | Mimic | Yes | Compare polarity and lead permutations with a verified repeat. Only the arm swap is practiced. | Partial | `D:Repair` | D | Pending |
| L03 | [Right and left arm swap](https://litfl.com/lead-reversal-left-arm-right-arm-ecg-library/) | Mimic | Yes | Check I, aVR and aVL, II versus III, chest progression and the corrected tracing. | Practice | `D:Repair` | D | Pending |
| L04 | [Left atrial enlargement](https://litfl.com/left-atrial-enlargement-ecg-library/) | Pattern | Yes | Assess P duration, morphology and terminal force in II and V1 with imaging correlation. | Defer | — | — | Pending |
| L05 | [Left anterior fascicular block](https://litfl.com/left-anterior-fascicular-block-lafb-ecg-library/) | Pattern | Yes | Compare frontal axis and limb QRS shapes. Check for competing infarction, hypertrophy and lead errors. | Practice | `X:Axis` `C:Conduction` | C X | Pending |
| L06 | [Left axis deviation](https://litfl.com/left-axis-deviation-lad-ecg-library/) | Pattern | Yes | Use net deflections in I, II and aVF to resolve the borderline leftward quadrant. | Practice | `B:axis.quadrant` `X:Axis` | B X | Pending |
| L07 | [LBBB](https://litfl.com/left-bundle-branch-block-lbbb-ecg-library/) | Pattern | Yes | Measure QRS width, inspect lateral and right-precordial shapes, then compare ST polarity with QRS and prior ECG. | Practice | `M:conduction.lbbb` `D:Twelve` | D M | Pending |
| L08 S01 | [Sgarbossa criteria in LBBB](https://litfl.com/sgarbossa-criteria-ecg-library/) | Skill | Yes | Check concordance, lead location and proportional discordance with calibrated J displacement and S depth. A negative rule cannot exclude occlusion. | Practice | `M:ischemia.sgarbossa` `M:ischemia.modified-sgarbossa` `L:proportional-shift` `D:Twelve` | D L M | Pending |
| L09 | [Left main disease](https://litfl.com/lmca-occlusion-st-elevation-in-avr/) | State | Yes | Assess perfusion and clinical context. Diffuse ST depression with aVR elevation can accompany left main disease, multivessel disease or systemic stress. Establishing left main disease requires anatomic evidence. | Partial | `V:Territory` | V | Pending |
| L10 | [Left posterior fascicular block](https://litfl.com/left-posterior-fascicular-block-lpfb-ecg-library/) | Pattern | Yes | Pair rightward axis with QRS morphology and exclude RV loading, misplacement and other causes. | Partial | `X:Axis` | X | Pending |
| L11 V02 | [LV aneurysm](https://litfl.com/left-ventricular-aneursym-ecg-library/) | State | Yes | Compare old and current ST and Q patterns, symptom onset and ventricular imaging. | Defer | — | — | Pending |
| L12 | [LV hypertrophy](https://litfl.com/left-ventricular-hypertrophy-lvh-ecg-library/) | Pattern | Yes | Verify gain and voltage criteria. Voltage alone cannot establish structural hypertrophy. | Practice | `X:Axis` | X | Pending |
| L13 | [Lenègre–Lev conduction disease](https://litfl.com/lenegre-lev-disease/) | State | Yes | Supply a longitudinal conduction history, evaluation for reversible causes and specialist attribution. | Defer | — | — | Pending |
| L14 | [Lown–Ganong–Levine terminology](https://litfl.com/lown-ganong-levine-syndrome/) | Concept | Yes | Disputed mechanism. Describe short PR, narrow QRS and documented tachycardia separately. Withhold historical syndrome as an answer. | Defer | — | — | Pending |
| L15 | [Low QRS voltage](https://litfl.com/low-qrs-voltage-ecg-library/) | Pattern | Yes | Check gain, signal quality and both limb and chest groups. Evaluate causes separately. | Practice | `X:Axis` | X | Pending |

## M

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| M01 | [Masquerading bundle pattern](https://litfl.com/masquerading-bundle-branch-block-mbbb/) | Pattern | Yes | Supply simultaneous limb and precordial morphologies, axis and prior conduction history. | Defer | — | — | Pending |
| M02 S02 T03 | [Motion mimic · movement, shiver, tremor](https://litfl.com/ecg-motion-artefacts-ecg-library/) | Mimic | Yes | Check patient, pulse, reliable channels, underlying QRS and a repeat after correcting movement. Cause of movement needs observation. | Practice | `K:13` `D:Repair` `C:Irregular` `F:Pulse` `F:Shift` | C D F K | Pending |
| M03 | [MAT](https://litfl.com/multifocal-atrial-tachycardia-mat-ecg-library/) | Rhythm | Yes | Identify distinct P morphologies in a single lead over time, variable PP and PR, atrial baseline and rate. Compare wandering atrial pacemaker. | Practice | `M:atrial.mat` `M:atrial.wandering-pacemaker` `L:three-p-contours` `C:Irregular` | C L M | Pending |
| M04 | [Myocardial ischemia](https://litfl.com/myocardial-ischaemia-ecg-library/) | State | Yes | Compare dynamic ST and T findings with baseline, symptoms, perfusion and biomarkers. The tracing alone cannot define the final diagnosis or identify a culprit artery. | Partial | `M:ischemia.st-depression` `D:Twelve` `V:Territory` | D M V | Pending |
| M05 | [Myocarditis](https://litfl.com/myocarditis-ecg-library/) | State | Yes | Require compatible illness, biomarkers and imaging with evaluation for competing coronary causes. | Defer | — | — | Pending |

## N

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| N01 | [Nonparoxysmal junctional tachycardia](https://litfl.com/accelerated-junctional-rhythm-ajr/) | Rhythm | Yes | Demonstrate gradual onset and offset with a prolonged record. The steady preset omits transitions. | Partial | `M:junctional.tachycardia` | M | Pending |

## O

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| O01 | [Occlusion MI framework](https://litfl.com/omi-replacing-the-stemi-misnomer/) | Concept | Yes | Compare serial tracings with independently established anatomy and outcomes. Defer terminology as a scored label. | Defer | — | — | Pending |
| O02 | [Osborn J wave](https://litfl.com/osborn-wave-j-wave-ecg-library/) | Pattern | Yes | Locate the terminal deflection in several leads and compare temperature, baseline and alternative J-wave patterns. | Explore | `M:special.hypothermia` | M | Pending |

## P

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| P01 | [Expected paced rhythms](https://litfl.com/pacemaker-rhythms-normal-patterns/) | Rhythm | Yes | Relate atrial and ventricular stimuli to depolarization, mode and intrinsic beats. Check mechanical response separately. | Explore | `M:pacer.atrial` `M:pacer.ventricular` `M:pacer.av` | M | Pending |
| P02 | [Pacing system problems](https://litfl.com/pacemaker-malfunction-ecg-library/) | State | Yes | Compare output, depolarization, sensing markers, device settings and actual pulse. Use interrogation to resolve ambiguous mechanisms. | Practice | `M:pacer.failure-to-pace` `M:pacer.failure-to-capture` `M:pacer.failure-to-sense` `M:pacer.oversensing` `M:pacer.undersensing` `M:pacer.pmt` `M:pacer.runaway` `L:unanswered-output` `L:missing-stimuli` `L:return-limb` `F:Pacer` `F:Pulse` | F L M | Pending |
| P03 | [Paroxysmal AT](https://litfl.com/atrial-tachycardia-ecg-library/) | Rhythm | Yes | Require abrupt episode boundaries and atrial evidence separating AT from other SVTs. The focal example does not establish the course. | Partial | `L:atrial-driver` `C:Narrow` | C L | Pending |
| P04 | [Pediatric ECG](https://litfl.com/paediatric-ecg-interpretation-ecg-library/) | Population | No | Excluded from this adult simulator. Age-specific norms, cases and clinical review would be required. | Exclude | — | — | Excluded |
| P05 | [Effusion and tamponade](https://litfl.com/ecg-findings-in-massive-pericardial-effusion/) | State | Yes | Supply hemodynamics and echo. Alternans or low voltage alone cannot determine tamponade physiology. | Defer | — | — | Pending |
| P06 | [Pericarditis](https://litfl.com/pericarditis-ecg-library/) | Mimic | Yes | Compare ST distribution, PR shifts, pain and serial findings. Diffuse concave ST elevation can suggest pericarditis but cannot establish it or exclude acute coronary syndrome. | Partial | `D:Twelve` `V:Territory` | D V | Pending |
| P07 | [Persistent ST elevation](https://litfl.com/left-ventricular-aneursym-ecg-library/) | Pattern | Yes | Compare previous and acute ECGs, Q waves, symptoms and imaging. Persistence alone cannot confirm aneurysm. | Defer | — | — | Pending |
| P08 | [Polymorphic VT](https://litfl.com/polymorphic-vt-and-torsades-de-pointes-tdp/) | Rhythm | Yes | Inspect successive changes in ventricular morphology and retrieve pre-event QT, rhythm and ischemic context. Allow missing baseline. | Practice | `M:vent.polymorphic-vt` `C:Polymorphic` | C M | Pending |
| P09 | [Poor R progression](https://litfl.com/poor-r-wave-progression-prwp-ecg-library/) | Pattern | Yes | Measure transition across chest leads and repeat after checking placement. Compare prior tracings and structural causes. | Defer | — | — | Pending |
| P10 S20 | [Posterior infarct pattern](https://litfl.com/posterior-myocardial-infarction-ecg-library/) | Pattern | Yes | Horizontal ST depression in V1–V3 can reflect posterior injury. Look for ST elevation in V7–V9 with compatible symptoms. Both right coronary and circumflex occlusion are possible. | Practice | `M:ischemia.posterior-stemi` `D:Twelve` `V:Territory` | D M V | Pending |
| P11 | [Ventricular pre-excitation](https://litfl.com/pre-excitation-syndromes-ecg-library/) | Pattern | Yes | Compare PR and delta across leads and baseline versus rapid irregular rhythm. Distinguish a pattern from symptomatic syndrome. | Practice | `M:conduction.wpw` `M:conduction.wpw-type-a` `M:conduction.wpw-type-b` `C:Wide` | C M | Pending |
| P14 V06 | [PVC · ventricular premature complex](https://litfl.com/premature-ventricular-complex-pvc-ecg-library/) | Rhythm | Yes | Compare premature width, coupling, preceding atrial activity and pause with aberrant supraventricular ectopy. | Practice | `M:vent.pvc` `M:vent.pvc-multifocal` `M:vent.pvc-couplet` `M:vent.pvc-triplet` `M:vent.bigeminy` `M:vent.trigeminy` `M:vent.quadrigeminy` `M:vent.r-on-t` `R:Beat` | M R | Pending |
| P16 | [Pulmonary embolism](https://litfl.com/ecg-changes-in-pulmonary-embolism/) | State | Yes | Require pretest probability and appropriate confirmatory testing. Tachycardia and right-heart strain are nonspecific. | Defer | — | — | Pending |

## Q

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| Q02 | [Long QT syndrome](https://litfl.com/romano-ward-syndrome/) | Syndrome | Yes | Measure QT and RR on interpretable baseline beats with a stated correction. Exclude drugs and metabolic causes. The activity addresses interval risk only. | Partial | `R:Calipers` `C:Polymorphic` `B:intervals.qt` | B C R | Pending |
| Q03 S03 | [Short QT syndrome](https://litfl.com/short-qt-syndrome-ecg-library/) | Syndrome | Yes | Require repeated QT assessment across rates, acquired-cause evaluation and personal or family arrhythmia evidence. | Defer | — | — | Pending |
| Q04 | [Quetiapine toxicity](https://litfl.com/quetiapine-toxicity-ecg-library/) | State | Yes | Supply confirmed exposure, co-ingestants, neurologic findings and serial QT with heart rate context. | Defer | — | — | Pending |

## R

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| R01 | [Raised intracranial pressure](https://litfl.com/raised-intracranial-pressure-ecg-library/) | State | Yes | Pair neurologic findings and independent pressure or imaging evidence with cardiac evaluation. ST or T changes alone cannot locate pathology. | Defer | — | — | Pending |
| R03 | [Right atrial enlargement](https://litfl.com/right-atrial-enlargement-ecg-library/) | Pattern | Yes | Compare inferior and right-precordial P amplitude and shape with pulmonary context and imaging. | Defer | — | — | Pending |
| R04 | [Right axis deviation](https://litfl.com/right-axis-deviation-rad-ecg-library/) | Pattern | Yes | Establish quadrant with verified limb placement and net QRS. Compare normal variation and right ventricular causes. | Practice | `B:axis.quadrant` `X:Axis` | B X | Pending |
| R05 | [RBBB](https://litfl.com/right-bundle-branch-block-rbbb-ecg-library/) | Pattern | Yes | Review QRS width, terminal right-precordial positivity and lateral terminal S morphology, with previous tracings. | Practice | `M:conduction.rbbb` `C:Conduction` | C M | Pending |
| R06 | [RV hypertrophy](https://litfl.com/right-ventricular-hypertrophy-rvh-ecg-library/) | Pattern | Yes | Correlate axis, right-precordial R and lateral S with adult imaging and competing conduction defects. | Defer | — | — | Pending |
| R07 S21 | [Right ventricular infarction](https://litfl.com/right-ventricular-infarction-ecg-library/) | Pattern | Yes | With inferior injury, assess hemodynamics and right-sided leads. ST elevation in V4R supports right ventricular involvement. A right coronary lesion before the right ventricular branches is one explanation. | Practice | `D:Twelve` `V:Territory` | D V | Pending |
| R08 V10 | [RV outflow tract VT](https://litfl.com/right-ventricular-outflow-tract-rvot-tachycardia/) | Mechanism | Yes | Pair bundle-like shape with axis, evidence of ventricular origin and structural evaluation. Confirm exact origin separately. | Practice | `M:vent.rvot-vt` `L:outflow-clue` | L M | Pending |
| R09 | [RV strain](https://litfl.com/right-ventricular-strain-ecg-library/) | Pattern | Yes | Check right-precordial and inferior repolarization with QRS, baseline and imaging. Avoid attributing a unique cause. | Defer | — | — | Pending |
| R10 | [Romano–Ward syndrome](https://litfl.com/romano-ward-syndrome/) | Syndrome | Yes | Require repeated QT measurements and specialist evaluation of inheritance and phenotype. A prolonged interval cannot identify genotype. | Defer | — | — | Pending |

## S

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| S04 | [Sinus rhythm](https://litfl.com/normal-sinus-rhythm-ecg-library/) | Rhythm | Yes | Verify consistent P morphology and axis, atrial timing and relation to each QRS. | Practice | `M:sinus.normal` `R:Calipers` | M R | Pending |
| S05 | [Sinus arrhythmia](https://litfl.com/sinus-arrhythmia-ecg-library/) | Rhythm | Yes | Look for cyclic PP variation with a stable P shape. Compare respiration and exclude ectopy. | Explore | `M:sinus.arrhythmia` | M | Pending |
| S06 | [Sinus bradycardia](https://litfl.com/sinus-bradycardia-ecg-library/) | Rhythm | Yes | Measure sinus rate, assess symptoms and perfusion and review causes. Rate alone cannot establish instability. | Practice | `M:sinus.bradycardia` `K:02` | K M | Pending |
| S07 | [Sinus node dysfunction](https://litfl.com/sinus-node-dysfunction-sick-sinus-syndrome/) | Syndrome | Yes | Require symptom–rhythm correlation, longer monitoring and reversible-cause evaluation. Review transitions from tachycardia to a pause. | Practice | `M:sinus.arrest` `R:Missing` `C:Cycle` | C M R | Pending |
| S08 | [SA exit block pattern](https://litfl.com/sinoatrial-exit-block-ecg-library/) | Rhythm | Yes | March atrial timing across the gap, exclude hidden PACs and state the limits of inferring sinus node discharge. | Practice | `R:Missing` | R | Pending |
| S09 | [Sinus node reentry](https://litfl.com/supraventricular-tachycardia-svt-ecg-library/) | Mechanism | Yes | Provide abrupt transitions, sinus-like activation, exclusion of nearby focal AT and EP confirmation. | Practice | `C:Return` | C | Pending |
| S10 | [Sinus pause or arrest](https://litfl.com/sinus-node-dysfunction-sick-sinus-syndrome/) | Rhythm | Yes | Compare PP multiples, hidden premature activity and AV conduction. Retain uncertainty about the exact mechanism. | Practice | `M:sinus.arrest` `R:Missing` | M R | Pending |
| S11 | [Sinus tachycardia](https://litfl.com/sinus-tachycardia-ecg-library/) | Rhythm | Yes | Compare sinus P morphology, gradual rate changes and physiologic context against other regular narrow rhythms. | Explore | `M:sinus.tachycardia` | M | Pending |
| S12 | [Sodium channel blocker toxicity](https://litfl.com/tricyclic-overdose-sodium-channel-blocker-toxicity/) | State | Yes | Compare serial QRS and terminal forces with baseline, exposure and electrolyte results. Limit conclusions to the supported mechanism. | Practice | `D:Toxicology` | D | Pending |
| S13 | [South African flag sign](https://litfl.com/high-lateral-stemi-ecg-library/) | Pattern | Yes | Check for ST elevation in I, aVL and V2 with reciprocal depression in III. A first diagonal lesion is a classic association, but another branch can supply the same region. | Practice | `D:Twelve` `V:Territory` | D V | Pending |
| S14 | [aVR elevation with widespread depression](https://litfl.com/lmca-occlusion-st-elevation-in-avr/) | Pattern | Yes | Map the ST depression and check blood pressure and oxygen supply versus demand. Diffuse subendocardial ischemia is possible. Consider severe coronary disease and systemic causes before assigning a culprit. | Practice | `V:Territory` | V | Pending |
| S16 | [High lateral STEMI pattern](https://litfl.com/high-lateral-stemi-ecg-library/) | Pattern | Yes | Compare ST elevation in I and aVL with reciprocal inferior changes and extension into V2 or V5–V6. Overlap in branch supply limits localization. | Practice | `M:ischemia.lateral-stemi` `D:Twelve` `V:Territory` | D M V | Pending |
| S17 | [Inferior STEMI pattern](https://litfl.com/inferior-stemi-ecg-library/) | Pattern | Yes | Compare II, III and aVF, reciprocal changes in I and aVL, symptoms and serial ECGs. Greater ST elevation in III than II favors right coronary involvement. Coronary dominance varies and the circumflex remains possible. | Practice | `M:ischemia.inferior-stemi` `D:Twelve` `K:03` `V:Territory` | D K M V | Pending |
| S19 | [Prior MI](https://litfl.com/left-ventricular-aneursym-ecg-library/) | State | Yes | Provide prior documentation and comparison tracings with assessment for superimposed acute injury. | Defer | — | — | Pending |
| S22 | [Subarachnoid hemorrhage](https://litfl.com/raised-intracranial-pressure-ecg-library/) | State | Yes | Require neurologic presentation and independent diagnostic confirmation. Compare cardiac mimics separately. | Defer | — | — | Pending |
| S23 | [SVT umbrella](https://litfl.com/supraventricular-tachycardia-svt-ecg-library/) | Rhythm | Yes | Inspect onset, regularity, QRS and atrial timing. Compare circuit alternatives before assigning a specific mechanism. | Practice | `M:atrial.svt` `L:abrupt` `L:near-qrs` `L:late-return` `L:pseudo-response` `C:Narrow` `K:08` | C K L M | Pending |

## T

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| T01 | [Takotsubo cardiomyopathy](https://litfl.com/tako-tsubo-cardiomyopathy-ecg-library/) | Mimic | Yes | Correlate serial ECG, troponin and ventricular wall motion with evaluation for coronary and inflammatory causes. | Defer | — | — | Pending |
| T02 | [Torsades de pointes](https://litfl.com/polymorphic-vt-and-torsades-de-pointes-tdp/) | Rhythm | Yes | Require polymorphic VT with documented long-QT context. Compare pauses, drugs and electrolytes, including a case without a prior QT. | Practice | `M:vent.torsades` `L:before-the-run` `C:Polymorphic` `K:11` | C K L M | Pending |
| T04 | [Tricyclic poisoning](https://litfl.com/tricyclic-overdose-sodium-channel-blocker-toxicity/) | State | Yes | Supply verified drug and timing, symptoms, QRS and competing co-ingestants. The toxicology case supports a class differential only. | Partial | `D:Toxicology` | D | Pending |
| T05 | [Three-vessel coronary disease](https://litfl.com/lmca-occlusion-st-elevation-in-avr/) | State | Yes | Widespread ST depression with aVR elevation can raise concern for severe ischemia. Counting diseased arteries requires coronary imaging. | Partial | `V:Territory` | V | Pending |
| T06 | [Trifascicular disease](https://litfl.com/trifascicular-block-ecg-library/) | Pattern | Yes | Require convincing additional conduction evidence, such as alternating bundle patterns. A prolonged PR alone cannot localize the delay. | Practice | `C:Conduction` | C | Pending |

## V

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| V01 | [V1 and V2 placement error](https://litfl.com/misplacement-of-v1-and-v2/) | Mimic | Yes | Confirm landmarks and compare corrected precordial leads with the suspect tracing. | Practice | `B:leads.placement` `D:Repair` | B D | Pending |
| V04 | [VF](https://litfl.com/ventricular-fibrillation-vf-ecg-library/) | Rhythm | Yes | Compare coarse and fine disorganization with artifact and apparent standstill. Check leads, patient and pulse. | Practice | `M:vent.vfib` `M:vent.vfib-fine` `K:01` `F:Shift` | F K M | Pending |
| V05 | [Ventricular flutter](https://litfl.com/ventricular-flutter-ecg-library/) | Rhythm | Yes | Assess rapid continuous morphology, signal integrity and patient state. Keep uncertainty near the rapid VT and VF boundary. | Explore | `M:vent.flutter` | M | Pending |
| V08 | [Monomorphic VT](https://litfl.com/ventricular-tachycardia-monomorphic-ecg-library/) | Rhythm | Yes | Compare uniform wide beats, evidence of atrial independence and baseline QRS. Determine stability separately. | Practice | `M:vent.vtach-stable` `K:06` `K:07` `C:Wide` | C K M | Pending |
| V09 | [VT overview](https://litfl.com/ventricular-tachycardia-monomorphic-ecg-library/) | Skill | Yes | Compare duration and changing versus fixed morphology with actual pulse and pressure. Separate descriptions from origin. | Practice | `M:vent.nsvt` `C:Wide` `C:Polymorphic` `K:06` `K:07` | C K M | Pending |
| V11 | [VT versus aberrant SVT](https://litfl.com/vt-versus-svt-ecg-library/) | Skill | Yes | Compare baseline ECG, AV dissociation, capture or fusion, pre-excitation and clinical context. Retain uncertainty if incomplete. | Practice | `C:Wide` | C | Pending |

## W

| Index | Topic and source | Type | Adult | Evidence required and limits | Support | Game references | Tests | Review |
|---|---|---|---|---|---|---|---|---|
| W01 | [Wellens pattern and syndrome](https://litfl.com/wellens-syndrome-ecg-library/) | Syndrome | Yes | Require recent symptoms and pain status, serial anterior T morphology, QRS context and ischemic evaluation. | Practice | `D:Twelve` | D | Pending |
| W02 | [Wolff–Parkinson–White syndrome](https://litfl.com/pre-excitation-syndromes-ecg-library/) | Syndrome | Yes | Correlate pre-excitation with documented symptomatic tachyarrhythmia. A resting pattern alone cannot establish the syndrome. | Practice | `M:conduction.wpw` `C:Wide` `L:concealed` `C:Return` | C L M | Pending |
