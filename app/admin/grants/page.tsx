import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin/auth";
import { checks, entityNames, sources, programs, nonprofitUEI, deadline, reviewState, loadProgram, loadDisasters, loadAwards, loadIrs, type Feed } from "@/lib/grants/data";
import { listReviews, evidenceTypes } from "@/lib/grants/reviews";
import { loadSam } from "@/lib/grants/sam";
import { recordReview } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title:"Grants & Compliance", robots:{index:false,follow:false,noarchive:true} };
const card="rounded-2xl border border-slate-700 bg-slate-900/80 p-4 md:p-6";
const input="min-w-0 rounded-md border border-slate-600 bg-slate-950 p-2 text-sm text-white";
const link="text-sky-300 underline underline-offset-4";
const today=()=>new Date().toLocaleDateString("en-CA",{timeZone:"America/Chicago"});
function stamp(value:string){return new Date(value).toLocaleString("en-US",{timeZone:"America/Chicago",dateStyle:"medium",timeStyle:"short"});}
function Source({href,children}:{href:string;children:React.ReactNode}){return <a className={link} href={href} target="_blank" rel="noopener noreferrer">{children} ↗</a>;}
function FeedHeader<T>({feed,href}:{feed:Feed<T>;href:string}){
 return <div className="my-3 space-y-1 text-sm"><p className={feed.state==="ok"?"text-sky-300":"text-amber-300"}>{feed.state==="ok"?"Source checked":feed.state==="unconfigured"?"Not configured":"Unavailable"} · {stamp(feed.checkedAt)} CT</p><p className="text-slate-300">{feed.detail}</p><Source href={href}>Official source</Source></div>;
}
function Empty({state}:{state:string}){return <p className="text-sm text-slate-400">{state==="ok"?"No matching records returned for this query.":"Results not verified."}</p>;}
export default async function GrantsDashboard({searchParams}:{searchParams:Promise<{review?:string}>}){
 const admin=await currentAdmin();
 if(!admin) redirect("/lounge");
 const {review}=await searchParams;
 const day=today();
 const [manual,opps,disasters,awards,npSam,districtSam,irs]=await Promise.all([
  listReviews().then(rows=>({rows,ok:true})).catch(()=>({rows:[],ok:false})),
  Promise.all(programs.map(async p=>({...p,feed:await loadProgram(p.aln)}))),
  loadDisasters(),loadAwards(),loadSam(nonprofitUEI),
  loadSam(process.env.DISTRICT_SAM_UEI===nonprofitUEI?undefined:process.env.DISTRICT_SAM_UEI),loadIrs(),
 ]);
 return <main className="mx-auto max-w-7xl space-y-6 px-3 py-5 text-slate-100 md:px-6">
  <header className={card+" bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/40"}>
    <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Admin tools / Grant readiness</p>
    <h1 className="mt-2 text-3xl font-bold md:text-4xl">Grants &amp; Compliance</h1>
    <p className="mt-2 max-w-3xl text-slate-300">Official grant notices, FEMA disaster and historical award data, and separate evidence-based compliance reviews for the nonprofit and district. This is a planning dashboard, not an eligibility or filing determination.</p>
    <div className="mt-4 flex flex-wrap gap-3 text-sm"><a className={link} href="#compliance">Compliance</a><a className={link} href="#opportunities">Opportunities</a><a className={link} href="#disaster">Disasters</a><a className={link} href="#awards">AFG awards</a><a className={link} href="/admin/grants">Refresh sources</a></div>
  </header>
  <section id="compliance" className="space-y-4">
   <h2 className="text-2xl font-semibold">Grant readiness by legal entity</h2>
   <p className="text-sm text-slate-300">Dates are planning reminders only; they do not replace accepted filings. A review older than 90 days is marked stale. Record each entity separately, and verify whether requirements apply to the district.</p>
   {!manual.ok&&<p role="alert" className="rounded-lg border border-amber-800 bg-amber-950/30 p-3 text-amber-200">Manual review storage is unavailable. Existing status cannot be verified; edits disabled.</p>}
   {review==="saved"&&<p role="status" className="rounded-lg border border-sky-800 p-3 text-sky-200">Administrator review saved.</p>}
   {review==="error"&&<p role="alert" className="rounded-lg border border-amber-800 p-3 text-amber-200">Review was not saved. Check dates and evidence, or try later.</p>}
   <div className="grid gap-4 xl:grid-cols-2">
   {(Object.entries(entityNames)).map(([entity,name])=>{
    const sam=entity==="nonprofit"?npSam:districtSam;
    return <article key={entity} className={card}>
     <h3 className="text-xl font-bold">{name}</h3>
     <p className="mt-1 text-sm text-slate-400">{entity==="nonprofit"?"UEI "+nonprofitUEI:"Separate UEI required; never inherit nonprofit registration."}</p>
     <FeedHeader feed={sam} href={sources.sam}/>
     {sam.data.map(v=><div key={v.uei} className="rounded-lg bg-slate-950/70 p-3 text-sm"><p>{v.name} · {v.uei}</p><p>Source registration status: {v.status||"Unknown"} · {v.purpose||"Purpose not supplied"}</p><p>Expiration: {v.expires||"Unverified"} · {deadline(v.expires,day)}</p><p>Source last update: {v.updated||"Unknown"}</p></div>)}
     {!sam.data.length&&<Empty state={sam.state}/>}
     {entity==="nonprofit"&&<div className="mt-4 border-t border-slate-700 pt-2"><h4 className="font-semibold">IRS public extract</h4><FeedHeader feed={irs} href="https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf"/>
      {irs.data.map(r=><p key={r.name} className="text-sm text-slate-300">{r.name} · subsection code {r.subsection||"Unknown"} ({r.subsection==="03"?"501(c)(3)":"verify"}), status code {r.statusCode||"Unknown"}, most recent reported tax period {r.taxPeriod||"Unknown"}. Verify current filing separately.</p>)}
      {!irs.data.length&&<Empty state={irs.state}/>}
     </div>}
     <div className="mt-5 space-y-3">
     {checks.map(check=>{
      const previous=manual.rows.find(x=>x.entity===entity&&x.checkId===check.id);
      return <details key={check.id} className="rounded-xl border border-slate-700 bg-slate-950/40 p-3">
       <summary className="cursor-pointer text-sm font-semibold">{check.title} <span className="ml-1 font-normal text-amber-200">· {reviewState(previous?.status??"unverified",previous?.checkedDate??null,previous?.dueDate??null,day)}</span></summary>
       <p className="mt-2 text-xs text-slate-400">{check.detail}</p><p className="mt-1 text-sm"><Source href={check.source}>Official verification portal</Source></p>
       <p className="mt-2 text-xs text-slate-400">Last reviewed: {previous?.checkedDate||"Never"} · Due: {previous?.dueDate||"Unverified"} · {deadline(previous?.dueDate,day)}</p>
       {previous?.evidence&&<p className="my-2 break-words text-sm text-slate-300">Evidence: {evidenceTypes[previous.evidence as keyof typeof evidenceTypes]}</p>}
       <form action={recordReview} className="mt-3 grid gap-2 text-sm" >
        <fieldset disabled={!manual.ok} className="grid gap-2 disabled:opacity-60">
        <input type="hidden" name="entity" value={entity}/><input type="hidden" name="check" value={check.id}/>
        <label className="grid gap-1">Review status<select name="status" className={input} defaultValue={previous?.status??"unverified"}><option value="unverified">Unverified</option><option value="verified">Verified in official portal</option><option value="action">Action required</option><option value="not-applicable">Not applicable — document reason</option></select></label>
        <div className="grid gap-2 sm:grid-cols-2"><label className="grid gap-1">Reviewed on<input type="date" name="checked" max={day} className={input} defaultValue={previous?.checkedDate??""}/></label><label className="grid gap-1">Renewal/due date<input type="date" name="due" className={input} defaultValue={previous?.dueDate??""}/></label></div>
        <label className="grid gap-1">Official evidence type<select name="evidence" className={input} defaultValue={previous?.evidence??""}><option value="">No evidence recorded</option>{Object.entries(evidenceTypes).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><p className="text-xs text-slate-400">Select a category that supports the chosen status. Keep documents and private references in their authorized source portal; nothing sensitive is collected here.</p>
        <button className="rounded-lg bg-amber-400 px-3 py-2 font-bold text-slate-950">Save review</button>
        </fieldset>
       </form>
      </details>;
     })}
     </div>
    </article>;
   })}
   </div>
  </section>
  <section id="opportunities" className={card}>
    <h2 className="text-2xl font-semibold">Federal grant opportunities</h2>
    <p className="mt-2 text-sm text-slate-300">Search by Assistance Listing, not generic keyword matches. Verify award eligibility and actual notice dates directly in Grants.gov.</p>
    {opps.map(p=><article key={p.aln} className="mt-4 rounded-xl border border-slate-700 p-4">
      <h3 className="text-lg font-semibold">{p.label} · {p.aln}</h3><FeedHeader feed={p.feed} href={sources.grants}/>
      {!p.feed.data.length&&<Empty state={p.feed.state}/>}
      <ul className="divide-y divide-slate-700">{p.feed.data.map((o,i)=><li key={o.id||i} className="py-3 text-sm"><strong>{o.title||"Untitled opportunity"}</strong><p className="text-slate-300">{o.number} · {o.agency} · {o.status} · Close: {o.close||"Not listed"} · {deadline(o.close,day)}</p>{/^\d+$/.test(o.id)&&<Source href={"https://www.grants.gov/search-results-detail/"+o.id}>View notice</Source>}</li>)}</ul>
    </article>)}
  </section>
  <section id="disaster" className={card}>
   <h2 className="text-2xl font-semibold">FEMA disaster declarations</h2><FeedHeader feed={disasters} href={sources.fema}/>
   {!disasters.data.length&&<Empty state={disasters.state}/>}
   <ul className="grid gap-3 md:grid-cols-2">{disasters.data.map((d,i)=><li className="rounded-lg border border-slate-700 p-3 text-sm" key={d.number+d.area+i}><strong>{d.number} · {d.title}</strong><p className="mt-1 text-slate-300">{d.area} · {d.type} · {d.declared||"Unknown date"}</p><p>Authorized programs: {d.programs} · Data refreshed {d.refreshed||"Unknown"}</p></li>)}</ul>
  </section>
  <section id="awards" className={card}>
   <h2 className="text-2xl font-semibold">Illinois AFG award history</h2><FeedHeader feed={awards} href={sources.awards}/>
   {!awards.data.length&&<Empty state={awards.state}/>}
   <ul className="divide-y divide-slate-700">{awards.data.map((a,i)=><li className="flex flex-wrap justify-between gap-2 py-3 text-sm" key={a.number+i}><span><strong>{a.agency}</strong> <span className="text-slate-400">· FY {a.year} · {a.number}</span></span><span>{a.amount===null?"Amount unverified":a.amount.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0})}</span></li>)}</ul>
  </section>
  <p className="text-sm text-slate-400">No filings are submitted here. Evidence is selected from predefined categories; private documents and detailed records remain in their authorized portals.</p>
 </main>;
}
