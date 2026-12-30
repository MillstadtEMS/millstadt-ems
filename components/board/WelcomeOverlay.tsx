"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import BoardEmojiAvatar from "./BoardEmojiAvatar";

/** Keep the personalized sign-in greeting without blocking access to the board. */
export default function WelcomeOverlay({ firstName, title, photoUrl, role, initials }: {
  firstName: string;
  title: string | null;
  photoUrl: string | null;
  role: string;
  initials: string;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        if (window.sessionStorage.getItem("board:welcome") !== "1") return;
        window.sessionStorage.removeItem("board:welcome");
        setShow(true);
      } catch { /* This welcome is optional. */ }
    });
    const timer = setTimeout(() => setShow(false), 4000);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, []);

  if (!show) return null;

  return (
    <div className="board-welcome">
      <div className="board-welcome-card">
        <BoardEmojiAvatar initials={initials} photoUrl={photoUrl} role={role} />
        <div role="status">
          <strong>Signed in as {firstName}</strong>
          {title && <p>{title}</p>}
        </div>
        <button type="button" aria-label="Dismiss greeting" onClick={() => setShow(false)}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
