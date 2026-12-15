// Run with locally retrieved plain-text lists only. Never execute downloaded code.
import { readFileSync, writeFileSync } from "node:fs";
import { checkName } from "../lib/ems-arcade/names";
import { fingerprint, forbiddenPart, plain } from "../lib/ems-arcade/names/policy";

const files = process.argv.slice(2);
const verify = files[0] === "--verify";
if (verify) files.shift();
if (!files.length) throw Error("Pass the source lists. See docs/EMS_ARCADE_NAMES.md");
const keys = new Set<string>();
for (const path of files) {
  const lines = readFileSync(path, "utf8").split(/\r?\n/);
  for (let line of lines) {
    if (path.endsWith(".js")) {
      // Read the English list's individual quoted lines as data.
      const match = line.match(/^  ['"](.+)['"],?$/);
      if (!match) continue;
      line = match[1];
    }
    const key = plain(line).replace(/[^a-z]/g, "");
    if (key.length >= 2 && key.length <= 12) keys.add(key);
  }
}
const hashes = new Set([...keys].map(fingerprint));
if (hashes.size < 1000) throw Error("Incomplete sources");
let checks = 0;
for (const key of keys) {
  const variations = [key, key.toUpperCase(), key.split("").join("\u0301"), key.replace(/./g, "$&$&")];
  for (let i = 1; i < key.length; i++) variations.push(key.slice(0, i) + "-" + key.slice(i));
  for (const variation of variations) {
    if (!forbiddenPart(plain(variation), hashes)) throw Error("Blocked variant entered review");
    if (verify && checkName(variation).kind !== "drop") throw Error("Checker did not drop variant");
    checks++;
  }
}
console.log({words: keys.size, hashes: hashes.size, checks});
const dest = "lib/ems-arcade/names/blocked.json";
const payload = JSON.stringify([...hashes].sort(), null, 2) + "\n";
if (!verify) writeFileSync(dest, payload);
else if (readFileSync(dest, "utf8") !== payload) throw Error("Block hashes differ");
