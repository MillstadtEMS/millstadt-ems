/** Finite practice recordings only. No entries in the ranked waveform registry. */
import { DEFAULT_SAMPLE_RATE_HZ as hz } from "./ecg/constants";
import { sampleTimes, gaussian } from "./ecg/generators/gaussianBeat";
import { atrialFibGenerator } from "./ecg/generators/atrialFibGenerator";
import { torsadesGenerator } from "./ecg/generators/polymorphicVtGenerators";
import { DEFAULT_ARTIFACT } from "./ecg/artifacts";
import type { ECGPoint } from "./ecg/types";
import { example as ex, rulerMargin, type Case, type Stage } from "./conferenceClinical";

export type Beat = {at: number; width:number; shape?: "left" | "bundle" | "delta" | "fusion" | "wide"; qt?:number};
type PWave = {at:number; type?: number};
export type Row = { points: ECGPoint[]; beats: Beat[]; waves: PWave[]; };
export type Sheet = { ms:number; rows:Row[]; pins:number[]; pinRows?:number[] };
const config = {heartRate:200, sampleRateHz:hz, artifact:DEFAULT_ARTIFACT, variantSeed:24};
const standard = (at:number):Beat => ({at,width:ex.widths[0]});

function schedule(first:number, intervals:readonly number[], end:number) {
  const result:number[] = [];
  for (let ms=first; ms<end; ms+=intervals[(result.length-1)%intervals.length]) result.push(ms);
  return result;
}

// Compact piecewise templates have explicit onsets and endpoints for paper grading.
// Vertical variation is illustrative. Never grade origin or axis from these leads.
function segment(f:number, values:readonly number[]) {
  if(f<=0 || f>=1) return 0;
  const at=f*(values.length-1), i=Math.floor(at);
  return values[i] + (values[i+1]-values[i])*(at-i);
}

function voltage(t:number,b:Beat,chest:boolean) {
  const dt=t-b.at;
  if(dt<0 || dt>600) return 0;
  const ratio=dt/b.width;
  const shape=b.shape;
  if(dt <= b.width) {
    if(shape==="left") return segment(ratio,[0,-.43,-.90,-1.11,-.97,-.86,-.67,-.23,0]);
    if(shape==="bundle") return segment(ratio,chest ? [0,.32,-.61,-.18,.64,.77,.45,0] : [0,-.1,.92,.1,-.37,-.35,-.22,0]);
    if(shape==="delta") return segment(ratio,chest ? [0,-.12,-.22,-.32,-.84,-1.1,-.56,0] : [0,.08,.16,.24,1.06,.54,-.21,0]);
    if(shape==="wide") return segment(ratio,chest ? [0,-.45,-.9,-1.05,-.88,-.21,.23,0] : [0,-.17,.43,.95,1.07,.95,.19,-.32,0]);
    if(shape==="fusion") return segment(ratio,chest ? [0,.18,-.31,-1.01,-.86,-.33,0] : [0,-.09,.68,.91,.6,.45,-.12,0]);
    return segment(ratio,chest ? [0,.08,.31,.15,-.7,-.98,-.44,0] : [0,-.11,.12,1.08,.34,-.27,-.12,0]);
  }
  const end=b.qt??(shape==="wide"?280:320), duration=Math.min(b.qt===340?112:208,(end-b.width)*.85);
  const phase=(dt-(end-duration))/duration;
  if(phase<=0 || phase>=1) return 0;
  // A distinct return to baseline for the manual endpoint exercise.
  const polarity=shape==="left" || shape==="wide" || shape==="delta" ? -1:1;
  return Math.sin(Math.PI*phase)*(chest?-.18:.31)*polarity;
}
function makeRow(ms:number,beats:Beat[],waves:PWave[],chest=false,overlay:(t:number)=>number=()=>0) : Row {
  const points=sampleTimes(0,ms/1000,hz).map(t=>{
    const dt=t*1000;
    let mv=overlay(dt);
    for(const b of beats) mv+=voltage(dt,b,chest);
    for(const p of waves) {
      const u=dt-p.at;
      if(u<0 || u>88) continue;
      if(p.type===2) mv+=segment(u/88,[0,.18,.09,-.16,-.12,0]);
      else if(p.type===3) mv+=gaussian(u,38,11,chest?.24:-.20);
      else mv+=Math.sin(Math.PI*u/88)*(p.type===1?(chest?.24:-.24):.18);
    }
    return {t,mv};
  });
  return {points,beats,waves};
}
function pairs(i:Stage):Sheet {
  const ms=10000;
  const {fast,slow,conduction,flutter,tooth,ectopic}=ex.atrial;
  if(i===0){
    const af=atrialFibGenerator({...config,rhythmId:"atrial.fib"},0,10);
    const flutterQrs=schedule(320,flutter.map(n=>n*tooth),ms).map(standard);
    return {ms,pins:[],rows:[
      {points:af.points,beats:af.events.filter(e=>e.kind==="qrs-narrow").map(e=>standard(e.tSec*1000-30)),waves:[]},
      makeRow(ms,flutterQrs,[],false,t=>segment(t%tooth/tooth,[0,-.04,-.07,-.11,-.17,-.25,.03,0])),
    ]};
  }
  if(i===1) return {ms,pins:[],rows:[fast,slow].map(periods=>{
    const waves=schedule(120,periods,ms).map((at,n)=>({at,type:[0,1,2,0,2,1,2,0,1,0][n%10]}));
    return makeRow(ms,waves.map((p,n)=>standard(p.at+conduction[n%10])),waves);
  })};
  const regular=schedule(320,[800],ms), early=schedule(320,ectopic,ms);
  return {ms,pins:[],rows:[
    makeRow(ms,regular.map(standard),regular.map(t=>({at:t-160})),false,t=>{
      const motion=Math.max(0,Math.sin(t*.00166-.7));
      return motion*(.19*Math.sin(t*.094)+.17*Math.sin(t*.047)+.09*Math.cos(t*.112));
    }),
    makeRow(ms,early.map(standard),early.map((t,n)=>({at:t-160,type:t-early[n-1]===560?1:0}))),
  ]};
}

/** Long recordings with a fixed schedule across the two channels. */
function cycles(stage:Stage):Sheet {
  const {junction,escape,ashman,slow,pause,ms,recovery}=ex.cycles;
  if (stage===0) {
    const a=junction.map((at,i)=>({...standard(at),qt:i>=6?recovery.junction:recovery.regular}));
    const b=escape.map((at,n):Beat=>n<3?{...standard(at),qt:recovery.regular}:{at,width:160,shape:"wide",qt:recovery.escape});
    const sinus=(beat:Beat)=>({at:beat.at-160});
    return {
      ms,pins:[junction[3],junction[6],escape[3]],pinRows:[0,0,1],
      rows:[
        makeRow(ms,a,[...a.slice(0,3).map(sinus),{at:junction[3]+100,type:1},...a.slice(4,6).map(sinus)]),
        makeRow(ms,b,b.slice(0,3).map(sinus)),
      ],
    };
  }
  const times=stage===1?ashman:pause;
  const beats:Beat[]=times.map((at,i)=>{
    if(stage===1 && (i===3 || i===7)) return {at,width:144,shape:"bundle"};
    return standard(at);
  });
  const pins=stage===1?[ashman[3],ashman[7],ashman[10]]:[pause.at(-1)!,slow[0],slow[1]];
  const waves=stage===2?slow.map(at=>({at:at-160})):[];
  if(stage===2) beats.push(...slow.map(at=>({...standard(at),qt:recovery.slow})));
  // Loss of organized P waves is also described on the verified AF report.
  return {ms,pins,rows:[false,true].map(chest=>makeRow(ms,beats,waves,chest,t=>{
    if(stage===2 && t>=pause.at(-1)!-160) return 0;
    return (chest?1.2:1)*(.035*Math.sin(t*.041)+.031*Math.sin(t*.062)+.024*Math.sin(t*.047));
  }))};
}

function compareBundle(i:Stage):Sheet {
  const {pr,rr,start,width,alternate}=ex.bundle;
  const ms=4400;
  const times=schedule(start,[rr],ms);
  const waves=times.map(at=>({at:at-pr[i]}));
  return {ms,pins:[],rows:[0,1].map(n=>{
    const left=i===2 && n===1;
    const beats=times.map((at):Beat=>({at,width:left?alternate:width,shape:left?"left":"bundle",qt:432}));
    return makeRow(ms,beats,waves,n===0||left);
  })};
}

function returnStudy(i:Stage):Sheet {
  const {start,wpw,pjrt,sinus,sinusPR,sinusQT}=ex.returnStudy;
  const ms=8000;
  if(i===0) {
    const rest=schedule(start,[wpw.rest],ms);
    const fast=schedule(start,[wpw.cycle],ms);
    return {ms,pins:[],rows:[
      makeRow(ms,rest.map(at=>({at,width:144,shape:"delta",qt:412})),rest.map(at=>({at:at-wpw.pr}))),
      makeRow(ms,fast.map(at=>({...standard(at),qt:340})),fast.map(at=>({at:at+wpw.rp,type:1}))),
    ]};
  }
  const times=i===1?schedule(start,[pjrt.cycle],ms):sinus;
  const waves=times.map(at=>i===1?{at:at+pjrt.rp,type:1}:{at:at-sinusPR});
  const beats=times.map((at,n)=>({...standard(at),qt:i===1?272:sinusQT[n]}));
  return {ms,pins:[],rows:[false,true].map(chest=>makeRow(ms,beats,waves,chest))};
}

export function drawSheet(card:Case): Sheet {
  const i=card.stage;
  if(card.station===0) return pairs(i);
  if(card.station===5) return cycles(i);
  if(card.station===6) return compareBundle(i);
  if(card.station===7) return returnStudy(i);
  const ms=4400;
  if(card.station===2){
    const {v,pins}=ex.wide[i];
    const beats:Beat[]=v.map((at,n)=>{
      if(i===0) return n===3 ? standard(at): n===7 ? {at,width:ex.widths[2],shape:"fusion"} : {at,width:ex.widths[1],shape:"wide"};
      if(i===1) return {at,width:ex.widths[1],shape:"bundle"};
      return {at,width:ex.variableWidths[n],shape:ex.variableWidths[n]>=120?"delta":undefined};
    });
    const waves=i===0?ex.independentP.map(at=>({at})):[];
    return {ms,pins:pins.map(n=>v[n]),rows:[false,true].map(chest=>makeRow(ms,beats,waves,chest))};
  }
  if(card.station===3){
    // Keep the run *identical* even when the QT is normal or unavailable.
    const run=torsadesGenerator({...config,rhythmId:"vent.torsades"},0,ms/1000);
    const isolated={ms,pins:[],rows:[{points:run.points,beats:[],waves:[]}]};
    if(card.samples.length===1) return isolated;
    const at=schedule(ex.priorStart,[ex.priorRR],ms);
    const qt=ex.priorQT[i];
    const before=makeRow(ms,at.map(t=>({...standard(t),qt:qt??undefined})),at.map(t=>({at:t-160})));
    if(qt===null) for (const point of before.points){
      const t=point.t*1000;
      const u=(t-ex.priorStart+ex.priorRR)%ex.priorRR;
      if(u>100 && u<780) point.mv=.22*Math.sin(t*.039)+.25*Math.sin(t*.133)+.16*Math.cos(t*.061);
    }
    return {ms,pins:[],rows:[...isolated.rows,before]};
  }
  const ep=ex.ep[i];
  const {rr,rp,start}=card.station===1 ? ex.narrow[i] : {rr:ep.cycle,rp:ep.cycle-ep.ah-ep.hv,start:320};
  const times=schedule(start,[rr],ms);
  const waves=times.map(at=>({at:at+(rp??56),type:rp===null?3:1}));
  // Clear a short isoelectric segment before late atrial deflections.
  const beats=times.map(t=>({...standard(t),qt:rp!==null && rp>=240?rp-20:rp===140?340:288}));
  return {ms,pins:[],rows:card.samples.map((_,n)=>makeRow(ms,beats,waves,n===1))};
}

export type Mark = number | "unclear";
export type Attempt = {choices:number[]; mark?:Mark; events:string[]};
export function ruler(card:Case) {
  if(card.station===6) {
    const {start,width,alternate,tolerance}=ex.bundle;
    const second=card.stage===2;
    return {name:"QRS", target:second?alternate:width, end:280,start,row:second?1:0,tolerance,
      instruction:"Set the line at the end of the marked QRS in "+(second?"recording B":"V1")+". Use the report to check the endpoint."};
  }
  if(card.station===7 && card.stage===1) {
    const {pjrt,start}=ex.returnStudy;
    return {name:"RP",target:pjrt.rp,end:pjrt.cycle,start,row:0,instruction:"Measure from QRS onset to the next inverted P onset in II."};
  }
  if(card.station===1) {
    const {rr,rp,start}=ex.narrow[card.stage];
    return {name:"RP", target:rp, end:rr, start,row:0, instruction:"Set the line at the next P onset, measured from the marked QRS onset. If hidden, decline the measurement."};
  }
  if(card.station===3 && card.samples.length>1) return {name:"QT", target:ex.priorQT[card.stage],end:800,start:ex.priorStart,row:1,
    instruction:"Place the line at the end of the T wave on the prior tracing. If obscured, decline the measurement."};
}
export function ladder(stage:Stage){
  const {ah,hv,cycle,path}=ex.ep[stage];
  const events=[0,ah,ah+hv].flatMap((t,row)=>[1,2].map(n=>({row,code:"AHV"[row]+n,time:t+(n-1)*cycle})));
  const first=events.find(e=>e.code===path[0])!,last=events.find(e=>e.code===path[1])!;
  return {events,path,elapsed:last.time-first.time,interval:["HA","VA","AH"][stage]};
}
export function grade(card:Case,response:Attempt,reportShown=true) {
  const rule=ruler(card);
  const markOk=!rule || (rule.target===null ? response.mark==="unclear":
    typeof response.mark==="number" && Math.abs(response.mark-rule.target)<=(rule.tolerance??rulerMargin));
  const eventsOk=card.station!==4 || response.events.join("-")===ladder(card.stage).path.join("-");
  // The provisional surface answer is assessable before the EP report.
  // The mapped mechanism requires the separate report to have been shown.
  const evidence=reportShown && !!card.findings.trim();
  const choices=card.questions.map((question,i)=>
    (evidence || (card.station===7 && i===0)) && question.answer===response.choices[i]);
  return {choices,markOk,eventsOk,ok:markOk && eventsOk && choices.every(Boolean)};
}
