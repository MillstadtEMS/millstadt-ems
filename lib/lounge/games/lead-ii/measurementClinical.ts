/**
 * Adult practice only • Draft: awaiting clinical review • 2026-12-14
 * Numeric timings below define fictional paper, not diagnostic cutoffs.
 * Detailed rationale and source population notes in docs/LEAD_II_MEASUREMENT.md.
 */
export const paperSources = {
  conduction:["ACC/AHA/HRS 2018 · Table 3","https://doi.org/10.1161/CIR.0000000000000628"],
  escPacing:["ESC 2021 · §5.2.1.3","https://academic.oup.com/eurheartj/article/42/35/3427/6358547"],
  pauses:["Review of ECG pauses · 2017, Figs 3–7","https://pmc.ncbi.nlm.nih.gov/articles/PMC5642031/"],
  pac:["LITFL · Atrial ectopy","https://litfl.com/premature-atrial-complex-pac/"],
  pvc:["LITFL · Ventricular ectopy","https://litfl.com/premature-ventricular-complex-pvc-ecg-library/"],
  blocked:["Blocked atrial ectopy · 2025 case report","https://pmc.ncbi.nlm.nih.gov/articles/PMC12640588/"],
  sa:["LITFL · SA exit block","https://litfl.com/sinoatrial-exit-block-ecg-library/"],
  ratio:["LITFL · Fixed ratios","https://litfl.com/av-block-2nd-degree-fixed-ratio-blocks/"],
  qt:["ESC · QT measurement, Fig 1","https://www.escardio.org/communities/councils/genomics/scientific-documents-and-publications/cardiogenomics-insights/volume-9/how-to-measure-the-qt-interval/"],
  intervals:["Rotterdam Study · ECG parameters","https://pmc.ncbi.nlm.nih.gov/articles/PMC10299895/"],
  correction:["QT dynamics · Steady-state formulae","https://pmc.ncbi.nlm.nih.gov/articles/PMC1431595/"],
} as const;
export type PaperSource = keyof typeof paperSources;

// Fridericia for stable regular examples only. QT in ms and RR in seconds.
export const fridericia = (qtMs:number, rrMs:number) =>
  qtMs > 0 && rrMs > 0 ? Math.round(qtMs / Math.cbrt(rrMs / 1000)) : undefined;

// Deliberately separate from any normal range. These are game tolerances.
export const paperTolerance = { peak:40, fiducial:20, interval:20, rate:3, step:10 } as const;

export type WaveSet = {
  p?:number; inverted?:boolean; q?:number; wide?:boolean; u?:boolean;
  width:number; qt:number;
};
export type Problem = {
  id:string; exercise:"detect"|"caliper"|"march"; stage:"Example"|"Practice"|"Transfer";
  beats:WaveSet[]; report:string; why:string; limit:string; sources:PaperSource[];
  options?:string[]; conclusion?:string; gap?:[number,number]; drift?:boolean;
};

// All times in milliseconds. Missing P or QRS means no such deflection
// is depicted. These shapes illustrate appearances in a single channel.
export const paperModel = {
  pPeak:50, pDuration:100, rPeak:40, broadPeak:60, tWidth:160,
  uAfterT:60, uWidth:80, sampleMs:2, margin:240, baselineWander:0.013,
  amplitude:{p:0.18,inverted:-0.21,q:-0.15,r:1.06,s:-0.26,t:0.34,u:0.09},
};
function sinus(p:number, pr=160, width=80, qt=380, u=false):WaveSet {
  return {p,q:p+pr,width,qt,u};
}
const atrium = (p:number,inverted=false):WaveSet => ({p,inverted,width:0,qt:0});
const regular = (...starts:number[]) => starts.map(p=>sinus(p));
const ectopic = (p:number) => ({...sinus(p,160,80,340),inverted:true});
const conducted = "Early P with a conducted QRS and an incomplete compensatory pause";
const ventricular = "Early broad QRS with a full compensatory pause";
const nonconducted = "Early abnormal P without a following QRS";
const early = [conducted,ventricular,nonconducted];
const block = "On-time P waves with fixed 2:1 conduction. Mobitz subtype uncertain.";
const high = "On-time P waves with 3:1 conduction. High-grade pattern.";
const pause = "Atrial gap off the expected schedule. Sinus pause pattern.";
const sa = "Atrial gap of a whole number of cycles. SA exit block is possible.";
const lost = "Signal is missing. The mechanism cannot be assessed.";
const saLimit = "Only atrial activation is visible. A single gap at twice the cycle length suggests SA exit block but cannot prove failed impulse transmission.";
const ratioLimit = "Adjacent conducted beats are needed to examine PR behavior. Width alone cannot locate the block or establish the Mobitz subtype.";
const stableLimit = "These measurements describe one lead at a steady rate. Confirm across leads and beats before drawing conclusions. No QT risk threshold is graded.";

function caliper(id:string,stage:Problem["stage"],rr:number,pr:number,qrs:number,qt:number,why:string,u=false):Problem {
  return {id,stage,exercise:"caliper",beats:[0,1,2].map(n=>sinus(200+n*rr,pr,qrs,qt,u)),
    report:"Three consecutive, identical cycles at a stable rate. Use the first two R peaks for rate and the second beat for all other measurements.",
    why,limit:stableLimit,sources:["intervals","qt","correction"]};
}

export const paperProblems:Problem[] = [
  {
    id:"d1",exercise:"detect",stage:"Example",
    beats:[...regular(200,1200,2200),ectopic(2880),...regular(3960,4960)],
    report:"Lead II shows a steady rhythm before an unexpected deflection. Compare the small waves before the tall spikes.",
    conclusion:conducted,options:early,
    why:"The first P is the small upright wave. The first R is the tall spike. After three regular beats a downward P appears 680 ms into a 1,000 ms cycle. A similar narrow QRS follows. The two surrounding sinus R peaks span 1,760 ms, less than two cycles. This favors a conducted premature atrial complex (PAC) with sinus resetting.",
    limit:"A shortened return interval alone cannot identify the site of origin. Look for the changed P and its timing.",
    sources:["pac","pauses"],
  },{
    id:"d2",exercise:"detect",stage:"Practice",
    beats:[...regular(200,1000,1800),{q:2480,wide:true,width:160,qt:440},...regular(3400,4200)],
    report:"A simulated intracardiac atrial channel detects no early atrial signal before the unusual complex. Compare the R peaks on either side.",
    conclusion:ventricular,options:[nonconducted,conducted,ventricular],
    why:"A broad, differently shaped complex arrives early. The T wave points the other way. The enclosing sinus R peaks are 1,600 ms apart, twice the baseline 800 ms. No early P was detected. This favors a premature ventricular complex (PVC).",
    limit:"No separate P is visible at the expected sinus time within the wide beat. A full pause is supportive, and some PVCs lack one. An aberrantly conducted PAC can also be wide.",
    sources:["pvc","pac","pauses"],
  },{
    id:"d3",exercise:"detect",stage:"Practice",
    beats:[...regular(200,1120,2040),ectopic(2660),...regular(3660,4580)],
    report:"A small amount of baseline wander is present. Compare atrial polarity before and after the change.",drift:true,
    conclusion:conducted,options:[ventricular,conducted,nonconducted],
    why:"The downward P comes after 620 ms instead of 920 ms. The narrow QRS follows at the usual delay, arguing against a blocked PAC. The surrounding sinus R peaks span 1,620 ms, short of two baseline cycles.",
    limit:"This favors a conducted atrial premature beat. The exact ectopic focus is unknown.",
    sources:["pac","pauses"],
  },{
    id:"d4",exercise:"detect",stage:"Transfer",
    beats:[...regular(200,1200,2200),atrium(2760,true),...regular(3820,4820)],
    report:"A second channel confirms a distinct atrial deflection just after the third T wave. Trace the signal through the long R–R interval.",
    conclusion:nonconducted,options:[nonconducted,ventricular,conducted],
    why:"A different P appears after 560 ms instead of 1,000 ms. There is no associated QRS, wide or narrow. A blocked PAC explains the apparent pause. An on-time sinus impulse missing its QRS would suggest a different problem.",
    limit:"Real early P waves may distort a T wave. Check another lead before assuming atrial silence.",
    sources:["pac","blocked","pauses"],
  },
  caliper("c1","Example",800,160,80,360,
    "Count four large boxes between the first two R peaks. Divide 60,000 by 800 ms to get 75 beats/min. On beat two count four small boxes to QRS onset, two across the QRS and nine from QRS onset to T end."),
  caliper("c2","Practice",1000,200,100,420,
    "Start PR at the first upward movement of the P wave. Stop before the first small negative Q wave. Starting at the R peak overestimates PR and shortens both QRS and QT."),
  caliper("c3","Practice",680,140,80,340,
    "This shorter cycle makes the corrected QT longer than the raw QT. Enter R–R in seconds for the cube root. Using milliseconds there makes the result ten times too small."),
  caliper("c4","Transfer",960,220,100,400,
    "A small, separate U wave follows a flat segment. Including that bump extends QT beyond the T wave. Compare all three beats to verify the separation.",true),
  {
    id:"m1",exercise:"march",stage:"Example",
    beats:regular(200,1000,1800,3400,4200,5000),
    report:"The other leads show no visible atrial deflection in the gap. See where the projected ticks fall.",
    conclusion:sa,options:[pause,sa,block,nonconducted],
    why:"P peaks repeat every 800 ms. The fourth tick at 2,650 ms has neither a P nor a QRS. The next P lands on the fifth tick after a 1,600 ms gap. With no intervening P, this differs from an AV block pattern.",
    limit:saLimit,sources:["sa","pauses","conduction"],
  },{
    id:"m2",exercise:"march",stage:"Practice",
    beats:[...regular(200,1100,2000),atrium(2580,true),...regular(3580,4480)],
    report:"The other leads confirm that the small inverted wave after the third T is atrial.",
    conclusion:nonconducted,options:[block,nonconducted,pause,sa],
    why:"The P changes shape and comes after 580 ms, well before the expected 900 ms. No ventricular complex follows it. A blocked PAC mimics a pause. In fixed AV block the nonconducted P waves would remain on schedule.",
    limit:"Atrial activity hidden within a T wave may require other leads. This tracing cannot localize conduction failure.",
    sources:["pac","blocked","conduction"],
  },{
    id:"m3",exercise:"march",stage:"Practice",beats:regular(200,1200,2200,5600,6600),
    report:"Simultaneous clean leads show no visible atrial deflection during the gap. The baseline P morphology returns.",
    conclusion:pause,options:[nonconducted,sa,pause,block],
    why:"P peaks were 1,000 ms apart. No P crosses the gap, and the next P returns after 3,400 ms. That exceeds 3 seconds and falls off the original schedule. An exact multiple would fit classic type II exit block better.",
    limit:"A sinus pause pattern cannot prove sinus node disease or the mechanism of the pause. Review symptoms, drugs and other causes.",
    sources:["conduction","sa","pauses"],
  },{
    id:"m4",exercise:"march",stage:"Practice",beats:regular(200,1080,1960,3720,4600,5480),
    report:"Additional leads show no P in the gap. Baseline timing resumes afterward.",
    conclusion:sa,options:[sa,pause,block,nonconducted],
    why:"The interval from the third to the fourth visible P is 1,760 ms, exactly two 880 ms cycles. The next P appears on schedule. AV block would leave atrial activity at the skipped cycle.",
    limit:saLimit,sources:["sa","pauses","conduction"],
  },{
    id:"m5",exercise:"march",stage:"Transfer",
    beats:Array.from({length:8},(_,n)=>n%2===0?sinus(200+n*800):atrium(200+n*800)),
    report:"A longer recording confirms the same P morphology, repeated conduction at a fixed PR and no independent ventricular rhythm.",
    conclusion:block,options:[high,"Definite Mobitz II based on a constant PR",block,nonconducted],
    why:"P peaks are 800 ms apart. Every second P conducts. The other P waves are on time, unlike early atrial ectopy. No two consecutive P waves conduct, so there is no PR sequence to subtype.",
    limit:ratioLimit,sources:["conduction","escPacing","ratio","pac"],
  },{
    id:"m6",exercise:"march",stage:"Transfer",
    beats:Array.from({length:10},(_,n)=>n%3===0?sinus(200+n*680):atrium(200+n*680)),
    report:"A longer recording confirms that each ventricular complex is conducted from a P at the same PR. There are no independent escape complexes.",
    conclusion:high,options:[block,"No AV conduction",nonconducted,high],
    why:"P peaks continue every 680 ms. Two consecutive P waves fail to conduct between conducted beats. The R–R interval is three P–P cycles, supporting high-grade AV block with 3:1 conduction.",
    limit:ratioLimit,sources:["conduction","escPacing","ratio"],
  },{
    id:"m7",exercise:"march",stage:"Transfer",
    beats:regular(200,1000,1800,3400,4200,5000),gap:[2360,3180],
    report:"All channels lose signal during the shaded segment. The recording before and after is intact.",
    conclusion:lost,options:[sa,lost,block,nonconducted],
    why:"The visible P peaks around the dropout span two cycles. The crucial fourth tick is inside the missing signal. A P, a QRS or neither could have occurred.",
    limit:"A signal gap is missing evidence. Reacquire the trace before labeling a pause or a conduction disturbance.",
    sources:["pauses","sa","conduction"],
  },
];
