// Use jsdom on NODE_PATH and run with node --import tsx --test.
// Only local, generated responses are used. No database or services required.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const { window } = new JSDOM('<div id="root"></div>', { url:"http://localhost/", pretendToBeVisual:true });
Object.assign(globalThis, { window, self:window, document:window.document, IS_REACT_ACT_ENVIRONMENT:true });
for (const key of ["Node","Element","HTMLElement","CustomEvent","requestAnimationFrame","cancelAnimationFrame"]) globalThis[key]=window[key];
const {act,createElement:h}=require("react");
const {createRoot}=require("react-dom/client");
const Ticker=require("../components/cad/CallTicker.tsx").default;
const Station=require("../app/admin/station-tv/page.tsx").default;
const text=()=>document.getElementById("root").textContent;
const click=async name=>act(async()=>[...document.querySelectorAll("button")].find(e=>(e.getAttribute("aria-label")||e.textContent).includes(name)).click());
const saved=globalThis.fetch;
after(()=>{window.close();globalThis.fetch=saved;});
async function mount(t,Component,respond) {
  const root=createRoot(document.getElementById("root"));
  globalThis.fetch=async path=>{const body=respond(path);return typeof body==="number"?new Response(null,{status:body}):Response.json(body);};
  t.after(()=>act(()=>root.unmount()));
  await act(async()=>root.render(h(Component)));
}
test("unavailable or malformed feed cannot claim in service or zero calls", async t=>{
  let error=true;
  await mount(t,Ticker,p=>p.endsWith("latest")?{bad:true}:error?503:[]);
  assert.match(text(),/Feed unavailable/);
  assert.doesNotMatch(text(),/In Service/);
  await click("View full call log");
  assert.match(text(),/Log unavailable/);
  assert.doesNotMatch(text(),/0 calls|No calls logged/);
  error=false;await click("Try again");
  assert.match(text(),/0 calls this year/);
  await act(async()=>document.dispatchEvent(new window.KeyboardEvent("keydown",{key:"Escape"})));
  assert.equal(document.querySelector("#dispatch-log"),null);
});
test("live dispatch, keyboard log details, unit setting and totals use safe synthetic data",async t=>{
  const row={id:"fixture",dispatchNature:"Standby",dispatchTime:"00:00",dispatchDate:"12/29",dispatchDatetime:new Date(Date.now()-1000).toISOString(),units:["QA-UNIT"]};
  let logs=0;
  await mount(t,Ticker,p=>{if(p.endsWith("log"))logs++;return p.endsWith("hover-settings")?{units:true}:[row];});
  assert.match(text(),/On A Run/);assert.match(text(),/QA-UNIT/);
  assert.equal(logs,0);
  await click("View full call log");
  assert.equal(logs,1);assert.match(text(),/1 call this year/);
  await act(async()=>document.querySelector("#dispatch-log button").focus());
  assert.ok(text().includes("QA-UNIT"));
  await click("Collapse call log");assert.equal(document.querySelector("#dispatch-log"),null);
});
test("one new dispatch after an empty feed triggers one update and a completed call clears",async t=>{
  const polls=[];let notices=0;let calls=[];
  const listener=()=>notices++;
  window.addEventListener("new-dispatch",listener);
  t.after(()=>window.removeEventListener("new-dispatch",listener));
  t.mock.method(globalThis,"setInterval",(fn,time)=>{if(time===30000)polls.push(fn);return 0;});
  await mount(t,Ticker,p=>p.endsWith("latest")?calls:{units:false});
  assert.match(text(),/In Service/);
  calls=[{id:"fixture",dispatchNature:"Standby",dispatchTime:"00:00",dispatchDate:"12/29",dispatchDatetime:new Date(Date.now()-500).toISOString(),units:["QA-UNIT"]}];
  await act(async()=>polls[0]());assert.match(text(),/On A Run/);assert.doesNotMatch(text(),/QA-UNIT/);
  calls[0].completedAt=new Date().toISOString();await act(async()=>polls[0]());
  assert.match(text(),/In Service/);assert.equal(notices,1);
});
test("station settings failure blocks editing until successful retry",async t=>{
  let failed=true;
  await mount(t,Station,()=>failed?503:{status:"set",canChange:true,minLength:8});
  assert.ok(document.querySelector("input").disabled);
  assert.match(text(),/could not be loaded/);
  failed=false;await click("Try again");
  assert.equal(document.querySelector("input").disabled,false);
});
