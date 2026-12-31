import { test } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../app/weather/boundaries/[...tile]/route";

const request = new Request("https://site.invalid/weather/boundaries/?ignored=yes", {
  headers: { Cookie: "session=synthetic", Authorization: "Bearer synthetic" },
});
const load = (...tile: string[]) => GET(request, { params: Promise.resolve({ tile }) });

test("only fixed boundary images are fetched and cached, with no forwarded browser context", async t => {
  const png = Uint8Array.from([137,80,78,71,13,10,26,10,1]);
  const stub = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.match(url, /^https:\/\/iem\.weather\.im\/c\/tile\.py\/1\.0\.0\/(?:uscounties|usstates)\/7\/33\/49\.png$/);
    assert.deepEqual(init.headers, { Accept:"image/png" });
    assert.equal(init.credentials, "omit");
    assert.equal(init.redirect, "error");
    return new Response(png, { headers: { "Content-Type": "image/png", "Set-Cookie": "reject=value" } });
  });
  for (const layer of ["uscounties", "usstates"]) {
    const r = await load(layer,"7","33","49.png");
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("content-type"), "image/png");
    assert.equal(r.headers.has("set-cookie"), false);
    assert.match(r.headers.get("cache-control") ?? "", /s-maxage=1209600/);
    assert.deepEqual(new Uint8Array(await r.arrayBuffer()), png);
  }
  for (const args of [["other","7","33","49.png"], ["usstates","13","0","0.png"],
      ["uscounties","7","128","49.png"], ["usstates","7","33","128.png"],
      ["usstates","7","33","11.json"], ["uscounties","7","33"]]) {
    assert.equal((await load(...args)).status, 404);
  }
  assert.equal(stub.mock.callCount(),2);
});

test("invalid tiles cannot be shown or cached as valid boundaries", async t => {
  const stub = t.mock.method(globalThis,"fetch",async () => new Response("missing",{ status:503 }));
  for (const result of [new Response("down", { status: 502 }), new Response("html"), new Response("bad", {headers:{"content-type":"image/png"}})]) {
    stub.mock.mockImplementationOnce(async () => result);
    const r = await load("uscounties","7","33","49.png");
    assert.equal(r.status,502);
    assert.equal(r.headers.get("cache-control"),"no-store");
  }
});
