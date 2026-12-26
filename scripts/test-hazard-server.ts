import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { EventEmitter } from "node:events";
import ts from "typescript";
import * as model from "../lib/weather/hazards-model";

function loadServer(mocks:Record<string,unknown>){
 const code=ts.transpileModule(readFileSync("lib/weather/hazards-server.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const mod:{exports:Record<string,unknown>}={exports:{}};
 runInNewContext(code,{module:mod,exports:mod.exports,require:(name:string)=>mocks[name],process,URLSearchParams,Date,AbortSignal,fetch:globalThis.fetch,setTimeout,clearTimeout});
 return mod.exports.publicHazards as ()=>Promise<model.HazardData>;
}
test("public hazard loader has isolated partial errors, fixed sources and normalized FIRMS without leaking key",async()=>{
 const key="syntheticNASAMapKeyOnly1234567890";
 const old=globalThis.fetch,oldKey=process.env.NASA_FIRMS_MAP_KEY;
 process.env.NASA_FIRMS_MAP_KEY=key;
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
  nasacalls++;assert.equal(opts.hostname,"firms.modaps.eosdis.nasa.gov");assert.ok(opts.path.includes(key));assert.ok(opts.path.includes("/VIIRS_NOAA20_NRT/-92,36.8,-88,40/1"));
  const req=Object.assign(new EventEmitter(),{destroy(){}});
  const res=Object.assign(new EventEmitter(),{statusCode:200,setEncoding(){},resume(){}});
  setImmediate(()=>{callback(res);res.emit("data","latitude,longitude,acq_date,acq_time,confidence\n38.5,-90,"+t.toISOString().slice(0,10)+","+t.toISOString().slice(11,16).replace(":","")+","+key+"\n");res.emit("end");req.emit("close");});
  return req;
 };
 try{
  const loader=loadServer({"server-only":{},"next/cache":{unstable_cache:(f:unknown)=>f},"node:https":{get:fakeGet},"./hazards-model":model});
  const result=await loader();
  assert.equal(result.alerts.state,"ok");assert.equal(result.quakes.state,"unavailable");assert.equal(result.gauges.state,"partial");assert.equal(result.fires.state,"ok");assert.equal(nasacalls,1);
  assert.equal(result.fires.data[0].confidence,"unknown");assert.ok(!JSON.stringify(result).includes(key));
  delete process.env.NASA_FIRMS_MAP_KEY;
  const missing=await loader();assert.equal(missing.fires.state,"unconfigured");assert.equal(nasacalls,1);
 }finally{globalThis.fetch=old;if(oldKey===undefined)delete process.env.NASA_FIRMS_MAP_KEY;else process.env.NASA_FIRMS_MAP_KEY=oldKey;}
});
