import test from "node:test";
import assert from "node:assert/strict";
import {createHealthReader} from "../lib/health-alerts";

const date = "2026-04-01";
const entry = {product_type:"Drugs",recall_number:"TEST-123",product_description:"Example IV",
  code_info:"LOT002",more_code_info:"LOT450",report_date:"20260401",status:"Ongoing",openfda:{product_ndc:["123-456"]}};
const feed = (name: string) => new Response(
  "<rss><channel><item><title>Training &amp; safety</title><link>http://"+name+"/safety/recalls-market-withdrawals-safety-alerts/test</link>"+
  "<pubDate>Wed, 01 Apr 2026 20:30:00 EDT</pubDate></item></channel></rss>",{headers:{"content-type":"application/rss+xml"}});
const data = (items: unknown[]) => Response.json({meta:{last_updated:date},results:items});

test("nine independent read-only feeds, no forwarded credential, no cross-agency rows or untrusted news links",async t=>{
  const original=process.env.OPENFDA_API_KEY;
  t.after(()=>{if(original===undefined) delete process.env.OPENFDA_API_KEY; else process.env.OPENFDA_API_KEY=original;});
  process.env.OPENFDA_API_KEY="fixture-only";
  const requests:string[]=[];
  t.mock.method(globalThis,"fetch",async (input:string,init:RequestInit)=>{
    const u=new URL(input);
    requests.push(input);
    assert.equal(init.redirect,"error");
    assert.equal(init.credentials,"omit");
    assert.equal(init.body,undefined);
    const auth=new Headers(init.headers).get("authorization");
    if (u.hostname==="api.fda.gov") assert.equal(auth,"Basic "+Buffer.from("fixture-only:").toString("base64"));
    else assert.equal(auth,null);
    if(u.pathname.includes("/recalls/rss"))return feed("www.fda.gov");
    if(u.pathname.includes("/medwatch/rss"))return feed("www.fda.gov.untrusted.invalid");
    if(u.pathname.includes("/drug/enforcement"))return data([entry,{...entry,report_date:"20260230"}]);
    if(u.pathname.includes("/food/"))return data([entry]);
    if(u.pathname.includes("/device/"))return data([{...entry,product_type:"Devices",code_info:"a".repeat(60000)}]);
    if(u.pathname.includes("/shortages"))return data([{generic_name:"Example IV",package_ndc:"0001",status:"Current",update_date:"04/01/2026"}]);
    if(u.hostname==="data.cdc.gov")return Response.json([{week_end:date,fips:"17163",geography:"Illinois",trend_source:"HSA",
      hsa:"Example region",percent_visits_influenza:"0",percent_visits_covid:"130"}]);
    if(u.hostname==="www.who.int")return Response.json({value:[{Title:"Example",PublicationDate:date,UrlName:"../../elsewhere"}]});
    if(u.pathname.endsWith("/query"))return Response.json({features:[{attributes:{State:"MO",FIPS_Code:"17163",Power_Dependent_Devices_DME:800}}]});
    return Response.json({editingInfo:{dataLastEditDate:Date.parse(date)}});
  });
  const read=createHealthReader();
  const [board,second]=await Promise.all([read(),read()]);
  assert.deepEqual(board,second);
  await read();
  assert.equal(requests.length,10);
  assert.equal(new Set(requests).size,10);
  const byId=(id:string)=>board.feeds.find(f=>f.id===id)!;
  assert.equal(board.feeds.length,9);
  assert.equal(byId("notices").items[0].date,date);
  assert.equal(byId("notices").items[0].title,"Training & safety");
  assert.match(byId("notices").items[0].url,/^https:\/\/www\.fda\.gov\//);
  assert.equal(byId("drug").items.length,1);
  assert.equal(byId("drug").items[0].status,"");
  assert.match(byId("device").items[0].codes,/LOT450.*123-456/);
  assert.equal(byId("shortages").items[0].codes,"0001");
  assert.match(byId("cdc").items[0].title,/Flu 0%.*COVID-19 unreported/);
  for(const id of ["medwatch","food","hhs","who"]) assert.equal(byId(id).state,"unavailable");
  assert.doesNotMatch(JSON.stringify(board),/fixture-only|Ongoing|untrusted|elsewhere|130%/);
});

test("delays, upstream errors, redirects, oversized output and malformed records cannot return an all-clear or leak errors",async t=>{
  let i=0;
  t.mock.method(globalThis,"fetch",async ()=>{
    switch (++i%5) {
      case 0: throw Error("private-error");
      case 1: return new Response("private-error",{status:429});
      case 2: return new Response("{}",{headers:{"Content-Type":"application/json","Content-Length":"2140000"}});
      case 3: return Response.redirect("https://example.invalid",302);
      default:return new Response("private-error",{headers:{"Content-Type":"application/json"}});
    }
  });
  const board=await createHealthReader()();
  assert.ok(board.feeds.every(f=>!f.items.length && f.state==="unavailable" && !f.updated));
  assert.doesNotMatch(JSON.stringify(board),/private-error|example.invalid/);
});

test("a new check after cache expiry removes the old report when a source fails",async t=>{
  let clock=Date.parse("2026-04-02T15:00:00Z");
  t.mock.method(Date,"now",()=>clock);
  let healthy=true;
  t.mock.method(globalThis,"fetch",async()=>healthy?data([entry]):new Response(null,{status:503}));
  const read=createHealthReader();
  const drug=async()=> (await read()).feeds.find(f=>f.id==="drug")!;
  assert.equal((await drug()).state,"available");
  healthy=false;
  clock+=3600001;
  assert.equal((await drug()).state,"unavailable");
  assert.deepEqual((await drug()).items,[]);
  healthy=true;
  clock+=35*86400000;
  assert.equal((await drug()).state,"stale");
});
