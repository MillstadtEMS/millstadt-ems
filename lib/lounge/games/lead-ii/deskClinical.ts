/**
 * Adult practice extension of clinical.ts. Reviewed against the linked literature
 * 14 Dec 2026. All acquisitions and laboratory values are fictional. No doses,
 * patient management, medication response or local protocols are modelled here.
 */
import type { ECGLead } from "./ecg/leadTypes";

export const deskSources = {
  universal: ["2026 ESC/ACC/AHA/WHF · Fifth Universal Definition, Table 5 and text", "https://doi.org/10.1093/eurheartj/ehag101"],
  acute: ["2022 ACC acute chest pain pathway · Table 1", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10691881/"],
  extra: ["2018 Universal Definition · Supplemental leads, §28", "https://doi.org/10.1161/CIR.0000000000000617"],
  posterior: ["LITFL · Posterior pattern", "https://litfl.com/posterior-myocardial-infarction-ecg-library/"],
  right: ["LITFL · Right ventricular infarction", "https://litfl.com/right-ventricular-infarction-ecg-library/"],
  winter: ["LITFL · de Winter pattern", "https://litfl.com/de-winter-t-wave/"],
  wellens: ["LITFL · Wellens syndrome", "https://litfl.com/wellens-syndrome-ecg-library/"],
  aslanger: ["Aslanger et al. · 2020 inferior MI study", "https://pubmed.ncbi.nlm.nih.gov/32526537/"],
  inferiorVariant: ["LITFL · Aslanger pattern", "https://litfl.com/aslanger-pattern/"],
  flag: ["LITFL · High lateral pattern", "https://litfl.com/high-lateral-stemi-ecg-library/"],
  positioning: ["2009 V1–V2 placement study", "https://pubmed.ncbi.nlm.nih.gov/19242281/"],
  placement: ["Walsh 2018 · Precordial placement pitfalls", "https://pubmed.ncbi.nlm.nih.gov/29472037/"],
  calcium: ["Gardner et al. 2014 · Ionized calcium and ST duration", "https://pubmed.ncbi.nlm.nih.gov/24626084/"],
  variability: ["Rumancik et al. 1978 · Adult ionized calcium and QT reliability", "https://pubmed.ncbi.nlm.nih.gov/660871/"],
  lowCa: ["LITFL · Hypocalcaemia", "https://litfl.com/hypocalcaemia-ecg-library/"],
  highCa: ["LITFL · Hypercalcaemia", "https://litfl.com/hypercalcaemia-ecg-library/"],
  digoxin: ["2025 expert consensus · Digoxin assessment", "https://pubmed.ncbi.nlm.nih.gov/39265879/"],
  glycoside: ["2023 digoxin consensus · Assessment and investigations", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10599802/"],
  toxicity: ["LITFL · Digoxin toxicity", "https://litfl.com/digoxin-toxicity-ecg-library/"],
  effect: ["LITFL · Digoxin effect", "https://litfl.com/digoxin-effect-ecg-library/"],
  acs: ["2025 ACC/AHA ACS · Table 3 and §3", "https://doi.org/10.1161/CIR.0000000000001309"],
  diffuse: ["2025 ESC myocarditis and pericarditis · Table 4 and §5.1", "https://doi.org/10.1093/eurheartj/ehaf192"],
  block: ["Meyers et al. · 2015 LBBB validation study", "https://pubmed.ncbi.nlm.nih.gov/26678648/"],
  technical: ["García-Niebla et al. · 2009 acquisition errors", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6932211/"],
  noise: ["Pérez-Riera et al. · ECG artifacts", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6931710/"],
  monitor: ["2017 ANMCO consensus · bedside monitors", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5520765/"],
  filter: ["Isaksen et al. · 2017 high-pass filter study", "https://pubmed.ncbi.nlm.nih.gov/28187886/"],
  high: ["2020 KDIGO conference · ED diagnosis and ECG", "https://kdigo.org/wp-content/uploads/2018/04/KDIGO-Acute-Hyperkalemia-conf-report-FINAL.pdf"],
  low: ["Kildegaard et al. · 2024 adult ED cohort", "https://pubmed.ncbi.nlm.nih.gov/38098171/"],
  u: ["LITFL · Hypokalaemia and U waves", "https://litfl.com/hypokalaemia-ecg-library/"],
  toxins: ["2025 AHA special circumstances · §21.13 and Fig. 9", "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/"],
  inferior: ["LITFL · Inferior STEMI", "https://litfl.com/inferior-stemi-ecg-library/"],
  lateral: ["LITFL · Lateral STEMI", "https://litfl.com/lateral-stemi-ecg-library/"],
  proportion: ["LITFL · Modified Sgarbossa criteria", "https://litfl.com/sgarbossa-criteria-ecg-library/"],
  limbs: ["LITFL · Limb lead reversal", "https://litfl.com/ecg-limb-lead-reversal-ecg-library/"],
  movement: ["LITFL · Motion artifacts", "https://litfl.com/ecg-motion-artefacts-ecg-library/"],
  highK: ["LITFL · Hyperkalaemia", "https://litfl.com/hyperkalaemia-ecg-library/"],
  sodium: ["LITFL · Sodium channel blockade", "https://litfl.com/tricyclic-overdose-sodium-channel-blocker-toxicity/"],
} as const;

// The 1 mm mapping target is a task threshold, not a universal cutoff.
// The proportional test applies only to known LBBB with a negative QRS.
export const deskCriteria = { elevationMm: 1, discordance: 0.25 } as const;
export function disproportionate(jMm: number, sMm: number) {
  return Number.isFinite(jMm) && Number.isFinite(sMm) && sMm < 0 &&
    jMm >= deskCriteria.elevationMm && jMm / -sMm >= deskCriteria.discordance;
}

// Simulation choices. The tolerance is for drawing/reading the paper, never
// for lowering a clinical threshold. All timing in ms, dimensions in paper mm.
export const deskModel = {
  tolerance: 0.5, step: 0.5, hz: 500, duration: 8000, onset: 280, rr: 800, pr: 160, qrs: 88,
  ordinaryPeak:296, earlyPeak:208, latePeak:408, halfT:112, slowRR:1200, slowPR:240,
  wide: 160, broad: 140, fastRR: 600, deepS: -10, tremorHz: 5, gap: [550, 1300],
} as const;

type Source = keyof typeof deskSources;
export type ExtraLead = "V7"|"V8"|"V9"|"V3R"|"V4R"|"V5R"|"V6R";
export type DeskLead = ECGLead | ExtraLead;
type Frame = {
  extra?:Partial<Record<ExtraLead,number>>;
  // J level in I, II, V1–V6. Other limb leads are derived from I and II.
  j?: readonly [number, number, number, number, number, number, number, number];
  pattern?: "bundle" | "peaked" | "flat" | "terminal" | "mirror" | "upslope" | "inversion" | "early" | "late" | "scooped";
  fault?: "arms" | "shake" | "lift" | "band" | "high";
  rr?: number;
};
type Common = {
  id: string; title: string; phase: "Worked example" | "Practice" | "Transfer";
  context: string; previous: Frame; current: Frame;
  rationale: string; limit: string; sources: Source[];
};
export type Mapping = Common & {
  kind: "map"; focus: DeskLead; task: string; group: DeskLead[]; observations?: string;
  mode: "elevated" | "depressed" | "proportional" | "inverted" | "upslope";
  choices: string[]; conclusion: number;
};
export const deskChecks = ["Assess patient", "Inspect electrodes", "Check recording"] as const;
export const repairOptions = [
  "Minimize arm movement and repeat",
  "Correct the arm cable positions and repeat",
  "Restore V3 contact and repeat",
  "Compare with the diagnostic recording",
  "Move V1 and V2 to the fourth intercostal spaces and repeat",
] as const;
export const trendOptions = [
  "T waves taller and narrower",
  "T waves smaller with a distinct later wave",
  "QRS wider with a new terminal R in aVR",
  "No change in the supplied channels",
  "Shorter ST and QT at the same rate",
  "Longer ST and QT at the same rate",
  "New scooped ST depression at the same rate",
  "Slower rhythm and longer PR with persistent scooping",
] as const;
export type Repair = Common & {
  kind: "repair"; checks: [string, string, string]; action: number;
  before: string; after: string;
};
export type Chemistry = Common & {
  kind: "chemistry"; earlier?:string; trend: number; report: string; now: string;
  choices: string[]; conclusion: number;
};
export type DeskCase = Mapping | Repair | Chemistry;
const inferior: ECGLead[] = ["II","III","aVF"];
const lateral: ECGLead[] = ["I","aVL","V5","V6"];
const regular = "No LVH, pacing or bundle branch block on either tracing.";

export const deskCases: DeskCase[] = [
  {
    id:"m1", kind:"map", title:"Pressure during a walk", phase:"Worked example",
    context:"Chest pressure persists. The second ECG was recorded eight minutes later. " + regular,
    previous:{}, current:{j:[-1,2,0,0,0,0,0,0]}, focus:"III", mode:"elevated", group:inferior,
    task:"Mark each inferior lead with at least 1 mm of new J elevation.",
    choices:["Isolated anterior change","Inferior elevation with reciprocal depression","No regional change"],
    conclusion:1,
    rationale:"Count up from the flat baseline to the end of QRS. III rises 3 mm, II rises 2 mm and aVF rises 2.5 mm. I and aVL move down. The regional, reciprocal pattern with persistent symptoms raises urgent concern for acute ischemia.",
    limit:"V2 and V3 have separate age and sex criteria. This pattern alone cannot identify the artery or prove infarction.",
    sources:["acs","inferior"],
  },
  {
    id:"m2", kind:"map", title:"Pain at rest", phase:"Practice",
    context:"The pain is intensifying. Compare the pain-free ECG with the recording during pain. " + regular,
    previous:{}, current:{j:[2,-1,0,0,0,0,1.5,1]}, focus:"aVL", mode:"depressed", group:inferior,
    task:"Mark the inferior leads with reciprocal J depression of at least 1 mm in this exercise.",
    choices:["Lateral elevation with inferior depression","Inferior elevation with lateral depression","Unchanged ST segments"],
    conclusion:0,
    rationale:"I, aVL, V5 and V6 rise together. II, III and aVF fall. A positive aVL shift of 2.5 mm fits that lateral pattern, the reverse of the inferior example. This raises urgent concern for acute ischemia.",
    limit:"The 1 mm depression target here is a measurement exercise. Smaller changes may matter. The first tracing cannot exclude ACS.",
    sources:["acs","lateral"],
  },
  {
    id:"m3", kind:"map", title:"Two days after a fever", phase:"Practice",
    context:"Pain worsens with deep breathing. A previous routine tracing is available. No lab or imaging results yet. " + regular,
    previous:{}, current:{j:[1.5,2,-0.5,1,1,1.5,1.5,1.5]}, focus:"V5", mode:"elevated", group:[...inferior,...lateral],
    task:"Across II, III, aVF, I, aVL, V5 and V6, mark every new J elevation of at least 1 mm.",
    choices:["An isolated inferior pattern","Pericarditis proven by the ECG","Widespread change, cause remains open"],
    conclusion:2,
    rationale:"II and aVF rise, as do I, V5 and V6. III and aVL rise only 0.5 mm. The changes cross regions. Pleuritic pain and widespread elevation can occur with inflammatory disease.",
    limit:"There is insufficient evidence to confirm pericarditis or exclude coronary ischemia. Both merit urgent assessment. Seek additional clinical, biomarker and imaging evidence.",
    sources:["diffuse","acs"],
  },
  {
    id:"m4", kind:"map", title:"A familiar wide QRS", phase:"Transfer",
    context:"Ongoing pressure with established left bundle branch block (LBBB) on both ECGs. Compare prior and current. The S nadir in V2 is 10 mm below baseline.",
    previous:{pattern:"bundle",j:[-1,0,1,1,1,0,-1,-1]}, current:{pattern:"bundle",j:[-1,0,1,3.5,1,0,-1,-1]},
    focus:"V2", mode:"proportional", group:["V1","V2","V3"],
    task:"In V1–V3 use the current level, not the change. Mark discordant J elevation ≥1 mm and ≥25% of S depth, the proportional test in modified Sgarbossa.",
    choices:["Every positive ST shift proves occlusion","Proportional criterion met, concerning for occlusion","Any discordance is benign with LBBB"],
    conclusion:1,
    rationale:"V2 shows 3.5 mm opposite a 10 mm S wave. The ratio of magnitudes is 35%, up from 10%. This satisfies the proportional criterion. The other two leads are below 25%. Escalate concern for acute occlusion.",
    limit:"This is one criterion in known LBBB. A positive result is not proof and a negative result cannot exclude occlusion. The ordinary narrow-QRS thresholds do not apply here.",
    sources:["block","proportion","acs"],
  },
  {
    id:"r1", kind:"repair", phase:"Worked example", title:"A restless arm",
    context:"The monitor suddenly looks fast. Investigate the discrepancy before trusting a rate.",
    previous:{}, current:{fault:"shake"}, action:0,
    checks:["Awake and speaking. Right arm tremor with a regular palpable pulse at 75/min.","All pads adhere and the cable labels match the sites.","I and II wobble together while III stays regular. The noise tracks the tremor."],
    before:"I and II show fast oscillations. III retains narrow complexes every 800 ms.",
    after:"Regular complexes persist in III and are now clear in I and II.",
    rationale:"I and II share the right arm electrode. Movement there can obscure both while sparing III. Support the arm and compare the repeat recording.",
    limit:"A pulse alone does not exclude tachycardia. If the patient deteriorates, reassess immediately. Changing cables or filters alone would leave the movement unaddressed.",
    sources:["noise","movement"],
  },
  {
    id:"r2", kind:"repair", phase:"Practice", title:"A disappearing channel",
    context:"One trace drops out just after transfer. Identify the affected connection.",
    previous:{}, current:{fault:"lift"}, action:2,
    checks:["Alert and still, pulse regular at 75/min.","The edge of the V3 pad has lifted from damp skin. The other contacts and labels check out.","A V3 contact warning coincides with the gap. V2 and V4 continue."],
    before:"V3 has a gap. The complexes in V2 and V4 continue at 800 ms intervals.",
    after:"V3 now records throughout the same interval alongside V2 and V4.",
    rationale:"The isolated gap and contact warning match the lifted V3 pad. Restore contact according to the device instructions and reacquire the ECG.",
    limit:"A gap represents missing data. A filter cannot restore it. This is neither proof of a pause nor a simulation of every device’s lead-off behavior.",
    sources:["monitor","technical"],
  },
  {
    id:"r3", kind:"repair", phase:"Practice", title:"A different axis",
    context:"A repeat tracing looks unlike yesterday’s ECG. Compare the limb and chest leads.",
    previous:{}, current:{fault:"arms"}, action:1,
    checks:["Comfortable and still, pulse regular at 75/min.","RA cable on the left arm, LA on the right. Leg and chest locations verified.","Compared with the prior ECG, I is inverted, II and III exchange shapes and aVR matches the former aVL. The chest leads are unchanged."],
    before:"Lead I has negative P, QRS and T. Chest R waves grow from V1 to V5.",
    after:"Lead I is upright. The precordial sequence is unchanged.",
    rationale:"The observed cable positions confirm a right and left arm interchange. Correct the connections and repeat. Notice how I changes polarity but the chest leads keep their sequence.",
    limit:"Inverted I alone is insufficient. Anatomic variation, rhythm and axis may alter polarity. Movement reduction and a new filter cannot correct wiring.",
    sources:["technical","limbs"],
  },
  {
    id:"r4", kind:"repair", phase:"Transfer", title:"Two versions of one beat",
    context:"A bedside display and a stored diagnostic ECG disagree. The same source samples feed both views.",
    previous:{}, current:{fault:"band"}, action:3,
    checks:["Stable, still and speaking. Pulse regular at 75/min.","All connections, sites and skin contacts verified.","The monitor uses a causal 0.5–40 Hz filter here. An unfiltered teaching reference is available for comparison."],
    before:"QRS shape and the early ST level in V2 differ with processing. The source samples were acquired simultaneously.",
    after:"The teaching reference preserves the original baseline and early ST in V2.",
    rationale:"With the patient, electrodes and source unchanged, processing explains the difference. A phase-shifting high-pass filter can deform the ST segment. Use a diagnostic-quality recording for ST assessment.",
    limit:"The reference here is a synthetic input. Commercial filters vary. A cutoff alone cannot describe phase response. A cleaner-looking trace cannot rule out ischemia.",
    sources:["technical","filter","monitor"],
  },
  {
    id:"c1", kind:"chemistry", phase:"Worked example", title:"New weakness",
    context:"Compare an earlier tracing with the one obtained during weakness.",
    previous:{}, current:{pattern:"peaked"}, trend:0,
    now:"T waves in V2 and V3 have become tall with narrow peaks. QRS duration is unchanged.",
    report:"Missed dialysis. Repeat nonhemolyzed plasma potassium is 6.8 mmol/L, flagged high by the lab.",
    choices:["Normal potassium because the QRS is narrow","Confirmed high potassium with compatible T waves","The T waves identify an ingested drug"],
    conclusion:1,
    rationale:"The laboratory result establishes hyperkalemia. Tall, narrow T waves can accompany it. The history strengthens the link. A narrow QRS cannot make this lab value safe.",
    limit:"T-wave shape cannot quantify potassium or exclude ischemia. ECG changes may be absent or atypical. Assess urgently.",
    sources:["high","highK"],
  },
  {
    id:"c2", kind:"chemistry", phase:"Practice", title:"A second deflection",
    context:"Palpitations today. Compare the later part of each complex with the previous tracing.",
    previous:{}, current:{pattern:"flat"}, trend:1,
    now:"T amplitude falls. A distinct upright wave follows the small T in V2 and V3.",
    report:"Several days of gastrointestinal losses. Repeat plasma potassium is 2.5 mmol/L, flagged low by the lab.",
    choices:["Low potassium with prominent U waves","The later peak proves congenital long QT","High potassium despite the reported low value"],
    conclusion:0,
    rationale:"The documented hypokalemia fits smaller T waves and more prominent U waves. Counting the U as part of the T could overestimate QT.",
    limit:"This pattern is variable. The strip cannot determine the potassium value or establish an inherited disorder. Avoid definitive QT grading when T and U cannot be separated.",
    sources:["low","u"],
  },
  {
    id:"c3", kind:"chemistry", phase:"Practice", title:"An unexpected result",
    context:"The laboratory flags a result during evaluation of fatigue. Compare both recordings.",
    previous:{}, current:{}, trend:3,
    now:"QRS, T waves and timing match the prior sample in each supplied lead.",
    report:"Difficult blood draw. Potassium reported at 6.9 mmol/L with marked hemolysis. A freshly drawn sample is pending. No reliable prior level.",
    choices:["An unchanged ECG excludes hyperkalemia","Hemolysis proves the elevation is false","True level unresolved, urgent confirmation needed"],
    conclusion:2,
    rationale:"Hemolysis may raise the measured potassium. Unchanged ECG findings cannot resolve whether significant hyperkalemia is present. Seek a reliable repeat and assess risk promptly.",
    limit:"The sample warning cannot prove a false result. Avoid delaying urgent assessment while awaiting a repeat.",
    sources:["high"],
  },
  {
    id:"c4", kind:"chemistry", phase:"Transfer", title:"A changing complex",
    context:"New confusion and hypotension. Compare the terminal part of each QRS.",
    previous:{rr:deskModel.fastRR}, current:{pattern:"terminal",rr:deskModel.fastRR}, trend:2,
    now:"QRS duration increases from 88 to 140 ms. A new terminal positive wave appears in aVR with a deeper terminal S in I.",
    report:"A witness reports a possible mixed medication ingestion. No reliable product list. Repeat potassium 4.2 mmol/L, within this lab’s range. No confirmatory drug result.",
    choices:["A tricyclic is definitively identified","Sodium channel blockade is concerning, agent unknown","Confirmed hyperkalemia"],
    conclusion:1,
    rationale:"The new conduction delay and rightward terminal forces in this exposure context raise concern for dangerous sodium channel blockade. A tricyclic is one possibility among several. The repeat potassium does not support hyperkalemia.",
    limit:"Other causes of conduction delay remain possible. The ECG cannot identify a substance or dose. Urgent assessment and expert toxicology input are warranted.",
    sources:["toxins","sodium"],
  },
  {
    id:"m5", kind:"map", title:"The view from behind", phase:"Practice",
    context:"A 62-year-old woman has persistent crushing pain. Both recordings include posterior leads. " + regular,
    previous:{extra:{V7:0,V8:0,V9:0}}, current:{pattern:"mirror",j:[0,0,-1.5,-2,-1,0,0,0],extra:{V7:1,V8:1.5,V9:0.5}},
    group:["V7","V8","V9"], focus:"V8", mode:"elevated",
    task:"In V7–V9 mark new J elevations of at least 1 mm for this measurement exercise.",
    observations:"Horizontal depression in V1–V3 with upright T waves. R exceeds S depth in V2. V7–V9 are posterior leads.",
    choices:["Anterior depression excludes occlusion","Isolated right ventricular pattern","Posterior injury pattern with anterior reciprocal changes"], conclusion:2,
    rationale:"V7 and V8 reach 1 mm or more. V9 also rises by 0.5 mm. Anterior depression and a dominant R in V2 plus posterior elevation support a posterior injury pattern requiring urgent assessment.",
    limit:"The 1 mm exercise target is not a minimum for concern. A posterior shift of 0.5 mm can matter in this patient. No artery or final infarct diagnosis follows from this exercise.",
    sources:["universal","acute","extra","posterior"],
  },
  {
    id:"m6", kind:"map", title:"A falling pressure", phase:"Transfer",
    context:"A 58-year-old man has ongoing chest pain, clear lungs and BP 84/56. Compare right-sided leads with an earlier extended recording. " + regular,
    previous:{extra:{V3R:0,V4R:0,V5R:0,V6R:0}}, current:{j:[-1,2,1,0,0,0,0,0],extra:{V3R:1.5,V4R:2,V5R:1,V6R:0}},
    group:["V3R","V4R","V5R","V6R"], focus:"V4R", mode:"elevated",
    task:"Mark each right-sided lead with at least 1 mm of new elevation in this exercise.",
    observations:"V3R–V6R sample the right chest. Inferior changes coexist with the right-sided findings.",
    choices:["Inferior injury with concern for right ventricular involvement","No right ventricular involvement because V6R is flat","The ECG establishes the precise culprit lesion"], conclusion:0,
    rationale:"V3R, V4R and V5R rise alongside II, III and aVF. The right-sided pattern and hypotension raise urgent concern for right ventricular involvement.",
    limit:"A flat V6R cannot negate the other leads. Smaller and transient changes can matter. Hypotension has multiple causes and the culprit vessel is unconfirmed.",
    sources:["universal","extra","right"],
  },
  {
    id:"m7", kind:"map", title:"Tall waves during pain", phase:"Transfer",
    context:"Persistent heavy chest pain and diaphoresis. Repeat plasma potassium 4.1 mmol/L, within range. " + regular,
    previous:{}, current:{pattern:"upslope",j:[-0.5,-0.5,0,-1.5,-2,-2,-1.5,-0.5]},
    group:["V1","V2","V3","V4","V5","V6"],focus:"V3",mode:"upslope",
    task:"Mark precordial leads with J depression greater than 1 mm. Measure downward using a negative value.",
    observations:"An upsloping ST segment runs into tall symmetric T waves in V2–V5. These findings are new.",
    choices:["Peaked waves prove hyperkalemia","A de Winter pattern raises concern for coronary occlusion","No elevation means no ischemia"], conclusion:1,
    rationale:"J depression is greater than 1 mm in V2 through V5 and slopes up into tall symmetric T waves. The regional pattern during ongoing pain warrants urgent evaluation for acute coronary occlusion.",
    limit:"The tracing cannot prove a specific lesion. A normal repeat potassium and the regional ST slope weigh against attributing this solely to hyperkalemia.",
    sources:["universal","acute","winter"],
  },
  {
    id:"m8", kind:"map", title:"The pain has stopped", phase:"Practice",
    context:"Yesterday there was exertional chest pressure and today prolonged pressure at rest. Now pain-free. Initial troponin below the lab upper reference limit, serial testing pending. " + regular,
    previous:{}, current:{pattern:"inversion"}, group:["V1","V2","V3","V4","V5","V6"],focus:"V3",mode:"inverted",
    task:"Mark the precordial leads with inverted T waves and measure the signed V3 T level below baseline.",
    observations:"Symmetric negative T waves in V2 and V3, preserved R progression and no anterior Q waves. The previous tracing had upright T waves in both.",
    choices:["Wellens pattern is concerning despite pain relief","Pain relief rules out high-risk ischemia","T inversion proves a particular artery is occluded"], conclusion:0,
    rationale:"New deep symmetric inversion in V2 and V3 during a pain-free interval after recent angina raises concern for a Wellens pattern. A first troponin below the upper reference limit cannot dismiss this risk.",
    limit:"Prompt ischemic evaluation is important. The ECG pattern does not establish anatomy, biomarker evolution or a definitive infarction.",
    sources:["universal","acute","wellens"],
  },
  {
    id:"m9", kind:"map", title:"An unlabeled referral", phase:"Transfer",
    context:"A referral contains two tracings. Recent symptoms, pain status at acquisition, troponins and coronary assessment are unavailable. " + regular,
    previous:{pattern:"inversion"}, current:{pattern:"inversion"}, group:["V1","V2","V3","V4","V5","V6"],focus:"V2",mode:"inverted",
    task:"Mark the precordial leads with inverted T waves and measure the signed V2 T level below baseline.",
    observations:"Symmetric negative T waves in V2 and V3, preserved R progression and no anterior Q waves. The comparison tracing has the same inversion.",
    choices:["Unchanged T waves exclude ischemia","Wellens syndrome is proven","Describe the inversion and urgently clarify symptoms and timing"], conclusion:2,
    rationale:"The same anterior inversion can have several causes. Without the symptom history and recording context, a Wellens syndrome label exceeds the evidence. Clarify the history and seek prompt evaluation.",
    limit:"Neither a matching prior nor absent documentation establishes safety. Do not assume absence of pain or absence of ischemia.",
    sources:["universal","acute","wellens"],
  },
  {
    id:"m10", kind:"map", title:"A scattered pattern", phase:"Transfer",
    context:"New sustained chest pressure in a 57-year-old man. V1 and V2 positions were verified on repeat. " + regular,
    previous:{}, current:{j:[2,0,0,2.5,0,0,0,0]}, group:["I","II","III","aVR","aVL","aVF","V1","V2","V3","V4","V5","V6"],focus:"III",mode:"elevated",
    task:"Mark all new elevations of at least 1 mm as a mapping exercise. Measure the signed reciprocal level in III.",
    observations:"The largest inferior depression is in III. The standard precordial positions were confirmed.",
    choices:["An isolated inferior injury pattern","High lateral pattern with the South African flag sign","Only V2 changed, suggesting a misplaced electrode"], conclusion:1,
    rationale:"I, aVL and V2 rise together with a 2 mm fall in III. This distribution is called the South African flag sign and raises concern for acute high lateral ischemia.",
    limit:"A diagonal branch is a possibility. Coronary anatomy requires independent evidence. The 1 mm mapping target does not replace age and sex criteria in V2–V3.",
    sources:["universal","flag","acs"],
  },
  {
    id:"m11", kind:"map", title:"Only one inferior lead", phase:"Transfer",
    context:"Persistent ischemic symptoms with a changing ECG. The initial troponin result is pending. " + regular,
    previous:{},current:{j:[-3,-1.5,0.5,0,0,-1,-1.5,-1]},group:inferior,focus:"III",mode:"elevated",
    task:"Mark the inferior leads with new J elevation of 1 mm or more. Compare V1 against V2 and inspect V4–V6.",
    observations:"V4–V6 show horizontal ST depression with upright T waves. V2 is at baseline.",
    choices:["An Aslanger pattern is concerning for acute inferior occlusion","The inferior findings meet ordinary two-lead elevation criteria","Isolated elevation in III guarantees a benign variant"], conclusion:0,
    rationale:"Among inferior leads only III rises. V4–V6 are depressed with positive T waves and V1 is higher than V2. The combination warrants urgent assessment despite failure to meet conventional contiguous elevation criteria.",
    limit:"This is an observational pattern, not proof of occlusion or multivessel disease. In this fictional case subsequent angiography independently documented a circumflex occlusion and severe disease elsewhere.",
    sources:["universal","aslanger","inferiorVariant"],
  },
  {
    id:"r5", kind:"repair", phase:"Transfer", title:"Check the landmarks",
    context:"An apparent new anterior change follows a repeat standard 12-lead recording.",
    previous:{}, current:{fault:"high"}, action:4,
    checks:["Still and alert, pulse regular at 75/min.","V1 and V2 are attached at the right and left sternal borders in the second intercostal spaces. Other sites verified.","A standard ECG was requested. There was no request for specialized high precordial leads."],
    before:"P waves are negative in V1 and V2, with smaller initial R waves. V3 is unchanged.",
    after:"P waves in V1 and V2 are upright in this repeat. Initial R amplitudes recover.",
    rationale:"The observed sites are too high for a standard ECG. Repeat with V1 at the right and V2 at the left sternal border in the fourth intercostal spaces. The P changes are clues, while inspection supplies the direct evidence.",
    limit:"Unusual P morphology alone cannot prove misplacement. A specialized high precordial recording can be intentional. Persistent abnormalities need clinical evaluation.",
    sources:["positioning","placement","technical"],
  },
  {
    id:"c5", kind:"chemistry", phase:"Practice", title:"A shorter interval",
    context:"Weakness and thirst. Compare the ST and QT durations at equal heart rates.",
    previous:{}, current:{pattern:"early"}, trend:4,
    earlier:"RR 800 ms, QRS 88 ms, QT 408 ms.", now:"RR remains 800 ms and QRS 88 ms. T onset moves earlier and QT measures 320 ms.",
    report:"Repeat ionized calcium 1.70 mmol/L, flagged high. Potassium and magnesium within range. Medication review shows no change in interval-modifying drugs.",
    choices:["Confirmed high ionized calcium with compatible ST shortening","A short QT identifies an inherited syndrome","Low calcium is confirmed"],conclusion:0,
    rationale:"The T wave starts earlier at the same rate. Shortening of the ST portion reduces QT. Elevated ionized calcium supplies a compatible acquired explanation.",
    limit:"This finding is variable and cannot measure calcium, prove the sole cause or diagnose congenital short QT syndrome.",
    sources:["calcium","variability","highCa"],
  },
  {
    id:"c6", kind:"chemistry", phase:"Transfer", title:"Tingling and cramps",
    context:"Compare repolarization at equal heart rates. No discrete U wave is visible.",
    previous:{}, current:{pattern:"late"}, trend:5,
    earlier:"RR 800 ms, QRS 88 ms, QT 408 ms.",now:"RR remains 800 ms and QRS 88 ms. T onset moves later and QT measures 520 ms.",
    report:"Repeat ionized calcium 0.78 mmol/L, flagged low. Potassium and magnesium within range. A QT-prolonging medication was started recently.",
    choices:["The interval proves a drug is the only cause","High calcium with ST shortening","Low calcium is documented and the medication may contribute"],conclusion:2,
    rationale:"A longer ST component lengthens QT at this constant rate. Low ionized calcium is a plausible contributor. The medication is a competing or additional factor.",
    limit:"Urgently review the prolonged QT and reversible contributors. Relative effects cannot be separated from this tracing and lab report.",
    sources:["calcium","variability","lowCa"],
  },
  {
    id:"c7", kind:"chemistry", phase:"Practice", title:"Routine follow-up",
    context:"Compare a baseline tracing with the one recorded after a medication change.",
    previous:{}, current:{pattern:"scooped"}, trend:6,
    earlier:"RR 800 ms, PR 160 ms, level ST segments in I and V5.",now:"The ST segment curves below baseline and back up in I and V5. RR and PR are unchanged.",
    report:"Taking digoxin, no new symptoms, renal function stable. Potassium and magnesium within range. Serum digoxin 0.7 ng/mL ten hours after the last dose.",
    choices:["Scooping alone proves toxic exposure","Compatible drug effect without sufficient evidence of toxicity","A single concentration excludes toxicity under all circumstances"],conclusion:1,
    rationale:"Scooped ST segments can accompany digoxin use without toxicity. The patient is asymptomatic and the other findings do not establish toxicity.",
    limit:"A drug level must be interpreted with timing and clinical status. ST depression also has other causes, including ischemia.",
    sources:["digoxin","glycoside","effect","toxicity"],
  },
  {
    id:"c8", kind:"chemistry", phase:"Transfer", title:"After a week of illness",
    context:"New fatigue, nausea and blurred vision. Compare the atrial and ventricular timing as well as ST shape.",
    previous:{pattern:"scooped"}, current:{pattern:"scooped",rr:deskModel.slowRR},trend:7,
    earlier:"Scooped ST in I and V5 with RR 800 ms and PR 160 ms.",now:"Scooping persists in I and V5. RR increases to 1200 ms and PR to 240 ms. Each P still conducts.",
    report:"Taking digoxin. Renal function recently worsened, potassium 3.0 mmol/L flagged low, magnesium within range. Serum digoxin 3.1 ng/mL ten hours after the last dose.",
    choices:["Urgent concern for digoxin toxicity from the combined evidence","Unchanged scooping rules out a toxic effect","Complete heart block is established"],conclusion:0,
    rationale:"Symptoms, reduced clearance, low potassium, a high post-distribution level and new slowing with PR prolongation raise concern for toxicity. Each P conducts, so complete block is unsupported.",
    limit:"The old ST shape alone cannot settle this question. Other causes of slowing remain possible. Seek urgent clinical and toxicology assessment.",
    sources:["digoxin","glycoside","effect","toxicity"],
  },
];
export type DeskFrame = Frame;
