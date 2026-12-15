import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  act, advance, controls, createPatient, debrief, guide, IMPRESSIONS, type Action, type Patient,
} from '../../lib/lounge/games/lead-ii/patient';
import { ALS, MONITOR_RULES, SETTINGS } from '../../lib/lounge/games/lead-ii/clinical';
import { tcpHasElectricalCapture, tcpHasMechanicalCapture } from '../../lib/lounge/games/lead-ii/ecg/monitorInterventions';

type Input = Action | [Action, number] | number;
function run(initial: Patient, ...inputs: Input[]) {
  return inputs.reduce<Patient>((p, input) => typeof input === 'number'
    ? advance(p, input) : typeof input === 'string' ? act(p, input) : act(p, ...input), initial);
}

const scene: Input[] = [1, 'assess', 1, 'pulse', 'cpr', 'oxygen', 'connect', ['impression',0]];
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

import { CALLS } from '../../lib/lounge/games/lead-ii/patient';
import { CASES, MODEL } from '../../lib/lounge/games/lead-ii/clinical';

const shock: Input[] = [...scene, ...defib, 'cycle', 'cpr', 'pulse'];
const nonshock: Input[] = [...scene.slice(0,-1), ['impression',1], 'epi', 'cycle', 'cpr', 'pulse'];
const pickup: Input[] = ['assess', 1, 'pulse', 'connect'];
const pace: Input[] = ['pace', ['current', 80], MODEL.perfusionDelay, 'pulse', 'bp', SETTINGS.bpSec];
const complete: Record<string, Input[]> = {
  '01': shock,
  '02': [...pickup, 'atropine', MODEL.atropineDelay, ...pace],
  '03': [...pickup, 'twelve', SETTINGS.twelveSec, 'reviewed', 'pci', 'aspirin'],
  '04': nonshock,
  '05': nonshock,
  '06': [...pickup, 'sync', ['energy',ALS.monoOrNarrowJ], 'charge', SETTINGS.chargeSec, 'shock', 3, 'pulse'],
  '07': [...pickup, 'bp', 'twelve', SETTINGS.bpSec, 'reviewed', 'consult', 'amiodarone', MODEL.infusionCheck],
  '08': [...pickup, 'vagal', 'adenosine', 4, 'adenosine', 4, 'pulse'],
  '09': [...pickup, 'bp', 'twelve', SETTINGS.bpSec, 'reviewed', 'consult'],
  '10': [...pickup, ...pace],
  '11': shock,
  '12': [...pickup, 'consult', 'calcium', MODEL.calciumDelay, 'pulse'],
  '13': [...pickup, 'leads'],
};

test('All adult calls have variable dispatch and can be won or lost with reproducible scoring', () => {
  assert.ok(CALLS.length >= 13);
  assert.equal(new Set(CALLS.map(c => c.id)).size, CALLS.length);
  assert.equal(new Set(CALLS.map(c => c.difficulty)).size, 3);
  for (const {id} of CALLS) {
    const dispatch = new Set<string>();
    for (const seed of [0,1,2,37,264,9909]) {
      const p = createPatient(seed, id);
      dispatch.add(p.dispatch);
      const expected = run(p, ...complete[id]);
      assert.equal(expected.outcome, 'won', id + ' · ' + expected.message);
      assert.ok(debrief(expected).score > 0 && debrief(expected).score <= 100);
      assert.equal(advance(p, 1800).outcome, 'lost', id);
      assert.equal(debrief(advance(p, 1800)).score, 0);
    }
    assert.ok(dispatch.size > 1, id);
  }
});

test('Scored control text and observations do not expose diagnostic labels or internal IDs', () => {
  for (const c of CASES) {
    let p = createPatient(1,c.id);
    const check = () => {
      const text = [c.title,c.dispatch,p.dispatch,p.message,...IMPRESSIONS,...controls(p).map(item=>item.label)].join(' ');
      assert.ok(!text.includes(c.rhythm) && !text.includes(c.diagnosis));
      assert.doesNotMatch(text,/\b(?:vf|vfib|vt|pea|svt|af|rvr|stemi)\b|fibrillation|tachycardia|bradycardia|torsades|heart block|asystole|hyperkalemia|sinus rhythm/i);
    };
    check();
    for (const input of complete[c.id]) {
      p = run(p,input);
      if (p.outcome === 'playing') check();
    }
  }
});

test('Electrical and mechanical reassessment are independent in a pacing call', () => {
  const p = run(createPatient(4,'02'), ...pickup, 'atropine', 15, 'pace', ['current',40], 'bp', 12);
  assert.equal(p.capturedAt, undefined);
  const q = run(p, ['current',80], MODEL.perfusionDelay, 'pulse');
  assert.equal(q.outcome,'playing');
  assert.ok(q.perfusion > p.perfusion);
  assert.equal(run(q,'bp',SETTINGS.bpSec).outcome,'won');
  const lost = run(q,'pace','bp',SETTINGS.bpSec);
  assert.ok(lost.perfusion < q.perfusion);
  assert.equal(lost.outcome,'playing');
});

test('Unsafe energy delivery can deteriorate an initially well patient', () => {
  const p = run(createPatient(6,'13'), 'connect','charge',SETTINGS.chargeSec,'shock',1);
  assert.equal(p.outcome,'lost');
  assert.equal(p.pulse,false);
  assert.ok(debrief(p).late.length > 0);
});

test('A nonshockable call needs oxygen, compressions and appropriate drug timing', () => {
  const p = run(createPatient(7,'04'),'connect','pulse','cpr','epi');
  assert.equal(run(p,'cycle').pulse,false);
  assert.equal(run(p,'oxygen','cycle').pulse,true);
  assert.ok(controls(advance(p, ALS.repeatMinSec - 1)).find(c=>c.id==='epi')?.disabled);
  assert.equal(controls(advance(p, ALS.repeatMinSec)).find(c=>c.id==='epi')?.disabled,false);
  assert.equal(run(p,'cpr','charge',SETTINGS.chargeSec,'shock',1).pulse,false);
});

test('Failed shock does not bypass the post-shock cycle or loop through unreviewed cycles', () => {
  const p = run(createPatient(6,'01'), ...scene, ['energy',50], ...defib);
  assert.equal(p.shockAt, undefined);
  assert.equal(p.rhythm, 'vent.vfib');
  assert.match(guide(p),/Continue CPR/);
  const paused = act(p, 'cycle');
  assert.equal(paused.cycleLeft, 0);
  assert.equal(act(paused,'cycle').time, paused.time);
  assert.equal(paused.outcome, 'playing');
  const end = run(paused,'cpr','cpr',['energy',ALS.defibJ],...defib,'cycle','cpr','pulse');
  assert.equal(end.outcome,'won');
  assert.ok(debrief(end).score < 100);
});

test('Response delays and deterioration use simulated time, independent of frame cadence', () => {
  assert.equal(advance(createPatient(8,'01'), MODEL.untreatedChange).rhythm,'vent.vfib-fine');
  assert.equal(advance(createPatient(2,'04'), MODEL.untreatedChange).rhythm,'vent.asystole');
  const p = run(createPatient(17,undefined,'sinus.bradycardia'),'atropine');
  assert.equal(advance(p,MODEL.atropineDelay - 1).rhythm,'sinus.bradycardia');
  assert.equal(advance(p,MODEL.atropineDelay).rhythm,'sinus.normal');
  const q = run(createPatient(3, undefined,'vent.vtach-stable'),'amiodarone');
  assert.equal(advance(q,ALS.infusionMin * 60 - 1).rhythm,'vent.vtach-stable');
  assert.equal(advance(q,ALS.infusionMin * 60).rhythm,'sinus.normal');
  const initial = run(createPatient(1,'01'), ...scene, ...defib);
  let stepped = initial;
  for (let i=0; i<ALS.cprSec*4; i++) stepped = advance(stepped,0.25);
  assert.deepEqual(stepped, advance(initial, ALS.cprSec));
});

test('Recognition credits an optional correct initial impression and uses the final revision time', () => {
  const p = run(createPatient(31,'01'), ...scene.slice(0,-1));
  const a = act(p,'impression',0);
  const b = act(p,'impression',1);
  assert.equal(a.message,b.message);
  assert.equal(debrief(a).events.length, 0);
  assert.equal(debrief(b).title,'Exercise in progress');
  assert.deepEqual(controls(a), controls(b));
  const revised = run(b, 35, ['impression',0]);
  assert.equal(revised.impressionAt,p.time+35);
  assert.equal(revised.revisions,1);
  const finish = (q:Patient) => debrief(run(q,...defib,'cycle','cpr','pulse'));
  assert.equal(finish(a).score,100);
  assert.equal(finish(p).score,90);
  assert.equal(finish(b).score,90);
  assert.ok(finish(revised).score < finish(a).score);
  assert.ok(finish(revised).score > finish(b).score);
  assert.equal(act(a,'impression',-1),a);
  assert.equal(act(a,'impression',0.5),a);
});

test('Stable calls retain the tracing until the player closes the completed recording', () => {
  for (const id of ['07','09']) {
    const p = run(createPatient(33,id),...pickup,'bp','consult',SETTINGS.bpSec);
    const q = run(id === '07' ? act(p,'amiodarone') : p,'twelve','reviewed',SETTINGS.twelveSec,5);
    assert.equal(q.twelve,true);
    assert.equal(q.outcome,'playing');
    assert.equal(act(q,'reviewed').outcome,'won');
  }
});

test('An inappropriate intervention reduces credit even when the patient recovers', () => {
  const p = run(createPatient(21,'13'),...pickup,['impression',9]);
  const wrong = act(p,'epi');
  assert.equal(wrong.lastEpi,undefined);
  assert.equal(wrong.unsafe.length,1);
  const clean = run(p,'leads');
  const held = run(wrong,'leads');
  assert.equal(held.outcome,'won');
  assert.ok(debrief(held).score < debrief(clean).score);
  const vt = run(createPatient(21,'07'),...pickup,'adenosine');
  assert.equal(vt.effect,undefined);
  assert.equal(vt.pulse,true);
});

test('Pacing at a new rate requires fresh confirmation of perfusion', () => {
  for (const id of ['02','10']) {
    const slow = run(createPatient(4,id), ...pickup, 'pace', ['pacerRate',35], ['current',80],
      MODEL.perfusionDelay, 'bp', SETTINGS.bpSec, 'pulse');
    assert.equal(slow.outcome,'playing');
    const changed = run(slow,['pacerRate',70],MODEL.perfusionDelay,'pulse');
    assert.equal(changed.outcome,'playing');
    assert.equal(run(changed,'bp',SETTINGS.bpSec).outcome,'won');
  }
});

test('A charge and a transient drug waveform cannot overlap', () => {
  const p = run(createPatient(4,'08'), ...pickup, 'sync','charge',SETTINGS.chargeSec);
  assert.equal(act(p,'adenosine'),p);
  const treated = run(p,'charge','adenosine',1);
  assert.ok(treated.effect);
  assert.equal(act(treated,'charge'),treated);
  assert.equal(act(treated,'shock'),treated);
});

test('Post-shock pauses count even when compressions were never started before charging', () => {
  const p = run(createPatient(4,'01'), ...pickup, 'oxygen', ['impression',0], 30, 'charge',
    SETTINGS.chargeSec, 'shock', 45, 'cpr', 'cycle', 'cpr','pulse');
  assert.equal(p.outcome,'won');
  assert.ok(p.interruption >= 45);
  assert.ok(debrief(p).score < 60);
  assert.match(debrief(p).late.join(' '),/First compressions/);
});
