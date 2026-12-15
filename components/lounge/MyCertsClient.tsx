"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import LoungePageHeader from "./LoungePageHeader";

interface CertType {
  id: string;
  name: string;
  slug: string;
  requiresExpiration: boolean;
  isBuiltIn: boolean;
}
interface EmployeeCert {
  id: string;
  certTypeId: string;
  certTypeName: string;
  certTypeSlug: string;
  certRequiresExpiration: boolean;
  fileUrl: string;
  fileName: string | null;
  issuedOn: string | null;
  expiresOn: string | null;
  uploadedAt: string;
  status:
    | "good"
    | "no_expiration"
    | "120"
    | "90"
    | "60"
    | "30"
    | "final_7"
    | "expired";
  daysLeft: number | null;
}
interface StatusRow {
  certType: CertType;
  cert: EmployeeCert | null;
  required: boolean;
}

export default function MyCertsClient() {
  const router = useRouter();
  const [me, setMe] = useState<{ firstName: string } | null>(null);
  const [status, setStatus] = useState<StatusRow[]>([]);
  const [certs, setCerts] = useState<EmployeeCert[]>([]);
  const [allTypes, setAllTypes] = useState<CertType[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [removeError, setRemoveError] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = (m: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(m);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  };
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    fetch("/api/lounge/me")
      .then(async (r) => {
        if (!r.ok) { router.push("/lounge/login"); return; }
        const d = await r.json();
        setMe(d.employee);
      })
      .catch(() => router.push("/lounge/login"));
  }, [router]);

  const load = useCallback(async () => {
    setLoadError(false);
    setLoading(true);
    try {
      const [records, types] = await Promise.all([
        fetch("/api/lounge/certs"),
        fetch("/api/admin/cert-types"),
      ]);
      if (!records.ok || !types.ok) throw new Error();
      const [s, t] = await Promise.all([records.json(), types.json()]);
      if (!Array.isArray(s.status) || !Array.isArray(s.certs) || !Array.isArray(t.certTypes)) throw new Error();
      setStatus(s.status);
      setCerts(s.certs);
      setAllTypes(t.certTypes);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { if (me) load(); }, [me, load]);

  async function deleteCert(certId: string, label: string) {
    if (!confirm(`Remove your ${label} upload?`)) return;
    setRemoveError(false);
    try {
      const res = await fetch(`/api/lounge/certs/${certId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      showToast("Removed");
      load();
    } catch {
      setRemoveError(true);
    }
  }

  if (!me || (loading && !status.length && !allTypes.length)) {
    return <div style={pageStyle}><p role="status" style={{ color: "#cbd5e1" }}>Loading certifications…</p></div>;
  }

  // Build the canonical row list: every status row + any cert types not
  // already covered (so employees can add a Vaccination upload even if no
  // class requires it).
  const seenTypeIds = new Set(status.map((r) => r.certType.id));
  const extra: StatusRow[] = allTypes
    .filter((t) => !seenTypeIds.has(t.id))
    .map((t) => ({ certType: t, cert: null, required: false }));
  const rows = [...status, ...extra];

  // Sort: expired first, then expiring soon, then good, then never-uploaded required, then optional.
  rows.sort((a, b) => weight(a) - weight(b));

  // Group by status — required+missing first, then expiring, then good.
  const requiredMissing = rows.filter((r) => r.required && !r.cert);
  const everythingElse  = rows.filter((r) => !(r.required && !r.cert));

  return (
    <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
      <LoungePageHeader
        kicker="My Certifications"
        title="Track your certifications"
        description={
          <>
            Add each card you carry — driver&apos;s license, EMS licensure, ACLS, BLS, PALS, ITLS,
            NIMS, vaccinations, exemptions — and snap a photo of the front. Cards required for
            your role show a blue badge so you know which ones are mandatory, and the system
            reminds you 120 days before any of them expire.
          </>
        }
        photo="/lounge/brand/skills-demo.jpg"
        photoPosition="center 35%"
      />

      {loading && <p role="status">Refreshing certifications…</p>}
      {(loadError || removeError) && (
        <div role="alert" style={{ marginBottom: 16 }}>
          {loadError && <p style={{ color: "#fca5a5" }}>Couldn’t refresh certifications. The list may be incomplete or out of date.</p>}
          {removeError && <p style={{ color: "#fca5a5" }}>Couldn’t confirm removal. Refresh the list before trying again.</p>}
          <button type="button" disabled={loading} style={smallBtn} onClick={() => { setRemoveError(false); load(); }}>
            Refresh list
          </button>
        </div>
      )}
      {requiredMissing.length > 0 && (
        <section style={{ marginBottom: 18, padding: "14px 16px", background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.25)", borderLeft: "4px solid #38bdf8", borderRadius: 12 }}>
          <div style={{ color: "#7dd3fc", fontSize: 11, fontWeight: 900, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 4 }}>
            Required for your role — not yet uploaded
          </div>
          <div style={{ color: "#e2e8f0", fontSize: 13.5 }}>
            {requiredMissing.map((r) => r.certType.name).join(" · ")}
          </div>
        </section>
      )}

      <section style={{ display: "grid", gap: 10 }}>
        {everythingElse.length === 0 && requiredMissing.length === 0 ? (
          !loadError && <p style={{ color: "#cbd5e1", fontSize: 14 }}>No cert types defined yet — ask leadership.</p>
        ) : (
          [...requiredMissing, ...everythingElse].map((row) => (
            <CertRow
              key={row.certType.id}
              row={row}
              existingCerts={certs.filter((c) => c.certTypeId === row.certType.id)}
              onUploaded={() => { showToast("Uploaded"); load(); }}
              onDelete={(id, label) => deleteCert(id, label)}
            />
          ))
        )}
      </section>

      {toast && (
        <div role="status" style={toastStyle}>{toast}</div>
      )}
    </div>
  );
}

function weight(row: StatusRow): number {
  if (row.cert?.status === "expired") return 0;
  if (row.cert?.status === "final_7") return 1;
  if (row.cert?.status === "30") return 2;
  if (row.cert?.status === "60") return 3;
  if (row.cert?.status === "90") return 4;
  if (row.cert?.status === "120") return 5;
  if (row.required && !row.cert) return 6;          // required but missing
  if (row.cert) return 7;                           // good
  return 8;                                         // optional, not uploaded
}

// Issue and expiration dates are calendar dates. Localizing UTC midnight
// in Illinois would display the preceding day. Upload timestamps stay local.
function cardDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

function CertRow({
  row,
  existingCerts,
  onUploaded,
  onDelete,
}: {
  row: StatusRow;
  existingCerts: EmployeeCert[];
  onUploaded: () => void;
  onDelete: (id: string, label: string) => void;
}) {
  const { certType, cert, required } = row;
  const [expanded, setExpanded] = useState(false);
  const [issuedOn, setIssuedOn] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    if (certType.requiresExpiration && !expiresOn) {
      alert(`${certType.name} requires an expiration date — fill it in first.`);
      return;
    }
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("certTypeId", certType.id);
    if (issuedOn) fd.append("issuedOn", issuedOn);
    if (expiresOn) fd.append("expiresOn", expiresOn);
    setUploadError("");
    try {
      const res = await fetch("/api/lounge/certs", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok) { setUploadError(d.error || "Upload failed"); return; }
      setExpanded(false);
      setIssuedOn("");
      setExpiresOn("");
      onUploaded();
    } catch {
      setUploadError("Couldn’t confirm the upload. Check your certifications before trying again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const accent = statusColor(cert?.status, required, !!cert);
  const statusLabel = cert ? friendlyStatus(cert) : required ? "REQUIRED — NOT UPLOADED" : "OPTIONAL — NOT UPLOADED";

  return (
    <div
      style={{
        minWidth: 0,
        background: "#071428",
        border: `1px solid ${accent.border}`,
        borderLeft: `4px solid ${accent.stripe}`,
        borderRadius: 12,
        padding: "14px 16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 14rem", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ fontSize: "1rem", fontWeight: 800 }}>{certType.name}</div>
            {required && (
              <span
                style={{
                  fontSize: "0.69rem",
                  fontWeight: 900,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  padding: "2px 7px",
                  borderRadius: 999,
                  background: "rgba(56,189,248,0.18)",
                  color: "#7dd3fc",
                }}
              >
                Required
              </span>
            )}
          </div>
          <div style={{ color: accent.text, fontSize: "0.82rem", marginTop: 4, fontWeight: 700 }}>
            {statusLabel}
          </div>
          {cert?.expiresOn && (
            <div style={{ color: "#94a3b8", fontSize: "0.78rem", marginTop: 3 }}>
              Expires {cardDate(cert.expiresOn)}
              {cert.issuedOn && ` · Issued ${cardDate(cert.issuedOn)}`}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {cert && (
            <a aria-label={`View ${certType.name} in a new tab`} href={cert.fileUrl} target="_blank" rel="noreferrer" style={smallBtn}>View</a>
          )}
          <button type="button" aria-expanded={expanded} aria-label={`${cert ? "Replace" : "Upload"} ${certType.name}`}
            onClick={() => setExpanded(!expanded)} style={smallBtn}>
            {cert ? "Replace" : "Upload"}
          </button>
        </div>
      </div>

      {uploadError && <p role="alert" style={{ margin: "12px 0 0", color: "#fca5a5" }}>{uploadError}</p>}
      {expanded && (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.06)", display: "grid", gap: 10 }}>
          {certType.requiresExpiration && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: 10 }}>
              <label style={{ display: "grid", gap: 5, minWidth: 0 }}>
                <span style={fieldLabelStyle}>Issued on (optional)</span>
                <input
                  type="date"
                  value={issuedOn}
                  onChange={(e) => setIssuedOn(e.target.value)}
                  style={inputStyle}
                />
              </label>
              <label style={{ display: "grid", gap: 5, minWidth: 0 }}>
                <span style={fieldLabelStyle}>Expires on <span style={{ color: "#f0b429" }}>*</span></span>
                <input
                  type="date"
                  aria-required="true"
                  value={expiresOn}
                  onChange={(e) => setExpiresOn(e.target.value)}
                  style={inputStyle}
                />
              </label>
            </div>
          )}
          <p style={{ color: "#cbd5e1", fontSize: 14, margin: 0, lineHeight: 1.5 }}>
            {certType.requiresExpiration && !expiresOn && "Enter the expiration date first. "}
            Choose an image or PDF up to 15 MB. Selecting a file starts the upload immediately.
            {cert && " This replaces the current file."}
          </p>
          <input
            ref={inputRef}
            aria-label={`Choose a file for ${certType.name}`}
            type="file"
            accept="image/*,application/pdf"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading || (certType.requiresExpiration && !expiresOn)}
            style={{
              ...goldBtn,
              opacity: uploading || (certType.requiresExpiration && !expiresOn) ? 0.5 : 1,
              alignSelf: "flex-start",
            }}
          >
            {uploading ? "Uploading…" : "Choose File & Upload"}
          </button>
          {existingCerts.length > 0 && (
            <div style={{ marginTop: 6 }}>
              <div style={{ ...fieldLabelStyle, marginBottom: 6 }}>Files on record</div>
              <div style={{ display: "grid", gap: 6 }}>
                {existingCerts.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                      flexWrap: "wrap",
                      alignItems: "center",
                      padding: "8px 10px",
                      background: "rgba(255,255,255,0.03)",
                      borderRadius: 8,
                    }}
                  >
                    <div style={{ fontSize: "0.82rem", color: "#cbd5e1" }}>
                      {c.fileName ?? "file"} · uploaded {new Date(c.uploadedAt).toLocaleDateString()}
                    </div>
                    <button type="button" aria-label={`Remove ${certType.name} upload ${c.fileName ?? ""}`} onClick={() => onDelete(c.id, certType.name)} style={{ ...smallBtn, color: "#fca5a5" }}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function statusColor(
  status: EmployeeCert["status"] | undefined,
  required: boolean,
  hasCert: boolean,
): { stripe: string; border: string; text: string } {
  if (!hasCert && required) {
    return { stripe: "#38bdf8", border: "rgba(56,189,248,0.30)", text: "#7dd3fc" };
  }
  if (!hasCert) {
    return { stripe: "rgba(255,255,255,0.10)", border: "rgba(255,255,255,0.06)", text: "#94a3b8" };
  }
  switch (status) {
    case "expired":   return { stripe: "#ef4444", border: "rgba(239,68,68,0.45)",  text: "#fca5a5" };
    case "final_7":   return { stripe: "#f97316", border: "rgba(249,115,22,0.45)", text: "#fdba74" };
    case "30":        return { stripe: "#f59e0b", border: "rgba(245,158,11,0.40)", text: "#fcd34d" };
    case "60":        return { stripe: "#facc15", border: "rgba(250,204,21,0.35)", text: "#fde68a" };
    case "90":        return { stripe: "#a3e635", border: "rgba(163,230,53,0.30)", text: "#d9f99d" };
    case "120":       return { stripe: "#22d3ee", border: "rgba(34,211,238,0.30)", text: "#a5f3fc" };
    case "no_expiration": return { stripe: "#22c55e", border: "rgba(34,197,94,0.25)",  text: "#86efac" };
    case "good":
    default:          return { stripe: "#22c55e", border: "rgba(34,197,94,0.25)",  text: "#86efac" };
  }
}

function friendlyStatus(c: EmployeeCert): string {
  if (c.status === "no_expiration") return "On file";
  if (c.status === "good") return c.expiresOn ? `Current — ${c.daysLeft} days until renewal` : "On file";
  if (c.status === "expired") return `EXPIRED ${Math.abs(c.daysLeft ?? 0)} days ago — contact management`;
  if (c.status === "final_7") return c.daysLeft === 0 ? "Expires today!" : `Expires in ${c.daysLeft} day${c.daysLeft === 1 ? "" : "s"}`;
  return `Expires in ${c.daysLeft} days`;
}

const pageStyle: React.CSSProperties = {
  padding: "32px 22px 80px",
  minHeight: "100vh",
  background: "#040d1a",
  color: "white",
};
const fieldLabelStyle: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "0.7rem",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};
const inputStyle: React.CSSProperties = {
  padding: "12px 14px",
  background: "#040d1a",
  border: "1px solid rgba(255,255,255,0.10)",
  borderRadius: 10,
  color: "white",
  fontSize: 16,
  width: "100%",
  minWidth: 0,
  minHeight: 44,
  colorScheme: "dark",
  outlineOffset: 3,
  fontFamily: "inherit",
};
const goldBtn: React.CSSProperties = {
  minHeight: 44,
  minWidth: 0,
  padding: "12px 18px",
  background: "#f0b429",
  color: "#040d1a",
  fontWeight: 900,
  fontSize: "0.78rem",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  borderRadius: 10,
  border: 0,
  cursor: "pointer",
  fontFamily: "inherit",
};
const smallBtn: React.CSSProperties = {
  minHeight: 44,
  alignItems: "center",
  padding: "8px 12px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.10)",
  color: "white",
  borderRadius: 8,
  fontWeight: 700,
  fontSize: "0.72rem",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  cursor: "pointer",
  textDecoration: "none",
  display: "inline-flex",
  fontFamily: "inherit",
};
const toastStyle: React.CSSProperties = {
  position: "fixed",
  bottom: "calc(86px + env(safe-area-inset-bottom))",
  pointerEvents: "none",
  left: "50%",
  transform: "translateX(-50%)",
  background: "#071428",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 10,
  padding: "10px 16px",
  color: "white",
  fontSize: "0.88rem",
  fontWeight: 700,
  zIndex: 100,
};
