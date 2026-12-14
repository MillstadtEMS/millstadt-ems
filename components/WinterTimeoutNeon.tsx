"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Pause, Play, Snowflake } from "lucide-react";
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
  return (
    <span className={styles.controls} data-winter-signs="ribbon">
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Snowflake size={16} aria-hidden="true" /> Play snowball fight
      </button>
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
