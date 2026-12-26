import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../app/api/public/helicopters/route";
import { publicPositions } from "../lib/weather/helicopters";

const now = Date.UTC(2026, 11, 26, 16);
const rotor = { hex: "a1f399", r: "N225AE", t: "B06", lat: 38.5, lon: -90, seen_pos: 3.5 };
const select = (...ac: unknown[]) => publicPositions({ now, ac }, now);

test("publish only recent regional rotorcraft and explicit public fields", () => {
  const [one, two, ...others] = select(
    { ...rotor, seen_pos: 30 },
    { ...rotor, alt_baro: 1300, gs: 100, track: 270, flight: "OMIT", desc: "OMIT" },
    { ...rotor, seen_pos: 20 },
    { ...rotor, hex: "aaaaaa", t: undefined, category: "A7", r: "<unsafe>", dbFlags: 2,
      alt_baro: "ground", gs: -1, track: 800 },
    { ...rotor, hex: "bbbbbb", category: "A3", t: "B738" },
    { ...rotor, hex: "cccccc", lat: 40 },
    { ...rotor, hex: "dddddd", seen_pos: 61 },
    { ...rotor, hex: "eeeeee", lon: "0" },
    { ...rotor, hex: "~aaaaaa" },
    null,
  );
  assert.deepEqual(one, {
    id: "A1F399", label: "N225AE", type: "B06", lat: 38.5, lon: -90,
    positionAt: new Date(now - 3500).toISOString(), altitudeFt: 1300, speedKt: 100,
    trackDeg: 270, provider: "FAA operator · Air Evac EMS Inc.", fleet: "air-evac",
  });
  assert.deepEqual(two, {
    id: "AAAAAA", label: "AAAAAA", type: "Helicopter", lat: 38.5, lon: -90,
    positionAt: one.positionAt, altitudeFt: null, speedKt: null, trackDeg: null,
  });
  assert.deepEqual(others, []);
});

test("recognize additional helicopter types without a category and never infer a fleet", () => {
  for (const t of "B105 B212 B222 B230 B430 B47G B47J B47T B505 B525 EC75 H269 H500 MD52 S92".split(" ")) {
    const model = { ...rotor, t, r: "TEST", hex: "bbbbbb" };
    const [row] = select(model);
    assert.equal(row.type, t);
    assert.equal(row.provider, undefined);
    assert.equal(row.fleet, undefined);
    assert.deepEqual(select({ ...model, dbFlags: 8 }), []);
    assert.deepEqual(select({ ...model, seen_pos: 61 }), []);
  }
  assert.deepEqual(select({ ...rotor, t: "CH7B" }, { ...rotor, t: "H25B" }), []);
});

test("distinguish an empty regional report from an upstream error in a successful HTTP response", () => {
  const empty = { now, ac: [], msg: "No error" };
  assert.deepEqual(publicPositions(empty, now), []);
  assert.throws(() => publicPositions({ ...empty, msg: "Service unavailable" }, now));
});

test("exclude military, privacy and unknown flags even across duplicate observations", () => {
  for (const dbFlags of [1, 3, 4, 8, 12, 16, "0", null]) {
    const flagged = { ...rotor, dbFlags };
    assert.deepEqual(select(rotor, flagged), []);
    assert.deepEqual(select(flagged, rotor), []);
  }
  for (const flag of ["military", "ladd", "pia", "privacy"]) {
    assert.deepEqual(select({ ...rotor, [flag]: true }), []);
  }
});

test("label only exact, unexpired operator matches and distinguish ARCH from other Air Methods aircraft", () => {
  const arch = "FAA operator · Air Methods LLC · ARCH association";
  const matches = [
    ["N110SL", "A02DCE", "EC45", "arch", arch],
    ["N218AM", "A1D746", "B407", "arch", arch],
    ["N223SH", "A1EDBE", "EC30", "arch", arch],
    ["N246AM", "A24655", "B407", "arch", arch],
    ["N404AM", "A4BB89", "B407", "arch", arch],
    ["N813AM", "AB148D", "EC30", "arch", arch],
    ["N328CH", "A38C42", "EC30", "air-methods", "FAA operator · Air Methods LLC"],
    ["N225AE", "A1F399", "B06", "air-evac", "FAA operator · Air Evac EMS Inc."],
    ["N499AE", "A6318C", "B407", "air-evac", "FAA operator · Air Evac EMS Inc."],
    ["N161SF", "A0F6FB", "B06", "survival-flight", "FAA operator · Viking Aviation LLC · Survival Flight"],
    ["N749SF", "AA158F", "B407", "survival-flight", "FAA operator · Viking Aviation LLC · Survival Flight"],
  ];
  const spoof = { flight: "ARCH24", provider: "Spoofed", fleet: "arch", accepting: true };
  const expiry = Date.UTC(2027, 5, 1);
  for (const [r, hex, t, fleet, provider] of matches) {
    const row = { ...rotor, ...spoof, r, hex, t };
    const [identified] = select(row);
    assert.equal(identified.fleet, fleet, r);
    assert.equal(identified.provider, provider, r);
    assert.doesNotMatch(JSON.stringify(identified), /Spoofed|assigned|available|accepting|ARCH24/i);
    for (const change of [
      { r: "N123AB" }, { hex: "abcdef" }, { t: "R44" },
      { r: undefined, flight: r }, { t: undefined, category: "A7" },
    ]) {
      const [unknown] = select({ ...row, ...change });
      assert.ok(!("provider" in unknown) && !("fleet" in unknown), r);
    }
    const [expired] = publicPositions({ now: expiry, ac: [row] }, expiry);
    assert.ok(!("provider" in expired) && !("fleet" in expired), r);
  }
});

test("a registration or operator record alone cannot brand a helicopter", () => {
  for (const row of [
    { r: "N281AE", hex: "A2D1B7", t: "B06" },
    { r: "N132LN", hex: "A083A6", t: "EC30" },
    { r: "N836SF", hex: "AB703A", t: "B407" },
  ]) {
    const [unknown] = select({ ...rotor, ...row, provider: "Spoofed", fleet: "arch" });
    assert.ok(!("provider" in unknown) && !("fleet" in unknown), row.r);
  }
});

test("validate both snapshot and position times", () => {
  for (const invalid of [null, {}, { now, ac: null }, { now: now - 31_000, ac: [] }, { now: now + 5000, ac: [] }]) {
    assert.throws(() => publicPositions(invalid, now));
  }
  for (const seen_pos of [-1, Number.NaN, Infinity, null, "1", undefined, 60.1]) {
    assert.deepEqual(select({ ...rotor, seen_pos }), []);
  }
  assert.deepEqual(publicPositions({ now: now - 10_000, ac: [{ ...rotor, seen_pos: 51 }] }, now), []);
  assert.equal(select({ ...rotor, seen_pos: 59.99 }).length, 1);
  assert.deepEqual(select(), []);
});

test("fixed public route shares cache misses, honors retry times and fails closed", async t => {
  const savedKey = process.env.ADSB_LOL_API_KEY;
  delete process.env.ADSB_LOL_API_KEY;
  t.after(() => {
    if (savedKey === undefined) delete process.env.ADSB_LOL_API_KEY;
    else process.env.ADSB_LOL_API_KEY = savedKey;
  });
  let clock = now;
  let calls = 0;
  let remote = () => Response.json({ now: clock, ac: [rotor] });
  const requests: Parameters<typeof fetch>[] = [];
  t.mock.method(Date, "now", () => clock);
  t.mock.method(globalThis, "fetch", async (...args: Parameters<typeof fetch>) => {
    requests.push(args);
    calls++;
    return remote();
  });
  const url = "https://www.millstadtems.org/api/public/helicopters";
  const get = () => GET(new Request(url, { headers: { cookie: "test-only", authorization: "test-only" } }));
  assert.equal((await GET(new Request(url + "?lat=0"))).status, 400);
  assert.equal(calls, 0);
  const [first, second] = await Promise.all([get(), get()]);
  assert.equal(calls, 1);
  const [upstream, init] = requests[0];
  assert.equal(upstream, "https://api.adsb.lol/v2/point/38.46/-90.09/87");
  assert.equal(init?.credentials, "omit");
  assert.equal(init?.redirect, "error");
  assert.equal(init?.body, undefined);
  assert.deepEqual([...new Headers(init?.headers).keys()], ["accept", "user-agent"]);
  assert.equal(first.headers.get("Vercel-CDN-Cache-Control"), "public, max-age=180");
  assert.match(first.headers.get("Link") || "", /odbl\/1-0\/.*rel="license"/);
  const body = await first.json();
  assert.deepEqual(body, await second.json());
  assert.equal(body.state, "ok");
  assert.equal(body.now, now);
  assert.equal(body.checkedAt, new Date(now).toISOString());
  assert.equal(body.source.name, "ADSB.lol");
  assert.equal(body.aircraft.length, 1);
  clock += 179_000;
  const cached = await get();
  assert.equal(cached.headers.get("Vercel-CDN-Cache-Control"), "public, max-age=1");
  assert.deepEqual(await cached.json(), body);
  assert.equal(calls, 1);

  clock += 1000;
  for (const retry of ["600", new Date(clock + 1_200_000).toUTCString()]) {
    remote = () => new Response(null, { status: 429, headers: { "Retry-After": retry } });
    const limited = await get();
    assert.equal(limited.headers.get("Retry-After"), new Date(clock + 600_000).toUTCString());
    const data = await limited.json();
    assert.equal(data.state, "limited");
    assert.deepEqual(data.aircraft, []);
    clock += 599_000;
    assert.deepEqual(await (await get()).json(), data);
    clock += 1000;
  }
  assert.equal(calls, 3);

  for (const failure of [
    () => new Response(null, { status: 503 }),
    () => { throw new Error("offline"); },
    () => Response.json({ now, ac: [rotor] }),
    () => new Response("invalid JSON"),
    () => Response.json({ now: clock, ac: [rotor], huge: "x".repeat(2_000_000) }),
  ]) {
    remote = failure;
    const response = await (await get()).json();
    assert.equal(response.state, "unavailable");
    assert.deepEqual(response.aircraft, []);
    clock += 180_000;
  }
  assert.equal(calls, 8);

  process.env.ADSB_LOL_API_KEY = "test-only-project-key";
  remote = () => Response.json({ now: clock, ac: [] });
  const keyed = await get();
  assert.equal(calls, 9);
  assert.equal(new Headers(requests[8][1]?.headers).get("x-api-key"), "test-only-project-key");
  assert.equal(requests[8][0], upstream);
  assert.doesNotMatch(await keyed.text(), /test-only-project-key/);
  assert.equal(keyed.headers.has("x-api-key"), false);
});
