import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { axisCases } from "@/lib/lounge/games/lead-ii/axisClinical";
import { axisGrade, evidence, leadGroups, span } from "@/lib/lounge/games/lead-ii/axis";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";
function ui(){
  const load=createRequire(import.meta.url), css=load.extensions[".css"];
  load.extensions[".css"]=m=>{m.exports={};};
  try {return load("../../components/lounge/games/lead-ii/Axis.tsx") as typeof import("../../components/lounge/games/lead-ii/Axis");}
  finally {if(css)load.extensions[".css"]=css;else delete load.extensions[".css"];}
}
const {AxisSheet}=ui(), noop=()=>{};
test("axis and voltage exercise uses linked limb leads and calibrated measurable paper",()=>{
  assert.equal(axisCases.length,11);
  for(const card of axisCases){
    const {limb,chest}=leadGroups(card);
    if(card.limbs) for(const i of [0,1]){
      assert.equal(limb.I[i]+limb.III[i],limb.II[i]);
      assert.ok(limb.aVR[i]+limb.aVL[i]+limb.aVF[i]===0);
    }
    const html=renderToStaticMarkup(createElement(AxisSheet,{card,paused:false,next:noop,back:noop,save:noop,last:false,replay:noop}));
    assert.match(html,/25 mm\/s · 10 mm\/mV/);
    // LITFL ECG Rate Interpretation (2019), paper speeds, and the grid units
    // in Chung et al., doi:10.4258/hir.2018.24.3.242 (Supplement 1, Fig 1).
    assert.ok(html.includes("1 mm = 40 ms × 0.1 mV · 5 mm = 200 ms × 0.5 mV"));
    const tiles=Array.from(html.matchAll(/<pattern id="([^"]+)" width="5" height="5" patternUnits="userSpaceOnUse">([\s\S]*?)<\/pattern>/g));
    assert.equal(tiles.length,card.kind==="span"?2:1);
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
    const shapes=Array.from(html.matchAll(/<g transform="translate\(([0-9.]+) 0\)"><text/g));
    assert.equal(shapes.length,Object.keys({...limb,...chest}).length);
    assert.ok(shapes.every(([,x])=>Number(x)%5===0));
    assert.ok(html.includes(card.kind==="sum"?'viewBox="0 0 45 50"':'viewBox="0 0 90 30"'));

    assert.ok(html.includes(card.report));
    const base=card.kind==="sum"?25:15;
    for(const [a,b] of Object.values({...limb,...chest})){
      assert.ok(html.includes("L5.5 "+(base-a)+" L6.5 "+(base-b)));
      assert.ok(Math.abs(a)<base && Math.abs(b)<base);
    }
    assert.ok(!isScoreLevel(card.kind));
    if(card.example) assert.ok(html.includes(card.why));
    else {
      assert.ok(!html.includes(card.why));
      assert.match(html,/type="range"/);
      for(const label of card.choices)assert.ok(html.includes(label));
    }
  }
});
test("independent answer-hidden vector and amplitude readings match evidence and exclude distractors",()=>{
  const independent=[[60,1],[120,2],[-60,3],[-15,1],[-120,2],[4,1],[9,2],[5,4],[38,1],[32,2],[35,1]];
  for(const [i,c] of axisCases.entries()){
    const {value,choice,allow}=evidence(c);
    const [observed,selected]=independent[i];
    assert.equal(choice,c.choices[selected-1]);
    assert.ok(axisGrade(c,observed,choice).passed);
    for(const alternative of c.choices.filter(a=>a!==choice))assert.ok(!axisGrade(c,value,alternative).passed);
    assert.ok(axisGrade(c,value+allow,choice).passed);
    assert.ok(!axisGrade(c,value+allow+1,choice).passed);
    assert.ok(!axisGrade(c,NaN,choice).passed);
  }
});
test("threshold and polarity traps do not let net QRS substitute for span",()=>{
  const c=axisCases[7];
  assert.equal(span([2,-3]),5);
  assert.equal(evidence(c).choice,"Neither group");
  assert.equal(evidence({...c,limbs:[[1,-1],[2,-2.5]]}).choice,"Limb only");
  const high=axisCases[10];
  assert.equal(evidence(high).choice,"Voltage threshold reached");
  assert.equal(evidence({...high,chest:[[3,-16],[17,-2],[18.5,-1]]}).choice,"Below threshold");
});
