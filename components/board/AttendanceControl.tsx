"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const OPTIONS = ["Attending", "Attending Remotely", "Tentative", "Not Attending", "Excused Absence Requested", "No Response"] as const;

export default function AttendanceControl({
  meetingId, current, canRespond,
}: { meetingId: number; current: string; canRespond: boolean }) {
  const router = useRouter();
  const [sel, setSel] = useState(current);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  if (!canRespond) {
    return null;
  }

  async function send(response: string) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/board/meetings/attendance", {
        method: "POST", signal: AbortSignal.timeout(20000), headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId, response, note: null }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || result?.ok !== true || result.response !== response) {
        setError(result?.error || "Could not save your response. Please try again.");
        return;
      }
      setSel(response);
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not confirm the save. Reload the meeting to check your response.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {OPTIONS.map((o) => {
          const on = sel === o;
          return (
            <button key={o} type="button" disabled={busy} onClick={() => send(o)}
              className="board-rsvp" aria-pressed={on}
            >
              {o}
            </button>
          );
        })}
      </div>
      {busy && <p role="status">Saving your response…</p>}
      {error && <p role="alert" className="board-err">{error}</p>}
      {saved && <p role="status" style={{ margin: "8px 0 0", color: "var(--b-good)", fontSize: 13 }}>Saved. This is your planned attendance — the secretary confirms the official record at the meeting.</p>}
    </div>
  );
}
