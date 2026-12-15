import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  act, advance, controls, createPatient, debrief, guide, type Action, type Patient,
} from '../../lib/lounge/games/lead-ii/patient';
import { ALS, MONITOR_RULES, SETTINGS } from '../../lib/lounge/games/lead-ii/clinical';
import { tcpHasElectricalCapture, tcpHasMechanicalCapture } from '../../lib/lounge/games/lead-ii/ecg/monitorInterventions';

type Input = Action | [Action, number] | number;
function run(initial: Patient, ...inputs: Input[]) {
  return inputs.reduce<Patient>((p, input) => typeof input === 'number'
    ? advance(p, input) : typeof input === 'string' ? act(p, input) : act(p, ...input), initial);
}

const scene: Input[] = [1, 'assess', 1, 'pulse', 'cpr', 'oxygen', 'connect'];
const defib: Input[] = ['charge', SETTINGS.chargeSec, 'cpr', 'shock', 'cpr', 1];

test('Guided call is reproducible and requires mechanical reassessment at the rhythm check', () => {
  const p = createPatient(12, '01');
  assert.ok(!p.connected);
  const before = run(p, ...scene, ...defib);
  assert.equal(before.script?.kind, 'cpr-artifact');
  assert.equal(before.rhythm, 'vent.pea');
  assert.equal(before.pulse, false);
  const after = run(before, 'cycle');
  assert.equal(after.pulse, true);
  assert.equal(after.time, before.shockAt! + ALS.cprSec);
  assert.equal(after.outcome, 'playing');
  assert.equal(run(after, 'pulse').outcome, 'playing');
  const end = run(after, 'cpr', 'pulse');
  assert.equal(end.outcome, 'won');
  assert.equal(debrief(end).score, 100);
  assert.deepEqual(end, run(createPatient(12, '01'), ...scene, ...defib, 'cycle', 'cpr', 'pulse'));
  assert.equal(p.time, 0);
  assert.equal(p.events.length, 1);
  const delayed = run(p, 25, ...scene, ...defib, 'cpr', 20, 'cpr', 'cycle', 'cpr', 'pulse');
  assert.equal(delayed.outcome, 'won');
  assert.ok(debrief(delayed).score < debrief(end).score);
  assert.ok(!/\bvf\b|fibrillation|pulseless electrical/i.test([p,before,after].map(q =>
    [guide(q), q.dispatch, q.message, ...controls(q).map(c => c.label)].join(' ')).join(' ')));
  assert.equal(advance(p, 1800).outcome, 'lost');
});

test('A shock is interlocked with charging and CPR, can be disarmed, and sync will not fire into chaos', () => {
  const p = run(createPatient(9, '01'), ...scene, 'charge');
  assert.equal(run(p,'shock').charge, 'charging');
  const charged = advance(p, SETTINGS.chargeSec);
  assert.equal(run(charged, 'shock').charge, 'ready');
  assert.equal(run(charged, 'charge').charge, 'off');
  const waiting = run(charged, 'sync', 'cpr', 'shock');
  assert.equal(waiting.charge, 'pending');
  const timeout = advance(waiting, MONITOR_RULES.syncTimeoutSec);
  assert.equal(timeout.charge, 'off');
  assert.equal(timeout.shockAt, undefined);
  assert.equal(timeout.rhythm, p.rhythm);
});

test('PEA never has a pulse even if TCP captures electrically', () => {
  const p = createPatient(4, undefined, 'vent.pea');
  for (const current of [0,50,100,200]) {
    const q = run(p, 'pace', ['current',current], 'bp', SETTINGS.bpSec);
    assert.equal(q.script?.kind, 'tcp');
    assert.equal(q.pulse, false);
    assert.equal(q.perfusion, 0);
    assert.equal(q.nibp, 'Failed');
    assert.equal(q.spo2, 0);
    assert.equal(tcpHasElectricalCapture(q.script!), current >= 100);
    assert.equal(tcpHasMechanicalCapture(q.script!), false);
    assert.equal(advance(q, 1800).pulse, false);
  }
});

test('A cuff takes time, and a recording is interrupted by motion', () => {
  const p = createPatient(123);
  const early = run(p, 'bp', 'twelve', 1);
  assert.equal(early.nibp, '—');
  assert.equal(early.twelve, false);
  const later = run(early, 'motion', SETTINGS.bpSec);
  assert.equal(later.twelve, false);
  assert.match(later.nibp, /^\d+\/\d+$/);
  assert.equal(run(later, 'leads', 'twelve', SETTINGS.twelveSec).twelve, true);
});
