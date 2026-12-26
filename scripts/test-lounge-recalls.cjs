const assert = require("node:assert/strict");
const test = require("node:test");
const Module = require("node:module");
const original = Module._load;
let user, calls=0;
Module._load = function(id,...args) {
  if(id==="server-only") return {};
  if(id==="next/cache") return {unstable_cache: fn=>fn};
  if(id==="next/navigation") return {redirect:path=>{throw Error(path)}};
  if(id==="@/lib/lounge/auth") return {currentEmployee:async()=>user};
  if(id==="@/lib/lounge/employees") return {getEmployee:async()=>null};
  if(id==="@/components/lounge/LoungeShell" || id==="@/components/lounge/LoungePageHeader") return ()=>null;
  if(id==="@/lib/public-data/recalls") return {recallFeeds:async()=>{calls++;return []}};
  return original.call(this,id,...args);
};
const page=require("../app/lounge/recalls/page.tsx").default;
const {recallFeeds}=require("../lib/public-data/recalls.ts");
const RecallList=require("../app/lounge/recalls/RecallList.tsx").default;
Module._load=original;

test("anonymous and inactive visitors cannot load FDA reports",async()=>{
  for(user of [null,{isActive:false}]) await assert.rejects(page(),/lounge\/login/);
  assert.equal(calls,0);
  user={id:"test",firstName:"Test",lastName:"Crew",isActive:true,isAdmin:false};
  assert.ok(await page());
  assert.equal(calls,1);
});

test("fixed agency calls keep credentials server-side and isolate malformed records and failed feeds",async t=>{
  const key="fixture-key";
  t.mock.property(process,"env",{OPENFDA_API_KEY:key});
  const auth="Basic "+Buffer.from(key+":").toString("base64");
  const requests=[];
  t.mock.method(global,"fetch",async(url,opts)=>{
    requests.push(new Request(url,opts));
    if(url.includes("/device/")) throw Error("Failed "+key);
    const row={product_type:"Drugs",recall_number:"D-123",report_date:"20261201",product_description:"Sample <img> product",
      recalling_firm:"Company",code_info:"ABC",more_code_info:"DEF",private_field:key,reason_for_recall:"Label"};
    return Response.json({meta:{last_updated:"2026-12-02"},results:[row,{...row,report_date:"20260230"},null]});
  });
  const feeds=await recallFeeds();
  assert.equal(requests.length,2);
  for(const request of requests) {
    assert.match(request.url,/^https:\/\/api\.fda\.gov\/(drug|device)\/enforcement\.json\?sort=report_date:desc&limit=25$/);
    assert.equal(request.redirect,"error");
    assert.equal(request.headers.get("authorization"),auth);
  }
  assert.equal(feeds[0].state,"partial");
  assert.equal(feeds[0].items.length,1);
  assert.equal(feeds[0].items[0].codes,"ABC DEF");
  assert.equal(feeds[1].state,"unavailable");
  for(const value of [auth,key])assert.equal(JSON.stringify(feeds).includes(value),false);
  const html=require("react-dom/server").renderToStaticMarkup(require("react").createElement(RecallList,{feeds}));
  assert.match(html,/Feed unavailable/);
  assert.match(html,/Sample &lt;img&gt; product/);
  assert.match(html,/ABC DEF/);
  delete process.env.OPENFDA_API_KEY;
  assert.ok((await recallFeeds()).every(f=>f.state==="unavailable"));
  assert.equal(requests.length,2);
});
