import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { namedEmployee } from "@/lib/inventory/m3935";

const headers = {
  "Cache-Control": "private, no-store",
  "Vary": "Cookie",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};
const digest = (text: string) => "'sha256-" + createHash("sha256").update(text).digest("base64") + "'";

export function practiceRegister(employee: Parameters<typeof namedEmployee>[0]) {
  if (!employee) {
    return new Response(null, {
      status: 307,
      headers: { ...headers, Location: "/lounge/login?next=%2Flounge%2Fkelari-rx" },
    });
  }
  if (!namedEmployee(employee)) {
    return new Response("Sign in with your individual Millstadt EMS employee account to open Kelari RX practice.", {
      status: 403, headers,
    });
  }

  // Serve one self-contained document. No site scripts, remote resources or ledger access.
  const html = readFileSync(join(process.cwd(), "lib/lounge/kelari-rx/rx-practice.html"), "utf8");
  const css = readFileSync(join(process.cwd(), "lib/lounge/kelari-rx/rx-practice.css"), "utf8").replaceAll("\r\n", "\n");
  const js = readFileSync(join(process.cwd(), "lib/lounge/kelari-rx/rx-practice.js"), "utf8").replaceAll("\r\n", "\n");
  const policy = [
    "default-src 'none'", "connect-src 'none'", "form-action 'none'", "base-uri 'none'",
    "script-src " + digest(js), "style-src " + digest(css),
  ].join("; ");
  // The site proxy sets the HTTP policy for all Lounge pages. Enforce this
  // document's narrower rules in the browser as well, before any style or script.
  const page = html
    .replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + policy + '"><meta name="referrer" content="no-referrer">')
    .replace('<link rel="stylesheet" href="./rx-practice.css">', () => '<style>' + css + '</style>')
    .replace('<script type="module" src="./rx-practice.js"></script>', () => '<script type="module">' + js + '</script>');
  return new Response(page, {
    headers: {
      ...headers,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": policy + "; frame-ancestors 'none'",
    },
  });
}
