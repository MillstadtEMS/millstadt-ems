// React component checks in an isolated document with no network or external storage.
// Run from the project root with Happy DOM 20 installed in a separate tool directory.
// NODE_PATH=/path/to/tools/node_modules node --import tsx scripts/lead-ii/station-controls.mjs
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const load=createRequire(new URL('../../package.json',import.meta.url));
const {Window}=load('happy-dom');
const ui=n=>load('./components/lounge/games/lead-ii/'+n+'.tsx');
const model=n=>load('./lib/lounge/games/lead-ii/'+n+'.ts');
const window = new Window({url:'http://localhost/', settings:{disableJavaScriptEvaluation:true,disableJavaScriptFileLoading:true,disableCSSFileLoading:true}});
let queue=new Map(), raf=0, reduce=false, hidden=false;
const requestAnimationFrame=f=>{queue.set(++raf,f);return raf};
const cancelAnimationFrame=n=>queue.delete(n);
const matchMedia=()=>({matches:reduce,addEventListener(){},removeEventListener(){}});
const {document}=window;
Object.assign(window,{requestAnimationFrame,cancelAnimationFrame,matchMedia});
Object.assign(globalThis,{window,document,matchMedia,requestAnimationFrame,cancelAnimationFrame,IS_REACT_ACT_ENVIRONMENT:true});
Object.defineProperty(document, "hidden",{get:()=>hidden, configurable:true});
for(const name of ['navigator','Node','Element','HTMLElement','SVGElement','ResizeObserver','localStorage','Event','CustomEvent','KeyboardEvent','MouseEvent','HTMLDialogElement','getComputedStyle','HTMLInputElement','MutationObserver']){
  Object.defineProperty(globalThis,name,{value:window[name],writable:true,configurable:true});
}
window.HTMLElement.prototype.scrollIntoView=()=>{};
Object.defineProperty(window.HTMLElement.prototype,'clientWidth',{get:()=>200,configurable:true});
window.ResizeObserver=globalThis.ResizeObserver=class { observe(){} disconnect(){} };
const React=load('react'),{act,createElement:h}=React;
const {createRoot}=load('react-dom/client');
load.extensions['.css']=mod=>{mod.exports={}};
let root, host, props, component, failed=0,count=0;
const noop=()=>{};
function render(add={}){
  props={...props,...add};
  act(()=>root.render(h(component,props)));
}
function mount(C,p={}){
  if(root)act(()=>root.unmount());
  document.body.innerHTML='<div id="root"></div>';
  host=document.getElementById('root');
  root=createRoot(host);
  props={back:noop,playerKey:"test",paused:false,...p};
  component=C;
  render();
}
function buttons(){return [...host.querySelectorAll('button')]}
const label=b=>b.getAttribute('aria-label')||b.textContent.trim();
function button(name,n=0){let a=buttons().filter(b=>typeof name==='string'?label(b)===name:name.test(label(b)));assert(a[n],'Missing '+name+' in '+buttons().map(label).join('|').slice(0,500));return a[n]}
function press(name,n=0,burst=1){const b=typeof name==='string'||name instanceof RegExp?button(name,n):name;assert(!b.disabled, 'Disabled '+label(b));act(()=>{for(let i=0;i<burst;i++){count++;b.click()}})}
function tick(t){const pending=[...queue.values()];queue.clear();act(()=>{for(const f of pending)f(t)})}
function play(ms){let start=performance.now();for(let t=start+50;t<=start+ms;t+=50)tick(t)}
function run(name,job) {
  try {
    localStorage.clear();
    job();
    console.log('OK',name);
  } catch(err) {
    failed++;
    console.error('FAIL',name,err);
  } finally {
    hidden=false;
    reduce=false;
  }
}
run('Strip workshop Stop keeps current position',()=>{
  mount(ui('Measurement').default);press('Worked example');
  const paper=host.querySelector('[aria-label^="Scrollable Lead II"]');
  press('Replay');play(1500);const pos=paper.scrollLeft;
  assert(pos>30,'no playback '+pos);press('Stop');assert.equal(paper.scrollLeft,pos)
});
run('Strip workshop pause retains position',()=>{
  mount(ui('Measurement').default);press('Worked example');
  const paper=host.querySelector('[aria-label^="Scrollable Lead II"]');
  press('Replay');play(1500);const pos=paper.scrollLeft;assert(pos>30);
  render({paused:true});play(400);assert.equal(paper.scrollLeft,pos);render({paused:false});play(100);
  assert(paper.scrollLeft>=pos,'resumed at '+paper.scrollLeft+' after pause at '+pos)
});
run('Reduced motion replay uses static steps',()=>{
  reduce=true;mount(ui('Measurement').default);press('Worked example');press('Replay');play(800);
  assert(buttons().some(b=>label(b)==='Stop'),'replay ended immediately');
});
run('Axis same-batch nudge and answer',()=>{
  const card=model('axisClinical').axisCases.find(c=>!c.example);
  let commits=0;mount(ui('Axis').AxisSheet,{card,next:noop,replay:noop,save:()=>commits++,last:false});
  const slider=host.querySelector('input[type=range]');
  press('Increase estimate',0,3);assert.equal(+slider.value,3*(+slider.step));
  press(card.choices[0]);press('Check estimate',0,3);assert.equal(commits,1)
});
run('Vessel assessment same-batch submission',()=>{
  let commits=0;mount(ui('Vessels').Round,{card:model("vesselClinical").vesselCases.find(c=>c.phase!=="Worked example"),next:noop,exit:noop,save:()=>commits++});
  press(host.querySelector('[aria-label="Territory"] button'));press(host.querySelector('[aria-label="Vessel"] button'));
  press('Check both decisions',0,3);assert.equal(commits,1)
});
run('Diagnostic desk ruler and committed answer',()=>{
  const card=model("deskClinical").deskCases.find(c=>c.id==="m4");let commits=0;
  mount(ui('DiagnosticDesk').DeskRound,{card,save:ok=>{assert.equal(ok,true);commits++}});
  press("V2");press('Raise ruler',0,7);assert.equal(host.querySelector("output").textContent,'3.5 mm');
  press(card.choices[1]);press('Check findings',0,3);assert.equal(commits,1);
  press('Retry case');assert.equal(host.querySelector("output").textContent,'0.0 mm');
});
run('Field rounds retry follows recorded misses',()=>{
  const {fieldStations,fieldLabels}=model('fieldClinical');
  localStorage.setItem('lead-ii.field.v1.test','[1,6]');
  mount(ui('FieldRounds').default);
  press(/^Retry missed/);assert.equal(host.querySelector('h1').textContent,fieldStations[1].title);
  if(buttons().some(b=>label(b)==='Check patient and pressure'))press('Check patient and pressure');
  const proof=host.querySelector('[aria-label="Select the strongest evidence"] button');if(proof)press(proof);
  const choice=button(fieldLabels[fieldStations[1].steps[0].options[0]][0]);press(choice,0,3);
  press(/^Next (case|missed)/);assert.equal(host.querySelector('h1').textContent,fieldStations[6].title);
});
run('Conference pause resumes without rewind',()=>{
  mount(ui("Conference").default);
  press('Irregular pairs · Practice');press("Replay");play(2100);
  const line=host.querySelector('[visibility="visible"]');const nr=()=>parseFloat(line.style.transform.match(/[.0-9]+/)[0]);
  const pos=nr();assert(pos>20);render({paused:true});play(400);render({paused:false});play(100);assert(nr()>=pos,'resumed at '+nr()+' after pause at '+pos)
});
run('Drug response fast submissions and decision timeline',()=>{
  const card=model('drugRounds').drugRounds[0];
  let commits=0; mount(ui('DrugRounds').Prediction,{card,submit:()=>commits++});press(card.choices[0],0,3);assert.equal(commits,1);
});
run('Sim Lab double-click launch and handoff confirmation',()=>{
  let launches=0,id;
  mount(ui("SimLab").SimLabMenu,{launch:n=>{launches++;id=n}});
  press(/^Case 01/,0,3);assert.equal(launches,1);
  let finish=0;const p=model("simLab").createSimPatient(id,23);mount(ui("SimLab").SimLabAssessment,{p,close:noop,finish:()=>finish++});
  press("Review incomplete case");press("Keep working");assert.equal(finish,0);
  press("Review incomplete case");press("End incomplete attempt",0,3);assert.equal(finish,1);
});
run('ECG A–Z evidence, visit bookmarks and related station actions',()=>{
  const {topics,practiceLinks}=model('topics');const stationKeys=new Set(Object.values(practiceLinks).map(([k])=>k));
  let opened=[];mount(ui('TopicGuide').default,{study:noop,practice:id=>opened.push(id)});
  press('Reveal evidence');press('Hide evidence');
  press('Save for this visit');assert.equal(button('Save for this visit').getAttribute('aria-pressed'),'true');
  for(const key of stationKeys){
    const index=topics.findIndex(t=>t.practice.some(code=>practiceLinks[code][0]===key));assert(index>=0);
    press(host.querySelectorAll('[aria-label="Topic results"] button')[index]);
    press(host.querySelector('[data-practice-station="'+key+'"]'));
    assert.equal(opened.at(-1),key);
  }
});
run('Hidden and paused decisions stay inactive, a retry can submit',()=>{
  const card=model('vesselClinical').vesselCases.find(c=>c.phase!=="Worked example");
  let commits=0;mount(ui('Vessels').Round,{card,next:noop,exit:noop,save:()=>commits++});
  const pickBoth=()=>{press(host.querySelectorAll('[aria-label="Territory"] button')[(card.territory+1)%card.territories.length]);press(host.querySelector('[aria-label="Vessel"] button'))};
  pickBoth();render({paused:true});assert(button('Check both decisions').disabled);render({paused:false});
  hidden=true;press('Check both decisions');assert.equal(commits,0);hidden=false;
  press('Check both decisions',0,4);assert.equal(commits,1);press('Retry case');pickBoth();
  press('Check both decisions',0,2);assert.equal(commits,2)
});
run('Ruler bounds survive a burst arriving just before the endpoint',()=>{
  const card=model("deskClinical").deskCases.find(c=>c.id==="m4");
  mount(ui('DiagnosticDesk').DeskRound,{card,save:noop});
  press('Raise ruler',0,64);assert.equal(host.querySelector('output').textContent,'6.0 mm');assert(button('Raise ruler').disabled);
  press('Lower ruler',0,64);assert.equal(host.querySelector('output').textContent,'-6.0 mm');assert(button('Lower ruler').disabled);
});
run('Retry missed returns to menu after last missed case',()=>{
  const {fieldStations,fieldLabels}=model('fieldClinical');
  localStorage.setItem('lead-ii.field.v1.test','[1]');
  mount(ui('FieldRounds').default);press(/^Retry missed/);
  press("Check patient and pressure");
  const proof=host.querySelector('[aria-label="Select the strongest evidence"] button');if(proof)press(proof);
  press(button(fieldLabels[fieldStations[1].steps[0].options[0]][0]));
  assert.equal(buttons().filter(b=>label(b)==='All rounds').length,2);
  press("All rounds",1);assert.equal(host.querySelector('h1').textContent,'Field rounds')
});
run('Rapid strip marker adjustments accumulate without wrapping',()=>{
  mount(ui('Measurement').default);press('Practice');
  const slider=host.querySelector('input[type="range"]');
  press('Later by 10 ms',0,7);assert.equal(Number(slider.value),70);
  press('Earlier by 10 ms',0,3);assert.equal(Number(slider.value),40);
});
run('Drug playback advances one second per tap, including rapid bursts',()=>{
  const card=model('drugRounds').drugRounds[0];
  mount(ui('DrugRounds').Compare,{card,selected:0,next:noop,retry:noop});
  const slider=host.querySelector('[aria-label="Simulation time"]');
  press('Decision');press('+1 s',0,6);assert.equal(Number(slider.value),6);
  press('−1 s',0,3);assert.equal(Number(slider.value),3);
  press('Before');assert.equal(Number(slider.value),-1);
  press('End');assert.equal(Number(slider.value),card.duration);assert(button('+1 s').disabled);
});
run('EP diagram does not count a duplicate activation as a pair',()=>{
  mount(ui('Conference').default);press('EP conference · Practice');
  const events=[...host.querySelectorAll('[aria-label="Simulated atrial, His and ventricular activation times"] button')];
  assert(events.length>1);press(events[0]);press(events[0]);
  const pair=events[0].parentElement.nextElementSibling;
  assert(!pair.textContent.includes('→'));act(()=>{press(events[0]);press(events[1])});
  assert(pair.textContent.includes('→'));
});
if(root)act(()=>root.unmount());
window.happyDOM.abort();
console.log(JSON.stringify({count,failed}));
process.exitCode=Number(failed>0);
