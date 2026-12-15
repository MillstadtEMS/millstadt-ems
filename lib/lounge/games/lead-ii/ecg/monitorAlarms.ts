/** Instrument alarms use measured channels only. No diagnosis is available
 * to the display or announced to the learner, even in Free Monitor. */
import { MONITOR_RULES } from '../clinical';
import type { RhythmId } from './types';

export type AlarmSeverity = 'critical' | 'warning' | 'advisory';

export interface AlarmDecisionInput {
  /** Legacy caller compatibility only. Never used to determine the alarm. */
  rhythmId?: RhythmId;
  /** null while acquiring, zero only after sustained absence of QRS. */
  heartRate: number | null;
  hrHigh?: number;
  hrLow?: number;
  spo2?: number | null;
  spo2Low?: number;
  artifactActive?: boolean;
  /** Monotonic simulation milliseconds. Caller records actual tones only. */
  lastFiredMs: Partial<Record<AlarmSeverity, number>>;
  nowMs: number;
}

export interface AlarmDecision {
  severity: AlarmSeverity | null;
  message: string | null;
  shouldFireTone: boolean;
}

export const ALARM_THROTTLE_MS = MONITOR_RULES.repeatMs;

export function decideAlarm(input: AlarmDecisionInput): AlarmDecision {
  const { heartRate: hr, spo2 } = input;
  function active(severity: AlarmSeverity, message: string): AlarmDecision {
    const last = input.lastFiredMs[severity];
    return {
      severity, message,
      shouldFireTone: last === undefined || input.nowMs - last >= ALARM_THROTTLE_MS[severity],
    };
  }
  if (hr !== null && Number.isFinite(hr) && hr >= 0) {
    if (hr === 0) return active('critical', 'NO QRS DETECTED');
    if (hr < MONITOR_RULES.criticalLow) return active('critical', 'HEART RATE VERY LOW');
    if (hr > MONITOR_RULES.criticalHigh) return active('critical', 'HEART RATE VERY HIGH');
    if (hr < (input.hrLow ?? MONITOR_RULES.hrLow)) return active('warning', 'HEART RATE LOW');
    if (hr > (input.hrHigh ?? MONITOR_RULES.hrHigh)) return active('warning', 'HEART RATE HIGH');
  }
  if (spo2 != null && spo2 > 0 && spo2 < (input.spo2Low ?? MONITOR_RULES.spo2Low)) {
    return active('warning', 'OXYGEN SATURATION LOW');
  }
  if (input.artifactActive) return active('advisory', 'CHECK SIGNAL');
  return { severity: null, message: null, shouldFireTone: false };
}
