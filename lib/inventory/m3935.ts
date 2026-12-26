import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { currentEmployee, LOUNGE_COOKIE_NAME, type LoungeEmployee } from "@/lib/lounge/auth";
import { sql } from "@/lib/neon";
import { sameOriginMutation } from "@/lib/ten-eight-portal/policy";
import { inspectionReferences } from "./seed-state";
import { siteRelease, type Query, type Release } from "./m3935-host";
import { applyLayout } from "./m3935-layout";
import { count, assetType, type Item } from "./m3935-files";

type Employee = Pick<LoungeEmployee, "id"|"username"|"isActive"|"isAdmin"|"mustChangePassword"|"firstName"|"lastName">;
export function namedEmployee(e: Employee | null): e is Employee {
  return !!(e?.isActive && !e.mustChangePassword && e.id.trim() && e.username.trim() &&
    e.firstName.trim() && e.lastName.trim());
}

type Entry = {actual: number|null; par: number|null; check: string; note: string};
type Entries = Record<string, Entry>;
type Dependencies = {
  identify: () => Promise<{ employee: Employee|null; login: string }>;
  database: () => Query;
  release?: () => Release | Promise<Release>;
};
const runtime: Dependencies = {
  async identify() {
    const employee = await currentEmployee();
    const login = (await cookies()).get(LOUNGE_COOKIE_NAME)?.value ?? "";
    return {employee, login};
  },
  database: () => sql(),
};

class Rejected extends Error {
  constructor(readonly status: number, code: string) { super(code); }
}
const headers = {
  "Cache-Control": "private, no-store", "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY", "Vary":"Cookie",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};
const respond = (payload: unknown, status = 200) => Response.json(payload,{status, headers});
const fields = (value: unknown, keys: string[]): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).every(k => keys.includes(k));

function observations(raw: unknown, catalog: Map<string,Item>, submit: boolean): Entries {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || Object.keys(raw).length > catalog.size)
    throw new Rejected(400, "invalid_rows");
  const entries: Entries = Object.create(null);
  let any = false;
  for (const [key, input] of Object.entries(raw)) {
    const item = catalog.get(key);
    if (!item || !fields(input,["actual","par","check","note"])) throw new Rejected(400,"invalid_line");
    const {actual = null, par = null, check = "", note = ""} = input;
    if (!(actual === null || count(actual)) || !(par === null || count(par)) ||
        typeof check !== "string" || !["","Pass","Fail"].includes(check) ||
        typeof note !== "string" || note.length > 500 ||
        [...note].some(ch => ch.charCodeAt(0) === 127 || (ch.charCodeAt(0) < 32 && !"\r\n\t".includes(ch))))
      throw new Rejected(400,"invalid_value");
    if (item.type === "check" ? actual !== null || par !== null : check !== "" || (par !== null && item.par !== null && item.hold !== true))
      throw new Rejected(400,"line_type");
    entries[key] = {actual,par,check,note};
    if (actual !== null || check) any = true;
  }
  if (submit && !any) throw new Rejected(400,"empty_check");
  return entries;
}

async function bodyOf(request: Request) {
  const limit = 4 * 1024 * 1024;
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) throw new Rejected(415,"json_only");
  if (!request.body) throw new Rejected(400,"invalid_request");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    if ((length += part.value.length) > limit) { await reader.cancel(); throw new Rejected(413,"too_large"); }
    chunks.push(part.value);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown; }
  catch { throw new Rejected(400,"invalid_request"); }
}

export async function checklist(request: Request, resource: string, deps: Dependencies = runtime) {
  try {
    const writing = request.method === "POST";
    const site = request.headers.get("sec-fetch-site");
    if ((writing && !request.headers.get("origin")) ||
        ((writing || request.headers.has("origin")) && !sameOriginMutation(request)) ||
        (site && site !== "same-origin" && site !== "none")) throw new Rejected(403,"origin_denied");
    const url = new URL(request.url);
    if (url.search && (writing || resource !== "reviews")) throw new Rejected(400,"invalid_query");
    const {employee: user, login} = await deps.identify();
    if (!namedEmployee(user) || !login) throw new Rejected(403,"crew_required");
    const release = deps.release ? await deps.release() : await siteRelease(deps.database(), resource);
    const {version,hash,catalog} = release;
    if (request.method === "GET") {
      if (resource === "locator") {
        if (!release.viewerAvailable || !release.inspectionGuide) throw new Rejected(404,"viewer_unavailable");
        return respond(inspectionReferences());
      }
      const source = await release.asset(resource);
      if (source) {
        const b = applyLayout(resource, source);
        // Chunks avoid buffering a second copy of the original PNG in a server response.
        let offset = 0;
        const stream = new ReadableStream<Uint8Array>({
          pull(controller) {
            if (offset >= b.length) { controller.close(); return; }
            controller.enqueue(b.subarray(offset, offset + 65536));
            offset += 65536;
          },
        });
        return new Response(stream, {headers: {...headers, "Content-Type":assetType(resource,b)}});
      }
      if (resource === "reviews") {
        if (!user.isAdmin) throw new Rejected(403,"review_denied");
        const before = Number(url.searchParams.get("before") ?? Number.MAX_SAFE_INTEGER);
        if ((url.search && !/^\?before=[1-9]\d{0,15}$/.test(url.search)) || !Number.isSafeInteger(before))
          throw new Rejected(400,"invalid_cursor");
        const db = deps.database();
        const records = await db`SELECT event_id, employee_name AS employee, version, revision,
           observations AS rows, saved_at AS "submittedAt" FROM lounge_m3935_history
           WHERE action = 'submit' AND event_id < ${before} ORDER BY event_id DESC LIMIT 11`;
        return respond({reviews: records.slice(0,10).map(r => ({
          employee:r.employee, version:r.version, revision:r.revision, rows:r.rows, submittedAt:r.submittedAt,
        })), nextBefore:records.length > 10 ? Number(records[9].event_id) : null});
      }
      if (resource !== "session") throw new Rejected(404,"not_found");
    } else if (!writing || !["draft","submit","start"].includes(resource)) throw new Rejected(404,"not_found");

    // A tab opened under a previous employee or login can never write under this one.
    const scope = createHmac("sha256",login).update(JSON.stringify(["M3935",user.id,hash])).digest("hex");
    if (writing && request.headers.get("x-m3935-scope") !== scope) throw new Rejected(403,"session_changed");
    const body = writing ? await bodyOf(request) : null;
    const db = deps.database();
    const [stored] = await db`SELECT t.digest, h.revision, h.action, h.observations, h.saved_at
      FROM lounge_m3935_templates t LEFT JOIN lounge_m3935_history h
      ON h.version = t.version AND h.employee_id = ${user.id}
      WHERE t.version = ${version} ORDER BY h.revision DESC LIMIT 1`;
    if (stored && stored.digest !== hash) throw new Rejected(409,"release_changed");
    const revision = Number(stored?.revision ?? 0);
    const submitted = stored?.action === "submit";
    const employee = (user.firstName + " " + user.lastName).trim();
    const base = {version,employee,scope,canReview:user.isAdmin};
    if (!writing) return respond({...base, revision, rows:stored?.observations ?? {},
      updatedAt:stored?.saved_at ?? null, submittedAt:submitted ? stored.saved_at : null});
    if (!fields(body,resource === "start" ? ["revision","version"] : ["revision","version","rows"]) ||
        !Number.isSafeInteger(body.revision) || typeof body.version !== "string")
      throw new Rejected(400,"invalid_request");
    if (body.version !== version || body.revision !== revision) throw new Rejected(409,"version_conflict");
    if ((resource === "start") !== submitted) throw new Rejected(409,"wrong_state");
    const rows = resource === "start" ? {} : observations(body.rows,catalog,resource === "submit");
    if (!stored) {
      await db`INSERT INTO lounge_m3935_templates(version,digest,template)
        VALUES(${version},${hash},${release.template.toString("utf8")}::jsonb)
        ON CONFLICT (version) DO NOTHING`;
    }
    // The only write is an append. An existing revision cannot be overwritten or restarted in place.
    // The unique constraint waits on concurrent inserts and lets exactly one tab win.
    const [saved] = await db`INSERT INTO lounge_m3935_history
      (employee_id,employee_name,version,digest,revision,action,observations)
      SELECT e.id,${employee},t.version,t.digest,${revision+1},${resource},${JSON.stringify(rows)}::jsonb
      FROM lounge_employees e CROSS JOIN lounge_m3935_templates t
      WHERE e.id = ${user.id} AND e.is_active AND NOT e.must_change_password
        AND t.version = ${version} AND t.digest = ${hash}
      ON CONFLICT (employee_id,version,revision) DO NOTHING RETURNING saved_at`;
    if (!saved) throw new Rejected(409,"version_conflict");
    return respond({...base,revision:revision+1,rows,updatedAt:saved.saved_at,
      submittedAt:resource === "submit" ? saved.saved_at : null});
  } catch (err) {
    return err instanceof Rejected ? respond({error:err.message},err.status) : respond({error:"checklist_unavailable"},503);
  }
}
