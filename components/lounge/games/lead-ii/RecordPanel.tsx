import { progress, type History } from "@/lib/lounge/games/lead-ii/runs";
import m from "./Missions.module.css";

export default function RecordPanel({ history, compact }: {history:History; compact?:boolean}) {
  const { won, bestShift, bestCall, streak, bestStreak } = history;
  const { current, tier, next, remaining } = progress(won);
  const total = next ? next.wins - current.wins : 1;
  const count = next ? won - current.wins : 1;
  return <section className={m.record} aria-label="Your record on this device">
    <svg aria-hidden viewBox="0 0 70 80" color={current.metal}>
      <path d="M3 13 35 2l32 11v35Q64 65 35 78 6 65 3 48Z" fill="#07131f" stroke="currentColor" strokeWidth="3"/>
      <path d="M9 17 35 8l26 9v30Q58 61 35 71 12 61 9 47Z" fill="currentColor" fillOpacity=".12" stroke="currentColor"/>
      <path d="M15 32h10l4-6 5 16 5-24 5 14h11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
      {Array.from({length:tier+1},(_,i) => <path key={i} d="m21 52 14 7 14-7" transform={"translate(0 "+(4-i*5)+")"} fill="none" stroke="currentColor" strokeWidth="3.4"/>)}
    </svg>
    <div className={m.rank}>
      <b style={{color:current.metal}}>{current.name}</b><span>{won} {won === 1 ? "win" : "wins"}</span>
      <div aria-hidden style={{ gridTemplateColumns:"repeat("+total+",1fr)" }}>
        {Array.from({length:total},(_,i) => <i key={i} style={{background:i<count ? current.metal : undefined}}/>)}
      </div>
      <span>{next ? remaining+" more to "+next.name : "Highest rank"}</span>
    </div>
    {!compact && <div className={m.stats}>
      <span><b>{bestCall}</b>Best call</span><span><b>{bestShift}</b>Best shift</span>
      <span><b>{streak} <small>/ {bestStreak}</small></b>Streak / best</span>
    </div>}
  </section>;
}
