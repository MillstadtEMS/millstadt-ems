"use client";

import { useEffect, useRef, useState } from "react";
import { startRegistration as browserStartRegistration } from "@simplewebauthn/browser";

/**
 * Shows an "Enable Face ID / Touch ID for next time?" banner the first
 * time a logged-in user lands on the lounge from a device that hasn't
 * been offered the prompt yet. We keep state in localStorage:
 *  - lounge.passkeyDismissed: "1"   — user clicked "Don't ask again"
 *  - lounge.passkeyEnrolled:  "1"   — passkey successfully enrolled on this device
 *
 * The flags are scoped per-browser/device, so enrolling on the laptop
 * doesn't silence the banner on the phone or tablet. Both flags
 * independently suppress future prompts on the current device.
 */
const DISMISS_KEY  = "lounge.passkeyDismissed";
const ENROLLED_KEY = "lounge.passkeyEnrolled";

export function markPasskeyEnrolledOnThisDevice() {
  try { window.localStorage.setItem(ENROLLED_KEY, "1"); } catch { /* ignore */ }
}

function thisDeviceLabel(): string {
  if (typeof navigator === "undefined") return "This device";
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone Face ID";
  if (/iPad/.test(ua)) return "iPad Face ID";
  if (/Android/.test(ua)) return "Android fingerprint";
  if (/Macintosh/.test(ua)) return "Mac Touch ID";
  if (/Windows/.test(ua)) return "Windows Hello";
  return "This device";
}

export default function PasskeyPrompt() {
  const registering = useRef(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<null | { kind: "ok" | "err"; msg: string }>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.PublicKeyCredential) return;
    try {
      if (window.localStorage.getItem(DISMISS_KEY) === "1") return;
      if (window.localStorage.getItem(ENROLLED_KEY) === "1") return;
    } catch { /* Registration can still work when storage is unavailable. */ }
    setShow(true);
  }, []);

  function dismissForever() {
    setShow(false);
    try { window.localStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
  }

  function hideForNow() {
    setShow(false);
  }

  async function enable() {
    if (registering.current) return;
    registering.current = true;
    setBusy(true);
    setStatus(null);
    try {
      const startRes = await fetch("/api/lounge/webauthn/register-start", { method: "POST" });
      if (!startRes.ok) {
        setStatus({ kind: "err", msg: "Couldn't start enrollment. Try again." });
        return;
      }
      const { options } = await startRes.json();
      const attested = await browserStartRegistration({ optionsJSON: options });
      const label = thisDeviceLabel();
      const finishRes = await fetch("/api/lounge/webauthn/register-finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response: attested, deviceLabel: label }),
      });
      if (!finishRes.ok) {
        const d = await finishRes.json().catch(() => ({}));
        setStatus({ kind: "err", msg: d.error || "Enrollment failed." });
        return;
      }
      setStatus({ kind: "ok", msg: "Saved. You can sign in with biometrics next time." });
      markPasskeyEnrolledOnThisDevice();
      setTimeout(hideForNow, 1800);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Cancelled.";
      setStatus({ kind: "err", msg: /NotAllowed|cancel/i.test(msg) ? "Passkey setup canceled." : msg });
    } finally {
      registering.current = false;
      setBusy(false);
    }
  }

  if (!show) return null;
  return (
    <section aria-label="Passkey setup" className="mas-rail-card">
      <h3 className="mas-rail-card-title">Sign in with a passkey</h3>
      <p style={{ color: "var(--mas-ink-muted)", fontSize: 14, lineHeight: 1.5, marginBottom: 12 }}>
        Use Face ID or a fingerprint next time you sign in on this device.
      </p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button type="button" onClick={enable} disabled={busy || status?.kind === "ok"} style={primary}>
          {busy ? "Enrolling…" : "Enable"}
        </button>
        <button type="button" disabled={busy} onClick={hideForNow} style={ghost}>Not now</button>
        <button type="button" disabled={busy} onClick={dismissForever} style={ghost}>Don&apos;t ask again</button>
      </div>
      {status && (
        <p role="status" style={{ marginTop: 10, color: status.kind === "ok" ? "#86efac" : "#fca5a5", fontSize: 14 }}>
          {status.msg}
        </p>
      )}
    </section>
  );
}

const ghost: React.CSSProperties = {
  minHeight: 44, padding: "8px 10px", background: "transparent", color: "#becad4",
  border: "1px solid var(--mas-border-strong)", borderRadius: 6,
  fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit",
};
const primary: React.CSSProperties = {
  ...ghost, background: "var(--mas-brand-gold)", color: "var(--mas-ink-on-light)", borderColor: "transparent",
};
