import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { EventEmitter } from "node:events";
import ts from "typescript";
import * as model from "../lib/weather/hazards-model";

function loadServer(mocks:Record<string,unknown>,env:Record<string,string | undefined>){
 const code=ts.transpileModule(readFileSync("lib/weather/hazards-server.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const mod:{exports:Record<string,unknown>}={exports:{}};
 runInNewContext(code,{module:mod,exports:mod.exports,require:(name:string)=>mocks[name],process:{env},URLSearchParams,Date,AbortSignal,fetch:globalThis.fetch,setTimeout,clearTimeout});
 return mod.exports.publicHazards as ()=>Promise<model.HazardData>;
}
test("public hazard loader has isolated partial errors, fixed sources and normalized FIRMS without leaking key",async()=>{
 const key="syntheticNASAMapKeyOnly1234567890";
 const old=globalThis.fetch;
 const env:Record<string,string | undefined>={NASA_FIRMS_MAP_KEY:key};
 const t=new Date();
 let nasacalls=0;
 const asJson=(data:unknown)=>new Response(JSON.stringify(data),{status:200});
 globalThis.fetch=async input=>{
  const url=String(input);
  if(url.startsWith("https://api.weather.gov/alerts/"))return asJson({type:"FeatureCollection",features:[],updated:t.toISOString()});
  if(url.startsWith("https://earthquake.usgs.gov/"))return new Response("fail",{status:503});
  if(url.startsWith("https://api.water.noaa.gov/")&&url.endsWith("EADM7"))return asJson({lid:"EADM7",name:"St Louis",latitude:38.6,longitude:-90.18,status:{observed:{primary:3,primaryUnit:"ft",validTime:t.toISOString()},forecast:null}});
  return new Response("fail",{status:503});
 };
 const fakeGet=(opts:{hostname:string;path:string},callback:(res:EventEmitter)=>void)=>{
  nasacalls++;assert.equal(opts.hostname,"firms.modaps.eosdis.nasa.gov");assert.ok(opts.path.includes(key));assert.ok(opts.path.endsWith("/VIIRS_NOAA20_NRT/-92,36.8,-88,40/2"));
  const req=Object.assign(new EventEmitter(),{destroy(){}});
  const res=Object.assign(new EventEmitter(),{statusCode:200,setEncoding(){},resume(){}});
  setImmediate(()=>{callback(res);res.emit("data","latitude,longitude,acq_date,acq_time,confidence\n38.5,-90,"+t.toISOString().slice(0,10)+","+t.toISOString().slice(11,16).replace(":","")+","+key+"\n");res.emit("end");req.emit("close");});
  return req;
 };
 try{
  const loader=loadServer({"server-only":{},"next/cache":{unstable_cache:(f:unknown)=>f},"node:https":{get:fakeGet},"./hazards-model":model},env);
  const result=await loader();
  assert.equal(result.alerts.state,"ok");assert.equal(result.quakes.state,"unavailable");assert.equal(result.gauges.state,"partial");assert.equal(result.fires.state,"ok");assert.equal(nasacalls,1);
  assert.equal(result.fires.data[0].confidence,"unknown");assert.ok(!JSON.stringify(result).includes(key));
  delete env.NASA_FIRMS_MAP_KEY;
  const missing=await loader();assert.equal(missing.fires.state,"unconfigured");assert.equal(nasacalls,1);
 }finally{globalThis.fetch=old;}
});
test("a single USGS batch keeps the key on the water host and works without NOAA",async()=>{
 const key="syntheticWaterKeyForTestOnly";
 const env={USGS_WATER_API_KEY:key};
 const calls:{url:string;header:string|null;redirect?:string}[]=[];
 const old=globalThis.fetch;
 globalThis.fetch=async (input,init)=>{
  const url=String(input);
  calls.push({url,header:new Headers(init?.headers).get("X-Api-Key"),redirect:init?.redirect});
  if(!url.startsWith("https://api.waterdata.usgs.gov/"))return new Response("Unavailable",{status:503});
  return Response.json({type:"FeatureCollection",features:model.WATER_SITES.map(({site})=>({
   geometry:{type:"Point",coordinates:[-90,38.45]},
   properties:{monitoring_location_id:site,parameter_code:"00065",statistic_id:"00011",unit_of_measure:"ft",
    time:new Date().toISOString(),approval_status:"Provisional",value:"2.75",qualifier:null,note:key},
  }))});
 };
 try{
  const loader=loadServer({"server-only":{},"next/cache":{unstable_cache:(f:unknown)=>f},"node:https":{},"./hazards-model":model},env);
  const result=await loader();
  const water=calls.filter(c=>c.url.startsWith("https://api.waterdata.usgs.gov/"));
  assert.equal(water.length,1);
  assert.equal(water[0].url,"https://api.waterdata.usgs.gov/ogcapi/v1/collections/latest-continuous/items?f=json&monitoring_location_id=USGS-05594600,USGS-05595000,USGS-07010000,USGS-05594800,USGS-05595200&parameter_code=00065&limit=30");
  assert.equal(water[0].redirect,"error");
  assert.deepEqual(calls.filter(c=>c.header===key),water);
  assert.ok(calls.every(c=>!c.url.includes(key)));
  assert.equal(result.gauges.state,"partial");
  assert.equal(result.gauges.data.length,5);
  assert.ok(result.gauges.data.every(g=>g.usgs?.feet===2.75&&g.forecast===null));
  assert.ok(!JSON.stringify(result).includes(key));
 }finally{globalThis.fetch=old;}
});
