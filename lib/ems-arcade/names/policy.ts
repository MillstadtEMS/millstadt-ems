// Server code. A Node-only import makes attempted client bundling fail.
import { createHash } from "node:crypto";

import reserved from "./reserved.json";
const forbidden = new Set(reserved);

// Unlike a block, an approval must never hide added or missing letters.
export function approvedFingerprint(spelling: string) {
  return createHash("sha256").update(spelling).digest("base64url");
}

export function plain(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[ø]/g, "o").replace(/[ł]/g, "l").replace(/[đð]/g, "d")
    .replace(/ı/g, "i").replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/œ/g, "oe");
}

// Not a secret. The public repo contains fingerprints instead of offensive examples.
export function fingerprint(text: string) {
  const collapsed = text.replace(/(.)\1+/gu, "$1");
  return createHash("sha256").update(collapsed).digest("base64url");
}

export function forbiddenPart(key: string, hashes: ReadonlySet<string>) {
  const parts = key.split(/[-']/);
  const checks = parts.length === 1 ? parts : [parts.join(""), ...parts];
  return checks.some((part) => {
    const hash = fingerprint(part);
    return forbidden.has(hash) || hashes.has(hash);
  });
}
