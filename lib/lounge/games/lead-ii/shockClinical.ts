/**
 * Adult Free Monitor • Draft: awaiting clinical review • 2026-12-14
 * Each source supports a mechanism. None validates the simulator's timing,
 * sensing performance, branch frequencies, prognosis or suitability for care.
 */
export const SHOCK_SOURCES = {
  // AHA 2025 Part 9 §§ 8, 15–17. VF risk in repolarization, polymorphic VT.
  als: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support/',
  // Two cases of external synchronization on T in pre-excited AF (2018).
  mistimedCardioversion: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5832085/',
  // Complementary mechanisms in an early ventricular beat on T (2022).
  rOnT: 'https://pubmed.ncbi.nlm.nih.gov/35364332/',
  // ICD case (2015). Tall T oversensing is an analogy for our fictional sensor.
  tallT: 'https://pubmed.ncbi.nlm.nih.gov/26702322/',
  // FinCV (2013). Rare pauses and bradyarrhythmias after AF cardioversion.
  sinusSuppression: 'https://pubmed.ncbi.nlm.nih.gov/23687124/',
  // Niemann et al. (2001). VF termination can leave PEA or asystole.
  postShockArrest: 'https://pubmed.ncbi.nlm.nih.gov/11801841/',
} as const;

// Fictional 2026-12-14 simulation parameters. The peak tolerance groups
// nearby samples on drawn T waves. It cannot locate a clinical vulnerable
// period. No modeled timing outside this tolerance implies safe delivery.
export const SHOCK_MODEL = {
  prominentT: ['electrolyte.hyperk-peaked-t', 'electrolyte.hyperk-progression'],
  noDiscreteTarget: ['vent.asystole', 'vent.vfib', 'vent.vfib-fine', 'vent.flutter', 'electrolyte.hyperk-sine-wave'],
  af: ['atrial.fib', 'atrial.fib-rvr'],
  peakToleranceSec: 0.040,
  narrowPeakToleranceSec: 0.020,
  shortPauseSec: 1.6,
  afPauseSec: 5.6,
  // A teaching rotation oversamples rare complications. Separate sensing
  // from susceptibility. Only a delivery advances the response column.
  variants: [
    { oversense: false, susceptible: false, pause: false, response: 'conversion' },
    { oversense: true,  susceptible: true,  pause: false, response: 'conversion' },
    { oversense: false, susceptible: true,  pause: false, response: 'conversion' },
    { oversense: true,  susceptible: false, pause: false, response: 'persistent' },
    { oversense: false, susceptible: false, pause: true,  response: 'pea' },
    { oversense: true,  susceptible: true,  pause: false, response: 'conversion' },
    { oversense: false, susceptible: true,  pause: true,  response: 'asystole' },
    { oversense: true,  susceptible: false, pause: true,  response: 'conversion' },
  ],
} as const;
