# Free Monitor · Why the marker matters

**Draft: awaiting clinical review** · Adult simulation · 14 December 2026

Fictional cases deliberately overrepresent rare complications. They cannot predict individual outcomes, assign a safe shock window or establish local protocol. Existing scored calls retain their scripted responses and grading.

Sim Lab uses these adverse branches for inappropriate shocks and preserves its intended treatment responses. The explanation is withheld from the active chart until debrief. An unsafe intervention remains a safety issue even without a sustained rhythm change.

## Read the strip before considering the outcome

1. Compare successive sync markers with the QRS complexes. A regular marker train can have the correct rate and still mark the wrong wave. Is there a clinical indication for a shock at all?
2. A detector can mistake T for QRS. An unsynchronized shock can fall near T by chance. A genuine premature ventricular complex can coincide with the preceding T. The last situation is R-on-T. Timing alone cannot separate the effects of a PVC and a coincident shock.
3. A flat segment during amplifier blanking cannot establish asystole. One example shows a longer electrical pause after AF conversion. The first P wave precedes the returning QRS. Circulation remains absent through the pause.
4. Separate electrical termination from circulation. Shockable arrest can persist, organize without a pulse, become asystolic or recover. Resume CPR promptly after an arrest shock. At a rhythm check, organized activity calls for confirmation of circulation. PEA and asystole are nonshockable. Feedback reports simulated outcomes retrospectively.

## Model limits

One fictional sensing channel provides event times for all viewing leads. A false T marker never produces a second QRS, tone or pulse. Charging alone cannot deliver a shock. Disarming, interruption and unreliable targets cancel pending delivery. The marker and trigger share an event clock. The trace shows the artifact at the first sample at or after delivery. Sync then resets.

Current rhythm, selected energy, synchronization, timing, patient seed and prior deliveries select a response. A shock near repolarization on a susceptible substrate can provoke VF. Another patient can have a pause or no sustained change. Even appropriate energy and QRS alignment do not guarantee conversion.

The tolerances in `shockClinical.ts` group samples near drawn T landmarks. They have no clinical timing interpretation. A tracing without T metadata cannot support this comparison. The software does not model cellular recovery, impedance, drug-specific shock thresholds or a real sensing algorithm.

The fictional amplifier blanks for 0.6 seconds. Separate pause scripts use 1.6 or 5.6 seconds as lower bounds. For a pause followed by normal sinus rhythm or sinus bradycardia, the model waits for a complete beat and withholds perfusion until the first QRS. The case rotation and timings carry no estimate of incidence, efficacy or prognosis.

## Evidence and review

| Evidence | Clinical boundary |
| --- | --- |
| [AHA adult ALS, 2025](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support/) and [arrest algorithm](https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-CA-250527.pdf) | QRS synchronization reduces risk during vulnerable repolarization. Sustained polymorphic VT requires unsynchronized defibrillation. Do not let the fictional timeout encourage delay. |
| [Inadvertent T synchronization, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5832085/) | Two cases describe VF after external cardioversion synchronized to T in pre-excited AF. |
| [Aoki et al., 2015](https://pubmed.ncbi.nlm.nih.gov/26702322/) | An implanted defibrillator oversensed tall T waves during hyperkalemia. Application to a fictional external monitor is an educational extrapolation. |
| [R-on-T mechanisms, 2022](https://pubmed.ncbi.nlm.nih.gov/35364332/) | Early ventricular activation and heterogeneous recovery can permit reentry. |
| [FinCV, 2013](https://pubmed.ncbi.nlm.nih.gov/23687124/) | Rare pauses and bradyarrhythmias followed cardioversion of acute AF. Short pauses in other simulated rhythms are illustrative. |
| [Niemann et al., 2001](https://pubmed.ncbi.nlm.nih.gov/11801841/) | PEA and asystole can follow VF termination. This historical cohort supplies no event rates for the simulation. |

## Rehearsal and sign-off

Use `scripts/lead-ii/shockResponse.ts`. Seeds identify fixture patients. Clinical and hands-on device review remain pending.

| Pending | Initial fixture | Expected observations |
| --- | --- | --- |
| ☐ | Narrow or wide QRS with prominent T, seeds 1 and 3 | Both mark T. Only the first develops VF. |
| ☐ | Same strips, seeds 2 and 7 | The first marks QRS. The second marks T and has a brief pause. Neither establishes an indication for shock. |
| ☐ | Sinus rhythm, irregular AF and rapid narrow or wide rhythms | Compare trigger timing with actual T landmarks. Compare an early PVC on T with a false T marker. |
| ☐ | AF, seed 4 | Distinguish blanking, prolonged pause, first P, first slow QRS and mechanical recovery. |
| ☐ | VF, seeds 1, 3, 4 and 6 | Compare sinus recovery, persistent VF, PEA and asystole. Confirm absent circulation in all three arrest states. |
| ☐ | Interrupt or disarm pending synchronization | No delivery, effect or surprise shock on resume. A delivery already completed must retain its consequences. |
