import assert from "node:assert/strict";
import test from "node:test";
import { Screen } from "@/components/lounge/games/lead-ii/Sweep";
import { acquireStrip, captureTwelveLead } from "@/components/lounge/games/lead-ii/paperData";
import { HZ, QRS, SIZE, SignalRing } from "@/components/lounge/games/lead-ii/monitorSignal";
import { act, advance, createPatient, ecgSettings } from "@/lib/lounge/games/lead-ii/patient";
import { CALCIUM_EXAMPLE as c, DRUG_SIM } from "@/lib/lounge/games/lead-ii/medicationClinical";
import { ECG_LEADS } from "@/lib/lounge/games/lead-ii/ecg/leadTypes";
import { getRhythm } from "@/lib/lounge/games/lead-ii/ecg/rhythmCatalog";
import { simulateWindow } from "@/lib/lounge/games/lead-ii/ecg/simulator";
import { generateTwelveLead } from "@/lib/lounge/games/lead-ii/ecg/twelveLeadGenerator";
import type { ECGPoint } from "@/lib/lounge/games/lead-ii/ecg/types";

// Independent calipers on clean simulated samples. Look for the first and last
// nonzero departures between P and T. No QRS marker or model width is read.
function calipers(points:ECGPoint[],cycle:number) {
  const at=(t:number)=>Math.round((cycle+t-points[0].t)*HZ);
  const ventricular=points.slice(at(0.08),at(0.31));
  const deflections=ventricular.filter(p=>Math.abs(p.mv)>0.00001);
  assert.ok(deflections.length>10);
  const width=(deflections.at(-1)!.t-deflections[0].t+1/HZ)*1000;
  const apex=(segment:ECGPoint[])=>segment.reduce((a,b)=>Math.abs(a.mv)>Math.abs(b.mv)?a:b);
  const r=apex(ventricular), t=apex(points.slice(at(0.32),at(0.55)));
  const p=apex(points.slice(at(0.004),at(0.07)));
  return {width,r,t,p};
}

function checkBeat(points:ECGPoint[],cycle:number,wide:boolean) {
  const {width,r,t,p}=calipers(points,cycle);
  assert.ok(Math.abs(width-(wide?192:96))<=4.1,`At ${cycle}s measured ${width} ms`);
  assert.ok(Math.abs(r.t-cycle-0.190)<0.009);
  assert.ok(Math.abs(t.t-cycle-0.420)<0.009);
  assert.ok(Math.abs(r.mv)>0.08&&Math.abs(t.mv)>0.14);
  // The generic V1 projection produces an almost isoelectric biphasic P.
  assert.ok(wide?Math.abs(p.mv)<1e-6:Math.abs(p.mv)>0.002);
}

test("Hyperkalemia · sustained broad QRS and peaked T throughout a 10-minute capture without cycling",()=>{
  const initial=createPatient(17,undefined,c.widened);
  const settings=ecgSettings(initial);
  const signal=simulateWindow(settings,0,600).signal!;
  assert.equal(signal.points.length,600*HZ);
  assert.equal(signal.events.length,1200);
  for(let n=0;n<600;n++) {
    checkBeat(signal.points,n,true);
    const [r,t]=signal.events.slice(2*n,2*n+2);
    assert.equal(r.kind,"qrs-wide");
    assert.equal(t.kind,"t-wave");
    assert.ok(Math.abs(r.tSec-n-0.190)<1e-9);
    assert.ok(Math.abs(t.tSec-n-0.420)<1e-9);
    assert.ok(signal.points[Math.round(t.tSec*HZ)].mv>1);
  }
  assert.doesNotMatch(getRhythm(c.widened)!.description,/cycl|stages|every 15/i);
  assert.match(getRhythm(c.widened)!.description,/wide QRS/);
});

test("Hyperkalemia · all 12 generated leads retain the measured presentation over old clock boundaries",()=>{
  for(const wide of [true,false]){
    const ecg=generateTwelveLead({baseRhythmId:wide?c.widened:c.narrow,heartRate:60,windowSec:48,sampleRateHz:HZ});
    for(const lead of ECG_LEADS){
      const {points}=ecg.leads[lead];
      for(let cycle=0;cycle<48;cycle++)checkBeat(points,cycle,wide);
    }
    assert.doesNotMatch(ecg.interpretationCharacteristics.join(" "),/cycles|stages|progressively/);
  }
});

test("Hyperkalemia · streaming, replay, late seek and adjustable rates preserve samples and event timing",()=>{
  for(const [id,bpm] of [[c.widened,60],[c.narrow,48],[c.narrow,60],[c.narrow,70],[c.narrow,100],[c.merged,48]] as const) {
    for(const sampleRateHz of [250,500]){
      const settings={...ecgSettings(createPatient(6,undefined,id)),sampleRateHz,heartRate:bpm};
      const boundaries=[1799.039,1799.189,1799.19,1799.427,1800,1800.025,1800.19,1800.42,1801.113,1807];
      const whole=simulateWindow(settings,boundaries[0],boundaries.at(-1)!).signal!;
      const parts=boundaries.slice(1).map((end,i)=>simulateWindow(settings,boundaries[i],end).signal!);
      assert.deepEqual(parts.flatMap(p=>p.points),whole.points);
      assert.deepEqual(parts.flatMap(p=>p.events),whole.events);
      const ventricular=whole.events.filter(e=>e.kind.startsWith("qrs-"));
      assert.ok(ventricular.length>=6);
      for(let j=1;j<ventricular.length;j++){
        const interval=ventricular[j].tSec-ventricular[j-1].tSec;
        assert.ok(Math.abs(60/interval-bpm)<1e-6);
      }
      if(id===c.merged)assert.ok(whole.events.every(e=>e.meta?.mergedQrsT===true));
    }
  }
});

test("Hyperkalemia · actual calcium responder narrows once in every live lead, persistent example stays wide",()=>{
  for(const [seed,responds] of [[DRUG_SIM.usual,true],[DRUG_SIM.resistant,false]] as const) {
    const rings=ECG_LEADS.map(()=>new SignalRing());
    let patient=createPatient(seed,undefined,c.widened);
    const giveAt=12;
    const responseAt=giveAt+c.responseSec;
    const end=responseAt+94;
    // Sample both sides of the transition instead of repainting a new
    // patient into the old history. Exercise a full circular-buffer wrap.
    for(let frame=0;frame<=end*10;frame++){
      if(frame>0)patient=advance(patient,0.1);
      if(frame===giveAt*10)patient=act(act(patient,"consult"),"calcium");
      ECG_LEADS.forEach((lead,i)=>{
        const ring=rings[i], bpm=ring.update(patient,lead);
        if(frame>=20) assert.equal(bpm,60);
        if(frame%100!==0||frame===0)return;
        const points=ring.strip(10,10.5).points;
        for(let n=frame/10-10;n<frame/10;n++){
          checkBeat(points,n,!responds||n<responseAt);
          const slot=Math.floor((n+0.19)*HZ)%SIZE;
          assert.ok(ring.flags[slot]&QRS);
          assert.ok(!(ring.flags[Math.floor((n+0.42)*HZ)%SIZE]&QRS));
        }
      });
    }
    assert.equal(patient.rhythm,responds?c.narrow:c.widened);
    assert.equal(patient.rate,60);
  }
});

test("Hyperkalemia · a merged responder retains its 48/min clock across return of discrete beats",()=>{
  const before=createPatient(DRUG_SIM.usual,undefined,c.merged);
  const after=advance(act(act(before,"consult"),"calcium"),c.responseSec+2);
  assert.equal(after.rhythm,c.narrow);
  assert.equal(after.rate,48);
  const phases=[before,after].map(p=>simulateWindow(ecgSettings(p),0,20).signal!.events.filter(e=>e.kind.startsWith("qrs-")).map(e=>e.tSec));
  assert.equal(phases[0].length,16);
  assert.deepEqual(phases[0],phases[1]);
});

// Find actual turns in chronological order, with no event annotations and
// without assuming that the tallest deflection must be the R wave.
function checkLeadII(points:ECGPoint[],second:number,wide:boolean,transition=false) {
  const beat=points.filter(p=>p.t>=second&&p.t<second+0.6);
  const turns=beat.filter(({mv},i)=>i>0&&i<beat.length-1&&Math.abs(mv)>0.08&&(
    (mv>beat[i-1].mv&&mv>=beat[i+1].mv)||(mv<beat[i-1].mv&&mv<=beat[i+1].mv)
  ));
  const noP=wide || (transition&&turns[0]?.mv<0);
  assert.equal(turns.length,noP?4:5,`At ${second} s: ${JSON.stringify(turns)}`);
  const [q,r,s,t]=turns.slice(-4);
  if(!noP)assert.ok(turns[0].mv>(transition?0.08:0.12)&&turns[0].mv<0.16&&turns[0].t<q.t);
  assert.ok(q.mv< -0.12&&r.mv>1.15&&s.mv< -0.23&&t.mv>1.05);
  assert.ok(q.t<r.t&&r.t<s.t&&s.t<t.t);
  assert.ok(Math.abs(q.t-second-(wide?0.128:0.160))<0.003);
  assert.ok(Math.abs(r.t-second-0.190)<0.003);
  assert.ok(Math.abs(s.t-second-(wide?0.252:0.220))<0.003);
  assert.ok(Math.abs(t.t-second-0.420)<0.003);
}

test("Call 12 · Lead II draws Q then R then S then T left to right before and after calcium",context=>{
  const prior=Object.getOwnPropertyDescriptor(globalThis,"window");
  Object.defineProperty(globalThis,"window",{configurable:true,value:{devicePixelRatio:1}});
  context.after(()=>{
    if(prior)Object.defineProperty(globalThis,"window",prior);
    else Reflect.deleteProperty(globalThis,"window");
  });
  // Keep the full sequence of actual canvas coordinates, spanning the
  // circular-buffer rollover. A long canvas avoids a horizontal wrap.
  const path=new Map<number,number>();
  const ctx={
    canvas:{width:0,height:0,getContext:()=>ctx},
    beginPath(){},clearRect(){},stroke(){},setTransform(){},
    lineTo(x:number,y:number){path.set(x,y);},
  };
  const screen=new Screen(ctx.canvas as unknown as HTMLCanvasElement,true);
  screen.resize(10000,222);
  const settings={lead:"II",gain:10,frozen:false} as const;
  let p=act(advance(act(createPatient(27,"12"),"assess"),1),"pulse");
  p=act(p,"connect");
  assert.equal(p.time,1);
  const dose=10, response=dose+c.responseSec, end=response+14;
  screen.frame(p,settings);
  for(let frame=1;frame<=(end-1)*16;frame++){
    p=advance(p,1/16);
    if(p.time===dose)p=act(act(p,"consult"),"calcium");
    const rate=screen.frame(p,settings);
    if(p.time>=3)assert.equal(rate,60);
    if(p.time===dose||p.time===end){
      const wide=p.time===dose;
      const saved=acquireStrip(screen.strip(6)).traces[0].points;
      const acquired=captureTwelveLead(ecgSettings(p),p.time).traces.at(-1)!;
      assert.equal(acquired.lead,"II");
      for(let n=1;n<5;n++){
        // Ring strip includes the newest sample and starts one sample
        // after an integral second on this exact frame boundary.
        checkLeadII(saved.map(x=>({...x,t:x.t+1/HZ})),n,wide);
        checkLeadII(acquired.points,n,wide);
      }
    }
  }
  assert.equal(p.rhythm,c.narrow);
  assert.equal(p.recoveredAt,response);
  const baseline=path.get(60)!;
  const points=[...path].map(([x,y])=>({t:1+x/100,mv:(baseline-y)/40}));
  assert.ok(points.every((p,i)=>i===0||p.t>points[i-1].t));
  for(let second=1;second<end;second++) {
    checkLeadII(points,second,second<response);
    checkBeat(points,second,second<response);
  }
});

test("Hyperkalemia · fractional administration times cannot double-count T or lose a ventricular beat",()=>{
  for(const offset of [0.025,0.075,0.088,0.112,0.156,0.188,0.190,0.194,0.21,0.240,0.27,0.285,0.300,0.345,0.420,0.865]) {
    const given=advance(createPatient(9,undefined,c.widened),offset);
    const treated=act(act(given,"consult"),"calcium");
    const ring=new SignalRing();
    const onset=c.responseSec;
    for(let frame=-30;frame<=80;frame++){
      const p=advance(treated,onset+frame/20);
      assert.equal(ring.update(p,"II"),60);
    }
    for(let n=onset-1;n<=onset+3;n++){
      const qrs=[];
      for(let index=n*HZ;index<(n+1)*HZ;index++)if(ring.flags[index%SIZE]&QRS)qrs.push(index);
      assert.deepEqual(qrs,[Math.floor((n+0.190)*HZ)],"One detector mark and none on T");
      assert.ok(ring.mv[(n*HZ+105)%SIZE]>1);
    }
    const points=ring.strip(10,7).points;
    checkLeadII(points,onset-1,true);
    const boundary=calipers(points,onset);
    assert.ok(Math.abs(boundary.width-96)<5 || Math.abs(boundary.width-192)<5,"No hybrid QRS at offset "+offset);
    checkLeadII(points,onset,boundary.width>120,true);
    checkLeadII(points,onset+1,false);
    checkLeadII(points,onset+2,false);
  }
});
