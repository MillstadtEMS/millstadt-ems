import assert from "node:assert/strict";
import test from "node:test";
import { appendConfirmed, canSend, editThread, readThread } from "../components/lounge/messengerState";

const row = (num: number, conversationId = "alpha") => ({
  id: String(num), conversationId, createdAt: new Date(Date.UTC(2026, 0, 1) + num * 100).toISOString(),
});

test("a late attachment stays with its original thread and never replaces the recipient’s draft", () => {
  const empty = { draft: "", media: [] as string[], reply: "" };
  const a = editThread(new Map(), "alpha", empty, old => ({ ...old, draft: "Alpha only", reply: "a1" }));
  const b = editThread(a, "bravo", empty, old => ({ ...old, draft: "Bravo only" }));
  const attached = editThread(b, "alpha", empty, old => ({ ...old, media: ["test-audio"] }));
  assert.deepEqual(attached.get("bravo"), { draft: "Bravo only", media: [], reply: "" });
  assert.deepEqual(attached.get("alpha"), { draft: "Alpha only", media: ["test-audio"], reply: "a1" });
  assert.deepEqual(a.get("alpha")?.media, []);
  assert.equal(a.has("bravo"), false);
});

test("poll and acknowledgment arriving together do not duplicate or mix messages", () => {
  const history = [row(1), row(2)];
  assert.equal(appendConfirmed("alpha", history, row(2)), history);
  assert.equal(appendConfirmed("alpha", history, row(3, "bravo")), history);
  assert.deepEqual(appendConfirmed("alpha", history, row(3)), [...history, row(3)]);
});

test("keyboard and button share a guard while sending, recording or uploading", () => {
  assert.equal(canSend(" ", 0, false), false);
  assert.equal(canSend(" ", 1, false), true);
  assert.equal(canSend("draft", 0, false), true);
  assert.equal(canSend("draft", 1, true), false);
  assert.equal(canSend("draft", 0, true), false);
});

test("load past the oldest 500 messages without losing rows sharing a boundary timestamp", async () => {
  const rows = Array.from({ length: 1050 }, (_, i) => row(i));
  rows[500].createdAt = rows[499].createdAt;
  const calls: (string | undefined)[] = [];
  const thread = await readThread("alpha", async since => {
    calls.push(since);
    const messages = rows.filter(m => !since || m.createdAt > since).slice(0, 500);
    return { messages, readBy: { other: messages[messages.length - 1].createdAt } };
  });
  assert.equal(calls.length, 3);
  assert.equal(calls.filter(x => !x).length, 1);
  assert.deepEqual(thread.messages, rows);
  assert.equal(thread.readBy.other, rows[1049].createdAt);
});

test("reject wrong-thread data and stop if a server repeats a full history page", async () => {
  await assert.rejects(readThread("alpha", async () => ({ messages: [row(3, "bravo")] })), /Unexpected conversation/);
  const rows = Array.from({ length: 500 }, (_, i) => row(i));
  let count = 0;
  await assert.rejects(readThread("alpha", async () => {
    count++;
    return { messages: rows };
  }), /Incomplete thread history/);
  assert.equal(count, 2);
});
