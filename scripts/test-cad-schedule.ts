import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { GET, POST } from "../app/api/cad/poll/route";
import { runOvernightImport } from "../lib/cad/overnight";
import { nightlyCutoff } from "../lib/cad/county-closeout";

test("retired minute requests never reach inbox or ledger, including after the cutover", async t => {
  const env = { ...process.env };
  t.after(() => { process.env = env; });
  process.env.VERCEL_ENV = "production";
  process.env.CRON_SECRET = "synthetic-scheduled";
  process.env.CAD_POLL_SECRET = "synthetic-legacy";
  delete process.env.DATABASE_URL;
  const request = (key: string, url = "") => new NextRequest("https://test.invalid/api/cad/poll" + url,
    { headers: key ? { Authorization: "Bearer " + key } : {} });
  t.mock.method(Date, "now", () => Date.parse("2027-01-02T06:05:00Z"));
  for (const handler of [GET, POST]) {
    assert.equal((await handler(request(""))).status, 401);
    assert.equal((await handler(request("wrong"))).status, 401);
    for (const r of [request("synthetic-legacy"), request("", "?secret=synthetic-legacy")]) {
      assert.deepEqual(await (await handler(r)).json(), { ok: true, mode: "retired", processed: 0 });
    }
  }
  assert.equal((await POST(request("synthetic-scheduled"))).status, 401);
  assert.equal((await GET(request("", "?secret=synthetic-scheduled"))).status, 401);
  assert.equal((await (await runOvernightImport(Date.parse("2027-01-02T06:04:59Z"))).json()).mode, "waiting");
  process.env.VERCEL_ENV = "preview";
  assert.equal((await GET(request("synthetic-scheduled"))).status, 403);
});

test("one midnight run plus one catch-up for each day of 2027, including both clock changes", async t => {
  const env = { ...process.env };
  t.after(() => { process.env = env; });
  process.env.VERCEL_ENV = "preview"; // exercise the guard without any real mail or data
  process.env.CRON_SECRET = "synthetic-cron";
  const request = new NextRequest("https://test.invalid/api/cad/poll", { headers: { Authorization: "Bearer synthetic-cron" } });
  const schedule = JSON.parse(readFileSync("vercel.json", "utf8")).crons.filter((x: { path: string }) => x.path === "/api/cad/poll");
  assert.deepEqual(schedule, [{ path: "/api/cad/poll", schedule: "5 5,6,7 * * *" }]);
  let instant = 0;
  t.mock.method(Date, "now", () => instant);
  for (let day = 1; day <= 365; day++) {
    const minutes: number[] = [];
    for (const hour of [5,6,7]) {
      instant = Date.UTC(2027, 0, day, hour, 5);
      const response = await GET(request);
      if (response.status === 403) minutes.push((instant - nightlyCutoff(instant)) / 60000);
      else assert.equal((await response.json()).mode, "outside-window");
    }
    assert.deepEqual(minutes, [5,65]);
  }
});

test("public refresh is event-based, both admin actions expire the same approved snapshot", () => {
  const publicRoute = readFileSync("app/api/cad/monthly/route.ts", "utf8");
  const action = readFileSync("app/api/admin/calls/monthly/route.ts", "utf8");
  const home = readFileSync("components/cad/ReleasedMonthlyCalls.tsx", "utf8");
  assert.doesNotMatch(home, /setInterval|setTimeout/);
  assert.match(publicRoute, /tags: \["cad-released-months-v1"\]/);
  assert.match(action, /if \(!applied\)[\s\S]+revalidateTag\("cad-released-months-v1", \{ expire: 0 \}\)/);
});
