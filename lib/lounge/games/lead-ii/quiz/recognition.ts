import type { RhythmId } from "../ecg/types";

// Fictional adult practice, pending clinical review. Clues describe the paired
// examples at 25 mm/s. Keep the clinical report alongside the strip.
// Evidence and limits: docs/LEAD_II_CLINICAL_REVIEW.md and docs/LEAD_II_AZ.md.
export const recognition: Partial<Record<RhythmId, { look: string; compare: RhythmId; contrast: string }>> = {
  "sinus.normal": {
    look: "Find a matching upright P wave before each narrow QRS, with a steady gap between them.",
    compare: "av-block.first-degree",
    contrast: "In first-degree block, the interval from P onset to QRS onset exceeds one large box.",
  },
  "sinus.tachycardia": {
    look: "Look for matching sinus P waves before each QRS, sometimes tucked into the preceding T wave.",
    compare: "atrial.svt",
    contrast: "The SVT example has less distinct P waves, so check the reported onset as well.",
  },
  "sinus.bradycardia": {
    look: "Count more than five large boxes between R peaks and check for a P before every QRS.",
    compare: "av-block.2-1",
    contrast: "In the 2-to-1 example, an extra P wave falls between the conducted beats.",
  },
  "atrial.fib": {
    look: "Follow the unpredictably spaced R peaks and check the clean leads for absent P waves.",
    compare: "atrial.mat",
    contrast: "MAT also has uneven spacing, but you can identify at least three distinct P shapes.",
  },
  "atrial.flutter": {
    look: "Trace the evenly spaced atrial waves between QRS complexes and across the T waves.",
    compare: "atrial.fib",
    contrast: "Atrial fibrillation lacks that repeating atrial pattern, even when the baseline looks wavy.",
  },
  "vent.vtach-stable": {
    look: "Follow the rapid run of wide QRS complexes with nearly the same shape throughout.",
    compare: "vent.torsades",
    contrast: "The torsades example changes shape and direction repeatedly, and its report documents a prolonged preceding QT.",
  },
  "vent.vfib": {
    look: "Look for large, chaotic waves without a recognizable QRS and check the second lead report.",
    compare: "vent.torsades",
    contrast: "The torsades example still has a sequence of wide complexes despite their changing shape.",
  },
  "av-block.first-degree": {
    look: "Measure from each P onset to QRS onset and look for a consistent delay over one large box.",
    compare: "av-block.second-mobitz-i",
    contrast: "In Wenckebach, that interval lengthens until a P wave has no following QRS.",
  },
  "vent.asystole": {
    look: "Look for absent ventricular activity and check the report for lead contact and a second view.",
    compare: "vent.vfib-fine",
    contrast: "Fine VF can look almost flat in one lead, so a single quiet trace is inconclusive.",
  },
  "atrial.pac": {
    look: "Find the early P wave with a different contour, sometimes changing the preceding T wave.",
    compare: "vent.pvc",
    contrast: "The PVC example has an early wide complex without a preceding early P wave.",
  },
  "vent.pvc": {
    look: "Spot a premature wide complex that breaks the regular pattern of narrower beats.",
    compare: "atrial.pac",
    contrast: "An early P wave favors a PAC, which can also conduct with a wide QRS.",
  },
  "atrial.svt": {
    look: "Track the fast, regular narrow complexes and check whether separate sinus P waves are visible.",
    compare: "sinus.tachycardia",
    contrast: "The sinus example has matching P waves before each QRS, and the onset history helps distinguish them.",
  },
  "junctional.rhythm": {
    look: "Find the inverted P near each narrow QRS and count the long gaps between beats.",
    compare: "sinus.bradycardia",
    contrast: "The slow sinus example retains the same upright P before each QRS in Lead II.",
  },
  "junctional.accelerated": {
    look: "Find an inverted P close to each narrow QRS, then measure the steady rate.",
    compare: "junctional.rhythm",
    contrast: "The slower junctional example has similar complexes with more large boxes between successive R peaks.",
  },
  "vent.aivr": {
    look: "Measure the regular wide beats, then check the report for gradual onset and earlier fusion.",
    compare: "vent.idioventricular",
    contrast: "The slower ventricular escape example has longer gaps between similar wide beats.",
  },
  "atrial.mat": {
    look: "Find three different P shapes on a fast, irregular strip with flat segments between atrial waves.",
    compare: "atrial.fib",
    contrast: "Atrial fibrillation lacks distinct P waves that you can repeatedly identify and compare.",
  },
  "vent.vfib-fine": {
    look: "Look for small irregular oscillations without recognizable QRS complexes and check the additional lead findings.",
    compare: "vent.asystole",
    contrast: "Apparent flatness can reflect scale or poor contact, so verify the signal before calling asystole.",
  },
  "pacer.ventricular": {
    look: "Find the thin pacing spike immediately before each wide QRS in this example.",
    compare: "pacer.atrial",
    contrast: "The atrial pacing spike precedes a P wave, with a delay before the QRS.",
  },
  "pacer.atrial": {
    look: "Follow the spike into a P wave, then measure the interval before the QRS.",
    compare: "pacer.av",
    contrast: "The dual-chamber example adds a second spike immediately before the ventricular complex.",
  },
  "av-block.second-mobitz-i": {
    look: "Compare successive PR intervals as they lengthen, then shorten after a P wave without a QRS.",
    compare: "av-block.second-mobitz-ii",
    contrast: "The Mobitz II example keeps a steady atrial rhythm and matching PR intervals across the pause.",
  },
  "av-block.second-mobitz-ii": {
    look: "Check steady P spacing and equal conducted PR intervals before and after an isolated blocked P.",
    compare: "av-block.2-1",
    contrast: "With every other P blocked, consecutive conducted beats are missing, so the subtype remains uncertain.",
  },
  "av-block.third-degree": {
    look: "March out faster P waves and slower QRS complexes separately, watching the apparent PR interval shift.",
    compare: "av-block.dissociation",
    contrast: "Independent timing alone cannot establish complete block, so compare both rates and the longer recording.",
  },
  "av-block.2-1": {
    look: "Count two evenly spaced P waves per QRS and check the T waves for hidden atrial activity.",
    compare: "av-block.second-mobitz-i",
    contrast: "Wenckebach shows a changing PR sequence that isolated 2-to-1 conduction cannot reveal.",
  },
  "vent.torsades": {
    look: "Watch wide complexes change height and direction, then check the report for a prolonged preceding QTc.",
    compare: "vent.vtach-stable",
    contrast: "Monomorphic VT keeps a similar shape throughout, while twisting alone cannot establish torsades.",
  },
  "pacer.av": {
    look: "Trace each pair of spikes, one before the P wave and another before the QRS.",
    compare: "pacer.ventricular",
    contrast: "In the ventricular pacing example, only the spike before the QRS is visible.",
  },
  "sinus.arrest": {
    look: "Mark the usual P spacing and check whether an expected P wave disappears during the pause.",
    compare: "av-block.second-mobitz-ii",
    contrast: "P waves continue through the blocked beat, while a missing P alone cannot prove sinus arrest.",
  },
  "atrial.wandering-pacemaker": {
    look: "Compare at least three P shapes, uneven beat spacing and changing PR intervals across the strip.",
    compare: "atrial.mat",
    contrast: "MAT also has changing P shapes, but its atrial rate exceeds 100 beats per minute.",
  },
  "vent.idioventricular": {
    look: "Measure the long gaps between wide escape beats and check for absent P waves and spikes.",
    compare: "vent.aivr",
    contrast: "The accelerated example has closer wide beats, although rate alone cannot establish their origin.",
  },
  "av-block.dissociation": {
    look: "Follow P waves drifting past the narrow QRS complexes, which repeat slightly faster here.",
    compare: "av-block.third-degree",
    contrast: "In complete block here, atrial activity is faster and the longer record shows no conducted beats.",
  },
};
