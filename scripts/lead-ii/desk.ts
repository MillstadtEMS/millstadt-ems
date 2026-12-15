import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { deskCases, deskModel, deskSources, disproportionate, type DeskCase } from "@/lib/lounge/games/lead-ii/deskClinical";
import { blankDesk, deskMisses, deskTraces, deskLeads, gradeDesk, mapTargets, type DeskAttempt } from "@/lib/lounge/games/lead-ii/desk";
import type { ECGLead } from "@/lib/lounge/games/lead-ii/ecg/leadTypes";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

function loadDesk() {
  const load=createRequire(import.meta.url);
  const old=load.extensions[".css"];
  load.extensions[".css"] = mod=>{mod.exports={};};
  try {
    return load("../../components/lounge/games/lead-ii/DiagnosticDesk.tsx") as
      typeof import("../../components/lounge/games/lead-ii/DiagnosticDesk");
  } finally {
    if(old) load.extensions[".css"]=old;
    else delete load.extensions[".css"];
  }
}
const {DeskRound,DeskFeedback}=loadDesk();

// Independent blind solve from numeric strip equivalents, visible context and
// candidate choices. Answers transcribed as zero-based indices. No engine IDs.
const solutions:Partial<DeskAttempt>[]=[
  {leads:["II","III","aVF"],mm:3,choice:1},
  {leads:["II","III","aVF"],mm:2.5,choice:0},
  {leads:["I","II","aVF","V5","V6"],mm:1.5,choice:2},
  {leads:["V2"],mm:3.5,choice:1},
  ...[0,2,1,3].map(choice=>({checks:[1,0,2],choice})),
  ...[[0,1],[1,0],[3,2],[2,1]].map(([trend,choice])=>({trend,choice,report:true})),
  {leads:["V7","V8"],mm:1.5,choice:2},
  {leads:["V3R","V4R","V5R"],mm:2,choice:0},
  {leads:["V2","V3","V4","V5"],mm:-2,choice:1},
  {leads:["V2","V3"],mm:-5,choice:0},
  {leads:["V2","V3"],mm:-4,choice:2},
  {leads:["I","aVL","V2"],mm:-2,choice:1},
  {leads:["III"],mm:1.5,choice:0},
  {checks:[0,1,2],choice:4},
  ...[[4,0],[5,2],[6,1],[7,0]].map(([trend,choice])=>({trend,choice,report:true})),
];

test("Diagnostic desk · visible observations, blind answers, grading and rendered feedback agree",()=>{
  assert.equal(deskCases.length,solutions.length);
  assert.equal(new Set(deskCases.map(c=>c.id)).size,deskCases.length);
  for(const [index,card] of deskCases.entries()){
    assert.equal(isScoreLevel(card.kind),false);
    for(const source of card.sources) assert.equal(new URL(deskSources[source][1]).protocol,"https:");
    const answer={...blankDesk,...solutions[index]};
    const wrong={...answer,choice:(answer.choice!+1)%3};
    assert.equal(gradeDesk(card,answer).ok,true,card.id);
    assert.equal(gradeDesk(card,wrong).ok,false,card.id);
    const html=renderToStaticMarkup(createElement(DeskRound,{card,back(){},save(){}}));
    assert.match(html,/Draft: awaiting clinical review/);
    assert.match(html,/Text equivalent of strips/);
    assert.match(html,/Replay strip/);
    assert.match(html,/25 mm\/s · 10 mm\/mV/);
    // LITFL ECG Rate Interpretation (2019), paper speeds, and the grid units
    // in Chung et al., doi:10.4258/hir.2018.24.3.242 (Supplement 1, Fig 1).
    assert.ok(html.includes("1 mm = 40 ms × 0.1 mV · 5 mm = 200 ms × 0.5 mV"));
    const tiles=Array.from(html.matchAll(/<pattern id="([^"]+)" width="5" height="5" patternUnits="userSpaceOnUse">([\s\S]*?)<\/pattern>/g));
    assert.equal(tiles.length,deskLeads(card).length+(card.kind==="map" && card.phase!=="Worked example"?1:0));
    assert.equal(new Set(tiles.map(tile=>tile[1])).size,tiles.length);
    for(const [,id,tile] of tiles){
      assert.ok(html.includes("url(#"+id+")"));
      assert.ok(tile.includes("M1 0V5 M2 0V5 M3 0V5 M4 0V5 M0 1H5 M0 2H5 M0 3H5 M0 4H5"));
      assert.ok(tile.includes("M0 0H5V5H0Z"));
      const strokes=Array.from(tile.matchAll(/stroke="(#[a-f0-9]+)" stroke-width="([.0-9]+)"/g));
      assert.equal(strokes.length,2);
      assert.notEqual(strokes[0][1],strokes[1][1]);
      assert.ok(Number(strokes[1][2])>Number(strokes[0][2]));
    }
    // 200 × 30 virtual millimeters at four CSS pixels per mm. The
    // 500 Hz samples are 0.05 mm apart and every 100 samples span 5 mm.
    assert.equal(html.split('width="800" height="120" viewBox="0 0 200 30"').length-1,tiles.length);
    const traces=deskTraces(card.current,deskLeads(card));
    for(const trace of traces){
      const index=trace.jTime*deskModel.hz/1000, mv=trace.samples[index];
      if(mv!==null) assert.ok(html.includes((trace.jTime/40).toFixed(2)+" "+(15-mv*10).toFixed(2)));
    }

    assert.doesNotMatch(html,/data-(?:answer|diagnosis|correct|rhythm)=/);
    for(const lead of deskLeads(card)) assert.ok(html.includes('aria-label="'+lead+' ·'),card.id);
    if(card.phase!=="Worked example"){
      assert.equal(html.includes(card.rationale),false,card.id);
      if(card.kind==="map"){
        assert.ok(html.includes(card.task));
        assert.match(html,/aria-label="Raise ruler"/);
        assert.match(html,/aria-label="Lower ruler"/);
      }
      if(card.kind==="chemistry") assert.equal(html.includes(card.report),false);
      if(card.kind==="repair") assert.equal(html.includes(card.checks[0]),false);
    }
    for(const [proposal,label] of [[answer,"Correct"],[wrong,"Review this case"]] as const){
      const feedback=renderToStaticMarkup(createElement(DeskFeedback,{card,answer:proposal}));
      assert.ok(feedback.includes('role="status">'+label));
      assert.ok(feedback.includes(card.rationale),card.id);
      assert.ok(feedback.includes(card.limit),card.id);
    }
  }
});

test("J ruler · exact paper levels, game tolerance and independent proportional threshold",()=>{
  deskCases.forEach((card,i)=>{
    if(card.kind!=="map") return;
    const answer={...blankDesk,...solutions[i]};
    assert.deepEqual(mapTargets(card).sort(),[...answer.leads].sort());
    const [trace]=deskTraces(card.current,[card.focus]);
    const when=card.mode==="inverted"?trace.tTime:trace.jTime;
    assert.ok(Math.abs(trace.samples[when*deskModel.hz/1000]!*10-answer.mm)<1e-9);
    for(const delta of [-0.5,0.5]) assert.ok(gradeDesk(card,{...answer,mm:answer.mm+delta}).ok);
    for(const delta of [-0.51,0.51,NaN,Infinity]) assert.ok(!gradeDesk(card,{...answer,mm:answer.mm+delta}).ok);
    assert.ok(!gradeDesk(card,{...answer,leads:answer.leads.slice(1)}).ok);
    assert.ok(!gradeDesk(card,{...answer,leads:[...answer.leads,"aVR"]}).ok);
  });
  assert.equal(disproportionate(1,-4),true);
  assert.equal(disproportionate(0.99,-3),false);
  assert.equal(disproportionate(2.49,-10),false);
  assert.equal(disproportionate(2.5,-10),true);
  for(const s of [0,1,NaN,-Infinity]) assert.equal(disproportionate(3,s),false);
});

test("Desk signal model · synchronized frontal vectors, polarity, motion, isolated dropout and filter",()=>{
  const byLead=(frame:DeskCase["current"])=>new Map(deskTraces(frame).map(t=>[t.lead,t.samples]));
  const clean=byLead({});
  for(const card of deskCases){
    const traces=byLead(card.current);
    for(const samples of traces.values()){
      assert.equal(samples.length,deskModel.duration*deskModel.hz/1000);
      assert.ok(samples.every(v=>v===null||Number.isFinite(v)&&Math.abs(v)<1.5),card.id);
    }
    for(let i=0;i<traces.get("I")!.length;i++){
      const mv=(l:ECGLead)=>traces.get(l)![i]!;
      assert.ok(Math.abs(mv("I")+mv("III")-mv("II"))<1e-8,card.id);
      assert.ok(Math.abs(mv("aVR")+mv("aVL")+mv("aVF"))<1e-8,card.id);
    }
    switch(card.current.fault){
      case "high":
        assert.ok(traces.get("V1")![83]!<0 && traces.get("V2")![83]!<0);
        assert.deepEqual(traces.get("V3"),clean.get("V3"));
        break;
      case "arms":
        for(const [a,b] of [["II","III"],["III","II"],["aVR","aVL"],["aVL","aVR"],["aVF","aVF"],
          ["V1","V1"],["V2","V2"],["V3","V3"],["V4","V4"],["V5","V5"],["V6","V6"]] as const)
          assert.deepEqual(traces.get(a),clean.get(b));
        assert.ok(traces.get("I")!.every((v,i)=>v===-clean.get("I")![i]!));
        break;
      case "lift":
        assert.equal(traces.get("V3")!.filter(v=>v===null).length,375);
        assert.deepEqual(traces.get("V2"),clean.get("V2"));
        assert.deepEqual(traces.get("V4"),clean.get("V4"));
        break;
      case "shake":
        assert.deepEqual(traces.get("III"),clean.get("III"));
        assert.notDeepEqual(traces.get("I"),clean.get("I"));
        break;
      case "band":
        assert.notDeepEqual(traces.get("V2"),clean.get("V2"));
        assert.ok(Math.abs(traces.get("V2")![184]!)>0.05);
    }
  }
});

test("Desk trend clues survive rendering, missing checks and reports cannot earn credit",()=>{
  for(const [index,card] of deskCases.entries()){
    const answer={...blankDesk,...solutions[index]};
    if(card.kind==="repair"){
      for(const drop of [0,1,2]) assert.ok(!gradeDesk(card,{...answer,checks:answer.checks.filter(i=>i!==drop)}).ok);
    }
    if(card.kind!=="chemistry") continue;
    assert.ok(!gradeDesk(card,{...answer,report:false}).ok);
    assert.ok(!gradeDesk({...card,report:""},answer).ok);
    assert.ok(!gradeDesk(card,{...answer,trend:(answer.trend!+1)%4}).ok);
    const [prior]=deskTraces(card.previous,["V2"]);
    const [now,avr]=deskTraces(card.current,["V2","aVR"]);
    const at=(ms:number)=>now.samples[(deskModel.onset+ms)/2]!;
    switch(answer.trend){
      case 0: assert.ok(at(296)>0.8 && at(224)===0); break;
      case 1: assert.ok(at(296)<0.1 && at(478)>0.25); break;
      case 2: assert.ok(avr.samples[(deskModel.onset+118)/2]!>0.4 && now.jTime-prior.jTime===52); break;
      case 3: assert.deepEqual(now,prior); break;
      case 4: assert.ok(at(208)>0.2 && at(318)>0 && at(320)===0); break;
      case 5: assert.ok(at(208)===0 && at(408)>0.2 && at(518)>0 && at(520)===0); break;
      case 6:
      case 7: {
        const [lead]=deskTraces(card.current,["V5"]);
        const [previous]=deskTraces(card.previous,["V5"]);
        assert.equal(lead.samples[(deskModel.onset+154)/2],-0.2);
        assert.equal(previous.samples[(deskModel.onset+154)/2],answer.trend===6?0:-0.2);
        const pr=answer.trend===6?160:240;
        const rr=answer.trend===6?800:1200;
        assert.equal(lead.samples[(280-pr+46)/2],0.1);
        assert.equal(lead.samples[(280+rr+34)/2],1.2);
        break;
      }
    }
  }
  assert.deepEqual(deskMisses('["c1","m1","unknown","c1","__proto__"]'),["m1","c1"]);
  for(const input of [null,'undefined','{}','{"m1":false}']) assert.deepEqual(deskMisses(input),[]);
});


test("Extended paper is measured from independent simultaneous channels and preserves reciprocal findings",()=>{
  const [posterior,right,winter,wellens,unknown,flag,isolated]=deskCases.slice(12);
  const samples=(card:DeskCase)=>new Map(deskTraces(card.current,deskLeads(card)).map(t=>[t.lead,t]));
  const back=samples(posterior);
  assert.equal(back.size,15);
  assert.equal(back.get("V9")!.j,0.5);
  assert.ok(back.get("V2")!.samples[(280+34)/2]! *10 > -back.get("V2")!.s);
  assert.notDeepEqual(back.get("V8")!.samples,back.get("V6")!.samples);
  assert.throws(()=>deskTraces({},["V4R"]),/Missing supplemental/);
  const rv=samples(right);
  assert.equal(rv.size,16);
  assert.equal(rv.get("V4R")!.j,2);
  assert.equal(rv.get("V4")!.j,0);
  const upslope=samples(winter);
  for(const lead of ["V2","V3","V4","V5"] as const){
    const t=upslope.get(lead)!;
    assert.ok(t.j < -1 && t.samples[(280+150)/2]! *10 > t.j);
    assert.ok(t.tLevel>=8);
    assert.ok(Math.abs(t.samples[(280+240)/2]!-t.samples[(280+352)/2]!)<1e-12);
  }
  assert.deepEqual(samples(wellens),samples(unknown));
  assert.ok(wellens.kind==="map"&&unknown.kind==="map"&&wellens.conclusion!==unknown.conclusion);
  assert.equal(samples(flag).get("III")!.j,-2);
  const mixed=samples(isolated);
  assert.ok(mixed.get("V1")!.j > mixed.get("V2")!.j);
  for(const l of ["V4","V5","V6"] as const) assert.ok(mixed.get(l)!.j<0 && mixed.get(l)!.tLevel>0);
});
