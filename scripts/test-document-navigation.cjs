// Run with jsdom on NODE_PATH using node --import tsx --test.
// Every request, identity, document and navigation target is synthetic.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const { window } = new JSDOM('<main id="test"></main>', { url:"https://fixture.invalid/admin/employees/example#forms", pretendToBeVisual:true });
Object.assign(globalThis, { window, document:window.document, self:window, IS_REACT_ACT_ENVIRONMENT:true });
for (const name of ["Node", "Element", "HTMLElement", "MutationObserver", "CustomEvent"]) globalThis[name]=window[name];
const {createRoot} = require("react-dom/client");
const {act,createElement:h} = require("react");
function mock(path, exports) { const id=require.resolve(path);require.cache[id]={id,loaded:true,exports}; }
const router={ push:()=>assert.fail("unexpected navigation") };
mock("next/navigation",{useParams:()=>({id:"example"}),useRouter:()=>router});
mock("next/link",({children,href})=>h("a",{href},children));
mock("next/image",()=>null);
for (const [name,id] of Object.entries({PersonnelRecordsPanel:"records",EmployeeChangeRequests:"changes",EmployeeWriteUps:"writeups",EmployeeForms:"forms"}))
  mock("../components/admin/"+name+".tsx",()=>h("div",{id}));
window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
window.HTMLDialogElement.prototype.close=function(){this.open=false};
const original=global.fetch;
after(()=>{window.close();global.fetch=original});
const $=s=>document.querySelector(s);
const click=async el=>act(async()=>el.click());
async function mount(t,component,props={}) {
 const root=createRoot($("#test"));
 t.after(()=>act(()=>root.unmount()));
 await act(async()=>root.render(h(component,props)));
}
const Budget=require("../app/admin/budget-documents/page.tsx").default;
const Employee=require("../app/admin/employees/[id]/page.tsx").default;
const MapStat=require("../components/DistrictMapStat.tsx").default;

test("draft links remain unavailable until an authorized same-site file is verified",async t=>{
 const api="/api/admin/budget-documents";
 const steps=[Response.json({url:null}),Response.json({url:"https://fixture.invalid/elsewhere"}),Response.json({}, {status:401}),Response.json({}, {status:503}),Response.json({url:api+"/file"})];
 global.fetch=async(url,opts)=>{
  assert.equal(opts.cache,"no-store");
  if(url===api+"/file")return new Response("offline",{status:503});
  assert.equal(url,api);return steps.shift();
 };
 await mount(t,Budget);
 for (const pattern of [/No draft/,/could not be checked/,/administrator session/,/could not be checked/]){
  assert.equal($("a[href]"),null);
  assert.match(document.body.textContent,pattern);
  assert.ok($("button:disabled"));
  await click($("button:enabled"));
 }
 assert.equal($("a").getAttribute("href"),api+"/file");
 assert.equal($("a").rel,"noopener noreferrer");
 await click($("button"));
 assert.ok($("dialog[open]"));
 assert.match($("dialog [role=alert]").textContent,/Preview unavailable/);
 assert.equal($("dialog a").getAttribute("href"),api+"/file");
 await click($("dialog button"));
 assert.equal($("dialog"),null);
});

test("failed employee lookup is recoverable and return links focus the loaded section",async t=>{
 let phase=0;
 const scrolled=[];
 window.HTMLElement.prototype.scrollIntoView=function(){scrolled.push(this.id)};
 global.fetch=async(url)=>{
  if(url==="/api/lounge/me")return Response.json({employee:{id:"test-admin",isAdmin:true}});
  if(url.endsWith("/example")){
   if(!phase)return Response.json({error:"missing"},{status:404});
   if(phase===1)throw Error("offline");
   return Response.json({employee:{id:phase===2?"other":"example",firstName:"Test",lastName:"User",isActive:true,username:"test"}});
  }
  return Response.json({classes:[],files:[],certs:[]});
 };
 await mount(t,Employee);
 for(phase=1;phase<=3;phase++){
  assert.match($("[role=alert]").textContent,/could not be loaded/);
  assert.equal($("#forms"),null);
  await click($("button"));
 }
 assert.equal(document.activeElement,$("#forms"));
 window.history.replaceState(null,"","#writeups");
 await act(async()=>window.dispatchEvent(new window.HashChangeEvent("hashchange")));
 assert.equal(document.activeElement,$("#writeups"));
 assert.deepEqual(scrolled,["forms","writeups"]);
});

test("district zoom respects limits, reset, modal keyboard focus and Escape",async t=>{
 await mount(t,MapStat,{num:"Millstadt",label:"District"});
 const trigger=$('[role="button"]');
 await act(async()=>trigger.focus());
 await click(trigger);
 const button=label=>$('[aria-label="'+label+'"]');
 const key=(key,shiftKey=false)=>act(async()=>document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown",{key,shiftKey,bubbles:true,cancelable:true})));
 assert.equal(document.activeElement,button("Close"));
 assert.ok(button("Zoom out").disabled);
 await key("Tab");
 assert.equal(document.activeElement,button("Zoom in"));
 for(let i=0;i<10;i++)await click(button("Zoom in"));
 assert.match($('[role="dialog"]').textContent,/600%/);
 assert.ok(button("Zoom in").disabled);
 await click(button("Zoom out"));
 assert.match($('[role="dialog"]').textContent,/550%/);
 await click(button("Reset zoom"));
 assert.match($('[role="dialog"]').textContent,/100%/);
 await key("Escape");
 assert.equal($('[role="dialog"]'),null);
 assert.equal(document.activeElement,trigger);
});

test("credential expiry toggle rolls back on failure and only commits the acknowledged value",async t=>{
 const page=require("../app/admin/cert-types/page.tsx").default;
 const type={id:"test",name:"Test only",slug:"fixture",isBuiltIn:true,requiresExpiration:true,alertThresholds:[30]};
 let mode="error",writes=0;
 global.fetch=async(url,options={})=>{
  if(url==="/api/lounge/me")return Response.json({employee:{isAdmin:true}});
  if(url==="/api/admin/cert-types"&&!options.method)return Response.json({certTypes:[type]});
  assert.equal(url,"/api/admin/cert-types/test");
  assert.equal(options.method,"PATCH");
  writes++;
  if(mode==="offline")throw Error("offline");
  if(mode==="error")return Response.json({error:"Unavailable"},{status:503});
  return Response.json({certType:{...type,...JSON.parse(options.body)}});
 };
 await mount(t,page);
 await click([...document.querySelectorAll("button")].find(b=>b.textContent==="Edit"));
 const check=[...document.querySelectorAll("input[type=checkbox]")].at(-1);
 for(mode of ["error","offline"]){
  await click(check);
  assert.equal(check.checked,true);
  assert.match($("[role=alert]").textContent,/not saved/i);
 }
 mode="ok";
 await click(check);
 assert.equal(writes,3);
 assert.equal(check.checked,false);
 assert.equal($("[role=alert]"),null);
 assert.match(document.body.textContent,/No expiration tracking/);
});
