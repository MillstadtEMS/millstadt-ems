import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fieldLabels,fieldStations,fieldTracks } from "@/lib/lounge/games/lead-ii/fieldClinical";
import { fieldStrip,interpret } from "@/lib/lounge/games/lead-ii/field";

const load=createRequire(import.meta.url);
function components() {
  const before=load.extensions[".css"];
  load.extensions[".css"]=module=>{module.exports={};};
  try{return load("../../components/lounge/games/lead-ii/FieldRounds.tsx") as typeof import("@/components/lounge/games/lead-ii/FieldRounds");}
  finally{if(before)load.extensions[".css"]=before;else delete load.extensions[".css"];}
}
const {FieldCase}=components();
const steps=fieldStations.flatMap(s=>s.steps);

test("Field rounds agree with the independent blinded reading across 18 bedside panels",()=>{
  const expected=[1,3,1,3,2, 1,3,2, 1,4,2, 2,1,4, 4,3,4,2];
  for(const i of fieldTracks.keys())assert.deepEqual(new Set(fieldStations.filter(s=>s.track===i).map(s=>s.stage)),new Set(["Example","Practice","Transfer"]));
  assert.equal(steps.length,expected.length);
  steps.forEach((step,i)=>{
    const signal=fieldStrip(step), result=interpret(step,signal.cycles);
    assert.ok(result);
    assert.equal(result.answer,step.options[expected[i]-1]);
    assert.equal(result.slot+1,({5:4,6:5,7:5} as Record<number,number>)[i]??0);
    assert.ok(signal.points.every(p=>Number.isFinite(p.mv)&&Number.isFinite(p.optical)));
    assert.equal(signal.points.some(p=>p.optical>.5),step.optical==="present");
    const props={step,title:"Practice",caption:"Training",paused:false,example:false,back(){},nextLabel:"Continue",next(){},retry(){},record(){},summary:""};
    const html=renderToStaticMarkup(createElement(FieldCase,props));
    assert.ok(html.includes('role="img"')&&html.includes("25 mm/s")&&html.includes("10 mm/mV"));
    assert.ok(html.includes(step.prompt));
    assert.doesNotMatch(html,/data-answer|pacer\.failure|vent\.vfib|Worked example/);
    for(const key of step.options)assert.ok(html.includes(fieldLabels[key][0]));
    const review=renderToStaticMarkup(createElement(FieldCase,{...props,example:true}));
    assert.ok(review.includes("Worked example")&&review.includes(fieldLabels[result.answer][0])&&review.includes("Evidence and sources"));
    if(result.slot>=0)assert.ok(review.includes("Cycle "+(result.slot+1)+" · "));
  });
});

test("Identical electrical samples permit different pulse conclusions only with bedside evidence",()=>{
  for(const [first,second] of [[0,1],[3,4]]) {
    const a=fieldStrip(steps[first]),b=fieldStrip(steps[second]);
    assert.deepEqual(a.points.map(p=>p.mv),b.points.map(p=>p.mv));
    assert.notEqual(interpret(steps[first],[])?.answer,interpret(steps[second],[])?.answer);
  }
  assert.equal(interpret(steps[4],[])?.proof,3);
  for(const rate of [60,77,92]){
    const paced=fieldStrip({...steps[3],rate});
    assert.equal(paced.spikes.length,paced.beats.length);
    assert.ok(paced.spikes.every((s,i)=>paced.beats[i]>s));
    assert.ok(paced.points.every(p=>!p.optical));
  }
});

test("A missing impulse is ambiguous until a marker report explains it",()=>{
  const s=steps[7],tape=fieldStrip(s);
  assert.deepEqual(tape.points,fieldStrip(steps[6]).points);
  assert.equal(interpret(s,tape.cycles)?.answer,"noiseInhibited");
  assert.equal(interpret({...s,report:undefined},tape.cycles)?.answer,"gap");
  const conflict=tape.cycles.map(c=>({...c,flow:true}));
  assert.equal(interpret(s,conflict),null);
  assert.equal(interpret(s,[]),null);
  assert.equal(interpret({...steps[15],secondLead:undefined},[]),null);
  assert.equal(interpret({...steps[15],pulse:"definite"},[]),null);
  assert.ok(fieldStrip(steps[5]).points.some(p=>p.t>6 && p.optical>.5));
});

test("Field strips show 5 × 5 calibrated ECG squares and a separate uncalibrated optical channel",()=>{
  for(const step of steps) {
    const strip=fieldStrip(step);
    const markup=renderToStaticMarkup(createElement(FieldCase,{step,title:"Practice",caption:"Training",
      paused:false,example:true,back(){},nextLabel:"Next",next(){},retry(){},record(){},summary:""}));
    const pattern=markup.match(/<pattern.*?<\/pattern>/)?.[0];
    assert.ok(pattern && pattern.includes('width="20" height="20" patternUnits="userSpaceOnUse"'));
    assert.ok(pattern.includes('M0.5 0V20M0 0.5H20'));
    for(const x of [4.5,8.5,12.5,16.5]) assert.ok(pattern.includes("M"+x+" 0V20M0 "+x+"H20"));
    assert.ok(markup.includes("Pleth amplitude is relative"));
    const width=Number(markup.match(/<svg width="([^"]+)" height="[^"]+" role="img"/)?.[1]);
    assert.ok(Math.abs(width/strip.duration-100)<1e-6);
    const trace=markup.match(/<path d="(M[^"]+)" stroke="#64ffae"/)?.[1];
    assert.ok(trace);
    const samples=trace.slice(1).split("L").map(p=>p.split(" ").map(Number));
    assert.equal(samples.length,strip.points.length);
    const baseline=samples[0][1]+strip.points[0].mv*40;
    for(let i=0;i<samples.length;i+=13){
      assert.ok(Math.abs(samples[i][0]-strip.points[i].t*100)<=.006);
      assert.ok(Math.abs(samples[i][1]+strip.points[i].mv*40-baseline)<=.011);
    }
    if(step.source==="noise") assert.match(markup,/QRS rate obscured by motion/);
    else if(step.source==="chaos") assert.match(markup,/No measurable QRS rate/);
    else if(step.source==="miss") assert.match(markup,/Mean QRS 42\/min · Mean stimulus rate 53\/min/);
    else if(step.source==="gap") assert.match(markup,/Mean QRS 45\/min · Mean stimulus rate 45\/min/);
    else assert.ok(markup.includes("Mean QRS "+step.rate+"/min"));
  }
});
