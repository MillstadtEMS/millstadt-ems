import assert from "node:assert/strict";
import test from "node:test";
import {serveEntry,websiteAllowance} from "./entry";
const domain = "https://flux911.com";
const field = "https://example-site.trycloudflare.com";

for (const dispatch of [false,true]) test("New domain "+(dispatch?"dispatch":"staff")+" sign-in retains its route and email-only handoff", async () => {
  const path = dispatch ? "/teneight/dispatch" : "/teneight";
  const first = await serveEntry(new Request(domain+path),dispatch,async()=>Response.json({origin:field}));
  const html = await first.text();
  assert.equal(first.status,200);
  assert.match(first.headers.get("x-robots-tag") || "", /noindex/);
  assert.match(first.headers.get("cache-control") || "", /no-store/);
  assert.ok(html.includes('action="'+path+'"'));
  assert.ok(html.includes('href="/teneight/join"'));
  assert.ok(html.includes(field+(dispatch?"/#settings/mock-dispatch":"/#command")));
  const email = "example@millstadtems.org";
  const challengeId = "t".repeat(43);
  const calls = [];
  const reply = await serveEntry(new Request(domain+path,{method:"POST",
    body:new URLSearchParams({email}), headers:{Origin:domain, "Sec-Fetch-Site":"same-origin",Cookie:"private",Authorization:"Bearer restricted"}
  }),dispatch,async(url,options)=>{
    calls.push(String(url));
    assert.equal(options.credentials,"omit");assert.equal(options.redirect,"error");
    if (calls.length===1) return Response.json({origin:field});
    assert.deepEqual(options.headers,{"Content-Type":"application/json",Origin:field});
    assert.deepEqual(JSON.parse(options.body),{email});
    return Response.json({challengeId,deliveryMode:"email"},{status:202});
  });
  assert.deepEqual(calls,["https://ten-eight-crew.vercel.app/field.json",field+"/api/v1/staff-sign-in/start"]);
  assert.equal(reply.status,303);
  assert.equal(reply.headers.get("location"),field+"/#staff-verify/"+challengeId+"/"+(dispatch?"dispatch":"home"));
  assert.equal(reply.headers.get("set-cookie"),null);
});
test("Application throttles attempts at each form before calling its private service",()=>{
  const request = new Request(domain+"/teneight",{headers:{"x-vercel-forwarded-for":"192.0.2.1"}});
  for(let i=0;i<6;i++) assert.equal(websiteAllowance(request,0).allowed,true);
  assert.equal(websiteAllowance(request,1).allowed,false);
  assert.equal(websiteAllowance(request,600000).allowed,true);
});
