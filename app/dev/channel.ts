import { verify } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import baseline from "./current.json";
import { checkBundledRelease, isReleaseUpdate } from "../../scripts/street-shift-clearance.mjs";

type Release = {
  id: string;
  created: number;
  seed: string;
  webHash: string;
  flight: string;
  game: string;
  exercises?: Record<string, string>;
};

const repo = "https://raw.githubusercontent.com/MillstadtEMS/millstadt-ems";
const hex = /^[a-f0-9]{64}$/;
function authenticate(envelope: typeof baseline, publicKey: Buffer): Release {
  if (typeof envelope.message !== "string" || envelope.message.length > 1200 ||
      typeof envelope.signature !== "string" || envelope.signature.length !== 88 ||
      !verify(null, Buffer.from(envelope.message), publicKey, Buffer.from(envelope.signature, "base64"))) {
    throw Error("Invalid DEV signature");
  }
  const build = JSON.parse(envelope.message);
  if (typeof build.id !== "string" || !/^[0-9a-f]{8}$/.test(build.id) ||
      !Number.isSafeInteger(build.created) || build.created < 0 ||
      ![build.seed, build.webHash, build.flight, build.game].every(v => typeof v === "string" && hex.test(v))) {
    throw Error("Invalid DEV release");
  }
  if (build.exercises !== undefined && (
    !build.exercises || Object.keys(build.exercises).sort().join(",") !== "bay,map,tour,turn" ||
    !Object.values(build.exercises).every(v => typeof v === "string" && hex.test(v))
  )) throw Error("Invalid DEV practice assets");
  return build;
}

// Only a manifest from the private game publisher may select a build. Both
// payloads have to belong to that same signed release. No remote code runs here.
export async function currentBuild() {
  const publicKey = await readFile(join(process.cwd(), "app/dev/signing-public.pem"));
  const local = authenticate(baseline, publicKey);
  checkBundledRelease(local);
  try {
    const response = await fetch(repo + "/street-shift-dev/app/dev/current.json?v=" + Math.floor(Date.now() / 10000), {
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(3000),
    });
    if (!response.ok || Number(response.headers.get("content-length")) > 2048) throw Error();
    const signed = await response.text();
    if (signed.length > 2048) throw Error();
    const envelope = JSON.parse(signed);
    const release = authenticate(envelope, publicKey);
    const updated = isReleaseUpdate({ ...baseline, release: local }, { ...envelope, release });
    const base = updated ? repo + "/dev-data-" + release.id + "/public/street-shift-dev" : "/street-shift-dev";
    return { release, base, backup: false };
  } catch {
    // The first integrated build is also shipped with the gate, so users can
    // keep flying if the channel itself is offline. Mark the fallback clearly.
    return { release: local, base: "/street-shift-dev", backup: true };
  }
}
