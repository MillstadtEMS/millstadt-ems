"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { inspectionLinks } from "@/components/inventory/inspection-links";
import SignaturePad from "@/components/lounge/SignaturePad";
import { parseInventoryCountUpdate, MAX_INVENTORY_NOTE_LENGTH, MAX_INVENTORY_QUANTITY } from "@/lib/inventory/mutation-security";
import { useSpeech } from "@/components/inventory/useSpeech";

interface Item {
  id: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  name: string;
  location: string | null;
  par: number;
  currentStock: number;
  priorStock: number | null;
  expiredQty: number;
  qtyToOrder: number;
  delta: number | null;
  vendorSource: string | null;
  notes: string | null;
  skipOrder: boolean;
  sortOrder: number;
  version: number;
  updatedAt: string;
}

function calcNeed(item: Item): number {
  if (item.skipOrder) return 0;
  const usable = Math.max(0, item.currentStock - item.expiredQty);
  return Math.max(0, item.par - usable);
}

/* ── Main ───────────────────────────────────────────────────────────────── */

export default function StateInventoryDashboard() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [activeCat, setActiveCat] = useState("");
  const [guide, setGuide] = useState<ReturnType<typeof inspectionLinks> | null>(null);
  const section = guide?.section(activeCat);
  useEffect(() => {
    let controller: AbortController | undefined;
    function loadGuide() {
      controller?.abort();
      const next = new AbortController();
      controller = next;
      void fetch("/inventory/m3935/locator", {cache:"no-store", signal:next.signal})
        .then(response => response.ok ? response.json() : null)
        .then(rows => {
          if (!next.signal.aborted) setGuide(Array.isArray(rows) && rows.length ? inspectionLinks(rows) : null);
        })
        .catch(() => { if (!next.signal.aborted) setGuide(null); });
    }
    loadGuide();
    window.addEventListener("focus",loadGuide);
    return () => { controller?.abort(); window.removeEventListener("focus",loadGuide); };
  }, []);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitNotes, setSubmitNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const lastPoll = useRef(new Date().toISOString());
  const [editedCount, setEditedCount] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveError, setSaveError] = useState("");
  const pending = useRef(new Set<string>());
  const sending = useRef(false);
  const lastSubmission = useRef<{ body: string; key: string } | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const busy = Object.values(saving).some(Boolean);
  useEffect(() => {
    if (!showSubmit) return;
    const dialog = modal.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [showSubmit]);
  const [focusedIdx, setFocusedIdx] = useState(0);

  const categories = (() => {
    const m = new Map<string, { name: string; slug: string; count: number; low: number }>();
    for (const i of items) {
      const s = i.categorySlug ?? "unknown";
      const need = calcNeed(i);
      const e = m.get(s);
      if (e) { e.count++; if (need > 0) e.low++; }
      else m.set(s, { name: i.categoryName ?? s, slug: s, count: 1, low: need > 0 ? 1 : 0 });
    }
    return Array.from(m.values());
  })();

  const fetchData = useCallback(async () => {
    setLoadFailed(false);
    setLoading(true);
    try {
      const r = await fetch("/api/inventory/items?type=state", { cache: "no-store" });
      if (r.status === 401 || r.status === 403) { router.push("/inventory/login"); return; }
      if (!r.ok) throw new Error();
      const data = await r.json() as Item[];
      if (!Array.isArray(data)) throw new Error();
      setItems(data); lastPoll.current = new Date().toISOString();
      if (data.length > 0) setActiveCat(data[0].categorySlug ?? "unknown");
    } catch { setLoadFailed(true); } finally { setLoading(false); }
  }, [router]);
  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const iv = setInterval(async () => {
      try {
        const r = await fetch(`/api/inventory/items?type=state&since=${encodeURIComponent(lastPoll.current)}`);
        if (r.status === 401 || r.status === 403) {
          setItems([]); setSignature(null); setShowSubmit(false);
          router.push("/inventory/login"); return;
        }
        if (!r.ok) return;
        const upd = (await r.json()) as Item[];
        if (upd.length) {
          setItems(p => { const mp = new Map(p.map(i => [i.id, i])); for (const u of upd) if (!pending.current.has(u.id) && (mp.get(u.id)?.version ?? -1) < u.version) mp.set(u.id, u); return Array.from(mp.values()); });
          lastPoll.current = new Date().toISOString();
        }
      } catch {}
    }, 4000);
    return () => clearInterval(iv);
  }, [router]);

  const saveItem = useCallback(async (item: Item, updates: { currentStock?: number; expiredQty?: number; notes?: string }) => {
    if (pending.current.has(item.id) || sending.current) return false;
    const parsed = parseInventoryCountUpdate({ version: item.version, ...updates });
    if (!parsed.ok) { setSaveError(parsed.error); return false; }
    pending.current.add(item.id);
    setSaving(s => ({ ...s, [item.id]: true }));
    setSaveError("");
    try {
      const r = await fetch(`/api/inventory/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify(parsed.value),
      });
      if (r.status === 401 || r.status === 403) { router.push("/inventory/login"); return false; }
      const data = await r.json().catch(() => null);
      if (!r.ok) {
        if (r.status === 409 && data?.item) setItems(p => p.map(i => i.id === item.id ? data.item : i));
        setSaveError(data?.error || "Count not saved. Please try again.");
        return false;
      }
      if (data?.id !== item.id || !Number.isInteger(data.version)) throw new Error();
      setItems(p => p.map(i => i.id === item.id ? data : i));
      setEditedCount(n => n + 1);
      return true;
    } catch {
      setSaveError("Count not confirmed. Check your connection and retry.");
      return false;
    } finally {
      pending.current.delete(item.id);
      setSaving(s => ({ ...s, [item.id]: false }));
    }
  }, [router]);

  function msg(t: string) { setToast(t); setTimeout(() => setToast(null), 2500); }

  /** Speak item name aloud using text-to-speech */
  function speak(text: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // stop any current speech
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.1;
    u.pitch = 1;
    u.volume = 1;
    u.lang = "en-US";
    window.speechSynthesis.speak(u);
  }

  /** Move to an item and read its name aloud */
  function goToItem(idx: number) {
    const fil = getFiltered();
    const clamped = Math.max(0, Math.min(idx, fil.length - 1));
    setFocusedIdx(clamped);
    const item = fil[clamped];
    if (item) speak(item.name);
  }

  const wordNums: Record<string, number> = { zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50 };
  function parseNum(s: string): number | null {
    if (/^\d+$/.test(s)) return Number(s);
    return Object.hasOwn(wordNums, s) ? wordNums[s] : null;
  }

  const handleSpeech = useCallback(async (transcript: string) => {
    const l = transcript.toLowerCase().trim();
    const fil = getFiltered();
    const cur = fil[focusedIdx];

    // "next" — advance and read next item name
    if (l === "next" || l === "next item" || l === "next one") {
      goToItem(focusedIdx + 1);
      return;
    }

    // "go back" / "back" / "previous" / "redo" — go back one and read it
    if (l === "back" || l === "go back" || l === "previous" || l === "redo" || l === "go back one") {
      goToItem(focusedIdx - 1);
      return;
    }

    // "erase" / "clear" — wipe current line (stock=0, expired=0, notes="")
    if (l === "erase" || l === "clear" || l === "delete" || l === "remove") {
      if (cur) {
        if (!await saveItem(cur, { currentStock: 0, expiredQty: 0, notes: "" })) return;
        msg("Erased");
        speak("Erased");
      }
      return;
    }

    // "skip" — set 0 and advance, read next name
    if (l === "skip") {
      if (cur && !await saveItem(cur, { currentStock: 0 })) return;
      goToItem(focusedIdx + 1);
      return;
    }

    // "expired N"
    const em = l.match(/^expired?\s+(\w+)$/);
    if (em && cur) { const n = parseNum(em[1]); if (n !== null) { if (!await saveItem(cur, { expiredQty: n })) return; msg(`Exp → ${n}`); speak(`Expired ${n}`); return; } }

    // "note ..."
    if (l.startsWith("note ") && cur) { if (!await saveItem(cur, { notes: l.slice(5) })) return; msg("Note saved"); speak("Note saved"); return; }

    // Plain number — set stock, auto-advance, read next item name
    const qm = l.match(/^(?:quantity|stock|count|set)\s+(?:to\s+)?(\w+)$/);
    const num = parseNum(qm ? qm[1] : l);
    if (num !== null && cur) {
      if (!await saveItem(cur, { currentStock: num })) return;
      // Brief delay then advance and read next
      setTimeout(() => goToItem(focusedIdx + 1), 400);
      msg(`${num} → next`);
      return;
    }

    msg(`"${transcript}" ?`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedIdx, saveItem, items, activeCat, search]);
  const { listening, supported, toggle: toggleSpeech, lastHeard } = useSpeech(handleSpeech);

  function getFiltered() {
    return items.filter(i => {
      if ((i.categorySlug ?? "unknown") !== activeCat) return false;
      if (search) { const s = search.toLowerCase(); return i.name.toLowerCase().includes(s) || (i.location ?? "").toLowerCase().includes(s); }
      return true;
    });
  }
  const filtered = getFiltered();

  const groups: { loc: string; items: Item[] }[] = [];
  let lastLoc = "___";
  for (const item of filtered) { const loc = item.location ?? "Other"; if (loc !== lastLoc) { groups.push({ loc, items: [] }); lastLoc = loc; } groups[groups.length - 1].items.push(item); }

  async function handleSubmit() {
    if (!signature || sending.current || pending.current.size) return;
    sending.current = true;
    setSubmitting(true);
    setSaveError("");
    try {
      const body = JSON.stringify({ categorySlug: activeCat, itemsUpdated: editedCount, notes: submitNotes || undefined, signature, purpose: "inventory_state" });
      if (lastSubmission.current?.body !== body) lastSubmission.current = { body, key: crypto.randomUUID() };
      const response = await fetch("/api/inventory/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": lastSubmission.current.key },
        body,
      });
      if (response.status === 401 || response.status === 403) { router.push("/inventory/login"); return; }
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        setSaveError(result?.error || "Submission failed. Please try again.");
        return;
      }
      msg("Submitted!"); setShowSubmit(false); setSubmitNotes(""); setSignature(null); setEditedCount(0);
      lastSubmission.current = null;
    } catch { setSaveError("Submission not confirmed. Check your connection and retry."); }
    finally { sending.current = false; setSubmitting(false); }
  }

  function closeReview() {
    if (sending.current) return;
    setShowSubmit(false); setSignature(null); setSaveError("");
    lastSubmission.current = null;
  }

  async function logout() { router.push("/inventory"); }

  if (loadFailed) return (
    <div className="p-6 text-white" role="alert">
      Could not load inventory.
      <button className="ml-4 min-h-11 px-4 text-yellow-400" onClick={fetchData}>Try again</button>
    </div>
  );
  if (loading) return <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950"><div className="text-slate-400 animate-pulse text-lg">Loading...</div></div>;

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col overflow-hidden" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>

      {/* ══ HEADER ══ */}
      <header className="shrink-0 bg-slate-900 border-b border-slate-700">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/millstadt-ems/crest.png"
              alt="Millstadt EMS"
              style={{ width: 36, height: 36, objectFit: "contain", filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.45))" }}
            />
            <div>
              <div className="text-white font-black text-sm leading-none">State Inventory</div>
              <div className="text-yellow-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">Millstadt EMS</div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {supported && (
              <button aria-label="Microphone" aria-pressed={listening} onClick={() => { toggleSpeech(); if (!listening) { const fil = getFiltered(); const item = fil[focusedIdx]; if (item) setTimeout(() => speak(item.name), 500); } }} className={`h-9 rounded-xl flex items-center gap-1.5 px-3 text-sm font-bold transition ${listening ? "bg-red-500/25 text-red-400 ring-2 ring-red-500/50" : "bg-slate-800 text-slate-400 active:bg-slate-700"}`}>
                <svg viewBox="0 0 24 24" className={`w-5 h-5 fill-current ${listening ? "animate-pulse" : ""}`}><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5-3c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                <span className="hidden sm:inline">{listening ? "LIVE" : "Mic"}</span>
              </button>
            )}
            <button aria-label="Review and submit inventory" disabled={busy || !items.length} onClick={() => {
              if (pending.current.size) return;
              if (listening) toggleSpeech();
              setSaveError("");
              setShowSubmit(true);
            }} className="h-11 w-11 rounded-xl bg-emerald-500/15 text-emerald-400 active:bg-emerald-500/30 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
            </button>
            <button aria-label="Back to inventory menu" onClick={logout} className="h-11 w-11 rounded-xl bg-slate-800 text-slate-400 active:text-white flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
            </button>
          </div>
        </div>
      </header>

      {saveError && !showSubmit && <div role="alert" className="px-4 py-2 text-red-200 bg-red-950">{saveError}</div>}
      {!listening && lastHeard && <p role="alert" className="px-4 py-2 text-yellow-300">{lastHeard}</p>}
      {/* ══ CATEGORIES ══ */}
      <div className="shrink-0 bg-slate-900/70 border-b border-slate-800">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-8 py-2 flex gap-2 overflow-x-auto" style={{ WebkitOverflowScrolling: "touch", scrollbarWidth: "none" }}>
          {categories.map(c => (
            <button key={c.slug} onClick={() => { setActiveCat(c.slug); setFocusedIdx(0); }}
              className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${activeCat === c.slug ? "bg-yellow-500 text-slate-900" : "bg-slate-800 text-slate-300 active:bg-slate-700"}`}>
              {c.name}
              {c.low > 0 && <span className="ml-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{c.low}</span>}
            </button>
          ))}
        </div>
      </div>

      {section && (
        <div className="shrink-0 bg-slate-950 px-4 pt-2 text-center">
          <a href={section.href} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-teal-200 focus-visible:outline-2 focus-visible:outline-yellow-400">
            M3935 · {section.name} equipment guide <span aria-hidden="true">↗</span><span className="sr-only"> opens in a new tab</span>
          </a>
        </div>
      )}

      {/* ══ SEARCH (collapsible on mobile) ══ */}
      <div className="shrink-0 bg-slate-950">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-8 py-2">
          <div className="relative">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-slate-500 absolute left-3 top-1/2 -translate-y-1/2"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
            <input type="text" value={search} aria-label="Search inventory" onChange={e => { setSearch(e.target.value); setFocusedIdx(0); }} placeholder="Search..."
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-yellow-500/40" />
          </div>
        </div>
      </div>

      {/* ══ COLUMN HEADERS (desktop only) ══ */}
      <div className="shrink-0 hidden md:block bg-slate-800/50 border-b border-slate-700">
        <div className="max-w-[1000px] mx-auto px-10 lg:px-16">
          <div className="grid grid-cols-[1fr_60px_90px_60px_80px] gap-2 py-2 text-[10px] text-slate-500 uppercase tracking-wider font-bold px-10">
            <div className="pl-4">Item</div>
            <div className="text-center">PAR</div>
            <div className="text-center">Stock</div>
            <div className="text-center">Need</div>
            <div className="text-center">Expired</div>
          </div>
        </div>
      </div>

      {/* ══ ITEMS ══ */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-10 lg:px-16 py-2 pb-20">
          {(() => {
            let gIdx = 0;
            return groups.map((g, gi) => (
              <div key={gi} className="mb-3">
                {/* Section header */}
                <div className="sticky top-0 z-10 bg-slate-950 py-1.5">
                  <div className="bg-slate-800 border-l-4 border-yellow-400 rounded-r-lg px-4 py-2 flex items-center gap-2">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-yellow-400 shrink-0"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
                    <span className="text-yellow-400 text-[11px] font-bold uppercase tracking-wide flex-1">{g.loc}</span>
                    <span className="text-slate-500 text-[10px]">{g.items.length}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-px">
                  {g.items.map((item, idx) => {
                    const thisIdx = gIdx++;
                    return <ItemRow key={`${item.id}:${item.version}`} item={item} guideHref={guide?.item(item)} isSaving={!!saving[item.id]} onSave={u => saveItem(item, u)} even={idx % 2 === 0} focused={listening && thisIdx === focusedIdx} />;
                  })}
                </div>
              </div>
            ));
          })()}

          {filtered.length === 0 && <div className="text-center py-20 text-slate-600">{search ? "No matches" : "No items"}</div>}
        </div>
      </div>

      {/* ══ SUBMIT MODAL ══ */}
      {showSubmit && (
        <dialog ref={modal} aria-label="Submit Count" onCancel={event => { event.preventDefault(); closeReview(); }}
          className="m-auto bg-transparent w-full max-w-md max-h-[95dvh] overflow-y-auto p-4 backdrop:bg-black/70">
          <div className="bg-slate-800 border border-slate-600 rounded-2xl p-5 w-full max-w-md shadow-2xl">
            <h2 className="text-lg font-black text-white mb-1">Submit Count</h2>
            <p className="text-slate-400 text-sm mb-3">{editedCount} items edited</p>
            <textarea disabled={submitting} maxLength={1000} aria-label="Submission notes" value={submitNotes} onChange={e => setSubmitNotes(e.target.value)} placeholder="Notes (optional)" rows={2}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none mb-3 resize-none" />
            <div style={{ marginBottom: 14 }}>
              <SignaturePad disabled={submitting} value={signature} onChange={setSignature} label="Sign to certify count" height={150} />
            </div>
            {saveError && <p role="alert" className="mb-3 text-red-200">{saveError}</p>}
            <div className="flex gap-3">
              <button disabled={submitting} onClick={closeReview} className="flex-1 py-3 border border-slate-600 rounded-xl text-slate-300 font-semibold text-sm">Cancel</button>
              <button onClick={handleSubmit} disabled={submitting || !signature} className="flex-1 py-3 bg-emerald-500 text-white font-bold text-sm rounded-xl disabled:opacity-50">{submitting ? "..." : !signature ? "Sign to enable" : "Submit"}</button>
            </div>
          </div>
        </dialog>
      )}

      {/* ══ VOICE PANEL — shows when mic is active ══ */}
      {listening && (
        <div className="fixed bottom-0 left-0 right-0 z-[10000] bg-slate-900 border-t border-red-500/30 shadow-2xl" style={{ paddingBottom: "env(safe-area-inset-bottom, 8px)" }}>
          <div className="max-w-[1000px] mx-auto px-4 py-3">
            <div className="flex items-center gap-3">
              {/* Pulsing mic indicator */}
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
              </div>
              {/* Current item + last heard */}
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-bold truncate">
                  {filtered[focusedIdx]?.name ?? "No item selected"}
                </div>
                <div className="text-slate-400 text-xs truncate">
                  {lastHeard || "Say a number · next · go back · erase · skip · expired 2"}
                </div>
              </div>
              {/* Stop button */}
              <button onClick={toggleSpeech} className="shrink-0 px-4 py-2 rounded-xl bg-red-500/20 text-red-400 text-sm font-bold active:bg-red-500/30">
                Stop
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && !listening && <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[10000] bg-slate-800 border border-slate-600 rounded-xl px-4 py-2.5 text-sm text-white shadow-2xl">{toast}</div>}
    </div>
  );
}

/* ══ ITEM ROW — responsive: stacked on mobile, grid on desktop ══ */

function ItemRow({ item, isSaving, onSave, even, focused, guideHref }: {
  guideHref?: string;
  item: Item; isSaving: boolean; even: boolean; focused?: boolean;
  onSave: (u: { currentStock?: number; expiredQty?: number; notes?: string }) => Promise<boolean>;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (focused && rowRef.current) rowRef.current.scrollIntoView({ behavior: "smooth", block: "center" }); }, [focused]);

  const [stock, setStock] = useState(item.currentStock === 0 ? "" : String(item.currentStock));
  const [expired, setExpired] = useState(item.expiredQty === 0 ? "" : String(item.expiredQty));
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState(item.notes ?? "");

  async function commitStock() {
    const v = Number(stock);
    if (v !== item.currentStock && !await onSave({ currentStock: v })) setStock(String(item.currentStock));
  }
  async function commitExpired() {
    const v = Number(expired);
    if (v !== item.expiredQty && !await onSave({ expiredQty: v })) setExpired(String(item.expiredQty));
  }
  async function commitNotes() {
    if (notes !== (item.notes ?? "") && !await onSave({ notes })) setNotes(item.notes ?? "");
  }

  const need = calcNeed(item);
  const needsOrder = need > 0;
  const title = (
    <span className="block">
      <span className={`block font-semibold leading-snug break-words text-[15px] md:text-sm ${needsOrder ? "text-amber-300" : "text-white"}`}>{item.name}</span>
      {item.vendorSource && <span className="block text-[11px] text-slate-400 mt-0.5">{item.vendorSource}</span>}
    </span>
  );
  const itemHeading = guideHref ? (
    <div className="flex items-center gap-2">
      <a href={guideHref} target="_blank" rel="noopener noreferrer"
        aria-label={`Locate ${item.name} on M3935 in a new tab`}
        className="group min-w-0 flex-1 rounded-md text-left focus-visible:outline-2 focus-visible:outline-yellow-400">
        {title}
        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-200 group-hover:underline">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
          Locate in M3935 <span aria-hidden="true">↗</span>
        </span>
      </a>
      <button type="button" onClick={() => setShowNotes(!showNotes)} aria-expanded={showNotes}
        aria-label={`Notes for ${item.name}`} className="shrink-0 min-h-10 rounded-lg border border-slate-700 px-2 text-xs font-semibold text-slate-300">
        {notes ? "Notes •" : "Notes"}
      </button>
    </div>
  ) : <button type="button" onClick={() => setShowNotes(!showNotes)} className="text-left w-full" aria-expanded={showNotes}>{title}</button>;

  return (
    <div ref={rowRef} className={`transition-colors ${focused ? "bg-yellow-500/10 ring-1 ring-yellow-500/30 ring-inset" : even ? "bg-slate-900/80" : "bg-slate-900/40"} ${isSaving ? "opacity-60" : ""}`}>

      {/* ── MOBILE layout (stacked) ── */}
      <div className="md:hidden px-4 py-3">
        {/* Item name row */}
        <div className="mb-2">{itemHeading}</div>

        {/* Values row — 4 columns, big touch targets */}
        <div className="grid grid-cols-4 gap-2">
          {/* PAR */}
          <div className="text-center">
            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">PAR</div>
            <div className="text-lg text-slate-400 font-bold">{item.par}</div>
          </div>

          {/* Stock */}
          <div className="text-center">
            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Stock</div>
            <input type="number" inputMode="numeric" disabled={isSaving} aria-label={`Stock for ${item.name}`} min={0} max={MAX_INVENTORY_QUANTITY} step={1} value={stock} onChange={e => setStock(e.target.value)}
              onBlur={commitStock} onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()} placeholder="—"
              className={`w-full px-1 py-2 text-center rounded-xl border text-lg font-black focus:outline-none focus:ring-2 focus:ring-yellow-500/50 ${
                item.currentStock > 0 ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-slate-800 border-slate-600 text-slate-400"
              }`} />
          </div>

          {/* Need */}
          <div className="text-center">
            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Need</div>
            {item.skipOrder ? (
              <div className="text-xs text-slate-600 font-bold pt-2">SKIP</div>
            ) : needsOrder ? (
              <div className="text-lg font-black text-red-400 bg-red-500/10 rounded-xl py-2">{need}</div>
            ) : (
              <div className="text-lg text-slate-700 pt-2">—</div>
            )}
          </div>

          {/* Expired */}
          <div className="text-center">
            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Exp</div>
            <input type="number" inputMode="numeric" disabled={isSaving} aria-label={`Expired for ${item.name}`} min={0} max={MAX_INVENTORY_QUANTITY} step={1} value={expired} onChange={e => setExpired(e.target.value)}
              onBlur={commitExpired} onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()} placeholder="—"
              className={`w-full px-1 py-2 text-center rounded-xl border text-lg font-bold focus:outline-none focus:ring-2 focus:ring-yellow-500/50 ${
                item.expiredQty > 0 ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-slate-800 border-slate-600 text-slate-500"
              }`} />
          </div>
        </div>
      </div>

      {/* ── DESKTOP layout (single grid row) ── */}
      <div className="hidden md:grid grid-cols-[1fr_60px_90px_60px_80px] gap-2 items-center px-10 py-3">
        <div className="pl-4 pr-4 min-w-0">
          {itemHeading}
        </div>
        <div className="text-center text-sm text-slate-400 font-mono font-semibold">{item.par}</div>
        <div className="flex justify-center">
          <input type="number" inputMode="numeric" disabled={isSaving} aria-label={`Stock for ${item.name}`} min={0} max={MAX_INVENTORY_QUANTITY} step={1} value={stock} onChange={e => setStock(e.target.value)}
            onBlur={commitStock} onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()} placeholder="—"
            className={`w-[70px] px-2 py-1.5 text-center rounded-lg border text-sm font-bold focus:outline-none focus:ring-2 focus:ring-yellow-500/40 ${
              item.currentStock > 0 ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-slate-800 border-slate-600 text-slate-400"
            }`} />
        </div>
        <div className="text-center">
          {item.skipOrder ? <span className="text-[10px] text-slate-600 font-bold">SKIP</span>
          : needsOrder ? <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-red-500/15 text-red-400 text-sm font-black">{need}</span>
          : <span className="text-slate-600">—</span>}
        </div>
        <div className="flex justify-center">
          <input type="number" inputMode="numeric" disabled={isSaving} aria-label={`Expired for ${item.name}`} min={0} max={MAX_INVENTORY_QUANTITY} step={1} value={expired} onChange={e => setExpired(e.target.value)}
            onBlur={commitExpired} onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()} placeholder="—"
            className={`w-[70px] px-2 py-1.5 text-center rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/40 ${
              item.expiredQty > 0 ? "bg-red-500/10 border-red-500/30 text-red-400 font-bold" : "bg-slate-800 border-slate-600 text-slate-500"
            }`} />
        </div>
      </div>

      {/* Notes */}
      {showNotes && (
        <div className="px-4 md:px-14 pb-3">
          <input type="text" aria-label={`Notes for ${item.name}`} disabled={isSaving} maxLength={MAX_INVENTORY_NOTE_LENGTH} value={notes} onChange={e => setNotes(e.target.value)} onBlur={commitNotes}
            onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()} placeholder="Add notes..."
            className="w-full px-3 py-2 rounded-xl border border-slate-600 bg-slate-800 text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-yellow-500/40" />
        </div>
      )}
    </div>
  );
}
