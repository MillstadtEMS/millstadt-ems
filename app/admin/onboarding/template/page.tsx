"use client";

/**
 * Onboarding template editor. Admins can:
 *  - Add / rename / deactivate sections, reorder via ↑↓
 *  - Add / edit / deactivate / delete items inside a section
 *  - Toggle item flags: required, has_upload, has_expiration, has_notes,
 *    has_verification, share_save_to_file, share_email_employee,
 *    share_email_admin
 *  - Move items between sections via the section dropdown
 *
 * Changes apply to ALL new records. Existing records snapshot their
 * progress rows on creation, so newly-added items don't appear there
 * until a new record starts (this matches the user's stated intent of
 * not retroactively rewriting in-progress checklists).
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ItemRow, SectionRow } from "@/lib/lounge/onboarding/types";

const endpoint = "/api/admin/onboarding/template";

export default function TemplateEditorPage() {
  const router = useRouter();
  const [me, setMe] = useState<{ isAdmin: boolean } | null>(null);
  const [sections, setSections] = useState<SectionRow[]>([]);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newItemBySection, setNewItemBySection] = useState<Record<string, string>>({});

  const writing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch(endpoint, { cache: "no-store", signal: signal ?? AbortSignal.timeout(20000) });
    if (!response.ok) throw Error("Unable to load template");
    const data = await response.json();
    if (!Array.isArray(data?.sections) || !Array.isArray(data?.items)) throw Error("Incomplete template");
    if (signal?.aborted) return;
    setSections(data.sections);
    setItems(data.items);
    setReady(true);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    async function start() {
      try {
        const response = await fetch("/api/lounge/me", { cache: "no-store", signal });
        if (response.status === 401 || response.status === 403) { router.push("/lounge/login"); return; }
        if (!response.ok) throw Error("Unable to verify account");
        const data = await response.json();
        if (!data.employee?.isAdmin) { router.push("/lounge"); return; }
        if (controller.signal.aborted) return;
        setMe(data.employee);
        await load(signal);
      } catch {
        if (!controller.signal.aborted) setError("Could not load the onboarding template. Please try again.");
      }
    }
    void start();
    return () => controller.abort();
  }, [router, load, attempt]);

  async function save(path: string, method: "POST" | "PATCH" | "DELETE", body: object | null, message: string, onSaved?: () => void) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setError("");
    setNotice("Saving changes…");
    let saved = false;
    try {
      const response = await fetch(endpoint + path, {
        method, signal: AbortSignal.timeout(20000),
        ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setNotice("");
        setError(typeof result?.error === "string" ? result.error : "Could not save changes. Please try again.");
        return;
      }
      if (!(result?.ok === true || result?.section?.id || result?.item?.id)) throw Error("Unconfirmed save");
      saved = true;
      onSaved?.();
      await load();
      setNotice(message);
    } catch {
      setNotice("");
      setError(saved ? "Changes saved. Reload to see the updated template." : "Could not confirm the save. Reload to check the template before trying again.");
      setReady(false);
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  const itemsBySection = useMemo(() => {
    const m = new Map<string, ItemRow[]>();
    for (const it of items) {
      if (!m.has(it.sectionId)) m.set(it.sectionId, []);
      m.get(it.sectionId)!.push(it);
    }
    for (const arr of m.values()) arr.sort((a, b) => a.displayOrder - b.displayOrder);
    return m;
  }, [items]);

  const orderedSections = useMemo(() => [...sections].sort((a, b) => a.displayOrder - b.displayOrder), [sections]);

  function addSection() {
    const title = newSectionTitle.trim();
    if (title) void save("", "POST", { kind: "section", title }, "Section added.", () => setNewSectionTitle(""));
  }
  function patchSection(id: string, patch: Partial<SectionRow>) {
    void save(`/sections/${id}`, "PATCH", patch, "Section updated.");
  }
  function deleteSection(id: string) {
    if (!writing.current && window.confirm("Delete this unused section and its items? You can hide it instead to keep the template entries.")) {
      void save(`/sections/${id}`, "DELETE", null, "Section deleted.");
    }
  }
  function moveSection(id: string, direction: "up" | "down") {
    void save("", "PATCH", { kind: "section", id, direction, order: orderedSections.map(section => section.id) }, "Section moved.");
  }
  function addItem(sectionId: string) {
    const label = (newItemBySection[sectionId] ?? "").trim();
    if (label) void save("", "POST", { kind: "item", sectionId, label }, "Item added.",
      () => setNewItemBySection((prior) => ({ ...prior, [sectionId]: "" })));
  }
  function patchItem(id: string, patch: Partial<ItemRow>) {
    void save(`/items/${id}`, "PATCH", patch, "Item updated.");
  }
  function deleteItem(id: string) {
    if (!writing.current && window.confirm("Delete this unused item? You can hide it instead to keep the template entry.")) {
      void save(`/items/${id}`, "DELETE", null, "Item deleted.");
    }
  }
  function moveItem(item: ItemRow, direction: "up" | "down") {
    const order = itemsBySection.get(item.sectionId)?.map(peer => peer.id);
    void save("", "PATCH", { kind: "item", id: item.id, sectionId: item.sectionId, direction, order }, "Item moved.");
  }

  const feedback = (
    <div style={{ position: "sticky", top: 72, zIndex: 5 }}>
      {error && (
        <div role="alert" style={{ ...card, borderColor: "#fca5a5", padding: 12 }}>
          {error}{" "}
          <button style={miniBtn} disabled={busy} onClick={() => {
            setError(""); setReady(false); setAttempt((value) => value + 1);
          }}>Reload template</button>
        </div>
      )}
      {notice && <p role="status" style={{ ...card, padding: 12 }}>{notice}</p>}
    </div>
  );
  if (!me || !ready) return error ? feedback : <p role="status" style={{ color: "#becad4", padding: 22 }}>Loading…</p>;

  return (
    <div>
      <header style={{ marginBottom: 18, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
        <div>
          <Link href="/admin/onboarding" style={{ color: "#becad4", fontSize: 12, textDecoration: "none", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700 }}>
            ← Onboarding
          </Link>
          <h1 style={{ margin: "6px 0 0", fontSize: "1.6rem", fontWeight: 900 }}>Onboarding template</h1>
          <p style={{ color: "#becad4", fontSize: 13, marginTop: 4 }}>
            Edit the sections, items, sharing rules, and order of the official checklist. Changes apply to future records.
          </p>
        </div>
      </header>

      {feedback}
      <fieldset disabled={busy} aria-busy={busy} aria-label="Checklist template" style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <section style={{ ...card, padding: 14 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <input
            aria-label="New section title"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            placeholder="Add a new section title…"
            style={{ ...fieldStyle, flex: 1, minWidth: 200 }}
          />
          <button onClick={addSection} disabled={!newSectionTitle.trim()} style={primaryBtn}>+ Add section</button>
        </div>
      </section>

      {!orderedSections.length && <p>No sections yet. Add a section to start the checklist.</p>}
      {orderedSections.map((sec, idx) => {
        const isOpen = openSection === sec.id;
        const its = itemsBySection.get(sec.id) ?? [];
        return (
          <section key={sec.id} style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "14px 16px", flexWrap: "wrap" }}>
              <button aria-expanded={isOpen} onClick={() => setOpenSection(isOpen ? null : sec.id)} style={{ flex: 1, minWidth: 160, textAlign: "left" as const, background: "transparent", border: 0, color: "white", cursor: "pointer", fontFamily: "inherit", padding: 0 }}>
                <span style={{ color: "#becad4", fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", marginRight: 8 }}>Section {idx + 1}</span>
                <span style={{ fontWeight: 900, fontSize: 15 }}>{sec.title}</span>
                <span style={{ color: "#becad4", fontSize: 12, marginLeft: 10 }}>({its.length} items){!sec.active && " · Hidden"}</span>
              </button>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button aria-label={`Move section ${sec.title} up`} onClick={() => moveSection(sec.id, "up")} disabled={idx === 0} style={miniBtn}>↑</button>
                <button aria-label={`Move section ${sec.title} down`} onClick={() => moveSection(sec.id, "down")} disabled={idx === orderedSections.length - 1} style={miniBtn}>↓</button>
                <button onClick={() => patchSection(sec.id, { active: !sec.active })} style={miniBtn}>{sec.active ? "Hide" : "Show"}</button>
                <button aria-label={`Delete section ${sec.title}`} onClick={() => deleteSection(sec.id)} style={dangerMini}>Delete</button>
              </div>
            </div>
            {isOpen && (
              <div style={{ padding: "0 16px 16px" }}>
                <div style={{ marginBottom: 10 }}>
                  <EditableName key={sec.title} name={sec.title} label="Section title"
                    onSave={(title) => patchSection(sec.id, { title })} />
                </div>

                {its.map((it, iIdx) => (
                  <ItemEditor
                    key={it.id}
                    item={it}
                    sections={orderedSections}
                    canMoveUp={iIdx > 0}
                    canMoveDown={iIdx < its.length - 1}
                    onPatch={(patch) => patchItem(it.id, patch)}
                    onDelete={() => deleteItem(it.id)}
                    onMove={(d) => moveItem(it, d)}
                  />
                ))}

                <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input
                    aria-label={`New item for ${sec.title}`}
                    value={newItemBySection[sec.id] ?? ""}
                    onChange={(e) => setNewItemBySection((m) => ({ ...m, [sec.id]: e.target.value }))}
                    placeholder="Add a checklist item…"
                    style={{ ...fieldStyle, flex: 1, minWidth: 200 }}
                  />
                  <button onClick={() => addItem(sec.id)} disabled={!(newItemBySection[sec.id] ?? "").trim()} style={primaryBtn}>+ Add item</button>
                </div>
              </div>
            )}
          </section>
        );
      })}
      </fieldset>
    </div>
  );
}

// Keep a draft separate from the server snapshot. Comparing the controlled
// input with itself on blur used to discard every section rename.
function EditableName({ name, label, onSave }: { name: string; label: string; onSave: (value: string) => void }) {
  const [draft, setDraft] = useState(name);
  const trimmed = draft.trim();
  return (
    <div style={{ flex: 1, minWidth: "min(200px,100%)" }}>
      <input aria-label={label} value={draft} aria-invalid={!trimmed}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
        onBlur={() => { if (trimmed && trimmed !== name) onSave(trimmed); }}
        style={fieldStyle}
      />
      {!trimmed && <small role="alert">{label} is required.</small>}
    </div>
  );
}

function ItemEditor({
  item, sections, canMoveUp, canMoveDown,
  onPatch, onDelete, onMove,
}: {
  item: ItemRow;
  sections: SectionRow[];
  canMoveUp: boolean;
  canMoveDown: boolean;
  onPatch: (patch: Partial<ItemRow>) => void;
  onDelete: () => void;
  onMove: (d: "up" | "down") => void;
}) {
  const [expanded, setExpanded] = useState(false);

  function chip(active: boolean, onClick: () => void, text: string) {
    return (
      <button aria-pressed={active} onClick={onClick} style={{ ...chipBase, ...(active ? chipOn : chipOff) }}>{text}</button>
    );
  }

  return (
    <div style={{ padding: "10px 0", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <EditableName key={item.label} name={item.label} label="Item label" onSave={(label) => onPatch({ label })} />
        {!item.active && <span>Hidden</span>}
        <button aria-expanded={expanded} onClick={() => setExpanded((x) => !x)} style={miniBtn}>{expanded ? "Hide flags" : "Edit flags"}</button>
        <button aria-label={`Move item ${item.label} up`} onClick={() => onMove("up")} disabled={!canMoveUp} style={miniBtn}>↑</button>
        <button aria-label={`Move item ${item.label} down`} onClick={() => onMove("down")} disabled={!canMoveDown} style={miniBtn}>↓</button>
        <button onClick={() => onPatch({ active: !item.active })} style={miniBtn}>{item.active ? "Hide" : "Show"}</button>
        <button aria-label={`Delete item ${item.label}`} onClick={onDelete} style={dangerMini}>×</button>
      </div>
      {expanded && (
        <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {chip(item.required,            () => onPatch({ required:            !item.required }),            "Required")}
            {chip(item.hasUpload,           () => onPatch({ hasUpload:           !item.hasUpload }),           "Upload field")}
            {chip(item.hasExpiration,       () => onPatch({ hasExpiration:       !item.hasExpiration }),       "Expiration field")}
            {chip(item.hasNotes,            () => onPatch({ hasNotes:            !item.hasNotes }),            "Notes field")}
            {chip(item.hasVerification,     () => onPatch({ hasVerification:     !item.hasVerification }),     "Verification")}
            {chip(item.shareSaveToFile,     () => onPatch({ shareSaveToFile:     !item.shareSaveToFile }),     "Save to file")}
            {chip(item.shareEmailEmployee,  () => onPatch({ shareEmailEmployee:  !item.shareEmailEmployee }),  "Email employee")}
            {chip(item.shareEmailAdmin,     () => onPatch({ shareEmailAdmin:     !item.shareEmailAdmin }),     "Email admin")}
          </div>
          <label>
            <span style={{ display: "block", color: "#becad4", fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 4 }}>Section</span>
            <select value={item.sectionId} onChange={(e) => onPatch({ sectionId: e.target.value })} style={fieldStyle}>
              {sections.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}

const card: React.CSSProperties = {
  background: "#101c27", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 6, marginBottom: 10, overflow: "hidden",
};
const fieldStyle: React.CSSProperties = {
  width: "100%", minHeight: 44, background: "#08121c", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "9px 12px", color: "white", fontSize: 13, fontFamily: "inherit",
};
const primaryBtn: React.CSSProperties = {
  background: "#ffc640", color: "#040d1a", border: 0, padding: "9px 14px", borderRadius: 6, fontWeight: 900, fontSize: 12, letterSpacing: "0.10em", textTransform: "uppercase", cursor: "pointer", minHeight: 44, minWidth: 44, fontFamily: "inherit",
};
const miniBtn: React.CSSProperties = {
  background: "transparent", color: "#cbd5e1", border: "1px solid rgba(255,255,255,0.10)", padding: "5px 10px", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer", minHeight: 44, minWidth: 44, fontFamily: "inherit",
};
const dangerMini: React.CSSProperties = {
  background: "transparent", color: "#fca5a5", border: "1px solid rgba(248,113,113,0.30)", padding: "5px 10px", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer", minHeight: 44, minWidth: 44, fontFamily: "inherit",
};
const chipBase: React.CSSProperties = {
  border: "1px solid", borderRadius: 999, padding: "4px 10px", fontSize: 13, fontWeight: 700, cursor: "pointer", minHeight: 44, minWidth: 44, fontFamily: "inherit",
};
const chipOn: React.CSSProperties = {
  borderColor: "#ffc640", color: "#040d1a", background: "#ffc640",
};
const chipOff: React.CSSProperties = {
  borderColor: "rgba(255,255,255,0.12)", color: "#becad4", background: "transparent",
};
