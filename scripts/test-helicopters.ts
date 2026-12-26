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
    trackDeg: 270, provider: "FAA registration · Air Evac EMS Inc.",
  });
  assert.deepEqual(two, {
    id: "AAAAAA", label: "AAAAAA", type: "Helicopter", lat: 38.5, lon: -90,
    positionAt: one.positionAt, altitudeFt: null, speedKt: null, trackDeg: null,
  });
  assert.deepEqual(others, []);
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

test("label only exact, unexpired registration, ICAO address and type matches", () => {
  for (const [r, hex, t] of [
    ["N225AE", "A1F399", "B06"], ["N281AE", "A2D1B7", "B06"],
    ["N404AM", "A4BB89", "B407"], ["N246AM", "A24655", "B407"],
    ["N813AM", "AB148D", "EC30"], ["N132LN", "A083A6", "EC30"], ["N328CH", "A38C42", "EC30"],
  ]) {
    const row = { ...rotor, r, hex, t };
    assert.equal(select(row)[0].provider, "FAA registration · " + (t === "B06" ? "Air Evac EMS Inc." : "Air Methods LLC"));
    for (const change of [{ r: "N123AB" }, { hex: "abcdef" }, { t: "R44" }]) {
      assert.equal(select({ ...row, ...change })[0].provider, undefined);
    }
  }
  const expiry = Date.UTC(2027, 5, 1);
  assert.equal(publicPositions({ now: expiry, ac: [rotor] }, expiry)[0].provider, undefined);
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
