"use client";

import { useEffect, useRef, useState } from "react";
import { isInventoryQrToken } from "@/lib/inventory/mutation-security";
import { useRouter } from "next/navigation";

function safeNext(raw: string | null): string {
  const scanPrefix = "/inventory/scan/";
  if (raw?.startsWith(scanPrefix) && isInventoryQrToken(raw.slice(scanPrefix.length))) return raw;
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/lounge";
  if (!raw.startsWith("/lounge") && raw !== "/admin" && !raw.startsWith("/admin/")) {
    return "/lounge";
  }
  return raw;
}

export default function ChangePassword() {
  const router = useRouter();
  const submitting = useRef(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [next, setNext] = useState("/lounge");
  const [me, setMe] = useState<{ firstName: string; mustChangePassword: boolean } | null>(
    null,
  );

  useEffect(() => {
    try {
      setNext(safeNext(new URL(window.location.href).searchParams.get("next")));
    } catch { /* keep the Lounge fallback */ }
    fetch("/api/lounge/me")
      .then(async (r) => {
        if (!r.ok) {
          router.push("/lounge/login");
          return null;
        }
        const data = await r.json();
        setMe(data.employee);
      })
      .catch(() => router.push("/lounge/login"));
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || submitting.current) return;
    setError("");
    if (newPassword !== confirm) {
      setError("New passwords don't match");
      return;
    }
    if (newPassword === currentPassword) {
      setError("New password must be different from current");
      return;
    }
    if (!newPassword) {
      setError("New password required");
      return;
    }
    if (newPassword.length < 12) {
      setError("New password must be at least 12 characters");
      return;
    }
    submitting.current = true;
    setLoading(true);
    try {
      const res = await fetch("/api/lounge/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not change password");
        setLoading(false);
        return;
      }
      try {
        sessionStorage.setItem("lounge:welcome", "1");
      } catch {}
      router.push(next);
    } catch {
      setError("Connection error");
      setLoading(false);
    } finally { submitting.current = false; }
  }

  if (!me) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000000",
          color: "#ababab",
        }}
      >
        Loading…
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        background:
          "#000000",
      }}
    >
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div
            style={{
              display: "inline-block",
              padding: "6px 14px",
              borderRadius: 999,
              background: "rgba(245,191,70,0.12)",
              border: "1px solid rgba(245,191,70,0.3)",
              color: "#f5bf46",
              fontSize: "0.7rem",
              fontWeight: 900,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              marginBottom: 16,
            }}
          >
            {me.mustChangePassword ? "First-Time Setup" : "Update Password"}
          </div>
          <h1
            style={{
              color: "white",
              fontWeight: 900,
              fontSize: "1.65rem",
              margin: 0,
              letterSpacing: "-0.01em",
            }}
          >
            {me.mustChangePassword
              ? `Welcome, ${me.firstName}.`
              : "Choose a new password"}
          </h1>
          <p style={{ color: "#ababab", fontSize: "0.9rem", marginTop: 8, lineHeight: 1.55 }}>
            {me.mustChangePassword
              ? "Choose a permanent password with at least 12 characters. It will not expire on a schedule."
              : "Choose a permanent password with at least 12 characters. It will not expire on a schedule."}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
          <input id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
            maxLength={1024}
            required
            style={inputStyle}
          />

          <FieldLabel htmlFor="newPassword">New password</FieldLabel>
          <input id="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            style={inputStyle}
          />

          <FieldLabel htmlFor="confirm">Confirm new password</FieldLabel>
          <input id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            style={inputStyle}
          />

          {error && (
            <div role="alert"
              style={{
                background: "rgba(239,68,68,0.10)",
                border: "1px solid rgba(239,68,68,0.25)",
                borderRadius: 6,
                padding: "10px 14px",
                color: "#fca5a5",
                fontSize: "0.875rem",
                fontWeight: 500,
                marginTop: 4,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !currentPassword || !newPassword || !confirm}
            style={{
              ...buttonStyle,
              marginTop: 8,
              opacity:
                loading || !currentPassword || !newPassword || !confirm ? 0.5 : 1,
              cursor:
                loading || !currentPassword || !newPassword || !confirm
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {loading ? "Saving…" : "Save & Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}

function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor}
      style={{
        color: "#ababab",
        fontSize: "0.72rem",
        fontWeight: 800,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        marginTop: 6,
      }}
    >
      {children}
    </label>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "13px 16px",
  background: "#101010",
  border: "1px solid #343434",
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
  fontWeight: 900,
  fontSize: "0.95rem",
  borderRadius: 6,
  border: 0,
  fontFamily: "inherit",
};
