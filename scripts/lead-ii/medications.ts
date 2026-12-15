import test from "node:test";
import assert from "node:assert/strict";
import { act, advance, controls, createPatient, ecgSettings, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { ALS, assessment, CASES, physiology, SETTINGS } from "@/lib/lounge/games/lead-ii/clinical";
import { DRUG_SIM, MEDICATION_LABEL, type MedicationId } from "@/lib/lounge/games/lead-ii/medicationClinical";
import { calciumOrderAvailable, calciumOrderText, medicationStatus, medicationWarning, runningInfusion } from "@/lib/lounge/games/lead-ii/medications";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { SignalRing } from "@/components/lounge/games/lead-ii/monitorSignal";
import { WAVEFORM_GENERATORS } from "@/lib/lounge/games/lead-ii/ecg/waveform";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";

const free=(seed:number,id:RhythmId="sinus.normal")=>createPatient(seed,undefined,id);
const sys=(p:Patient)=>Number(physiology(p).pressure.split("/")[0]);
const status=(p:Patient)=>medicationStatus(p)[0];
const medicine=Object.keys(MEDICATION_LABEL) as MedicationId[];
const {usual,resistant,susceptible,severe}=DRUG_SIM;

test("Epinephrine with circulation changes actual pressure, electrical rate and symptoms before a seeded malignant course",()=>{
  const healthy=free(severe);
  assert.match(medicationWarning(healthy,"epi")!,/with a pulse/);
  const initial=act(healthy,"epi");
  assert.equal(initial.unsafe.length,1);
  assert.equal(initial.lastEpi,0);
  assert.equal(act(initial,"epi"),initial);
  assert.equal(initial.rate,healthy.rate);
  const high=advance(act(initial,"bp"),SETTINGS.bpSec);
  assert.equal(high.rhythm,"sinus.tachycardia");
  assert.ok(high.rate>150 && sys(high)>200);
  assert.equal(high.nibp,physiology(high).pressure);
  assert.match(assessment(high),/headache/);
  assert.ok(high.rr>healthy.rr);
  const ectopy=advance(initial,18);
  assert.equal(ectopy.rhythm,"vent.bigeminy");
  assert.equal(advance(initial,28).rhythm,"vent.vtach-stable");
  const collapse=advance(initial,36);
  assert.equal(collapse.rhythm,"vent.vfib");
  assert.equal(collapse.pulse,false);
  assert.equal(collapse.perfusion,0);
  assert.equal(physiology(collapse).pressure,"Failed");
  assert.match(act(collapse,"pulse").message,/No central pulse/);
  for(const seed of [usual,resistant,susceptible]) {
    const p=act(free(seed),"epi");
    assert.ok(advance(p,12).rate>150);
    const later=advance(p,180);
    assert.equal(later.rhythm,"sinus.normal");
    assert.ok(later.pulse);
    assert.ok(sys(later)<140);
  }
});

test("Arrest use requires assessment and CPR. A dose alone never manufactures circulation",()=>{
  for (const id of ["vent.pea","vent.asystole"] as const) {
    const start=free(usual,id);
    const held=act(start,"epi");
    assert.equal(held.lastEpi,undefined);
    assert.equal(held.drugs.length,0);
    const during=act(act(act(act(start,"pulse"),"cpr"),"oxygen"),"epi");
    assert.equal(during.lastEpi,0);
    assert.equal(during.unsafe.length,0);
    const later=advance(during,120);
    assert.ok(!later.pulse && later.perfusion===0 && later.spo2===0);
    assert.ok(later.etco2>0);
    assert.equal(sys(later).toString(),"NaN");
    assert.equal(act(later,"epi"),later);
    assert.equal(act(advance(during,ALS.repeatMinSec),"epi").lastEpi,ALS.repeatMinSec);
  }
});

test("NIBP remains a timestamped cuff sample and a lost pulse clears any held pressure",()=>{
  const before=advance(act(free(severe),"bp"),SETTINGS.bpSec);
  assert.equal(before.nibpAt,SETTINGS.bpSec);
  const exposure=act(before,"epi");
  assert.equal(exposure.nibp,before.nibp);
  assert.ok(exposure.nibpStale);
  const after=advance(act(exposure,"bp"),SETTINGS.bpSec);
  assert.notEqual(after.nibp,before.nibp);
  assert.equal(after.nibpAt,2*SETTINGS.bpSec);
  assert.equal(after.nibpStale,false);
  const lost=advance(after,24);
  assert.equal(lost.nibpAt,undefined);
  assert.equal(lost.nibp,"—");
  assert.equal(lost.pressureAt,undefined);
  const failed=advance(act(lost,"bp"),SETTINGS.bpSec);
  assert.equal(failed.nibp,"Failed");
  assert.equal(failed.nibpAt,undefined);
});

test("Pacing suppresses the scripted rhythm change without announcing a collapse or discarding the exposure",()=>{
  const start=act(free(severe),"epi");
  const paced=act(advance(start,1),"pace");
  const after=advance(paced,36);
  assert.ok(after.pacing && after.pulse && after.rhythm==="sinus.normal");
  assert.ok(status(after).risk && !status(after).stopped);
  assert.ok(sys(advance(paced,11))>sys(start),"the pressure effect still develops");
  const skipped=/early wide beats|abrupt rapid wide|unresponsive|no normal breathing/i;
  for (const text of [after.message,status(after).observation,assessment(after),...after.events.map(e=>e.label)]) {
    assert.doesNotMatch(text,skipped);
  }
  assert.match(status(after).observation,/reassess/i);
  assert.ok(advance(act(after,"pace"),5).pulse,"a skipped stage cannot fire later");
  const actual=advance(start,37);
  assert.equal(actual.rhythm,"vent.vfib");
  assert.ok(!actual.pulse);
  assert.match(status(actual).observation,/unresponsive/i,"a parallel replay must retain the original response");
});

test("A suppressed electrical response cannot announce ectopy, a faster pulse or a successful conversion",()=>{
  const blocked=free(susceptible,"av-block.third-degree");
  const ectopy=advance(act(blocked,"epi"),18);
  assert.equal(ectopy.rhythm,blocked.rhythm);
  assert.doesNotMatch(status(ectopy).observation,/wide beats/i);
  assert.ok(status(ectopy).risk);
  const fast=advance(act(act(free(usual),"atropine"),"pace"),45);
  assert.equal(fast.rhythm,"sinus.normal");
  assert.doesNotMatch(status(fast).observation,/fast pulse/i);
  const ordered=act(act(free(usual,"vent.vtach-stable"),"consult"),"lidocaine");
  const held=advance(act(ordered,"pace"),91);
  assert.equal(held.rhythm,"vent.vtach-stable");
  assert.ok(status(held).running);
  assert.doesNotMatch(status(held).observation,/complexes narrow|feels better/i);
  assert.ok(!held.events.some(e=>/complexes narrow/i.test(e.label)));
  assert.equal(advance(ordered,91).rhythm,"sinus.normal");
});

test("Maintenance infusion needs a prior order and context; suppression, persistence and interruption remain distinct",()=>{
  const initial=free(usual,"vent.vtach-stable");
  assert.match(medicationWarning(initial,"lidocaine")!,/No confirmed/);
  const given=act(act(initial,"consult"),"lidocaine");
  assert.ok(status(given).running && !status(given).risk);
  assert.equal(act(given,"lidocaine"),given);
  assert.equal(act(given,"amiodarone"),given);
  assert.equal(advance(given,89).rhythm,"vent.vtach-stable");
  assert.equal(advance(given,90).rhythm,"sinus.normal");
  assert.equal(advance(given,410).rhythm,"sinus.normal");
  const stopped=act(advance(given,60),"stopInfusion");
  assert.ok(status(stopped).stopped && !runningInfusion(stopped));
  assert.equal(act(stopped,"stopInfusion"),stopped);
  assert.equal(advance(stopped,600).rhythm,"vent.vtach-stable");
  const resistantCase=act(act(free(resistant,"vent.vtach-stable"),"consult"),"lidocaine");
  assert.equal(advance(resistantCase,120).rhythm,"vent.vtach-stable");
  assert.equal(advance(given,0),given);
});

test("Lidocaine toxicity needs repeated low perfusion observations for the focal warning. No automatic stroke diagnosis",()=>{
  const infusion=act(free(susceptible),"lidocaine");
  assert.equal(infusion.unsafe.length,1);
  const early=advance(infusion,15);
  assert.match(assessment(early),/Ringing/);
  const falling=advance(infusion,45);
  assert.ok(sys(falling)<80 && falling.rate<60);
  assert.ok(falling.spo2>90,"bradycardia must not introduce a second patient history");
  const warning=advance(infusion,150);
  assert.ok(warning.drugs[0].neurologicConcern);
  assert.match(status(warning).observation,/speech difficulty/);
  assert.doesNotMatch(status(warning).observation,/infarct|stroke confirmed|watershed/i);
  const delayed=advance(act(warning,"stopInfusion"),120);
  assert.ok(sys(delayed)>100);
  assert.match(assessment(delayed),/speaking/);
  const stop=act(falling,"stopInfusion");
  assert.equal(sys(stop),sys(falling),"stopping cannot instantly restore pressure");
  const observed=advance(stop,180);
  assert.equal(observed.rhythm,"sinus.normal");
  assert.ok(sys(observed)>100);
  assert.ok(!observed.drugs[0].neurologicConcern);
  assert.ok(!observed.events.some(e=>/speech difficulty/.test(e.label)));
});

test("Amiodarone monitoring separates delayed response, failed suppression and symptomatic hypotension",()=>{
  const start=(seed:number)=>act(free(seed,"vent.vtach-stable"),"amiodarone");
  const duration=ALS.infusionMin*60;
  assert.equal(advance(start(usual),duration-1).rhythm,"vent.vtach-stable");
  assert.equal(advance(start(usual),duration).rhythm,"sinus.normal");
  assert.equal(advance(start(resistant),duration).rhythm,"vent.vtach-stable");
  const toxic=advance(start(susceptible),60);
  assert.ok(status(toxic).risk && sys(toxic)<80);
  const stopped=act(toxic,"stopInfusion");
  assert.equal(stopped.infusionEnd,undefined);
  assert.ok(sys(advance(stopped,180))>sys(stopped)+20);
  assert.equal(advance(stopped,720).rhythm,"vent.vtach-stable");
});

test("Adenosine produces a brief pause, a diagnostic trial, a repeatable first-dose failure or respiratory distress",()=>{
  const start=(seed:number)=>act(act(free(seed,"atrial.svt"),"vagal"),"adenosine");
  const next=advance(start(usual),1);
  assert.ok(next.effect && !next.pulse);
  assert.equal(advance(next,3).rhythm,"sinus.normal");
  const first=advance(start(resistant),4);
  assert.equal(first.rhythm,"atrial.svt");
  assert.equal(advance(act(first,"adenosine"),4).rhythm,"sinus.normal");
  const trial=advance(act(free(usual,"vent.vtach-stable"),"adenosine"),5);
  assert.ok(trial.pulse && trial.rhythm==="vent.vtach-stable" && !trial.effect);
  const adverse=advance(start(severe),20);
  assert.match(assessment(adverse),/Wheezing/);
  assert.ok(adverse.spo2<90);
  assert.equal(act(adverse,"adenosine"),adverse);
  const rejected=act(free(usual,"atrial.fib"),"adenosine");
  assert.ok(!rejected.effect && !rejected.drugs.length);
});

test("Atropine can improve low-rate perfusion, fail to help or accelerate a perfusing rhythm",()=>{
  const start=(seed:number)=>act(free(seed,"sinus.bradycardia"),"atropine");
  const responsive=advance(start(usual),16);
  assert.equal(responsive.rhythm,"sinus.normal");
  assert.ok(sys(responsive)>sys(start(usual)));
  assert.equal(advance(start(resistant),16).rhythm,"sinus.bradycardia");
  const misuse=advance(act(free(usual),"atropine"),45);
  assert.ok(misuse.rate>100 && misuse.unsafe.length===1);
  assert.match(assessment(misuse),/Chest pressure/);
  const block=advance(act(free(usual,"av-block.third-degree"),"atropine"),16);
  assert.equal(block.rhythm,"av-block.third-degree");
});

test("Aspirin screening, no immediate hemodynamic benefit and unexpected severe reaction",()=>{
  const start=(seed:number)=>free(seed,"ischemia.inferior-stemi");
  const eligible=act(start(usual),"aspirin");
  assert.ok(eligible.aspirin);
  assert.deepEqual(physiology(advance(eligible,60)),physiology(advance(start(usual),60)));
  const allergic=start(susceptible);
  assert.match(assessment(allergic),/swelling/);
  const held=act(allergic,"aspirin");
  assert.equal(held.aspirin,false);
  assert.ok(!held.drugs.length);
  const unexpected=advance(act(start(severe),"aspirin"),90);
  assert.ok(sys(unexpected)<80 && unexpected.spo2<90);
  assert.match(assessment(unexpected),/Airway swelling/);
});

test("Calcium requires a supported order and can improve the trace, fail or cause an IV-site reaction",()=>{
  const start=(seed:number)=>free(seed,"electrolyte.hyperk-progression");
  const give=(seed:number)=>advance(act(act(start(seed),"consult"),"calcium"),60);
  assert.equal(act(start(usual),"calcium").calciumAt,undefined);
  assert.equal(give(usual).rhythm,"electrolyte.hyperk-peaked-t");
  assert.equal(give(resistant).rhythm,"electrolyte.hyperk-progression");
  assert.match(assessment(give(severe)),/IV site/);
});

test("Oxygen supports simulated hypoxemia, cannot stack effects and does not increase normal ACS saturation",()=>{
  const low=free(susceptible,"sinus.bradycardia");
  const oxygen=act(low,"oxygen");
  const response=advance(oxygen,20);
  assert.ok(low.spo2<90 && response.spo2>=90);
  const stop=act(response,"oxygen");
  assert.equal(stop.spo2,response.spo2);
  const resumed=advance(act(stop,"oxygen"),20);
  assert.ok(resumed.spo2<=95);
  assert.equal(resumed.drugs.length,1);
  assert.ok(advance(stop,30).spo2<90);
  const normal=free(usual,"ischemia.inferior-stemi");
  assert.deepEqual(physiology(advance(act(normal,"oxygen"),20)),physiology(advance(normal,20)));
});

test("All medications across all Free Monitor rhythms produce finite bounded responses and immutable, frame-independent snapshots",()=>{
  for (const {id} of listLiveMonitorRhythms()) for (const drug of medicine) {
    const initial=free(susceptible,id);
    const p=act(initial,drug);
    const copy=structuredClone(p);
    const elapsed=advance(p,180);
    let stepped=p;
    for (let i=0;i<12;i++) stepped=advance(stepped,15);
    assert.deepEqual(elapsed,stepped,id+" "+drug);
    assert.deepEqual(p,copy);
    const v=physiology(elapsed);
    assert.ok([elapsed.rate,v.spo2,v.etco2,v.rr,v.perfusion].every(Number.isFinite));
    assert.ok(v.spo2<=100 && v.perfusion<=1);
    if (!v.pulse) assert.ok(!v.perfusion && v.pressure==="Failed");
  }
});

test("Scored calls omit experimental lidocaine controls and contain no medication spoilers",()=>{
  for(const c of CASES) {
    const start=act(createPatient(101,c.id),"connect");
    const p=act(act(start,"pulse"),"assess");
    assert.equal(act(p,"lidocaine"),p);
    assert.ok(!controls(p).some(item=>item.id==="lidocaine"));
    for(const id of medicine) {
      const warning=medicationWarning(p,id);
      assert.ok(!warning || !warning.includes(c.diagnosis));
      const given=act(p,id);
      for(const text of medicationStatus(given).map(r=>r.observation)) {
        assert.ok(!text.includes(c.diagnosis) && !text.includes(c.rhythm));
      }
    }
  }
});

test("Every scored call can request a report without a diagnostic hint. Only the relevant lab supplies a calcium order",()=>{
  for(const c of CASES) {
    const p=act(createPatient(3,c.id),"connect");
    assert.equal(calciumOrderAvailable(p),true);
    assert.equal(calciumOrderText(p),"");
    const ordered=act(p,"consult");
    assert.equal(calciumOrderAvailable(ordered),false);
    assert.equal(!!calciumOrderText(ordered),c.id==="12");
    if (c.id==="12") {
      assert.match(medicationWarning(ordered,"calcium")!,/critically high potassium/);
      assert.equal(act(ordered,"calcium").calciumAt,undefined,"pulse assessment required before administration in a call");
    }
  }
});

test("Ordered calcium narrows one stable ECG without alternating states or resetting the ventricular clock",()=>{
  for(const id of ["electrolyte.hyperk-progression","electrolyte.hyperk-sine-wave"] as const) {
    for(const seed of [1,6,19,43,1001]) {
      const original=free(seed,id);
      const bpm=id==="electrolyte.hyperk-progression"?60:48;
      const phases=(p:Patient)=>{
        const start=p.time;
        const signal=WAVEFORM_GENERATORS[p.rhythm]!(ecgSettings(p),start,start+15);
        const qrs=signal.events.filter(e=>e.kind.startsWith("qrs-"));
        assert.equal(qrs.length,bpm/4);
        for (const event of qrs) {
          const beat=(event.tSec-0.190)*bpm/60;
          assert.ok(Math.abs(beat-Math.round(beat))<1e-6);
        }
        return qrs;
      };
      for(const t of [0,15,30,45,59,120,300]) {
        const initial=advance(original,t);
        assert.ok(phases(initial).every(e=>e.kind==="qrs-wide"));
      }
      const request=act(advance(original,28.5),"consult");
      assert.match(calciumOrderText(request),/IV calcium ordered/);
      const treated=act(request,"calcium");
      assert.ok(treated.calciumAt!=null);
      assert.match(calciumOrderText(treated),/given/);
      assert.equal(act(treated,"calcium"),treated);
      const live=new SignalRing();
      let p=treated;
      for (let t=1;t<=90;t++) {
        p=advance(p,1);
        assert.equal(p.rate,bpm);
        assert.equal(live.update(p,"II"),bpm);
        assert.equal(p.rhythm,t<60?id:"electrolyte.hyperk-peaked-t");
      }
      for(const t of [60,90,120,300,900]) {
        const after=advance(treated,t);
        assert.ok(phases(after).every(e=>e.kind==="qrs-narrow"));
        assert.ok(after.pulse);
        assert.match(status(after).observation,/does not lower potassium/);
      }
      const narrow=free(seed,"electrolyte.hyperk-peaked-t");
      const unchanged=advance(act(act(narrow,"consult"),"calcium"),90);
      assert.equal(unchanged.rhythm,narrow.rhythm);
      assert.equal(unchanged.rate,narrow.rate);
      assert.match(status(unchanged).observation,/No further narrowing/);
    }
  }
});
