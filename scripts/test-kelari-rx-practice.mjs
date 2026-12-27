// Run with node --import tsx --test scripts/test-kelari-rx-practice.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { practiceRegister } from "../lib/lounge/kelari-rx/register.ts";

const named = {
  id: "staff-1", username: "user-1", firstName: "Sample", lastName: "Employee",
  isActive: true, mustChangePassword: false, isAdmin: false,
};

test("Signed-out requests return only to the practice register after Lounge sign-in", async () => {
  const response = practiceRegister(null);
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("Location"), "/lounge/login?next=%2Flounge%2Fkelari-rx");
  assert.match(response.headers.get("Cache-Control"), /no-store/);
  assert.equal(await response.text(), "");
});

test("Inactive, unnamed and incomplete profiles cannot load a practice box", async () => {
  for (const changes of [{ isActive: false }, { username: "" }, { id: "" }, { firstName: " " },
    { lastName: "" }, { mustChangePassword: true }]) {
    const response = practiceRegister({ ...named, ...changes });
    assert.equal(response.status, 403);
    assert.doesNotMatch(await response.text(), /Test Narc|<script/);
  }
});

test("A named employee gets a private standalone page with matching CSP hashes and no connection", async () => {
  const response = practiceRegister(named);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Cache-Control"), /no-store/);
  assert.equal(response.headers.get("X-Frame-Options"), "DENY");
  const html = await response.text();
  assert.match(html, /Practice only/);
  assert.doesNotMatch(html, /staff-1|user-1|Sample|<iframe|\b(?:src|href)=|fetch\(|sendBeacon|XMLHttpRequest|localStorage|sessionStorage|indexedDB|document\.cookie/);
  const csp = response.headers.get("Content-Security-Policy");
  const embedded = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)[1];
  assert.equal(csp, embedded + "; frame-ancestors 'none'");
  assert.ok(html.indexOf(embedded) < html.indexOf("<style>"));
  for (const key of ["default-src", "connect-src", "form-action", "frame-ancestors", "base-uri"]) {
    assert.ok(csp.includes(key + " 'none'"));
  }
  for (const [tag, pattern] of [["style", /<style>([\s\S]*?)<\/style>/], ["script", /<script type="module">([\s\S]*?)<\/script>/]]) {
    const bytes = html.match(pattern)[1];
    const digest = createHash("sha256").update(bytes).digest("base64");
    assert.ok(csp.includes(tag + "-src 'sha256-" + digest + "'"));
  }
});

test("Simulated counts, witness and custody all reset without storing changes", async () => {
  const html = await practiceRegister(named).text();
  const js = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const { newPracticeBox } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
  const box = newPracticeBox();
  assert.match(box.count([3, 3, 2]), /Discrepancy/);
  assert.throws(() => box.transfer(true), /matching/);
  assert.match(box.count([4, 3, 2]), /verified/);
  box.transfer(true);
  assert.equal(box.holder, "Test Medic B");
  assert.throws(() => box.use(0, 7, false), /witness/);
  assert.match(box.use(0, 7, true), /Test Narc 1.*wasted 3/);
  assert.deepEqual(box.stock, [3, 3, 2]);
  assert.deepEqual(newPracticeBox().stock, [4, 3, 2]);
});
