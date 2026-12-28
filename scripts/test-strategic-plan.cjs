const assert=require("node:assert/strict"),test=require("node:test"),Module=require("node:module");
const orig=Module._load;Module._load=function(id,...args){if(id==="server-only")return {};if(id==="next/cache")return {unstable_cache:fn=>fn};return orig.call(this,id,...args)};
const {parseBls,summarize,priorPeriod,blsSeries,loadIndicators,fetchRules,parseFuelForecast}=require("../lib/strategic-plan/data.ts");
const checked="2026-12-25T12:00:00Z";
test("exact year/month comparison and missing/suppressed observations",()=>{
 const [bread,milk,stl]=parseBls({status:"REQUEST_SUCCEEDED",Results:{series:[
  {seriesID:blsSeries[0].id,data:[{year:"2026",period:"M11",value:"1.8"},{year:"2025",period:"M11",value:"1.5"},{year:"2026",period:"M10",value:"-"},{year:"2026",period:"M13",value:"2.1"}]},
  {seriesID:blsSeries[1].id,data:[{year:"2025",period:"M10",value:"-"}]},
  {seriesID:blsSeries[2].id,data:[{year:"2026",period:"M10",value:"307"},{year:"2025",period:"M08",value:"290"}]}
 ]}},checked);
 assert.ok(Math.abs(bread.yoy-20)<0.001);assert.equal(bread.points.length,3);assert.equal(bread.points.find(p=>p.period==="2026-10").value,null);
 assert.equal(milk.status,"Unknown");assert.equal(milk.latest,null);assert.equal(milk.yoy,null);
 assert.equal(stl.yoy,null);assert.equal(stl.points.length,2);
});
test("stale latest observation and weekly 52-week matching",()=>{
 const d=summarize(blsSeries[0],[{period:"2026-05",value:1.658}],checked);
 assert.equal(d.status,"Stale");assert.equal(d.yoy,null);
 assert.equal(priorPeriod("2026-12-21","weekly"),"2025-12-22");
});
test("provider failure is distinct from zero or observed missing data",()=>{
 assert.ok(parseBls({status:"REQUEST_NOT_PROCESSED"},checked).every(d=>d.status==="Unavailable"&&d.yoy===null));
});
test("BLS source uses one batch, no key, bounded source errors",async()=>{
 const old=global.fetch;let count=0;
 global.fetch=async(url,opts)=>{
  if(String(url).includes("api.bls.gov")){count++;const body=JSON.parse(opts.body);assert.equal(body.seriesid.length,5);assert.equal(body.registrationkey,undefined);return new Response(JSON.stringify({status:"REQUEST_SUCCEEDED",Results:{series:[]}}));}
  throw Error("unavailable");
 };
 try{const d=await loadIndicators();assert.equal(count,1);assert.equal(d.length,7);assert.equal(d[5].status,"Unavailable");}finally{global.fetch=old;}
});
test("Federal Register future dates and nonofficial links cannot display",async()=>{
 const old=global.fetch;
 global.fetch=async()=>new Response(JSON.stringify({results:[{title:"Example",publication_date:"2020-01-01",type:"Rule",html_url:"https://www.federalregister.gov/documents/2020/01/example"},{title:"Bad",publication_date:"2020-01-01",html_url:"https://evil.test/"},{title:"Future",publication_date:"2099-01-01",html_url:"https://www.federalregister.gov/documents/future"}]}));
 try{const d=await fetchRules();assert.equal(d.notices.length,1);assert.equal(d.notices[0].kind,"Rule");}finally{global.fetch=old;}
});
test("actual page rejects anonymous, inactive and crew before reading sources",async()=>{
 let session=null,calls=0;const prior=Module._load;
 Module._load=function(id,...args){
  if(id==="@/lib/lounge/auth")return {currentEmployee:async()=>session};
  if(id==="@/lib/strategic-plan/data")return {loadIndicators:async()=>{calls++;return []},fetchRules:async()=>{calls++;return {checked,status:"Available",notices:[]}},fetchFuelForecast:async()=>{calls++;return {checked,vintage:null,status:"Unavailable",source:"https://www.eia.gov/",series:[]}}};
  if(id==="next/navigation")return {redirect:path=>{throw Error(path)}};
  return prior.call(this,id,...args);
 };
 try{const page=require("../app/admin/strategic-plan/page.tsx").default;await assert.rejects(page(),/lounge\/login/);session={isActive:false,isAdmin:true};await assert.rejects(page(),/lounge/);session={isActive:true,isAdmin:false};await assert.rejects(page(),/lounge/);assert.equal(calls,0);session={isActive:true,isAdmin:true};assert.ok(await page());assert.equal(calls,3);}finally{Module._load=prior;}
});

test("STEO forecasts keep future data, exact geography, vintage, missing values and fail closed",()=>{
 const X=require("xlsx"),b=X.utils.book_new();
 const make=(title,id,label,values)=>X.utils.aoa_to_sheet([
 ["Table of Contents",title],["","U.S. Energy Information Administration  |  Short-Term Energy Outlook  - December 2026"],
 ["Forecast date:","",2027],["Thursday, December 3, 2026","","Jan","Feb","Mar"],
 [id,label,...values]
 ]);
 X.utils.book_append_sheet(b,make("Table 4c.  U.S. Regional Gasoline Prices and Inventories","MGRARP2_$","PADD 2",[3.12,null,3.35]),"4ctab");
 X.utils.book_append_sheet(b,make("Table 2.  Energy Prices","DSRTUUS_$","On-highway Diesel Fuel",[5.13,4.90,4.78]),"2tab");
 const bytes=X.write(b,{type:"array",bookType:"xlsx"});
 const d=parseFuelForecast(bytes,checked);assert.equal(d.status,"Available");assert.equal(d.vintage,"2026-12");assert.equal(d.series[0].points[1].value,null);
 assert.equal(d.series[1].name,"U.S. on-highway diesel");assert.equal(d.series[0].points[0].period,"2027-01");
 const later=parseFuelForecast(bytes,"2027-02-15T00:00:00Z");assert.equal(later.status,"Stale");assert.equal(later.series[0].points[0].period,"2027-03");
 b.Sheets["4ctab"].B5.v="PADD 1";assert.throws(()=>parseFuelForecast(X.write(b,{type:"array",bookType:"xlsx"}),checked),/Wrong STEO forecast series/);
});
