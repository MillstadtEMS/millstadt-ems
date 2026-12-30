// In an isolated test environment supply happy-dom via NODE_PATH and run
// node --import tsx --test scripts/lead-ii/monitor-buttons.dom.cjs
// No browser, API or shared user profile. Each burst uses one React commit.
const assert = require("node:assert/strict");
const {test, after} = require("node:test");
const {Window} = require("happy-dom");
const win = new Window({url:"https://training.test/"});
globalThis.window = win;
for (const key of ["document","HTMLElement","HTMLCanvasElement","HTMLDialogElement","HTMLInputElement","HTMLSelectElement","MutationObserver","Event","CustomEvent","ResizeObserver","IntersectionObserver","navigator","Node","Element","localStorage","self"]) {
  Object.defineProperty(globalThis,key,{value:win[key],configurable:true});
}
globalThis.fetch = win.fetch = () => { throw new Error("Unexpected network access"); };
let frame = 0, strokes = 0;
const frames = new Map();
globalThis.requestAnimationFrame = fn => {frames.set(++frame,fn);return frame};
globalThis.cancelAnimationFrame = id => frames.delete(id);
win.HTMLCanvasElement.prototype.getContext = function(){
  return {canvas:this, beginPath(){},clearRect(){},stroke(){strokes++},setTransform(){},lineTo(){}};
};
win.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({width:560,height:180});
const React = require("react");
const {createRoot} = require("react-dom/client");
const {flushSync} = require("react-dom");
const el = React.createElement;
const old = require.extensions[".css"];
require.extensions[".css"] = mod => {mod.exports={}};
const {default:Console} = require("../../components/lounge/games/lead-ii/Console.tsx");
const {advance,createPatient} = require("../../lib/lounge/games/lead-ii/patient.ts");
if (old) require.extensions[".css"] = old;
else delete require.extensions[".css"];
const noop = () => {};
function render(t,component,props){
  const node = document.createElement("div");
  document.body.appendChild(node);
  const root = createRoot(node);
  const update = patch => flushSync(()=>root.render(el(component,{...props,...patch})));
  const buttons = ()=>Array.from(node.querySelectorAll("button"));
  const find = text => {
    const b=buttons().find(x=>x.textContent.trim().startsWith(text)||x.getAttribute("aria-label")===text);
    assert.ok(b,"Missing button "+text);
    return b;
  };
  const press = (...keys)=>flushSync(()=>keys.forEach(k=>(typeof k==="string"?find(k):k).click()));
  t.after(()=>{root.unmount();node.remove()});
  update();
  return {node,update,buttons,find,press};
}
after(async ()=>{await win.happyDOM.abort();win.close()});
const panel = t => render(t,Console,{initial:advance(createPatient(23),12),paused:false,guided:false,quit:noop,finish:noop});
const many=(button,count)=>Array(count).fill(button);
test("rapid source adjustments apply each step and never pass either endpoint",t=>{
 const {node,press}=panel(t);
 const rate=node.querySelector('input[aria-label="Rate"]');
 const initial=+rate.value;
 press(...many("Increase Rate",7));
 assert.equal(+rate.value,initial+7);
 press(...many("Decrease Rate",80));
 assert.equal(rate.value,rate.min);
 assert.ok(node.querySelector('button[aria-label="Decrease Rate"]').disabled);
 press(...many("Increase Rate",80));
 assert.equal(rate.value,rate.max);
});
// The original browser run stopped on this burst at event 23,598,268.
test("144 rapid Increase Rate presses from 65 clamp at the upper bound and permit reversal",t=>{
 const {node,press,find}=panel(t);
 const rate=node.querySelector('input[aria-label="Rate"]');
 press(...many("Decrease Rate",+rate.value-65));
 assert.equal(+rate.value,65);
 const increase=find("Increase Rate");
 press(...many(increase,144));
 assert.equal(rate.value,rate.max);
 assert.ok(increase.disabled);
 press("Decrease Rate");
 assert.equal(+rate.value,+rate.max-1);
 assert.ok(!increase.disabled);
});
test("pacer and alarm limit changes retain every press across paired controls",t=>{
 const {node,press}=panel(t);
 const input=n=>node.querySelector('input[aria-label="'+n+'"]');
 press("Pacer");
 let current=input("Current"),pace=input("Pace rate");
 const expected=+pace.value+2*(+pace.step);
 press("Increase Current","Increase Pace rate","Increase Current","Increase Pace rate");
 assert.equal(+current.value,+current.step*2);
 assert.equal(+pace.value,expected);
 press("Monitor"); press("Limits");
 const low=input("HR low"),high=input("HR high");
 const expectedLow=+low.value+2*(+low.step), expectedHigh=+high.value-2*(+high.step);
 press("Increase HR low","Decrease HR high","Increase HR low","Decrease HR high");
 assert.equal(+low.value,expectedLow);assert.equal(+high.value,expectedHigh);
});
test("silence and freeze honor even and odd input counts before paint",t=>{
 const {node,find,press}=panel(t);
 press("Monitor");
 const freeze=find("Freeze");
 press(freeze,freeze);
 assert.equal(freeze.getAttribute("aria-pressed"),"false");
 press(freeze,freeze,freeze);
 assert.equal(freeze.getAttribute("aria-pressed"),"true");
 assert.ok(node.querySelector('select[aria-label="Lead"]').disabled);
 const mute=find("Silence alarms");
 press(mute,mute);
 assert.equal(mute.getAttribute("aria-pressed"),"false");
});
test("an immediate strip is available before requesting a second frame",t=>{
 const before=strokes;
 const {node,press}=panel(t);
 assert.ok(strokes>before,"first frame painted no traces");
 press("Monitor");press("Strip");
 assert.ok(node.querySelector('dialog[aria-label="Rhythm strip"]'));
});
test("one rendered charge button cannot cancel or restart its own charge",t=>{
 const {node,press,find,update}=panel(t);
 press("Defib"); const charge=find("Charge");
 press(...many(charge,8)); assert.match(node.textContent,/Charging/);
 assert.ok(find('Disarm'));update({paused:true});update({paused:false});
 assert.ok(find('Charge'));assert.doesNotMatch(node.textContent,/Charging/);
});
test("an advance request runs once per care-record confirmation",t=>{
 const {node,press,find}=panel(t);
 press('Patient log');const forward=find('Advance 10 s');
 press(...many(forward,6));
 assert.match(node.querySelector('time').textContent,/00:10/);
 assert.equal(node.querySelector('dialog'),null);
});
test("a pending response suppresses the unavailable rate controls",t=>{
 const initial=advance(createPatient(23),12);
 const {node}=render(t,Console,{initial:{...initial,effect:{kind:'adenosine',startSec:initial.time}},paused:true,guided:false,quit:noop,finish:noop});
 assert.match(node.textContent,/Rate locked during response/);
 assert.equal(node.querySelector('input[aria-label="Rate"]'),null);
});
