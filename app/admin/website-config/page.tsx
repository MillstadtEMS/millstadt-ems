import { redirect } from "next/navigation";
import FinancialVisibility from "./FinancialVisibility";
import Link from "next/link";
import { currentEmployee } from "@/lib/lounge/auth";

export const dynamic = "force-dynamic";

const SECTIONS = [
  { href: "/admin/classes",      label: "Employee Classes / Roles", description: "BLS, ALS, Critical Care, Board of Directors, etc. Drives which certifications each class must hold." },
  { href: "/admin/cert-types",   label: "Certification Types",      description: "Built-in + custom certs with alert thresholds. Tie to classes to make them mandatory." },
  { href: "/admin/calls",        label: "Call Log Editor",          description: "Manage the private log and approve monthly totals." },
  { href: "/admin/applicants",   label: "Applicants",               description: "Hiring pipeline + workflow." },
  { href: "/admin/submissions",  label: "Form Submissions",         description: "Contact forms, scholarships, applications." },
  { href: "/admin/visual-editor",label: "Visual Editor",            description: "Edit headings, hero copy, leadership titles, etc." },
  { href: "/admin/media",        label: "Media Manager",            description: "Replace photos used across the website." },
];

// LoungeShell is provided by app/admin/layout.tsx — this page only renders
// its own content.
export default async function WebsiteConfigPage() {
  const session = await currentEmployee();
  if (!session) redirect("/lounge/login");
  if (!session.isAdmin) redirect("/lounge");

  return (
    <>
      <header style={{ marginBottom: 22 }}>
        <div style={{ color: "#f5bf46", fontSize: "0.7rem", fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase" }}>
          Admin
        </div>
        <h1 style={{ margin: "4px 0 0", fontSize: "1.85rem", fontWeight: 900, letterSpacing: "-0.015em" }}>Website Configuration</h1>
        <p style={{ color: "#ababab", fontSize: "0.92rem", marginTop: 4 }}>
          Manage public links, classes, certifications, call records and applications.
        </p>
      </header>

      <FinancialVisibility />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            style={{
              display: "block",
              background: "#101010",
              border: "1px solid #343434",
              borderRadius: 6,
              padding: "20px 22px",
              textDecoration: "none",
              color: "white",
            }}
          >
            <div style={{ color: "#f5bf46", fontSize: 11, fontWeight: 900, letterSpacing: "0.18em", textTransform: "uppercase" }}>
              Configure
            </div>
            <div style={{ fontWeight: 900, fontSize: 17, marginTop: 6 }}>{s.label}</div>
            <p style={{ color: "#ababab", fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>{s.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
