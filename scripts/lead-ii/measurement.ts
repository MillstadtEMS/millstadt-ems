import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { paperProblems, paperSources, fridericia } from "@/lib/lounge/games/lead-ii/measurementClinical";
import { landmarks, projectedTicks, readings, reviewPaper, teachingStrip, workshops } from "@/lib/lounge/games/lead-ii/measurement";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

function ui() {
  const load = createRequire(import.meta.url);
  const css = load.extensions[".css"];
  load.extensions[".css"] = module=>{module.exports={};};
  try {
    return load("../../components/lounge/games/lead-ii/Measurement.tsx") as typeof import("../../components/lounge/games/lead-ii/Measurement");
  } finally {
    if (css) load.extensions[".css"]=css;
    else delete load.extensions[".css"];
  }
}
const {Worksheet, PaperFeedback} = ui();
const lookup = (id:string)=>paperProblems.find(p=>p.id===id)!;
const noop = ()=>{};
test("every unranked workshop renders its real paper, marker labels, observations and worked or fresh alternatives",()=>{
  assert.equal(paperProblems.length,15);
  assert.equal(new Set(paperProblems.map(p=>p.id)).size,paperProblems.length);
  for (const {id} of workshops) {
    assert.equal(isScoreLevel(id),false);
    const group=paperProblems.filter(p=>p.exercise===id);
    assert.deepEqual(new Set(group.map(p=>p.stage)),new Set(["Example","Practice","Transfer"]));
    assert.equal(group[0].stage,"Example");
  }
  for (const problem of paperProblems) {
    const html = renderToStaticMarkup(createElement(Worksheet,{problem,paused:false,save:noop,back:noop,again:noop,next:noop,last:false}));
    const strip=teachingStrip(problem);
    assert.equal(isScoreLevel(problem.id),false);
    assert.ok(html.includes(strip.path));
    // LITFL ECG Rate Interpretation (2019), paper speeds, and the grid units
    // in Chung et al., doi:10.4258/hir.2018.24.3.242 (Supplement 1, Fig 1).
    assert.ok(html.includes("1 mm = 40 ms × 0.1 mV · 5 mm = 200 ms × 0.5 mV"));
    const tiles=Array.from(html.matchAll(/<pattern id="([^"]+)" width="5" height="5" patternUnits="userSpaceOnUse">([\s\S]*?)<\/pattern>/g));
    assert.equal(tiles.length,1);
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
    const paper=html.match(/<svg width="([0-9.]+)" height="([0-9.]+)" viewBox="0 0 ([0-9.]+) 25"/);
    assert.ok(paper);
    assert.equal(+paper[3],strip.duration/40);
    assert.equal(+paper[1]/+paper[3],+paper[2]/25);
    for(const point of strip.points.filter((p,i)=>i%53===0)){
      assert.ok(strip.path.includes((point.t*25).toFixed(2)+" "+(15-point.mv*10).toFixed(3)));
    }

    assert.ok(html.includes("25 mm/s") && html.includes("10 mm/mV"));
    assert.ok(html.includes("Text tracing") && html.includes(problem.report));
    assert.ok(problem.sources.length>=2 && problem.sources.every(key=>new URL(paperSources[key][1]).protocol==="https:"));
    assert.ok(problem.why && problem.limit);
    assert.ok(landmarks(problem).every(l=>html.includes(l.label)));
    if (problem.stage==="Example") {
      assert.ok(html.includes(problem.why));
      assert.ok(!html.includes("Check my work"));
      continue;
    }
    assert.ok(!html.includes(problem.why));
    assert.match(html,/aria-label="[^"]+ in milliseconds"/);
    assert.ok(html.includes("Check my work"));
    if (problem.options) {
      assert.ok(problem.options.length>=3 && problem.options.every(o=>html.includes(o)));
      assert.equal(problem.options.filter(o=>o===problem.conclusion).length,1);
    }
    const marks=landmarks(problem).map(l=>l.ms);
    const answer=problem.conclusion??String(readings(marks).rate);
    assert.equal(reviewPaper(problem,marks,answer).passed,true);
    const feedback=(selected:string)=>renderToStaticMarkup(createElement(PaperFeedback,{problem,marks,answer:selected}));
    assert.match(feedback(answer),/>Correct</);
    for (const distractor of (problem.options??["0"]).filter(o=>o!==answer)) {
      assert.equal(reviewPaper(problem,marks,distractor).passed,false);
      const html=feedback(distractor);
      assert.ok(html.includes("Review this strip") && html.includes(problem.why) && html.includes(problem.limit));
    }
    assert.equal(reviewPaper(problem,[],answer).passed,false);
    assert.equal(reviewPaper(problem,marks.map(()=>NaN),answer).passed,false);
  }
});
test("paper samples support the keyed peaks despite drift and distinguish early P, early wide QRS and blocked P",()=>{
  for (const [i,t] of [2930,2540,2710,2810].entries()) {
    const p=lookup("d"+(i+1));
    const {points,events}=teachingStrip(p);
    const peaks=landmarks(p).map(l=>l.ms);
    assert.deepEqual(peaks,[250,400,t]);
    for (const peak of peaks) {
      const near=points.filter(pt=>Math.abs(1000*pt.t-peak)<40);
      const max=near.reduce((a,b)=>Math.abs(a.mv)>Math.abs(b.mv)?a:b);
      assert.ok(Math.abs(max.t*1000-peak)<=2);
    }
    assert.ok(events.some(e=>e.tSec===t/1000 && e.kind===(i===1?"qrs-wide":"p-wave")));
    if(i===3) assert.ok(!events.some(e=>e.kind.startsWith("qrs") && e.tSec>=2.81 && e.tSec<3.8));
    assert.equal(reviewPaper(p,[250,400,t+40],p.conclusion!).passed,true);
    assert.equal(reviewPaper(p,[250,400,t+41],p.conclusion!).passed,false);
  }
});
test("measurement landmarks recover rate, PR, QRS, QT and Fridericia QTc at alternate rates and with a separate U",()=>{
  const targets=[
    [800,75,160,80,360,388],[1000,60,200,100,420,420],[680,88,140,80,340,387],[960,63,220,100,400,405],
  ];
  for(const [i,[rr,rate,pr,qrs,qt,qtc]] of targets.entries()) {
    const p=lookup("c"+(i+1)), strip=teachingStrip(p);
    const marks=landmarks(p).map(l=>l.ms);
    assert.deepEqual(readings(marks),{rr,rate,pr,qrs,qt,qtc});
    assert.ok(strip.points.every(x=>Number.isFinite(x.mv)));
    // Reconstruct electrode deflection boundaries from the signal alone.
    const boundaries=strip.points.flatMap(({mv,t},index,points)=>{
      const next=points[index+1]?.mv??0, prior=points[index-1]?.mv??0;
      return mv===0 && (next!==0 || prior!==0)?[Math.round(t*1000)]:[];
    });
    assert.ok(marks.slice(2).every(mark=>boundaries.includes(mark)));
    const test=(delta:number,answer=rate)=>reviewPaper(p,marks.map((t,n)=>n===5?t+delta:t),String(answer)).passed;
    assert.ok(test(20,rate+3));
    assert.ok(!test(21) && !test(0,rate+4));
    assert.ok(!reviewPaper(p,marks.map((t,n)=>n===3?t-20:n===5?t+20:t),String(rate)).passed);
    if (i===3) assert.ok(!test(140));
  }
  assert.equal(fridericia(400,0),undefined);
  assert.equal(fridericia(-1,700),undefined);
});
test("marching preserves uncertainty when signals disappear and distinguishes a 2:1 from a 3:1 pattern",()=>{
  const trace=(id:string)=>teachingStrip(lookup(id));
  for(const [id,factor] of [["m5",2],["m6",3]] as const){
    const {events,duration}=trace(id);
    const P=events.filter(e=>e.kind==="p-wave").map(e=>Math.round(e.tSec*1000));
    const R=events.filter(e=>e.kind==="qrs-narrow").map(e=>Math.round(e.tSec*1000));
    assert.ok(projectedTicks(P,duration).slice(0,P.length-2).every((x,i)=>P[i+2]===x));
    assert.ok(R.every((t,n)=>t-P[n*factor]===150));
    assert.ok(!reviewPaper(lookup(id),P.slice(0,2),"Definite Mobitz II based on a constant PR").passed);
  }
  assert.deepEqual(trace("m1").events,trace("m7").events);
  assert.notEqual(trace("m1").path,trace("m7").path);
  assert.ok(trace("m7").points.every(pt=>pt.t<2.36 || pt.t>=3.18));
  assert.ok(reviewPaper(lookup("m1"),[250,1050],lookup("m1").conclusion!).passed);
  assert.ok(!reviewPaper(lookup("m7"),[250,1050],lookup("m1").conclusion!).passed);
  assert.ok(reviewPaper(lookup("m7"),[250,1050],lookup("m7").conclusion!).passed);
  assert.deepEqual(projectedTicks([300,300],4000),[]);
  assert.deepEqual(projectedTicks([450,300],4000),[]);
});
