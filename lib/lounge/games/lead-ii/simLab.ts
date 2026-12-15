import { MODEL, physiology } from "./clinical";
import { supportExam } from "./supportClinical";
import { supportReview } from "./support";
import { createPatient, type Patient } from "./patient";
import { SIM_LAB, type SimCase } from "./simLabClinical";

export { SIM_LAB, type SimCase } from "./simLabClinical";

type Finding = { label:string; text:string };
type Check = { label:string; done:boolean };

export function simCase(p: Patient): SimCase | undefined {
  return SIM_LAB.find(c => c.id === p.caseId);
}

export function isSimLab(p: Patient): boolean {
  return !!simCase(p);
}

export function createSimPatient(id: string, seed: number): Patient {
  if (!SIM_LAB.some(c => c.id === id)) throw new RangeError("Unknown simulation case");
  return createPatient(seed, id);
}

function access(p: Patient) {
  return p.support.access !== "none" && p.support.patent && p.support.checkedAt != null;
}

function changedAt(p: Patient): number | undefined {
  switch (p.scenario?.goal) {
    case "block": return p.capturedAt == null ? undefined : p.capturedAt + MODEL.perfusionDelay;
    case "sync":
    case "svt":
    case "calcium": return p.recoveredAt;
    case "pci": {
      const dose = p.drugs.find(d => d.id === "aspirin");
      return p.pciAt != null && dose ? Math.max(p.pciAt, dose.started) : undefined;
    }
    case "consult": return p.support.norepiAt;
  }
}

// Include treatments outside the suggested pathway, even on an incomplete
// attempt. Do not reset the ECG's pacing clock when only the current changes.
function latestChange(p: Patient): number {
  return Math.max(
    changedAt(p) ?? 0, p.lastShockAt ?? 0, p.support.changedAt ?? 0,
    p.pacingChangedAt ?? 0, p.capturedAt == null ? 0 : p.capturedAt + MODEL.perfusionDelay,
    p.support.norepiLevel ? supportReview(p).responseAt : 0,
    ...p.drugs.map(d => d.stoppedAt ?? d.started),
  );
}

function earlierCuff(p: Patient): boolean {
  return !!p.nibpStale || p.pressureAt == null || p.pressureAt < latestChange(p)
    || (p.support.norepiLevel > 0 && !supportReview(p).pressureCurrent);
}

function serialExam(p: Patient, c: SimCase): string {
  if (p.cpr) return "Compressions underway. Assess circulation at the appropriate rhythm check.";
  if (p.effect && p.time >= p.effect.trigger) return "Transient treatment effect. Observe through recovery and recheck the patient.";
  if (!p.pulse) return "Unresponsive with no normal breathing. Check for cardiac arrest immediately.";
  if (p.support.fluidWarning || p.support.siteRisk || p.support.norepiLevel > 2 || p.support.abruptAt != null) {
    const concern = supportExam(p);
    if (concern) return concern;
  }
  if (p.pacing && !physiology(p).perfusing) return "Still poorly responsive. Check electrical capture, a pulse independent of muscle contraction and blood pressure.";
  if (p.recoveredAt != null || physiology(p).perfusing) {
    switch (c.goal) {
      case "block": return "Answers questions and reports discomfort with each paced beat. Verify mechanical capture and address discomfort.";
      case "sync": return "More alert. Pressure in the chest is easing. Maintain monitoring and look for recurrence.";
      case "svt": return "Palpitations have eased. Speaking normally. Repeat assessment and save the rhythm strip.";
      case "calcium": return "Generalized weakness remains. No repeat potassium is available. Reassess the ECG and IV site.";
    }
  }
  if (c.goal === "consult" && p.support.norepiLevel > 0) {
    return p.perfusion < 0.6
      ? "Disorientation and delayed refill persist. Recheck perfusion, pressure and the infusion site."
      : "Answers more promptly. Urine output remains low. Follow pressure, access, lungs and mentation.";
  }
  if (c.goal === "pci" && p.pci) return "Pressure in the upper abdomen persists. The receiving team requests an updated examination and vital signs.";
  if (c.goal === "svt" && p.adenosine) return "Rapid pounding has returned. Reassess stability and review the recorded response.";
  if (c.goal === "svt" && p.vagal) return "Pounding persists after the coached maneuver. Recheck stability and the rhythm.";
  if (c.goal === "calcium" && p.calciumAt != null) return "Weakness persists. Continue ECG and IV site surveillance while urgent potassium treatment is arranged.";
  if (p.time >= 90 && p.perfusion < 0.6) return "Responds more slowly. Hands are cool. Recheck circulation and escalate care.";
  return c.appearance;
}

/** The primary survey opens the patient record. Baseline observations stay
 * labeled as such. New findings and test results require actual actions. */
export function simFindings(p: Patient): Finding[] {
  const c = simCase(p);
  if (!c) return [];
  if (!p.assessed) return [{label:"First contact",text:"Use Assess for the primary survey, witness history and available results. Check circulation separately."}];
  const findings: Finding[] = [
    { label:"Initial ABC survey", text:c.exam },
    { label:"History", text:c.history },
    { label:"Medicines and care", text:c.meds },
    { label:"Allergies", text:c.allergies },
    { label:"Available results", text:c.labs },
    { label:"Bedside update", text:serialExam(p,c) },
  ];
  if (p.connected && c.goal === "sync") findings.push({label:"Initial monitor",text:"Regular, rapid broad complexes with a uniform shape. Palpitations and altered responsiveness began together."});
  if (p.reviewed && c.goal === "pci") findings.push({label:"Reviewed 12-lead",text:"ST elevation in II, III and aVF with reciprocal depression in aVL. No right-sided leads supplied yet."});
  if (p.connected && c.goal === "calcium") findings.push({label:"ECG comparison",text:p.recoveredAt != null && p.rhythm === MODEL.calciumResponse
    ? "QRS narrower than on arrival. P waves visible again. T waves remain peaked."
    : "Broad complexes, peaked T waves and no clear P waves on arrival."});
  if (p.consulted && c.goal === "calcium") findings.push({label:"Medical control",text:"IV calcium ordered for cardiac toxicity. Monitor rhythm and the IV site. Arrange urgent potassium redistribution and removal."});
  if (p.consulted && c.goal === "consult") findings.push({label:"Parallel care",text:"The ED team is coordinating cultures, empiric antimicrobials and assessment for an obstructed urinary tract. Confirm medication allergies and orders."});
  if (p.nibpAt != null) findings.push({label:"Last cuff pressure",text:p.nibp + " mmHg" + (earlierCuff(p) ? " · earlier value, repeat now." : " · compare with the next reading.")});
  return findings;
}

export function simChecklist(p: Patient): Check[] {
  const c = simCase(p);
  if (!c) return [];
  const items: Check[] = [];
  const add = (label: string, done: boolean) => items.push({label,done});
  add("Assess the patient and check for a pulse.", p.assessed && p.initialPulseAt != null);
  add("Connect the monitor and pads.", p.connected);
  switch (c.goal) {
    case "block":
      add("Provide effective pacing and verify capture.", p.pacing && p.capturedAt != null && physiology(p).perfusing);
      break;
    case "sync":
      add("Treat the unstable rhythm with synchronized cardioversion.", p.shockAt != null && p.recoveredAt != null && p.rhythm === MODEL.shockResponse);
      break;
    case "svt":
      // A missed early maneuver belongs in review. Never ask someone to
      // perform it after successful termination of the tachycardia.
      if (p.recoveredAt == null) add("Consider a coached vagal maneuver while stable.", p.vagal);
      add("Verify access and reassess after the monitored adenosine trial.", p.adenosine > 0 && p.recoveredAt != null && p.rhythm === MODEL.shockResponse);
      break;
    case "calcium":
      add("Contact medical control for the stabilization order.", p.consulted);
      add("Verify access and administer ordered IV calcium.", p.calciumAt != null);
      add("Reassess conduction while urgent potassium treatment proceeds.", p.recoveredAt != null && p.rhythm === MODEL.calciumResponse);
      break;
    case "pci":
      add("Obtain and review the 12-lead ECG.", p.reviewed && p.twelveDone != null);
      add("Activate the receiving PCI team.", p.pci);
      add("Screen and give aspirin in this eligible patient.", p.aspirin);
      break;
    case "consult":
      add("Request immediate clinician support.", p.consulted);
      add("Verify the vascular access and recheck the infusion site.", supportReview(p).siteCurrent);
      add("Complete or interrupt the monitored crystalloid trial and assess tolerance.", p.support.fluidMl > 0 && p.support.fluidAt == null);
      add("Support persistent hypotension with the ordered vasopressor.", p.support.norepiLevel > 0);
      break;
  }
  if (p.support.fluidWarning && p.support.fluidAt != null) add("Interrupt the fluid for worsening breathing and reassess the patient.", false);
  if (p.support.siteRisk) add("Respond to the compromised infusion site.", false);
  if (p.support.norepiLevel > 0 && c.goal !== "consult") {
    add("Reassess the vasopressor and IV site.", supportReview(p).siteCurrent);
  }
  const at = changedAt(p) == null ? undefined : latestChange(p);
  add("Repeat Assess after the response or latest intervention.", at != null && p.assessedAt != null && p.assessedAt >= at);
  add("Recheck the pulse after the response.", at != null && p.pulseAt != null && p.pulseAt >= at && p.pulse && !p.cpr);
  add("Repeat cuff pressure after the response.", at != null && !earlierCuff(p));
  return items;
}

export function simReady(p: Patient): boolean {
  return isSimLab(p) && !p.effect && p.charge === "off" && !p.motion && !p.bpAt && !p.twelveAt &&
    simChecklist(p).every(item => item.done);
}

export function hint(p: Patient): string {
  const c = simCase(p);
  if (!c) return "";
  if (!p.assessed || p.initialPulseAt == null || !p.connected) return c.clues[0];
  if (p.effect) return "Observe the intervention and reassess circulation promptly.";
  if (!p.pulse) return "Check for cardiac arrest and act immediately. Review this attempt before restarting.";
  if (p.bpAt || p.twelveAt) return "A measurement is in progress. Keep monitoring the patient.";
  if (p.charge !== "off" && changedAt(p) != null) return "Disarm before handover and continue monitoring.";
  if (p.charge !== "off" && c.goal !== "sync") return "Reassess the indication for electrical therapy and disarm if not needed.";
  if (p.support.fluidWarning && p.support.fluidAt != null) return "Stop the fluid trial for worsening breathing and reassess immediately.";
  if (p.time < latestChange(p)) return "Monitor the response to the change, then repeat the bedside checks.";
  if (c.goal === "consult" && !p.support.norepiLevel) {
    if (p.nibpAt == null || p.nibpStale) return "Obtain an updated cuff pressure and reassess perfusion now.";
    if (!p.support.order) return "Review the low pressure with medical control. Request support and confirm the infection treatment plan.";
    if (!access(p)) return "Verify the peripheral IV and assess fluid tolerance.";
    return c.clues[2];
  }
  if (changedAt(p) == null && c.goal !== "consult") {
    if ((c.goal === "svt" || c.goal === "calcium") && !access(p)) return "Establish a peripheral IV and check patency before the proposed IV treatment.";
    if (c.goal === "svt" && p.vagal) return c.clues[2];
    if (c.goal === "calcium" && p.calciumAt != null) return c.clues[2];
    if (c.goal === "pci" && p.reviewed) return c.clues[2];
    return c.clues[1];
  }
  return simChecklist(p).find(item => !item.done)?.label ?? "Give a focused handover and request confirmation of the next steps.";
}

function report(p: Patient, c: SimCase) {
  const latest = latestChange(p);
  const pulse = p.cpr ? "CPR underway" : p.pulseAt == null ? "pulse not checked"
    : p.pulseAt < latest ? "pulse recheck pending" : p.pulse ? "pulse present" : "pulse absent";
  const pressure = p.pressureAt == null ? "no valid pressure" : "last cuff " + p.nibp + " mmHg" + (earlierCuff(p) ? " (earlier reading)" : "");
  const reexamined = p.assessedAt != null && p.assessedAt >= latest;
  let intervention = "";
  switch (c.goal) {
    case "block":
      intervention = p.pacing ? "Pacer " + p.pacerRate + "/min at " + p.current + " mA." : "Pacing off.";
      if (p.pacing) intervention += physiology(p).perfusing && p.pulseAt != null && p.pulseAt >= latest && !earlierCuff(p)
        ? " Paced complexes with a pulse and repeat pressure." : " Effective mechanical response unconfirmed.";
      break;
    case "sync": {
      const event = p.events.filter(e => /J delivered/.test(e.label)).at(-1);
      intervention = event?.label ?? (p.lastShockAt == null ? "No electrical treatment delivered." : "Electrical treatment delivered.");
      break;
    }
    case "svt":
      intervention = (p.vagal ? "Coached maneuver tried." : "No vagal maneuver recorded.") + " Adenosine trials " + p.adenosine + ".";
      if (reexamined && !p.pacing && p.recoveredAt != null && p.rhythm === MODEL.shockResponse) intervention += " Sinus pattern on reassessment.";
      break;
    case "pci":
      intervention = (p.reviewed ? "Inferior ST elevation with reciprocal depression in aVL. " : "Tracing review pending. ")
        + (p.aspirin ? "Aspirin given." : "No aspirin given.") + (p.pci ? " PCI alert sent." : " PCI alert pending.");
      break;
    case "calcium":
      intervention = p.calciumAt != null ? "IV calcium given." : "No calcium given.";
      if (p.rhythm === MODEL.calciumResponse) intervention += " QRS narrowed, T waves still peaked.";
      break;
    case "consult": intervention = "Simulated crystalloid " + Math.round(p.support.fluidMl) + " mL. Vasopressor " + (p.support.norepiLevel > 0 ? "running." : "off."); break;
  }
  if (p.pacing && c.goal !== "block") intervention += " Pacer " + p.pacerRate + "/min at " + p.current + " mA.";
  if (c.goal !== "consult" && p.support.norepiLevel) intervention += " Vasopressor running.";
  if (c.goal !== "consult" && p.support.fluidMl > 0) intervention += " Simulated crystalloid " + Math.round(p.support.fluidMl) + " mL.";
  if (p.support.fluidWarning) intervention += p.support.fluidAt != null ? " Fluid warning active."
    : p.support.stoppedForWarning ? " Fluid stopped after warning." : " No manual stop recorded after the fluid warning.";
  if (p.support.access !== "none") intervention += access(p) && (!p.support.norepiLevel || supportReview(p).siteCurrent)
    ? " Access checked." : " Access needs review.";
  if (p.lastShockAt != null && p.lastShockAt !== p.shockAt) {
    intervention += " Latest shock requires review. " + (p.shockReview ?? "Recheck the rhythm and circulation.");
  }
  const response = reexamined ? serialExam(p,c) : "Repeat examination pending.";
  return {...c.sbar, a:c.sbar.a + " " + intervention + " Current record · " + pulse + ", " + pressure + ". " + response};
}

export function simDebrief(p: Patient, choice: number) {
  const c = simCase(p);
  if (!c) throw new RangeError("A simulation case is required");
  const checklist = simChecklist(p);
  // Once the infusion has ended the missed action can only be reviewed.
  // Allow a report after reassessment without crediting an automatic stop.
  if (p.support.fluidWarning && p.support.fluidAt == null) checklist.push({
    label:"Stop the fluid in response to the breathing warning.", done:!!p.support.stoppedForWarning,
  });
  if (c.goal === "svt" && p.recoveredAt != null) checklist.push({
    label:"Consider a coached vagal maneuver during the initial stable tachycardia.",done:p.vagal,
  });
  const selected = Number.isInteger(choice) && choice >= 0 && choice < c.choices.length;
  const reasoning = selected ? c.reasons[choice] : "No interpretation selected.";
  const complete = simReady(p);
  const early = c.goal === "svt" && !p.vagal && p.recoveredAt != null
    ? " Review the initial opportunity for a vagal maneuver. It is unnecessary after conversion." : "";
  const safety = p.unsafe.length ? " Review flagged events and their clinical implications." : "";
  return {
    passed:complete && checklist.every(item => item.done) && selected && choice === c.answer && !p.unsafe.length,
    feedback:reasoning + early + (complete ? "" : " Handover practice is incomplete.") + safety,
    checklist,sbar:report(p,c),sources:c.sources,why:c.why,reasons:c.reasons,
  };
}
