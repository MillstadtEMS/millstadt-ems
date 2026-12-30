import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Clock3 } from "lucide-react";
import { BoardStatusChip } from "./BoardPrimitives";
import { chicagoNowParts, BOARD_LABEL, type Meeting, type Quorum } from "@/lib/board/governance";

function fmtDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function countdownLabel(iso: string): string {
  const start = Date.parse(`${chicagoNowParts().date}T00:00:00Z`);
  const meeting = Date.parse(`${iso}T00:00:00Z`);
  const days = Math.round((meeting - start) / 86400000);
  if (days < 0) return "Past due";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

function quorumTone(status: string): "good" | "warn" | "crit" | "info" {
  if (status === "Quorum Confirmed") return "good";
  if (status === "Quorum Not Expected") return "crit";
  if (status === "Quorum Not Yet Known") return "info";
  return "warn";
}

export default function NextMeetingCard({
  meeting, quorum, mine, myQuestions, openForMe,
}: {
  meeting: Meeting;
  quorum: Quorum | null;
  mine: string | null;
  myQuestions: number;
  openForMe: number;
}) {
  const needsAttendance = mine === "No Response";
  const briefingStatus = meeting.status === "Briefing Distributed" ? "Distributed"
    : meeting.status === "Briefing Being Prepared" ? "Being prepared" : "Not distributed";
  const href = `/board/meetings/${meeting.id}`;

  return (
    <section className="board-card board-meeting-hero">
      <div className="board-meeting-head">
        <p className="board-eyebrow"><CalendarDays size={17} aria-hidden="true" />Next meeting</p>
        <strong>{countdownLabel(meeting.date)}</strong>
      </div>
      <h2><time dateTime={meeting.date}>{fmtDate(meeting.date)}</time></h2>
      <p className="board-meeting-detail"><Clock3 size={16} aria-hidden="true" />
        {meeting.startTime ? `${meeting.startTime} CT` : "Time pending"} · {BOARD_LABEL[meeting.board]}
      </p>
      {meeting.location && (
        <p className="board-meeting-detail"><MapPin size={16} aria-hidden="true" />{meeting.location}</p>
      )}

      <div className="board-hero-actions">
        {mine !== null && (
          <Link href={`${href}#attendance`} className={needsAttendance ? "board-btn-primary" : "board-btn-secondary"}>
            {needsAttendance ? "Respond to attendance" : "Update attendance"}
          </Link>
        )}
        <Link href={quorum ? `${href}#briefing` : href} className={needsAttendance ? "board-btn-secondary" : "board-btn-primary"}>
          {quorum ? "Open briefing" : "Open meeting"} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      <dl className="board-meeting-status">
        {mine !== null && <div><dt>Your response</dt><dd>{mine}</dd></div>}
        {quorum ? (
          <>
            <div>
              <dt>Expected quorum</dt>
              <dd><BoardStatusChip tone={quorumTone(quorum.status)}>{quorum.status}</BoardStatusChip></dd>
              <dd>{quorum.attending + quorum.remote} of {quorum.eligible} attending · {quorum.required} required</dd>
            </div>
            <div>
              <dt>Briefing</dt>
              <dd>{briefingStatus}</dd>
              <dd>{myQuestions} submitted question{myQuestions === 1 ? "" : "s"}</dd>
              {openForMe > 0 && <dd>{openForMe} awaiting response</dd>}
            </div>
          </>
        ) : (
          <div><dt>Access</dt><dd>Meeting details</dd></div>
        )}
      </dl>
    </section>
  );
}
