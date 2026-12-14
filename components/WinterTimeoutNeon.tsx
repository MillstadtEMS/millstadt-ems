"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Pause, Play, Snowflake, X } from "lucide-react";
import { setSnowballTimeout, useSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import styles from "./WinterTimeoutNeon.module.css";

const SnowballGame = dynamic(() => import("./WinterSnowballGame"), {
  ssr: false,
  loading: () => <span className={styles.loading} role="status">Loading snowball fight…</span>,
});

// The timed game is opt-in. It never changes the visitor's preference for ambient animations.
export default function WinterTimeoutNeon() {
  const timeout = useSnowballTimeout();
  const [open, setOpen] = useState(false);
  const [rescue, setRescue] = useState(false);
  useEffect(() => {
    const change = (event: Event) => setRescue(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener("mems:ladder-screen", change);
    return () => window.removeEventListener("mems:ladder-screen", change);
  }, []);
  return (
    <span className={styles.controls} data-winter-signs="ribbon">
      {rescue ? <button type="button" aria-label="Stop ladder rescue"
        onClick={() => window.dispatchEvent(new Event("mems:stop-ladder-rescue"))}>
        <X size={16} aria-hidden="true" /> End rescue
      </button> : <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Snowflake size={16} aria-hidden="true" /> Play snowball fight
      </button>}
      <button type="button" data-timeout={timeout} aria-pressed={timeout}
        aria-label={timeout ? "Resume the snowball fight" : "Time out • Pause the snowball fight"}
        onClick={() => setSnowballTimeout(!timeout)}>
        {timeout ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        {timeout ? "Resume" : "Time out"}
      </button>
      {open && createPortal(<SnowballGame onExit={() => setOpen(false)} />, document.body)}
    </span>
  );
}
