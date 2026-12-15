/** Draft: awaiting clinical review. Fictional adults only. See LEAD_II_AXIS.md
 * for definition choices, study populations and limitations, 2026-12-14. */
export const axisSources = {
  axis:["LITFL · Frontal axis","https://litfl.com/ecg-axis-interpretation/"],
  conduction:["ACC/AHA/HRS · 2018 Table 3","https://doi.org/10.1161/CIR.0000000000000628"],
  posterior:["LPFB · 2018 review","https://pmc.ncbi.nlm.nih.gov/articles/PMC6302819/"],
  low:["LITFL · Low voltage","https://litfl.com/low-qrs-voltage-ecg-library/"],
  voltage:["Low voltage definitions · 2024","https://pmc.ncbi.nlm.nih.gov/articles/PMC11207195/"],
  lvh:["LITFL · LVH criteria","https://litfl.com/ecg-criteria-for-left-ventricular-hypertrophy/"],
  study:["Hypertensive adults · 2020","https://pmc.ncbi.nlm.nih.gov/articles/PMC7462184/"],
} as const;
export const voltageRules = {limbBelow:5,chestBelow:10,sokolowAtLeast:35};
export const axisGame = {angleAllowance:15,mmAllowance:1,angleStep:5,firstMs:20,secondMs:60,qrsMs:100};
export type Pair = [number,number];
export type AxisCase = {
  key:string;kind:"direction"|"span"|"sum";example?:boolean;transfer?:boolean;
  limbs?:[Pair,Pair];chest?:Pair[];focus?:"limb"|"chest";
  report:string;choices:string[];supported?:string;why:string;limit:string;
};
const left = "Leftward axis with an anterior fascicular pattern";
const right = "Rightward axis. A posterior fascicular cause remains uncertain.";
const normal = "Within the adult reference sector";
const extreme = "Extreme axis";
const low = ["Limb only","Chest only","Both groups","Neither group"];
const lvh = ["Voltage threshold reached","Below threshold","Anatomic LVH proven"];
const load = "Right ventricular pressure overload is documented. A narrow QRS and qR inferiorly do not establish isolated left posterior fascicular block (LPFB).";
const limit = "Voltage alone cannot confirm or exclude anatomic hypertrophy. Compare repolarization, clinical context and cardiac imaging.";
const cause = "Low amplitude has several causes. Check gain, contacts and prior ECGs. This exercise cannot diagnose effusion, tamponade or infiltration.";
export const axisCases:AxisCase[] = [
  {key:"a1",kind:"direction",example:true,limbs:[[-1,6],[-1,11]],report:"Compare I, II and aVF, then find the most balanced deflection.",
   choices:[normal,left,extreme],supported:normal,
   why:"I, II and aVF are positive overall. The tiny opposing deflections in aVL balance, placing the vector perpendicular to aVL. Positive II selects +60° over −120°.",limit:"A balanced lead alone gives two possible directions."},
  {key:"a2",kind:"direction",limbs:[[1,-6],[-1,6]],report:"Echo shows right ventricular pressure overload. A prior ECG is unavailable.",
   choices:[left,right,"Proven isolated LPFB"],supported:right,why:"I is negative and aVF positive. III has the strongest positive deflection. The rS in I and aVL with inferior qR resembles a posterior fascicular pattern.",limit:load},
  {key:"a3",kind:"direction",limbs:[[-1,6],[1,-6]],report:"QRS duration 100 ms. The aVL R peak occurs 60 ms after QRS onset. Prior records show no inferior infarct or LV hypertrophy.",
   choices:[normal,"Rightward axis",left],supported:left,why:"Negative II supports a direction left of −30°. Look for qR in I and aVL, late R peak in aVL and rS in the inferior leads. This supports a left anterior fascicular block pattern.",limit:"Review prior tracings, infarction and hypertrophy before attributing a conduction lesion. The axis alone is insufficient."},
  {key:"a4",kind:"direction",limbs:[[-1,12],[-0.5,3.5]],report:"Resolve the quadrant using II. One negative augmented lead can be misleading.",
   choices:[normal,left,extreme],supported:normal,why:"I is positive and aVF negative, but II remains positive. This fits the sector between −30° and 0°.",limit:"The quadrant alone overcalls left axis deviation here."},
  {key:"a5",kind:"direction",transfer:true,limbs:[[1,-6],[1,-11]],report:"One limb channel is nearly flat. Compare all six before committing.",
   choices:[right,extreme,normal],supported:extreme,why:"I and aVF are both negative. A balanced aVL again offers two perpendicular options, but the sign of II now selects −120°.",limit:"Recheck placement and context. This direction alone cannot diagnose ventricular tachycardia."},
  {key:"v1",kind:"span",example:true,focus:"limb",limbs:[[1,-1],[2,-2]],chest:[[2,-9],[3,-8],[5,-6],[8,-4],[9,-2],[8,-1]],
   report:"Review both groups. Each tracing uses standard gain.",choices:low,why:"The largest limb span is II, from −2 to +2 mm. At least one chest span exceeds the chest cutoff. Use the largest peak-to-peak span in each group.",limit:cause},
  {key:"v2",kind:"span",focus:"chest",limbs:[[-1,5],[-1,8]],chest:[[1,-5],[2,-5],[3,-5],[6,-2],[7,-2],[6,-1]],
   report:"Repeat acquisition confirms the amplitudes. The patient is stable.",choices:low,why:"Every chest span is under the chest cutoff. Lead II alone is enough to disqualify the limb group.",limit:cause},
  {key:"v3",kind:"span",transfer:true,focus:"limb",limbs:[[1,-1],[2,-3]],chest:[[1,-8],[2,-8],[4,-5],[5,-4],[7,-2],[6,-2]],
   report:"The laboratory uses strict less-than thresholds for both groups.",choices:low,why:"II reaches exactly 5 mm and V2 exactly 10 mm. Neither group is entirely below its threshold. A nearly balanced QRS can still have significant amplitude.",limit:cause},
  {key:"h1",kind:"sum",example:true,chest:[[2,-18],[20,-2],[16,-1]],choices:lvh,report:"Adult with longstanding hypertension. Lateral T waves are inverted. Echo is pending.",
   why:"Take the depth of S in V1 and the larger lateral R, here V5. The S below the V5 baseline does not enter this sum.",limit},
  {key:"h2",kind:"sum",chest:[[2,-14],[16,-3],[18,-2]],choices:lvh,report:"An adult has elevated blood pressure. No lateral ST or T abnormalities are reported.",
   why:"V6 has the taller R. Adding both lateral leads would double count the same part of the rule.",limit},
  {key:"h3",kind:"sum",transfer:true,chest:[[3,-16],[17,-2],[19,-1]],choices:lvh,report:"An athletic adult has a normal indexed LV mass on echocardiography and no repolarization changes.",
   why:"The V1 depth plus the V6 height lands on the inclusive threshold. The imaging result illustrates why voltage and anatomy can disagree.",limit},
];
