import type { Drill } from './advanced';

/**
 * Original adult teaching vignettes. Draft: awaiting clinical review.
 * All references and https://litfl.com/ecg-library/diagnosis/ accessed 2026-12-14.
 * LITFL publication dates by linked topic:
 * 2018-08-01 AF, flutter, bidirectional VT, hyperkalemia, pacemaker malfunction.
 * 2021-02-01 right ventricular outflow tract tachycardia.
 * 2020-08-01 remaining linked entries.
 *
 * Primary guidance and research for the distinctions tested here:
 * ACC/AHA/HRS (2018), AV conduction definitions, https://doi.org/10.1161/CIR.0000000000000628
 * ESC (2019), supraventricular arrhythmias §11, https://academic.oup.com/eurheartj/article/41/5/655/5556821
 * ESC (2022), ventricular arrhythmias §3, https://academic.oup.com/eurheartj/article/43/40/3997/6675633
 * AHA (2025), polymorphic VT, https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support
 * AHA (2025), hyperkalemia §15, https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/
 * Device electrogram validation (2016-08), https://pubmed.ncbi.nlm.nih.gov/27108937/
 * Fascicular mapping series (2016-10), https://pubmed.ncbi.nlm.nih.gov/27729344/
 * Modified Sgarbossa validation (2015-12), https://pubmed.ncbi.nlm.nih.gov/26678648/
 *
 * Supplied reports are fictional additional evidence. The single-lead generators
 * do not encode mapped circuits, device electrograms, prior QT or full axis.
 */
export const advanced: Drill[] = [
  {
    id: 'early-reset', tier: 'field', family: 'Timing', rhythm: 'atrial.pac',
    observation: 'An adult notices a skipped beat. Watch several cycles. A small, differently shaped P arrives early and the next QRS looks like its neighbors.',
    question: 'Where did the early impulse most likely start?',
    choices: ['An atrial focus', 'A ventricular focus', 'A junctional escape focus'],
    answer: 0,
    why: 'The unusual P comes before a normally conducted beat. The premature impulse can reset sinus timing. An escape would follow a delay.',
    limit: 'A premature atrial beat can also conduct with a wide QRS. Compare the preceding T waves for a hidden P.',
    source: 'https://litfl.com/premature-atrial-complex-pac/',
  },
  {
    id: 'irregular-spacing', tier: 'field', family: 'Atrial', rhythm: 'atrial.fib',
    observation: 'Palpitations come and go. The irregular spacing persists across a longer strip. A second lead also lacks reproducible P waves.',
    question: 'Which rhythm best fits the combined observations?',
    choices: ['Respiratory sinus arrhythmia', 'Atrial fibrillation', 'Sinus rhythm with occasional atrial ectopy'],
    answer: 1,
    why: 'The changing intervals lack a repeating pattern. Neither lead shows an organized sinus P train, which the other two choices would preserve for most beats.',
    limit: 'A noisy baseline can hide atrial activity. Confirm signal quality and compare additional leads before assigning a rhythm.',
    source: 'https://litfl.com/atrial-fibrillation-ecg-library/',
  },
  {
    id: 'waves-through-qrs', tier: 'field', family: 'Atrial', rhythm: 'atrial.flutter',
    observation: 'The ventricular rhythm is regular. Small deflections repeat at a faster, fixed cadence, including through the T waves. A separate V1 strip makes the atrial cycles clearer.',
    question: 'Which finding best explains the two rates?',
    choices: ['A faster sinus rate with one P per QRS', 'Fibrillation with random ventricular conduction', 'Flutter with a fixed conduction ratio'],
    answer: 2,
    why: 'Continuous, organized atrial deflections recur several times per ventricular cycle. The AV junction conducts a consistent fraction of those impulses.',
    limit: 'Count atrial cycles across several QRS intervals. A ventricular rate alone cannot identify flutter or establish the circuit.',
    source: 'https://litfl.com/atrial-flutter-ecg-library/',
  },
  {
    id: 'unanswered-output', tier: 'field', family: 'Pacing', rhythm: 'pacer.failure-to-capture',
    observation: 'An adult with an implanted ventricular pacemaker feels faint. A second lead confirms a pacing spike during a pause with no following QRS.',
    question: 'Which step failed on that cycle?',
    choices: ['Ventricular electrical capture', 'Generation of a pacing impulse', 'Recognition of a spontaneous QRS'],
    answer: 0,
    why: 'The spike documents output. Its usual ventricular response is missing, so the problem on this beat is failure to depolarize the ventricle.',
    limit: 'Even a paced QRS cannot establish mechanical capture. Check circulation separately. Device interrogation can help explain lost capture.',
    source: 'https://litfl.com/pacemaker-malfunction-ecg-library/',
  },
  {
    id: 'pr-reset', tier: 'field', family: 'Conduction', rhythm: 'av-block.second-mobitz-i',
    observation: 'A regular atrial cadence continues during a ventricular pause. Follow the conducted beats on either side of the gap.',
    question: 'Which sequence supports the pattern on this strip?',
    choices: ['Constant PR before and after each isolated block', 'Lengthening PR, a blocked P, then a shorter PR', 'A missing P followed by a late escape'],
    answer: 1,
    why: 'Progressive delay and a reset after a blocked P form a classic Wenckebach cycle. A sinus pause would also interrupt the atrial cadence.',
    limit: 'Use several groups. Atypical Wenckebach can obscure the progression, and the strip alone cannot locate the exact level of block.',
    source: 'https://litfl.com/av-block-2nd-degree-mobitz-i-wenckebach-phenomenon/',
  },
  {
    id: 'three-p-contours', tier: 'advanced', family: 'Atrial', rhythm: 'atrial.mat',
    observation: 'An adult with a pulmonary exacerbation has an irregular tachycardia. A longer capture shows three distinct P shapes in the same lead with a quiet baseline between them.',
    question: 'Which diagnosis best accounts for the atrial activity?',
    choices: ['Atrial fibrillation', 'Focal atrial tachycardia', 'Multifocal atrial tachycardia'],
    answer: 2,
    why: 'Discrete but changing P waves support organized activation from several sites. A single focus should reproduce its P morphology. Fibrillation lacks these discrete atrial beats.',
    limit: 'Compare clean beats in one unchanged lead. At a slower rate a similar pattern can represent a wandering atrial pacemaker.',
    source: 'https://litfl.com/multifocal-atrial-tachycardia-mat-ecg-library/',
  },
  {
    id: 'constant-pr-gap', tier: 'advanced', family: 'Conduction', rhythm: 'av-block.second-mobitz-ii',
    observation: 'The sinus rate stays steady across each gap. Two consecutive P waves conduct before an on-time P fails. Conducted PR intervals match on both sides.',
    question: 'Which description best fits this repeating sequence?',
    choices: ['Mobitz II pattern', 'Fixed two-to-one AV block', 'Nonconducted premature atrial beats'],
    answer: 0,
    why: 'The extra conducted beat allows comparison of successive PR intervals. There is no PR drift, no sinus slowing and no early P to account for the gap.',
    limit: 'Review longer recordings for concealed ectopy and subtle PR changes. A wide QRS by itself cannot classify second-degree block.',
    source: 'https://litfl.com/av-block-2nd-degree-mobitz-ii-hay-block/',
  },
  {
    id: 'alternate-conduction', tier: 'advanced', family: 'Conduction', rhythm: 'av-block.2-1',
    observation: 'Every alternate sinus P conducts. The visible PR intervals match. A longer recording shows the same ratio throughout.',
    question: 'What can be concluded from this sequence alone?',
    choices: ['Mobitz I because the QRS is narrow', 'Two-to-one AV block of uncertain subtype', 'Mobitz II because the visible PR is constant'],
    answer: 1,
    why: 'Every conducted beat is separated by a blocked P. There is no pair of consecutively conducted impulses to show how the PR interval behaves before block.',
    limit: 'A different conduction ratio on a longer tracing may expose a pattern. Precise localization can require intracardiac measurements.',
    source: 'https://litfl.com/av-block-2nd-degree-fixed-ratio-blocks/',
  },
  {
    id: 'rare-conduction', tier: 'advanced', family: 'Conduction', rhythm: 'av-block.high-grade',
    observation: 'In a longer recording, three sinus P waves in succession fail to conduct. The next one has a consistent PR. A rate change preserves the P-to-QRS link on conducted beats.',
    question: 'Which label preserves the evidence of intermittent conduction?',
    choices: ['Complete AV block', 'Sinus arrest with ventricular escape', 'High-grade second-degree AV block'],
    answer: 2,
    why: 'Several consecutive impulses fail, yet some still reach the ventricles. Complete block would leave atrial impulses unable to drive the QRS.',
    limit: 'A lone P immediately before an escape can be coincidental. Verify the relationship over time and across changes in atrial timing.',
    source: 'https://litfl.com/av-block-2nd-degree-high-grade-av-block/',
  },
  {
    id: 'after-reperfusion', tier: 'advanced', family: 'Wide QRS', rhythm: 'vent.aivr',
    observation: 'After coronary intervention, a broad regular rhythm edges just above a slow sinus rate. Earlier telemetry shows gradual takeover and occasional fusion beats.',
    question: 'What best explains that transition?',
    choices: ['Accelerated idioventricular rhythm', 'Sinus tachycardia with aberrancy', 'Rapid ventricular reentry'],
    answer: 0,
    why: 'A ventricular focus temporarily outruns the sinus node. The modest rate, gradual competition and mixed ventricular activation fit accelerated idioventricular rhythm.',
    limit: 'The rhythm cannot prove successful reperfusion. Compare symptoms, hemodynamics and serial ECGs.',
    source: 'https://litfl.com/accelerated-idioventricular-rhythm-aivr/',
  },
  {
    id: 'before-the-run', tier: 'advanced', family: 'Wide QRS', rhythm: 'vent.torsades',
    observation: 'After a medication change, an adult has recurrent syncope. The preceding sinus ECG shows marked QT prolongation. An earlier run began after a pause.',
    question: 'Which label best fits the changing complexes and the prior ECG?',
    choices: ['Bidirectional VT', 'Torsades de pointes', 'Monomorphic VT with isolated fusion'],
    answer: 1,
    why: 'The complexes wax, wane and change direction over multiple beats. The prolonged QT before the run places this polymorphic VT in the torsades category.',
    limit: 'Inspect repolarization outside the tachycardia. A twisting appearance alone cannot distinguish long-QT torsades from other polymorphic VT.',
    source: 'https://litfl.com/polymorphic-vt-and-torsades-de-pointes-tdp/',
  },
  {
    id: 'new-t-waves', tier: 'advanced', family: 'Repolarization', rhythm: 'electrolyte.hyperk-peaked-t',
    observation: 'An adult with renal failure reports weakness. A separate 12-lead shows new, sharply peaked T waves across several territories. The old ECG had much smaller T waves.',
    question: 'Which interpretation is most defensible?',
    choices: ['A normal variant established by T height', 'Proven regional coronary occlusion', 'Possible hyperkalemia requiring laboratory correlation'],
    answer: 2,
    why: 'The diffuse, narrow-based peaks and renal history raise concern for potassium excess. Early ischemic T waves can also be tall, often with a broader contour and territorial distribution.',
    limit: 'Neither a potassium value nor exclusion of ischemia follows from T shape. Correlate with current labs, symptoms and serial tracings.',
    source: 'https://litfl.com/hyperkalaemia-ecg-library/',
  },
  {
    id: 'independent-clocks', tier: 'ep', family: 'Conduction', rhythm: 'av-block.dissociation',
    observation: 'Atrial activity is slightly slower than the narrow ventricular rhythm. P waves drift through the QRS. In a later segment a faster sinus impulse captures the ventricles.',
    question: 'Which interpretation best explains the later conducted beat?',
    choices: ['Interference dissociation from a competing focus', 'Persistent complete AV block', 'Fixed first-degree AV delay'],
    answer: 0,
    why: 'An accelerated junctional focus can reach the ventricles just ahead of the sinus impulse. When sinus timing changes, a conducted beat demonstrates residual AV conduction.',
    limit: 'AV dissociation describes timing. Confirm the later beat is truly conducted before assigning the mechanism.',
    source: 'https://litfl.com/accelerated-junctional-rhythm-ajr/',
  },
  {
    id: 'atrial-driver', tier: 'ep', family: 'Atrial', rhythm: 'atrial.focal-atrial-tach',
    observation: 'A prior recording shows gradual acceleration. One repeating P shape differs from sinus. During transient AV block the atrial cycle continues unchanged, with distinct gaps between P waves.',
    question: 'Which working diagnosis best accounts for these findings?',
    choices: ['Multifocal atrial tachycardia', 'Focal atrial tachycardia', 'Physiologic sinus tachycardia'],
    answer: 1,
    why: 'A uniform ectopic P pattern suggests one atrial source. Persistence despite interrupted conduction shows the atrial rhythm can continue independently of ventricular activation.',
    limit: 'An isoelectric interval can occur in scar-related reentry. Surface morphology cannot prove automaticity or identify the exact site.',
    source: 'https://litfl.com/atrial-tachycardia-ecg-library/',
  },
  {
    id: 'paired-axes', tier: 'ep', family: 'Wide QRS', rhythm: 'vent.bidirectional-vt',
    observation: 'An adult reports exertional fainting. A separate multilead recording confirms the frontal QRS axis switches back and forth between the same two directions on consecutive beats.',
    question: 'Which pattern fits the strict alternation?',
    choices: ['Torsades de pointes', 'Monomorphic VT with varying voltage', 'Bidirectional ventricular tachycardia'],
    answer: 2,
    why: 'There are two alternating activation patterns. Torsades typically evolves through a sequence of changing directions rather than repeating one pair.',
    limit: 'One lead cannot establish a frontal axis. Consider the exertional history, inherited arrhythmia risk and medication toxicity before assigning a cause.',
    source: 'https://litfl.com/bidirectional-ventricular-tachycardia-bvt-ecg-library/',
  },
  {
    id: 'outflow-clue', tier: 'ep', family: 'Wide QRS', rhythm: 'vent.rvot-vt',
    observation: 'Exercise triggers a regular wide tachycardia. A prior diagnostic 12-lead during a similar run showed AV dissociation, a predominantly negative V1 and tall positive inferior complexes.',
    question: 'Which localization is favored among these possibilities?',
    choices: ['Right ventricular outflow tract', 'Left posterior fascicle', 'Left ventricular apex'],
    answer: 0,
    why: 'The prior left bundle-like shape and inferior axis suggest activation traveling from a high right-sided site toward the inferior leads. AV dissociation supports ventricular origin.',
    limit: 'Nearby left-sided outflow sites can look similar. Review the precordial transition and structural imaging. Definitive localization may require mapping.',
    source: 'https://litfl.com/right-ventricular-outflow-tract-rvot-tachycardia/',
  },
  {
    id: 'rapid-recruitment', tier: 'ep', family: 'Wide QRS', rhythm: 'vent.fascicular-vt',
    observation: 'The tachycardia looks unusually narrow for a ventricular rhythm. A previous episode showed independent atrial activity, right bundle morphology and early Purkinje activation on intracardiac recording.',
    question: 'Which mechanism can explain relatively rapid ventricular activation?',
    choices: ['Atrial flutter with fixed conduction', 'Ventricular tachycardia involving a fascicle', 'Sinus acceleration with rate-related aberrancy'],
    answer: 1,
    why: 'Recruiting specialized conduction tissue early can shorten total ventricular activation time. The prior AV dissociation and mapping data support a fascicular source despite the modest width.',
    limit: 'Width alone does not identify origin. The axis and intracardiac activation sequence help determine the fascicle and whether a reentrant circuit is present.',
    source: 'https://litfl.com/idiopathic-fascicular-left-ventricular-tachycardia/',
  },
  {
    id: 'missing-stimuli', tier: 'ep', family: 'Pacing', rhythm: 'pacer.oversensing',
    observation: 'An implanted demand pacemaker intermittently pauses. During a pause, its stored marker channel labels bursts of lead noise as ventricular beats. No corresponding QRS appears.',
    question: 'Why is the expected pacing stimulus absent?',
    choices: ['Ventricular noncapture', 'Failure to sense native depolarizations', 'Inhibition from oversensing'],
    answer: 2,
    why: 'The device incorrectly counts noise as intrinsic activity and withholds output. Noncapture would follow a delivered stimulus. Undersensing could allow inappropriate stimuli.',
    limit: 'A missing surface spike alone is ambiguous. Review device markers, lead integrity and programmed behavior before identifying the cause.',
    source: 'https://litfl.com/pacemaker-malfunction-ecg-library/',
  },
  {
    id: 'return-limb', tier: 'ep', family: 'Pacing', rhythm: 'pacer.pmt',
    observation: 'A dual-chamber device paces rapidly after a premature ventricular beat. Stored electrograms show each paced ventricle followed by a retrograde atrial event that triggers the next paced ventricle.',
    question: 'What sustains this repeating sequence?',
    choices: ['A ventricular-to-atrial return loop through the tracking device', 'Tracking of a primary sinus acceleration', 'Independent ventricular output from a runaway generator'],
    answer: 0,
    why: 'Retrograde conduction returns the signal to the atrium. The atrial channel senses it and initiates a new AV delay, making the device part of the tachycardia circuit.',
    limit: 'Pacing near the tracking ceiling can also reflect an atrial tachycardia. Verify onset, atrial electrogram morphology and the sequence at termination.',
    source: 'https://litfl.com/pacemaker-malfunction-ecg-library/',
  },
  {
    id: 'proportional-shift', tier: 'ep', family: 'Repolarization', rhythm: 'ischemia.modified-sgarbossa',
    observation: 'An adult with chest pressure has known LBBB. On a separate diagnostic tracing, V2 has a dominant negative QRS, an S wave 8 mm deep and J-point elevation of 2.5 mm.',
    question: 'How does that lead meet the modified Sgarbossa rule?',
    choices: ['Concordant ST elevation', 'Excessive discordant elevation', 'Expected discordance below the proportional criterion'],
    answer: 1,
    why: 'The ST segment moves opposite the main QRS. Elevation is 2.5 ÷ 8, about 31% of S depth. That exceeds the 25% criterion and the elevation is at least 1 mm.',
    limit: 'Use the stated V2 measurement from the separate tracing. Lead II cannot supply that ratio. The finding increases concern for occlusion but does not prove coronary anatomy.',
    source: 'https://litfl.com/sgarbossa-criteria-ecg-library/',
  },
];
