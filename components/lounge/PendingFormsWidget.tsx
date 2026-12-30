"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

interface FormSummary {
  id: string;
  formType: string;
  formLabel: string;
  createdAt: string;
}

export default function PendingFormsWidget() {
  const [pending, setPending] = useState<FormSummary[] | null>(null);

  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setFailed(false);
    try {
      const r = await fetch("/api/lounge/forms", { cache: "no-store" });
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (!Array.isArray(d.pending)) throw new Error();
      setPending(d.pending);
    } catch { setFailed(true); }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (failed) return (
    <section style={card}>
      <p role="alert" style={{ color: "#fca5a5", margin: "0 0 8px" }}>Couldn’t check for forms awaiting your signature.</p>
      <button type="button" onClick={load} style={{ ...row, cursor: "pointer" }}>Try again</button>
    </section>
  );
  if (pending === null) return <p role="status" style={{ color: "#becad4" }}>Checking for forms…</p>;
  if (pending.length === 0) return null;
  return (
    <section style={card}>
      <h2 style={heading}>{pending.length} form{pending.length === 1 ? "" : "s"} awaiting your signature</h2>
      <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "flex", flexDirection: "column", gap: 6 }}>
        {pending.map((f) => (
          <li key={f.id}>
            <Link href={`/lounge/forms/${f.id}`} style={row}>
              <span style={{ color: "white", fontWeight: 700 }}>{f.formLabel}</span>
              <span style={{ color: "#becad4", fontSize: 13, marginLeft: "auto", flexShrink: 0 }}>
                Open →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const card: React.CSSProperties = {
  minWidth: 0,
  overflowWrap: "anywhere",
  padding: "14px 16px",
  background: "var(--mas-surface-well)",
  borderLeft: "4px solid var(--mas-brand-gold)",
};
const heading: React.CSSProperties = {
  color: "#ffc640",
  fontSize: 16,
  fontWeight: 700,
  letterSpacing: "-0.01em",
  margin: 0,
};
const row: React.CSSProperties = {
  minHeight: 44,
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 12px",
  background: "var(--mas-surface-1)",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: 6,
  textDecoration: "none",
  color: "#becad4",
  fontSize: 14,
};
