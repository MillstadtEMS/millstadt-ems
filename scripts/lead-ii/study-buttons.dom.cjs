// In an isolated test environment supply happy-dom via NODE_PATH and run
// node --import tsx --test scripts/lead-ii/study-buttons.dom.cjs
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
const {Timed, Learn, default:Quiz} = require("../../components/lounge/games/lead-ii/Quiz.tsx");
const {default:Basics} = require("../../components/lounge/games/lead-ii/Basics.tsx");
const {Study} = require("../../components/lounge/games/lead-ii/RhythmLab.tsx");
const {drills} = require("../../lib/lounge/games/lead-ii/advanced.ts");
const {startRound} = require("../../lib/lounge/games/lead-ii/quiz/round.ts");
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

test("Check rate can open before the first animation frame", t=>{
  const {node,press}=render(t,Learn,{level:"beginner",paused:false,back:noop});
  press("Check rate");
  assert.ok(node.querySelector('dialog[open][aria-label="Check rate"]'));
  press("Close");
  press("Next");
  press("Check rate");
  assert.ok(node.querySelector('dialog[open][aria-label="Check rate"]'));
});

test("Rhythm Lab can hold and open the first strip immediately",t=>{
  strokes=0;
  const {node,press}=render(t,Study,{paused:false,quit:noop,back:noop});
  press("Freeze");
  assert.ok(strokes>0,"Freeze held an empty trace");
  press("Strip");
  assert.ok(node.querySelector('dialog[open][aria-label="Rhythm strip"]'));
});

test("Rhythm Lab stores a single first answer even under concurrent presses",t=>{
  const answers=[];
  const card=drills.find(d=>!d.nodalStudy);
  const {node,press}=render(t,Study,{paused:false,quit:noop,back:noop,card,save:correct=>answers.push(correct)});
  const choices=node.querySelectorAll('[aria-label="Case findings"] button');
  assert.ok(choices.length>1);
  press(choices[0],choices[1],choices[0]);
  assert.deepEqual(answers,[card.answer===0]);
});

test("Timed quiz accepts only the first pending choice, locks it, permits retries and honors pause",t=>{
  const seed=13;
  const {node,press,update}=render(t,Timed,{level:"beginner",seed,paused:false,storageKey:"unit",localOnly:true,publicPlay:false,back:noop,replay:noop});
  const round=startRound("beginner",seed);
  const choices=node.querySelectorAll("[aria-keyshortcuts]");
  const correct=round.choices.findIndex(x=>x.rhythmId===round.current);
  const miss=(correct+1)%choices.length;
  press(choices[miss],choices[correct],choices[correct]);
  assert.match(node.textContent,/Right0Wrong1/);
  press(choices[miss]);
  assert.match(node.textContent,/Right0Wrong1/);
  update({paused:true});
  press(choices[correct]);
  assert.match(node.textContent,/Right0Wrong1/);
  update({paused:false});
  press(choices[correct],choices[correct]);
  assert.match(node.textContent,/Right1Wrong1/);
});

test("Practice commits one response and advances exactly one strip per burst",t=>{
  const {node,press,find}=render(t,Quiz,{playerName:"test",paused:false,onExit:noop});
  press("Practice");
  press("Beginner");
  const choices=node.querySelectorAll("[aria-keyshortcuts]");
  assert.ok(choices.length>1);
  press(choices[0],choices[1],choices[2]);
  const next=find("Next strip");
  press(next,next,next);
  assert.match(node.textContent,/Practice · 2 \/ 9/);
});

test("ECG Basics never substitutes a second answer in one input burst",t=>{
  const {node,press}=render(t,Basics,{onExit:noop});
  press("Practice");
  const choices=node.querySelectorAll('button[aria-pressed]');
  assert.ok(choices.length>1);
  press(choices[0],choices[1]);
  assert.equal(choices[0].getAttribute("aria-pressed"),"true");
  press("Next question");
  assert.match(node.textContent,/Question 2 \/ /);
});
