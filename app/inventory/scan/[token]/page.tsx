"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { isInventoryQrToken, MAX_INVENTORY_QUANTITY } from "@/lib/inventory/mutation-security";
import { useParams, useRouter } from "next/navigation";

interface ScanItem {
  id: string;
  name: string;
  location?: string | null;
  categoryName: string;
  par?: number;
  currentStock?: number;
  expiredQty?: number;
  qtyToOrder?: number;
  version?: number;
  requiresAuthentication: boolean;
}

interface QueuedUpdate {
  token: string;
  item: ScanItem;
  recommendedQty: number;
  notes: string;
  idempotencyKey: string;
}

export default function QrScanPage() {
  const { token } = useParams<{ token: string }>();
  return <ScanSession key={token} initialToken={token} />;
}

// Batches stay in this page only. Never store stock, notes or QR tokens in
// browser storage where a second crew member could inherit an open count.
function ScanSession({ initialToken }: { initialToken: string }) {
  const router = useRouter();
  const [token, setToken] = useState(initialToken);
  const [nextCode, setNextCode] = useState("");
  const pending = useRef(false);
  const lastSave = useRef<{ token: string; body: string; key: string } | null>(null);
  const batchKey = useRef<string | null>(null);
  const [item, setItem] = useState<ScanItem | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState("");
  const [notes, setNotes] = useState("");
  const [queue, setQueue] = useState<QueuedUpdate[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [summaryPending, setSummaryPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchItem = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      if (!isInventoryQrToken(token)) { setError("Invalid or expired QR code"); return; }
      const res = await fetch(`/api/inventory/scan/${token}`, { cache: "no-store", signal });
      const data = await res.json();
      if (signal?.aborted) return;
      if (!res.ok) { setError(data.error || "Invalid QR code"); return; }
      if (typeof data?.name !== "string" || typeof data.requiresAuthentication !== "boolean" ||
          (!data.requiresAuthentication && (!Number.isInteger(data.version) || !Number.isInteger(data.currentStock)))) {
        setError("Could not read the inventory item.");
        return;
      }
      setItem(data);
      setQty(data.requiresAuthentication ? "" : String(data.currentStock));
      setNotes("");
    } catch {
      if (!signal?.aborted) setError("Connection error");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchItem(controller.signal);
    return () => controller.abort();
  }, [fetchItem]);

  function quantity() {
    const value = Number(qty);
    if (!qty.trim() || !Number.isInteger(value) || value < 0 || value > MAX_INVENTORY_QUANTITY) {
      setError("Enter a whole number from 0 to 100000.");
      return null;
    }
    return value;
  }

  function addToQueue() {
    if (pending.current || !item || item.requiresAuthentication || typeof item.version !== "number") return;
    const recommendedQty = quantity();
    if (recommendedQty === null) return;
    const entry = { token, item, recommendedQty, notes, idempotencyKey: crypto.randomUUID() };
    setQueue(q => [...q.filter(row => row.item.id !== item.id), entry]);
    setItem(null);
    setError("");
  }

  function loadNext() {
    if (pending.current) return;
    let code = nextCode.trim();
    if (!isInventoryQrToken(code)) {
      try {
        const url = new URL(code, window.location.origin);
        code = url.origin === window.location.origin ? url.pathname.match(/^\/inventory\/scan\/([a-z0-9_-]+)\/?$/i)?.[1] ?? "" : "";
      } catch { code = ""; }
    }
    if (!isInventoryQrToken(code)) { setError("Enter a valid inventory QR code or scan link."); return; }
    if (queue.some(entry => entry.token === code)) { setError("Item already queued. Remove it before scanning again."); return; }
    setNextCode("");
    if (token === code) void fetchItem();
    else setToken(code);
  }

  async function saveDirectly() {
    if (pending.current || !item || item.requiresAuthentication || typeof item.version !== "number") return;
    const currentStock = quantity();
    if (currentStock === null) return;
    pending.current = true;
    setSaving(true);
    setError("");
    try {
      const body = JSON.stringify({ currentStock, notes: notes || undefined, version: item.version });
      if (lastSave.current?.token !== token || lastSave.current.body !== body) {
        lastSave.current = { token, body, key: crypto.randomUUID() };
      }
      const res = await fetch(`/api/inventory/scan/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Idempotency-Key": lastSave.current.key },
        body,
      });
      if (res.status === 401) {
        router.push(`/lounge/login?next=${encodeURIComponent(`/inventory/scan/${token}`)}`);
        return;
      }
      const data = await res.json().catch(() => null);
      if (res.status === 409 && data?.item) {
        setItem(data.item);
        setError("Item was updated by someone else. Please review and try again.");
      } else if (res.ok && data?.ok === true) {
        setSubmitted(true);
      } else {
        setError(data?.error || "Inventory update failed.");
      }
    } catch {
      setError("Save failed — check connection");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  async function submitQueue() {
    if (pending.current || !queue.length) return;
    pending.current = true;
    setSubmitting(true);
    setError("");
    try {
      // Keep keys across retries. If the summary fails after items were
      // committed, retry only the summary, never replay an edited batch.
      if (!batchKey.current) {
        for (const entry of queue) {
          const response = await fetch(`/api/inventory/scan/${entry.token}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "Idempotency-Key": entry.idempotencyKey },
            body: JSON.stringify({
              currentStock: entry.recommendedQty,
              notes: entry.notes || undefined,
              version: entry.item.version,
            }),
          });
          if (response.status === 401) {
            router.push(`/lounge/login?next=${encodeURIComponent(`/inventory/scan/${entry.token}`)}`);
            return;
          }
          const result = await response.json().catch(() => null);
          if (!response.ok || result?.ok !== true) {
            setError(`${entry.item.name}: ${result?.error || "Could not update item."}`);
            return;
          }
        }
        batchKey.current = crypto.randomUUID();
        setSummaryPending(true);
      }
      const summary = await fetch("/api/inventory/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": batchKey.current },
        body: JSON.stringify({
          purpose: "qr-batch", itemsUpdated: queue.length,
          notes: `QR scan batch: ${queue.map(q => q.item.name).join(", ")}`.slice(0, 1000),
        }),
      });
      if (summary.status === 401) {
        router.push(`/lounge/login?next=${encodeURIComponent(`/inventory/scan/${token}`)}`);
        return;
      }
      if (!summary.ok || (await summary.json())?.ok !== true) throw new Error();
      setSubmitted(true);
      setQueue([]);
    } catch {
      setError(batchKey.current ? "Counts saved. Summary not confirmed. Retry the summary." : "Could not confirm all counts. Retry the batch.");
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#000000]">
        <div className="text-slate-500">Loading...</div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#000000] px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-8 h-8 fill-emerald-400"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
          </div>
          <h1 className="text-2xl font-black text-white mb-2">Updated</h1>
          <p className="text-slate-400 text-sm">Inventory has been updated. You can close this page.</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-black px-4 py-8 text-white">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-bold mb-4">{queue.length ? `Queued Items (${queue.length})` : "QR Code Error"}</h1>
          {error && <p role="alert" className="text-amber-300 mb-4">{error}</p>}
          {queue.map(q => (
            <div key={q.token} className="flex items-center justify-between border-b border-white/15 py-2">
              <div>{q.item.name} · Qty: {q.recommendedQty}</div>
              {!summaryPending && <button disabled={submitting} className="px-3 min-h-11 text-red-300"
                onClick={() => {
                  setQueue(entries => entries.filter(entry => entry.token !== q.token));
                  setError("");
                  if (queue.length === 1) void fetchItem();
                }}>Remove</button>}
            </div>
          ))}
          {!!queue.length && (
            <>
              {!summaryPending && (
                <form className="my-5" onSubmit={event => { event.preventDefault(); loadNext(); }}>
                  <label htmlFor="next-scan">Scan or paste the next QR link here</label>
                  <input id="next-scan" value={nextCode} disabled={submitting} autoComplete="off"
                    onChange={event => setNextCode(event.target.value)}
                    className="my-2 w-full border border-white/40 rounded p-3 bg-black" />
                  <button disabled={submitting || !nextCode.trim()} className="min-h-11 w-full text-yellow-300 border rounded disabled:opacity-50">Load item</button>
                </form>
              )}
              <button onClick={submitQueue} disabled={submitting}
                className="mt-4 w-full min-h-11 bg-emerald-400 text-black font-bold rounded disabled:opacity-50">
                {submitting ? "Submitting..." : summaryPending ? "Retry summary" : "Submit All"}
              </button>
            </>
          )}
          {!queue.length && isInventoryQrToken(token) && (
            <button onClick={() => fetchItem()} className="min-h-11 px-4 text-yellow-300 border rounded">Try again</button>
          )}
        </div>
      </div>
    );
  }

  if (item?.requiresAuthentication) {
    const nextPath = `/inventory/scan/${token}`;
    return (
      <div className="min-h-screen bg-[#000000] px-4 py-8">
        <div className="mx-auto max-w-md border border-white/10 bg-[#101010] p-6">
          <div className="text-[#f5bf46] text-xs font-bold uppercase tracking-wider">QR Scan</div>
          <h1 className="mt-2 text-2xl font-black text-white">{item.name}</h1>
          <p className="mt-1 text-sm text-slate-400">{item.categoryName}</p>
          <p className="mt-6 text-sm leading-relaxed text-slate-300">
            Sign in with your Employee Lounge account to view quantities or update this item.
          </p>
          <a
            href={`/lounge/login?next=${encodeURIComponent(nextPath)}`}
            className="mt-6 block bg-[#f5bf46] px-4 py-3 text-center text-sm font-black text-[#000000]"
          >
            Employee Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] px-4 py-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-[#f5bf46]/10 border border-[#f5bf46]/20 rounded-full px-3 py-1 mb-3">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#f5bf46]"><path d="M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zM13 3v8h8V3h-8zm6 6h-4V5h4v4zM13 13h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm4 0h2v2h-2v-2zm-2-2h2v2h-2v-2z"/></svg>
            <span className="text-[#f5bf46] text-xs font-bold uppercase tracking-wider">QR Scan</span>
          </div>
          <h1 className="text-xl font-black text-white">{item?.name}</h1>
          <p className="text-slate-500 text-sm mt-1">{item?.categoryName}</p>
        </div>

        {error && (
          <div role="alert" className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 text-amber-400 text-sm mb-4">
            {error}
          </div>
        )}

        {/* Item info */}
        <div className="bg-[#101010] border border-white/10 rounded-2xl p-5 mb-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">Location</div>
              <div className="text-white text-sm font-medium">{item?.location ?? "—"}</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">Category</div>
              <div className="text-white text-sm font-medium">{item?.categoryName}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#000000] rounded-xl p-3 text-center">
              <div className="text-2xl font-black text-white">{item?.par ?? 0}</div>
              <div className="text-slate-500 text-[10px] uppercase tracking-wider mt-1">PAR</div>
            </div>
            <div className="bg-[#000000] rounded-xl p-3 text-center">
              <div className={`text-2xl font-black ${(item?.qtyToOrder ?? 0) > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                {item?.currentStock ?? 0}
              </div>
              <div className="text-slate-500 text-[10px] uppercase tracking-wider mt-1">Stock</div>
            </div>
            <div className="bg-[#000000] rounded-xl p-3 text-center">
              <div className={`text-2xl font-black ${(item?.qtyToOrder ?? 0) > 0 ? "text-red-400" : "text-slate-600"}`}>
                {item?.qtyToOrder ?? 0}
              </div>
              <div className="text-slate-500 text-[10px] uppercase tracking-wider mt-1">Need</div>
            </div>
          </div>
        </div>

        {/* Update form */}
        <div className="bg-[#101010] border border-white/10 rounded-2xl p-5 mb-4">
          <h2 className="text-white font-bold text-sm mb-3">Update Stock</h2>

          <div className="mb-3">
            <label htmlFor="scan-quantity" className="text-slate-300 text-xs uppercase tracking-wider mb-1 block">Current Quantity</label>
            <input
              id="scan-quantity" type="number" disabled={saving}
              inputMode="numeric"
              min={0}
              max={100000}
              step={1}
              value={qty}
              onChange={e => setQty(e.target.value)}
              className="w-full px-4 py-3 bg-[#000000] border border-white/10 rounded-xl text-white text-lg font-bold text-center focus:outline-none focus:border-[#f5bf46]/50"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="scan-notes" className="text-slate-300 text-xs uppercase tracking-wider mb-1 block">Notes (optional)</label>
            <input
              id="scan-notes" type="text" disabled={saving}
              maxLength={500}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add a note..."
              className="w-full px-4 py-2.5 bg-[#000000] border border-white/10 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-[#f5bf46]/50"
            />
          </div>

          <div className="flex gap-3">
            <button
              disabled={saving || submitting} onClick={addToQueue}
              className="flex-1 py-3 border border-[#f5bf46]/30 text-[#f5bf46] font-bold rounded-xl hover:bg-[#f5bf46]/10 transition-colors"
            >
              Queue & Scan More
            </button>
            <button
              onClick={saveDirectly}
              disabled={saving || submitting || !!queue.length}
              className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Now"}
            </button>
          </div>
        </div>

        {/* Queue */}
        {queue.length > 0 && (
          <div className="bg-[#101010] border border-white/10 rounded-2xl p-5">
            <h2 className="text-white font-bold text-sm mb-3">Queued Updates ({queue.length})</h2>
            {queue.map((q, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <div className="text-white text-sm font-semibold">{q.item.name}</div>
                  <div className="text-slate-500 text-xs">{q.item.location}</div>
                </div>
                <div className="text-right">
                  <div className="text-[#f5bf46] font-bold">{q.recommendedQty}</div>
                  <button
                    onClick={() => setQueue(queue.filter((_, j) => j !== i))}
                    className="text-red-400 text-xs hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <p className="text-slate-300 mt-3">Queue this count or return to your queued items first.</p>
            <button
              onClick={() => { setItem(null); setError(""); }}
              disabled={submitting}
              className="w-full mt-3 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl disabled:opacity-50"
            >
              Return to queued items
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
