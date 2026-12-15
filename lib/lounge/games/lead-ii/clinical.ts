/**
 * Adult training model • Draft: awaiting clinical review
 *
 * Simulator settings are illustrative unless explicitly sourced to a guideline.
 * They carry no local protocol or device authority.
 */
export const MONITOR_RULES = {
  // Fictional instrument presets, 2026-12-14. Alarms cue assessment only.
  // Synthetic detector averaging, pleth response and graph scale (same date).
  qrsTimeoutSec: 4,
  rrIntervals: 4,
  pulseDelaySec: 0.16,
  capnoScale: 60,
  earlyPvcRatio: 0.8,
  pvcStrength: 0.4,
  hrLow: 40,
  hrHigh: 140,
  criticalLow: 30,
  criticalHigh: 180,
  spo2Low: 90,
  repeatMs: { critical: 2_000, warning: 4_000, advisory: 8_000 },

  // Doukky et al., May 2003, https://pmc.ncbi.nlm.nih.gov/articles/PMC6376978/
  // 40–80 mA often sufficient in minimally compromised patients. The default
  // here is synthetic. Capture depends on the patient. Check perfusion
  // independently. Rate and maximum output are fictional device settings.
  captureThresholdMa: 65,
  pacingRateBpm: 70,
  maxPacingRateBpm: 180,
  maxCurrentMa: 200,

  // AHA Adult Advanced Life Support (2025), sections on cardioversion and
  // cardiac arrest, https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support
  // Sync targets the R wave. Timeouts, signal blanking and AV block duration
  // are visual model assumptions (2026-12-14), never treatment timers.
  // Part 9, polymorphic ventricular tachycardia: unreliable synchronization.
  unreliableSync: ['vent.torsades', 'vent.polymorphic-vt'],
  syncTimeoutSec: 4,
  shockBlankSec: 0.6,
  pauseStartSec: 0.75,
  pauseEndSec: 3.1,
  // Illustrative flutter-wave frequency during simulated AV block.
  flutterWavesPerMinute: 300,
  // Fictional compression artifact within the 100–120/min AHA 2025 adult BLS
  // range. https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support
  compressionsPerMinute: 110,
} as const;
