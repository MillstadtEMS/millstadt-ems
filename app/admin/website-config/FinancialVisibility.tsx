"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const endpoint = "/api/admin/website-config/transparency";

export default function FinancialVisibility() {
  const router = useRouter();
  const [visible, setVisible] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const pending = useRef<AbortController | null>(null);

  const check = useCallback(async (value?: boolean) => {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage("");
    try {
      const result = await fetch(endpoint, {
        cache: "no-store",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]),
        ...(value === undefined ? {} : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visible: value }),
        }),
      });
      const data = await result.json();
      if (!result.ok || typeof data?.visible !== "boolean") throw Error();
      if (controller.signal.aborted) return;
      setVisible(data.visible);
      if (value !== undefined) {
        setMessage(data.visible === value ? "Saved. Visitors see the change on their next page load." : "The setting changed elsewhere. Check its current status.");
        router.refresh();
      }
    } catch {
      if (controller.signal.aborted) return;
      setVisible(null);
      setMessage("Visibility could not be verified. Check the setting before trying again.");
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }, [router]);

  useEffect(() => {
    void check();
    return () => { pending.current?.abort(); pending.current = null; };
  }, [check]);

  return (
    <section id="financial-transparency" aria-labelledby="visibility-title"
      style={{ background:"#101010", border:"1px solid #444", borderRadius:8, padding:20, marginBottom:20, scrollMarginTop:88 }}>
      <div style={{ display:"flex", flexWrap:"wrap", alignItems:"center", gap:16, justifyContent:"space-between" }}>
        <h2 id="visibility-title" style={{ fontSize:19, fontWeight:850 }}>Financial Transparency</h2>
        <button type="button" role="switch" aria-label="Public Financial Transparency page" aria-checked={visible === true}
          disabled={busy || visible === null}
          onClick={() => {
            if (visible === null || busy) return;
            const prompt = visible
              ? "Hide the page and all three public links? Direct document URLs will still work."
              : "Publish the Financial Transparency page and restore its homepage, menu and footer links?";
            if (window.confirm(prompt)) void check(!visible);
          }}
          style={{ display:"inline-flex", alignItems:"center", gap:10, minHeight:48, minWidth:120, justifyContent:"center",
            fontWeight:800, background:visible ? "#f5bf46" : "#303030", color:visible ? "#080808" : "white",
            border:"1px solid #777", borderRadius:30, padding:"8px 18px", cursor:busy ? "wait" : "pointer" }}>
          {busy ? "Checking…" : visible === null ? "Unavailable" : visible ? "On · Public" : "Off · Admin only"}
        </button>
      </div>
      <p style={{ fontSize:14, color:"#ccc", lineHeight:1.6, maxWidth:680, marginBlock:10 }}>
        This switch controls the homepage tab, menu, footer and public page. When off, only signed-in admins can open the page. Individual document links still work.
      </p>
      <Link href="/financials-information-hub" prefetch={false} style={{ color:"#f5bf46", textDecoration:"underline", fontWeight:700 }}>
        Open Financial Transparency
      </Link>
      <div role="status" style={{ marginTop:8, fontSize:14 }}>{message}</div>
      {!busy && visible === null && <button type="button" onClick={() => void check()} style={{ paddingBlock:12, textDecoration:"underline" }}>Check again</button>}
    </section>
  );
}
