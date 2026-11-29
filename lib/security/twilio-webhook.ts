/**
 * Verification for inbound Twilio webhooks (/api/sms/reply).
 *
 * A request is accepted only when (a) it carries a valid X-Twilio-Signature
 * computed with our TWILIO_AUTH_TOKEN and (b) the sender is an allowed phone
 * number. Anything else is refused before any ticker data is read or changed.
 */
import Twilio from "twilio";

export type TwilioWebhookResult =
  | { ok: true }
  | { ok: false; reason: "not-configured" | "missing-signature" | "sender-not-allowed" | "bad-signature" };

/** Digits only, without a leading US country code, so "+1 (618) 555-0100" equals "6185550100". */
export function comparablePhone(value: string | null | undefined): string {
  const digits = (value ?? "").replace(/\D/g, "");
  return digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
}

/**
 * Twilio signs the exact URL configured on the phone number. Behind a proxy the
 * request URL can differ in host (www vs apex) or protocol, so every public
 * spelling of this endpoint is offered. The signature still requires the auth
 * token, so offering several spellings does not weaken the check.
 */
export function twilioWebhookUrlCandidates(input: {
  explicitUrl?: string | null;
  requestUrl: string;
  forwardedHost?: string | null;
  forwardedProto?: string | null;
}): string[] {
  const candidates = new Set<string>();
  const explicit = input.explicitUrl?.trim();
  if (explicit) candidates.add(explicit);

  let url: URL;
  try {
    url = new URL(input.requestUrl);
  } catch {
    return [...candidates];
  }
  candidates.add(url.toString());

  const host = (input.forwardedHost ?? "").split(",")[0]?.trim() || url.host;
  const bare = host.replace(/^www\./i, "");
  const protocols = new Set<string>(["https:"]);
  const forwardedProto = (input.forwardedProto ?? "").split(",")[0]?.trim();
  if (forwardedProto) protocols.add(`${forwardedProto}:`);

  for (const protocol of protocols) {
    for (const candidateHost of [host, bare, `www.${bare}`]) {
      candidates.add(`${protocol}//${candidateHost}${url.pathname}${url.search}`);
    }
  }
  return [...candidates];
}

export function verifyTwilioWebhook(input: {
  authToken: string | undefined;
  signature: string | null;
  candidateUrls: string[];
  params: Record<string, string>;
  from: string | null | undefined;
  allowedNumbers: Array<string | null | undefined>;
}): TwilioWebhookResult {
  const allowed = new Set(input.allowedNumbers.map(comparablePhone).filter(Boolean));
  if (!input.authToken || allowed.size === 0 || input.candidateUrls.length === 0) {
    return { ok: false, reason: "not-configured" };
  }
  if (!input.signature) return { ok: false, reason: "missing-signature" };

  const authToken = input.authToken;
  const signature = input.signature;
  const signed = input.candidateUrls.some((url) => {
    try {
      return Twilio.validateRequest(authToken, signature, url, input.params);
    } catch {
      return false;
    }
  });
  if (!signed) return { ok: false, reason: "bad-signature" };

  const from = comparablePhone(input.from);
  if (!from || !allowed.has(from)) return { ok: false, reason: "sender-not-allowed" };
  return { ok: true };
}
