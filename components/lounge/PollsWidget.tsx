"use client";

import { Check } from "lucide-react";


import { useEffect, useState } from "react";

interface Option { id: string; label: string }
interface PollForViewer {
  id: string;
  title: string;
  description: string | null;
  kind: "single_choice" | "multi_choice" | "free_text";
  options: Option[];
  allowComment: boolean;
  open: boolean;
  responseCount: number;
  totalEligible: number;
  myResponse: null | { choiceIds: string[]; comment: string | null; submittedAt: string };
}

export default function PollsWidget() {
  const [polls, setPolls] = useState<PollForViewer[]>([]);
  const [loading, setLoading] = useState(true);

  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    fetch("/api/lounge/polls")
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => { setPolls(Array.isArray(d.polls) ? d.polls : []); setLoading(false); })
      .catch(() => { setLoading(false); setFailed(true); });
  }, []);

  // Only render polls that are open AND I haven't responded to.
  const visible = polls.filter((p) => p.open && !p.myResponse);
  if (failed) return <p role="alert">Couldn’t load polls. Refresh to try again.</p>;
  if (loading || visible.length === 0) return saved ? <p role="status">Response saved.</p> : null;

  return (
    <section className="mas-rail-card">
      <h3 className="mas-rail-card-title">Crew polls</h3>
      {saved && <p role="status">Response saved.</p>}
      <div style={{ display: "grid", gap: 12 }}>
        {visible.map((p) => <PollCard key={p.id} poll={p} onResponded={(id) => { setSaved(true); setPolls((s) => s.map((x) => x.id === id ? { ...x, myResponse: { choiceIds: [], comment: null, submittedAt: new Date().toISOString() } } : x)); }} />)}
      </div>
    </section>
  );
}

function PollCard({ poll, onResponded }: { poll: PollForViewer; onResponded: (id: string) => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    if (poll.kind === "single_choice") setSelected([id]);
    else setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  }

  async function submit() {
    if (busy) return;
    setError(null);
    if (poll.kind === "free_text" && !comment.trim()) { setError("Type your answer first."); return; }
    if (poll.kind !== "free_text" && selected.length === 0) { setError("Pick at least one option."); return; }
    setBusy(true);
    try {
      const r = await fetch(`/api/lounge/polls/${poll.id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choiceIds: selected, comment: comment.trim() || null }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error || "Could not submit."); return; }
      onResponded(poll.id);
    } catch { setError("Couldn’t submit your response. Check your connection and try again."); } finally { setBusy(false); }
  }

  return (
    <article aria-label={poll.title} style={{ minWidth: 0, overflowWrap: "anywhere", background: "rgba(2,9,18,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 6, padding: "12px 14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "white" }}>{poll.title}</h3>
        <span style={{ color: "#becad4", fontSize: 11 }}>{poll.responseCount} / {poll.totalEligible} responded</span>
      </div>
      {poll.description && (
        <p style={{ color: "#becad4", fontSize: 13, lineHeight: 1.55, margin: "8px 0 0" }}>{poll.description}</p>
      )}

      {poll.kind !== "free_text" && (
        <div
          role="group"
          aria-label={poll.kind === "single_choice" ? "Choose one option" : "Choose one or more options"}
          style={{ display: "grid", gap: 6, marginTop: 12 }}
        >
          {poll.options.map((o) => {
            const active = selected.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(o.id)}
                style={{
                  minHeight: 44, overflowWrap: "anywhere", textAlign: "left", padding: "10px 12px",
                  background: active ? "rgba(255,198,64,0.15)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${active ? "rgba(255,198,64,0.35)" : "rgba(255,255,255,0.10)"}`,
                  color: "white", borderRadius: 6, cursor: "pointer", fontFamily: "inherit",
                  fontSize: 14, fontWeight: 700,
                }}
              >
                {active && <Check size={16} aria-hidden style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />}{o.label}
              </button>
            );
          })}
        </div>
      )}

      {(poll.kind === "free_text" || poll.allowComment) && (
        <textarea
          aria-label={poll.kind === "free_text" ? "Your answer" : "Add a comment (optional)"}
          aria-required={poll.kind === "free_text"}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder={poll.kind === "free_text" ? "Your answer…" : "Add a comment (optional)…"}
          style={{ width: "100%", marginTop: 10, padding: "10px 12px", background: "#08121c", border: "1px solid rgba(255,255,255,0.10)", color: "white", borderRadius: 6, fontSize: 16, minWidth: 0, fontFamily: "inherit", resize: "vertical", minHeight: 60 }}
        />
      )}

      {error && (
        <div role="alert" style={{ marginTop: 8, padding: "8px 10px", borderRadius: 6, background: "rgba(252,165,165,0.10)", border: "1px solid rgba(252,165,165,0.30)", color: "#fca5a5", fontSize: 12, fontWeight: 700 }}>{error}</div>
      )}

      <button type="button" onClick={submit} disabled={busy} style={{
        minHeight: 44, marginTop: 12, padding: "10px 18px",
        background: busy ? "rgba(255,198,64,0.4)" : "#ffc640",
        color: "#08121c", border: 0, borderRadius: 6,
        fontFamily: "inherit", fontSize: 13, fontWeight: 700,
        letterSpacing: "0.10em", textTransform: "uppercase",
        cursor: busy ? "wait" : "pointer",
      }}>
        {busy ? "Submitting…" : "Submit response"}
      </button>
    </article>
  );
}
