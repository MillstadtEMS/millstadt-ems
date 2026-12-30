"use client";

/**
 * Employee side: review + sign a form pushed to me. Reuses the registry
 * spec to render the same field layout the admin sees, with the editor
 * tuned for an employee:
 *  - Only employee signatures are capturable here (manager signatures
 *    are filled on the admin side before push).
 *  - On signature submit, the form auto-finalizes server-side.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import SignaturePad from "@/components/lounge/SignaturePad";

interface FieldSpec { key: string; label: string; type: string; helpText?: string; options?: string[]; required?: boolean; rows?: number }
interface SectionSpec { title: string; intro?: string; fields: FieldSpec[] }
interface SignatureSpec { who: string; label: string; required: boolean; certificationText: string; allowRefusal?: boolean }
interface FormSpecDto { id: string; label: string; pdfTitle: string; sections: SectionSpec[]; signatures: SignatureSpec[] }
interface FormSignature { who: string; printedName: string; signatureDataUrl: string; role: string; signedAt: string }
interface FormDto {
  id: string; formType: string; status: string;
  data: Record<string, unknown>;
  signed: boolean;
  editableKeys: string[];
  updatedAt: string;
  pdfUrl: string | null;
  pdfFilename: string | null;
  finalizedAt: string | null;
}

export default function EmployeeFormFillPage() {
  const { id } = useParams<{ id: string }>();
  return <EmployeeForm key={id} id={id} />;
}

function EmployeeForm({ id }: { id: string }) {
  const router = useRouter();
  const submitting = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<FormDto | null>(null);
  const [spec, setSpec] = useState<FormSpecDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<null | { kind: "ok" | "err"; text: string }>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let active = true;
    async function load() {
      try {
        const response = await fetch(`/api/lounge/forms/${encodeURIComponent(id)}`, {
          cache: "no-store", signal: controller.signal,
        });
        if (!active) return;
        if (response.status === 401) { router.replace("/lounge/login"); return; }
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (data.form?.id !== id || !Array.isArray(data.form.editableKeys) || !Array.isArray(data.spec?.sections)) throw new Error();
        if (active) { setForm(data.form); setSpec(data.spec); }
      } catch {
        if (active) setStatus({ kind: "err", text: "Could not load this form. Check your connection or return to My forms." });
      } finally { clearTimeout(timeout); }
    }
    void load();
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [id, router, attempt]);

  function setData(k: string, v: unknown) {
    setForm((f) => f ? { ...f, data: { ...f.data, [k]: v } } : f);
  }

  if (!form || !spec) {
    return (
      <main className="min-h-screen bg-[#040d1a] text-slate-200 p-8">
        {status ? (
          <>
            <p role="alert">{status.text}</p>
            <button className="py-3 pr-6 underline" onClick={() => { setStatus(null); setAttempt(n => n + 1); }}>Try again</button>
            <Link href="/lounge/forms" className="py-3 underline">My forms</Link>
          </>
        ) : <p role="status">Loading form…</p>}
      </main>
    );
  }

  const employeeSigSpec = spec.signatures.find((s) => s.who === "employee");

  const finalized = form.status !== "draft";

  return (
    <div className="min-h-screen bg-[#040d1a] text-slate-100" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      <header className="border-b border-white/10 bg-[#071428]/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-5 py-1 flex items-center gap-4">
          <Link href="/lounge" className="inline-flex min-h-11 items-center pr-3 text-slate-300 hover:text-white text-sm">← Lounge</Link>
          <div className="ml-auto text-xs uppercase tracking-[0.18em] text-slate-500">{form.status}</div>
        </div>
        <div className="max-w-3xl mx-auto px-5 pb-4">
          <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#f0b429]">{spec.label}</div>
          <h1 className="text-2xl font-black text-white mt-1">{spec.pdfTitle}</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 py-6 space-y-4">
        {finalized && form.pdfUrl && (
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm">
            <strong className="text-emerald-300">Signed and on file.</strong>{" "}
            <a className="text-[#f0b429] underline" href={form.pdfUrl} target="_blank" rel="noopener noreferrer">Open PDF</a>
          </div>
        )}

        <fieldset disabled={busy} className="grid min-w-0 gap-4">
        {spec.sections.map((section) => {
          return (
          <section key={section.title} className="bg-[rgba(7,20,40,0.55)] border border-white/8 rounded-2xl p-5">
            <h2 className="text-white font-black text-lg">{section.title}</h2>
            {section.intro && <p className="text-slate-400 text-sm mt-1">{section.intro}</p>}
            <div className="mt-3 grid gap-3">
              {section.fields.map((field) => {
                const value = form.data[field.key];
                const display = value === null || value === undefined || value === "" ? "—" : String(value);
                const editable = form.editableKeys.includes(field.key);
                if (editable) {
                  if (field.type === "longtext") {
                    return (
                      <label key={field.key} className="block">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">{field.label}{field.required && " *"}</span>
                        {field.helpText && <span className="block text-xs text-slate-500 mt-1">{field.helpText}</span>}
                        <textarea rows={field.rows ?? 4} value={String(value ?? "")} onChange={(e) => setData(field.key, e.target.value)}
                          className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
                      </label>
                    );
                  }
                  if (field.type === "select") {
                    return (
                      <label key={field.key} className="block">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">{field.label}{field.required && " *"}</span>
                        <select value={String(value ?? "")} onChange={(e) => setData(field.key, e.target.value)}
                          className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
                          <option value="">Select…</option>
                          {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </label>
                    );
                  }
                  if (field.type === "checkbox") {
                    return (
                      <label key={field.key} className="flex items-center gap-2 text-sm text-slate-300">
                        <input type="checkbox" checked={Boolean(value)} onChange={(e) => setData(field.key, e.target.checked)} style={{ accentColor: "#f0b429" }} />
                        <span>{field.label}{field.required && " *"}</span>
                      </label>
                    );
                  }
                  const inputType = field.type === "date" ? "date" : field.type === "datetime" ? "datetime-local" : field.type === "number" ? "number" : "text";
                  return (
                    <label key={field.key} className="block">
                      <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">{field.label}{field.required && " *"}</span>
                      {field.helpText && <span className="block text-xs text-slate-500 mt-1">{field.helpText}</span>}
                      <input type={inputType} value={String(value ?? "")} onChange={(e) => setData(field.key, e.target.value)}
                        className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
                    </label>
                  );
                }
                return (
                  <div key={field.key}>
                    <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">{field.label}</div>
                    <div className="text-slate-200 text-sm mt-1 whitespace-pre-wrap">{display}</div>
                  </div>
                );
              })}
            </div>
          </section>
          );
        })}

        {form.signed && !finalized && !status && (
          <p role="status">Signature received. Awaiting review.</p>
        )}
        {employeeSigSpec && !form.signed && !finalized && (
          <EmployeeSign
            spec={employeeSigSpec}
            busy={busy}
            onSign={async (sig) => {
              if (submitting.current) return;
              submitting.current = true;
              setBusy(true);
              setStatus(null);
              try {
                const data = Object.fromEntries(form.editableKeys.map(key => [key, form.data[key]]));
                const response = await fetch(`/api/lounge/forms/${encodeURIComponent(form.id)}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ updatedAt: form.updatedAt, data, signature: { ...sig, who: "employee" } }),
                  signal: AbortSignal.timeout(45000),
                });
                if (response.status === 401) { router.replace("/lounge/login"); return; }
                const receipt = await response.json();
                if (!response.ok) {
                  if (receipt.signed) setForm({ ...form, signed: true, editableKeys: [] });
                  setStatus({ kind: "err", text: receipt.error ?? "Could not submit your signature." });
                  return;
                }
                if (receipt.finalized && !receipt.form) { router.replace("/lounge/forms"); return; }
                if (receipt.form?.id !== form.id || !receipt.form.signed) throw new Error();
                setForm(receipt.form);
                setStatus({ kind: "ok", text: receipt.finalized ? "Signed and finalized." : "Signature received. Awaiting review." });
              } catch {
                setStatus({ kind: "err", text: "Could not confirm your signature. Check My forms before trying again." });
              } finally {
                submitting.current = false;
                setBusy(false);
              }
            }}
          />
        )}

        </fieldset>
        {status && (
          <div role={status.kind === "ok" ? "status" : "alert"} className={`text-sm font-bold ${status.kind === "ok" ? "text-emerald-300" : "text-red-300"}`}>{status.text}</div>
        )}
        {busy && <div role="status" className="text-slate-400 text-sm">Submitting…</div>}
      </main>
    </div>
  );
}

function EmployeeSign({ spec, busy, onSign }: { spec: SignatureSpec; busy: boolean; onSign: (sig: Omit<FormSignature, "who">) => Promise<void> }) {
  const [printedName, setPrintedName] = useState("");
  const [role, setRole] = useState("Employee");
  const [data, setData] = useState<string | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);
  return (
    <section className="bg-[rgba(7,20,40,0.55)] border border-white/8 rounded-2xl p-5">
      <h2 className="text-white font-black text-lg">{spec.label}{spec.required && " *"}</h2>
      <p className="text-slate-400 text-sm mt-1">{spec.certificationText}</p>
      <div className="mt-3 grid sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Printed name</span>
          <input value={printedName} onChange={(e) => setPrintedName(e.target.value)}
            className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
        </label>
        <label className="block">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Role / title</span>
          <input value={role} onChange={(e) => setRole(e.target.value)}
            className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
        </label>
      </div>
      <div ref={padRef} className="mt-3">
        <SignaturePad disabled={busy} value={data} onChange={setData} height={160} />
      </div>
      <button type="button"
        disabled={busy || !printedName.trim() || !data}
        onClick={() => onSign({ printedName: printedName.trim(), signatureDataUrl: data!, role: role.trim() || "Employee", signedAt: new Date().toISOString() })}
        className="mt-3 bg-[#f0b429] hover:bg-[#fbbf3a] text-[#040d1a] font-black uppercase tracking-wider text-xs px-5 py-2.5 rounded-lg disabled:opacity-50">
        {busy ? "Submitting…" : "Sign & submit"}
      </button>
    </section>
  );
}
