import assert from "node:assert/strict";
import test from "node:test";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {JSDOM}=require(process.env.TEN_EIGHT_JSDOM || "jsdom");
const {inspectionReferences}=await import("../lib/inventory/seed-state.ts");
const refs=inspectionReferences();
const dom=new JSDOM('<!doctype html><div id="app"></div>',{url:"https://example.invalid/inventory/state"});
const w=dom.window,d=w.document;
global.window=w; global.document=d; global.IS_REACT_ACT_ENVIRONMENT=true;
const {act,createElement}=require("react"),{createRoot}=require("react-dom/client");
const {AppRouterContext}=require("next/dist/shared/lib/app-router-context.shared-runtime");
const {default:Page}=await import("../app/inventory/state/page.tsx");
const router={push:()=>assert.fail("unexpected navigation")};
const authorized=refs.map((row,i)=>({id:"db"+i,name:row.name,categoryId:row.category,
  categorySlug:row.category,categoryName:row.category,location:row.section,
  par:1,currentStock:0,priorStock:null,version:0,expiredQty:0,notes:null}));
test("Signed-in dashboard renders all 161 original names for desktop and phone, preserves notes and denies unavailable or unauthorized sessions",async t=>{
  const root=createRoot(d.querySelector("#app"));let permitted=true,writes=0;
  t.after(async()=>{await act(async()=>root.unmount());w.close()});
  global.fetch=async (url,options={})=>{
    if(options.method&&options.method!=="GET"){writes++;return new Response(null,{status:400})}
    if(url==="/inventory/m3935/locator")return permitted?Response.json(refs):new Response(null,{status:403});
    if(url==="/api/inventory/items?type=state")return Response.json(authorized);
    if(url.startsWith("/api/inventory/items?type=state&since="))return Response.json([]);
    assert.fail("Unexpected access "+url);
  };
  await act(async()=>root.render(createElement(AppRouterContext.Provider,{value:router},createElement(Page))));
  const base="/inventory/m3935/viewer/index.html#";let tested=0;
  for(const cat of new Set(refs.map(r=>r.category))){
    const tab=[...d.querySelectorAll("button")].find(button=>button.textContent.startsWith(cat));
    assert.ok(tab,cat);
    await act(async()=>tab.click());
    const names=refs.filter(r=>r.category===cat),namesByID=new Map(names.map(r=>[r.id,r.name]));
    const section=d.querySelector("a[href='"+base+names[0].section.toLowerCase()+"']");
    assert.ok(section,"section link");
    assert.equal(d.querySelectorAll('a[href*="#locate-"]').length,names.length*2);
    for(const [id,name] of namesByID){
      const links=d.querySelectorAll("a[href='"+base+"locate-"+id+"']");
      assert.equal(links.length,2,id);
      for(const link of links){
        assert.equal(link.target,"_blank");assert.equal(link.rel,"noopener noreferrer");
        assert.ok(link.textContent.startsWith(name));assert.match(link.getAttribute("aria-label"),/new tab/);
      }
      tested++;
    }
  }
  assert.equal(tested,161);
  const notes=d.querySelector("button[aria-label^='Notes for ']");
  await act(async()=>notes.click());
  const box=d.querySelector("input[placeholder='Add notes...']");
  assert.ok(box);
  const show=d.querySelector('a[href*="#locate-"]');
  await act(async()=>show.click());
  assert.equal(box,d.querySelector("input[placeholder='Add notes...']"));
  assert.equal(writes,0);assert.equal(w.location.pathname,"/inventory/state");
  permitted=false;
  await act(async()=>w.dispatchEvent(new w.Event("focus")));
  assert.equal(d.querySelector("a[href*='/inventory/m3935/']"),null);
  assert.equal(box,d.querySelector("input[placeholder='Add notes...']"));
  assert.equal(writes,0);
});

test("Employee menu orders keyboard-accessible shortcuts and hides unavailable or unauthorized activities",async t=>{
  const {default:Menu}=await import("../components/InventoryMenuClient.tsx");
  const page=new JSDOM('<div id="app"></div>',{url:"https://example.invalid/inventory"});
  global.window=page.window;global.document=page.window.document;
  const app=page.window.document.querySelector("#app");
  const root=createRoot(app);
  t.after(async()=>{await act(async()=>root.unmount());page.window.close()});
  global.fetch=async url=>{assert.equal(url,"/api/inventory/items");return Response.json([])};
  const base="/inventory/m3935/viewer/index.html";
  const routes=["readiness","stock","medications","illinois","swil"];
  const labels=["Truck checks · Practice","Back stock","Medication study","M3935 · Illinois guide","M3935 · SWIL guide"];
  for(const [active,viewer] of [[true,true],[true,false],[false,true],[false,false]]){
    await act(async()=>root.render(createElement(AppRouterContext.Provider,{value:router},createElement(Menu,{m3935:active,viewer}))));
    const links=Array.from(app.querySelectorAll("a"),a=>a.getAttribute("href"));
    const expected=["/inventory/backstock","/inventory/state"];
    if(active&&viewer)expected.push(base,...routes.map(hash=>base+"#"+hash));
    if(active)expected.push("/inventory/m3935/index.html");
    const crew=[...app.querySelectorAll('nav[aria-label="M3935 crew shortcuts"] a')];
    assert.deepEqual(crew.map(a=>a.textContent),active&&viewer?labels:[]);
    for(const a of crew){
      assert.equal(a.tabIndex,0);
      assert.ok(a.classList.contains("min-h-11"));
      a.focus();
      assert.equal(page.window.document.activeElement,a);
    }
    assert.equal(app.querySelector('a[href*="review"]'),null);
    assert.deepEqual(links,expected);
  }
});

test("Employee handoff signs out both sessions only for the named menu and warns on network failure", async t => {
  const { POST } = await import("../app/api/inventory/logout/route.ts");
  const { default: Menu } = await import("../components/InventoryMenuClient.tsx");
  const page = new JSDOM('<div id="app"></div>', { url: "https://example.invalid/inventory" });
  global.window = page.window;
  global.document = page.window.document;
  const app = page.window.document.querySelector("#app");
  const root = createRoot(app);
  t.after(async () => { await act(async () => root.unmount()); page.window.close(); });
  let sent;
  global.fetch = async (path, init) => {
    if (path === "/api/inventory/items") return Response.json([]);
    sent = new Request(new URL(path, page.window.location), init);
    throw Error("offline");
  };
  for (const loungeSession of [false, true]) {
    await act(async () => root.render(createElement(AppRouterContext.Provider, { value:router },
      createElement(Menu, { loungeSession, key: String(loungeSession) }))));
    const button = app.querySelector("header button");
    assert.equal(button.getAttribute("aria-label").includes("Employee Lounge"), loungeSession);
    await act(async () => button.click());
    assert.equal(sent.method, "POST");
    assert.equal(new URL(sent.url).pathname, "/api/inventory/logout");
    assert.match(app.querySelector("[role=alert]").textContent, /Sign-out failed/);
    assert.equal(button.disabled, false);
    const reply = await POST(sent);
    assert.equal(reply.status, 200);
    const cookies = reply.cookies.getAll();
    assert.deepEqual(cookies.map(c=>c.name), loungeSession ?
      ["mas_inventory","mas_lounge","mas_lounge_preauth","mas_truckcheck","ve_session"] : ["mas_inventory"]);
    for (const c of cookies) {
      assert.equal(c.maxAge, 0);
      assert.equal(c.path, "/");
      assert.equal(c.value, "");
    }
  }
});
