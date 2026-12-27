// Run with node --import tsx --test scripts/test-m3935-entry.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { walkthroughEntry } from "../app/lounge/m3935/entry.tsx";

const crew = {
  id: "employee-1", username: "example", firstName: "Sample", lastName: "Crew",
  isActive: true, isAdmin: false, mustChangePassword: false,
};
const viewer = "/inventory/m3935/viewer/index.html";
const denyRead = async () => assert.fail("Checked the private bundle before employee verification");

test("Signed-out requests return through Lounge login to the fixed internal page", async () => {
  await assert.rejects(walkthroughEntry(null, denyRead), error =>
    error.digest?.includes(";/lounge/login?next=%2Flounge%2Fm3935;"));
});

test("Incomplete and inactive accounts cannot discover viewer availability", async () => {
  for (const changes of [{ username: " " }, { firstName: "" }, { lastName: "" },
    { id: "" }, { isActive: false }, { mustChangePassword: true }]) {
    const html = renderToStaticMarkup(await walkthroughEntry({ ...crew, ...changes }, denyRead));
    assert.match(html, /individual employee account/);
    assert.ok(!html.includes(viewer));
  }
});

test("A missing viewer provides a retry and never opens the checklist instead", async () => {
  const html = renderToStaticMarkup(await walkthroughEntry(crew, async () => ({ viewer: false })));
  assert.match(html, /viewer installation/);
  assert.match(html, /href="\/lounge\/m3935"/);
  assert.ok(!html.includes("/inventory/m3935/"));
});

test("A named employee gets a same-origin viewer link without credentials or query strings", async () => {
  const html = renderToStaticMarkup(await walkthroughEntry(crew, async () => ({ viewer: true })));
  assert.deepEqual([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [viewer, "/lounge"]);
  assert.doesNotMatch(html, /employee-1|example|Sample|<iframe|<form/);
});
