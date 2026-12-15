import { classifyNodalReport, epEvidence, EP_NAMES, EP_CLUES, INSUFFICIENT_EP, LAB_TIMINGS, type Timing } from "./clinical";
import type { RhythmId } from "./ecg/types";
import { advanced } from "./interpretation";
import { createRng, shuffle } from "./quiz/rng";

export type Tier = "field" | "advanced" | "ep";
export type Drill = {
  id: string; tier: Tier; family: string; rhythm: RhythmId;
  observation: string; question: string; choices: string[]; answer: number;
  why: string; limit: string; source: string; timing?: Timing;
  /** Report evidence is independent of the signal used for drawing. */
  nodalStudy?: boolean; confirmed?: boolean;
};

// Adult interpretation exercises. Fictional supplemental findings, reviewed
// against the linked references on 2026-12-14. No treatment recommendations.
export const references = {
  index: "https://litfl.com/ecg-library/diagnosis/",
  node: "https://litfl.com/supraventricular-tachycardia-svt-ecg-library/",
  pathway: "https://litfl.com/pre-excitation-syndromes-ecg-library/",
  timing: "https://academic.oup.com/view-large/570754508",
  limitations: "https://pubmed.ncbi.nlm.nih.gov/23612728/",
  longRP: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7192137/",
  reset: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10848616/",
  entrainment: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8648137/",
};
// The same trace is shown at both stages. Only the revealed report may
// establish AVNRT. Recompute the key from the evidence actually presented,
// including when the report is incomplete, contradictory or unconfirmed.
export function presentDrill(card: Drill, reportOpen: boolean): Drill {
  if (!card.nodalStudy) return card;
  const timing = reportOpen ? card.timing : undefined;
  const confirmed = reportOpen && card.confirmed === true;
  const label = classifyNodalReport({confirmed, timing});
  const answer = card.choices.indexOf(label);
  if (answer < 0) throw new Error("Missing timing response option");
  const observation = !reportOpen
    ? "Lead II only. A regular narrow tachycardia is recorded. No EP study is available yet."
    : (confirmed ? "A separate EP study confirms AV nodal re-entry." : "The circuit has not been confirmed.")
      + (timing ? " These are simulated His recordings." : " The His recording is missing.");
  const question = reportOpen
    ? "Which AVNRT timing pattern can you support using ESC Table 12 and its traditional subgroups?"
    : "Which AVNRT subtype can this surface strip establish?";
  const why = !confirmed
    ? "Surface P-wave timing can suggest a mechanism. Neither the strip nor a set of intervals alone proves nodal re-entry."
    : !timing ? "Even when the circuit is known, one lead cannot provide AH, HA and VA at His."
    : label === INSUFFICIENT_EP ? "The supplied intervals are inconsistent or do not meet a full set of criteria. Check the recording before assigning a pattern."
    : "VA at His = HA − HV = " + epEvidence(timing).va + " ms. AH/HA = "
       + epEvidence(timing).ratio.toFixed(2) + ". " + EP_CLUES[EP_NAMES.indexOf(label)];
  return { ...card, timing, confirmed, answer, observation, question, why };
}

const nodal: Drill[] = LAB_TIMINGS.map((timing,i) => presentDrill({
  id:"timing-"+i, tier:"ep", family:"EP intervals", rhythm:"atrial.avnrt", timing,
  nodalStudy:true, confirmed:true, observation:"", question:"", why:"", answer:-1,
  choices:[...EP_NAMES, INSUFFICIENT_EP],
  limit:"Atypical subgroups describe timing by one convention. They do not prove pathway anatomy or guide treatment.",
  source:references.timing,
}, true));
const additional: Drill[] = [
  {
    id:"abrupt", tier:"field", family:"Regular rhythm", rhythm:"atrial.avnrt",
    observation:"An adult felt a sudden racing heartbeat while sitting. A steady radial pulse matches the narrow complexes.",
    question:"Which description can you defend from this recording?",
    choices:["Regular narrow tachycardia","Proven sinus tachycardia","Proven slow–fast nodal re-entry"], answer:0,
    why:"The ventricular rhythm is fast and regular. There is no consistent upright atrial deflection before each complex.",
    limit:"Sudden onset supports re-entry. Both the AV node and an accessory pathway remain possible parts of the circuit.",
    source:references.node,
  },
  {
    id:"near-qrs", tier:"advanced", family:"Atrial timing", rhythm:"atrial.avnrt", timing:LAB_TIMINGS[0],
    observation:"In a separate 12-lead, a new terminal positive notch in V1 and small negative deflections in the inferior leads disappear when the tachycardia ends.",
    question:"What could explain these paired changes?",
    choices:["Very early retrograde atrial activation","An extra ventricular beat after every QRS","Independent sinus P waves drifting through the strip"], answer:0,
    why:"A returning atrial impulse can overlap the end of ventricular activation. This can resemble a small extra R in V1 and an S in inferior leads.",
    limit:"Compare the QRS in sinus rhythm. The findings favor typical AVNRT but cannot confirm it alone.",
    source:references.node,
  },
  {
    id:"late-return", tier:"advanced", family:"Atrial timing", rhythm:"atrial.avnrt", timing:LAB_TIMINGS[1],
    observation:"A separate rhythm recording confirms inverted inferior P waves. Each is farther from the preceding QRS than from the next one.",
    question:"Which possibilities should stay on your list?",
    choices:["Only sinus tachycardia","Atypical AVNRT, atrial tachycardia and a slowly conducting accessory pathway","Only typical slow–fast AVNRT"],answer:1,
    why:"A long RP interval can reflect slow return from the ventricle or an atrial driver with forward conduction.",
    limit:"P-wave position alone cannot distinguish those mechanisms.",
    source:references.longRP,
  },
  {
    id:"concealed", tier:"advanced", family:"Accessory pathways", rhythm:"atrial.avrt",
    observation:"A recording in sinus rhythm had no delta wave. Mapping later shows an accessory pathway that conducts only from ventricle to atrium.",
    question:"How can this pathway sustain a narrow re-entrant rhythm?",
    choices:["Forward through the pathway and back through the AV node","Forward through the AV node and back through the pathway","It cannot participate without a delta wave"], answer:1,
    why:"The His–Purkinje system activates the ventricles in the usual direction. A concealed pathway can return the impulse to the atrium in orthodromic AVRT.",
    limit:"A normal ECG between episodes does not exclude a retrograde-only pathway.",
    source:references.pathway,
  },
  {
    id:"bystander", tier:"ep", family:"Circuit testing", rhythm:"atrial.avrt",
    observation:"In a separate EP recording a ventricular premature beat delivered during His refractoriness reproducibly advances the next atrial signal. There is no direct atrial capture.",
    question:"What does the result best support?",
    choices:["An accessory connection is supported","That connection is essential to re-entry","Nodal re-entry is excluded"],answer:0,
    why:"A ventricular impulse reached the atrium despite His refractoriness. This supports an accessory connection, which may be a bystander.",
    limit:"A concealed nodoventricular connection can reset AVNRT. More than one observation may be needed to establish participation.",
    source:references.reset,
  },
  {
    id:"pseudo-response",tier:"ep",family:"Circuit testing",rhythm:"atrial.avnrt",timing:LAB_TIMINGS[1],
    observation:"During a long-RP episode the lab reports an apparent A–A–V sequence after ventricular entrainment. Return conduction slows markedly at shorter pacing intervals.",
    question:"What should you check before concluding the driver is atrial?",
    choices:["The age of the resting ECG","Which stimulus actually produced the first returning atrial signal","Whether the resting PR is exactly one large box"],answer:1,
    why:"A delayed return over a decremental pathway can make a prior paced beat look like the last one. This can produce a misleading A–A–V sequence.",
    limit:"Trace the atrial responses back to their driving beats. The surface strip here shows the baseline tachycardia only.",
    source:references.longRP,
  },
  {
    id:"return-time",tier:"ep",family:"Circuit testing",rhythm:"atrial.avrt",
    observation:"During a separate ventricular entrainment study the return interval is long relative to the tachycardia cycle. AH lengthens substantially on the first return.",
    question:"Why could the raw return time be misleading?",
    choices:["The longer AH may inflate the apparent circuit distance","AH is always constant during entrainment","A long return excludes every accessory pathway"],answer:0,
    why:"The first return includes additional nodal conduction delay. This can exaggerate the difference between post-pacing interval and tachycardia cycle length.",
    limit:"Verify entrainment, capture and cycle stability. Consider the change in AH before drawing a conclusion.",
    source:references.entrainment,
  },
];

export const drills = [...advanced, ...additional, ...nodal];
export const tiers = [
  { id:"field", name:"Field recognition", detail:"Follow the pulse, find early beats and spot missed conduction." },
  { id:"advanced", name:"Advanced ECG", detail:"Compare look-alikes using rhythm strips and additional findings." },
  { id:"ep", name:"Electrophysiology", detail:"Interpret device markers, re-entry and His recordings." },
] as const;

export function deck(tier: Tier, seed:number, review?:string[]) {
  const rng = createRng(seed);
  return shuffle(drills.filter(d => d.tier === tier && (!review || review.includes(d.id))), rng)
    .map(d => {
      const order = shuffle(d.choices.map((_,i) => i),rng);
      return { ...d, choices:order.map(i => d.choices[i]), answer:order.indexOf(d.answer) };
    });
}
