import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import ts from "typescript";
import { renderToStaticMarkup } from "react-dom/server";
import * as data from "../lib/grants/data";
import { evidenceTypes, parseReview } from "../lib/grants/reviews";

const requireFromTest=createRequire(import.meta.url);
function compiled(file:string,mocks:Record<string,unknown>){
 const source=readFileSync(file,"utf8");
 const result=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 const mod:{exports:Record<string,unknown>}={exports:{}};
 const requireMock=(name:string)=>Object.hasOwn(mocks,name)?mocks[name]:requireFromTest(name);
 runInNewContext(result,{module:mod,exports:mod.exports,require:requireMock,process,fetch:globalThis.fetch,URL,URLSearchParams,AbortSignal,Date,FormData});
 return mod.exports;
}
class Redirect extends Error {constructor(public path:string){super(path);}}
const redirect=(path:string):never=>{throw new Redirect(path)};
const isRedirect=(path:string)=>(err:unknown)=>err instanceof Redirect&&err.path===path;
const blank={state:"ok",checkedAt:"2026-12-24T00:00:00Z",data:[],detail:"Synthetic source"};
test("actual grants page and action reject missing, ordinary and inactive sessions before reads/writes",async()=>{
 let session:unknown=null,reads=0,writes=0,revalidated=0;
 const auth=compiled("lib/admin/auth.ts",{"@/lib/lounge/auth":{currentEmployee:async()=>session},"next/server":{}});
 const mockedReads={...data,loadProgram:async()=>{reads++;return blank;},loadDisasters:async()=>blank,loadAwards:async()=>blank,loadIrs:async()=>blank};
 const reviews={evidenceTypes,parseReview,listReviews:async()=>{reads++;return[];},saveReview:async()=>{writes++;}};
 const action=compiled("app/admin/grants/actions.ts",{"next/navigation":{redirect},"next/cache":{revalidatePath:()=>{revalidated++;}},"@/lib/admin/auth":auth,"@/lib/grants/reviews":reviews}).recordReview as (f:FormData)=>Promise<void>;
 const Page=compiled("app/admin/grants/page.tsx",{"next/navigation":{redirect},"@/lib/admin/auth":auth,"@/lib/grants/data":mockedReads,"@/lib/grants/sam":{loadSam:async()=>blank},"@/lib/grants/reviews":reviews,"./actions":{recordReview:action}}).default as (p:{searchParams:Promise<Record<string,string>>})=>Promise<React.ReactElement>;
 const form=new FormData();
 for(const [key,value] of Object.entries({entity:"nonprofit",check:"sam",status:"verified",checked:"2026-12-20",evidence:"portal-confirmation"}))form.set(key,value);
 for(const identity of [null,{id:"synthetic-crew",isAdmin:false,isActive:true},{id:"synthetic-inactive",isAdmin:true,isActive:false}]){
  session=identity;
  await assert.rejects(Page({searchParams:Promise.resolve({})}),isRedirect("/lounge"));
  await assert.rejects(action(form),isRedirect("/lounge/login"));
 }
 assert.equal(reads,0);assert.equal(writes,0);assert.equal(revalidated,0);
 session={id:"synthetic-admin",isAdmin:true,isActive:true};
 const html=renderToStaticMarkup(await Page({searchParams:Promise.resolve({})}));
 assert.match(html,/Grants &amp; Compliance/);
 assert.match(html,/Millstadt Ambulance Service \(nonprofit\)/);
 assert.match(html,/Millstadt EMS Emergency Services District/);
 assert.match(html,/No matching records returned/);
 assert.equal(reads,5);assert.equal(writes,0);
 form.set("evidence","private-token-or-patient-name");
 await assert.rejects(action(form),isRedirect("/admin/grants?review=error"));
 assert.equal(writes,0);
 form.set("evidence","accepted-report");
 await assert.rejects(action(form),isRedirect("/admin/grants?review=saved"));
 assert.equal(writes,1);assert.equal(revalidated,1);
});
test("SAM only passes synthetic token in header, not URL or returned data; upstream errors sanitized",async()=>{
 const previous=process.env.SAM_PUBLIC_API_KEY,oldFetch=globalThis.fetch;
 const token="synthetic-sam-test-token";
 process.env.SAM_PUBLIC_API_KEY=token;
 try{
  globalThis.fetch=async(input,init)=>{
   assert.ok(!String(input).includes(token));
   assert.equal(new Headers(init?.headers).get("x-api-key"),token);
   assert.equal(init?.redirect,"error");assert.equal(init?.cache,"no-store");
   return Response.json({entityData:[{entityRegistration:{ueiSAM:"PCK6VL2MT4J7",legalBusinessName:token,registrationStatus:"Active",registrationExpirationDate:"2027-04-13"}}]});
  };
  const loadSam=compiled("lib/grants/sam.ts",{"server-only":{},"./data":data}).loadSam as (uei:string)=>Promise<data.Feed<unknown>>;
  const result=await loadSam("PCK6VL2MT4J7");
  assert.equal(result.state,"ok");assert.equal(result.data.length,1);
  assert.ok(!JSON.stringify(result).includes(token));
  globalThis.fetch=async()=>{throw new Error(token)};
  const denied=compiled("lib/grants/sam.ts",{"server-only":{},"./data":data}).loadSam as (uei:string)=>Promise<data.Feed<unknown>>;
  const error=await denied("PCK6VL2MT4J7");
  assert.equal(error.state,"error");assert.ok(!JSON.stringify(error).includes(token));
  assert.match(readFileSync("lib/grants/sam.ts","utf8"),/^import "server-only";/);
 }finally{globalThis.fetch=oldFetch;if(previous===undefined)delete process.env.SAM_PUBLIC_API_KEY;else process.env.SAM_PUBLIC_API_KEY=previous;}
});
test("actual review persistence uses parameterized entity keys and hides legacy free-text evidence",async()=>{
 const rows=new Map<string,Record<string,unknown>>();
 const fakeSql=async(strings:TemplateStringsArray,...params:unknown[])=>{
  const query=strings.join("?");
  if(query.includes("CREATE TABLE"))return [];
  if(query.includes("SELECT"))return [...rows.values()];
  assert.match(query,/INSERT INTO lounge_grant_reviews/);
  assert.equal(params.length,7);
  const [entity,checkId,status,checked,due,evidence]=params;
  assert.ok(Object.hasOwn(evidenceTypes,String(evidence)));
  rows.set(entity+":"+checkId,{entity,check_id:checkId,status,checked_date:checked,due_date:due,evidence});
  return [];
 };
 const reviews=compiled("lib/grants/reviews.ts",{"@/lib/lounge/db":{sql:()=>fakeSql},"./data":data});
 const save=reviews.saveReview as (r:ReturnType<typeof parseReview>,id:string)=>Promise<void>;
 const list=reviews.listReviews as ()=>Promise<ReturnType<typeof parseReview>[]>;
 for(const entity of ["nonprofit","district"]){
  const f=new FormData();
  for(const [k,v] of Object.entries({entity,check:"sam",status:"verified",checked:"2026-12-20",evidence:"portal-confirmation"}))f.set(k,v);
  await save(parseReview(f,"2026-12-24"),"synthetic-admin");
 }
 assert.equal((await list()).length,2);
 rows.set("district:sam",{...rows.get("district:sam"),evidence:"legacy private value"});
 const results=await list();
 assert.equal(results.find(v=>v.entity==="district")?.evidence,"");
 assert.equal(results.find(v=>v.entity==="district")?.status,"unverified");
 assert.ok(!JSON.stringify(results).includes("legacy private value"));
});
