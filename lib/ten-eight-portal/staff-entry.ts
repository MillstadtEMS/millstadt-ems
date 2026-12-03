import { protectResponse, sameOriginMutation } from "./policy";

const directoryUrl = "https://ten-eight-crew.vercel.app/field.json";
const setupUrl = "https://ten-eight-crew.vercel.app/join";
const fieldOrigin = /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.trycloudflare\.com$/;
const neutralError = "We couldn’t request a code. Try again in a moment.";
type Allowance = () => Promise<{ allowed: boolean; retryAfterSeconds: number }>;

function secure(response: Response, destination = "") {
  protectResponse(response);
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'" + (destination ? " " + destination : "") + "; frame-ancestors 'none'; base-uri 'none'");
  return response;
}

function page(request: Request, path: string, status = 200, message = "", destination = "") {
  const setup = path === "/teneight" || path === "/teneight/dispatch" ? "/teneight/join" : setupUrl;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Sign in · Ten-Eight by Kelari</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b1114;color:#f5f8f8;color-scheme:dark;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{width:min(100% - 40px,405px);margin:clamp(42px,14vh,132px) auto 48px}.wordmark{display:block;width:min(100%,300px);height:auto;margin:0 0 40px}h1{font-size:clamp(32px,6vw,42px);letter-spacing:-.04em;line-height:1.1;margin:0 0 28px}label{display:block;font-weight:600;margin-bottom:7px}input,button{font:inherit;width:100%;border-radius:8px;min-height:50px}input{background:#182226;color:#fff;border:1px solid #687a7d;padding:12px}button{background:#165dae;color:#fff;border:0;font-weight:700;margin-top:16px;cursor:pointer}button:hover{background:#206dbf}a{color:#9fc8ff;text-underline-offset:4px}footer{display:flex;gap:16px 24px;flex-wrap:wrap;border-top:1px solid #344145;margin-top:28px;padding-top:20px}[role=alert]{color:#ffd0c4;margin:12px 0 0}:focus-visible{outline:3px solid #98bffa;outline-offset:3px}
</style></head><body><main><img class="wordmark" src="/images/ten-eight-by-kelari-night.png" alt="Ten-Eight by Kelari" width="750" height="120"><h1>Sign in</h1>${message ? `<p role="alert">${message}</p><p><a href="${path}">Back to sign in</a></p>` : `<form method="post" action="${path}"><label for="email">Work email</label><input id="email" name="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" required><button type="submit">Email me a code</button></form>`}<footer><a href="${setup}">Set up an account</a>${destination ? `<a href="${destination}/${path.endsWith("/dispatch") ? "#settings/mock-dispatch" : "#command"}">Open existing session</a>` : ""}</footer></main></body></html>`;
  return secure(new Response(request.method === "HEAD" ? null : html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } }), destination);
}

async function boundedText(message: Request | Response, maximum: number) {
  const reader = message.body?.getReader();
  if (!reader) throw new Error("Missing request");
  const parts: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      length += value.length;
      if (length > maximum) {
        await reader.cancel();
        throw new Error("Request too large");
      }
      parts.push(value);
    }
    return Buffer.concat(parts).toString("utf8");
  } finally { reader.releaseLock(); }
}

async function currentField(fetcher: typeof fetch) {
  const response = await fetcher(directoryUrl,{redirect:"error",cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(3500)});
  if (response.status !== 200) throw new Error("Directory unavailable");
  const {origin} = JSON.parse(await boundedText(response,2048));
  if (typeof origin !== "string" || !fieldOrigin.test(origin) || new URL(origin).origin !== origin) throw new Error("Invalid origin");
  return origin as string;
}

export async function staffEntry(request: Request, dispatch: boolean, allowance: Allowance, fetcher: typeof fetch = fetch, mount: "/ten-eight" | "/teneight" = "/ten-eight") {
  const path = dispatch ? mount + "/dispatch" : mount;
  if (request.method === "GET" || request.method === "HEAD") {
    // Chrome applies the initial document's form-action policy to the final 303 destination.
    let destination = "";
    try {destination = await currentField(fetcher);} catch { /* POST will check again. */ }
    return page(request,path,200,"",destination);
  }
  if (request.method !== "POST") return secure(new Response(null, {status:405,headers:{Allow:"GET, HEAD, POST"}}));
  // A no-referrer form in Chrome and Safari can send an opaque Origin even to its own website.
  const originHeader = request.headers.get("origin");
  const opaqueSameOrigin = originHeader === "null" && request.headers.get("sec-fetch-site") === "same-origin";
  if (!opaqueSameOrigin && (!originHeader || !sameOriginMutation(request))) return page(request, path, 403, "Open this page again to sign in.");
  try {
    const rate = await allowance();
    if (!rate.allowed) {
      const response = page(request, path, 429, "Too many requests. Try again later.");
      response.headers.set("Retry-After", String(rate.retryAfterSeconds));
      return response;
    }
  } catch { return page(request, path, 503, neutralError); }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/x-www-form-urlencoded")
    return page(request, path, 415, "Enter your work email.");
  let email: string;
  try {
    const form = new URLSearchParams(await boundedText(request, 1024));
    const values = form.getAll("email");
    if (values.length !== 1 || Array.from(form.keys()).some(key=>key!=="email")) throw new Error("Invalid form");
    email = values[0].trim().toLowerCase();
    if (email.length > 254 || !/^[a-z0-9]+(?:[._-][a-z0-9]+)*@millstadtems\.org$/.test(email)) throw new Error("Invalid email");
  } catch { return page(request, path, 400, "Enter your Millstadt EMS work email."); }
  try {
    const options: RequestInit = {redirect:"error",cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"};
    const origin = await currentField(fetcher);
    const upstream = await fetcher(origin+"/api/v1/staff-sign-in/start", {
      ...options,method:"POST",signal:AbortSignal.timeout(5000),headers:{"Content-Type":"application/json",Origin:origin},
      body:JSON.stringify({email}),
    });
    if (upstream.status !== 202) throw new Error("Unavailable");
    const {challengeId,deliveryMode} = JSON.parse(await boundedText(upstream, 2048));
    if (deliveryMode !== "email") return page(request,path,503,"Verification email is temporarily unavailable. Try again in a few minutes.");
    if (typeof challengeId !== "string" || challengeId.length !== 43 || !/^[A-Za-z0-9_-]+$/.test(challengeId)) throw new Error("Invalid response");
    return secure(new Response(null,{status:303,headers:{Location:origin+"/#staff-verify/"+challengeId+"/"+(dispatch?"dispatch":"home")}}));
  } catch {return page(request,path,503,neutralError);}
}
