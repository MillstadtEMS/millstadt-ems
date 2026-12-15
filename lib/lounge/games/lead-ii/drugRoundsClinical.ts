/** Draft: awaiting clinical review. Fictional adult snapshots, December 2026.
 * The lane history is supplemental evidence. History does not alter drug kinetics.
 * Review exposure status in the patient engine. No treatment is inferred from
 * a rhythm identifier in this module. Times are demonstration windows only. */
import type { RhythmId } from "./ecg/types";

export type DrugLane = {
  label:"A"|"B"; seed:number; rhythm:RhythmId;
  history:string; meds:string; plan:string; explain:string;
  /** Optional simulated action in this one fictional history, never a dosing rule. */
  stopAt?:number;
};
export type DrugRound = {
  id:"epi"|"lidocaine"|"amiodarone"|"atropine"|"adenosine"|"aspirin"|"calcium"|"oxygen";
  title:string; duration:number; lanes:[DrugLane,DrugLane];
  question:string; choices:string[]; answer:number;
  why:string; monitor:string; limit:string;
  sources:{label:string;href:string}[];
};

const als=(section:string)=>({label:"AHA 2025 · Adult ALS §"+section,
  href:"https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support"});
const acs=(section:string)=>({label:"ACC/AHA 2025 · ACS §"+section,href:"https://doi.org/10.1161/CIR.0000000000001309"});
const label=(name:string,id:string)=>({label:"DailyMed · "+name,href:"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid="+id});
const algorithm=(name:string)=>({label:"AHA 2025 · "+name,
  href:"https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-"+name+"-250514.pdf?sc_lang=en"});

// The first drug action occurs at relative t = 0 after baseline observation.
// These windows are lengths of teaching clips, never reassessment intervals.
export const drugRounds:DrugRound[]=[
  {
    id:"epi",title:"Epinephrine",duration:90,
    lanes:[
      {label:"A",seed:1001,rhythm:"vent.pea",
       history:"An adult collapses. Organized electrical activity, no normal breathing and no central pulse. CPR and assisted ventilation are underway.",
       meds:"Home list unavailable. No prior arrest drugs reported.",
       plan:"Arrest epinephrine during CPR with oxygenated ventilation.",
       explain:"The patient remains in arrest during the clip. Compression artifact can obscure the underlying rhythm. The team continues CPR and searches for reversible causes."},
      {label:"B",seed:1003,rhythm:"sinus.normal",
       history:"An alert adult has a strong pulse, normal blood pressure and no evidence of anaphylaxis or shock.",
       meds:"Atorvastatin at home. No vasoactive treatment.",
       plan:"Error reconstruction only. An arrest bolus reached a patient with a pulse.",
       explain:"Blood pressure surges and early ventricular beats appear in this reconstruction. This is an emergency medication error even if the patient initially looks well."},
    ],
    question:"What could the same arrest bolus do in these two settings?",
    choices:["Organized complexes in A mean spontaneous circulation has already returned.",
      "A may remain pulseless. B could develop severe hypertension and ventricular ectopy.",
      "A strong baseline pulse protects B from an excessive adrenergic effect."],answer:1,
    why:"Epinephrine is part of nonshockable arrest care. The absence of a central pulse despite organized electrical activity established arrest. An arrest bolus can dangerously increase vascular tone and cardiac stimulation when circulation is intact.",
    monitor:"Keep interruptions brief during arrest care. At scheduled rhythm checks assess for a pulse if organized. After a medication error, summon urgent help, monitor rhythm and pressure, and reassess perfusion.",
    limit:"A higher blood pressure reading or a rise in exhaled CO₂ cannot by itself prove recovery. The tracing in B illustrates one possible overdose response. Other epinephrine indications use different regimens.",
    sources:[als("10, 12"),label("Epinephrine · Overdosage","4a79ad00-405b-4454-a692-7f1daac4adec")],
  },
  {
    id:"lidocaine",title:"Lidocaine infusion",duration:180,
    lanes:[
      {label:"A",seed:1001,rhythm:"vent.vtach-stable",
       history:"An adult with recent myocardial infarction has recurrent documented ventricular tachycardia after initial treatment. A pulse and perfusion are present.",
       meds:"Prior IV lidocaine loading confirmed. No other antiarrhythmic is running.",
       plan:"A specialist ordered monitored continuation for a recurrent, life-threatening ventricular arrhythmia.",
       explain:"The ventricular rhythm subsides in this example. Continued surveillance is essential for recurrence, conduction slowing and toxicity."},
      {label:"B",seed:1003,rhythm:"sinus.normal",
       history:"An adult with liver dysfunction has normal sinus rhythm and no ventricular indication. The transfer team finds a mismatched pump.",
       meds:"Home propranolol. Prior lidocaine exposure is uncertain.",
       plan:"Error reconstruction only. An unintended infusion continues after the handoff.",
       explain:"Pressure falls. Continued exposure is shown solely to illustrate possible neurologic toxicity, including speech changes. A normal-looking rhythm cannot establish safety."},
    ],
    question:"Which finding should prompt concern during this infusion?",
    choices:["New speech changes and falling pressure warrant urgent evaluation even with an organized rhythm.",
      "A normal QRS excludes toxicity in B.",
      "Suppression of ventricular beats in A rules out later adverse effects."],answer:0,
    why:"Lidocaine can affect both the nervous system and circulation. Liver dysfunction and propranolol can reduce clearance. Neither the ECG alone nor apparent rhythm control establishes a safe concentration.",
    monitor:"An unintended infusion requires immediate interruption and urgent clinical review. Check the patient, pump and line. Follow neurologic status, breathing, blood pressure, PR and QRS. Evaluate other urgent causes of new speech changes.",
    limit:"This is an existing specialist management plan. Lidocaine is not the routine first choice for tolerated wide-complex tachycardia. The compressed error clip cannot estimate drug levels or a safe exposure time.",
    sources:[label("IV lidocaine · Warnings and interactions","1bf999b5-e290-dcbd-e063-6294a90a2bab"),als("15")],
  },
  {
    id:"amiodarone",title:"Amiodarone",duration:630,
    lanes:[
      {label:"A",seed:1001,rhythm:"vent.vtach-stable",
       history:"An adult with a pulse has regular monomorphic wide-complex tachycardia. No hypotension, ischemic pain, confusion or acute heart failure.",
       meds:"Atorvastatin at home. No concurrent antiarrhythmic.",
       plan:"Monitored amiodarone infusion after expert consultation. Cardioversion equipment is ready.",
       explain:"Pressure is maintained and the rhythm changes near the end of this simulated infusion. Reassess pulse and symptoms."},
      {label:"B",seed:1003,rhythm:"vent.vtach-stable",stopAt:60,
       history:"An adult has similar regular wide complexes with a pulse. Initially alert with preserved pressure, but limited cardiac reserve.",
       meds:"History of diuretic use. Baseline electrolytes and QT reviewed. No concurrent antiarrhythmic.",
       plan:"Monitored amiodarone infusion with the same readiness for deterioration.",
       explain:"Pressure falls while tachycardia persists. The team interrupts the infusion and escalates care. Subsequent rescue treatment is outside this comparison."},
    ],
    question:"What must the team anticipate before the infusion finishes?",
    choices:["Stable initial pressure excludes early deterioration.",
      "A persistent wide rhythm during infusion always means more drug is required.",
      "Hypotension may develop before conversion and requires immediate reassessment."],answer:2,
    why:"Amiodarone can act slowly. Hypotension can reflect the drug, the tachycardia or another cause. Escalating automatically or waiting for the bag to empty risks missing instability.",
    monitor:"Follow blood pressure, mental status, pulse, rhythm and QT. Reassess the infusion immediately with hypotension. If ongoing monomorphic tachycardia causes instability, prepare for urgent synchronized cardioversion.",
    limit:"Treatment during stable wide-complex tachycardia differs from arrest care. This clip isolates hemodynamic risk. No infusion time predicts conversion, and a falling pressure cannot identify its own cause.",
    sources:[als("15"),algorithm("Tachycardia"),label("Amiodarone · §§5.1–5.2","e9151c1b-b70c-477b-868a-fffdc5c51830")],
  },
  {
    id:"atropine",title:"Atropine",duration:45,
    lanes:[
      {label:"A",seed:1001,rhythm:"sinus.bradycardia",
       history:"An adult feels faint after a painful procedure. A slow sinus rhythm accompanies hypotension, cool skin and a weak pulse.",
       meds:"No regular medicines or known rate-slowing exposures.",
       plan:"Atropine for persistent bradycardia with poor perfusion. Pacing equipment ready.",
       explain:"The rate rises and pressure improves. Continue assessing symptoms and reversible causes."},
      {label:"B",seed:1002,rhythm:"sinus.bradycardia",
       history:"An adult with recurrent near-syncope has sinus bradycardia, hypotension and a weak pulse. Underlying conduction disease is being evaluated.",
       meds:"Amlodipine at home. No extra doses reported.",
       plan:"The same initial intervention with backup pacing and expert support available.",
       explain:"The slow rhythm persists. Persistent hypoperfusion calls for escalation. The lack of response cannot identify the cause."},
    ],
    question:"What does an adequate response require the team to check?",
    choices:["Reassess pulse, blood pressure and symptoms because the response may be incomplete.",
      "A faster ECG rate is sufficient even if perfusion worsens.",
      "If the rate stays low, the cause must be complete AV block."],answer:0,
    why:"Atropine may increase heart rate in compromised bradycardia. A number on the ECG cannot establish effective circulation, and a failed trial cannot localize conduction disease.",
    monitor:"Address reversible causes. If compromise persists, proceed promptly through the bradycardia pathway, including pacing or appropriate vasoactive support and expert consultation.",
    limit:"The examples share a slow sinus pattern. Neither proves the underlying cause, and the displayed delay is not a waiting rule.",
    sources:[als("19"),algorithm("Bradycardia")],
  },
  {
    id:"adenosine",title:"Adenosine",duration:12,
    lanes:[
      {label:"A",seed:1001,rhythm:"atrial.svt",
       history:"Abrupt, regular narrow-complex tachycardia persists after a vagal maneuver. The adult is stable with a pulse. No asthma or known contraindication.",
       meds:"No regular medications. No prior adenosine this episode.",
       plan:"A monitored initial rapid IV trial with a saline flush.",
       explain:"A brief pause is followed by a slower sinus pattern. Several supraventricular mechanisms can respond."},
      {label:"B",seed:1002,rhythm:"atrial.svt",
       history:"A similar regular, narrow rhythm persists after a vagal maneuver. Stable adult with emphysema, no asthma or active bronchospasm. Clinician reviewed pulmonary risk.",
       meds:"Theophylline is on the verified home list.",
       plan:"A monitored initial trial after clinician screening, with resuscitation equipment available.",
       explain:"The rapid rhythm returns. A medication interaction is possible, but the strip cannot establish why the trial failed."},
    ],
    question:"Which prediction accounts for both the rhythm and medication history?",
    choices:["Termination would specifically prove AV nodal reentry.",
      "Adenosine may terminate the tachycardia in A. Theophylline may blunt the effect in B.",
      "A brief pause alone proves lasting conversion."],answer:1,
    why:"Adenosine briefly suppresses AV nodal conduction. Some circuits depend on the node and others may briefly slow or recur. Theophylline antagonizes adenosine. Neither result alone identifies the circuit.",
    monitor:"Record the strip through recovery. Check pulse, breathing and blood pressure. Screen for bronchospasm risk and medication interactions. Avoid adenosine with asthma or unstable, irregularly irregular or polymorphic wide tachycardia.",
    limit:"The animation illustrates a transient conduction effect. It cannot model individual drug delivery, receptor occupancy or a precise mechanism. This is a first trial only.",
    sources:[als("15, 17"),algorithm("Tachycardia"),label("Adenosine · Drug interactions","296af833-5724-3e23-e063-6394a90a6251")],
  },
  {
    id:"aspirin",title:"Aspirin",duration:90,
    lanes:[
      {label:"A",seed:1001,rhythm:"ischemia.inferior-stemi",
       history:"Ongoing ischemic chest pressure and an inferior injury pattern on 12-lead. Alert adult, able to chew, no active bleeding or known contraindication.",
       meds:"Atorvastatin. No aspirin taken this episode.",
       plan:"Screen for early chewable aspirin while the reperfusion pathway proceeds.",
       explain:"Aspirin is given after screening. No immediate electrical normalization is expected."},
      {label:"B",seed:1003,rhythm:"ischemia.inferior-stemi",
       history:"Similar chest pressure and 12-lead findings. A prior aspirin reaction caused facial swelling. No established desensitization plan.",
       meds:"Atorvastatin. Documented aspirin hypersensitivity.",
       plan:"The team checks the same proposed treatment against the allergy record.",
       explain:"The team holds aspirin and seeks urgent guidance on an alternative antiplatelet plan. Reperfusion evaluation continues."},
    ],
    question:"How should the allergy screen change the plan?",
    choices:["Give both patients aspirin because regional ST changes override a prior reaction.",
      "Withhold treatment in A until the ST segment normalizes.",
      "A is eligible. Hold aspirin in B pending urgent clinician guidance."],answer:2,
    why:"For eligible adults with ACS, aspirin reduces platelet activity. A serious reaction history changes the immediate plan. Persistent ST elevation is not a measure of antiplatelet failure.",
    monitor:"Continue rapid ACS evaluation and reperfusion planning. Reassess symptoms, serial ECGs, perfusion, bleeding and any reaction. Communicate the allergy explicitly.",
    limit:"The ECG does not measure platelet inhibition. Specialist allergy assessment, desensitization and selection of alternative agents are outside this exercise.",
    sources:[acs("4.3.1"),label("Chewable aspirin · Allergy alert","cc865351-34e8-4e8e-b8bf-23336c45bc61")],
  },
  {
    id:"calcium",title:"IV calcium",duration:90,
    lanes:[
      {label:"A",seed:1001,rhythm:"electrolyte.hyperk-progression",
       history:"An adult with kidney failure missed dialysis. A repeat nonhemolyzed sample confirms severe hyperkalemia. The QRS is broad with peaked T waves. A pulse is present.",
       meds:"Sevelamer at home. No concurrent potassium-lowering treatment shown.",
       plan:"IV calcium per clinician order while definitive potassium management is arranged.",
       explain:"The QRS narrows and P waves become visible. T waves remain peaked and the ventricular rate stays similar. No repeat potassium result is available."},
      {label:"B",seed:1002,rhythm:"electrolyte.hyperk-progression",
       history:"An adult with worsening renal function has a pulse, confirmed severe hyperkalemia and concerning ECG changes.",
       meds:"Home lisinopril and spironolactone. No repeat potassium result after treatment.",
       plan:"The same stabilization strategy with urgent reassessment planned.",
       explain:"QRS widening and prominent T waves persist in this window. Ongoing toxicity remains a concern."},
    ],
    question:"What can the ECG tell you after calcium?",
    choices:["Smaller T waves confirm normal serum potassium.",
      "Electrical changes can improve while potassium remains dangerously high.",
      "Persistent changes disprove the confirmed hyperkalemia."],answer:1,
    why:"Calcium can stabilize cardiac excitability. It neither shifts potassium into cells nor removes it. Persistent changes deserve urgent review even after treatment.",
    monitor:"Use continuous ECG and repeat blood testing. Reassess immediately for persistent toxicity and pursue potassium redistribution and removal with the treating team.",
    limit:"This clip cannot predict the duration of protection or the serum potassium. Both adults have a pulse. Evidence during cardiac arrest differs.",
    sources:[
      {label:"KDIGO conference report · 2020 Fig. 3",href:"https://kdigo.org/wp-content/uploads/2018/04/KDIGO-Acute-Hyperkalemia-conf-report-FINAL.pdf"},
      {label:"Emergency medicine consensus · 2021",href:"https://pmc.ncbi.nlm.nih.gov/articles/PMC8485984/"},
    ],
  },
  {
    id:"oxygen",title:"Supplemental oxygen",duration:45,
    lanes:[
      {label:"A",seed:1003,rhythm:"sinus.bradycardia",
       history:"An adult is poorly perfused with bradycardia and confirmed hypoxemia. A second probe confirms a saturation in the mid-80s with a reliable signal.",
       meds:"No baseline home oxygen. No known risk of chronic carbon dioxide retention.",
       plan:"Oxygen support while the team addresses ventilation, perfusion and reversible causes.",
       explain:"The saturation rises. The slow rate and low blood pressure still require urgent reassessment."},
      {label:"B",seed:1001,rhythm:"ischemia.inferior-stemi",
       history:"An adult with suspected ACS has a reliable room-air saturation above 95%, no respiratory distress and no separate oxygen indication.",
       meds:"Atorvastatin. No baseline oxygen requirement.",
       plan:"Error reconstruction only. Routine oxygen is applied despite adequate oxygenation.",
       explain:"The displayed number can remain high or rise slightly. This provides no evidence that myocardial injury has resolved."},
    ],
    question:"Which comparison supports a clinical oxygen indication?",
    choices:["Both need oxygen solely because their ECGs are abnormal.",
      "A higher saturation in B would establish reperfusion.",
      "A has confirmed hypoxemia. Routine oxygen offers no established outcome benefit in B."],answer:2,
    why:"Address hypoxemia and ventilation in A while managing the bradycardia. In uncomplicated ACS at a reliable saturation of at least 90%, routine supplemental oxygen does not improve cardiovascular outcomes.",
    monitor:"Recheck waveform quality, respiratory effort, ventilation and perfusion alongside saturation. Escalate support for persistent compromise.",
    limit:"Oximetry cannot measure coronary flow or ventilation. The oxygen response is illustrative. Other illnesses may require different targets.",
    sources:[acs("4.1"),algorithm("Bradycardia")],
  },
];
