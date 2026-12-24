const assert = require("node:assert/strict");
const test = require("node:test");
const Module = require("node:module");
const original = Module._load;
Module._load = function (id, ...args) {
  if (id === "next/cache") return { unstable_cache: fn => fn };
  return original.call(this, id, ...args);
};
const { sources } = require("../lib/public-data/sources.ts");
const response = (body, headers = {}) => new Response(JSON.stringify(body), { headers });
test("each source failure is isolated and never reports availability", async()=>{
  const old=global.fetch;
  global.fetch=async()=>{throw Error("synthetic offline")};
  try {
    const cards=await Promise.all(sources.map(fn=>fn()));
    assert.equal(cards.length,9);
    assert.ok(cards.every(c=>c.status==="Unavailable" && c.rows.length===0));
  } finally { global.fetch=old; }
});
test("NPPES limits result to the exact organizational NPI and excludes personal fields", async()=>{
  const old=global.fetch;
  global.fetch=async(url)=>{
    assert.match(String(url),/number=1780709139/);
    return response({results:[{number:"1780709139",enumeration_type:"NPI-2",basic:{organization_name:"Test EMS",status:"A",last_updated:"2026-01-01",authorized_official_first_name:"SENSITIVE"},taxonomies:[{desc:"Ambulance"}]},{number:"9999999999",enumeration_type:"NPI-1"}]});
  };
  try { const c=await sources[4](); assert.equal(c.status,"Available"); assert.equal(c.rows.length,1); assert.ok(!JSON.stringify(c).includes("SENSITIVE")); } finally {global.fetch=old;}
});
test("CDC suppression remains unknown and old weekly results are stale",async()=>{
  const old=global.fetch;
  global.fetch=async()=>response([{fips:"17163",week_end:"2020-01-01",percent_visits_covid:null,percent_visits_influenza:"0.2"},{fips:"not local",week_end:"2026-12-24"}]);
  try { const c=await sources[0](); assert.equal(c.status,"Stale"); assert.equal(c.rows.length,1); assert.equal(c.rows[0][1],"Unknown"); } finally {global.fetch=old;}
});
test("dashboard guards administrator before calling sources",()=>{
  const src=require("node:fs").readFileSync(require("node:path").join(__dirname,"../app/admin/public-data/page.tsx"),"utf8");
  assert.ok(src.indexOf("!session.isActive || !session.isAdmin")<src.indexOf("sources.map"));
  assert.match(src,/redirect\("\/lounge\/login"\)/);
  assert.match(src,/redirect\("\/lounge"\)/);
});

test("actual page redirects anonymous, crew and inactive admin before source calls", async()=>{
  let session=null, loads=0;
  const prior=Module._load;
  Module._load=function(id,...args){
    if(id==="@/lib/lounge/auth") return {currentEmployee:async()=>session};
    if(id==="@/lib/public-data/sources") return {sources:[async()=>{loads++;return {title:"Fixture",source:"https://www.cdc.gov/",note:"Synthetic",checked:"2026-01-01",period:"2026-01-01",status:"Available",rows:[],columns:[]}}],manualSources:[]};
    if(id==="next/navigation") return {redirect:path=>{throw Error(path)}};
    return prior.call(this,id,...args);
  };
  try {
    const page=require("../app/admin/public-data/page.tsx").default;
    await assert.rejects(page(), /lounge\/login/);
    session={isActive:true,isAdmin:false};await assert.rejects(page(), /lounge/);
    session={isActive:false,isAdmin:true};await assert.rejects(page(), /lounge/);
    assert.equal(loads,0);
    session={isActive:true,isAdmin:true};
    const view=await page();
    assert.equal(loads,1);assert.ok(view);
  } finally {Module._load=prior;}
});
