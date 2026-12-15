# Lead II | Adult call review

**Draft: awaiting clinical review** · 14 December 2026 · All 13 calls, including the tutorial and Shift, are fictional. This is a training simulation, not a medical device or a substitute for protocol. No Millstadt EMS protocol is assumed.

**Reviewer** — Check each trace, patient response and debrief, including one unsafe action. A win records a learning milestone. A timeout cannot predict survival.

| Check | Call and diagnosis | Expected care and debrief |
|---|---|---|
| ☐ | 01 · Courtside collapse · VF | Check pulse. Start CPR and ventilation with oxygen. Confirm a shockable rhythm, clear everyone, defibrillate at 200 J here and resume CPR immediately. At rhythm check, confirm pulse if organized. |
| ☐ | 02 · Near faint at breakfast · Sinus bradycardia | Hypotensive despite atropine (1 mg IV, repeat every 3–5 min to 3 mg total). Pace and reassess pulse and BP. Discuss alternative vasoactive infusions. |
| ☐ | 03 · Dinner interrupted · Inferior STEMI | Review a 12-lead within 10 min of first contact. Check elevation in II, III and aVF with reciprocal changes in I and aVL. Alert PCI center and screen for chewable aspirin (324 mg here). |
| ☐ | 04 · Trouble breathing · PEA | Organized trace without pulse. CPR, oxygenated ventilation for suspected hypoxia, early epinephrine and reversible causes. No shock. |
| ☐ | 05 · Found down · Asystole | Confirm leads and signal. Same care as 04. No pacing or shock. |
| ☐ | 06 · Sudden chest pressure · Unstable monomorphic VT | Hypotension and confusion. Verify pulse and R markers. Synchronized cardioversion at 100 J initially. Sedate when feasible. Recheck pulse. |
| ☐ | 07 · Palpitations at rest · Stable monomorphic VT | BP, 12-lead and consultation. Start monitored amiodarone 150 mg IV over 10 min. Exercise ends during infusion. |
| ☐ | 08 · Abrupt pounding · Regular narrow SVT | Vagal maneuver, then adenosine 6 mg rapid IV with saline flush, 12 mg if needed. Recheck pulse. Avoid adenosine in unstable, irregular or polymorphic wide tachycardia. |
| ☐ | 09 · Uneven pounding · AF with rapid response | Stable, onset unclear. BP, 12-lead, consultation for rate control. Rate-related instability calls for urgent synchronized cardioversion. |
| ☐ | 10 · Repeated blackouts · Complete heart block | Unstable without IV/IO access. Consider immediate pacing. Verify pulse and BP. Address discomfort. |
| ☐ | 11 · Collapse after illness · Pulseless torsades | Immediate high-energy unsynchronized shock and CPR as in 01. Correct triggers. Consider magnesium for recurrent long-QT torsades. |
| ☐ | 12 · Progressive weakness · Hyperkalemia | Pulse present. Consult for labs and IV calcium order. Reassess. Calcium may stabilize myocardium without lowering potassium. Benefit during arrest is uncertain. |
| ☐ | 13 · Lightheaded in transit · Artifact | Compare responsiveness, pulse and pleth against the trace. Reseat electrode and reassess. |

## Decisions before training use

- **Arrests.** Minimize pauses. Pulse checks take at most 10 s each. The model uses 110 compressions/min (target 100–120), a 2-minute cycle skip and a 60% compression fraction as a game criterion for recovery. Partner ventilation assumes the advanced-airway example of 10 breaths/min. Discuss 30-to-2 CPR without one. For 04–05 review epinephrine 1 mg IV/IO promptly and every 3–5 min. Refractory shockable arrest and post-arrest care need separate teaching.
- **Device behavior.** Confirm actual biphasic device settings. Initial synchronized choices here are 100 J for regular narrow tachycardia or monomorphic VT and 200 J for AF/flutter. Recheck sync after each shock. Discuss critical delays. Pacing defaults to 70/min. Thresholds of 60–80 mA, response at 60–90/min and 3 s perfusion delay are fictional. Test electrical capture without a pulse. Higher current cannot guarantee circulation.
- **Local choices.** Confirm analgesia, sedation, medication eligibility and doses, calcium preparation, IV/IO access, medical-control orders, transport destinations and PCI alerts. Aspirin assumes no contraindications and fits the 162–325 mg oral ACS range. Avoid routine oxygen for ACS with saturation at least 90%. Right-sided leads and potassium removal are outside the simulator.
- **Model limits.** Review scripted conversions, failed shocks, medication delays, alarm limits, scoring penalties and alternate acceptable paths. Hyperkalemia morphology cycles for demonstration and cannot establish a potassium level. Pacing, pressure, pleth, capnography and single-lead quiz examples require visual validation. No pediatric decisions are covered.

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

**Reviewer and credentials** ____________________  **Date** __________  **Build** __________

**Decision** ☐ Revise and retest   ☐ Approve checked cases for training   **Exceptions** ____________________
