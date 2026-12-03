import test from "node:test";
import {NextRequest} from "next/server";
import {GET, HEAD, POST} from "../app/ten-eight/[[...portal]]/route";
import assert from "node:assert/strict";
import {staffEntry} from "../lib/ten-eight-portal/staff-entry";
const agency = "https://www.millstadtems.org", host = "https://isolated-mail-test.trycloudflare.com";
const allowed = async()=>({allowed:true,retryAfterSeconds:0});
const sample = "fixture.person@millstadtems.org", code = "a".repeat(43);
function request(path="/ten-eight", options: RequestInit={}) {
  return new Request(agency+path,{method:"POST",body:new URLSearchParams({email:sample}),headers:{
    Origin:agency,"Sec-Fetch-Site":"same-origin","Content-Type":"application/x-www-form-urlencoded",Authorization:"Bearer unused",Cookie:"unused=1",
  },...options});
}
test("Both entry paths have a usable private sign-in form and separate setup",async()=>{
  for (const dispatch of [false,true]) {
    const path=dispatch?"/ten-eight/dispatch":"/ten-eight";
    const get=await staffEntry(new Request(agency+path),dispatch,allowed,async()=>Response.json({origin:host}));
    const html=await get.text();
    assert.ok(get.headers.get("content-security-policy")?.includes("form-action 'self' "+host+";"));assert.equal(get.status,200);assert.match(html,/<h1>Sign in<\/h1>/);
    assert.ok(html.includes('action="'+path+'"'));assert.ok(html.includes('Email me a code'));
    assert.ok(html.includes('https://ten-eight-crew.vercel.app/join'));
    assert.ok(html.includes(host+"/"+(dispatch?"#settings/mock-dispatch":"#command")));
    assert.equal(get.headers.get("referrer-policy"),"no-referrer");
    assert.match(get.headers.get("x-robots-tag")??"",/noindex/);
    assert.match(get.headers.get("cache-control")??"",/no-store/);
    assert.equal(await (await staffEntry(new Request(agency+path,{method:"HEAD"}),dispatch,allowed,async()=>Response.json({origin:host}))).text(),"");
  }
});
test("Website passes email alone to the private host and redirects with only the opaque handle",async()=>{
  for(const dispatch of [false,true]){
    let calls=0;
    const fetcher:typeof fetch=async(url,options)=>{
      assert.equal(options?.redirect,"error");assert.equal(options?.credentials,"omit");
      if(++calls===1){assert.equal(String(url),"https://ten-eight-crew.vercel.app/field.json");assert.equal(options?.headers,undefined);return Response.json({origin:host});}
      assert.equal(String(url),host+"/api/v1/staff-sign-in/start");assert.deepEqual(JSON.parse(String(options?.body)),{email:sample});
      assert.deepEqual(options?.headers,{"Content-Type":"application/json",Origin:host});return Response.json({challengeId:code,deliveryMode:"email"},{status:202});
    };
    const nativeForm = dispatch ? request(undefined,{headers:{Origin:"null","Sec-Fetch-Site":"same-origin","Content-Type":"application/x-www-form-urlencoded"}}) : request();
    const result=await staffEntry(nativeForm,dispatch,allowed,fetcher);
    assert.equal(result.status,303);assert.equal(result.headers.get("location"),host+"/#staff-verify/"+code+"/"+(dispatch?"dispatch":"home"));
  }
});
test("Foreign origin, rate limit, extra parameters, unsafe directory and ambiguous provider outcomes fail closed",async()=>{
  const unexpected:typeof fetch=async()=>{throw Error("unexpected fetch");};
  assert.equal((await staffEntry(request(undefined,{headers:{Origin:"null","sec-fetch-site":"cross-site"}}),false,allowed,unexpected)).status,403);
  assert.equal((await staffEntry(request(undefined,{headers:{Origin:"https://outside.invalid"}}),false,allowed,unexpected)).status,403);
  assert.equal((await staffEntry(request(),false,async()=>({allowed:false,retryAfterSeconds:50}),unexpected)).status,429);
  assert.equal((await staffEntry(request(undefined,{body:new URLSearchParams({email:sample,redirect:"https://outside.invalid"})}),false,allowed,unexpected)).status,400);
  for(const bad of ["http://a.trycloudflare.com",host+"/",host+":443","https://x@y.trycloudflare.com",host+"?token=x",host+"#test","https://a.b.trycloudflare.com"]){
    let calls=0;
    assert.equal((await staffEntry(request(),false,allowed,async()=>{calls++;return Response.json({origin:bad});})).status,503);assert.equal(calls,1);
  }
  for(const answer of [Response.json({challengeId:code}),Response.json({challengeId:"invalid",deliveryMode:"email"},{status:202}),Response.json({challengeId:code,deliveryMode:"unavailable"},{status:202}),new Response(null,{status:302,headers:{Location:"https://other.invalid"}})]) {
    let i=0;const result=await staffEntry(request(),false,allowed,async()=>i++?answer:Response.json({origin:host}));assert.equal(result.status,503);
    assert.equal(result.headers.get("location"),null);
  }
});


test("Old bookmarks redirect only ordinary navigation and preserve open sign-in forms",async()=>{
  for(const dispatch of [false,true]){
    const context={params:Promise.resolve({portal:dispatch?["dispatch"]:[]})};
    const old=agency+"/ten-eight"+(dispatch?"/dispatch":"");
    const destination="https://flux911.com/teneight"+(dispatch?"/dispatch":"");
    for(const method of ["GET","HEAD"]){
      const result=await (method==="GET"?GET:HEAD)(new NextRequest(old+"?unused=discard",{method}),context);
      assert.equal(result.status,302);
      assert.equal(result.headers.get("location"),destination);
      assert.equal(result.headers.get("referrer-policy"),"no-referrer");
      assert.match(result.headers.get("x-robots-tag")??"",/noindex/);
      assert.match(result.headers.get("cache-control")??"",/no-store/);
      assert.equal(await result.text(),"");
    }
    const mocked = test.mock.method(globalThis,"fetch",async (url: string | URL | Request) =>
      String(url)===host+"/api/v1/staff-sign-in/start"
        ? Response.json({challengeId:code,deliveryMode:"email"},{status:202})
        : Response.json({origin:host}));
    try{
      const submitted=await POST(new NextRequest(request(old.slice(agency.length))),context);
      assert.equal(submitted.status,303);
      assert.equal(submitted.headers.get("location"),host+"/#staff-verify/"+code+"/"+(dispatch?"dispatch":"home"));
      assert.equal(mocked.mock.callCount(),2);
    }finally{mocked.mock.restore();}
  }
  const unrelated=await GET(new NextRequest(agency+"/ten-eight/staff"),{params:Promise.resolve({portal:["staff"]})});
  assert.equal(unrelated.headers.get("location"),null);
});
