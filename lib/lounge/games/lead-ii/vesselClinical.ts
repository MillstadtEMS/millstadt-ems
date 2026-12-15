// Evidence review 2026-12-14. Draft: awaiting clinical review.
// Original adult simulations. No patient recordings, treatment decisions or
// angiographic findings are inferred by the signal generator. Units: ms, mm.
export const VESSEL_HZ = 500;
export const VESSEL_DURATION = 8;
export const VESSEL_FIRST_QRS = 280;
export type Supplement = "V7" | "V8" | "V9" | "V3R" | "V4R" | "V5R" | "V6R";
type Basis = [number,number,number,number,number,number,number,number]; // I II V1 V2 V3 V4 V5 V6
export type VesselSignal = {
  rr:number;
  pr:number;
  width:number;
  voltage:[number,number,number]; // relative depolarization amplitudes I, II, chest
  j:Basis;
  t:Basis;
  shape?:"mirror" | "slow transition" | "upslope" | "concave";
  extra?:Partial<Record<Supplement,number>>;
};
type Source = [string,string];
export type VesselCase = {
  id:string; title:string; phase:"Worked example"|"Practice"|"Transfer";
  context:string; observations:string; signal:VesselSignal;
  territories:string[]; vessels:string[];
  territory:number; vessel:number;
  territoryWhy:string; vesselWhy:string;
  territoryErrors:string[]; vesselErrors:string[];
  limit:string; angiogram:string; sources:Source[];
};

const lit = (name:string,slug:string):Source=>["LITFL · "+name,"https://litfl.com/"+slug+"/"];
const study = (name:string,id:number):Source=>[name,"https://pubmed.ncbi.nlm.nih.gov/"+id+"/"];
const udmi:Source=["Fifth Universal Definition of MI · Table 5 and acute ischemia patterns","https://doi.org/10.1093/eurheartj/ehag101"];
const supplemental:Source=["Fourth Universal Definition · supplemental leads, §28","https://doi.org/10.1161/CIR.0000000000000617"];
const chest:Source=["ACC · acute chest pain pathway, Table 1","https://pmc.ncbi.nlm.nih.gov/articles/PMC10691881/"];
const inferior=lit("Inferior STEMI","inferior-stemi-ecg-library");
const posterior=lit("Posterior MI","posterior-myocardial-infarction-ecg-library");
const right=lit("RV infarction","right-ventricular-infarction-ecg-library");
const anterior=lit("Anterior MI","anterior-myocardial-infarction-ecg-library");
const lateral=lit("Lateral STEMI","lateral-stemi-ecg-library");
const high=lit("High lateral STEMI","high-lateral-stemi-ecg-library");
const dominance:Source=["Coronary dominance · anatomy","https://www.ncbi.nlm.nih.gov/books/NBK537207/"];
const inferiorMeta=study("Inferior culprit prediction · meta-analysis",36317727);
const occlusion=study("18 leads during coronary balloon occlusion",16777513);
const anatomy=study("ECG territory compared with cardiac MRI",22188884);
const septum=study("Limitations of the anteroseptal label",21247545);

const rca="Right coronary (RCA)";
const lad="Left anterior descending (LAD)";
const lcx="Left circumflex (LCx)";
const d1="First diagonal of LAD (D1)";
const om="Obtuse marginal of LCx (OM)";
const noLAD="The main changes spare the anterior chest leads that would favor the LAD.";
const noD1="A diagonal branch usually points toward I and aVL, often with a separate rise in V2.";
const noOM="An isolated marginal lesion fits lateral changes better than this distribution.";
const noRCA="There is no inferior or rightward elevation to support an RCA pattern.";
const noLCx="A circumflex lesion fits a lateral or posterior pattern better than this anterior cluster.";
const noInf="II, III and aVF lack a contiguous rise.";
const noPost="There is no horizontal depression centered on V1–V3 or supporting posterior elevation.";
const noAnt="V2–V4 lack a contiguous rise.";
const isolated="Isolated inferior";
const rv="Inferior with RV extension";
const infPost="Inferoposterior";
const antSep="Anteroseptal";
const ext="Extensive anterior";
const post="Isolated posterior";
const lateralOnly="Isolated lateral";
const highOnly="High lateral";
const infLat="Inferolateral";
const antLat="Anterolateral";
const diffuse="Diffuse subendocardial ischemia";
// An omitted explanation marks the one best answer. Potentially justified
// alternatives are grouped on one button whenever localization is unresolved.
type Option = [string, string?];
type Choices = [Option,Option,Option,Option];
type Draft = Omit<VesselCase,"territories"|"vessels"|"territory"|"vessel"|"territoryErrors"|"vesselErrors"|"title"|"id"|"sources"> &
  { areas:Choices; arteries:Choices; refs:Source[] };
function card(n:number,{areas,arteries,refs,...data}:Draft):VesselCase {
  const key=(options:Choices)=>{
    if(options.filter(o=>!o[1]).length!==1) throw new Error("A vessel question must have one best answer");
    return options.findIndex(o=>!o[1]);
  };
  const number=String(n).padStart(2,"0");
  return {...data,id:"vessel-"+number,title:"Tracing "+number,
    territories:areas.map(o=>o[0]),territory:key(areas),territoryErrors:areas.map(o=>o[1]??""),
    vessels:arteries.map(o=>o[0]),vessel:key(arteries),vesselErrors:arteries.map(o=>o[1]??""),
    sources:[udmi,...refs]};
}

export const vesselCases:VesselCase[]=[
  card(1,{
    phase:"Worked example",
    context:"A 62-year-old man has 35 minutes of heavy chest pressure, nausea and sweating. The ST changes are new.",
    observations:"II +2 mm, III +3.5 mm and aVF +2.75 mm. I falls 1.5 mm and aVL falls 2.5 mm. V1–V6 stay near baseline.",
    signal:{rr:960,pr:176,width:90,voltage:[1,1,1],j:[-1.5,2,0,0,0.25,0.25,0,0],t:[0.5,5,0,2,3,3,2.5,2]},
    areas:[["Anterior",noAnt],["Inferior"],[lateralOnly,"I and aVL fall opposite the rising inferior leads."],[post,noPost]],
    arteries:[[lcx,"LCx can cause inferior injury, but the rightward tilt here favors RCA."],[lad,noLAD],[rca],[d1,noD1]],
    territoryWhy:"Start with the upward shifts. II, III and aVF face the inferior wall. All three rise together, with reciprocal depression in I and aVL.",
    vesselWhy:"III looks farther right than II. Its larger rise plus depression in I favors an RCA culprit, the commonest cause of this distribution.",
    limit:"III greater than II is a probability clue. LCx remains possible. Right-sided leads can reveal accompanying RV injury.",
    angiogram:"A dominant RCA has an acute mid-vessel occlusion. The circumflex is patent.",
    refs:[inferior,inferiorMeta,dominance],
  }),
  card(2,{
    phase:"Practice",
    context:"A 55-year-old woman has severe pressure radiating to the jaw for 40 minutes. Her previous ECG had no ST shifts.",
    observations:"V1 +2 mm, V2 +3.5 mm, V3 +4 mm, V4 +2 mm. The early chest R waves are small. V5 and V6 are below +1 mm.",
    signal:{rr:760,pr:156,width:92,voltage:[1.14,0.88,0.93],j:[0,-0.5,2,3.5,4,2,0.5,0],t:[2,1,3.5,6,7.5,6,3,2],shape:"slow transition"},
    areas:[[post,"The early chest ST segments rise instead of showing a posterior mirror pattern."],[isolated,noInf],[ext,"Elevation stops short of V5–V6, I and aVL."],[antSep]],
    arteries:[[lad],[rca,noRCA],[lcx,noLCx],[d1,"An isolated diagonal pattern centers on I and aVL with relative V1 sparing."]],
    territoryWhy:"V1–V4 form a continuous band of elevation. Anteroseptal is the conventional lead-pattern name. For women, +1.5 mm in V2–V3 meets the adult J-point threshold.",
    vesselWhy:"The LAD supplies much of the anterior left ventricle and sends perforators toward the septum. A continuous V1–V4 pattern strongly favors the LAD.",
    limit:"The lead name cannot establish septal necrosis. Imaging often shows substantial anterior or apical injury, and the lesion level is uncertain.",
    angiogram:"An acute LAD occlusion lies just beyond the first diagonal origin.",
    refs:[anterior,septum,anatomy],
  }),
  card(3,{
    phase:"Practice",
    context:"A 67-year-old man presents after two hours of persistent substernal pressure. New right precordial depression prompts V7–V9 recording.",
    observations:"Flat depression in V1–V3 reaches −3 mm in V2. V2 has a dominant R and upright T. V7 +2 mm, V8 +1.5 mm, V9 +1 mm. Inferior leads are flat.",
    signal:{rr:820,pr:170,width:94,voltage:[0.8,0.97,0.84],j:[0,0,-1.5,-3,-2,-0.5,0,0],t:[2,2.5,2.5,4,4,3,2,2],shape:"mirror",extra:{V7:2,V8:1.5,V9:1}},
    areas:[[post],[infPost,"There is no inferior elevation to add to the posterior pattern."],["Anterior","V1–V3 show reciprocal depression. V7–V9 directly show elevation."],[diffuse,"The depression is regional and opposes a clear posterior rise."]],
    arteries:[[lad,"Anterior occlusion can cause atypical depression, but here posterior leads directly show injury."],[d1,noD1],[rca,"A right posterolateral branch is possible, but a purely posterior presentation more often implicates LCx."],[lcx]],
    territoryWhy:"The back of the heart is partly hidden on a standard ECG. Horizontal V1–V3 depression with upright T waves suggests a mirror image. V7–V9 show the corresponding elevation directly.",
    vesselWhy:"An isolated posterior pattern often comes from a circumflex or its posterolateral branch. The extra leads localize the injury more reliably than they identify its artery.",
    limit:"An RCA branch can supply this region. A prominent anterior R alone has several causes and need not be present early.",
    angiogram:"Thrombus occludes a large posterolateral branch of the LCx. The RCA is patent.",
    refs:[posterior,supplemental,occlusion,study("Posterior leads during controlled occlusion",8721648),study("Isolated posterior presentation · clinical report",17475102)],
  }),
  card(4,{
    phase:"Practice",
    context:"A 69-year-old woman has new chest pressure and lightheadedness. Blood pressure is 88/58 mmHg. Lung fields are clear. Right chest leads were recorded early.",
    observations:"II +2 mm, III +4 mm, aVF +3 mm and V1 +1.5 mm. V2 is flat. V3R +2 mm, V4R +2.5 mm, V5R +1.5 mm and V6R +1 mm.",
    signal:{rr:1080,pr:196,width:94,voltage:[0.94,0.93,0.91],j:[-2,2,1.5,0,0,0,0,0],t:[0,4,3,1,2,2,2,1.5],extra:{V3R:2,V4R:2.5,V5R:1.5,V6R:1}},
    areas:[[isolated,"The additional V3R–V6R elevation extends beyond an isolated inferior pattern."],[antSep,"V1 rises alone in the standard chest leads. Adjacent V2–V4 do not."],[rv],[infPost,noPost]],
    arteries:[[lcx,"A dominant LCx can supply the inferior LV, but the RV findings shift the balance toward RCA."],["RCA before major RV branches"],[lad,noLAD],["Distal RCA beyond RV branches","An occlusion beyond those branches usually spares their RV supply."]],
    territoryWhy:"Inferior elevation is accompanied by a prominent rise in V4R and adjacent right chest leads. This supports additional right ventricular injury and explains the isolated V1 rise.",
    vesselWhy:"An RCA occlusion upstream of major right ventricular branches can compromise both RV and inferior left ventricular supply. Hypotension adds urgency but cannot identify the vessel.",
    limit:"Branch takeoffs vary. The tracing cannot locate a specific centimeter of artery. Right-sided changes can fade early.",
    angiogram:"An occlusion in the proximal dominant RCA precedes its large acute marginal branches.",
    refs:[inferior,right,supplemental,study("V4R compared with RV assessment",6258417)],
  }),
  card(5,{
    phase:"Practice",
    context:"A 37-year-old man has crushing chest pain for 25 minutes. His prior ECG showed normal ST segments. The changes are increasing on serial recordings.",
    observations:"V1 +0.25 mm, V2 +3 mm, V3 +4.5 mm, V4 +4 mm, V5 +1.5 mm and V6 +0.25 mm. I is flat and aVL +0.25 mm.",
    signal:{rr:700,pr:150,width:86,voltage:[0.88,1.12,1.06],j:[0,-0.5,0.25,3,4.5,4,1.5,0.25],t:[2.5,1,1,6,8.5,8,5,2.5]},
    areas:[[highOnly,"I and aVL have no convincing rise."],["Anterior"],[post,noPost],[ext,"V1, V6, I and aVL lack the extension expected in this broader pattern."]],
    arteries:[[om,noOM],[rca,noRCA],[lad],[lcx,noLCx]],
    territoryWhy:"The main changes span V2–V5 with a peak in V3–V4. Even the higher V2–V3 criterion for men under 40, +2.5 mm, is exceeded.",
    vesselWhy:"Anterior precordial elevation of this extent most strongly fits the LAD. A modest V5 rise can accompany the dominant anterior pattern.",
    limit:"Age, sex and baseline matter. Thresholds describe a pattern in the appropriate clinical setting and do not exclude occlusion when missed.",
    angiogram:"There is an abrupt thrombotic cutoff of the mid LAD.",
    refs:[anterior,occlusion,anatomy],
  }),
  card(6,{
    phase:"Practice",
    context:"A 71-year-old woman develops persistent chest tightness at rest. A prior coronary CT described left-dominant circulation. The ECG changes are new.",
    observations:"I +1.5 mm, II +3 mm, III +1.5 mm, aVF +2.25 mm, V5 +2.5 mm and V6 +2 mm. V1–V3 show no significant depression.",
    signal:{rr:780,pr:164,width:90,voltage:[0.84,0.8,0.8],j:[1.5,3,0,-0.25,0,0.5,2.5,2],t:[4.5,5,0,2,3,4,5,5]},
    areas:[[isolated,"This misses the concurrent rise in I, V5 and V6."],[infPost,noPost],[antLat,"The main extension is inferior. V3 and V4 do not rise together."],[infLat]],
    arteries:[[lcx],[rca,"Left dominance places the posterior descending supply on the circumflex side."],[d1,"An isolated diagonal lesion poorly explains substantial inferior plus lateral elevation."],[lad,noLAD]],
    territoryWhy:"II, III and aVF rise with I and neighboring V5–V6. Reading both groups captures inferior and lateral involvement.",
    vesselWhy:"II rises more than III, with elevation toward the left. In known left dominance, a large LCx can supply both the inferior wall via its posterior descending branch and the lateral wall.",
    limit:"Dominance comes from the prior anatomical study. The ECG alone cannot establish it. Without that history an RCA culprit would remain more competitive.",
    angiogram:"The dominant LCx is occluded before a large marginal branch and the origin of the posterior descending artery.",
    refs:[inferior,lateral,dominance,inferiorMeta],
  }),
  card(7,{
    phase:"Practice",
    context:"A 59-year-old man reports 45 minutes of severe pressure with sweating and breathlessness. The ECG has changed markedly from a recent baseline.",
    observations:"V1 through V6 rise by 2, 4, 5, 4, 3 and 2 mm. I +2 mm and aVL +2.5 mm. II −1 mm, III −3 mm and aVF −2 mm.",
    signal:{rr:660,pr:146,width:96,voltage:[0.76,0.95,0.88],j:[2,-1,2,4,5,4,3,2],t:[4,1,3,6,8,7,6,4.5],shape:"slow transition"},
    areas:[[antSep,"V1–V4 are only part of the distribution. V5, V6, I and aVL also rise."],[lateralOnly,"An isolated lateral lesion misses the large V1–V4 rise."],[ext],[infLat,"The inferior leads show reciprocal depression."]],
    arteries:[[rca,noRCA],[om,noOM],[d1,"A diagonal alone would be a poor fit for this continuous V1–V6 rise."],[lad]],
    territoryWhy:"Every standard chest lead rises, including V1–V2, with I and aVL. The inferior leads move oppositely. This is the extensive anterior or extensive anterolateral pattern.",
    vesselWhy:"A large LAD territory can include anterior myocardium and lateral supply via diagonals. The breadth of injury raises concern for a proximal lesion.",
    limit:"The area at risk depends on anatomy, collateral flow and timing. Extent alone cannot prove where the LAD is blocked or determine final infarct size.",
    angiogram:"The LAD is acutely occluded upstream of a large first diagonal branch.",
    refs:[anterior,lateral,anatomy],
  }),
  card(8,{
    phase:"Practice",
    context:"A 64-year-old man has prolonged pressure with vomiting. A previous ECG had no ST shifts. Supplemental posterior leads are available. Coronary dominance is unknown.",
    observations:"II, III and aVF each +2 mm. I flat, aVL −1 mm. V1–V3 show horizontal depression to −2.5 mm with upright T waves. V7 +1.5 mm, V8 +2 mm, V9 +1 mm.",
    signal:{rr:880,pr:172,width:94,voltage:[1.1,0.86,0.98],j:[0,2,-1.5,-2.5,-2,-0.5,0,0],t:[2,5,2.5,4,3.5,3,2,2],shape:"mirror",extra:{V7:1.5,V8:2,V9:1}},
    areas:[[infPost],[post,"II, III and aVF also rise together."],[rv,"Posterior leads are positive. No specific RV evidence is supplied."],[infLat,"V5 and V6 are flat. The extra leads face the posterior wall."]],
    arteries:[[lad,noLAD],["RCA or LCx · either can supply both"],[d1,noD1],["Left main trunk","The localized inferior and posterior distribution offers little support for a left main lesion."]],
    territoryWhy:"The inferior rise is direct. V1–V3 depression raises a second question, answered by clear elevation across the posterior leads. Both territories are involved.",
    vesselWhy:"Either the RCA or the LCx can supply these regions. The equal rises in II and III, flat I and lack of known anatomy make a confident split unsafe.",
    limit:"RCA is common overall. The posterior shifts and II matching III lend weight to LCx. Neither the mirror image nor a single lead ratio settles the culprit.",
    angiogram:"A dominant RCA is occluded distally, before the posterior descending and posterolateral branches.",
    refs:[inferior,posterior,dominance,occlusion,inferiorMeta],
  }),
  card(9,{
    phase:"Practice",
    context:"A 58-year-old woman reports abrupt central pressure during a walk. The changes are new compared with a tracing from last month.",
    observations:"I +2 mm, aVL +2.5 mm, V5 +2 mm and V6 +2.5 mm. V1–V4 remain near baseline. III falls 3 mm and aVF falls 2 mm.",
    signal:{rr:740,pr:162,width:88,voltage:[1.13,0.85,0.92],j:[2,-1,0,0,0,0.25,2,2.5],t:[4.5,1,0,2.5,3,3,5,5]},
    areas:[[antLat,"The adjacent V3 and V4 changes expected with anterior extension are missing."],[lateralOnly],[infLat,"The inferior leads move in the opposite direction."],[post,noPost]],
    arteries:[["Main LAD","This lacks a contiguous anterior rise to support a large main LAD territory."],[rca,noRCA],["Lateral branch · OM, diagonal or ramus"],["Left main trunk","These regional changes favor a smaller lateral distribution."]],
    territoryWhy:"The high lateral pair I and aVL rises alongside the lower lateral chest leads V5 and V6. Reciprocal depression is particularly clear in III.",
    vesselWhy:"Several branches reach the lateral wall. An obtuse marginal from LCx, a diagonal from LAD or a ramus intermedius where present can all produce this pattern.",
    limit:"The limb and chest changes help recognize lateral injury but cannot reliably name a single branch. OM is one plausible finding.",
    angiogram:"A large second obtuse marginal branch of the LCx is acutely occluded.",
    refs:[lateral,anatomy],
  }),
  card(10,{
    phase:"Practice",
    context:"A 46-year-old man has new exertional pressure that persists at rest. A paramedic tracing 15 minutes earlier had much smaller changes.",
    observations:"I +2 mm and aVL +2.5 mm with III −3 mm. V2 +2.5 mm stands alone between flat V1 and V3. V4–V6 are near baseline.",
    signal:{rr:710,pr:152,width:90,voltage:[0.87,0.94,1.03],j:[2,-1,0,2.5,0,0,0,0.25],t:[4,0.5,0,6,2.5,3,2.5,2]},
    areas:[[highOnly],[antSep,"A lone V2 rise does not form an anteroseptal band."],[isolated,"III falls strongly opposite I and aVL."],[ext,"V1 and V3–V6 are spared, which argues against extensive anterior injury."]],
    arteries:[[rca,noRCA],["Main LAD","The combination of aVL elevation with spared V1 and no V3–V4 extension favors a branch lesion."],["Posterior descending artery","The dominant changes are high lateral, with no inferior elevation."],[d1]],
    territoryWhy:"I and aVL are contiguous high lateral views. A separate rise in V2 plus a reciprocal fall in III gives the classic South African flag pattern on a standard layout.",
    vesselWhy:"The first diagonal is the classic association among these choices. Relative sparing of V1 and most chest leads favors a high lateral branch over the main LAD.",
    limit:"The sign localizes better than it names a vessel. A ramus intermedius or circumflex branch can reach a similar region. The fictional angiogram illustrates that overlap.",
    angiogram:"The culprit is a large ramus intermedius supplying the high lateral wall. The first diagonal is open.",
    refs:[high,lateral,study("Diagonal versus main LAD occlusion",19520379),study("High lateral branch variants",42466239)],
  }),
  card(11,{
    phase:"Practice",
    context:"A 68-year-old man has 30 minutes of ongoing pain radiating to both arms. There are new limb and chest lead changes.",
    observations:"V1 flat, V2 +0.5 mm. V3 +3 mm, V4 +4 mm, V5 +3 mm, V6 +2 mm. I +1.5 mm and aVL +2 mm with III −2.5 mm.",
    signal:{rr:800,pr:172,width:94,voltage:[1.22,1.08,0.96],j:[1.5,-1,0,0.5,3,4,3,2],t:[4.5,1,0,2.5,6,7,6,4.5]},
    areas:[[ext,"V1–V2 are relatively spared. Reserve extensive anterior here for a rise from V1 through V6."],[infLat,"III and aVF fall reciprocally."],[antLat],[highOnly,"This misses the continuous V3–V6 rise."]],
    arteries:[[lad],[lcx,"LCx could affect the lateral wall, but here the change peaks anteriorly in V4 and includes V3."],[rca,noRCA],[d1,"A diagonal alone is a less complete fit for marked, contiguous V3–V6 elevation."]],
    territoryWhy:"The rise spans the anterior V3–V4 pair, lateral V5–V6 pair and I and aVL. V1–V2 remain relatively spared.",
    vesselWhy:"An LAD supplying anterior myocardium and a sizable diagonal territory fits the combined pattern. The peak in V4 helps distinguish this from a purely lateral branch event.",
    limit:"The lateral wall has overlapping supply. Circumflex disease remains possible, and lead extent does not fix the level of an LAD lesion.",
    angiogram:"The mid LAD is occluded just before a sizable second diagonal.",
    refs:[anterior,lateral,anatomy],
  }),
  card(12,{
    phase:"Transfer",
    context:"A 63-year-old woman has a new pressure sensation with diaphoresis. Posterior leads were added after a change from her previous tracing.",
    observations:"V1 −1 mm, V2 −2.5 mm, V3 −1.5 mm with upright T waves. V5 +2 mm, V6 +2.5 mm, I +1.5 mm, aVL +1.5 mm. V7 +2 mm, V8 +1.5 mm and V9 +1 mm.",
    signal:{rr:760,pr:156,width:92,voltage:[0.81,0.88,0.85],j:[1.5,0,-1,-2.5,-1.5,0,2,2.5],t:[4.5,1.5,2,4,3.5,3,5,5],shape:"mirror",extra:{V7:2,V8:1.5,V9:1}},
    areas:[[infPost,noInf],[antLat,"V1–V3 show posterior mirror changes with no direct anterior elevation."],[lateralOnly,"The posterior elevation in V7–V9 adds a second territory."],["Posterolateral"]],
    arteries:[[d1,"An isolated diagonal event would poorly explain V7–V9 elevation with anterior mirror changes."],[lcx],[rca,"RCA branches can reach the posterior wall, but the additional leftward elevation and spared inferior leads favor LCx."],[lad,"There is posterior elevation and no direct anterior rise."]],
    territoryWhy:"Lateral elevation in I, aVL and V5–V6 continues onto the posterior chest. Horizontal V1–V3 depression represents the opposing view.",
    vesselWhy:"A large LCx can supply both the lateral and posterior left ventricle. The combined lateral and posterior elevation with little inferior involvement makes it the leading candidate.",
    limit:"Posterior perfusion varies. Right posterolateral branches sometimes contribute, so anatomy still matters.",
    angiogram:"The LCx is occluded before large obtuse marginal and posterolateral branches.",
    refs:[posterior,lateral,supplemental,occlusion],
  }),
  card(13,{
    phase:"Transfer",
    context:"A 54-year-old man has 50 minutes of persistent crushing chest pain. These rapidly evolving chest lead changes are new. Serum potassium is 4.2 mmol/L.",
    observations:"V2–V5 start 2 to 2.5 mm below baseline at the J point and slope upward into tall, nearly symmetric T waves. V3 T peak +11 mm. aVR +1 mm.",
    signal:{rr:740,pr:154,width:90,voltage:[0.99,0.97,1.04],j:[-1,-1,-0.5,-2,-2.5,-2.5,-2,-1],t:[2,2.5,2,8,11,10,8,4.5],shape:"upslope"},
    areas:[[post,"Posterior mirror depression is typically maximal in V1–V3 and horizontal. Here upsloping changes extend through V5."],["Anterior de Winter pattern"],[highOnly,"I and aVL are below baseline."],[isolated,noInf]],
    arteries:[[rca,noRCA],[om,"An isolated lateral branch does not readily explain this broad anterior T-wave pattern."],[lad],[lcx,"Other vessels have been reported, but the classic anterior pattern favors LAD."]],
    territoryWhy:"Look at the slope after the depressed J point and the unusually tall, symmetric precordial T waves. This de Winter pattern raises concern for acute occlusion even without conventional chest lead ST elevation.",
    vesselWhy:"The classic association is LAD occlusion. The small aVR rise can accompany the pattern and does not identify a left main lesion.",
    limit:"Other culprit vessels and mimics exist. Neither the exact LAD level nor complete occlusion can be read from this shape alone. This presentation warrants emergency assessment.",
    angiogram:"The proximal LAD is acutely occluded. There is no obstructive left main lesion.",
    refs:[lit("de Winter waves","de-winter-t-wave"),chest,study("de Winter patterns · case literature review",39514930)],
  }),
  card(14,{
    phase:"Transfer",
    context:"A 74-year-old woman has severe chest discomfort and dyspnea with new widespread ST changes. Blood pressure is 84/52 mmHg. The clinical team is evaluating her urgently.",
    observations:"I −1.5 mm, II −2.5 mm, III −1 mm, aVL −0.25 mm and aVF −1.75 mm. V2–V6 fall, deepest in V5 at −3 mm. aVR +2 mm. T waves are modest.",
    signal:{rr:600,pr:146,width:88,voltage:[0.92,0.76,0.76],j:[-1.5,-2.5,0,-1,-1.5,-2,-3,-2.5],t:[1,1.5,0,1,1.5,1.5,1,0.5]},
    areas:[[diffuse],[post,"Depression peaks in V5 and extends widely across limb leads, unlike a focal V1–V3 mirror pattern."],[antSep,noAnt],[infLat,"Both inferior and lateral leads are depressed."]],
    arteries:[["Acute left main occlusion","Left main disease is important to consider, but this pattern lacks specificity for acute trunk occlusion."],[rca,"The widespread depression is a poor fit for a focal inferior injury pattern."],["Isolated first diagonal occlusion","I and aVL do not show high lateral elevation."],["No single artery can be assigned"]],
    territoryWhy:"Depression across multiple regions with reciprocal aVR elevation suggests widespread subendocardial ischemia. Hemodynamic instability makes this high risk.",
    vesselWhy:"Severe left main or multivessel disease can produce this pattern. A major oxygen supply–demand imbalance can also do so without one acute epicardial occlusion.",
    limit:"This aVR rise lacks specificity for a left main lesion. Uncertainty about anatomy must never be mistaken for low risk.",
    angiogram:"There is severe three-vessel disease with preserved flow and no single acute thrombotic cutoff.",
    refs:[lit("ST elevation in aVR","st-elevation-in-avr"),chest],
  }),
  card(15,{
    phase:"Transfer",
    context:"A 42-year-old man has sharp pain after a febrile illness. It worsens with inspiration and eases sitting forward. The following diffuse changes are new.",
    observations:"Upward-curving elevation in I, II, aVF and V2–V6. I +1.5 mm, II +2 mm, aVF +1.25 mm and V4 +2.5 mm. Depression is limited to aVR and V1.",
    signal:{rr:680,pr:150,width:86,voltage:[0.85,1.11,1.08],j:[1.5,2,-1,2,2,2.5,2,1.5],t:[3,4,0.5,4,5,5.5,4.5,3.5],shape:"concave"},
    areas:[[infPost,"V2–V3 rise with no posterior mirror depression."],[rv,"There is no right-sided elevation and V1 is depressed."],["Widespread rise · inflammatory mimic possible"],[highOnly,"The rise extends far beyond I and aVL."]],
    arteries:[["No reliable focal culprit"],[rca,"The wide chest and leftward rise without a typical inferior reciprocal pattern argue against an isolated RCA assignment."],[lad,"LAD disease can be extensive, but this distribution and pain history do not reliably identify it."],[lcx,"Circumflex disease alone fits this widespread anterior and limb lead pattern poorly."]],
    territoryWhy:"The broad, concave rise with depression confined to aVR and V1 and the pleuritic, positional history raise suspicion for an inflammatory process such as pericarditis.",
    vesselWhy:"These findings do not support naming a focal coronary culprit. Clinical assessment, biomarkers and imaging help distinguish pericardial or myocardial inflammation from ischemia.",
    limit:"Concavity and positional symptoms alone cannot exclude acute coronary syndrome. The ECG cannot establish pericarditis or rule out myocardial involvement.",
    angiogram:"No obstructive epicardial disease is found. That observation alone cannot diagnose pericarditis or exclude myocardial injury.",
    refs:[lit("Pericarditis","pericarditis-ecg-library"),["ESC 2025 · myocarditis and pericarditis, Table 4","https://doi.org/10.1093/eurheartj/ehaf192"]],
  }),
];
