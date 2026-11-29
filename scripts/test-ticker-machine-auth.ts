/**
 * The two machine endpoints that can change the public call ticker:
 *   /api/cad/poll   (scheduler -> reads dispatch mail, writes calls)
 *   /api/sms/reply  (Twilio    -> adds the chief complaint)
 * Neither may act for a caller that cannot prove who it is.
 * No network, database, Gmail or Twilio account is touched by this test.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import Twilio from "twilio";

import { isAuthorizedCadPoll, secretsMatch } from "../lib/cad/poll-auth";
import { comparablePhone, twilioWebhookUrlCandidates, verifyTwilioWebhook } from "../lib/security/twilio-webhook";

const SECRET = "test-only-poll-secret-0f3a9c";
const none = { authorization: null, legacyCronHeader: null, querySecret: null };

test("CAD poll: a caller with no credentials is refused", () => {
  assert.equal(isAuthorizedCadPoll(none, SECRET), false);
});

test("CAD poll: the cron header alone no longer authorizes anything", () => {
  for (const value of ["1", "true", "anything", "vercel", `${SECRET}x`]) {
    assert.equal(isAuthorizedCadPoll({ ...none, legacyCronHeader: value }, SECRET), false, value);
  }
});

test("CAD poll: every existing transport still works when it carries the secret", () => {
  assert.equal(isAuthorizedCadPoll({ ...none, authorization: `Bearer ${SECRET}` }, SECRET), true);
  assert.equal(isAuthorizedCadPoll({ ...none, querySecret: SECRET }, SECRET), true);
  assert.equal(isAuthorizedCadPoll({ ...none, legacyCronHeader: SECRET }, SECRET), true);
});

test("CAD poll: wrong, empty or malformed secrets are refused", () => {
  assert.equal(isAuthorizedCadPoll({ ...none, authorization: "Bearer wrong" }, SECRET), false);
  assert.equal(isAuthorizedCadPoll({ ...none, authorization: SECRET }, SECRET), false);
  assert.equal(isAuthorizedCadPoll({ ...none, authorization: "Bearer " }, SECRET), false);
  assert.equal(isAuthorizedCadPoll({ ...none, querySecret: "" }, SECRET), false);
  assert.equal(isAuthorizedCadPoll({ ...none, querySecret: "wrong" }, SECRET), false);
});

test("CAD poll: an unset or blank CAD_POLL_SECRET refuses everyone", () => {
  for (const configured of [undefined, "", "   "]) {
    assert.equal(isAuthorizedCadPoll({ authorization: "Bearer ", legacyCronHeader: "", querySecret: "" }, configured), false);
    assert.equal(isAuthorizedCadPoll({ ...none, querySecret: configured ?? "" }, configured), false);
    assert.equal(secretsMatch(configured, configured), false);
  }
});

const TOKEN = "test-only-twilio-auth-token";
const ADMIN = "+16185550100";
const URL_WWW = "https://www.example.test/api/sms/reply";
const params = { Body: "Chest Pain", From: ADMIN, To: "+16185550199", MessageSid: "SMtest" };
const sign = (url: string, body: Record<string, string>) => Twilio.getExpectedTwilioSignature(TOKEN, url, body);
const candidates = twilioWebhookUrlCandidates({ requestUrl: URL_WWW, forwardedHost: "www.example.test", forwardedProto: "https" });

test("SMS reply: a genuine Twilio delivery from the admin phone is accepted", () => {
  const result = verifyTwilioWebhook({
    authToken: TOKEN, signature: sign(URL_WWW, params), candidateUrls: candidates, params, from: params.From, allowedNumbers: [ADMIN],
  });
  assert.deepEqual(result, { ok: true });
});

test("SMS reply: an unsigned or wrongly signed request is refused", () => {
  const base = { authToken: TOKEN, candidateUrls: candidates, params, from: params.From, allowedNumbers: [ADMIN] };
  assert.deepEqual(verifyTwilioWebhook({ ...base, signature: null }), { ok: false, reason: "missing-signature" });
  assert.deepEqual(verifyTwilioWebhook({ ...base, signature: "not-a-signature" }), { ok: false, reason: "bad-signature" });
  const signedWithOtherToken = Twilio.getExpectedTwilioSignature("some-other-token", URL_WWW, params);
  assert.deepEqual(verifyTwilioWebhook({ ...base, signature: signedWithOtherToken }), { ok: false, reason: "bad-signature" });
});

test("SMS reply: changing the message after signing is refused", () => {
  const tampered = { ...params, Body: "Something else entirely" };
  const result = verifyTwilioWebhook({
    authToken: TOKEN, signature: sign(URL_WWW, params), candidateUrls: candidates, params: tampered, from: tampered.From, allowedNumbers: [ADMIN],
  });
  assert.deepEqual(result, { ok: false, reason: "bad-signature" });
});

test("SMS reply: a correctly signed text from any other phone is refused", () => {
  const stranger = { ...params, From: "+13145550123" };
  const result = verifyTwilioWebhook({
    authToken: TOKEN, signature: sign(URL_WWW, stranger), candidateUrls: candidates, params: stranger, from: stranger.From, allowedNumbers: [ADMIN],
  });
  assert.deepEqual(result, { ok: false, reason: "sender-not-allowed" });
});

test("SMS reply: missing configuration refuses instead of trusting", () => {
  const signature = sign(URL_WWW, params);
  const base = { signature, candidateUrls: candidates, params, from: params.From };
  assert.deepEqual(verifyTwilioWebhook({ ...base, authToken: undefined, allowedNumbers: [ADMIN] }), { ok: false, reason: "not-configured" });
  assert.deepEqual(verifyTwilioWebhook({ ...base, authToken: TOKEN, allowedNumbers: [undefined, ""] }), { ok: false, reason: "not-configured" });
});

test("SMS reply: the admin number matches however it is formatted", () => {
  for (const configured of ["+16185550100", "16185550100", "6185550100", "(618) 555-0100", "+1 618-555-0100"]) {
    assert.equal(comparablePhone(configured), "6185550100");
    const result = verifyTwilioWebhook({
      authToken: TOKEN, signature: sign(URL_WWW, params), candidateUrls: candidates, params, from: params.From, allowedNumbers: [configured],
    });
    assert.deepEqual(result, { ok: true }, configured);
  }
});

test("SMS reply: www and apex spellings of the webhook address both verify", () => {
  const apex = "https://example.test/api/sms/reply";
  // Twilio configured with the apex address while the request arrives on www, and the reverse.
  const arrivingOnWww = twilioWebhookUrlCandidates({ requestUrl: "http://internal:3000/api/sms/reply", forwardedHost: "www.example.test", forwardedProto: "https" });
  const arrivingOnApex = twilioWebhookUrlCandidates({ requestUrl: "http://internal:3000/api/sms/reply", forwardedHost: "example.test", forwardedProto: "https" });
  for (const [signedUrl, offered] of [[apex, arrivingOnWww], [URL_WWW, arrivingOnApex], [URL_WWW, arrivingOnWww]] as const) {
    const result = verifyTwilioWebhook({
      authToken: TOKEN, signature: sign(signedUrl, params), candidateUrls: offered, params, from: params.From, allowedNumbers: [ADMIN],
    });
    assert.deepEqual(result, { ok: true }, signedUrl);
  }
  const explicit = twilioWebhookUrlCandidates({ explicitUrl: "https://hooks.example.test/custom?x=1", requestUrl: URL_WWW });
  assert.ok(explicit.includes("https://hooks.example.test/custom?x=1"));
});

test("both routes are wired to these checks before they touch ticker data", () => {
  const root = resolve(__dirname, "..");
  const poll = readFileSync(resolve(root, "app/api/cad/poll/route.ts"), "utf8");
  assert.match(poll, /isAuthorizedCadPoll\(/);
  assert.doesNotMatch(poll, /always trusted/);
  assert.ok(poll.indexOf("if (!isAuthorized(req))") < poll.indexOf("fetchUnreadDispatchEmails()"), "poll must authorize before reading mail");

  const reply = readFileSync(resolve(root, "app/api/sms/reply/route.ts"), "utf8");
  const gate = reply.indexOf("verifyTwilioWebhook({");
  assert.ok(gate > 0, "sms/reply must verify the webhook");
  assert.ok(gate < reply.indexOf("await getLatestUnrepliedSms()"), "sms/reply must verify before reading the pending call");
  assert.ok(gate < reply.indexOf("await updateCallNature("), "sms/reply must verify before changing a call");
});

// ── Route-level checks ─────────────────────────────────────────────────────
// These call the real route handlers in-process. No Gmail, Twilio or database
// credentials exist here, so an accepted request stops at the first outside
// call with an error, and a refused request must never get that far.
import { NextRequest } from "next/server";

const ORIGIN = "https://www.example.test";

test("route /api/cad/poll: strangers get 401; the scheduler's secret gets past the lock", async () => {
  process.env.CAD_POLL_SECRET = SECRET;
  for (const name of ["GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "GMAIL_REFRESH_TOKEN"]) delete process.env[name];
  const { GET, POST } = await import("../app/api/cad/poll/route");

  const refused = [
    new NextRequest(`${ORIGIN}/api/cad/poll`),
    new NextRequest(`${ORIGIN}/api/cad/poll`, { headers: { "x-vercel-cron-signature": "1" } }),
    new NextRequest(`${ORIGIN}/api/cad/poll?secret=wrong`),
    new NextRequest(`${ORIGIN}/api/cad/poll`, { headers: { authorization: "Bearer wrong" } }),
  ];
  for (const request of refused) {
    const response = await GET(request);
    assert.equal(response.status, 401, request.url);
    assert.deepEqual(await response.json(), { error: "Unauthorized" });
  }

  // Authorized callers reach the mailbox step, which fails here only because no mailbox is configured.
  const viaQuery = await GET(new NextRequest(`${ORIGIN}/api/cad/poll?secret=${SECRET}`));
  const viaBearer = await POST(new NextRequest(`${ORIGIN}/api/cad/poll`, { method: "POST", headers: { authorization: `Bearer ${SECRET}` } }));
  for (const response of [viaQuery, viaBearer]) {
    assert.notEqual(response.status, 401);
    assert.match(String((await response.json()).error ?? ""), /Gmail fetch failed/);
  }
});

test("route /api/sms/reply: a forged text never reaches the ticker; a genuine one passes the lock", async () => {
  process.env.TWILIO_AUTH_TOKEN = TOKEN;
  process.env.ADMIN_PHONE_NUMBER = ADMIN;
  delete process.env.TWILIO_SMS_REPLY_WEBHOOK_URL;
  delete process.env.DATABASE_URL;
  const { POST } = await import("../app/api/sms/reply/route");
  const url = `${ORIGIN}/api/sms/reply`;
  const send = (fields: Record<string, string>, signature?: string) =>
    POST(new NextRequest(url, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        host: "www.example.test",
        "x-forwarded-proto": "https",
        ...(signature ? { "x-twilio-signature": signature } : {}),
      },
      body: new URLSearchParams(fields).toString(),
    }));

  // Forged: no signature, even while claiming to be the admin phone. Completing without
  // an error proves the database was never touched (none is configured in this test).
  const forged = await send({ Body: "INJECTED TEXT", From: ADMIN });
  assert.equal(forged.status, 200);
  assert.match(await forged.text(), /could not be verified/);

  // Genuinely signed, but from another phone: silently ignored.
  const strangerFields = { Body: "INJECTED TEXT", From: "+13145550123" };
  const stranger = await send(strangerFields, Twilio.getExpectedTwilioSignature(TOKEN, url, strangerFields));
  assert.equal(stranger.status, 200);
  assert.doesNotMatch(await stranger.text(), /Updated|Message/);

  // Genuine admin reply: passes the lock and goes on to the database step.
  const adminFields = { Body: "SKIP", From: ADMIN };
  await assert.rejects(
    send(adminFields, Twilio.getExpectedTwilioSignature(TOKEN, url, adminFields)),
    "a verified reply should continue to the pending-call lookup",
  );
});
