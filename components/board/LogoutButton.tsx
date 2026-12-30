"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function out() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch("/api/board/logout", { method: "POST", redirect: "error" });
      if (!response.ok || (await response.json())?.ok !== true) throw new Error("Logout unconfirmed");
      router.replace("/board/login");
      router.refresh();
    } catch {
      inFlight.current = false;
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="board-btn-ghost" aria-label={busy ? "Signing out" : "Sign out"} onClick={out} disabled={busy}>
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {failed && (
        <p role="alert">Sign-out couldn’t be confirmed. Try again before leaving this device.</p>
      )}
    </>
  );
}
