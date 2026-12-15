# Lead II | Adult call review

**Draft: awaiting clinical review** · 14 December 2026 · All 13 calls, including the tutorial and Shift, are fictional. This is a training simulation, not a medical device or a substitute for protocol. No Millstadt EMS protocol is assumed.

**Reviewer** — Check each trace, patient response and debrief, including one unsafe action. A win records a learning milestone. A timeout cannot predict survival.

| Check | Call and diagnosis | Expected care and debrief |
|---|---|---|
| ☐ | 01 · Courtside collapse · VF | Check pulse. Start CPR and ventilation with oxygen. Confirm a shockable rhythm, clear everyone, defibrillate at 200 J here and resume CPR immediately. At rhythm check, confirm pulse if organized. |
| ☐ | 02 · Near faint at breakfast · Sinus bradycardia | Hypotensive despite atropine (1 mg IV, repeat every 3–5 min to 3 mg total). Pace and reassess pulse and BP. Discuss alternative vasoactive infusions. |
| ☐ | 03 · Dinner interrupted · Suspected inferior STEMI | Review a 12-lead within 10 min of first contact. Check elevation in II, III and aVF with reciprocal changes in I and aVL. Alert PCI center and screen for chewable aspirin (324 mg here). |
| ☐ | 04 · Trouble breathing · PEA | Organized trace without pulse. CPR, oxygenated ventilation for suspected hypoxia, early epinephrine and reversible causes. No shock. |
| ☐ | 05 · Found down · Asystole | Confirm leads and signal. Same care as 04. No pacing or shock. |
| ☐ | 06 · Sudden chest pressure · Unstable regular wide tachycardia, presumed monomorphic VT | Hypotension and confusion. Verify pulse and R markers. Synchronized cardioversion at 100 J initially. Sedate when feasible. Recheck pulse. |
| ☐ | 07 · Palpitations at rest · Stable regular wide tachycardia, presumed monomorphic VT | BP, 12-lead and consultation. Start monitored amiodarone 150 mg IV over 10 min. Exercise ends during infusion. |
| ☐ | 08 · Abrupt pounding · Regular narrow SVT | Check contraindications including asthma. Vagal maneuver, then adenosine 6 mg rapid IV with saline flush, 12 mg if needed. Recheck pulse. Termination alone cannot establish mechanism. Avoid adenosine in unstable, irregularly irregular or polymorphic wide tachycardia. |
| ☐ | 09 · Uneven pounding · AF with rapid response | Stable, onset unclear. BP, 12-lead, consultation for rate control. Rate-related instability calls for urgent synchronized cardioversion. |
| ☐ | 10 · Repeated blackouts · Complete heart block | Unstable without IV/IO access. Consider immediate pacing. Verify pulse and BP. Address discomfort. |
| ☐ | 11 · Collapse after illness · Pulseless polymorphic VT, suspected torsades | Recent sinus tracing shows marked QTc prolongation. Immediate high-energy unsynchronized shock and CPR as in 01. Correct triggers. Consider magnesium for recurrent long-QT torsades. |
| ☐ | 12 · Progressive weakness · Hyperkalemia | Pulse present. Consult for labs and IV calcium order. Reassess. Calcium may stabilize myocardium without lowering potassium. Benefit during arrest is uncertain. |
| ☐ | 13 · Lightheaded in transit · Artifact | Compare responsiveness, pulse and pleth against the trace. Reseat electrode and reassess. |

## Decisions before training use

- **Arrests.** Minimize pauses. Pulse checks take at most 10 s each. The model uses 110 compressions/min (target 100–120), a 2-minute cycle skip and a 60% compression fraction as a game criterion for recovery. Partner ventilation assumes the advanced-airway example of 10 breaths/min. Discuss 30-to-2 CPR without one. For 04–05 review epinephrine 1 mg IV/IO promptly and every 3–5 min. Refractory shockable arrest and post-arrest care need separate teaching.
- **Device behavior.** Confirm actual biphasic device settings. Initial synchronized choices here are 100 J for regular narrow tachycardia or monomorphic VT and 200 J for AF/flutter. Recheck sync after each shock. Discuss critical delays. Pacing defaults to 70/min. Thresholds of 60–80 mA, response at 60–90/min and 3 s perfusion delay are fictional. Test electrical capture without a pulse. Higher current cannot guarantee circulation.
- **Local choices.** Confirm analgesia, sedation, medication eligibility and doses, calcium preparation, IV/IO access, medical-control orders, transport destinations and PCI alerts. Aspirin assumes no contraindications and fits the 162–325 mg oral ACS range. Avoid routine oxygen for ACS with saturation at least 90%. Right-sided leads and potassium removal are outside the simulator.
- **Model limits.** Review scripted conversions, failed shocks, medication delays, alarm limits, scoring penalties and alternate acceptable paths. Hyperkalemia examples sustain their selected morphology until the patient state changes. Review regular, broad QRS complexes followed by peaked T waves, then a possible narrower QRS with persistent T-wave peaking after calcium. A separate comparison shows persistent widening. None establishes a potassium level. Pacing, pressure, pleth, capnography and single-lead quiz examples require visual validation. No pediatric decisions are covered.

## Sources for review

- [AHA 2025 algorithms](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/algorithms/), [Part 7 §7.2](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support), [Part 9](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support) and [Part 10 §15](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/).
- [ACC/AHA and partners, 2025 ACS guideline](https://doi.org/10.1161/CIR.0000000000001309), Table 3 and §§3, 4.1, 4.3.1.
- [KDIGO, 2020, Fig. 3](https://kdigo.org/wp-content/uploads/2018/04/KDIGO-Acute-Hyperkalemia-conf-report-FINAL.pdf) for emergency department hyperkalemia context. [Doukky et al., 2003](https://pmc.ncbi.nlm.nih.gov/articles/PMC6376978/) for variable pacing thresholds.

## Rhythm Lab • separate teaching review

☐ Review all 31 adult exercises, especially the written findings supplied in addition to the visible strip. Check the [coverage and omissions](LEAD_II_RHYTHM_COVERAGE.md) against the [LITFL index](https://litfl.com/ecg-library/diagnosis/). Exercise results never certify clinical competence.

☐ For the four AVNRT comparisons, the fictional lab has established the circuit separately. All examples share a 360 ms cycle and a 45 ms HV. Check the illustrated activation sequence against [ESC Table 12](https://academic.oup.com/view-large/570754508) and the [limits of traditional subtyping](https://doi.org/10.1093/europace/eut100). All intervals below are synthetic, in milliseconds.

| Example | AH | HA | VA at His |
|---|---:|---:|---:|
| Typical slow–fast | 295 | 65 | 20 |
| Atypical fast–slow | 110 | 250 | 205 |
| Atypical slow–slow | 215 | 145 | 100 |
| Atypical, indeterminate subgroup | 180 | 180 | 135 |

The surface peaks approximate the timing for comparison. AH and HA require intracardiac evidence. Confirm the assumptions in the concealed pathway, entrainment, device and bystander cases with an EP reviewer. The model supplies a written report for these findings and does not simulate catheter maneuvers.

## Evidence checks for inherited activities

Source and implementation review on 14 December 2026. All approvals remain open. Apply these checks in addition to the separate activity records and A–Z inventory. Give an independent reader the same strips, case text and response options as the learner. Withhold identifiers, expected answers and source links until the reader records a choice, confidence and alternatives. Record any mismatch and remove the disputed distinction from scoring pending review.

| Check | Reference and adult scope | What the reviewer should try |
|---|---|---|
| ☐ Arrest, bradycardia and tachycardia | [2025 AHA algorithms](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/algorithms/) figures 2 and 6–8, [Part 9](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support) wide complex, polymorphic VT and bradycardia recommendations | Test sustained polymorphic VT with and without a pulse. Both require immediate unsynchronized shock. Recurrence with prolonged QT supports consideration of magnesium. Avoid extrapolating that recommendation to normal QT. Compare a stable regular monomorphic wide tachycardia with an irregular or unstable one. The former permits consideration of adenosine with appropriate safeguards. Review synchronized energy for this simulated device, aftercare and local exceptions. |
| ☐ Acute coronary and metabolic calls | [2025 ACS guideline](https://doi.org/10.1161/CIR.0000000000001309) §4.3.1, [KDIGO conference report](https://kdigo.org/wp-content/uploads/2018/04/KDIGO-Acute-Hyperkalemia-conf-report-FINAL.pdf) 2020 Fig. 3, [AHA 2025 Part 10](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/) §15 | Assess aspirin eligibility. For suspected hyperkalemia distinguish the pulsed ED example from arrest. Check the fictional lab report and order before calcium. Reject any inference of precise serum potassium, reliable stage sequence or reversal of the cause from the trace. |
| ☐ ECG Basics, Learn and timed sets | [2018 ACC/AHA/HRS bradycardia guideline](https://doi.org/10.1161/CIR.0000000000000628) Table 3, [ESC 2019 SVT](https://doi.org/10.1093/eurheartj/ehz467) Table 6 and §11, [ESC 2022 ventricular arrhythmias](https://doi.org/10.1093/eurheartj/ehac262) §3.1 | Compare descriptive slow sinus rate below 60 with the acute AHA algorithm’s typical rate below 50 and signs of compromise. For a QRS of exactly 120 ms, AHA 2025 adult tachycardia uses ≥120 ms while ESC 2019 Table 6 uses >120 ms. The Basics item explicitly uses AHA. Review constant sinus timing and PR across a blocked beat before labeling Mobitz II. Isolated 2:1 and dissociation alone do not establish Mobitz II or complete block. |
| ☐ 81 live settings and 29 timed targets | [LITFL A–Z](https://litfl.com/ecg-library/diagnosis/), [AIVR](https://litfl.com/accelerated-idioventricular-rhythm-aivr/) and adult references above | Examine each default and slider extreme. The slider ranges are illustrative. AIVR rates overlap idioventricular rhythm and VT in the literature. Recheck onset and atrial independence. Confirm the supplemental findings actually match the example. Check multiple leads, pulse and contact for VF or asystole, prior sinus QT for torsades, three P contours for MAT, fusion and AV relationships for wide rhythms. A pause alone cannot prove sinus arrest. |
| ☐ Pacing and device patterns | [Ip and Lerman, 2016](https://pubmed.ncbi.nlm.nih.gov/27108937/) retrospective device electrogram analysis, [AHA/ACC 2024 perioperative guideline](https://doi.org/10.1161/CIR.0000000000001285) CIED section | Compare electrical capture with a palpable pulse and pressure. Confirm device type, programming and marker channels before inferring sensing or tracking mechanism. Magnet response varies. The two undersensing demonstrations use independent 70/min atrial and 65/min stimulus clocks. The fictional 320 ms exclusion of overlapping ventricular responses has no refractory-period or programming meaning. Fusion is outside this model. |
| ☐ Ischemia and mimics | [Meyers et al., 2015](https://pubmed.ncbi.nlm.nih.gov/26678648/) retrospective validation in LBBB, [ESC 2022 ventricular arrhythmias](https://doi.org/10.1093/eurheartj/ehac262) recommendation table 43 | Review concordance and signed proportional discordance with sufficient leads, calibration and clinical context. Do not transfer performance from LBBB to every paced pattern. Distinguish a Brugada pattern from a syndrome, including provocation and phenocopies. |
| ☐ EP-qualified review requested | [ESC 2019 Table 12](https://academic.oup.com/view-large/570754508), [Katritsis and Josephson, 2013](https://pubmed.ncbi.nlm.nih.gov/23612728/), [Weiss and Ho, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7192137/), [Nagashima et al., 2024](https://pubmed.ncbi.nlm.nih.gov/38333409/), [Kaiser et al., 2019](https://pubmed.ncbi.nlm.nih.gov/30465902/) | First answer with Lead II alone. Open the report, establish the circuit independently, verify A/H/V timing and answer again. Withhold the confirmation, remove timings and then supply conflicting intervals. Each must prevent a definitive subtype. Check long-RP alternatives and bystander pathways before assigning circuit participation. |

For the four timing comparisons, the model uses HA ≤70 ms, VA at His ≤60 ms and AH/HA >1 for typical timing. Atypical timing requires both return intervals above those cutoffs here. The traditional fast–slow subgroup requires AH <200 ms and AH/HA <1. Slow–slow requires AH >200 ms and AH/HA >1. Equality or mixed subgroup criteria can leave established atypical AVNRT unclassified. Discordant return criteria are deferred. In these simulated recordings the same time base permits VA = HA − HV. Do not substitute R-peak to P-peak timing. Other authors use simplified schemes, and these subgroup names have no established treatment role.

The timed sets retain the same answer pools and scoring. Each of the 29 targets supplies a supplemental report in `clinical.ts`. A missing or substituted report invalidates that response. In Rhythm Lab the initial surface judgment is formative. Only the subsequent evidence-based answer counts toward local practice. The numerical examples and synthetic clocks do not establish diagnostic accuracy. Legacy toxicology estimates and unverified lead swaps are outside the approved scope of this review. Only the separately tested arm reversal is used in the new reversal exercise.

### Updated infarction criteria

The [Fifth Universal Definition of MI, 2026](https://academic.oup.com/eurheartj/article/47/40/5911/8766309) §§5–6 and Table 5 inform call 03 and the ischemia examples. For adults with suspected ischemia and no LBBB or LVH, look for new J-point elevation in at least two contiguous leads. At standard gain the threshold outside V2–V3 is 1 mm. In V2–V3 it is 2.5 mm for men under 40, 2 mm for men aged 40 or older and 1.5 mm for women. Inferior changes in the call support a working diagnosis and urgent PCI alert. The exercise ends before biomarker confirmation of acute myocardial injury. Never wait for biomarkers to activate an indicated emergency reperfusion pathway. Use separate criteria with LBBB. The proportional exercise explicitly applies the modified rule studied by Meyers et al.

### Blinded software check on 14 December 2026

Three independent AI readers received numbered ten-second monitor traces rendered from the simulator samples and their case observations. Generator names, scoring keys and debriefs were withheld. Each timed target was sampled once, the Lab deck used seed 471 and calls used seed 3. Calls included pulse and cuff findings, the relevant lab report and a diagnostic tracing for the chest-pressure case. Clinical accuracy, other seeds, actual hardware and professional approval still need separate review.

| Group | Initial result | Change and follow-up |
|---|---|---|
| Timed | 29/29 best choices matched | Removed the competing junctional and dissociation options from one another’s distractor pools. Extended truncated T-wave tails for interference dissociation and dual-chamber pacing. Check 650 seeded draws and sample continuity in `clinicalAudit.ts`. |
| Rhythm Lab | 35/35 choices matched across 31 exercises and four surface-only steps | Restored T waves separate from retrograde P waves. Show the selected diagnostic lead, including V1 for the LBBB example. The proportional measurement still comes from a separately described V2. The original reader rechecked all six flagged Lab traces and retained the same choices. |
| Adult calls | 13/13 initial care categories matched | Made the two regular wide tachycardias presumed VT in the debrief. Deferred the underlying rhythm in the contaminated example until contact improves. The live monitor already hides pulse oximetry during pulselessness. No treatment paths were approved by this check. |

**Scope reviewed** ____________________  **EP reviewer and credentials** ____________________

**Reviewer and credentials** ____________________  **Date** __________  **Build** __________

**Decision** ☐ Revise and retest   ☐ Approve checked cases for training   **Exceptions** ____________________

## Rhythm recognition review · 15 December 2026

Review the untimed examples and the corresponding timed questions using the same strip, available lead, ventricular average and additional report. For each of the 29 targets, identify the strongest visible feature before showing the clue. Switch to the comparison rhythm and explain what changes. Assess whether the stated observation fairly resolves ambiguity. Mark label, example or comparison for revision whenever an alternative also fits. The clues and comparison pairs are in [recognition.ts](../lib/lounge/games/lead-ii/quiz/recognition.ts). They use the existing adult observations and reference register, with no new ranked diagnoses. The selected foil can belong to another tier. None of these examples establishes a real patient's pulse or a definitive diagnosis from a monitor lead alone.

Review remains pending for all three levels. Record scope, reviewer, date, exceptions and build on this sheet before clinical adoption.
