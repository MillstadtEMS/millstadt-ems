import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";
import { checklist, namedEmployee } from "../lib/inventory/m3935.ts";
import { siteAvailability } from "../lib/inventory/m3935-host.ts";
import { join } from "node:path";
import { inspectionLinks } from "../components/inventory/inspection-links.ts";
import { files, loadRelease, parseSheet, privateRoot, viewerFiles, viewerPNG } from "../lib/inventory/m3935-files.ts";
const require = createRequire(import.meta.url);
const { PGlite } = require(process.env.M3935_TEST_PGLITE || "@electric-sql/pglite");
// No real cookies, Neon, employee records or HTTP endpoints.
delete process.env.DATABASE_URL;
const url = "https://example.invalid/inventory/m3935/";
const ann = {id:"actor-a",username:"a",firstName:"Test",lastName:"One",isAdmin:false,isActive:true,mustChangePassword:false};
const bill = {...ann,id:"actor-b",username:"b",lastName:"Two",isAdmin:true};
const release = loadRelease();
const imageType = JSON.parse(readFileSync(join(privateRoot(),"manifest.json"),"utf8")).preview === "webp" ? "image/webp" : "image/png";
const imageMagic = bytes=>imageType==="image/webp" ? assert.equal(bytes.subarray(8,12).toString(),"WEBP") : assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
const entries = [...release.catalog.values()];
function deps(employee,db,login="example-"+employee?.id) {
  return {
    identify:async()=>({employee,login}),
    release:()=>release,
    database:()=>async(strings,...args)=>{
      const query = strings.reduce((s,x,i)=>s+"$"+i+x);
      return (await db.query(query,args)).rows;
    }
  };
}
function call(handle,path,body,scope="",origin="https://example.invalid") {
  const request = new Request(url+path,body?{method:"POST",headers:{"Content-Type":"application/json",Origin:origin,"X-M3935-Scope":scope},body:JSON.stringify(body)}:{});
  return checklist(request,path.split("?")[0],handle);
}
test("menu order, identity policy and allow-list",async()=>{
  const nav = readFileSync("components/InventoryMenuClient.tsx","utf8");
  assert.match(nav,/id: "state"[\s\S]*?id: "m3935"[\s\S]*?href: "\/inventory\/m3935\/index.html"/);
  assert.match(nav,/id: "state"[\s\S]*?name: "M3935 walkthrough"[\s\S]*?name: "M3935 par checklist"/);
  assert.ok(nav.includes('!["m3935","walkthrough"].includes(location.id) || m3935'));
  assert.deepEqual(await siteAvailability(),{m3935:true,viewer:true});
  assert.equal(namedEmployee(ann),true);
  for (const user of [null,{...ann,isActive:false},{...ann,mustChangePassword:true},{...ann,username:" "},{...ann,lastName:""}]) {
    for (const key of ["index.html","checklist.json","session","reviews",[...release.photos][0],"locator","viewer/index.html","viewer/app.js","viewer/"+[...release.photos][0]]) {
      const res = await call(deps(user),key);
      assert.equal(res.status,403);
      assert.match(res.headers.get("cache-control"),/no-store/);
    }
  }
  const on = deps(ann);
  for (const f of ["manifest.json","../index.html","details/unlisted.png","photos/../index.html","session?x=1"]) {
    assert.equal((await call(on,f)).status,f.includes("?")?400:404);
  }
  for (const path of [...files.keys(), ...release.photos]) {
    const r=await call(on,path);
    assert.equal(r.status,200,path);
    assert.equal(r.headers.get("cross-origin-resource-policy"),"same-origin");
    assert.match(r.headers.get("cache-control"),/private, no-store/);
    assert.equal(r.headers.get("content-type"),files.get(path) || imageType);
    const bytes = Buffer.from(await r.arrayBuffer());
    assert.ok(bytes.length);
    if (path==="index.html")assert.match(bytes.toString(),/href="\/inventory"/);
    if (path.endsWith(".png"))imageMagic(bytes);
    if (path==="index.html")assert.doesNotMatch(bytes.toString(),/viewport-fit=cover/);
    if (path==="style.css")assert.match(bytes.toString(),/M3935 responsive layout/);
  }
  assert.throws(()=>parseSheet(Buffer.from(JSON.stringify({version:"bad",rows:[{...entries[0],image:{file:"details/../other.png"}}]}))));
  console.log("Verified",entries.length,"rows and",release.photos.size,"authenticated PNGs.");
});
test("Private Illinois and SWIL locator uses source identities and only approved viewer files",async()=>{
  const on=deps(ann),path="/inventory/m3935/viewer/index.html#";
  const manifest=JSON.parse(readFileSync(join(privateRoot(),"manifest.json"),"utf8"));
  const pngs=Object.keys(manifest.files).filter(f=>viewerPNG.test(f));
  const index=await call(on,"locator");
  assert.equal(index.status,200);assert.match(index.headers.get("cache-control"),/private, no-store/);
  const refs=await index.json(),guide=inspectionLinks(refs);
  assert.equal(refs.filter(r=>r.section==="Illinois").length,97);
  assert.equal(refs.filter(r=>r.section==="SWIL").length,64);
  assert.equal(new Set(refs.map(r=>r.id)).size,161);
  for(const ref of refs){
    assert.deepEqual(Object.keys(ref).sort(),["category","id","name","section"]);
    const item={id:"generated-by-db",name:ref.name,categorySlug:ref.category};
    assert.equal(guide.item(item),path+"locate-"+ref.id);
    assert.equal(guide.section(ref.category).href,path+ref.section.toLowerCase());
    assert.equal(guide.item({...item,name:item.name+" changed"}),path+"locate-unmatched");
    assert.equal(guide.item({...item,categorySlug:"other"}),path+"locate-unmatched");
    assert.equal(guide.item({...item,location:ref.section==="Illinois"?"SWIL":"Illinois"}),path+"locate-unmatched");
  }
  const first=refs[0],duplicate=inspectionLinks([first,{...first,id:"st_different"}]);
  assert.equal(duplicate.item({categorySlug:first.category,name:first.name}),path+"locate-unmatched");
  assert.equal(guide.section("custom"),null);
  assert.equal((await call({...on,release:()=>({...release,viewerAvailable:false})},"locator")).status,404);
  assert.equal((await call({...on,release:()=>({...release,inspectionGuide:false})},"locator")).status,404);
  for(const name of ["viewer/checklist.json","viewer/three-LICENSE","viewer/../index.html","viewer/manifest.json","viewer/details/unknown.png","viewer/session","viewer/reviews"]){
    assert.equal((await call(on,name)).status,404,name);
  }
  assert.ok(pngs.length>=release.photos.size);
  for(const name of [...viewerFiles.keys(),...pngs]){
    const file="viewer/"+name;
    const r=await call(on,file);
    assert.equal(r.status,200,file);
    assert.equal(r.headers.get("content-type"),viewerFiles.get(name)||imageType);
    assert.equal(r.headers.get("cross-origin-resource-policy"),"same-origin");
    assert.match(r.headers.get("cache-control"),/private, no-store/);
    const bytes=Buffer.from(await r.arrayBuffer());
    assert.ok(bytes.length);
    if(name.endsWith(".png"))imageMagic(bytes);
    if(name==="index.html")assert.doesNotMatch(bytes.toString(),/viewport-fit=cover/);
    if(name==="style.css")assert.match(bytes.toString(),/M3935 responsive layout/);
    assert.equal((await call(deps(null),file)).status,403,file);
    if(name.endsWith(".png")&&!release.photos.has(name))assert.equal((await call(on,name)).status,404,name);
  }
  console.log("Checked",refs.length,"inspection IDs and",viewerFiles.size+pngs.length,"private viewer files.");
});
test("PostgreSQL revision lock, stale sign-ins, active employees, draft, submit, restart and administrative history",async()=>{
  const pg=new PGlite();
  try {
    await pg.exec("CREATE TABLE lounge_employees(id text PRIMARY KEY, is_active boolean, must_change_password boolean); INSERT INTO lounge_employees VALUES ('actor-a',true,false),('actor-b',true,false);");
    await pg.exec(readFileSync("lib/inventory/m3935.sql","utf8"));
    const a=deps(ann,pg), b=deps(bill,pg);
    const session=await (await call(a,"session")).json();
    assert.equal(session.revision,0);
    assert.equal(session.canReview,false);
    const {scope,version}=session;
    const assigned=entries.find(r=>r.type==="stock"&&r.par!==null).id;
    const unknown=entries.find(r=>r.type==="stock"&&r.par===null).id;
    const check=entries.find(r=>r.type==="check").id;
    const body={version,revision:0,rows:{[assigned]:{actual:0},[unknown]:{par:5,actual:3,note:"Example"},[check]:{check:"Pass"}}};
    for (const [who,origin] of [[b,undefined],[deps(ann,pg,"new-login"),undefined],[a,"https://other.invalid"],[a,""]]) {
      assert.equal((await call(who,"draft",body,scope,origin)).status,403);
    }
    for (const rows of [{bad:{actual:1}},{[check]:{actual:0}},{[assigned]:{par:1}},{[assigned]:{actual:-2}},{[assigned]:{actual:0.25}},{[unknown]:{note:"x".repeat(501)}},{}]) {
      assert.equal((await call(a,"submit",{...body,rows},scope)).status,400);
    }
    assert.equal((await call(a,"draft",{...body,employee:"Test Two"},scope)).status,400);
    assert.equal((await call(a,"draft",{...body,version:"expired"},scope)).status,409);
    const simultaneous=await Promise.all([call(a,"draft",body,scope),call(a,"draft",body,scope)]);
    assert.deepEqual(simultaneous.map(r=>r.status).sort(),[200,409]);
    const first=await (await call(a,"session")).json();
    assert.equal(first.rows[assigned].actual,0);
    assert.equal(first.rows[unknown].par,5);
    assert.equal(first.revision,1);
    assert.equal((await (await call(b,"session")).json()).revision,0);
    assert.equal((await call(a,"start",{version,revision:1},scope)).status,409);
    const review=await (await call(a,"submit",{...body,revision:1},scope)).json();
    assert.ok(review.submittedAt);
    assert.equal((await call(a,"draft",{...body,revision:2},scope)).status,409);
    assert.equal((await call(a,"reviews")).status,403);
    assert.equal((await call(b,"reviews?before=invalid")).status,400);
    assert.deepEqual((await (await call(a,"start",{version,revision:2},scope)).json()).rows,{});
    const past=await (await call(b,"reviews")).json();
    assert.equal(past.reviews[0].employee,"Test One");
    assert.equal(past.reviews[0].rows[assigned].actual,0);
    assert.equal(past.nextBefore,null);
    await pg.exec("UPDATE lounge_employees SET is_active=false WHERE id='actor-a'");
    assert.equal((await call(a,"draft",{...body,revision:3},scope)).status,409);
    assert.equal((await pg.query("SELECT COUNT(*)::int n FROM lounge_m3935_history")).rows[0].n,3);
  }finally{await pg.close()}
});
