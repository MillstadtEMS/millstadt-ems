import { redirect } from "next/navigation";
import { currentEmployee } from "@/lib/lounge/auth";
import { loadIndicators, fetchRules, fetchFuelForecast, type Indicator } from "@/lib/strategic-plan/data";
import { forecastSources, planningSources } from "@/lib/strategic-plan/catalog";

export const dynamic="force-dynamic";
export const metadata={title:"Strategic Planning",robots:"noindex,nofollow"};
const fmt=(n:number|null,unit:string)=>n===null?"Unavailable":n.toLocaleString("en-US",{maximumFractionDigits:unit.startsWith("USD")?3:2,minimumFractionDigits:unit.startsWith("USD")?2:0});
const percent=(n:number|null)=>n===null?"Not available":(n>0?"+":"")+n.toFixed(2)+"%";
const stamp=(p:string)=>Date.parse(p.length===7?p+"-01":p);
function Trend({item}:{item:Indicator}){
 const actual=item.points.filter(p=>p.value!==null);
 if(actual.length<2)return <p className="py-6 text-sm opacity-75">Insufficient verified observations to chart. Suppressed or missing data are not zero.</p>;
 const start=stamp(item.points[0].period), end=stamp(item.points.at(-1)!.period);
 const min=Math.min(...actual.map(p=>p.value!)),max=Math.max(...actual.map(p=>p.value!));
 const x=(p:string)=>36+(stamp(p)-start)/Math.max(1,end-start)*306;
 const y=(v:number)=>104-(v-min)/Math.max(0.001,max-min)*80;
 const maxGap=item.cadence==="weekly"?7:item.cadence==="monthly"?32:63;
 return <figure className="my-3">
  <svg viewBox="0 0 352 136" role="img" aria-label={item.name+" actual reported history, gaps are unobserved periods"} className="w-full">
    <path d="M36 24H342M36 104H342" fill="none" stroke="currentColor" strokeOpacity=".25"/>
    <text x="1" y="25" fontSize="9" fill="currentColor">{fmt(max,item.unit)}</text><text x="1" y="106" fontSize="9" fill="currentColor">{fmt(min,item.unit)}</text>
    {item.points.map((p,i)=>{const prev=item.points[i-1];return p.value!==null&&prev?.value!=null&&(stamp(p.period)-stamp(prev.period))/86400000<=maxGap?<line key={p.period} x1={x(prev.period)} y1={y(prev.value)} x2={x(p.period)} y2={y(p.value)} stroke="#f0b429" strokeWidth="1.5"/>:null;})}
    {actual.map(p=><circle key={p.period} cx={x(p.period)} cy={y(p.value!)} r={item.cadence==="weekly"?1.6:2.4} fill="#f0b429"><title>{p.period}: {fmt(p.value,item.unit)} {item.unit}</title></circle>)}
    <text x="36" y="124" fontSize="10" fill="currentColor">{item.points[0].period}</text><text x="342" y="124" textAnchor="end" fontSize="10" fill="currentColor">{item.points.at(-1)!.period}</text>
  </svg>
  <figcaption className="text-xs opacity-75">Observed history only · scale shows data range; missing reporting periods are gaps.</figcaption>
 </figure>;
}
function SourceCards({items}:{items:typeof planningSources}){
 return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{items.map(i=><article key={i.title} className="rounded-xl border border-slate-500/35 p-4"><h3 className="font-semibold">{i.title}</h3><p className="mt-2 text-sm opacity-80">{i.note}</p><p className="mt-2 text-xs opacity-75">Official source link · data not automatically imported</p><a className="mt-2 inline-block text-sm underline" href={i.url} target="_blank" rel="noreferrer">Open official source ↗</a></article>)}</div>;
}
export default async function StrategicPlanPage(){
 const session=await currentEmployee();
 if(!session)redirect("/lounge/login");
 if(!session.isActive||!session.isAdmin||session.mustChangePassword)redirect("/lounge");
 const [indicators,rules,fuelForecast]=await Promise.all([loadIndicators(),fetchRules(),fetchFuelForecast()]);
 return <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-8">
 <header className="space-y-2"><p className="text-xs font-semibold uppercase tracking-widest text-[#f0b429]">Administration · Fiscal &amp; strategic planning</p><h1 className="text-3xl font-bold">Strategic Planning</h1><p className="text-sm opacity-80">Official public economic indicators, historic comparisons and policy references. Separate nonprofit and district budgets; no agency financial projections, reimbursement guarantees or legal conclusions are inferred. Not a billing or clinical decision system.</p></header>
 <section className="space-y-3"><h2 className="text-xl font-semibold">Observed costs &amp; inflation</h2><p className="text-sm opacity-80">BLS: one batched public request at most per weekly cache refresh, no background polling. EIA: daily cache. Reloading this page reads cached data and does not force a provider call. Monthly comparison is the same reported month one year earlier; weekly fuel uses exactly 52 weeks prior (364 days).</p><div className="grid gap-4 xl:grid-cols-2">{indicators.map(item=><article key={item.id} className="min-w-0 rounded-xl border border-slate-500/35 p-4">
 <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{item.name}</h3><span className="rounded border border-current px-2 py-1 text-xs">{item.status}</span></div>
 <div className="mt-3 grid grid-cols-2 gap-3"><div><p className="text-xs opacity-75">Latest reported · {item.unit}</p><p className="text-2xl font-bold">{fmt(item.latest?.value??null,item.unit)}</p><p className="text-xs">{item.latest?.period??"No numerical observation"}</p></div><div><p className="text-xs opacity-75">Year-over-year</p><p className="text-xl font-semibold">{percent(item.yoy)}</p><p className="text-xs">Only exact matched prior period</p></div></div>
 <Trend item={item}/><details className="mt-2 text-xs"><summary className="cursor-pointer">Latest reported records (including suppression)</summary><div className="overflow-x-auto"><table className="mt-2 w-full text-left"><thead><tr><th scope="col">Period</th><th scope="col">Value · {item.unit}</th></tr></thead><tbody>{item.points.slice(-12).reverse().map(p=><tr key={p.period}><td className="p-1">{p.period}</td><td className="p-1">{fmt(p.value,item.unit)}</td></tr>)}</tbody></table></div></details>
 <p className="mt-2 text-xs opacity-75">Series {item.id} · Checked {new Date(item.checked).toLocaleString("en-US",{timeZone:"America/Chicago"})} CT</p><a href={item.source} target="_blank" rel="noreferrer" className="text-sm underline">Official data series ↗</a>
 </article>)}</div></section>
 <section className="space-y-3"><h2 className="text-xl font-semibold">Fuel outlook · official EIA projections</h2>
 <p className="text-sm opacity-80">Monthly STEO forecast, published vintage {fuelForecast.vintage??"Unavailable"} · {fuelForecast.status}. Prices include taxes and are market projections, not Millstadt supplier quotes. Gasoline is Midwest (PADD 2); diesel is national, not Midwest. Current or past months are excluded from forecast tiles. Actual fleet fuel spending is not connected.</p>
 <div className="grid gap-4 lg:grid-cols-2">{fuelForecast.series.map(item=><article key={item.id} className="rounded-xl border border-slate-500/35 p-4"><h3 className="font-semibold">{item.name}</h3><div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th scope="col">Forecast month</th><th scope="col">USD / gallon</th></tr></thead><tbody>{item.points.map(p=><tr key={p.period} className="border-t border-slate-500/20"><td className="py-1">{p.period}</td><td>{fmt(p.value,"USD / gallon")}</td></tr>)}</tbody></table></div></article>)}</div>
 {!fuelForecast.series.length&&<p>No verified future forecast values returned. Consult EIA directly.</p>}<p className="text-xs opacity-75">Checked {new Date(fuelForecast.checked).toLocaleString("en-US",{timeZone:"America/Chicago"})} CT · Daily cache; no API key or paid service.</p><a href={fuelForecast.source} target="_blank" rel="noreferrer" className="text-sm underline">Official STEO workbook ↗</a></section>
 <section className="space-y-3"><h2 className="text-xl font-semibold">Planning sensitivity · not an official forecast</h2><p className="text-sm opacity-80">If the last verified year-over-year change repeated over the next year, the indicative price or index below would result. This is a simple arithmetic scenario, not a prediction; stale or unmatched series are excluded. It is not an agency purchase price or a budget recommendation.</p>
 <div className="overflow-x-auto rounded-xl border border-slate-500/35 p-4"><table className="w-full text-left text-sm"><thead><tr><th scope="col" className="p-2">Indicator</th><th scope="col" className="p-2">Observed YoY</th><th scope="col" className="p-2">Same-change scenario</th></tr></thead><tbody>{indicators.map(item=><tr key={item.id} className="border-t border-slate-500/25"><td className="p-2">{item.name}</td><td className="p-2">{item.status==="Available"?percent(item.yoy):"Excluded"}</td><td className="p-2">{item.status==="Available"&&item.latest?.value!=null&&item.yoy!==null?fmt(item.latest.value*(1+item.yoy/100),item.unit)+" "+item.unit:"Unknown"}</td></tr>)}</tbody></table></div>
 <h3 className="font-semibold">Published forecast sources (separate from actuals)</h3><SourceCards items={forecastSources}/></section>
 <section className="space-y-3"><h2 className="text-xl font-semibold">Federal Register · CMS ambulance keyword watch</h2><p className="text-sm opacity-80">Public document results, not confirmed ambulance-specific law or a determination of applicability. Review full text, document type and effective dates. Checked {new Date(rules.checked).toLocaleString("en-US",{timeZone:"America/Chicago"})} CT · {rules.status}.</p><ul className="space-y-2">{rules.notices.map(n=><li key={n.url} className="rounded-lg border border-slate-500/35 p-3"><p className="text-xs opacity-75">{n.date} · {n.kind}</p><a href={n.url} target="_blank" rel="noreferrer" className="font-semibold underline">{n.title}</a></li>)}</ul>{!rules.notices.length&&<p className="text-sm">No verified results returned. Consult the Federal Register directly.</p>}<a href="https://www.federalregister.gov/" className="text-sm underline">Official Federal Register ↗</a></section>
 <section className="space-y-3"><h2 className="text-xl font-semibold">Rate, revenue, legislation &amp; labor source catalog</h2><p className="text-sm opacity-80">Manual official document review is required for rate amounts, effective dates, local tax extensions and eligibility. No numerical figures are imported from these links.</p><SourceCards items={planningSources}/></section>
 </main>;
}
