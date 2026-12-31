import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const expectedFileHashes = {
  "lib/lounge/ticker-access.ts":
    "63dbc54163dd21cacc1c16f3f21cd94aea30cbc97b7d73f35120c71cac280bf1",
  "lib/cad/monthly-releases.ts":
    "72c40f114ea62a62117bae94f1d1a68e1409326bad0671e02a96177dc10a096c",
  "app/api/admin/calls/monthly/route.ts":
    "b466a4753b7708c8fc9a719bb7e042f18737d97a5b4102c04f3a60b700d8cf36",
  "app/api/cad/monthly/route.ts":
    "8f2ac8c8060adb47f4d753b86cc0bbd0b53167f0efc444c5dbda249777c5e7b4",

  // 2027 nightly county mode. Protect the nightly writer, editor access and release boundary.
  "lib/cad/closeout-store.ts":
    "b6c8a90ad12269d9a5ae7164c847b674a33742449bcfbfbcf328d33b3c49d2ed",
  "lib/cad/closeout-sync.ts":
    "2e872a8a7bfe713b9cd6c52b97230011aaa2c669fa64e5b7f044bedb4230f6a2",
  "lib/cad/county-closeout.ts":
    "e7481552fac6884cebbc317d9a9147f0a8e07baf8242560540415fbeee2f122e",
  "lib/cad/ticker-calendar.ts":
    "37ee4c84b0a743b148c8bbbed8de40edb59df9b9758b40ac3a2d72ee0342142b",

  "app/api/cad/poll/route.ts":
    "ab67c8fa0f21c6959d9b10bd7c6edbbe4c94fa21ae74adc59a90b48a231431f8",
  "components/cad/CallTicker.tsx":
    "38d162eda88b7625dced44a6643deec8ef75011e4ea2d05bef08beb0163ad082",
};

const expectedFinancialHashes = [
  // The single branded financial link published in ca9f5a6.
  "b13a518e404567bbdd1d23c414de2d150751b0762b48b28efe9e100774c18ef8",
];
const expectedNavHash =
  "9ea8eeda7eca6c5a3aa03bf2f201d5db0b440b1209bbad2d87b0ed17db1c138c";

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function fail(message) {
  console.error(`PROTECTED AREA FAILURE: ${message}`);
  process.exitCode = 1;
}

for (const [relativePath, expectedHash] of Object.entries(expectedFileHashes)) {
  const contents = await readFile(resolve(root, relativePath), "utf8");
  const actualHash = sha256(contents);
  if (actualHash !== expectedHash) {
    fail(`${relativePath} changed (expected ${expectedHash}, received ${actualHash}).`);
  }
}

const ticker = await readFile(resolve(root, "components/cad/CallTicker.tsx"), "utf8");
if (!ticker.includes("const ACTIVE_MINUTES = 120;")) {
  fail("CallTicker no longer preserves ACTIVE_MINUTES = 120.");
}

const homepage = await readFile(resolve(root, "app/page.tsx"), "utf8");
const financialBlocks = [
  ...homepage.matchAll(
    /<Link\s+href="\/financials-information-hub"[\s\S]*?<\/Link>/g,
  ),
].map((match) => match[0]);

if (financialBlocks.length !== expectedFinancialHashes.length) {
  fail(
    `Expected ${expectedFinancialHashes.length} homepage Financial & Information Transparency entries; found ${financialBlocks.length}.`,
  );
} else {
  financialBlocks.forEach((block, index) => {
    const actualHash = sha256(block);
    if (actualHash !== expectedFinancialHashes[index]) {
      fail(`Homepage Financial & Information Transparency entry ${index + 1} changed.`);
    }
  });
}

const nav = await readFile(resolve(root, "components/Nav.tsx"), "utf8");
const navEntry = nav.match(
  /\{ href: "\/financials-information-hub", label: "Financial & Information Transparency" \}/,
)?.[0];

if (!navEntry || sha256(navEntry) !== expectedNavHash) {
  fail("Navigation Financial & Information Transparency entry changed.");
}

if (!process.exitCode) {
  console.log("Elite protected-area invariants verified.");
}
