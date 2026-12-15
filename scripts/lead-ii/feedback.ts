import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Keep the fake graph separate from the monitor and sweep test modules,
// including when the simulator runner imports the entire suite in one process.
function isolated() {
  const load = createRequire(import.meta.url);
  const css = load.extensions[".css"];
  const ui = load.resolve("../../components/lounge/games/lead-ii/AnswerFeedback.tsx");
  const sound = load.resolve("../../components/lounge/games/lead-ii/MonitorAudio.ts");
  const styles = load.resolve("../../components/lounge/games/lead-ii/AnswerFeedback.module.css");
  const restore = [ui,sound,styles].map(name=>({name,original:load.cache[name]}));
  try {
    for (const {name} of restore) delete load.cache[name];
    load.extensions[".css"] = module => { module.exports={hit:"hit",miss:"miss"}; };
    return {
      ...load(ui) as typeof import("@/components/lounge/games/lead-ii/AnswerFeedback"),
      ...load(sound) as typeof import("@/components/lounge/games/lead-ii/MonitorAudio"),
    };
  } finally {
    for (const {name,original} of restore) {
      if (original) load.cache[name]=original;
      else delete load.cache[name];
    }
    if (css) load.extensions[".css"]=css;
    else delete load.extensions[".css"];
  }
}

test("Feedback gives an inline icon and text with one announcement and no pre-answer hint",()=>{
  const {default:Header,Verdict,choiceFeedback}=isolated();
  for (const paused of [true,false]) {
    const before=renderToStaticMarkup(createElement(Header,{paused}));
    assert.doesNotMatch(before,/data-grade|Correct|Review|lucide-check/);
    assert.equal(before.includes("<output"),!paused);
  }
  assert.equal(choiceFeedback(),undefined);
  assert.notEqual(choiceFeedback(true),choiceFeedback(false));
  for (const passed of [true,false]) {
    const html=renderToStaticMarkup(createElement("h2",{role:"status"},createElement(Verdict,{passed})));
    assert.equal(html.match(/role="status"/g)?.length,1);
    assert.match(html,/aria-hidden="true"/);
    assert.ok(html.includes(passed?"Correct":"Review"));
    assert.ok(html.includes(passed?"lucide-check":"lucide-x"));
  }
});

test("Answer cues run once per activation, replace previous cues, silence on pause and mute, and tolerate missing hardware",async t=>{
  const page={hidden:false};
  const sounds:{at:number;hz:number;stopped:boolean}[]=[];
  const pulses:(number|number[])[]=[];
  const device:{vibrate?:(pattern:number|number[])=>boolean}={vibrate(pattern){pulses.push(pattern); return true;}};
  let suspensions=0;
  class Graph {
    state="running";
    currentTime=1;
    async suspend(){ suspensions++; this.state="suspended"; }
    async resume(){ this.state="running"; }
    createGain(){ return {gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}}; }
    createOscillator(){
      const item={at:0,hz:0,stopped:false};
      return {
        frequency:{setValueAtTime(hz:number){item.hz=hz;},exponentialRampToValueAtTime(){}},
        connect:(gain:object)=>gain, start(at:number){item.at=at;sounds.push(item);},
        stop(){}, disconnect(){item.stopped=true;},
      };
    }
  }
  const host:{AudioContext?:typeof Graph}={AudioContext:Graph};
  for (const [key,value] of Object.entries({window:host,document:page,navigator:device,
    localStorage:{getItem:()=>null,setItem(){}}})) {
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{
      if(original) Object.defineProperty(globalThis,key,original);
      else Reflect.deleteProperty(globalThis,key);
    });
    Object.defineProperty(globalThis,key,{configurable:true,value});
  }
  const {answerFeedback,receiveAnswers,stopAudio,endMonitorTones,setMuted,beep}=isolated();
  const results:{inline:boolean;passed:boolean}[]=[];
  answerFeedback(true);
  const pause=receiveAnswers(result=>results.push(result));
  assert.equal(sounds.length,0);
  assert.equal(pulses.length,0);
  page.hidden=true;
  answerFeedback(false);
  page.hidden=false;
  answerFeedback(true,{inline:true});
  answerFeedback(true,{inline:true});
  assert.deepEqual(results,[{passed:true,inline:true}]);
  assert.deepEqual(sounds.map(s=>[s.hz,s.at]),[[660,1],[990,1.09]]);
  assert.deepEqual(pulses.slice(),[20]);
  await Promise.resolve();
  beep();
  const before=suspensions;
  endMonitorTones();
  assert.equal(suspensions,before,"finishing a call must not race the feedback audio with a suspend event");
  assert.deepEqual(sounds.map(s=>[s.hz,s.stopped]),[[660,false],[990,false],[700,true]],"end the monitor beat while preserving both answer tones");
  answerFeedback(false);
  assert.deepEqual(sounds.map(s=>s.stopped),[true,true,true,false]);
  assert.equal(sounds[3].hz,220);
  assert.deepEqual(pulses[1],[28,40,28]);
  stopAudio();
  pause();
  assert.ok(sounds.every(s=>s.stopped));
  assert.deepEqual(pulses.slice(2),[0]);
  await Promise.resolve();
  answerFeedback(true);
  assert.equal(results.length,2);
  const close=receiveAnswers(result=>results.push(result));
  assert.equal(sounds.length,4);
  answerFeedback(false);
  setMuted(true);
  assert.ok(sounds.every(s=>s.stopped));
  assert.equal(pulses.at(-1),0);
  await Promise.resolve();
  const count=pulses.length;
  answerFeedback(true);
  assert.equal(results.length,4);
  assert.equal(sounds.length,5);
  assert.equal(pulses.length,count);
  setMuted(false);
  delete device.vibrate;
  await Promise.resolve();
  answerFeedback(false);
  assert.equal(sounds.length,6);
  await Promise.resolve();
  device.vibrate=()=>{ throw Error("Unavailable"); };
  answerFeedback(true);
  assert.equal(results.length,6);
  close();
  assert.ok(sounds.every(s=>s.stopped));
  delete host.AudioContext;
  const silent=isolated();
  const release=silent.receiveAnswers(result=>results.push(result));
  device.vibrate=pattern=>{pulses.push(pattern);return true;};
  silent.answerFeedback(true);
  assert.equal(results.length,7);
  assert.equal(pulses.at(-1),20);
  release();
  assert.equal(pulses.at(-1),0);
});
