"use client";
import { useCallback,useEffect,useRef,useState } from "react";
import type { ScheduleResult } from "@/lib/lounge/whentowork";
const maxAge=10*60*1000;
export function isFreshSchedule(data: ScheduleResult|null, clock: number){
  if(data?.status!=="available")return false;
  const age=clock-Date.parse(data.checkedAt);
  return Number.isFinite(age) && age>=0 && age<=maxAge;
}
export default function ScheduleClient(){
  const [data,setData]=useState<ScheduleResult|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(false);
  const [clock,setClock]=useState(0);
  const request=useRef<AbortController|null>(null);
  const refresh=useCallback(async()=>{
    request.current?.abort();
    const controller=new AbortController();request.current=controller;
    setLoading(true);setError(false);
    try {
      const r=await fetch("/api/lounge/schedule",{cache:"no-store",signal:controller.signal});
      if(!r.ok)throw Error("Unavailable");
      const d=await r.json() as ScheduleResult;
      if(!controller.signal.aborted){setData(d);setClock(Date.now());}
    }catch{if(!controller.signal.aborted){setData(null);setError(true);}}
    finally{if(!controller.signal.aborted)setLoading(false);}
  },[]);
  useEffect(()=>{
    void refresh();
    const poll=setInterval(()=>{if(!document.hidden)void refresh();},5*60*1000);
    const tick=setInterval(()=>setClock(Date.now()),30*1000);
    const visible=()=>{if(!document.hidden)void refresh();};
    document.addEventListener("visibilitychange",visible);
    return()=>{request.current?.abort();clearInterval(poll);clearInterval(tick);document.removeEventListener("visibilitychange",visible);};
  },[refresh]);
  const fresh=isFreshSchedule(data,clock);
  return <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-8">
    <header className="space-y-2"><p className="text-xs font-semibold uppercase tracking-widest text-[#f0b429]">WhenToWork · Employee Lounge</p><h1 className="text-3xl font-bold">Published Schedule</h1><p className="text-sm opacity-80">Read-only assigned shifts. Scheduled staff are not confirmed on duty, available, or dispatched. Changes are made in WhenToWork.</p></header>
    <div className="flex flex-wrap items-center gap-3"><button className="rounded-lg border border-slate-500 px-4 py-2 text-sm font-semibold" onClick={()=>void refresh()} disabled={loading}>{loading?"Checking…":"Refresh schedule"}</button><a className="text-sm underline" href="https://www.whentowork.com/" target="_blank" rel="noreferrer">Open WhenToWork ↗</a></div>
    <p className="text-sm" role="status">{error?"Schedule unavailable. Confirm directly in WhenToWork.":data?.status==="unconfigured"?"Schedule connection has not been configured.":data?.status==="available"&&!fresh?"Schedule stale; refresh or consult WhenToWork.":data?.status==="unavailable"?"Schedule unavailable.":!data?"Checking published schedule…":`Checked ${new Date(data.checkedAt).toLocaleString("en-US",{timeZone:"America/Chicago"})} CT · ${data.from} through ${data.through}`}</p>
    {fresh && data?.shifts.length===0 && <p className="rounded-lg border border-slate-500/30 p-4">No published assigned shifts returned for this period. This is not a staffing confirmation.</p>}
    {fresh && data?.shifts.map((s,i)=><article key={i} className="grid gap-2 rounded-lg border border-slate-500/30 p-4 sm:grid-cols-2"><div><h2 className="font-semibold">{s.name}</h2><p className="text-sm opacity-75">{s.position}</p></div><div className="text-sm"><p>Start: {s.start.replace("T"," ")} CT</p><p>End: {s.end.replace("T"," ")} CT</p></div></article>)}
  </main>;
}
