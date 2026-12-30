"use client";

import { useEffect, useRef, useState } from "react";
import { isInventoryQrToken } from "@/lib/inventory/mutation-security";
import { useRouter } from "next/navigation";

/**
 * Pull a ?next= path off the URL and only honor it if it's a relative
 * approved internal path (so an attacker can't redirect to a foreign
 * host via the login screen).
 */
function safeNext(raw: string | null): string {
  const scanPrefix = "/inventory/scan/";
  if (raw?.startsWith(scanPrefix) && isInventoryQrToken(raw.slice(scanPrefix.length))) return raw;
  if (!raw) return "/lounge";
  if (raw === "/api/lounge/sso/truckcheck" || raw === "/api/lounge/sso/inventory") return raw;
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/lounge";
  if (!raw.startsWith("/lounge") && raw !== "/admin" && !raw.startsWith("/admin/")) return "/lounge";
  return raw;
}
import { startAuthentication as browserStartAuthentication } from "@simplewebauthn/browser";

export default function LoungeLogin() {
  const [username, setUsername] = useState("");
  const submitting = useRef(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [handingOff, setHandingOff] = useState(false);
  const router = useRouter();
  // Read ?next= from window.location once mounted to avoid the
  // useSearchParams Suspense-bailout that breaks prerender.
  const [next, setNext] = useState<string>("/lounge");
  useEffect(() => {
    try {
      const u = new URL(window.location.href);
      setNext(safeNext(u.searchParams.get("next")));
    } catch { /* ignore */ }
  }, []);

  // 2FA state
  const [step, setStep] = useState<"password" | "verify_sms" | "verify_2fa" | "setup_2fa">("password");
  const [code, setCode] = useState("");
  const [trustDevice, setTrustDevice] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [phoneTail, setPhoneTail] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [canUseTotp, setCanUseTotp] = useState(false);
  const [resending, setResending] = useState(false);

  // When we transition to setup_2fa, fetch the Microsoft Authenticator
  // otpauth URL + secret, then render the QR client-side so a server-side
  // qrcode failure can never strand the user on "Loading QR…".
  useEffect(() => {
    if (step !== "setup_2fa") return;
    let cancelled = false;
    (async () => {
      setSetupError(null);
      try {
        const r = await fetch("/api/lounge/setup-2fa");
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          if (!cancelled) setSetupError(d.error || `Couldn't load setup (${r.status}). Refresh and try again.`);
          return;
        }
        const d = await r.json();
        if (cancelled) return;
        setSecret(d.secret);
        // Lazy-import qrcode so SSR doesn't bundle it.
        const QR = (await import("qrcode")).default;
        const dataUrl = await QR.toDataURL(d.otpauth, { margin: 1, width: 260, errorCorrectionLevel: "M" });
        if (!cancelled) setQr(dataUrl);
      } catch (err) {
        if (!cancelled) setSetupError(err instanceof Error ? err.message : "Couldn't load setup. Refresh and try again.");
      }
    })();
    return () => { cancelled = true; };
  }, [step]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    // Password managers can fill the DOM without firing React change events.
    const fields = new FormData(e.currentTarget);
    const account = String(fields.get("username") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (!account || !password) {
      setError("Enter your username or email and password.");
      return;
    }
    submitting.current = true;
    setUsername(account);
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/lounge/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: account, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        setLoading(false);
        return;
      }
      if (data.step === "trusted") {
        // Trust cookie matched on the server — skip 2FA entirely.
        try { sessionStorage.setItem("lounge:welcome", "1"); } catch {}
        setHandingOff(true);
        if (next === "/api/lounge/sso/truckcheck" || next === "/api/lounge/sso/inventory") window.location.replace(next);
        else router.push(next);
        return;
      }
      if (data.step === "verify_sms") {
        setStep("verify_sms");
        setPhoneTail(data.phoneTail ?? null);
        setDevCode(data.devCode ?? null);
        setCanUseTotp(!!data.canUseTotp);
      } else if (data.step === "verify_2fa") {
        setStep("verify_2fa");
      } else {
        setStep("setup_2fa");
      }
      setLoading(false);
    } catch {
      setError("Connection error");
      setLoading(false);
    } finally {
      submitting.current = false;
    }
  }

  async function resendSms() {
    if (loading || resending || submitting.current) return;
    submitting.current = true;
    setResending(true);
    setError("");
    try {
      const r = await fetch("/api/lounge/sms-login-code/send", { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error || "Could not send code."); return; }
      setPhoneTail(d.phoneTail ?? phoneTail);
      setDevCode(d.devCode ?? null);
    } catch { setError("Couldn’t request another code. Check your connection."); } finally { submitting.current = false; setResending(false); }
  }

  async function useTotpInstead() {
    if (loading || resending || submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/lounge/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ switchToTotp: true }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Authenticator sign-in is unavailable.");
        return;
      }
      setStep("verify_2fa");
      setCode("");
    } catch {
      setError("Couldn’t switch to the authenticator. Check your connection.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  async function submitCode(endpoint: string) {
    if (submitting.current || loading || resending || handingOff || code.length !== 6) return;
    submitting.current = true;
    setError("");
    setLoading(true);
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), trustDevice }),
      });
      const d = await r.json();
      if (!r.ok) {
        setError(d.error || "Verification failed");
        setLoading(false);
        return;
      }
      try { sessionStorage.setItem("lounge:welcome", "1"); } catch {}
      setHandingOff(true);
      if (next === "/api/lounge/sso/truckcheck" || next === "/api/lounge/sso/inventory") window.location.replace(next);
      else router.push(next);
    } catch {
      setError("Connection error");
      setLoading(false);
    } finally { submitting.current = false; }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        background: "var(--mas-surface-well)",
      }}
    >
      {handingOff && (
        // Full-screen black blanket the moment 2FA succeeds. Bridges
        // the gap between this page and the lounge page so the user
        // never sees the dashboard underneath the welcome intro.
        <div
          aria-hidden
          style={{
            position: "fixed", inset: 0, background: "#000", zIndex: 99999,
            pointerEvents: "auto",
          }}
        />
      )}
      <div style={{ width: "min(100%, 460px)", padding: "clamp(18px,5vw,36px)", background: "var(--mas-surface-1)", borderTop: "4px solid var(--mas-brand-gold)", overflowWrap: "anywhere" }}>
        <header style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/millstadt-ems/crest.png" alt="" width={64} height={64} style={{ flexShrink: 0 }} />
          <div>
            <p style={{ color: "#f5bf46", fontSize: 12, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>Millstadt EMS</p>
            <h1 style={{ color: "#ffffff", fontWeight: 750, fontSize: "clamp(1.3rem,5vw,1.65rem)", lineHeight: 1.15, margin: "4px 0 0", letterSpacing: "-.035em" }}>Employee Lounge</h1>
          </div>
        </header>

        {step === "password" && (
          <form method="post" autoComplete="on" onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
            <label htmlFor="lounge-username" style={{ marginBottom: -8, fontSize: 14, fontWeight: 600 }}>Username or email</label>
            <input
              type="text"
              id="lounge-username"
              name="username"
              aria-label="Username or email"
              required
              defaultValue={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              style={inputStyle}
            />
            <label htmlFor="lounge-password" style={{ marginBottom: -8, fontSize: 14, fontWeight: 600 }}>Password</label>
            <input
              type="password"
              id="lounge-password"
              name="password"
              aria-label="Password"
              required
              autoComplete="current-password"
              style={inputStyle}
            />

            {error && <ErrorBanner>{error}</ErrorBanner>}

            <button
              type="submit"
              disabled={loading}
              style={{
                ...buttonStyle,
                opacity: loading ? 0.5 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Checking…" : "Continue"}
            </button>

            <BiometricSignIn
              begin={() => {
                if (submitting.current) return false;
                submitting.current = true;
                return true;
              }}
              end={() => { submitting.current = false; }}
              disabled={loading || handingOff}
              router={router}
              setError={setError}
              username={username}
              next={next}
            />
          </form>
        )}

        {step === "verify_sms" && (
          <form
            onSubmit={(e) => { e.preventDefault(); submitCode("/api/lounge/sms-login-code/verify"); }}
            style={{ display: "grid", gap: 14 }}
          >
            <p style={{ color: "#c7c7c7", fontSize: 14, lineHeight: 1.55, margin: 0 }}>
              We just texted a 6-digit code to{" "}
              <strong style={{ color: "#f5bf46" }}>(•••) •••-•{phoneTail ?? "••••"}</strong>.
              Enter it below to finish signing in.
            </p>
            <input
              type="text"
              aria-label="Six-digit verification code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="\d{6}"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              autoFocus
              style={{ ...inputStyle, fontVariantNumeric: "tabular-nums", letterSpacing: "0.42em", textAlign: "center", fontSize: 24, padding: "16px 16px" }}
            />
            {devCode && (
              <div style={{ padding: 10, background: "rgba(245,191,70,0.10)", border: "1px solid rgba(245,191,70,0.30)", borderRadius: 6, textAlign: "center", color: "#c7c7c7", fontSize: 12 }}>
                SMS sender isn&apos;t configured yet — code:{" "}
                <span style={{ color: "#f5bf46", fontWeight: 700, letterSpacing: "0.32em", fontSize: 18, marginLeft: 4 }}>{devCode}</span>
              </div>
            )}
            {error && <ErrorBanner>{error}</ErrorBanner>}
            <TrustDeviceCheckbox trustDevice={trustDevice} setTrustDevice={setTrustDevice} />
            <button type="submit" disabled={loading || resending || code.length !== 6} style={{ ...buttonStyle, opacity: loading || code.length !== 6 ? 0.5 : 1, cursor: loading || code.length !== 6 ? "not-allowed" : "pointer" }}>
              {loading ? "Verifying…" : "Verify & sign in"}
            </button>
            <button type="button" onClick={resendSms} disabled={loading || resending} style={ghostBtn}>
              {resending ? "Sending…" : "Resend code"}
            </button>
            {canUseTotp && (
              <button type="button" onClick={useTotpInstead} disabled={loading} style={{ ...ghostBtn, color: "#c7c7c7" }}>
                Use authenticator app instead
              </button>
            )}
            <button type="button" disabled={loading || resending} onClick={() => { setStep("password"); setCode(""); setError(""); }} style={{ ...ghostBtn, color: "#ababab" }}>← Back</button>
          </form>
        )}

        {step === "verify_2fa" && (
          <form
            onSubmit={(e) => { e.preventDefault(); submitCode("/api/lounge/verify-2fa"); }}
            style={{ display: "grid", gap: 14 }}
          >
            <p style={{ color: "#c7c7c7", fontSize: 14, lineHeight: 1.55, margin: 0 }}>
              Open <strong style={{ color: "#f5bf46" }}>Microsoft Authenticator</strong> and enter the 6-digit code for <strong style={{ color: "#f5bf46" }}>Millstadt EMS Employee Lounge</strong>.
            </p>
            <input
              type="text"
              aria-label="Six-digit verification code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="\d{6}"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              autoFocus
              style={{ ...inputStyle, fontVariantNumeric: "tabular-nums", letterSpacing: "0.42em", textAlign: "center", fontSize: 24, padding: "16px 16px" }}
            />
            {error && <ErrorBanner>{error}</ErrorBanner>}
            <TrustDeviceCheckbox trustDevice={trustDevice} setTrustDevice={setTrustDevice} />
            <button type="submit" disabled={loading || resending || code.length !== 6} style={{ ...buttonStyle, opacity: loading || code.length !== 6 ? 0.5 : 1, cursor: loading || code.length !== 6 ? "not-allowed" : "pointer" }}>
              {loading ? "Verifying…" : "Verify & sign in"}
            </button>
            <button type="button" disabled={loading || resending} onClick={() => { setStep("password"); setCode(""); setError(""); }} style={ghostBtn}>← Back</button>
          </form>
        )}

        {step === "setup_2fa" && (
          <form
            onSubmit={(e) => { e.preventDefault(); submitCode("/api/lounge/setup-2fa"); }}
            style={{ display: "grid", gap: 14 }}
          >
            <AuthenticatorSetupGuide />
            {qr ? (
              <div style={{ display: "flex", justifyContent: "center" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt="Microsoft Authenticator setup QR code" style={{ width: 230, height: 230, background: "white", borderRadius: 6, padding: 10, boxShadow: "0 18px 42px rgba(0,0,0,0.34)" }} />
              </div>
            ) : setupError ? (
              <ErrorBanner>{setupError}</ErrorBanner>
            ) : (
              <div style={{ color: "#c7c7c7", textAlign: "center", padding: 22 }}>Generating QR…</div>
            )}
            {secret && (
              <div style={{ color: "#c7c7c7", fontSize: 12, textAlign: "center" }}>
                Can&apos;t scan? In Microsoft Authenticator, choose manual entry and use this secret:<br />
                <code style={{ color: "#f5bf46", fontSize: 13, letterSpacing: "0.08em", display: "inline-block", marginTop: 4 }}>{secret}</code>
              </div>
            )}
            <input
              type="text"
              aria-label="Six-digit verification code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="\d{6}"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              style={{ ...inputStyle, fontVariantNumeric: "tabular-nums", letterSpacing: "0.42em", textAlign: "center", fontSize: 24, padding: "16px 16px" }}
            />
            {error && <ErrorBanner>{error}</ErrorBanner>}
            <TrustDeviceCheckbox trustDevice={trustDevice} setTrustDevice={setTrustDevice} />
            <button type="submit" disabled={loading || resending || code.length !== 6} style={{ ...buttonStyle, opacity: loading || code.length !== 6 ? 0.5 : 1, cursor: loading || code.length !== 6 ? "not-allowed" : "pointer" }}>
              {loading ? "Activating…" : "Activate 2FA & sign in"}
            </button>
            <button type="button" disabled={loading || resending} onClick={() => { setStep("password"); setCode(""); setError(""); }} style={ghostBtn}>← Back</button>
          </form>
        )}

        <p
          style={{
            color: "#c7c7c7",
            fontSize: "0.875rem",
            textAlign: "center",
            marginTop: 22,
            lineHeight: 1.6,
          }}
        >
          Don&apos;t have your password? Contact management.
        </p>

      </div>
    </div>
  );
}

function AuthenticatorSetupGuide() {
  const steps = [
    "Install or open Microsoft Authenticator on your phone.",
    "Tap the + button, then choose Other account. Do not choose personal, work, or school Microsoft sign-in for this QR.",
    "Allow camera access if asked, scan the QR code below, then enter the 6-digit code shown for Millstadt EMS Employee Lounge.",
  ];

  return (
    <div
      style={{
        display: "grid",
        gap: 12,
        padding: 14,
        borderRadius: 6,
        background: "var(--mas-surface-well)",
        border: "1px solid #343434",
      }}
    >
      <div>
        <div style={{ color: "#f5bf46", fontSize: 10, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase" }}>
          First-time authenticator setup
        </div>
        <h2 style={{ margin: "5px 0 0", color: "white", fontSize: 18, lineHeight: 1.1, fontWeight: 700 }}>
          Connect Microsoft Authenticator
        </h2>
        <p style={{ color: "#c7c7c7", fontSize: 13, lineHeight: 1.5, margin: "8px 0 0" }}>
          The Lounge uses Microsoft Authenticator for rotating 6-digit codes.
          Set it up once, then use the code from the app whenever the Lounge asks.
        </p>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {steps.map((step, index) => (
          <div key={step} style={{ display: "grid", gridTemplateColumns: "28px minmax(0, 1fr)", gap: 10, alignItems: "start" }}>
            <span
              style={{
                width: 28,
                height: 28,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 999,
                background: "#f5bf46",
                color: "#000000",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {index + 1}
            </span>
            <span style={{ color: "#eeeeee", fontSize: 13, lineHeight: 1.45 }}>{step}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <a
          href="https://support.microsoft.com/en-us/authenticator/download-microsoft-authenticator"
          target="_blank"
          rel="noopener noreferrer"
          style={authGuideLink}
        >
          Download app
        </a>
        <a
          href="https://apps.apple.com/us/app/microsoft-authenticator/id983156458"
          target="_blank"
          rel="noopener noreferrer"
          style={authGuideLink}
        >
          iPhone
        </a>
        <a
          href="https://play.google.com/store/apps/details?id=com.azure.authenticator"
          target="_blank"
          rel="noopener noreferrer"
          style={authGuideLink}
        >
          Android
        </a>
      </div>
    </div>
  );
}

function TrustDeviceCheckbox({
  trustDevice,
  setTrustDevice,
}: {
  trustDevice: boolean;
  setTrustDevice: (v: boolean) => void;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        background: "#101010",
        border: "1px solid #343434",
        borderRadius: 6,
        color: "#c7c7c7",
        fontSize: 13,
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      <input
        type="checkbox"
        checked={trustDevice}
        onChange={(e) => setTrustDevice(e.target.checked)}
        style={{ width: 18, height: 18, accentColor: "#f5bf46" }}
      />
      <span>
        Skip verification codes on this browser for 30 days.
        <span style={{ color: "#c7c7c7", display: "block", fontSize: 11.5, marginTop: 2 }}>
        You’ll still need your password after your session expires. Only use this on a private device.
        </span>
      </span>
    </label>
  );
}

function ErrorBanner({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert"
      style={{
        background: "rgba(239,68,68,0.10)",
        border: "1px solid rgba(239,68,68,0.25)",
        borderRadius: 6,
        padding: "10px 14px",
        color: "#fca5a5",
        fontSize: "0.875rem",
        fontWeight: 500,
      }}
    >
      {children}
    </div>
  );
}

const ghostBtn: React.CSSProperties = {
  background: "transparent",
  border: 0,
  color: "#c7c7c7",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "0.10em",
  textTransform: "uppercase",
  cursor: "pointer",
  padding: "8px 12px",
  fontFamily: "inherit",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "14px 16px",
  background: "#000000",
  border: "1px solid #787878",
  borderRadius: 6,
  color: "white",
  fontSize: "1rem",

  fontFamily: "inherit",
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  padding: "14px 16px",
  background: "#f5bf46",
  color: "#000000",
  fontWeight: 700,
  fontSize: "0.95rem",
  borderRadius: 6,
  border: 0,
  transition: "background 0.2s",
  fontFamily: "inherit",
};

const authGuideLink: React.CSSProperties = {
  minHeight: 44,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 12px",
  borderRadius: 999,
  background: "rgba(255,255,255,0.06)",
  border: "1px solid #343434",
  color: "#f5bf46",
  textDecoration: "none",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "0.10em",
  textTransform: "uppercase",
};

function BiometricSignIn({
  begin, end, disabled,
  router,
  setError,
  username,
  next,
}: {
  begin: () => boolean;
  end: () => void;
  disabled: boolean;
  router: ReturnType<typeof useRouter>;
  setError: (msg: string) => void;
  username: string;
  next: string;
}) {
  const [supported, setSupported] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.PublicKeyCredential) {
      setSupported(true);
    }
  }, []);

  async function go() {
    if (disabled || busy || !begin()) return;
    setBusy(true);
    setError("");
    try {
      const startRes = await fetch("/api/lounge/webauthn/assert-start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() || undefined }),
      });
      if (!startRes.ok) {
        setError("Biometric sign-in unavailable.");
        return;
      }
      const { options } = await startRes.json();
      const asserted = await browserStartAuthentication({ optionsJSON: options });
      const finishRes = await fetch("/api/lounge/webauthn/assert-finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response: asserted }),
      });
      const data = await finishRes.json().catch(() => ({}));
      if (!finishRes.ok || data?.ok !== true) {
        setError(data?.error || "Biometric sign-in failed.");
        return;
      }
      try { sessionStorage.setItem("lounge:welcome", "1"); } catch {}
      if (next === "/api/lounge/sso/truckcheck" || next === "/api/lounge/sso/inventory") window.location.replace(next);
      else router.push(next);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Biometric sign-in cancelled.";
      setError(/NotAllowed|cancel/i.test(msg) ? "Passkey sign-in canceled." : msg);
    } finally {
      end();
      setBusy(false);
    }
  }

  if (!supported) return null;
  return (
    <button
      type="button"
      onClick={go}
      disabled={busy || disabled}
      style={{
        marginTop: 4,
        width: "100%",
        padding: "12px 16px",
        background: "transparent",
        color: "#f5bf46",
        border: "1px solid rgba(245,191,70,0.40)",
        borderRadius: 6,
        fontWeight: 700,
        fontSize: 12,
        letterSpacing: "0.10em",
        lineHeight: 1.2,
        textTransform: "uppercase",
        cursor: busy ? "wait" : "pointer",
        fontFamily: "inherit",
        whiteSpace: "normal",
      }}
    >
      {busy ? "Waking your authenticator…" : "Sign in with Face ID / fingerprint"}
    </button>
  );
}
