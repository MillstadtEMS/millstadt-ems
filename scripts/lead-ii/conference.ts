import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import { cases, example as ex, rulerMargin, runOnly, sources, stations } from "@/lib/lounge/games/lead-ii/conferenceClinical";
import { drawSheet, grade, ladder, ruler, type Attempt, type Row } from "@/lib/lounge/games/lead-ii/conference";
import { DEFAULT_SAMPLE_RATE_HZ as hz } from "@/lib/lounge/games/lead-ii/ecg/constants";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

function ui() {
  const load=createRequire(import.meta.url), css=load.extensions[".css"];
  load.extensions[".css"] = module => {module.exports={};};
  try {
    return load("../../components/lounge/games/lead-ii/Conference.tsx") as typeof import("../../components/lounge/games/lead-ii/Conference");
  } finally {
    if(css) load.extensions[".css"]=css;
    else delete load.extensions[".css"];
  }
}
const {Exercise,Review}=ui();
const strip=(i:number)=>drawSheet(cases[i]);
const mv=(r:Row,t:number)=>r.points[Math.round(t*hz/1000)].mv;
const diff=(arr:number[])=>arr.slice(1).map((v,i)=>v-arr[i]);

// Independent, blinded pass over the 24 accessible transcripts. No engine IDs
// or solutions in the fixture. This is a consistency test, not sign-off.
const solved=[[1,0],[2,0],[1,0],[1],[0],[2,1],[1,0],[3,1],[1,2],[0],[1],[2],[1],[1,2],[0,1],
  [0,1],[1,2],[0,1],[1],[2,0],[1,0],[0,1],[2,0],[0,2]];

test("Conference has eight unranked stations with gated evidence, rendered tasks and independent answers",()=>{
  assert.equal(cases.length,24);
  assert.equal(isScoreLevel("conference"),false);
  for (const [n,[name]] of stations.entries()){
    assert.equal(isScoreLevel(name),false);
    assert.deepEqual(cases.filter(c=>c.station===n).map(c=>c.stage),[0,1,2]);
  }
  for(const [i,card] of cases.entries()){
    const markup=html(createElement(Exercise,{card,paused:false,nextLabel:"Next",save(){},back(){},next(){},retry(){}}));
    assert.ok(markup.includes("Draft: awaiting clinical review"));
    const hiddenReport=card.station===7 && card.stage!==0;
    assert.equal(markup.includes(card.findings),!hiddenReport,card.name);
    if(hiddenReport) assert.match(markup,/Open EP report/);
    assert.match(markup,/role="img" aria-label="/);
    assert.match(markup,/25 mm\/s · 10 mm\/mV/);
    assert.equal((markup.match(/stroke-width="1.8" stroke-linejoin="round"/g)??[]).length,card.samples.length);
    assert.doesNotMatch(markup,/vent\.torsades|atrial\.fib|data-(?:correct|diagnosis|answer)/);
    for(const [label,detail] of card.samples){
      assert.ok(markup.includes(label) && markup.includes(detail));
    }
    assert.ok(card.refs.length && card.limit);
    card.refs.forEach(ref=>assert.equal(new URL(sources[ref][1]).protocol,"https:"));
    for (const [index,q] of card.questions.entries()){
      if(hiddenReport && index===1) {
        assert.ok(!markup.includes(q.prompt) && !markup.includes(q.why));
        continue;
      }
      assert.ok(markup.includes(q.prompt));
      if(card.stage){
        assert.ok(!markup.includes(q.why));
        q.labels.forEach(option=>assert.ok(markup.includes(option)));
      }
    }
    const attempt:Attempt={choices:solved[i],mark:ruler(card)?.target??"unclear",events:[...ladder(card.stage).path]};
    assert.equal(grade(card,attempt).ok,true);
    const right=html(createElement(Review,{card,attempt,worked:false}));
    assert.match(right,/>Correct</);
    assert.ok(right.includes(card.limit));
    card.questions.forEach((q,n)=>{
      const choices=attempt.choices.slice();
      choices[n]=(choices[n]+1)%q.labels.length;
      const wrong={...attempt,choices};
      assert.equal(grade(card,wrong).ok,false);
      const feedback=html(createElement(Review,{card,attempt:wrong,worked:false}));
      assert.ok(feedback.includes("Review the evidence") && feedback.includes("You chose "+q.labels[choices[n]]) && feedback.includes(q.why));
    });
    const sheet=drawSheet(card);
    for(const r of sheet.rows){
      assert.equal(r.points.length,sheet.ms*hz/1000);
      assert.ok(r.points.every(p=>Math.abs(p.mv)<1.6),card.name);
      assert.ok(r.points.some(p=>Math.abs(p.mv)>.6));
    }
  }
});

test("Ten-second pairs distinguish conduction, multifocal timing, noise and ectopy",()=>{
  const [af,flutter]=strip(0).rows;
  assert.ok(!af.waves.length);
  assert.ok(new Set(diff(af.beats.map(b=>b.at))).size>6);
  const rr=diff(af.beats.map(b=>b.at));
  assert.equal(Math.round(60000*rr.length/rr.reduce((a,b)=>a+b,0)),90);
  assert.deepEqual(new Set(diff(flutter.beats.map(b=>b.at))),new Set([400,600,800]));
  assert.ok(Math.abs(mv(flutter,140)-mv(flutter,140+200*5))<1e-9);
  assert.ok(mv(flutter,140)<-.2);
  for(const [i,r] of strip(1).rows.entries()){
    assert.equal(r.points.length,10*hz);
    const pp=diff(r.waves.map(p=>p.at));
    const rate=60000*pp.length/pp.reduce((a,b)=>a+b,0);
    assert.ok(i===0?rate>100:rate<100);
    assert.equal(new Set(r.beats.map((b,n)=>b.at-r.waves[n].at)).size,3);
    const [positive,negative,biphasic]=r.waves;
    assert.ok(mv(r,positive.at+44)>.14 && mv(r,negative.at+44)<-.14);
    assert.ok(mv(r,biphasic.at+20)>.1 && mv(r,biphasic.at+60)<-.1);
  }
  const [noisy,early]=strip(2).rows;
  assert.deepEqual(new Set(diff(noisy.beats.map(b=>b.at))),new Set([800]));
  assert.ok(noisy.points.some(p=>p.t>1 && p.t<1.1 && Math.abs(p.mv)>.1));
  const pac=early.waves.find(p=>p.type===1)!;
  assert.ok(mv(early,pac.at+44)<-.18 && mv(early,pac.at+196)>.8);
});

test("Wide rounds preserve the independent atrial clock, contour changes and width report in two channels",()=>{
  for(const row of strip(6).rows){
    assert.deepEqual(new Set(diff(row.waves.map(w=>w.at))),new Set([820]));
    const [x,y,z]=strip(6).pins;
    const picked=[x,y,z].map(t=>row.beats.find(b=>b.at===t)!);
    assert.deepEqual(picked.map(b=>b.width),[160,92,128]);
    assert.ok(y-x<400);
    for(const t of [y,z]) assert.ok(row.waves.some(p=>p.at===t-160));
    assert.ok(mv(row,z-116)>.14);
    assert.ok(Math.abs(mv(row,x+112))>Math.abs(mv(row,y+112)));
    assert.ok(Math.abs(mv(row,z+100))>Math.abs(mv(row,y+100)));
  }
  assert.ok(mv(strip(6).rows[1],1120+44)>.3);
  for(const row of strip(7).rows){
    assert.ok(row.beats.every(b=>b.shape==="bundle") && !row.waves.length);
  }
  for (const row of strip(8).rows){
    assert.ok(new Set(diff(row.beats.map(b=>b.at))).size>5);
    assert.deepEqual(strip(8).pins.map(t=>row.beats.find(b=>b.at===t)!.width),[112,168,92]);
    assert.ok(Math.abs(mv(row,strip(8).pins[1]+112))>.6);
  }
});

test("RP and QT cursors require the stated tolerance or deliberate uncertainty on occluded endpoints",()=>{
  for (const [i,target] of [[3,null],[4,280],[5,240],[9,560],[10,400],[11,null]] as const){
    const card=cases[i],rule=ruler(card)!;
    assert.equal(rule.target,target);
    const attempt:Attempt={choices:solved[i],events:[]};
    const ok=(mark:Attempt["mark"])=>grade(card,{...attempt,mark}).ok;
    assert.ok(!ok(undefined));
    assert.equal(ok("unclear"),target===null);
    const r=strip(i).rows[rule.row];
    if(target===null){
      for(let n=0;n<=rule.end;n+=10)assert.ok(!ok(n));
      if(i===11)assert.ok(r.points.filter(p=>p.t>.65 && p.t<.90).some(p=>Math.abs(p.mv)>.32));
      continue;
    }
    assert.ok(ok(target-rulerMargin) && ok(target+rulerMargin));
    assert.ok(!ok(target-rulerMargin-1) && !ok(target+rulerMargin+1));
    const t=rule.start+target;
    if(rule.name==="QT"){
      assert.ok(Math.abs(mv(r,t))<1e-7 && mv(r,t-40)>.1 && mv(r,t+40)===0);
      assert.equal(r.beats[1].at-r.beats[0].at,ex.priorRR);
    } else {
      assert.ok(mv(r,t+44)<-.2 && Math.abs(mv(r,t-12))<1e-8);
      assert.equal(r.beats[1].at-t,160);
    }
  }
  assert.deepEqual(strip(9).rows[0].points,strip(10).rows[0].points);
  assert.deepEqual(strip(9).rows[0].points,strip(11).rows[0].points);
  assert.notDeepEqual(strip(9).rows[1].points,strip(10).rows[1].points);
});

test("Linked EP events require correct order and mechanism support separately",()=>{
  for(const stage of [0,1,2] as const) {
    const model=ladder(stage);
    assert.equal(model.elapsed,[188,272,116][stage]);
    assert.equal(new Set(model.events.map(e=>e.code)).size,6);
    const events=[["H1","A2"],["V1","A2"],["A1","H1"]][stage];
    const i=12+stage;
    assert.ok(grade(cases[i],{events,choices:solved[i]}).ok);
    assert.ok(!grade(cases[i],{events:events.slice().reverse(),choices:solved[i]}).ok);
    assert.ok(!grade(cases[i],{events,choices:[]}).ok);
    assert.deepEqual(new Set(diff(strip(i).rows[0].beats.map(b=>b.at))),new Set([ex.ep[stage].cycle]));
  }
});

test("Masking the baseline removes timing, history and hints, leaves the run and changes grading",()=>{
  const isolated=drawSheet(runOnly);
  assert.equal(isolated.rows.length,1);
  assert.equal(ruler(runOnly),undefined);
  for(const n of [9,10,11]) {
    assert.deepEqual(strip(n).rows[0].points,isolated.rows[0].points);
    assert.ok(!runOnly.findings.includes(cases[n].findings));
    assert.equal(grade(runOnly,{choices:solved[n],events:[]}).ok,n===11);
  }
});

test("Early and late markers use their own row, with different QRS timing and atrial relationships",()=>{
  const {rows:[a,b],pins:[x,y,z],pinRows}=strip(15);
  assert.deepEqual(pinRows,[0,0,1]);
  assert.equal(x-a.beats[2].at,480);
  assert.ok(mv(a,x+144)<-.1);
  assert.equal(y-a.beats[5].at,1200);
  assert.equal(z-b.beats[2].at,2000);
  assert.ok(a.beats.filter(v=>v.at>=y).every(v=>v.width===92));
  assert.ok(b.beats.filter(v=>v.at>=z).every(v=>v.width===160));
  assert.ok(a.waves.every(p=>p.at<y-800) && b.waves.every(p=>p.at<z-800));
  assert.ok(mv(b,z+92)>.9 && mv(a,y+92)===0);
});
test("Ashman examples follow unequal long–short intervals with right bundle contour, unlike Z",()=>{
  const {rows,pins}=strip(16);
  const [x,y,z]=pins;
  const rr=diff(rows[0].beats.map(b=>b.at));
  for (const [i,marker] of pins.entries()) {
    const n=rows[0].beats.findIndex(b=>b.at===marker);
    assert.deepEqual(rr.slice(n-2,n),[[1040,400],[1120,440],[640,720]][i]);
    assert.equal(rows[0].beats[n].width,i<2?144:92);
  }
  for(const t of [x,y]){
    assert.ok(mv(rows[1],t+20)>.16 && mv(rows[1],t+44)<-.36 && mv(rows[1],t+108)>.5);
    assert.ok(mv(rows[0],t+108)<-.18);
  }
  assert.ok(Math.abs(mv(rows[0],z+108))<.1);
  assert.equal(rows[0].waves.length,0);
});
test("Tachy–brady pause matches the independent atrial report and the measured ventricular gap",()=>{
  const {rows,pins:[x,y,z]}=strip(17);
  assert.equal(x,3040);
  assert.equal(y,6640);
  assert.equal(y-x,3600);
  assert.equal(z-y,1320);
  for (const row of rows) {
    assert.ok(row.points.filter(p=>p.t>3.4 && p.t<6.48).every(p=>p.mv===0));
    assert.equal(row.waves[0].at,6480);
    assert.equal(row.waves[0].at-2880,3600);
    assert.ok(mv(row,y-116)>.15);
    assert.equal(row.beats.filter(b=>b.at>x && b.at<y).length,0);
  }
});
test("Bundle comparison has measured width, lateral terminal S, prolonged PR and true alternating contours",()=>{
  for(const i of [18,19,20]){
    const {rows:[a,b]}=strip(i);
    const t=a.beats[0].at;
    assert.ok(mv(a,t+20)>.25 && mv(a,t+44)<-.4 && mv(a,t+108)>.6);
    assert.equal(t-a.waves[0].at,i===19?248:160);
    const width=i===20?168:144;
    if(i===20) {
      assert.ok(mv(b,t+44)<-.8 && mv(b,t+108)<-.7);
      assert.deepEqual(a.beats.map(v=>v.at),b.beats.map(v=>v.at));
    } else assert.ok(mv(b,t+44)>.6 && mv(b,t+108)<-.25);
    assert.ok(Math.abs(mv(b,t+width))<1e-7 && Math.abs(mv(b,t+width-12))>.07);
    const ok=(mark:number)=>grade(cases[i],{choices:solved[i],events:[],mark}).ok;
    assert.ok(ok(width+12) && ok(width-12) && !ok(width+16) && !ok(width-16) && !ok(120));
  }
});
test("Resting pre-excitation, slow return and abrupt sinus-like activation require separate evidence",()=>{
  const [rest,during]=strip(21).rows;
  assert.equal(rest.beats[0].at-rest.waves[0].at,100);
  assert.ok(mv(rest,340)>.05 && mv(rest,364)>.15);
  assert.ok(during.beats.every(b=>b.width===92));
  const slow=strip(22).rows[0];
  assert.equal(slow.waves[0].at-slow.beats[0].at,300);
  assert.equal(slow.beats[1].at-slow.waves[0].at,160);
  assert.ok(mv(slow,664)<-.2);
  assert.ok(grade(cases[22],{mark:300,choices:[2,0],events:[]}).ok);
  assert.ok(!grade(cases[22],{mark:160,choices:[2,0],events:[]}).ok);
  for(const row of strip(23).rows) {
    const pp=diff(row.waves.map(p=>p.at));
    assert.deepEqual(pp.slice(0,4),[800,800,440,440]);
    assert.deepEqual(pp.slice(-4),[440,800,800,800]);
    assert.ok(row.waves.every(p=>mv(row,p.at+44)>.17));
  }
});

test("The surface observations remain gradeable when the independent EP report is withheld",()=>{
  for(const i of [21,22,23]){
    const response={choices:solved[i],mark:300,events:[]};
    assert.ok(grade(cases[i],response).ok);
    for (const hidden of [grade(cases[i],response,false),grade({...cases[i],findings:""},response)]){
      assert.deepEqual(hidden.choices,[true,false]);
      assert.ok(!hidden.ok);
    }
  }
});

test("Conference SVG draws a dark 5 × 5 grid with 200 ms large boxes and 0.1 mV small boxes",()=>{
  for(const [index,card] of cases.entries()){
    const markup=html(createElement(Exercise,{card,paused:false,nextLabel:"Next",save(){},back(){},next(){},retry(){}}));
    const sheet=strip(index);
    const pattern=markup.match(/<pattern.*?<\/pattern>/)?.[0];
    assert.ok(pattern && pattern.includes('width="20" height="20" patternUnits="userSpaceOnUse"'));
    assert.ok(pattern.includes('M0.5 0V20M0 0.5H20'));
    for(const x of [4.5,8.5,12.5,16.5]) assert.ok(pattern.includes("M"+x+" 0V20M0 "+x+"H20"));
    assert.ok(markup.includes('width="'+sheet.ms/10+'" height="'+sheet.rows.length*160+'" role="img"'));
    const drawn=Array.from(markup.matchAll(/<path d="(M[^"]+)" fill="none" stroke="#(?:79e0ff|68ffad)"/g));
    assert.equal(drawn.length,sheet.rows.length);
    for(const [row,series] of sheet.rows.entries()){
      const coords=drawn[row][1].slice(1).split("L").map(p=>p.split(" ").map(Number));
      assert.equal(coords.length,series.points.length);
      for(let i=0;i<coords.length;i+=17){
        const [px,py]=coords[i];
        const sample=series.points[i];
        assert.ok(Math.abs(px-100*sample.t)<.051);
        assert.ok(Math.abs(py+40*sample.mv-(row+.5)*160)<.006);
      }
    }
    if(index===0) assert.match(markup,/Mean QRS · A 90\/min · B 109\/min/);
    if(index===3) assert.match(markup,/Mean QRS 167\/min/);
    if(index===9) assert.match(markup,/Prior QRS 60\/min/);
    if(index===15) assert.match(markup,/Initial 75\/min · From Y 50\/min · From Z 30\/min/);
    if(index===17) assert.match(markup,/Mean QRS before gap 132\/min · After gap 45\/min/);
    if(index===23) assert.match(markup,/75\/min → 136\/min → 75\/min/);
  }
});
