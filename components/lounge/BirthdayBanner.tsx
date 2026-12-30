"use client";

import { useMemo } from "react";

export interface BirthdayPerson {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
}

/**
 * Marquee-style birthday banner. Pulls the list of folks whose dob
 * matches today, builds a "Happy birthday, {Names}!" message, and
 * scrolls it across the top so even short days catch the eye.
 *
 * Rendered above the command header; nothing renders when the list is
 * empty so we don't add chrome on a typical day.
 */
export default function BirthdayBanner({ people }: { people: BirthdayPerson[] }) {
  const names = useMemo(() => {
    const display = people.map((p) => `${p.firstName} ${p.lastName}`);
    if (display.length === 0) return "";
    if (display.length === 1) return display[0];
    if (display.length === 2) return `${display[0]} & ${display[1]}`;
    return `${display.slice(0, -1).join(", ")} & ${display[display.length - 1]}`;
  }, [people]);

  if (people.length === 0) return null;

  // One sentence, big text. Duplicated once so the marquee loops
  // seamlessly without ever showing a gap.
  const phrase = `Happy birthday, ${names} - from the Millstadt EMS crew.`;

  return (
    <div
      role="banner"
      style={{
        position: "relative",
        marginBottom: 14,
        padding: "14px 0",
        background: "#101010",
        border: "1px solid rgba(245,191,70,0.30)",
        borderRadius: 6,
        overflow: "hidden",
      }}
    >
      <style>{`
        @keyframes lounge-birthday-marquee {
          0%   { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>
      <div style={{ display: "flex", gap: 64, whiteSpace: "nowrap", animation: "lounge-birthday-marquee 32s linear infinite", willChange: "transform" }}>
        <span style={{ color: "white", fontWeight: 650, fontSize: 17, letterSpacing: "0.01em", paddingLeft: 32 }}>{phrase}</span>
        <span aria-hidden style={{ color: "white", fontWeight: 650, fontSize: 17, letterSpacing: "0.01em" }}>{phrase}</span>
      </div>
    </div>
  );
}
