"use client";
import { useEffect } from "react";
import { Locker } from "./device";

// On a fresh lounge sign-in, retry only the current employee's finished shifts.
// A first run still waiting for a name stays on the device until one is chosen.
export default function RetryScores({owner}:{owner:string}) {
  useEffect(()=>{
    const box=new Locker(owner);
    const retry=()=>{ if(box.pending().length) void box.drain(); };
    retry();
    window.addEventListener("online",retry);
    return ()=>window.removeEventListener("online",retry);
  },[owner]);
  return null;
}
