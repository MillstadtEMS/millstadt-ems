import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { deadline,dateOnly,reviewState,parseIrsExtract,loadProgram,loadDisasters,loadAwards } from "../lib/grants/data";
import { parseReview } from "../lib/grants/reviews";
test("date bands and unverified/stale review states",()=>{
 assert.equal(dateOnly("2027-02-30"),null);
 assert.match(deadline("2027-01-23","2026-12-24"),/30 days/);
 assert.match(deadline("2026-12-23","2026-12-24"),/Past/);
 assert.equal(reviewState("verified",null,null,"2026-12-24"),"Unverified");
 assert.equal(reviewState("verified","2026-08-01",null,"2026-12-24"),"Review stale");
 assert.equal(reviewState("verified","2026-12-20",null,"2026-12-24"),"Manually verified");
});
test("manual reviews require a valid entity, type, actual date, and evidence",()=>{
 const f=new FormData();
 for(const [k,v] of Object.entries({entity:"district",check:"sam",status:"verified",checked:"2026-12-20",due:"2027-12-20",evidence:"portal-confirmation"}))f.set(k,v);
 assert.equal(parseReview(f,"2026-12-24").entity,"district");
 f.set("checked","2026-12-26");assert.throws(()=>parseReview(f,"2026-12-24"));
 f.set("checked","2026-12-20");f.set("evidence","");assert.throws(()=>parseReview(f,"2026-12-24"));
 f.set("entity","other");assert.throws(()=>parseReview(f,"2026-12-24"));
});
test("IRS exact entity and no ambiguous matches",()=>{
 const header="NAME,CITY,STATE,ZIP,SUBSECTION,STATUS,TAX_PERIOD\n";
 const item="MILLSTADT AMBULANCE SERVICE,MILLSTADT,IL,62260-1510,03,01,202304\n";
 assert.equal(parseIrsExtract(header+item)[0].subsection,"03");
 assert.deepEqual(parseIrsExtract(header+item+item),[]);
 assert.deepEqual(parseIrsExtract(header+"MILLSTADT AMBULANCE SERVICE,MILLSTADT,MO,62260,03,01,202304"),[]);
 assert.throws(()=>parseIrsExtract("garbage"));
});
test("feed failures stay unknown and no keys or raw upstream error content escape",async()=>{
 const old=globalThis.fetch; const key=process.env.SAM_PUBLIC_API_KEY;
 process.env.SAM_PUBLIC_API_KEY="secret";
 try{
  globalThis.fetch=async()=>new Response("secret",{status:503});
  for(const result of await Promise.all([loadProgram("97.044"),loadDisasters(),loadAwards()])){
   assert.equal(result.state,"error");assert.deepEqual(result.data,[]);assert.ok(!JSON.stringify(result).includes("secret"));
  }
  globalThis.fetch=async()=>Response.json({errorcode:0,data:{searchParams:{cfda:""},oppHits:[]}});
  assert.equal((await loadProgram("97.044")).state,"error");
 }finally{globalThis.fetch=old;if(key===undefined)delete process.env.SAM_PUBLIC_API_KEY;else process.env.SAM_PUBLIC_API_KEY=key;}
});
test("existing page and mutation independently gate admin, sidebar is admin only",()=>{
 const p=readFileSync("app/admin/grants/page.tsx","utf8");
 assert.match(p,/const admin=await currentAdmin\(\);\s*if\(!admin\) redirect/);
 assert.match(readFileSync("app/admin/grants/actions.ts","utf8"),/const admin=await currentAdmin/);
 const shell=readFileSync("components/lounge/LoungeShell.tsx","utf8");
 assert.match(shell,/href: "\/admin\/grants".*adminOnly: true/);
 assert.match(readFileSync("app/admin/layout.tsx","utf8"),/if \(!session.isAdmin\) redirect/);
});
