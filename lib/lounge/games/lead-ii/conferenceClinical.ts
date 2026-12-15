/**
 * Adult interpretation exercises. Draft: awaiting clinical review.
 * Checked 2026-12-14. The schedules below are invented teaching examples,
 * in milliseconds. They are neither thresholds nor device specifications.
 * See docs/LEAD_II_CONFERENCE.md for the review scope.
 */
export const sources = {
  brady: ["ACC/AHA/HRS 2018 · Bradycardia, Table 3 and §§5, 7", "https://doi.org/10.1161/CIR.0000000000000628"],
  conduction: ["AHA/ACCF/HRS 2009 · ECG standardization, Part III", "https://doi.org/10.1016/j.jacc.2008.12.013"],
  ashman: ["Chenevert & Lewis 1992 · Ashman phenomenon", "https://pubmed.ncbi.nlm.nih.gov/1376740/"],
  ashmanReview: ["LITFL · Ashman phenomenon", "https://litfl.com/ashman-phenomenon/"],
  snd: ["LITFL · Sinus node dysfunction", "https://litfl.com/sinus-node-dysfunction-sick-sinus-syndrome/"],
  pjc: ["LITFL · Premature junctional complex", "https://litfl.com/premature-junctional-complex-pjc/"],
  junction: ["LITFL · Junctional escape", "https://litfl.com/junctional-escape-rhythm-ecg-library/"],
  escape: ["LITFL · Ventricular escape", "https://litfl.com/ventricular-escape-rhythm-ecg-library/"],
  rbbb: ["LITFL · RBBB", "https://litfl.com/right-bundle-branch-block-rbbb-ecg-library/"],
  lafb: ["LITFL · LAFB", "https://litfl.com/left-anterior-fascicular-block-lafb-ecg-library/"],
  tri: ["LITFL · Trifascicular block", "https://litfl.com/trifascicular-block-ecg-library/"],
  pjrt: ["Scaglione et al. 2001 · Decremental conduction in PJRT", "https://pubmed.ncbi.nlm.nih.gov/11256544/"],
  sanrt: ["Sinus node re-entry in man · 1975 EP study", "https://pubmed.ncbi.nlm.nih.gov/1163421/"],
  entrain: ["Yamabe & Orita 2020 · SANRT entrainment", "https://pubmed.ncbi.nlm.nih.gov/31928174/"],
  svt: ["ACC/AHA/HRS · Adult SVT, 2015 §2.3.2 and Figs 1–6", "https://doi.org/10.1161/CIR.0000000000000311"],
  af: ["ACC/AHA/ACCP/HRS · AF, 2023 Table 4 and §10.6", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11104284/"],
  flutter: ["LITFL · Atrial flutter, 2018", "https://litfl.com/atrial-flutter-ecg-library/"],
  mat: ["LITFL · Multifocal atrial tachycardia, 2020", "https://litfl.com/multifocal-atrial-tachycardia-mat-ecg-library/"],
  ectopy: ["LITFL · PAC, 2020", "https://litfl.com/premature-atrial-complex-pac/"],
  noise: ["Pérez-Riera et al. · ECG artifacts, 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6931710/"],
  limits: ["Surface criteria versus EP study · Discussion, 2023", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10123507/"],
  long: ["Ho · Long-RP differential, 2015", "https://pubmed.ncbi.nlm.nih.gov/25778422/"],
  ep: ["Weiss & Ho · Long-RP mechanisms, 2020 Figs 1–5", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7192137/"],
  bystander: ["Usui et al. · Bystander reset, 2026 case report", "https://pubmed.ncbi.nlm.nih.gov/43179284/"],
  wide: ["LITFL · VT versus SVT, 2021", "https://litfl.com/vt-versus-svt-ecg-library/"],
  pathway: ["LITFL · Pre-excited atrial rhythms, 2021", "https://litfl.com/atrial-fibrillation-in-pre-excitation/"],
  als: ["AHA 2025 · Adult ALS, Polymorphic VT", "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support"],
  qt: ["ACC/AHA/HRS 2006 · QT measurement", "https://doi.org/10.1161/CIRCULATIONAHA.106.180199"],
} as const;

export const stations = [
  ["Irregular pairs", "Match two ten-second strips. Find the atrial pattern before using rate."],
  ["Narrow tachycardia", "Compare leads and onset. Place a marker on the next atrial deflection."],
  ["Wide-complex rounds", "Inspect individual complexes against the baseline ECG and the atrial clock."],
  ["Polymorphic VT", "Review the same run against three different preceding recordings."],
  ["EP conference", "Pair activations, check an entrainment report and test whether a pathway is essential."],
  ["Cycle changes", "Trace the intervals before and after early beats, pauses and escapes."],
  ["Conduction rounds", "Measure QRS width and compare bundle patterns across leads and serial recordings."],
  ["EP return", "Separate what the surface ECG shows from what a mapping study adds."],
] as const;

export const levels = ["Worked example", "Practice", "Transfer"] as const;
export type Stage = 0 | 1 | 2;
export type Station = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Choice = { prompt: string; labels: readonly string[]; answer: number; why: string };
export type Case = {
  station: Station; stage: Stage; name: string;
  findings: string; findingsLabel: string;
  samples: [string, string][];
  questions: Choice[]; limit: string;
  refs: (keyof typeof sources)[];
};

// Grading tolerances for the drawing only. No clinical decision boundary.
export const rulerMargin = 40;
export const example = {
  cycles:{
    ms:10000,
    recovery:{regular:368,junction:432,escape:456,slow:468},
    junction:[320,1120,1920,2400,3520,4320,5520,6720,7920,9120],
    escape:[320,1120,1920,3920,5920,7920,9920],
    ashman:[320,840,1880,2280,3000,3560,4680,5120,5720,6360,7080,7812,8440,8940,9680],
    pause:[320,724,1280,1640,2120,2512,3040],
    slow:[6640,7960,9280],
  },
  bundle:{pr:[160,248,160],rr:800,start:400,width:144,alternate:168,tolerance:12},
  returnStudy:{
    start:320,
    wpw:{pr:100,rest:800,cycle:380,rp:140},
    pjrt:{cycle:460,rp:300},
    sinusPR:136, sinusQT:[364,364,300,300,300,300,300,300,300,300,312,352,360,364],
    sinus:[320,1120,1920,2360,2800,3240,3680,4120,4560,5000,5440,6240,7040,7840],
  },
  atrial: {
    slow: [820, 716, 880, 744, 904, 684, 804, 864, 732, 796],
    fast: [516, 588, 468, 560, 480, 548, 580, 496, 540, 456],
    conduction: [160, 140, 184, 160, 184, 140, 184, 160, 140, 160],
    flutter: [2, 3, 2, 4, 3, 4, 2, 2, 3, 2, 4, 2], tooth: 200,
    ectopic: [800, 800, 560, 920, 800, 800, 800, 560, 920, 800],
  },
  narrow: [
    {rr: 360, rp: null, start: 320},
    {rr: 440, rp: 280, start: 320},
    {rr: 400, rp: 240, start: 320},
  ],
  wide: [
    // At t=1280 an early conducted beat replaces the expected beat at 1320.
    // At t=2920 the next conducted complex coincides with the broad beat.
    {v:[120,520,920,1280,1720,2120,2520,2920,3320,3720,4120], pins:[2,3,7]},
    {v:[120,520,920,1320,1720,2120,2520,2920,3320,3720,4120], pins:[1,4,7]},
    {v:[120,420,644,1020,1276,1596,1836,2100,2532,2768,3032,3344,3580,3980], pins:[1,2,3]},
  ],
  widths:[92,160,128], independentP:[300,1120,1940,2760,3580],
  variableWidths:[132,112,168,92,144,132,172,124,96,164,152,132,164,104],
  priorQT: [560,400,null], priorRR:1000, priorStart: 320,
  ep: [
    {cycle:380, ah:192, hv:48, path:["H1","A2"]},
    {cycle:440, ah:120, hv:48, path:["V1","A2"]},
    {cycle:420, ah:116, hv:48, path:["A1","H1"]},
  ],
} as const;

const pair = (options: string[], a: number, b: number, whyA: string, whyB: string): Choice[] => [
  {prompt:"Match A", labels:options, answer:a, why:whyA},
  {prompt:"Match B", labels:options, answer:b, why:whyB},
];
const narrowPrompt = "What does the combined evidence support?";
const widePrompt = "Which conclusion is safest to report?";
const qtChoices = ["Polymorphic VT with evidence for torsades","Polymorphic VT without documented QT prolongation on a reliable baseline","Insufficient evidence to classify by QT"] as const;
const run = "A separate multi-lead review established polymorphic VT. The same illustrative run appears in all three examples.";
const baseline = "The multi-lead review confirms the T endpoint drawn here. Sinus RR is 1.00 s. Bazett QTc = QT ÷ √RR (RR in seconds).";
const qtLimit = "The run alone cannot classify its substrate. These are retrospective recordings. Never delay emergency care to measure QT.";
const commonWide = "The three markers identify individual QRS onsets. Compare shape and timing in both leads.";
const ladder = "Simulated intracardiac events before the maneuver. A is atrium, H is His and V is ventricle. Suffixes mark successive cycles. The report is separate evidence.";

export const cases: readonly Case[] = [
  {
    station:0, stage:0, name:"Look between the beats",
    samples:[["A · II","Uneven RR intervals, irregular fine activity and no repeating P waves."],
      ["B · II","Uniform inverted teeth every 200 ms continue across RR intervals of 400, 600 and 800 ms."]],
    findingsLabel:"Other leads", findings:"Both recordings remain clean for the full 12-lead acquisition. A has irregular atrial activity in V1. In B, V1 shows upright atrial waves at the same fixed interval.",
    questions:pair(["Atrial flutter with variable conduction","Atrial fibrillation","Sinus rhythm with premature beats"],1,0,
      "A has no stable atrial sequence, even in V1. Its irregular ventricular response and disorganized baseline support AF.",
      "In B, count the teeth between QRS complexes. The atrial clock stays steady as conduction changes from 2:1 to 3:1 or 4:1. Ectopy alone would leave a dominant sinus P."),
    limit:"A short tracing can illustrate the pattern. It cannot establish burden, duration of illness or the exact flutter circuit.",
    refs:["af","flutter"],
  },
  {
    station:0, stage:1, name:"Three shapes, two speeds",
    samples:[["A · II","Three recurring P shapes. Uneven PP, PR and RR intervals."],
      ["B · II","Three recurring P shapes. Uneven PP, PR and RR intervals."]],
    findingsLabel:"Longer sample", findings:"The full records show discrete upright, inverted and biphasic P waves with short flat segments between them. No shape dominates. Each P conducts. Mean atrial rates are about 115/min in A and 76/min in B.",
    questions:pair(["Wandering atrial pacemaker","Frequent isolated PACs in sinus rhythm","Multifocal atrial tachycardia","Atrial fibrillation"],2,0,
      "A has at least three distinct P shapes without a dominant pacemaker. Its atrial rate exceeds 100/min. Discrete P waves argue against AF.",
      "B has the same pattern at a slower rate. A dominant sinus sequence interrupted by isolated early P waves would favor PACs."),
    limit:"Use a longer record if the rate lies near the naming boundary. The drawing cannot localize individual atrial foci.",
    refs:["mat","svt"],
  },
  {
    station:0, stage:2, name:"When the baseline moves",
    samples:[["A · II","The baseline shakes in bursts. Large narrow complexes continue at 800 ms intervals."],
      ["B · II","Most cycles span 800 ms. An occasional inverted early P precedes a similar narrow complex, followed by a longer gap."]],
    findingsLabel:"At the bedside", findings:"A has a steady pulse matching clean lead III. The disturbance disappears when the trembling right arm is supported. In B, the same early atrial deflection precedes each early QRS across leads, including after electrode replacement.",
    questions:pair(["Conducted premature atrial beats","Motion artifact over a regular rhythm","Multifocal atrial tachycardia","Atrial flutter with variable conduction"],1,0,
      "The baseline moves while the underlying QRS complexes march through. The clean channel and disappearance with arm support favor artifact.",
      "B has a dominant rhythm interrupted by a second P shape, with true early narrow beats. MAT would require additional distinct P shapes and a faster atrial rhythm."),
    limit:"A pulse alone cannot exclude arrhythmia. Early inverted P waves may also reflect a junctional source. The clean leads and consistent forward P–QRS sequence here favor PACs.",
    refs:["noise","ectopy","mat"],
  },
  {
    station:1, stage:0, name:"A notch at the end",
    samples:[["II","Regular narrow complexes. A small terminal negative notch merges with each QRS."],
      ["V1","A small positive terminal notch overlaps the QRS. No separate P onset can be measured."]],
    findingsLabel:"Onset and comparison", findings:"Abrupt onset after an early atrial beat. Neither terminal notch was present in sinus rhythm. No resting delta wave.",
    questions:[{prompt:narrowPrompt, labels:["A concealed pathway is excluded","Typical AVNRT is favored but remains unconfirmed","The notch proves an extra ventricular beat"],answer:1,
      why:"Near-simultaneous atrial and ventricular activation can create a pseudo-S in II and pseudo-r′ in V1. A resting ECG without pre-excitation cannot exclude a retrograde-only pathway."}],
    limit:"The start of the P wave is obscured. The notches favor early atrial return but do not establish the mechanism. A definitive circuit label needs independent evidence.",
    refs:["svt","limits"],
  },
  {
    station:1, stage:1, name:"A change in cadence",
    samples:[["II","An inverted P starts seven small boxes after each QRS onset, ahead of the next QRS."],
      ["V1","A positive atrial wave starts at the corresponding time. Cycle length 440 ms."]],
    findingsLabel:"Onset and comparison", findings:"A longer recording shows the atrial rate gradually accelerating, then slowing. During transient 2:1 AV conduction the same atrial rhythm continues. The sinus P is upright in II.",
    questions:[{prompt:narrowPrompt, labels:["Atrial tachycardia is favored","An AV accessory connection must form the return limb","A long RP confirms atypical AVNRT"],answer:0,
      why:"The change in atrial shape, warm-up and continued atrial rhythm during block favor an atrial driver. A circuit requiring the ventricle cannot continue through a truly blocked ventricular beat."}],
    limit:"AVNRT can occasionally continue during block. Mapping would be needed to establish a focal source. The snippet shows steady 1:1 conduction between the reported transitions.",
    refs:["svt","long","ep"],
  },
  {
    station:1, stage:2, name:"A clear resting ECG",
    samples:[["II","Negative P waves start six small boxes after QRS onset. The next QRS starts four small boxes later."],
      ["V1","Atrial deflection at the same time. Cycle length 400 ms."]],
    findingsLabel:"Onset and comparison", findings:"Sudden onset. The resting ECG shows no delta wave. There is no recording of AV block, bundle-branch change or an EP study.",
    questions:[{prompt:narrowPrompt, labels:["Orthodromic AVRT is excluded","Atrial tachycardia is established","Atypical AVNRT, AVRT over a slow return pathway and atrial tachycardia remain possible"],answer:2,
      why:"RP exceeds PR. This can reflect slow retrograde activation or forward conduction from an atrial source. A retrograde-only pathway can leave the resting ECG unremarkable."},
      {prompt:"Which added observation would favor orthodromic AVRT over a free-wall pathway?",labels:["Measuring the same ventricular rate twice","Lengthening of both VA and tachycardia cycle length with ipsilateral bundle branch block, attributable to delayed return","A negative inferior P by itself"],answer:1,
       why:"If ventricular activation has to travel farther to reach a same-side pathway, both the measured return and the cycle can lengthen. Rate and P polarity alone cannot demonstrate that detour."}],
    limit:"A missing response does not exclude a decremental or septal pathway. Other long-RP mechanisms include nodofascicular or nodoventricular re-entry. An EP study would need to confirm the circuit.",
    refs:["long","ep","svt"],
  },
  {
    station:2, stage:0, name:"Two exceptions",
    samples:[["II","Predominantly broad regular beats. Y arrives early and looks narrow. Z has an intermediate shape."],
      ["V1","The same exceptions appear while P waves recur independently every 820 ms."]],
    findingsLabel:"12-lead findings", findings:commonWide+" Prior infarction. The ventricular rate exceeds the independent atrial rate. Y matches the narrow baseline QRS. Z combines baseline and tachycardia features. A P precedes each of these by 160 ms.",
    questions:[{prompt:"Which marker best illustrates full capture?",labels:["X","Y","Z"],answer:1,
       why:"Y is an early narrow complex matching sinus conduction. At Z the sinus impulse and the ventricular wavefront contribute together. Its intermediate shape suggests fusion."},
      {prompt:widePrompt,labels:["VT is strongly supported","Simple SVT with fixed bundle branch block","The pulse rules out VT"],answer:0,
       why:"Independent slower P waves plus capture and fusion strongly favor a ventricular rhythm. A fixed conduction delay does not explain that combination."}],
    limit:"A surface pattern cannot precisely localize the focus. Intermediate morphology in isolation can mislead.",
    refs:["svt","wide"],
  },
  {
    station:2, stage:1, name:"The old tracing",
    samples:[["II","All complexes have a similar wide contour. No clear independent P waves."],
      ["V1","A terminal positive deflection follows the initial rS pattern at X, Y and Z."]],
    findingsLabel:"12-lead findings", findings:commonWide+" A verified old ECG in sinus rhythm shows right bundle branch block. QRS morphology and axis match the current 12-lead. Atrial activity is unresolved and the patient is awake.",
    questions:[{prompt:"Which marker proves capture?",labels:["X","Y","Z","None"],answer:3,
       why:"All three match. There is no distinctly premature, narrower beat and no visible AV relationship to confirm capture."},
      {prompt:widePrompt,labels:["An awake patient excludes VT","A matching baseline supports SVT with pre-existing conduction delay, but VT remains possible","Every broad beat is fusion"],answer:1,
       why:"The old bundle pattern could persist during SVT. Some VTs resemble a pre-existing bundle pattern. Neither wakefulness nor the absence of visible dissociation excludes VT."}],
    limit:"Describe this as undifferentiated wide-complex tachycardia. A baseline match alone cannot clear it as benign.",
    refs:["svt","wide"],
  },
  {
    station:2, stage:2, name:"No fixed cycle",
    samples:[["II","Very fast, uneven RR intervals with changing QRS width and slurred upstrokes."],
      ["V1","Changing width in the same sequence, including a near-normal complex at Z."]],
    findingsLabel:"12-lead findings", findings:commonWide+" In sinus rhythm the PR was short with a delta wave. The current atrial electrogram shows disorganized rapid atrial activity. QRS widths at X, Y and Z measure 112, 168 and 92 ms.",
    questions:[{prompt:"Which selected beat shows the greatest broadening?",labels:["X","Y","Z"],answer:1,
       why:"Y has the broadest, most slurred onset of the three. A variable contribution from accessory and normal conduction can change the degree of pre-excitation."},
      {prompt:widePrompt,labels:["A regular antidromic circuit is proved","The only possibility is torsades","Suspect AF with pre-excitation"],answer:2,
       why:"An irregular response to disorganized atrial activation, variable fusion and prior pre-excitation together raise concern for pre-excited AF. A regular re-entry pattern is absent."}],
    limit:"Width variation alone cannot establish an accessory pathway. AF with aberrancy and polymorphic VT can also present as irregular wide tachycardia.",
    refs:["af","pathway","svt"],
  },
  ...([0,1,2] as const).map((stage):Case=>({
    station:3, stage, name:["After a pause","During chest pressure","A damaged recording"][stage],
    samples:[["Run · II",run],["Prior · II",[
      "Narrow complexes, T ends fourteen small boxes after QRS onset.",
      "Narrow complexes, T ends ten small boxes after QRS onset.",
      "Movement obscures each ST–T segment. No reliable endpoint.",
    ][stage]]],
    findingsLabel:"Before the run", findings:[
      baseline+" A later short–long–short sequence immediately preceded the episode. A QT-prolonging medication was recently added.",
      baseline+" No pause before onset. Chest pressure and new dynamic ischemic changes were reported separately.",
      "The clean ECG from last year was normal. The current automated QTc reads 540 ms, but all leads show motion through the T waves. A new QT-prolonging exposure is possible.",
    ][stage],
    questions:[{prompt:"How would you classify this episode?",labels:qtChoices,answer:stage,
      why:[
        "QT and QTc are both approximately 560 ms. Marked preceding QT prolongation and the pause sequence support torsades. These findings do not establish a genetic cause.",
        "QT and QTc are approximately 400 ms. The preceding QT is normal despite a twisting appearance. The history raises ischemic concern without proving the cause.",
        "The automated value cannot be checked against reliable T endpoints. An old normal tracing cannot rule out acquired prolongation today. The twisting run alone is insufficient.",
      ][stage]}],
    limit:qtLimit, refs:["als","qt"],
  })),
  {
    station:4, stage:0, name:"Follow the return",
    samples:[["II","Regular narrow tachycardia. Atrial deflections follow each QRS."]],
    findingsLabel:"Mapping report", findings:ladder+" The lab independently confirmed a circuit with antegrade AV nodal and His conduction. Each return requires a retrograde-only AV accessory pathway. Resting ECG shows no delta wave.",
    questions:[{prompt:"What explains this combination?",labels:["Antidromic AVRT","Orthodromic AVRT using a concealed pathway","A pathway is impossible without a delta wave"],answer:1,
      why:"In this report ventricular activation travels through the normal conduction system, and the accessory pathway carries the return. A retrograde-only pathway does not pre-excite the resting QRS."}],
    limit:"The interval diagram records order. Independent mapping supplies direction and necessity.",
    refs:["svt","ep"],
  },
  {
    station:4, stage:1, name:"An extra atrial signal?",
    samples:[["II","A late atrial deflection is closer to the next QRS than the preceding one."]],
    findingsLabel:"Ventricular entrainment", findings:ladder+" During confirmed entrainment the final ventricular stimuli occur at 0 and 400 ms. Two atrial activations follow the last stimulus at clock times 460 and 860 ms, then the first unpaced ventricular event at 1028 ms. Tracing back through the train confirms stable stimulus-to-atrium delay of 460 ms, one response per beat.",
    questions:[{prompt:"Which stimulus drove the atrial event at 460 ms?",labels:["The one at 400 ms","The one at 0 ms","Neither, because two atrial signals imply an atrial driver"],answer:1,
      why:"Subtract the measured delay. The earlier stimulus maps to 460 ms, and the last to 860 ms. Return delay exceeds the pacing interval. Counting atrial signals after the final stimulus creates a misleading apparent A–A–V sequence."},
      {prompt:"What does that response establish?",labels:["Atrial tachycardia is proved","Atypical AVNRT is proved","This apparent double response cannot by itself identify the circuit"],answer:2,
       why:"A delayed response from a prior paced beat can masquerade as an extra atrial beat. True double responses are also possible in other settings. Confirm linkage and test participation separately."}],
    limit:"The strip and ladder show unpaced tachycardia. The longer paced return in the report is a separate scripted observation, not a full simulation of entrainment.",
    refs:["ep","long"],
  },
  {
    station:4, stage:2, name:"An unexpected reset",
    samples:[["II","A long RP tachycardia with narrow QRS complexes during the displayed segment."]],
    findingsLabel:"EP maneuvers", findings:ladder+" A premature beat reproducibly resets the tachycardia. The lab verified His refractoriness, ventricular capture and absence of direct atrial capture. In a second maneuver the same AV node-dependent tachycardia persists unchanged through block to the ventricle, with ventricular dissociation.",
    questions:[{prompt:"What does the first maneuver support?",labels:["An accessory connection can reach the circuit","The ventricle must be essential","An atrial focus is established"],answer:0,
       why:"Resetting despite His refractoriness supports an additional route into the circuit. Access does not establish necessity."},
      {prompt:"Which model can also explain the second maneuver?",labels:["Orthodromic AVRT requiring ventricular myocardium","Atypical AVNRT with a bystander nodofascicular or nodoventricular connection","A purely ventricular driver"],answer:1,
       why:"The tachycardia continues when the ventricles dissociate. A bystander connection can admit an impulse to a nodal circuit without forming a required limb. A ventricular-dependent model would fail this test."}],
    limit:"This is a compatibility judgment. Neither the precise insertion nor an ablation target follows from these observations. The lab established nodal dependence independently.",
    refs:["ep","bystander"],
  },
  {
    station:5, stage:0, name:"Early or late?",
    samples:[["A · II","X is a narrow beat 480 ms after the prior QRS followed by an inverted P. After a later pause, narrow beats begin at Y every 1.2 seconds."],
      ["B · II","The same initial sinus cadence, then late broad complexes beginning at Z every two seconds."]],
    findingsLabel:"Two separate recordings", findings:"The initial sinus cycle is 800 ms. Atrial recordings show no preceding activation at X, Y or Z. At X, a His deflection precedes ventricular activation and the atrium follows. At Y the His signal still leads. At Z the first ventricular deflection precedes His activation. No pacing.",
    questions:[{prompt:"Which beat arrived early?",labels:["X","Y","Z"],answer:0,
      why:"X follows the previous QRS by 480 ms. Its unchanged narrow shape, early His activation and subsequent atrial activation favor a premature junctional beat over a low atrial beat."},
      {prompt:"Which interpretation fits the delayed sequences?",labels:["Y and Z are both premature","Junctional escape at Y and ventricular escape at Z","Ventricular escape at Y and conducted PACs at Z"],answer:1,
       why:"Both begin after missed expected beats. Narrow Y recurs at 50/min with His activation first. Broad Z recurs at 30/min with ventricular activation first. Escape describes delayed rescue activity."}],
    limit:"An isolated wide late beat can also be a supraventricular escape with aberrancy. The additional timing report matters.",
    refs:["pjc","junction","escape","brady"],
  },
  {
    station:5, stage:1, name:"A wide interruption",
    samples:[["II","Irregular rhythm without recurring P waves. Two broad complexes interrupt mostly narrow beats."],
      ["V1","Initial r is retained. Each broad beat has terminal R′ following a deep S."]],
    findingsLabel:"Verified AF · 12-lead review", findings:"Using QRS onsets, X follows intervals of 1040 then 400 ms. Y follows 1120 then 440 ms. Z follows 640 then 720 ms. Broad beats share the initial vector of the narrow complexes and have a wide terminal S in I and V6. There is no consistent compensatory pause or evidence of pre-excitation.",
    questions:[{prompt:"Which markers complete a long–short sequence?",labels:["X and Z","X and Y","Y and Z"],answer:1,
      why:"The shorter interval ends at X and Y. Each follows a longer recovery cycle. Z retains the narrow contour."},
      {prompt:"Which explanation is favored?",labels:["Every broad beat in AF must be a PVC","A regular ventricular tachycardia is established","Ashman-type aberrant conduction"],answer:2,
       why:"A long preceding cycle can prolong bundle refractoriness. The subsequent early conducted impulse can show right bundle delay. The repeated association, changing coupling and preserved initial vector favor aberrancy."}],
    limit:"Long–short timing alone cannot exclude ventricular ectopy. Review the entire recording and additional channels before assigning origin.",
    refs:["ashman","ashmanReview","af"],
  },
  {
    station:5, stage:2, name:"The rhythm at near-syncope",
    samples:[["II","An irregular rapid rhythm without stable P waves ends. A quiet interval separates X from Y. Upright P waves then precede slow narrow beats."],
      ["V1","The same gap appears in V1. There are no atrial deflections marching through it."]],
    findingsLabel:"Ambulatory report", findings:"Awake adult. Two separate near-faints coincide with the end of verified AF and delayed sinus recovery. X is the last QRS during AF at 3.04 seconds. Y is the next QRS at 6.64 seconds. A separate atrial channel confirms 3.6 seconds from the final atrial activation to the first sinus P. Medication, electrolyte and thyroid review identifies no reversible explanation.",
    questions:[{prompt:"Which interval is the ventricular gap?",labels:["X to Y · 3.6 s","Y to Z · 3.6 s","X to Y · 1.32 s"],answer:0,
      why:"X and Y are 3600 ms apart. Subsequent sinus cycles span 1320 ms, about 45/min. Here the atrial report separately establishes delayed atrial recovery."},
      {prompt:"Which conclusion fits the complete record?",labels:["A pause of this length alone establishes a pacing indication","The symptom-linked sequence supports tachycardia–bradycardia syndrome","P waves continue through high-grade AV block"],answer:1,
       why:"Repeated symptoms accompany atrial tachyarrhythmia termination, a pause and sinus bradycardia. Absence of continuing atrial activity argues against simple AV conduction failure during the pause."}],
    limit:"A ventricular gap alone is insufficient. Review symptoms and reversible causes. Surface recordings cannot reliably distinguish absent sinus discharge from failed exit or decide permanent pacing by duration alone.",
    refs:["brady","snd"],
  },
  {
    station:6, stage:0, name:"The terminal vector",
    samples:[["V1","Small initial r, deep S and broad terminal R′."],["V6","Narrow initial q, dominant R and broad terminal S."]],
    findingsLabel:"Sinus ECG", findings:"Measured QRS 144 ms. V2 also has a broad terminal R′, and I has a broad terminal S. Frontal axis +40°. The prior ECG at a similar rate showed QRS 92 ms with no terminal R′. Placement is verified. No pacing or delta wave.",
    questions:[{prompt:"Which morphology fits the comparison?",labels:["Complete left bundle branch block","Complete right bundle branch block","Narrow normal variant"],answer:1,
       why:"Delayed rightward terminal activation produces a late positive deflection in V1 and a broad terminal S laterally. The measured width is well beyond the adult complete-block boundary."}],
    limit:"A positive terminal deflection alone is insufficient. The change from baseline does not establish the cause or onset time.",
    refs:["conduction","rbbb"],
  },
  {
    station:6, stage:1, name:"A long PR interval",
    samples:[["V1","Broad rSR′ after each P wave."],["V6","A broad terminal S follows each R. Every P conducts."]],
    findingsLabel:"12-lead report", findings:"PR 248 ms. QRS 144 ms. Frontal axis −65°. The initial and middle vectors produce small q then tall R in I and aVL, rS inferiorly and delayed R peak at 56 ms in aVL. There is a wide terminal S in I. Placement is verified. No prior inferior infarction, ventricular hypertrophy, pacing or pre-excitation is identified.",
    questions:[{prompt:"What accompanies the right bundle pattern?",labels:["Left posterior fascicular block","Isolated normal axis","Left anterior fascicular block"],answer:2,
      why:"The superior leftward axis, high lateral qR forces, deep inferior S waves and late aVL peak favor left anterior fascicular delay. Together with right bundle block this is a bifascicular pattern."},
      {prompt:"What does the long PR add?",labels:["First-degree AV delay without reliable localization","Proof the remaining fascicle is blocked","Proof of AV dissociation"],answer:0,
       why:"One-to-one conduction persists. The delay may be in the AV node. A long PR cannot identify a third diseased fascicle."}],
    limit:"Describe the observed conduction patterns separately. A His recording could localize the delay if needed. Axis alone cannot establish fascicular block.",
    refs:["conduction","brady","lafb","tri"],
  },
  {
    station:6, stage:2, name:"The opposite pattern",
    samples:[["A · V1","Conducted sinus beats have a terminal positive R′."],["B · V1","A second recording at the same rate shows deep broad negative QS complexes."]],
    findingsLabel:"Serial 12-lead review", findings:"An adult with syncope. ECG A shows QRS 144 ms, rSR′ in V1–V2 and broad terminal S in I and V6. ECG B shows QRS 168 ms, QS in V1 and broad notched R waves without initial q in I and V6. Switching recurs at a stable sinus rate and PR. Recording error, ectopy, pacing and pre-excitation are excluded.",
    questions:[{prompt:"How does ventricular conduction change?",labels:["Both ECGs show isolated RBBB","Right then left bundle branch block","Alternating sinus arrest and junctional escape"],answer:1,
      why:"The delayed rightward terminal vector in A gives way to broad leftward activation in B. Both tracings show conducted sinus beats."},
      {prompt:"What concern follows from this verified alternation?",labels:["Severe disease below the AV node with risk of complete block","The normal PR excludes significant conduction disease","Complete AV block is already present throughout"],answer:0,
       why:"Alternating bundle patterns implicate both conduction systems beneath the AV node. A normal PR during conducted beats does not exclude serious distal disease."}],
    limit:"Alternating bundle branch block is evidence for extensive conduction disease. Current 1:1 conduction does not demonstrate complete AV block. Avoid using the term trifascicular block for PR prolongation alone.",
    refs:["brady","conduction","tri"],
  },
  {
    station:7, stage:0, name:"Two ECGs from one adult",
    samples:[["Rest · II","Short PR, slurred initial QRS and broad complexes."],["Symptoms · II","Abrupt regular narrow tachycardia with a negative atrial deflection following each QRS."]],
    findingsLabel:"Independent EP evidence", findings:"Sinus PR 100 ms, QRS 144 ms with a delta wave on the full baseline ECG. The narrow episode reproduced palpitations. Mapping established forward conduction via the AV node and required retrograde conduction over the same AV accessory pathway that pre-excited sinus beats.",
    questions:[{prompt:"What did the resting tracing establish by itself?",labels:["Manifest pre-excitation pattern","A symptomatic syndrome","Retrograde-only accessory conduction"],answer:0,
      why:"A short PR, delta wave and widened QRS support antegrade pathway conduction. Symptoms cannot be inferred from that waveform."},
      {prompt:"What does the complete record support?",labels:["A concealed pathway incapable of antegrade conduction","WPW syndrome with orthodromic AVRT","Antidromic AVRT"],answer:1,
       why:"Documented symptomatic pathway-mediated tachycardia accompanies manifest pre-excitation. Forward AV nodal conduction with return over the pathway is orthodromic."}],
    limit:"The two recordings show separate times. The resting delta wave alone does not identify the mechanism during symptoms.",
    refs:["svt","af"],
  },
  {
    station:7, stage:1, name:"A slowly returning impulse",
    samples:[["II","Inverted P begins 300 ms after QRS onset and 160 ms before the next QRS."],["V1","The same late atrial deflection repeats with a 460 ms cycle."]],
    findingsLabel:"Mapping report", findings:"Resting ECG shows no delta. A nearly incessant episode is recorded. Mapping independently establishes AV nodal forward conduction, obligatory atrial and ventricular participation, and return through a retrograde-only AV pathway near the coronary sinus ostium. Return time lengthens as pacing accelerates.",
    questions:[{prompt:"Which differential remains before the mapping report?",labels:["Only focal atrial tachycardia","Only atypical AVNRT","Atrial tachycardia, atypical AVNRT and slowly conducting pathway-mediated re-entry"],answer:2,
      why:"Long RP is a timing description. A forward atrial impulse and slow retrograde return can produce the same relationship."},
      {prompt:"Which mechanism fits the mapped circuit?",labels:["PJRT, a form of orthodromic AVRT with a slow decremental return pathway","Atypical AVNRT with a pathway that is only a bystander","A focal atrial driver independent of the ventricular response"],answer:0,
       why:"The report establishes that the AV accessory pathway is essential and slows at faster rates. Both atrium and ventricle are required. These facts support permanent junctional reciprocating tachycardia."}],
    limit:"PJRT names a specific form of AVRT. Neither pathway location nor participation can be inferred from P polarity alone. A bystander connection can also reset AVNRT.",
    refs:["long","ep","pjrt"],
  },
  {
    station:7, stage:2, name:"An unchanged P wave",
    samples:[["II","Stable sinus-like upright P waves switch abruptly from a cycle of 800 ms to 440 ms, then return abruptly."],["V1","The timing changes match II, with the same atrial shape before and during the rapid segment."]],
    findingsLabel:"EP confirmation", findings:"At rest, sudden palpitations coincide with the rapid segment. Atrial stimulation reproducibly starts and terminates it. Activation proceeds high-to-low like sinus rhythm. Independent entrainment and mapping confirm a reentrant circuit involving the sinoatrial node region and exclude AV nodal re-entry and a separate nearby focal atrial source.",
    questions:[{prompt:"Which observation argues against ordinary physiologic acceleration?",labels:["The abrupt rate changes at rest","An upright P wave by itself","A narrow QRS by itself"],answer:0,
      why:"A sudden switch in cycle length with abrupt termination raises concern for paroxysmal tachycardia. Sinus-like P waves can also arise from a nearby atrial source."},
      {prompt:"Which label is supported by the independent EP report?",labels:["Physiologic sinus tachycardia","AVNRT","Sinoatrial nodal reentrant tachycardia"],answer:2,
       why:"In this model the separate study establishes re-entry in the sinus node region. A similar activation sequence by itself would be insufficient to separate a nearby focal atrial tachycardia."}],
    limit:"The surface ECG suggests a differential only. The broad region is supplied independently. The strip cannot define a microscopic circuit or ablation target.",
    refs:["svt","sanrt","entrain"],
  },
];

/** Remove the baseline, history and their identifying hints together. */
export const runOnly: Case = {
  station:3, stage:2, name:"Isolated recording",
  samples:[["Run · II",run]], findingsLabel:"Blinded review",
  findings:"A multi-lead review established polymorphic VT. You have no pre-event ECG, reliable QT measurement or history.",
  questions:[{prompt:"What can the run alone establish?",labels:qtChoices,answer:2,
    why:"Polarity and amplitude change on this strip. Neither feature measures repolarization between episodes. The same drawing is compatible with different QT histories."}],
  limit:qtLimit,refs:["als"],
};
