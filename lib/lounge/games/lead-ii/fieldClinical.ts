/**
 * Adult-only field practice. Draft: awaiting clinical review. 2026-12-14.
 * All rates, findings, timings and outcomes below are invented observations.
 * No local protocol, dose recommendations or effectiveness estimates.
 */
export const fieldReferences = {
  pulse: ["AHA 2025 · Adult BLS, recognition of arrest (health care professionals)", "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support"],
  arrest: ["AHA 2025 · Adult cardiac arrest algorithm, boxes 1–4 and 9–11", "https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-CA-250527.pdf"],
  capture: ["AHA 2025 · Adult ALS, initial management of bradycardia", "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support"],
  implant: ["Safavi-Naeini & Saeed · 2016, figures 1–4", "https://doi.org/10.14503/THIJ-16-5918"],
  pacing: ["LITFL · Pacemaker malfunction", "https://litfl.com/pacemaker-malfunction-ecg-library/"],
  motion: ["LITFL · ECG motion artefacts", "https://litfl.com/ecg-motion-artefacts-ecg-library/"],
} as const;
export const fieldTracks = [
  ["Pulse versus electricity","Check the patient and compare the optical and electrical channels."],
  ["Pacer troubleshooting","Locate the broken link between an impulse, a QRS and a pulse."],
  ["Mixed shift","Prioritize care as the patient changes. Reassess at every handoff."],
] as const;
export const fieldEvidence = {
  falseSense:"Just before the missing output, the device marked a brief noise burst as ventricular sensed (VS). The independent ventricular channel shows no intrinsic depolarization. The next output was inhibited.",
  verified:"A second attached lead confirms continuous disorganized activity with no QRS. No movement.",
  notRead:"No intracardiac channels or marker log available.",
} as const;
export const fieldModel = {
  cycleCount:6, leadIn:0.23, seed:47, paperSeconds:6, pulseLimit:10,
} as const;
type Source = "regular"|"pace"|"gap"|"miss"|"noise"|"chaos";
type Check = "definite"|"absent"|"unavailable"|"stale";
type Reading = "flow"|"noFlow"|"unknown"|"gap"|"miss"|"noiseInhibited"|"cpr"|"shock"|"review"|"support";
export type FieldStep = {
  source:Source; rate:number; context:string; exam:string; pulse:Check; bp:string;
  optical:"present"|"absent"|"invalid"; report?:string; secondLead?:string; prompt:string;
  options:readonly Reading[]; reasoning:string; refs:readonly (keyof typeof fieldReferences)[];
};
export type FieldStation = {track:number; title:string; stage:"Example"|"Practice"|"Transfer"; steps:FieldStep[]};
export const fieldProof=[
  ["The shape or rate of the ECG","The ECG shows electrical activity. It cannot establish a current pulse."],
  ["The current bedside assessment","Use the patient’s response, pulse and breathing, supported by contemporaneous observations."],
  ["The last recorded cuff pressure","Check its time. An earlier reading cannot establish current circulation."],
  ["The current examination is missing","Do not convert an omitted observation into an absent pulse."],
] as const;
export const fieldLabels:Record<Reading,[string,string]>={
  flow:["A pulse is present","An ECG or pleth alone cannot confirm a palpable pulse. Use the current patient check."],
  noFlow:["Organized activity, no definite pulse on current exam","This requires an arrest presentation and a current check. A weak or missing pleth alone is insufficient."],
  unknown:["Current circulation is undetermined","Check whether a current examination already settles the question. Old readings cannot do that."],
  gap:["Output gap, mechanism uncertain","A missing spike differs from a visible spike without a QRS. Interrogation may explain a gap."],
  miss:["Ventricular noncapture","Look for a delivered ventricular stimulus without subsequent depolarization. Absent output cannot test capture."],
  noiseInhibited:["False sensing inhibited pacing","A pause alone cannot establish this. Look for a sensed marker during noise without ventricular depolarization."],
  cpr:["Start or resume CPR now","Check the current pulse, breathing and rhythm. A responsive, perfusing patient does not need compressions."],
  shock:["Clear and defibrillate now","An organized rhythm with no pulse is nonshockable. Movement can also resemble VF. Verify the patient and rhythm."],
  review:["Check the current pulse and breathing together","Do this promptly in an unresponsive adult with organized activity. Do not repeat a just-completed check or delay an indicated shock."],
  support:["Support circulation, correct signal issues and reassess","First establish whether there is a pulse. An arrest requires immediate resuscitation."],
};
const pulsePrompt="Which conclusion is supported right now?";
const pulseOptions:Reading[]=["flow","unknown","noFlow"];
const noPulse={pulse:"absent",exam:"Unresponsive, apneic. No definite central pulse within 10 seconds.",bp:"No reading",optical:"absent"} as const;
const noExam={pulse:"unavailable",exam:"The current exam was omitted from this recording.",bp:"No current pressure",optical:"invalid"} as const;
const stable={pulse:"definite",exam:"Talking and breathing normally. A central pulse matches each complex.",bp:"116/72 mmHg",optical:"present"} as const;
const examStep={source:"regular",rate:75,prompt:pulsePrompt,options:pulseOptions,refs:["pulse","arrest"]} as const;
const implant={rate:0,pulse:"definite",optical:"present",bp:"104/62 mmHg",exam:"Awake. Each broad complex produces a pulse, with one prolonged gap.",prompt:"Mark the interrupted cycle, then interpret the device evidence.",options:["miss","noiseInhibited","gap"],refs:["implant","pacing"]} as const;
const missing="Ventricular demand pacing at a constant lower rate. No intrinsic beats, hysteresis or search functions. The recording system detects all delivered impulses.";
const outputGap="One expected impulse and its response are missing. Without a device report there is no basis for choosing inhibition over failed output.";
const arrestCheck={source:"regular",rate:75,prompt:"What takes priority now?",options:["review","support","shock","cpr"],refs:["pulse","arrest"]} as const;
const assess={...arrestCheck,...noExam,context:"The adult suddenly stops responding. The team has activated emergency response. The monitor still shows organized activity.",exam:"Breathing and pulse have not been checked since the change.",reasoning:"A prior pulse has expired as evidence. Check breathing and pulse together for no more than 10 seconds. If there is no definite pulse and breathing is absent or abnormal, start CPR."};
const compress={...arrestCheck,...noPulse,context:"The team reports the new assessment. Emergency response is active.",reasoning:"This is PEA. Start CPR, assist ventilation with oxygen, give epinephrine as soon as feasible and look for reversible causes. A shock will not treat this organized rhythm."};
const recovered={...arrestCheck,...stable,rate:84,context:"At the next planned rhythm check there is organized activity. Compressions are paused for a brief assessment.",exam:"Purposeful movement and normal breathing. Strong central pulse at 84/min.",reasoning:"The return of a pulse changes the priority. Enter post-arrest care and reassess oxygenation, ventilation and pressure. A rhythm change alone would not establish recovery."};
const chaotic:FieldStep={...arrestCheck,...noPulse,exam:"Arrest ongoing. No signs of circulation since the last check. The rhythm check is in progress.",source:"chaos",secondLead:fieldEvidence.verified,rate:0,context:"At a scheduled rhythm check the defibrillator is charged and ready. Compressions are paused.",reasoning:"In this pulseless adult the verified waveform supports VF. Clear, defibrillate and immediately resume CPR. The next panel is a later scheduled check, not an immediate post-shock pulse check."};
const perfused:FieldStep={...arrestCheck,...stable,source:"noise",context:"During transfer the monitor alarms as the cable swings. A secure second channel shows regular narrow complexes at 75/min.",exam:"The patient speaks clearly, breathes normally and has a steady pulse of 75/min.",reasoning:"Preserve care and reassess. The pulse, second lead and movement argue for signal artifact. Secure the cable and repeat the recording. Do not shock this alarm."};
export const fieldStations:FieldStation[]=[
  {track:0,title:"Two signals",stage:"Example",steps:[{...examStep,...stable,context:"An adult sits up after a dizzy spell. Review the concurrent observations.",reasoning:"Follow each QRS to the delayed optical pulse. The direct check and pressure corroborate circulation. A pulse does not by itself prove adequate organ perfusion."}]},
  {track:0,title:"Same clock",stage:"Practice",steps:[{...examStep,...noPulse,context:"Review the first assessment after an adult collapses. Help is already on scene.",reasoning:compress.reasoning}]},
  {track:0,title:"A noisy transfer",stage:"Practice",steps:[{...perfused,options:pulseOptions,prompt:pulsePrompt,refs:["motion","pulse"]}]},
  {track:0,title:"External pacing",stage:"Transfer",steps:[{...examStep,...noPulse,source:"pace",rate:70,context:"A second lead confirms each external stimulus is followed by a new broad QRS and T wave. Skeletal muscle twitches with each stimulus.",reasoning:"Electrical capture is documented, but muscle twitching cannot establish cardiac output. The examination supports pulseless arrest. Begin CPR and reassess per the nonshockable pathway.",refs:["capture","pulse","arrest"]}]},
  {track:0,title:"The missing exam",stage:"Transfer",steps:[{...examStep,...noExam,source:"pace",rate:70,context:"A copy of a paced ECG arrives with an old cuff value. The probe is disconnected. What can this recording establish?",bp:"118/76 mmHg · 6 min earlier",pulse:"stale",reasoning:"Do not carry an earlier pressure forward. Even convincing electrical capture cannot establish present circulation. Seek an immediate patient examination.",refs:["pulse","capture"]}]},
  {track:1,title:"Follow the stimulus",stage:"Example",steps:[{...implant,source:"miss",context:missing,report:"Device log shows ventricular output at every planned instant. A second lead confirms one output with no evoked QRS.",reasoning:"The stimulus is visible but the corresponding ventricular response and optical pulse are missing. This establishes an episode of noncapture, without identifying a hardware cause."}]},
  {track:1,title:"One long interval",stage:"Practice",steps:[{...implant,source:"gap",context:missing,report:fieldEvidence.notRead,reasoning:outputGap}]},
  {track:1,title:"New interrogation",stage:"Transfer",steps:[{...implant,source:"gap",context:missing,report:fieldEvidence.falseSense,reasoning:"The false VS marker explains the inhibition. An output gap alone could not establish oversensing, and these data cannot locate the source of the noise."}]},
  {track:2,title:"Collapse and return",stage:"Example",steps:[assess,compress,recovered]},
  {track:2,title:"A change in transit",stage:"Practice",steps:[{...perfused,refs:["motion","pulse"]},assess,compress]},
  {track:2,title:"Rhythm change at the check",stage:"Transfer",steps:[compress,chaotic,{...compress,rate:84,context:"Two minutes of CPR have followed the shock. The next scheduled assessment shows a new organized rhythm.",reasoning:"An organized electrical rhythm after a shock does not guarantee circulation. No pulse is detected. Resume CPR immediately and continue the nonshockable pathway."},recovered]},
];
