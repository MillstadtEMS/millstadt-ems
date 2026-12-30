"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["Present", "Present Remotely", "Absent", "Excused", "Unexcused", "Late Arrival", "Left Early", "Recused"];

interface Member { userId: string; name: string; officerTitle: string | null; response: string; confirmedStatus: string | null; arrival?: string | null; departure?: string | null }

interface Draft {
  status: string;
  arrival: string;
  departure: string;
}

export default function ConfirmAttendance({ meetingId, members }: { meetingId: number; members: Member[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() => Object.fromEntries(
    members.map((member) => [member.userId, { status: member.confirmedStatus ?? "", arrival: member.arrival ?? "", departure: member.departure ?? "" }]),
  ));
  const inFlight = useRef(new Set<string>());
  const [results, setResults] = useState<Record<string, { state: "idle" | "saving" | "saved" | "error"; message?: string }>>({});

  function update(userId: string, patch: Partial<Draft>) {
    setResults((prior) => ({ ...prior, [userId]: { state: "idle" } }));
    setDrafts((current) => ({
      ...current,
      [userId]: { ...(current[userId] ?? { status: "", arrival: "", departure: "" }), ...patch },
    }));
  }

  async function save(userId: string) {
    const draft = drafts[userId];
    if (!draft?.status || inFlight.current.has(userId)) return;
    inFlight.current.add(userId);
    setResults((prior) => ({ ...prior, [userId]: { state: "saving" } }));
    try {
      const res = await fetch("/api/board/meetings/confirm", {
        method: "POST", signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingId,
          userId,
          status: draft.status,
          arrival: draft.arrival || null,
          departure: draft.departure || null,
        }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || result?.ok !== true) {
        setResults((prior) => ({
          ...prior, [userId]: { state: "error", message: result?.error || "Could not save attendance. Please try again." },
        }));
        return;
      }
      setResults((prior) => ({ ...prior, [userId]: { state: "saved" } }));
      router.refresh();
    } catch {
      setResults((prior) => ({
        ...prior, [userId]: { state: "error", message: "Could not confirm the save. Reload the meeting to check attendance." },
      }));
    } finally {
      inFlight.current.delete(userId);
    }
  }

  return (
    <div className="board-card">
      <p style={{ margin: "0 0 4px", fontWeight: 650, fontSize: 15 }}>Confirm Official Attendance</p>
      <p style={{ margin: "0 0 14px", color: "var(--b-muted)", fontSize: 13 }}>Official attendance is separate from planned responses.</p>
      <div className="board-tw board-official" tabIndex={0} role="region" aria-label="Official attendance">
        <table>
          <thead><tr><th>Member</th><th>Planned</th><th>Official status</th><th>Arrival</th><th>Departure</th><th>Action</th></tr></thead>
          <tbody>
            {members.map((member) => {
              const result = results[member.userId];
              const saving = result?.state === "saving";
              const draft = drafts[member.userId] ?? { status: "", arrival: "", departure: "" };
              return (
                <tr key={member.userId}>
                  <td style={{ fontWeight: 600 }}>{member.name}{member.officerTitle ? <span style={{ color: "var(--b-muted)", fontWeight: 400 }}> · {member.officerTitle}</span> : ""}</td>
                  <td data-column="Planned" style={{ color: "var(--b-muted)", fontSize: 13 }}>{member.response}</td>
                  <td data-column="Official status">
                    <select aria-label={`Official status for ${member.name}`} className="board-input" style={{ padding: "6px 8px", minWidth: 170 }}
                      value={draft.status} disabled={saving}
                      onChange={(event) => update(member.userId, { status: event.target.value })}>
                      <option value="">Not Confirmed</option>
                      {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </td>
                  {(["arrival", "departure"] as const).map((field) => {
                    const label = field === "arrival" ? "Arrival" : "Departure";
                    return (
                      <td key={field} data-column={label}>
                        <input className="board-input board-official-time" type="time" aria-label={`${label} for ${member.name}`}
                          disabled={saving} value={draft[field]} onChange={(event) => update(member.userId, { [field]: event.target.value })} />
                      </td>
                    );
                  })}
                  <td>
                    <button className="board-btn-secondary" type="button" aria-label={`Save attendance for ${member.name}`}
                      disabled={saving || !draft.status} onClick={() => save(member.userId)}>
                      {saving ? "Saving…" : "Save"}
                    </button>
                    {result?.state === "saved" && <div role="status">Saved</div>}
                    {result?.state === "error" && <div className="board-err" role="alert">{result.message}</div>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
