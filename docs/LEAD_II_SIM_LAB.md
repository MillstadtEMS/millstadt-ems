# Lead II | Sim Lab clinical review

**Draft awaiting qualified clinical review** · 14 December 2026 · Fictional adults

These EMS and emergency nursing simulations are unranked. The learner receives an initial dispatch, conducts the primary survey, reviews the available information and decides what to do on the live monitor. The chart contains a changing bedside assessment, prior findings, the intervention record and optional reasoning prompts.

The six patients use the same waveform, vital signs, drug responses, device and support controls as the rest of Lead II. They do not join the scored call or shift pools. The exercise has no deadline. A learner can end an incomplete attempt for review. The absence of a deadline does not imply that delaying real care is safe.

## Cases and independent checks

| Dispatch | Key decision | Specific limitation |
| --- | --- | --- |
| Two falls in the hallway | Distinguish complete heart block with inadequate perfusion from a slow rhythm with preserved output. Confirm mechanical capture separately from the paced complexes. | Pacing threshold, escape rate and recovery are synthetic. This patient starts without vascular access. Analgesia, sedation and temporary transvenous pacing require the treating team. |
| A sudden change in triage | Recognize unstable uniform wide-complex tachycardia with a pulse. Verify synchronization and reassess after treatment. | The mechanism is presumed. A rhythm-driven unstable presentation differs from compensatory tachycardia in shock. |
| A switch flipped | Examine stability and pulmonary history, attempt a vagal maneuver, check the IV and observe the adenosine trial through recovery. | A transient pause can precede recurrence. Termination alone cannot identify the circuit. |
| Weakness after a missed ride | Combine severe hyperkalemia on a nonhemolyzed sample with a broad QRS, a pulse and a missed dialysis history. Use a clinician order and verified IV. | Calcium can improve conduction without lowering potassium. The scenario leaves potassium redistribution, removal and repeat testing with the treating team. |
| Indigestion at the depot | Interpret the 12-lead, screen for aspirin and coordinate prompt reperfusion. Report possible right ventricular involvement. | A suspected inferior infarction needs additional evaluation. The ECG cannot identify the culprit vessel with certainty. |
| A hot, confused patient | Recognize suspected infection-associated shock. Check access, obtain clinician support, assess crystalloid tolerance and monitor ordered norepinephrine for persistent hypotension. | The fluid trial represents part of resuscitation. Clinicians may start support concurrently in unstable shock. The infection workup, immediate antimicrobial treatment and source evaluation proceed in parallel. |

## Handoff

Reassess the patient, pulse and blood pressure after the clinical response or latest intervention. Verify the IV site again after changing circulatory support. The exercise checks recorded actions. It cannot verify a physical exam, the quality of a verbal handoff, competence or actual fitness to transfer a patient.

The report follows [AHRQ TeamSTEPPS SBAR](https://www.ahrq.gov/teamstepps-program/curriculum/communication/tools/sbar.html). State the current problem, relevant background, assessment and recommended next steps. Include actual response, unresolved risks and pending results. Confirm the receiving clinician heard the request. An interrupted attempt can expose missed findings during review. Its example report includes the intended case context and the actions actually recorded.

## Evidence and scope

- [AHA 2025 Part 9, adult advanced life support](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support), §§15–17 and 19. Review unstable wide-complex tachycardia, narrow regular tachycardia and compromised bradycardia. See also [Doukky et al. on pacing capture](https://pmc.ncbi.nlm.nih.gov/articles/PMC6376978/) and [ESC SVT §11.3.7](https://academic.oup.com/eurheartj/article/41/5/655/5556821).
- [KDIGO emergency hyperkalemia conference report](https://kdigo.org/wp-content/uploads/2018/04/KDIGO-Acute-Hyperkalemia-conf-report-FINAL.pdf), Figure 3, and the [emergency medicine consensus](https://pmc.ncbi.nlm.nih.gov/articles/PMC8485984/). This patient has a pulse and a confirmed laboratory abnormality.
- [ACC/AHA 2025 acute coronary syndromes](https://doi.org/10.1161/CIR.0000000000001309), §§3, 4.1 and 4.3.1. The working diagnosis supports immediate ECG-based triage and action in an eligible patient.
- [Surviving Sepsis Campaign, adults 2026](https://sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026), infection, fluid and vasopressor recommendations. Clinical findings, serial measurements and context determine ongoing care. No pump step represents a real drug dose.
- See the [medication review](LEAD_II_DRUGS.md) and [circulatory support review](LEAD_II_SUPPORT.md) for additional safety limits and labeling.

## Verification

Run `node --import tsx --test scripts/lead-ii/simLab.ts` from the site root. Checks replay every intervention pathway, require post-treatment assessment and review missed capture, incomplete trials, delayed treatment, IV access and site checks, worsening congestion, unsafe shocks and score isolation. A separate answer-hidden reading agreed on all six reasoning questions. Automated checks and an independent reading do not confer clinical approval.
