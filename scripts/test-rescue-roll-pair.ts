// node --import tsx --test scripts/test-rescue-roll-pair.ts
import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { POST } from "../app/api/games/rescue-roll/pair/route";
import { localPair } from "../lib/games/rescue-roll/rooms";

const origin = "https://arcade.example";
async function post(data: unknown, headers: Record<string, string> = {}) {
  return POST(new NextRequest(origin + "/api/games/rescue-roll/pair", {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    body: JSON.stringify(data),
  }));
}

const sdp = "v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=candidate:1 1 udp 1 example.local 5000 typ host\r\n";
const offer = "RR1-" + Buffer.from(sdp).toString("base64");
const answer = "RR2-" + Buffer.from(sdp).toString("base64");

test("only same-origin, bounded, data-only pairing bodies", async () => {
  const data = { action: "create", offer };
  assert.equal((await post(data, { origin: "https://untrusted.example" })).status, 403);
  assert.equal((await post(data, { "content-type": "text/plain" })).status, 415);
  assert.equal((await post({ ...data, extra: "unused" })).status, 400);
  assert.equal((await post({ ...data, offer: "x".repeat(14000) })).status, 413);
  assert.equal((await post({ ...data, offer: answer })).status, 400);
  const audio = "RR1-" + Buffer.from(sdp + "m=audio 1\r\n").toString("base64");
  assert.equal((await post({ ...data, offer: audio })).status, 400);
  assert.equal((await post({ action: "join", code: "bad" })).status, 400);
});

test("a room admits one guest and one reply, consumed once by the host", async () => {
  const created = await post({ action: "create", offer });
  assert.equal(created.status, 200);
  assert.match(created.headers.get("cache-control") ?? "", /no-store/);
  const host = await created.json();
  assert.match(host.code, /^[1-9]\d{5}$/);
  const join = { action: "join", code: host.code };
  const [first, second] = await Promise.all([post(join), post(join)]);
  assert.deepEqual([first.status, second.status].sort(), [200, 410]);
  const guest = await (first.ok ? first : second).json();
  assert.equal(guest.offer, offer);
  assert.notEqual(guest.token, host.token);
  const poll = { action: "poll", ...host };
  assert.deepEqual(await (await post(poll)).json(), { answer: null });
  assert.equal((await post({ ...poll, token: guest.token })).status, 410);
  assert.equal((await post({ action: "cancel", code: host.code, token: guest.token })).status, 410);
  const submit = { action: "answer", code: host.code, token: guest.token, answer };
  assert.equal((await post({ ...submit, token: host.token })).status, 410);
  assert.equal((await post(submit)).status, 200);
  assert.equal((await post(submit)).status, 410);
  assert.deepEqual(await (await post(poll)).json(), { answer });
  assert.equal((await post(poll)).status, 410);
  assert.equal((await post(join)).status, 410);
});

test("hosts can cancel, abandoned codes expire after two minutes", async () => {
  const host = await (await post({ action: "create", offer })).json();
  assert.equal((await post({ action: "cancel", ...host })).status, 200);
  assert.equal((await post({ action: "join", code: host.code })).status, 410);
  const slot = localPair({ action: "create", offer }, 0);
  assert.ok(slot && "code" in slot && slot.code);
  assert.equal(localPair({ action: "join", code: slot.code }, 120000), null);
});

test("rate-limit code attempts independently from host polling", async () => {
  const headers = { "x-real-ip": "192.0.2.40" };
  const invalid = { action: "join", code: "987654" };
  for (let n = 0; n < 20; n++) assert.equal((await post(invalid, headers)).status, 410);
  assert.equal((await post(invalid, headers)).status, 429);
  assert.equal((await post({ action: "create", offer }, headers)).status, 200);
});
