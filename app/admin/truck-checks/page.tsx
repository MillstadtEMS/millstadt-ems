import Link from "next/link";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL not set");
  return neon(url);
}

type Row = {
  id: string;
  fields: {
    frequency?: string;
    truckNumber?: string;
    overallStatus?: string;
    attendant1Name?: string;
    attendant2Name?: string;
    notes?: string;
    checklist?: Record<string, "OK" | "ISSUE" | "NA">;
  };
  submitted_at: string;
  issue_count: number | null;
  expiration_findings: number;
};

export default async function TruckChecksPage() {
  const db = sql();
  const rows = (await db`
    -- The authoritative record is available even when its legacy copy is pending.
    SELECT c.id, c.submitted_at,
      jsonb_build_object('truckNumber', c.unit, 'attendant1Name', c.payload #>> '{submitter,name}',
        'attendant2Name', c.attendant2_name, 'frequency', c.payload #>> '{form,frequency}',
        'overallStatus', c.overall_status) AS fields,
      (SELECT COUNT(*)::int FROM lounge_truck_check_items i WHERE i.truck_check_id = c.id AND i.is_abnormal) AS issue_count,
      (SELECT COUNT(*)::int FROM lounge_truck_check_items i
       WHERE i.truck_check_id = c.id AND i.category = 'Expiration log' AND i.status <> 'Current') AS expiration_findings
    FROM lounge_truck_checks c
    WHERE c.kind = 'truck_check' AND c.payload ? 'form'
    UNION ALL
    SELECT s.id, s.submitted_at,
      jsonb_build_object('truckNumber', s.fields->'truckNumber', 'attendant1Name', s.fields->'attendant1Name',
        'attendant2Name', s.fields->'attendant2Name', 'checklist', s.fields->'checklist',
        'frequency', s.fields->'frequency', 'overallStatus', s.fields->'overallStatus'),
      NULL, 0
    FROM form_submissions s
    WHERE s.form_type = 'truck_check' AND NOT EXISTS (
      SELECT 1 FROM lounge_truck_checks c WHERE c.id = s.id AND c.kind = 'truck_check' AND c.payload ? 'form'
    )
    ORDER BY submitted_at DESC
    LIMIT 200
  `) as unknown as Row[];

  return (
    <main className="min-h-screen bg-[#000000] py-10">
      <div className="wrap">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/admin" className="text-[#f5bf46] text-xs font-black uppercase tracking-widest">← Admin</Link>
            <h1 className="text-3xl font-black text-white mt-2">Truck Checks</h1>
          </div>
          <div className="text-slate-400 text-sm">{rows.length} submission{rows.length === 1 ? "" : "s"}</div>
        </div>

        {rows.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#101010] border border-white/8 text-center text-slate-400">
            No truck checks submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto border border-white/8 bg-[#101010]">
            <table className="w-full text-sm max-md:block">
              <thead className="bg-white/5 text-slate-400 uppercase tracking-wider text-xs max-md:sr-only">
                <tr>
                  <th className="text-left px-5 py-3 font-black">When</th>
                  <th className="text-left px-5 py-3 font-black">Truck</th>
                  <th className="text-left px-5 py-3 font-black">Attendants</th>
                  <th className="text-left px-5 py-3 font-black">Issues</th>
                  <th className="text-left px-5 py-3 font-black"></th>
                </tr>
              </thead>
              <tbody className="max-md:block">
                {rows.map((r) => {
                  const f = r.fields || {};
                  const checklist = f.checklist || {};
                  const issueCount = r.issue_count ?? Object.values(checklist).filter((v) => v === "ISSUE").length;
                  const when = new Date(r.submitted_at).toLocaleString("en-US", {
                    timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric",
                    hour: "numeric", minute: "2-digit",
                  });
                  return (
                    <tr key={r.id} className="border-t border-white/5 hover:bg-white/3 transition-colors max-md:grid max-md:grid-cols-2 max-md:items-center max-md:p-4 max-md:gap-2 max-md:[&>td]:p-0">
                      <td className="px-5 py-4 text-slate-200 whitespace-nowrap max-md:col-span-2">{when}</td>
                      <td className="px-5 py-4 text-white font-black max-md:break-words">{f.truckNumber || "—"}<div className="capitalize font-normal text-slate-300">{f.frequency || "Truck"} check</div></td>
                      <td className="px-5 py-4 text-slate-300 max-md:break-words">
                        {f.attendant1Name || "—"}
                        {f.attendant2Name ? <span className="text-slate-500"> + {f.attendant2Name}</span> : null}
                      </td>
                      <td className="px-5 py-4">
                        {issueCount > 0 ? (
                          <span className="inline-block px-3 py-1 rounded-full bg-red-500/15 border border-red-500/40 text-red-300 font-black text-xs">
                            {issueCount} ISSUE{issueCount === 1 ? "" : "S"}
                          </span>
                        ) : f.overallStatus === "pass" || (!f.overallStatus && Object.values(checklist).includes("OK")) ? (
                          <span className="text-emerald-400 text-xs font-black uppercase tracking-wider">All OK</span>
                        ) : <span className="text-amber-300 capitalize">{f.overallStatus || "Review"}</span>}
                        {r.expiration_findings > 0 && (
                          <div className="text-amber-300">{r.expiration_findings} expiration finding{r.expiration_findings === 1 ? "" : "s"}</div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link href={`/admin/truck-checks/${r.id}`} className="text-[#f5bf46] inline-flex items-center justify-center min-h-11 min-w-16 font-black text-xs uppercase tracking-wider hover:underline">
                          View →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
