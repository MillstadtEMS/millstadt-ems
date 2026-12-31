import { google, type gmail_v1 } from "googleapis";
import { randomUUID } from "node:crypto";
import { sql } from "@/lib/neon";
import { getOAuthClient } from "./gmail";
import { countyCloseout, nightlyCutoff, type CountyCall } from "./county-closeout";
import { CLOSEOUTS_FROM } from "./ticker-calendar";
import { storeCloseout } from "./closeout-store";
import { ensureCadStructuredSchema } from "./structured";

const KEY = "county_closeout_nightly_v1";
const DAY = 86_400_000;
const MAILBOX = "millstadtcad@gmail.com";

function reportHtml(part?: gmail_v1.Schema$MessagePart): string {
  if (!part || part.filename) return "";
  if (part.mimeType === "text/html" && part.body?.data)
    return Buffer.from(part.body.data, "base64url").toString("utf8");
  for (const child of part.parts ?? []) {
    const html = reportHtml(child);
    if (html) return html;
  }
  return "";
}

export function readCountyMessage(mail: gmail_v1.Schema$Message, cutoff: number) {
  const header = (key: string) => mail.payload?.headers?.find(h => h.name?.toLowerCase() === key)?.value?.trim() ?? "";
  const auth = header("authentication-results");
  const sender = header("from").match(/<([^<>]+)>$/)?.[1] ?? header("from");
  const received = Number(mail.internalDate);
  if (sender.toLowerCase() !== "cencom@omnigo.com" || !/^mx\.google\.com;/i.test(auth)
    || !/\bdmarc=pass\b[^;]*\bheader\.from=omnigo\.com(?:[;\s]|$)/i.test(auth)
    || !Number.isFinite(received) || received < CLOSEOUTS_FROM || received >= cutoff)
    return { skip: true } as const;
  const parsed = countyCloseout(header("subject"), reportHtml(mail.payload), received, CLOSEOUTS_FROM);
  if ("call" in parsed && (parsed.call.openedAt < CLOSEOUTS_FROM || parsed.call.closedAt >= cutoff))
    return { skip: true } as const;
  return parsed;
}

async function* countyMessages(start: number, cutoff: number) {
  // Read-only. The station, staff and other mailbox consumers can read messages first.
  const api = google.gmail({ version: "v1", auth: getOAuthClient() }).users.messages;
  const q = `from:cencom@omnigo.com subject:"Event Closeout" after:${Math.floor(start / 1000) - 1} before:${Math.floor(cutoff / 1000)}`;
  let pageToken: string | undefined;
  do {
    const page = await api.list({ userId: MAILBOX, q, pageToken, maxResults: 100, includeSpamTrash: false }, { timeout: 10000 });
    for (const item of page.data.messages ?? []) {
      if (!item.id) throw Error("Missing message identifier");
      const { data } = await api.get({ userId: MAILBOX, id: item.id, format: "full" }, { timeout: 10000 });
      if (data.id !== item.id || !data.payload) throw Error("Incomplete mail response");
      yield data;
    }
    pageToken = page.data.nextPageToken ?? undefined;
  } while (pageToken);
}

export async function syncNightly(now = Date.now(), messages = countyMessages, db = sql()) {
  const cutoff = nightlyCutoff(now);
  const counts = { processed: 0, duplicates: 0, failed: 0, reviewed: 0, ignored: 0 };
  // Never inspect 2026 mail. The first eligible day ends January 2 at midnight Central.
  if (cutoff <= CLOSEOUTS_FROM) return counts;
  // A single expiring claim covers retries, the existing minute timer, and the daily cron.
  // Advance the cursor only after the whole inbox window succeeds.
  const token = randomUUID();
  const claim = await db`
    INSERT INTO cad_settings (key,value,updated_at)
    VALUES (${KEY}, ${JSON.stringify({ token, through: CLOSEOUTS_FROM })}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET
      value = cad_settings.value || jsonb_build_object('token',${token}::text), updated_at = now()
    WHERE (cad_settings.value->>'through')::bigint < ${cutoff}
      AND (NOT (cad_settings.value ? 'token') OR cad_settings.updated_at < now() - interval '5 minutes')
    RETURNING (value->>'through')::bigint AS last`;
  if (!claim.length) return counts;
  await ensureCadStructuredSchema();
  const start = Math.max(CLOSEOUTS_FROM, Number(claim[0].last) - 2 * DAY);
  const reports = new Map<string, { id: string; call: CountyCall; received: number }>();
  async function review(id: string, received: number, reason: string) {
    // No email body, subject, address, or narrative is stored for these holds.
    const held = await db`INSERT INTO cad_failed
      (id,gmail_message_id,subject,received_at,error_message,raw_snippet)
      VALUES (${randomUUID()},${id},'County closeout',${new Date(received).toISOString()},${reason},'')
      ON CONFLICT (gmail_message_id) DO NOTHING RETURNING id`;
    counts.reviewed += held.length;
  }
  for await (const mail of messages(start, cutoff)) {
    const id = mail.id;
    if (!id) throw Error("Missing mail id");
    const received = Number(mail.internalDate);
    const decision = readCountyMessage(mail, cutoff);
    if ("skip" in decision) { counts.ignored++; continue; }
    if ("review" in decision) { await review(id, received, decision.review); continue; }
    const { call } = decision;
    const prior = reports.get(call.eventNumber);
    if (prior) counts.duplicates++;
    if (!prior || prior.call.closedAt < call.closedAt) reports.set(call.eventNumber, { id, call, received });
  }
  for (const { call, id, received } of reports.values()) {
    const outcome = await storeCloseout(call, id, db);
    if (outcome === "review") await review(id, received, "Possible existing manual entry");
    else if (outcome === "duplicate") counts.duplicates++;
    else counts.processed++;
  }
  const result = await db`UPDATE cad_settings SET value=${JSON.stringify({ through: cutoff, ...counts })}::jsonb, updated_at=now()
    WHERE key=${KEY} AND value->>'token'=${token} RETURNING key`;
  if (!result.length) throw Error("Nightly window changed");
  return counts;
}
