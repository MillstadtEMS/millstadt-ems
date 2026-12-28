// Select the static Rescue page from this website build only. A newer DEV
// channel or leftover HTML on disk cannot switch the live game's route.
import { createHash, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { checkBundledRelease } from "./street-shift-clearance.mjs";

const digest = (bytes, format = "hex") => createHash("sha256").update(bytes).digest(format);

export function packagedRescueReady(root = process.cwd()) {
  try {
    const { message, signature } = JSON.parse(readFileSync(join(root, "app/dev/current.json"), "utf8"));
    if (typeof message !== "string" || message.length > 1200 ||
        typeof signature !== "string" || signature.length !== 88 ||
        !verify(null, Buffer.from(message), readFileSync(join(root, "app/dev/signing-public.pem")),
          Buffer.from(signature, "base64"))) return false;
    const release = JSON.parse(message);
    if (!release.workerHash) return false; // The original release did not sign its worker.
    checkBundledRelease(release);
    const worker = readFileSync(join(root, "public/games/street-shift/street-shift-sw.js"));
    if (digest(worker) !== release.workerHash) return false;
    const declarations = [...worker.toString().matchAll(/^const integrity=(\{[^\r\n]*\});$/gm)];
    if (declarations.length !== 1) return false;
    const pins = JSON.parse(declarations[0][1]);
    const index = readFileSync(join(root, "public/games/street-shift/index.html"));
    return digest(index) === release.webHash &&
      pins["index.html"] === "sha256-" + digest(index, "base64") &&
      pins["rescue-shift.html"] === "sha256-" + digest(readFileSync(join(root, "public/games/street-shift/rescue-shift.html")), "base64");
  } catch {
    // Preserve the existing Rescue route on missing or mismatched packages.
    return false;
  }
}
