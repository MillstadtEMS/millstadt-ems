"use client";

/**
 * Admin · Dev Tools
 *
 * Central hub for testing employee-facing flows against the synthetic
 * "Test User" account so leadership can confirm a feature works
 * without spamming a real employee with mock write-ups, forms, or
 * acknowledgments.
 *
 * Each action button calls the same admin API a real flow would, but
 * with the target employee hard-pinned to the @testuser account on
 * the server side (see the linked route handlers).
 */

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface TestUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string | null;
  certification: string | null;
  position: string | null;
}

export default function DevToolsPage() {
  const router = useRouter();
  const [me, setMe] = useState<{ isAdmin: boolean } | null>(null);
  const [tu, setTu] = useState<TestUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const pending = useRef(false);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const session = await fetch("/api/lounge/me", { cache: "no-store" });
      if (session.status === 401) { router.push("/lounge/login"); return; }
      if (!session.ok) throw new Error();
      const { employee } = await session.json();
      if (!employee?.isAdmin) { router.push("/lounge"); return; }
      setMe(employee);
      const response = await fetch("/api/admin/dev/test-user", { cache: "no-store" });
      if (response.status === 404) { setTu(null); return; }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.employee?.username?.toLowerCase() !== "testuser") throw new Error();
      setTu(data.employee);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  async function run(action: "ack" | "notification" | "reset") {
    if (pending.current || !tu) return;
    if (action === "reset" && !window.confirm("Wipe ALL test-user write-ups, forms, acks, notifications, onboarding, and profile-change requests?")) return;
    pending.current = true;
    setBusy(action);
    setStatus(null);
    try {
      const body = action === "ack" ? {
        title: "Dev test notice",
        body: "This is a dev-tools test acknowledgment. Visible only to the @testuser dummy account.",
        requiresAcknowledgment: true,
      } : action === "notification" ? {
        title: "Dev-tools test notification",
        body: "If you can see this in the @testuser bell, notifications work end-to-end.",
      } : null;
      const response = await fetch(`/api/admin/dev/test-user/${action}`, {
        method: "POST",
        ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setStatus({ kind: "err", text: data?.error ?? "Could not confirm this action." });
      } else if (action === "reset") {
        const counts = Object.entries(data.counts as Record<string, number>);
        const failed = counts.filter(([, count]) => count < 0).map(([table]) => table);
        if (failed.length) {
          setStatus({ kind: "err", text: `Reset incomplete. Could not clear ${failed.join(", ")}.` });
          return;
        }
        const summary = counts.filter(([, n]) => n > 0).map(([k, n]) => `${k}: ${n}`).join(", ") || "nothing to delete";
        setStatus({ kind: "ok", text: `Test user wiped clean. (${summary})` });
      } else {
        setStatus({ kind: "ok", text: action === "ack" ?
          "Acknowledgment pushed to Test User only." : "Bell notification queued for Test User." });
      }
    } catch {
      setStatus({ kind: "err", text: "Action not confirmed. Check your connection and try again." });
    } finally {
      setBusy(null);
      pending.current = false;
    }
  }

  if (loadError) return (
    <div role="alert" style={card}>
      Unable to load the test account. <button type="button" style={ghostBtn} onClick={load}>Try again</button>
    </div>
  );
  if (!me) return <p style={{ color: "#ababab", padding: 22 }}>Loading…</p>;

  return (
    <div>
      <header style={{ marginBottom: 18 }}>
        <div style={{ color: "#a78bfa", fontSize: 11, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase" }}>
          Admin · Dev tools
        </div>
        <h1 style={{ margin: "4px 0 0", fontSize: "1.85rem", fontWeight: 900, letterSpacing: "-0.015em" }}>
          Test against the dummy account
        </h1>
        <p style={{ color: "#ababab", fontSize: "0.92rem", marginTop: 4, lineHeight: 1.55 }}>
          Push forms, write-ups, acknowledgments, and notifications to the synthetic <strong>@testuser</strong> account
          so you can verify the employee-facing experience without spamming real crew. Sign in to test accounts through
          the same password and authenticator flow used by every employee.
        </p>
      </header>

      {loading ? (
        <p style={{ color: "#ababab" }}>Loading test user…</p>
      ) : !tu ? (
        <div style={emptyCard}>
          <h2 style={{ color: "white", fontSize: 18, fontWeight: 900, margin: 0 }}>No test user found</h2>
          <p style={{ color: "#ababab", marginTop: 6, fontSize: 13 }}>
            Create the dummy account in an isolated development database with <code style={code}>npx tsx scripts/ensure-test-user.ts</code>.
          </p>
        </div>
      ) : (
        <>
          <section style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap" }}>
              <div>
                <div style={{ color: "#34d399", fontSize: 10, fontWeight: 900, letterSpacing: "0.18em", textTransform: "uppercase" }}>Dummy account</div>
                <div style={{ color: "white", fontSize: 18, fontWeight: 900, marginTop: 4 }}>{tu.firstName} {tu.lastName}</div>
                <div style={{ color: "#ababab", fontSize: 13, marginTop: 4 }}>
                  @{tu.username}{tu.certification ? ` · ${tu.certification}` : ""}{tu.position ? ` · ${tu.position}` : ""}
                </div>
                {tu.email && <div style={{ color: "#ababab", fontSize: 12, marginTop: 2 }}>{tu.email}</div>}
              </div>
              <Link
                href={`/admin/employees/${tu.id}`}
                style={ghostBtn}
              >
                Open profile →
              </Link>
            </div>
          </section>

          {status && (
            <div role={status.kind === "err" ? "alert" : "status"} style={{ padding: 12, borderRadius: 6, fontSize: 13, marginBottom: 12, background: status.kind === "ok" ? "rgba(16,185,129,0.12)" : "rgba(248,113,113,0.12)", color: status.kind === "ok" ? "#34d399" : "#fca5a5" }}>
              {status.text}
            </div>
          )}

          <section style={card}>
            <h2 style={cardTitle}>Send to test user</h2>
            <p style={cardHelp}>Each button targets only the @testuser account. Real crew will not see any of it.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, marginTop: 10 }}>
              <Link
                href={`/admin/forms?targetTest=1`}
                style={primaryBtn}
              >
                Push a form
              </Link>
              <Link
                href={`/admin/employees/${tu.id}/writeups/new`}
                style={primaryBtn}
              >
                Start a write-up
              </Link>
              <button
                type="button"
                onClick={() => run("ack")}
                disabled={busy !== null}
                style={primaryBtn}
              >
                {busy === "ack" ? "Sending…" : "Push test acknowledgment"}
              </button>
              <button
                type="button"
                onClick={() => run("notification")}
                disabled={busy !== null}
                style={primaryBtn}
              >
                {busy === "notification" ? "Sending…" : "Drop a bell notification"}
              </button>
            </div>
          </section>

          <section style={card}>
            <h2 style={cardTitle}>Reset</h2>
            <p style={cardHelp}>
              Wipe every dummy-account artifact so the next test run starts from zero.
              This does NOT touch any real employee record.
            </p>
            <button
              type="button"
              onClick={() => run("reset")}
              disabled={busy !== null}
              style={dangerBtn}
            >
              {busy === "reset" ? "Wiping…" : "Wipe test user clean"}
            </button>
          </section>

        </>
      )}
    </div>
  );
}

const card: React.CSSProperties = {
  background: "#101010", border: "1px solid #343434", borderRadius: 6, padding: "16px 18px", marginBottom: 12,
};
const emptyCard: React.CSSProperties = {
  background: "#101010", border: "1px solid #343434", borderRadius: 6, padding: "32px 24px", textAlign: "center" as const,
};
const cardTitle: React.CSSProperties = {
  color: "#f5bf46", fontSize: 11, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase", margin: "0 0 4px",
};
const cardHelp: React.CSSProperties = {
  color: "#d6d6d6", fontSize: 13, lineHeight: 1.55, margin: "0 0 4px",
};
const primaryBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
  background: "#f5bf46", color: "#000000", border: 0, padding: "10px 16px",
  borderRadius: 6, fontWeight: 900, fontSize: 12, letterSpacing: "0.12em",
  textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", textDecoration: "none",
};
const dangerBtn: React.CSSProperties = {
  background: "rgba(248,113,113,0.16)", color: "#fca5a5", border: "1px solid rgba(248,113,113,0.35)", padding: "10px 16px", borderRadius: 6, fontWeight: 900, fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit",
};
const ghostBtn: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)", color: "#d6d6d6", border: "1px solid #343434", padding: "8px 12px", borderRadius: 6, fontWeight: 800, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none",
};
const code: React.CSSProperties = {
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, monospace",
  background: "rgba(255,255,255,0.08)", padding: "1px 6px", borderRadius: 4, fontSize: 11.5,
};
