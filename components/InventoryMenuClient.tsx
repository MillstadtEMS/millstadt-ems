"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const CREW_SHORTCUTS = [
  { hash: "readiness", name: "Truck checks · Practice" },
  { hash: "stock", name: "Back stock" },
  { hash: "medications", name: "Medication study" },
  { hash: "illinois", name: "M3935 · Illinois guide" },
  { hash: "swil", name: "M3935 · SWIL guide" },
];

const LOCATIONS = [
  {
    id: "backstock",
    name: "Backstock",
    desc: "Station supply shelves A–E, medications, housekeeping, office",
    href: "/inventory/backstock",
    ready: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current"><path d="M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-5 12H9v-2h6v2zm5-7H4V4h16v3z"/></svg>
    ),
  },
  {
    id: "state",
    name: "State / System Inventory",
    desc: "SWIL & Illinois required equipment — ALS meds, airway, PPE, transport",
    href: "/inventory/state",
    ready: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
    ),
  },
  {
    id: "walkthrough",
    name: "M3935 walkthrough",
    desc: "Explore the truck, practice checks and find back stock",
    href: "/inventory/m3935/viewer/index.html",
    ready: true,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M2 18V5h13v13H8m7-10h4l3 5v5h-1m-4 0h-2M2 18h2M8 8v6m-3-3h6"/>
        <circle cx="6" cy="18" r="2"/><circle cx="19" cy="18" r="2"/>
      </svg>
    ),
  },
  {
    id: "m3935",
    name: "M3935 par checklist",
    desc: "Compare counts with par and send a check for review",
    href: "/inventory/m3935/index.html",
    ready: true,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="18" rx="2"/><rect x="8" y="2" width="8" height="4" rx="1"/>
        <path d="m8 14 3 3 5-6"/>
      </svg>
    ),
  },
];

export default function InventoryMenuClient({ m3935 = false, viewer = false, loungeSession = false }: { m3935?: boolean; viewer?: boolean; loungeSession?: boolean }) {
  const router = useRouter();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [signOutStatus, setSignOutStatus] = useState<"idle" | "pending" | "failed">("idle");
  async function signOut() {
    if (signOutStatus === "pending") return;
    setSignOutStatus("pending");
    try {
      const response = await fetch("/api/inventory/logout", {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(12000),
        headers: loungeSession ? { "x-inventory-sign-out": "lounge" } : {},
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error();
      // Discard the in-memory router tree on a shared device.
      window.location.replace(loungeSession ? "/lounge/login" : "/inventory/login");
    } catch {
      setSignOutStatus("failed");
    }
  }
  const readyLocations = LOCATIONS.filter((location) => location.ready &&
    (!["m3935","walkthrough"].includes(location.id) || m3935) &&
    (location.id !== "walkthrough" || viewer));

  useEffect(() => {
    fetch("/api/inventory/items").then(r => {
      if (r.ok) setAuthed(true);
      else { setAuthed(false); router.push("/inventory/login"); }
    }).catch(() => { setAuthed(false); router.push("/inventory/login"); });
  }, [router]);

  if (authed === null) return <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950"><div className="text-slate-400 animate-pulse">Loading...</div></div>;
  if (!authed) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>

      {/* Header */}
      <header className="shrink-0 bg-slate-900 border-b border-slate-700">
        <div className="max-w-lg mx-auto px-3 sm:px-6 py-4 flex gap-2 items-center justify-between">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/millstadt-ems/crest.png"
              alt="Millstadt EMS"
              style={{ width: 48, height: 48, objectFit: "contain", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.45))" }}
            />
            <div>
              <div className="text-white font-black text-lg leading-none">Inventory</div>
              <div className="text-yellow-400/60 text-[10px] font-bold uppercase tracking-widest mt-0.5">Millstadt EMS</div>
            </div>
          </div>
          <button type="button" disabled={signOutStatus === "pending"}
            aria-label={loungeSession ? "Sign out of Inventory and Employee Lounge" : "Sign out of Inventory"}
            onClick={signOut} className="min-h-11 px-3 rounded-xl bg-slate-800 text-slate-100 text-sm font-semibold active:bg-slate-700">
            {signOutStatus === "pending" ? "Signing out…" : loungeSession ? "Sign out of both" : "Sign out"}
            {loungeSession && <span className="block text-xs text-slate-300">Inventory &amp; Lounge</span>}
          </button>
        </div>
        {signOutStatus === "failed" && <p role="alert" className="px-4 pb-3 text-center text-amber-200">
          Sign-out failed. Try again before handing off this device.
        </p>}
      </header>

      {/* Menu */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center px-3 sm:px-6 py-5">
        <div className="w-full max-w-lg my-auto">
          <h2 className="text-white text-xl font-black text-center mb-2">Choose an inventory or training activity</h2>
          <p className="text-slate-500 text-sm text-center mb-8">Practice in the walkthrough or open a checklist to count</p>

          <div className="space-y-3">
            {readyLocations.map(loc => (
              <div key={loc.id}>
                <a
                  href={loc.href}
                  className="w-full flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-yellow-400 sm:gap-4 px-3 sm:px-5 py-4 rounded-2xl border text-left transition bg-slate-900 border-slate-700 hover:bg-slate-800 active:bg-slate-800 hover:border-yellow-500/30 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-yellow-500/15 text-yellow-400">
                    {loc.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-white break-words">{loc.name}</span>
                    </div>
                    <div className="text-slate-400 text-sm mt-0.5">{loc.desc}</div>
                  </div>
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-slate-600 shrink-0"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/></svg>
                </a>
                {loc.id === "walkthrough" && (
                  <nav aria-label="M3935 crew shortcuts" className="mt-2 grid grid-cols-2 gap-2">
                    {CREW_SHORTCUTS.map(({ hash, name }) => (
                      <a key={hash} href={`${loc.href}#${hash}`}
                        className="first:col-span-full min-h-11 flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-center text-sm font-bold leading-snug text-slate-100 hover:border-yellow-400 hover:bg-slate-800 active:bg-slate-800 focus-visible:outline-2 focus-visible:outline-yellow-400">
                        {name}
                      </a>
                    ))}
                  </nav>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
