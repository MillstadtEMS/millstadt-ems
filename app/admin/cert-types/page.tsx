"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface CertType {
  id: string;
  name: string;
  slug: string;
  requiresExpiration: boolean;
  alertThresholds: number[];
  isBuiltIn: boolean;
}

const PRESETS = [
  { label: "Standard (120 / 90 / 60 / 30)", value: [120, 90, 60, 30] },
  { label: "Aggressive (180 / 120 / 90 / 60 / 30 / 14)", value: [180, 120, 90, 60, 30, 14] },
  { label: "Just 30-day", value: [30] },
];

export default function CertTypesAdminPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [types, setTypes] = useState<CertType[]>([]);
  const [newName, setNewName] = useState("");
  const [newReqExp, setNewReqExp] = useState(true);
  const [newThresholds, setNewThresholds] = useState("120, 90, 60, 30");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const creatingNow = useRef(false);

  useEffect(() => {
    fetch("/api/lounge/me")
      .then(async (r) => {
        if (!r.ok) { router.push("/lounge/login"); return; }
        const d = await r.json();
        if (!d.employee?.isAdmin) { router.push("/lounge"); return; }
        setAuthed(true);
      })
      .catch(() => router.push("/lounge/login"));
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const r = await fetch("/api/admin/cert-types", { cache: "no-store" });
      const data = await r.json();
      if (!r.ok || !Array.isArray(data?.certTypes)) throw new Error();
      setTypes(data.certTypes);
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { if (authed) load(); }, [authed, load]);

  function parseThresholds(s: string): number[] {
    return s
      .split(",")
      .map((p) => parseInt(p.trim(), 10))
      .filter((n) => Number.isFinite(n) && n > 0)
      .sort((a, b) => b - a);
  }

  async function create() {
    setError("");
    if (!newName.trim() || creatingNow.current) return;
    creatingNow.current = true;
    setCreating(true);
    try {
      const res = await fetch("/api/admin/cert-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          requiresExpiration: newReqExp,
          alertThresholds: newReqExp ? parseThresholds(newThresholds) : undefined,
        }),
      });
      const d = await res.json();
      if (!res.ok || !d?.certType?.id) {
        setError(res.status === 409 ? "A certification type with that name already exists." : "Type not saved. Try again.");
        return;
      }
      setNewName(""); setNewReqExp(true); setNewThresholds("120, 90, 60, 30");
      setTypes(s => [...s, d.certType]);
    } catch {
      setError("Type not saved. Try again.");
    } finally {
      creatingNow.current = false;
      setCreating(false);
    }
  }

  async function patch(id: string, changes: Partial<CertType>) {
    const res = await fetch(`/api/admin/cert-types/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    });
    const data = await res.json();
    if (!res.ok || data?.certType?.id !== id) throw new Error("Save failed");
    setTypes(s => s.map(t => t.id === id ? data.certType : t));
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Delete cert type "${name}"? All employee uploads of this type will also be removed.`)) return;
    const res = await fetch(`/api/admin/cert-types/${id}`, { method: "DELETE" });
    if (!res.ok || (await res.json())?.ok !== true) throw new Error("Delete failed");
    setTypes(s => s.filter(t => t.id !== id));
  }

  if (loadFailed) return (
    <div style={pageStyle}>
      <p role="alert">Certification types could not be loaded.</p>
      <button type="button" style={smallBtn} onClick={load}>Try again</button>
    </div>
  );
  if (!authed || loading) return <div style={pageStyle}><p style={{ color: "#ababab" }}>Loading…</p></div>;

  const builtIn = types.filter((t) => t.isBuiltIn);
  const custom = types.filter((t) => !t.isBuiltIn);

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <Link href="/lounge" style={backLinkStyle}>← Back to Lounge</Link>
        <h1 style={titleStyle}>Certification Types</h1>
        <p style={{ color: "#ababab", fontSize: "0.92rem", marginTop: 6 }}>
          Built-in types can&apos;t be deleted (built into the schema), but their
          alert thresholds are editable. Add your own custom types below.
        </p>

        {/* ── New type form ── */}
        <section style={cardStyle}>
          <div style={eyebrowStyle}>New Cert Type</div>
          <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name (e.g. PHTLS, Fit Test)"
              style={inputStyle}
            />
            <label style={toggleRowStyle}>
              <input
                type="checkbox"
                checked={newReqExp}
                onChange={(e) => setNewReqExp(e.target.checked)}
                style={{ accentColor: "#f5bf46" }}
              />
              <span>Requires an expiration date</span>
            </label>
            {newReqExp && (
              <>
                <label style={fieldLabelStyle}>Alert thresholds (days before expiry)</label>
                <input
                  value={newThresholds}
                  onChange={(e) => setNewThresholds(e.target.value)}
                  placeholder="120, 90, 60, 30"
                  style={inputStyle}
                />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setNewThresholds(p.value.join(", "))}
                      style={presetBtn}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div style={{ color: "#9c9c9c", fontSize: "0.78rem" }}>
                  Final 7 days fire daily automatically. Expired status fires daily until renewal.
                </div>
              </>
            )}
            <button onClick={create} disabled={creating || !newName.trim()} style={{ ...goldBtn, opacity: creating || !newName.trim() ? 0.5 : 1, alignSelf: "flex-start" }}>
              {creating ? "Creating…" : "+ Create"}
            </button>
            {error && (
              <div role="alert" style={{ color: "#fca5a5", fontSize: "0.88rem" }}>{error}</div>
            )}
          </div>
        </section>

        {/* ── Built-in types ── */}
        <section style={{ marginTop: 28 }}>
          <div style={{ ...eyebrowStyle, marginBottom: 10 }}>Built-In ({builtIn.length})</div>
          <div style={{ display: "grid", gap: 8 }}>
            {builtIn.map((t) => (
              <CertTypeRow key={t.id} t={t} onPatch={(p) => patch(t.id, p)} onDelete={undefined} />
            ))}
          </div>
        </section>

        {/* ── Custom types ── */}
        <section style={{ marginTop: 28 }}>
          <div style={{ ...eyebrowStyle, marginBottom: 10 }}>Custom ({custom.length})</div>
          {custom.length === 0 ? (
            <p style={{ color: "#9c9c9c", fontSize: "0.88rem" }}>None yet.</p>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {custom.map((t) => (
                <CertTypeRow
                  key={t.id}
                  t={t}
                  onPatch={(p) => patch(t.id, p)}
                  onDelete={() => remove(t.id, t.name)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function CertTypeRow({
  t,
  onPatch,
  onDelete,
}: {
  t: CertType;
  onPatch: (p: Partial<CertType>) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [thresholds, setThresholds] = useState(t.alertThresholds.join(", "));
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const pending = useRef(false);
  async function save(operation: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setSaving(true);
    setFailure("");
    try {
      await operation();
    } catch {
      setThresholds(t.alertThresholds.join(", "));
      setFailure("Change not saved. Try again.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        background: "#101010",
        border: "1px solid #343434",
        borderRadius: 6,
        padding: "12px 14px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "0.95rem", fontWeight: 800 }}>{t.name}</div>
          <div style={{ color: "#ababab", fontSize: "0.78rem", marginTop: 2 }}>
            {t.requiresExpiration
              ? `Tracks expiration · ${t.alertThresholds.join(" / ")} day notices`
              : "No expiration tracking"}
            {t.isBuiltIn ? " · built-in" : ""}
          </div>
        </div>
        <button disabled={saving} aria-expanded={open} onClick={() => setOpen(!open)} style={smallBtn}>{open ? "Close" : "Edit"}</button>
        {onDelete && (
          <button disabled={saving} onClick={() => save(onDelete)} style={{ ...smallBtn, color: "#fca5a5" }}>Delete</button>
        )}
      </div>

      {failure && <p role="alert" style={{ color: "#fca5a5" }}>{failure}</p>}
      {saving && <p role="status">Saving…</p>}
      {open && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #343434", display: "grid", gap: 10 }}>
          <label style={toggleRowStyle}>
            <input
              type="checkbox"
              checked={t.requiresExpiration}
              disabled={saving}
              onChange={(e) => {
                const requiresExpiration = e.target.checked;
                void save(() => onPatch({ requiresExpiration }));
              }}
              style={{ accentColor: "#f5bf46" }}
            />
            <span>Requires an expiration date</span>
          </label>
          {t.requiresExpiration && (
            <>
              <label style={fieldLabelStyle}>Alert thresholds</label>
              <input
                disabled={saving}
                value={thresholds}
                onChange={(e) => setThresholds(e.target.value)}
                onBlur={() => {
                  const arr = thresholds
                    .split(",")
                    .map((p) => parseInt(p.trim(), 10))
                    .filter((n) => Number.isFinite(n) && n > 0)
                    .sort((a, b) => b - a);
                  if (JSON.stringify(arr) !== JSON.stringify(t.alertThresholds)) {
                    void save(() => onPatch({ alertThresholds: arr }));
                  }
                }}
                style={inputStyle}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  padding: "32px 28px 80px",
  minHeight: "100vh",
  background: "#000000",
  color: "white",
};
const backLinkStyle: React.CSSProperties = {
  color: "#ababab",
  fontSize: "0.7rem",
  fontWeight: 800,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  textDecoration: "none",
};
const titleStyle: React.CSSProperties = {
  margin: "16px 0 0",
  fontSize: "1.85rem",
  fontWeight: 900,
  letterSpacing: "-0.01em",
};
const cardStyle: React.CSSProperties = {
  marginTop: 22,
  background: "#101010",
  border: "1px solid #343434",
  borderRadius: 6,
  padding: "18px 20px",
};
const eyebrowStyle: React.CSSProperties = {
  color: "#f5bf46",
  fontSize: "0.7rem",
  fontWeight: 900,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
};
const fieldLabelStyle: React.CSSProperties = {
  color: "#ababab",
  fontSize: "0.7rem",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};
const toggleRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 12px",
  background: "rgba(255,255,255,0.03)",
  borderRadius: 6,
  cursor: "pointer",
  fontSize: "0.92rem",
};
const inputStyle: React.CSSProperties = {
  padding: "12px 14px",
  background: "#000000",
  border: "1px solid #343434",
  borderRadius: 6,
  color: "white",
  fontSize: "0.93rem",
  outline: "none",
  fontFamily: "inherit",
};
const goldBtn: React.CSSProperties = {
  padding: "12px 18px",
  background: "#f5bf46",
  color: "#000000",
  fontWeight: 900,
  fontSize: "0.78rem",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  borderRadius: 6,
  border: 0,
  cursor: "pointer",
  fontFamily: "inherit",
};
const smallBtn: React.CSSProperties = {
  padding: "8px 12px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid #343434",
  color: "white",
  borderRadius: 8,
  fontWeight: 700,
  fontSize: "0.72rem",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  cursor: "pointer",
  fontFamily: "inherit",
};
const presetBtn: React.CSSProperties = {
  padding: "6px 10px",
  background: "rgba(245,191,70,0.10)",
  border: "1px solid rgba(245,191,70,0.25)",
  color: "#f5bf46",
  borderRadius: 8,
  fontWeight: 700,
  fontSize: "0.7rem",
  letterSpacing: "0.10em",
  textTransform: "uppercase",
  cursor: "pointer",
  fontFamily: "inherit",
};
