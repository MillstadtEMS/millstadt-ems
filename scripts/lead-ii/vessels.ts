import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { vesselCases, VESSEL_DURATION, VESSEL_HZ } from "@/lib/lounge/games/lead-ii/vesselClinical";
import { gradeVessel, vesselTraces, type VesselTrace } from "@/lib/lounge/games/lead-ii/vessel";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

// Blind reader's answers mapped back from a separate shuffled transcript.
// The transcript carried only the vignette, visible observations, measured
// R/S/J/T levels, rate and independently shuffled candidate labels.
const reads=[
  ["Inferior","Right coronary (RCA)"],
  ["Anteroseptal","Left anterior descending (LAD)"],
  ["Isolated posterior","Left circumflex (LCx)"],
  ["Inferior with RV extension","RCA before major RV branches"],
  ["Anterior","Left anterior descending (LAD)"],
  ["Inferolateral","Left circumflex (LCx)"],
  ["Extensive anterior","Left anterior descending (LAD)"],
  ["Inferoposterior","RCA or LCx · either can supply both"],
  ["Isolated lateral","Lateral branch · OM, diagonal or ramus"],
  ["High lateral","First diagonal of LAD (D1)"],
  ["Anterolateral","Left anterior descending (LAD)"],
  ["Posterolateral","Left circumflex (LCx)"],
  ["Anterior de Winter pattern","Left anterior descending (LAD)"],
  ["Diffuse subendocardial ischemia","No single artery can be assigned"],
  ["Widespread rise · inflammatory mimic possible","No reliable focal culprit"],
];

const papers=vesselCases.map(vesselTraces);
const measured=(n:number,lead:string)=>papers[n-1].find(t=>t.lead===lead)!;
const mm=(trace:VesselTrace,offset=0)=>trace.samples[(trace.jTime+offset)/2]*10;
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-10,`${a} differs from ${b}`);

test("Guess the Vessel · blind reads, both steps and all alternative feedback",()=>{
  assert.equal(vesselCases.length,reads.length);
  assert.equal(new Set(vesselCases.map(c=>c.id)).size,reads.length);
  assert.equal(vesselCases[0].phase,"Worked example");
  assert.equal(vesselCases.filter(c=>c.phase==="Practice").length,10);
  assert.equal(vesselCases.filter(c=>c.phase==="Transfer").length,4);
  assert.equal(isScoreLevel("guess-the-vessel"),false);
  assert.equal(isScoreLevel("vessels"),false);
  vesselCases.forEach((c,i)=>{
    assert.equal(isScoreLevel(c.id),false);
    assert.match(c.title,/^Tracing \d\d$/);
    assert.equal(new Set(c.territories).size,4);
    assert.equal(new Set(c.vessels).size,4);
    for(const field of [c.context,c.observations,c.territoryWhy,c.vesselWhy,c.limit,c.angiogram])
      assert.ok(field.length>=40,c.title);
    assert.ok(c.sources.some(([,url])=>new URL(url).hostname==="litfl.com"));
    assert.ok(c.sources.some(([,url])=>url.includes("ehag101")));
    for(const [label,url] of c.sources) {
      assert.ok(label.length>=8);
      assert.equal(new URL(url).protocol,"https:");
    }
    let passes=0;
    for(const [a,area] of c.territories.entries()) for(const [b,artery] of c.vessels.entries()) {
      const territory=area===reads[i][0], vessel=artery===reads[i][1];
      const result=gradeVessel(c,a,b);
      assert.deepEqual(result,{territory,vessel,ok:territory&&vessel},c.title);
      assert.ok(territory ? c.territoryErrors[a]==="" : c.territoryErrors[a].length>25);
      assert.ok(vessel ? c.vesselErrors[b]==="" : c.vesselErrors[b].length>25);
      if(result.ok) passes++;
    }
    assert.equal(passes,1);
    for(const bad of [-1,0.5,4,NaN,Infinity]){
      assert.equal(gradeVessel(c,bad,c.vessel).ok,false);
      assert.equal(gradeVessel(c,c.territory,bad).ok,false);
    }
  });
});

test("Guess the Vessel · simultaneous 500 Hz calibrated paper and respiratory variation",()=>{
  assert.equal(VESSEL_HZ,500);
  assert.equal(VESSEL_DURATION,8);
  const frontal=new Set<number>();
  for(const group of papers){
    const [I,II,III,aVR,aVL,aVF]=group.map(t=>t.samples);
    frontal.add(group[0].r);
    assert.deepEqual(group.slice(0,12).map(t=>t.lead),["I","II","III","aVR","aVL","aVF","V1","V2","V3","V4","V5","V6"]);
    for(const t of group) {
      assert.equal(t.samples.length,4000);
      assert.ok(t.samples.every(v=>Number.isFinite(v)&&Math.abs(v)<1.35));
      near(mm(t),t.j);
      near(t.samples[140],0);
      assert.ok(t.jTime>=360&&t.jTime<400);
      assert.ok(t.r>=0&&t.s<=0);
      for(const x of [t.r,t.s,t.tLevel])
        assert.ok(t.samples.slice(140,370).some(y=>Math.abs(y*10-x)<1e-8),t.lead);
    }
    for(let k=0;k<I.length;k++) {
      near(III[k],II[k]-I[k]);
      near(aVR[k],-(I[k]+II[k])/2);
      near(aVL[k],I[k]-II[k]/2);
      near(aVF[k],II[k]-I[k]/2);
    }
    const peaks=II.flatMap((y,k)=>y>0.7&&y>II[k-1]&&y>=II[k+1]?[k]:[]);
    assert.ok(peaks.length>=7);
    assert.ok(new Set(peaks.map(k=>II[k])).size>3);
    for(let k=1;k<peaks.length;k++) assert.ok(peaks[k]-peaks[k-1]>285&&peaks[k]-peaks[k-1]<550);
    for(let offset=0;offset<4000;offset+=1000)
      assert.ok(peaks.some(k=>k>=offset&&k<offset+1000),"Every two-second panel includes a QRS");
  }
  assert.ok(frontal.size>10);
  assert.deepEqual(vesselTraces(vesselCases[0]),papers[0],"Replaying the paper must preserve evidence");
});

test("Guess the Vessel · localize all lead groups directly on paper including right and posterior views",()=>{
  // Independent snapshots of the J levels at the printed gain. Frontal
  // augmented leads are tested separately via identities and reciprocal signs.
  const expected=[
    [-1.5,2,3.5,0,0,0.25,0.25,0,0],
    [0,-0.5,-0.5,2,3.5,4,2,0.5,0],
    [0,0,0,-1.5,-3,-2,-0.5,0,0,2,1.5,1],
    [-2,2,4,1.5,0,0,0,0,0,2,2.5,1.5,1],
    [0,-0.5,-0.5,0.25,3,4.5,4,1.5,0.25],
    [1.5,3,1.5,0,-0.25,0,0.5,2.5,2],
    [2,-1,-3,2,4,5,4,3,2],
    [0,2,2,-1.5,-2.5,-2,-0.5,0,0,1.5,2,1],
    [2,-1,-3,0,0,0,0.25,2,2.5],
    [2,-1,-3,0,2.5,0,0,0,0.25],
    [1.5,-1,-2.5,0,0.5,3,4,3,2],
    [1.5,0,-1.5,-1,-2.5,-1.5,0,2,2.5,2,1.5,1],
    [-1,-1,0,-0.5,-2,-2.5,-2.5,-2,-1],
    [-1.5,-2.5,-1,0,-1,-1.5,-2,-3,-2.5],
    [1.5,2,0.5,-1,2,2,2.5,2,1.5],
  ];
  papers.forEach((ts,i)=>{
    const testLeads=ts.filter(t=>!t.lead.startsWith("a"));
    assert.equal(testLeads.length,expected[i].length);
    testLeads.forEach((t,k)=>near(mm(t),expected[i][k]));
  });
  near(mm(measured(1,"aVL")),-2.5);
  near(mm(measured(6,"aVF")),2.25);
  near(mm(measured(10,"aVL")),2.5);
  near(mm(measured(14,"aVR")),2);
  assert.deepEqual(papers[3].slice(12).map(t=>t.lead),["V3R","V4R","V5R","V6R"]);
  for(const n of [3,8,12]) {
    assert.deepEqual(papers[n-1].slice(12).map(t=>t.lead),["V7","V8","V9"]);
    const v=measured(n,"V2");
    assert.ok(v.r>Math.abs(v.s)&&v.tLevel>0);
    near(mm(v,40),mm(v));
    assert.ok(mm(v)<=-1);
  }
});

test("Guess the Vessel · distinguish posterior mirror, ascending ST, diffuse depression and inflammatory mimic",()=>{
  for(const lead of ["V2","V3","V4","V5"]){
    const v=measured(13,lead);
    assert.ok(mm(v)<=-2&&mm(v,42)>mm(v)&&mm(v,42)<0);
    assert.ok(v.tLevel>=8);
    const apex=v.samples.findIndex(x=>Math.abs(x*10-v.tLevel)<1e-8);
    assert.ok(apex>200);
    near(v.samples[apex-27]*10,v.tLevel*0.52);
    assert.ok(Math.abs(v.samples[apex-27]-v.samples[apex+27])<0.15);
  }
  assert.equal(papers[13].filter(t=>mm(t)<=-1).length,9);
  assert.deepEqual(papers[14].filter(t=>mm(t)<0).map(t=>t.lead),["aVR","V1"]);
  const v=measured(15,"V4");
  assert.ok(mm(v,100)-mm(v,50)>mm(v,50)-mm(v));
  assert.match(vesselCases[9].angiogram,/ramus intermedius/);
  assert.match(vesselCases[9].limit,/overlap/);
});

test("Guess the Vessel · altered evidence fails closed and hindsight cannot change a grade",()=>{
  const unsupported={territory:false,vessel:false,ok:false};
  for(const c of vesselCases){
    const grade=(item:typeof c)=>gradeVessel(item,c.territory,c.vessel);
    assert.deepEqual(grade({...c,context:""}),unsupported);
    assert.deepEqual(grade({...c,observations:"Contradictory report"}),unsupported);
    assert.deepEqual(grade({...c,id:"unknown"}),unsupported);
    assert.deepEqual(grade({...c,signal:{...c.signal,rr:480}}),unsupported);
    assert.deepEqual(grade({...c,vessels:c.vessels.slice().reverse()}),unsupported);
    if(c.signal.extra) assert.deepEqual(grade({...c,signal:{...c.signal,extra:undefined}}),unsupported);
    assert.ok(grade({...c,angiogram:"Unreported"}).ok);
  }
});

function loadVessels() {
  const load=createRequire(import.meta.url);
  const old=load.extensions[".css"];
  load.extensions[".css"]=mod=>{mod.exports={};};
  try {
    return load("../../components/lounge/games/lead-ii/Vessels.tsx") as
      typeof import("../../components/lounge/games/lead-ii/Vessels");
  } finally {
    if(old) load.extensions[".css"]=old;
    else delete load.extensions[".css"];
  }
}
const {VesselSheet,VesselReview,Round}=loadVessels();

test("Guess the Vessel · rendered leads, scale, eight-second rhythm row and J-point overlay",()=>{
  for(const traces of papers) {
    const standard=renderToStaticMarkup(createElement(VesselSheet,{traces,measures:false}));
    assert.match(standard,/role="img" aria-label="Simultaneous ECG/);
    assert.match(standard,/data-format="coronary"/);
    assert.match(standard,/25 mm\/s · 10 mm\/mV/);
    assert.match(standard,/patternUnits="userSpaceOnUse" width="5" height="5"/);
    assert.doesNotMatch(standard,/NaN|undefined|<circle|artery|culprit|answer|STEMI|LCx|RCA|LAD/);
    const rows=[...standard.matchAll(/<g data-lead="([^"]+)">(.*?)<\/g>/g)];
    assert.deepEqual(rows.map(m=>m[1]),[...traces.map(t=>t.lead),"II"]);
    for(const [i,row] of rows.entries()){
      const rhythm=i===traces.length;
      const trace=rhythm ? traces[1] : traces[i];
      const path=row[2].match(/<path d="(M[.\d]+ [.\d]+L[.\d L]+)"/);
      assert.ok(path);
      const points=path[1].slice(1).split("L");
      assert.equal(points.length,rhythm?4000:1000);
      const [left,baseline]=points[140].split(" ").map(Number);
      for(const index of [141,159,trace.jTime/2,points.length-1]){
        const [x,y]=points[index].split(" ").map(Number);
        near(x-left,(index-140)*25/500);
        assert.ok(Math.abs((baseline-y)-10*trace.samples[index])<=0.0051,trace.lead);
      }
    }
    const measured=renderToStaticMarkup(createElement(VesselSheet,{traces,measures:true}));
    assert.equal(measured.match(/<circle /g)?.length,traces.length);
    for(const item of [traces[1],traces[7],...traces.slice(12)]) {
      const detail=renderToStaticMarkup(createElement(VesselSheet,{traces,focus:item.lead,measures:true}));
      assert.match(detail,/data-format="lead-detail"/);
      assert.ok(detail.includes("Enlarged lead "+item.lead));
      assert.equal(detail.match(/data-lead=/g)?.length,1);
      assert.ok(detail.includes("J "+(item.j>0?"+":"")+item.j+" mm"));
      const mark=detail.match(/<circle cx="([.\d]+)" cy="([.\d]+)"/);
      assert.ok(mark);
      near(+mark[1],14+item.jTime*25/1000);
      near(+mark[2],18-item.j);
    }
  }
});

test("Guess the Vessel · feedback distinguishes both decisions and the later simulated angiogram",()=>{
  vesselCases.forEach(card=>{
    for(const territory of [card.territory,(card.territory+1)%4]) for(const vessel of [card.vessel,(card.vessel+1)%4]){
      const html=renderToStaticMarkup(createElement(VesselReview,{card,territory,vessel}));
      const {ok}=gradeVessel(card,territory,vessel);
      const worked=card.phase==="Worked example";
      assert.ok(html.includes(worked ? "Read it together" : ok ? "Both decisions supported" : "Review the evidence"));
      assert.ok(html.includes("Simulated angiogram"));
      for(const field of [card.territoryWhy,card.vesselWhy,card.angiogram,card.limit,...card.territoryErrors,...card.vesselErrors])
        if(field)assert.ok(html.includes(field),field);
      for(const [,url] of card.sources)assert.ok(html.includes('href="'+url+'"'));
      assert.equal(html.match(/You chose /g)?.length??0,worked ? 0 : Number(territory!==card.territory)+Number(vessel!==card.vessel));
    }
  });
});

test("Guess the Vessel · accessible prompts disclose clinical observations without the hidden reasoning",()=>{
  const noop=()=>{};
  for(const card of vesselCases) {
    const html=renderToStaticMarkup(createElement(Round,{card,paused:false,exit:noop,next:noop,save:noop}));
    assert.ok(html.includes(card.context));
    assert.ok(html.includes(card.observations));
    assert.match(html,/aria-label="Inspect lead"/);
    assert.match(html,/Lead findings in words/);
    assert.match(html,/Measure J/);
    assert.match(html,/Replay/);
    for(const t of vesselTraces(card)) assert.ok(html.includes(">"+t.lead+"</option>"));
    if(card.phase==="Worked example"){
      assert.ok(html.includes(card.territoryWhy)&&html.includes(card.vesselWhy));
      continue;
    }
    assert.match(html,/aria-label="Territory"/);
    for(const label of card.territories)assert.ok(html.includes(label),label);
    for(const hidden of [card.territoryWhy,card.vesselWhy,card.limit,card.angiogram,...card.territoryErrors,...card.vesselErrors])
      if(hidden)assert.ok(!html.includes(hidden),hidden);
    assert.doesNotMatch(html,/aria-pressed="true"|data-review|Simulated angiogram|href="https:/);
  }
});
