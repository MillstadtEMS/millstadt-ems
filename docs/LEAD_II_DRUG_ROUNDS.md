# Lead II | Drug response comparisons

**Draft awaiting clinical review** · 14 December 2026 · Fictional adults · Unranked practice

Each question presents the history, medication list and proposed action for two adults. After predicting the outcome, scrub the two timelines together and reassess each patient. The comparisons include intercepted doses and medication errors. None authorizes treatment.

## Clinical review map

Cross-check each scenario against the [adult medication review](LEAD_II_DRUGS.md) and the source links on its result page. ALS refers to [AHA 2025 adult advanced life support](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support). ACS refers to the [2025 ACC/AHA multisociety guideline](https://doi.org/10.1161/CIR.0000000000001309).

| Decision | What the comparison demonstrates | Evidence to check |
| --- | --- | --- |
| Arrest epinephrine | CPR continues during pulseless electrical activity. An arrest bolus given in error with a pulse can cause marked hypertension and ventricular ectopy. | ALS §§10, 12 and [epinephrine overdose warnings](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4a79ad00-405b-4454-a692-7f1daac4adec) |
| Lidocaine | A monitored maintenance order after loading for recurrent ventricular arrhythmia differs from an unintended infusion. Liver dysfunction and propranolol can impair clearance. New speech changes during hypotension require urgent evaluation for several possible causes. | ALS §15 and [IV lidocaine warnings and interactions](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1bf999b5-e290-dcbd-e063-6294a90a2bab) |
| Amiodarone | In initially tolerated monomorphic wide-complex tachycardia, blood pressure can fall before rhythm control. Instability requires immediate escalation. | ALS §15 and [amiodarone injection §§5.1–5.2](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e9151c1b-b70c-477b-868a-fffdc5c51830) |
| Atropine | A slow rhythm with poor perfusion can persist. Recheck pulse, pressure and symptoms and have a backup plan. | ALS §19 and [adult bradycardia algorithm](https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf?sc_lang=en) |
| Adenosine | The same brief pause can precede conversion or recurrent tachycardia. Theophylline can antagonize adenosine. The tracing cannot prove an interaction or the circuit. | ALS §§15, 17 and [adenosine bolus interactions and respiratory cautions](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=296af833-5724-3e23-e063-6394a90a6251) |
| Aspirin | A documented swelling reaction prompts a hold. A persistent injury pattern cannot measure platelet inhibition. | ACS §4.3.1 and [chewable aspirin allergy alert](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=cc865351-34e8-4e8e-b8bf-23336c45bc61) |
| IV calcium | Both adults have a pulse and confirmed severe hyperkalemia. One shows improved conduction with persistent peaked T waves. The other retains a broad QRS. Both still require urgent management of the high potassium. | [KDIGO conference report, Figure 3](https://kdigo.org/wp-content/uploads/2018/04/KDIGO-Acute-Hyperkalemia-conf-report-FINAL.pdf) and [emergency medicine consensus](https://pmc.ncbi.nlm.nih.gov/articles/PMC8485984/) |
| Oxygen | Oxygenation can improve while bradycardia and hypotension persist. Routine oxygen confers no established outcome benefit in the adequately oxygenated ACS example. | ACS §4.1 and the adult bradycardia algorithm |

## Reproducibility and limits

- The patient engine generates both timelines. Selecting a different interruption time replays the infusion and the actual stop action. An interrupted exposure can have residual effects. The original histories retain their original interpretation.
- Baseline is the last observation before the decision. Elapsed time starts at zero with the proposed action or the hold. The simulation clock, waveform, pressures and symptoms are scripted examples. An event time never specifies a safe interval to wait.
- The histories supply context for fixed responses. The simulator cannot estimate an individual’s clearance, drug concentration, probability of harm, degree of ischemia or neurologic outcome. A new neurologic symptom after low blood pressure cannot establish stroke.
- The three-second strip uses the monitor generator. Coordinates are in seconds and millivolts. At 25 mm/s and 10 mm/mV the strip spans 75 grid mm. Following an abrupt change the new signal occupies only the elapsed part of its window. The adenosine script supplies its own continuous pause and recovery.
- Ventricular rate uses recent unique QRS detections. During compressions, the adenosine pause or a shortage of new detections, the comparison leaves the rate unavailable. A single early coupling interval cannot supply a representative bigeminal rate. The displayed pressure is the simulated current value. A cuff reading in monitor mode can be stale.
- The calcium examples start with sustained wide complexes and no visible P waves. In the responsive clip the QRS narrows from about 192 to 96 ms, visible P waves return and the T waves remain peaked. Ventricular activity stays at 60/min. The untreated pattern cannot improve merely by moving the playhead.

## Testing

Run `node --import tsx --test scripts/lead-ii/drugRounds.ts` from the site root. The checks cover independent question readings, each elapsed second of all sixteen courses, graded result rendering, early infusion interruptions, the adenosine pause, QRS timing and calcium morphology measured from generated points. This verifies implementation behavior. Qualified clinical sign-off remains pending.
