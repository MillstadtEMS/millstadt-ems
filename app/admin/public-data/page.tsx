import { redirect } from "next/navigation";
import { currentEmployee } from "@/lib/lounge/auth";
import { sources, manualSources } from "@/lib/public-data/sources";

export const dynamic = "force-dynamic";
export const metadata = { title: "Public Data & Planning", robots: "noindex,nofollow" };

export default async function PublicDataPage() {
  const session = await currentEmployee();
  if (!session) redirect("/lounge/login");
  if (!session.isActive || !session.isAdmin) redirect("/lounge");

  const cards = await Promise.all(sources.map(load=>load()));
  return <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8">
    <header className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#f0b429]">Operations intelligence · Admin only</p>
      <h1 className="text-3xl font-bold">Public Data &amp; Planning</h1>
      <p className="text-sm opacity-80">Free official data for preparedness, compliance and budgeting. Sources are independent; a missing or stale response is not an all-clear. Not a dispatch, clinical, credentialing or billing decision system.</p>
      <a href="/lounge/recalls" className="inline-block py-2 text-sm font-semibold text-amber-300 underline">Review FDA drug and device recalls →</a>
    </header>
    <div className="grid gap-4 xl:grid-cols-2">
      {cards.map(card=><section key={card.title} className="min-w-0 rounded-xl border border-slate-500/35 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="text-lg font-semibold">{card.title}</h2><span className="rounded border border-current px-2 py-1 text-xs">{card.status}</span></div>
        <p className="mt-2 text-sm opacity-80">{card.note}</p>
        <p className="mt-2 text-xs">Data period: {card.period} · Checked {new Date(card.checked).toLocaleString("en-US",{timeZone:"America/Chicago"})} CT</p>
        {card.rows.length ? <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr>{card.columns.map(c=><th key={c} scope="col" className="border-b border-slate-500/40 p-2">{c}</th>)}</tr></thead><tbody>{card.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j} className="border-b border-slate-500/20 p-2">{cell}</td>)}</tr>)}</tbody></table></div> : <p className="mt-3 text-sm">No verified data returned; use the official source.</p>}
        <a className="mt-3 inline-block text-sm underline" href={card.source} target="_blank" rel="noreferrer">Official source ↗</a>
      </section>)}
    </div>
    <h2 className="text-xl font-bold">Manual &amp; pending authorized access</h2>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{manualSources.map(item=><section key={item.title} className="rounded-xl border border-slate-500/35 p-4"><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-xs">Status: Not automatically verified · Last confirmed: Unknown</p><p className="mt-2 text-sm">{item.note}</p><a className="mt-3 inline-block text-sm underline" href={item.source} target="_blank" rel="noreferrer">Official portal ↗</a></section>)}</div>
  </main>;
}
