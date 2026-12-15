import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { drugRounds, drugStrip, type DrugRound } from "@/lib/lounge/games/lead-ii/drugRounds";

function components() {
  const load=createRequire(import.meta.url);
  const css=load.extensions[".css"];
  try {
    load.extensions[".css"]=m=>{m.exports={};};
    return load("../../components/lounge/games/lead-ii/DrugRounds.tsx") as
      typeof import("@/components/lounge/games/lead-ii/DrugRounds");
  } finally {
    if(css)load.extensions[".css"]=css;
    else delete load.extensions[".css"];
  }
}
const {ResponseStrip,Prediction,Trend,Compare,canInterrupt,playbackPosition}=components();
const round=(id:DrugRound["id"])=>drugRounds.find(card=>card.id===id)!;
const epi=round("epi"),amio=round("amiodarone"),lido=round("lidocaine");

test("Medication predictions show histories and options without a grade, future telemetry or answer key",()=>{
  for(const card of drugRounds) {
    const html=render(createElement(Prediction,{card,paused:false,submit:()=>assert.fail()}));
    assert.doesNotMatch(html,/data-grade|data-answer|data-correct|data-wave|<svg|Simulation time|Source/);
    for(const label of card.choices)assert.ok(html.includes(label));
    for(const lane of card.lanes) {
      assert.ok(html.includes(lane.history)&&html.includes(lane.meds));
      assert.ok(!html.includes(lane.explain));
    }
    assert.ok(!html.includes(card.why));
    const review=render(createElement(Compare,{card,selected:card.answer,paused:false,retry(){},next(){}}));
    const ids=Array.from(review.matchAll(/<pattern id="([^"]+)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,2);
    for(const id of ids)assert.ok(review.includes("url(#"+id+")"));
    assert.equal(review.match(/data-ecg-grid="drug"/g)?.length,2);
  }
});

function recording(card:DrugRound,position:number,time:number,pink=false,stop?:number|null) {
  const html=render(createElement(ResponseStrip,{card,position,time,pink,stop}));
  const wave=html.match(/data-wave="ecg" d="([^"]+)"/)?.[1]??"";
  const points=Array.from(wave.matchAll(/[ML]([\d.]+) ([\d.]+)/g),m=>({x:Number(m[1]),y:Number(m[2])}));
  return {html,points};
}

test("Both palettes plot all samples in time order at 25 mm/s and 10 mm/mV on 5 × 5 ECG paper",()=>{
  for(const card of drugRounds)for(const position of [0,1])for(const time of [-1,4,14.24,card.duration]) {
    if(time>card.duration)continue;
    const {html,points}=recording(card,position,time);
    const pink=recording(card,position,time,true);
    assert.match(html,/viewBox="0 0 75 40"/);
    assert.match(html,/width="5" height="5" patternUnits="userSpaceOnUse"/);
    assert.match(html,/M1 0V5 M2 0V5 M3 0V5 M4 0V5 M0 1H5 M0 2H5 M0 3H5 M0 4H5/);
    assert.match(html,/role="img" aria-label="Patient [AB], lead II/);
    assert.match(html,/#51f598|Acquiring new signal/);
    assert.match(pink.html,/#fff6f1/);
    assert.deepEqual(pink.points,points);
    const samples=drugStrip(card,position,time).points;
    assert.equal(samples.length,points.length);
    for(const [i,{x,y}] of points.entries()){
      assert.ok(!i||x>points[i-1].x);
      assert.ok(x>=0&&x<=75&&y>=0&&y<=40);
      assert.ok(Math.abs(x-samples[i].t*25)<.0051);
      assert.ok(Math.abs(y-(20-samples[i].mv*10))<.0051);
    }
  }
});

test("Playback rolls left by 1 mm per 40 ms, caps at the clip end and never fills an earlier segment",()=>{
  const clip=round("adenosine");
  const next=playbackPosition(0,40,1,clip.duration);
  assert.equal(next,.04);
  const first=recording(clip,0,0).points;
  const second=recording(clip,0,next).points;
  for(let i=0;i<740;i++) {
    assert.equal(first[i+10].y,second[i].y);
    assert.ok(Math.abs(first[i+10].x-second[i].x-1)<1e-8);
  }
  assert.equal(playbackPosition(1.4,1000,1,12),2.4);
  assert.equal(playbackPosition(100,1000,15,630),115);
  assert.equal(playbackPosition(629.8,120,15,630),630);
  const empty=recording(epi,1,18);
  assert.equal(empty.points.length,0);
  assert.match(empty.html,/Acquiring new signal/);
  assert.equal(recording(epi,1,19).points[0].x,50);
  assert.match(recording(clip,0,1).html,/Transient pause/);
  assert.match(recording(lido,1,150,false,20).html,/Sinus rhythm/);
});

test("Uneven time samples are positioned by elapsed seconds and missing rates break the curve",()=>{
  const point=(time:number,hr:number|null)=>({time,hr,bp:"125/65"});
  const html=render(createElement(Trend,{duration:100,history:[point(0,100),point(1,100),point(10,null),point(40,90)],current:point(41.5,90)}));
  assert.match(html,/d="M28.00 60.00L30.58 60.00M131.20 62.60L135.07 62.60" data-trend="rate"/);
  assert.match(html,/cx="135.07" cy="62.6"/);
});

test("Stop here only interrupts an actually running infusion in the selected course",()=>{
  for(const card of drugRounds){
    for(const t of [-1,card.duration,NaN])assert.ok(!canInterrupt(card,t));
    assert.equal(canInterrupt(card,0),card===lido||card===amio);
  }
  assert.ok(canInterrupt(amio,59.96)&&!canInterrupt(amio,60));
  assert.ok(canInterrupt(amio,599.96,null)&&!canInterrupt(amio,600,null)&&!canInterrupt(amio,612,null));
  assert.ok(canInterrupt(lido,19.96,20)&&!canInterrupt(lido,20,20));
  assert.ok(!canInterrupt(lido,0,0)&&canInterrupt(lido,179.96,null));
});
