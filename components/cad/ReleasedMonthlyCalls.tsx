"use client";
import { useEffect, useState } from "react";

type Published = { period: string; total: number };
const label = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default function ReleasedMonthlyCalls() {
  const [months, setMonths] = useState<Published[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const result = await fetch("/api/cad/monthly", { cache: "no-store", signal: controller.signal });
        const rows: unknown = result.ok ? await result.json() : [];
        if (!controller.signal.aborted) setMonths(Array.isArray(rows) ? rows.filter(r =>
          r && /^20\d\d-(0[1-9]|1[0-2])$/.test(r.period) && Number.isSafeInteger(r.total) && r.total >= 0) : []);
      } catch {
        if (!controller.signal.aborted) setMonths([]);
      }
    }
    void refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    const interval = setInterval(refresh, 120_000);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
      clearInterval(interval);
    };
  }, []);
  if (!months.length) return null;
  return (
    <div className="wrap" style={{ marginTop: 30, paddingBottom: 12 }}>
      <h2 style={{ color:"#f5bf46", fontSize:19, fontWeight:700, marginBottom:12 }}>Monthly call totals</h2>
      <dl style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,210px),1fr))", gap:"4px 28px", margin:0 }}>
        {months.map(({period,total}) => (
          <div key={period} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, paddingBlock:12, borderTop:"1px solid #ffffff30" }}>
            <dt style={{ color:"#e4e8ee" }}>{label.format(new Date(period + "-01T00:00:00Z"))}</dt>
            <dd style={{ margin:0, color:"#fff", fontWeight:750, fontVariantNumeric:"tabular-nums" }}>{total.toLocaleString("en-US")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
