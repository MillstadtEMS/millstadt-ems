/**
 * Scheduled county closeouts from January 2027. The existing external scheduler
 * and the authenticated nightly backup share the same Central date cursor.
 */
import { hasValidBearerSecret } from "@/lib/security/operational";
import { closeoutMode } from "@/lib/cad/ticker-calendar";
import { syncNightly } from "@/lib/cad/closeout-sync";
import { NextRequest, NextResponse } from "next/server";
import { fetchUnreadDispatchEmails, markAsRead } from "@/lib/cad/gmail";
import { parseDispatchEmail, isCloseoutEmail, isStatusUpdateEmail, parseCloseoutEmail } from "@/lib/cad/parser";
import { isDuplicate, saveCall, saveFailedParse, markCallComplete, isEventNumberDuplicate } from "@/lib/cad/db";
import { transcribeAudio, extractNatureFromTranscript } from "@/lib/cad/whisper";
import { sendSms, shouldSendNatureSms } from "@/lib/sms";
import { createSmsPending } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  return handlePoll(req);
}
export async function POST(req: NextRequest) {
  return handlePoll(req);
}

async function handlePoll(req: NextRequest): Promise<NextResponse> {
  const scheduled = hasValidBearerSecret(req.headers.get("authorization"), process.env.CRON_SECRET);
  if (!scheduled && !isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (closeoutMode(Date.now())) {
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
      return NextResponse.json({ error: "Nightly imports run in production only" }, { status: 403 });
    }
    try {
      return NextResponse.json({ ok: true, mode: "nightly", ...await syncNightly() });
    } catch {
      // Do not return or log Gmail payloads, credentials or incident details.
      console.error("County ticker import incomplete. Cursor retained for retry.");
      return NextResponse.json({ error: "Nightly closeout import incomplete" }, { status: 503 });
    }
  }
  if (scheduled) return NextResponse.json({ ok: true, mode: "scheduled", processed: 0 });

  // Preserve the pre-2027 path for the remainder of the current year only.
  const results = {
    processed: 0,
    duplicates: 0,
    failed: 0,
    errors: [] as string[],
  };

  try {
    // ── Fetch unread emails ────────────────────────────────────────────────
    const emails = await fetchUnreadDispatchEmails();

    for (const email of emails) {
      if (closeoutMode(Date.now())) break;
      try {
        // ── Deduplication ────────────────────────────────────────────────
        if (await isDuplicate(email.id)) {
          results.duplicates++;
          await markAsRead(email.id).catch(() => {});
          continue;
        }

        // ── Status update (Enroute, On Scene, etc.) — skip, not a new call ──
        if (isStatusUpdateEmail(email.subject, email.body)) {
          await markAsRead(email.id);
          continue;
        }

        // ── cencom (omnigo) emails: ONLY process closeouts ────────────────
        // cencom sends both 911 dispatch notifications AND closeouts.
        // We only want the EMS CAD email (from cfmsg) for new calls —
        // cencom 911 notifications double-count the same incident.
        if (email.from.includes("cencom") || email.from.includes("omnigo")) {
          if (!isCloseoutEmail(email.subject, email.body)) {
            // Not a closeout — skip the cencom 911 notification entirely
            await markAsRead(email.id);
            continue;
          }
        }

        // ── Closeout email ────────────────────────────────────────────────
        if (isCloseoutEmail(email.subject, email.body)) {
          const closeout = parseCloseoutEmail(email.subject, email.body);
          if (closeout) {
            await markCallComplete(
              closeout.closedAt,
              closeout.eventNumber,
              closeout.dispatchDate ?? undefined,
              closeout.dispatchTime ?? undefined,
            );
            results.processed++;
          } else {
            results.failed++;
          }
          await markAsRead(email.id);
          continue;
        }

        // ── Whisper: transcribe audio pager tone if present ──────────────
        let audioNature: string | null = null;
        if (email.audioAttachment) {
          const transcript = await transcribeAudio(
            email.audioAttachment.data,
            email.audioAttachment.mimeType,
            email.audioAttachment.filename,
          );
          if (transcript) {
            audioNature = extractNatureFromTranscript(transcript);
          }
        }

        // ── Parse dispatch email ─────────────────────────────────────────
        const parsed = parseDispatchEmail(email.subject, email.body, email.received);

        if (parsed.status === "failed") {
          await saveFailedParse({
            gmailMessageId: email.id,
            subject: email.subject,
            receivedAt: email.received.toISOString(),
            errorMessage: parsed.reason,
            // Store only first 300 chars for debug — never expose publicly
            rawSnippet: email.body.slice(0, 300),
          });
          results.failed++;
        } else {
          // Skip if this event number is already saved (duplicate from paired cfmsg emails)
          // Note: we do NOT skip Enroute emails — they carry the event number needed for closeout matching
          if (parsed.eventNumber && await isEventNumberDuplicate(parsed.eventNumber)) {
            results.duplicates++;
            await markAsRead(email.id);
            continue;
          }

          const finalNature = audioNature ?? parsed.dispatchNature;
          const savedCall = await saveCall({
            gmailMessageId:   email.id,
            eventNumber:      parsed.eventNumber,
            dispatchDatetime: parsed.dispatchDatetime,
            dispatchDate:     parsed.dispatchDate,
            dispatchTime:     parsed.dispatchTime,
            dispatchNature:   finalNature,
            sourceYear:       parsed.sourceYear,
            parseStatus:      parsed.status,
            completedAt:      null,
          });
          results.processed++;

          // SMS: ask admin for chief complaint on Medical First Responder calls
          if (shouldSendNatureSms(finalNature)) {
            const smsBody = `New call: ${finalNature}\nWould you like to add the chief complaint? Reply with the complaint (e.g. "Chest Pain"), or reply SKIP to leave as-is.`;
            const sent = await sendSms(smsBody).catch(() => false);
            if (sent) {
              await createSmsPending(savedCall.id, finalNature).catch(() => {});
            }
          }
        }

        // ── Mark as read ─────────────────────────────────────────────────
        await markAsRead(email.id);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        results.errors.push(`Message ${email.id}: ${msg}`);
        results.failed++;
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: `Gmail fetch failed: ${msg}` }, { status: 500 });
  }

  return NextResponse.json({ ok: true, ...results });
}

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CAD_POLL_SECRET;
  if (!secret) return false; // refuse if secret not set

  if (hasValidBearerSecret(req.headers.get("authorization"), secret)) return true;

  // Query parameter auth (for cron-job.org which supports URL params)
  const qsSecret = req.nextUrl.searchParams.get("secret");
  return qsSecret === secret;
}
