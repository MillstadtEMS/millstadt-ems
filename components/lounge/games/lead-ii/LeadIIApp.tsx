"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Activity, ArrowLeft, ChevronRight, HeartPulse, Pause, Play, X } from "lucide-react";
import { advance, createPatient, DRAFT, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import type { LevelId } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import Sound from "./Sound";
import { stopAudio, unlockAudio } from "./MonitorAudio";
import LegacyQuiz from "./LegacyQuiz";
import Console from "./Console";
import Layer from "./Layer";
import s from "./Panel.module.css";

export default function LeadIIApp({ playerName, initialLevel }: { playerName: string; initialLevel?: LevelId }) {
  const root = useRef<HTMLDialogElement>(null);
  const [quiz, setQuiz] = useState(!!initialLevel);
  const [patient, start] = useState<Patient>();
  const [paused, pause] = useState(false);

  useLayoutEffect(() => {
    const el = root.current!;
    const original = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    el.showModal();

    return () => {

      document.documentElement.style.overflow = original;
      el.close(); stopAudio();
    };
  }, []);
  const quit = useCallback(() => { stopAudio(); pause(false); start(undefined); setQuiz(false); }, []);
  const suspend = useCallback(() => { stopAudio(); pause(true); }, []);
  function resume() { unlockAudio(); pause(false); }
  useEffect(() => {
    if (!patient && !quiz) return;
    function hide() { if (document.hidden) suspend(); }
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", suspend);
    window.addEventListener("blur", suspend);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", suspend);
      window.removeEventListener("blur", suspend);
    };
  }, [patient, quiz, suspend]);
  return <dialog aria-label="Lead II training" className={s.app} ref={root}
    onCancel={e => { e.preventDefault(); if (patient || quiz) suspend(); }}>
    <header className={s.header}>
      <Activity size={26} aria-hidden/><strong>Lead II</strong>
      <span>{DRAFT}</span>
      <Sound/>
      {patient || quiz ? <><button onClick={suspend} aria-label="Pause"><Pause size={18}/></button>
        <button onClick={quit}><X size={16}/> Quit</button></> : <a href="/lounge/games"><ArrowLeft size={16}/>Games</a>}
    </header>
    {patient ? <Console initial={patient} paused={paused} guided={false} finish={quit} quit={quit}/>
    : quiz ? <div className={s.scroll}><LegacyQuiz playerName={playerName} initialLevel={initialLevel}/></div>
    : <main className={s.scroll}>
      <div className={s.home}>
        <p className={s.kicker}>Adult simulation</p>
        <h1>Lead II</h1>
        <p>Training simulation only. This is not a medical device or a substitute for protocol.</p>
        <button className={s.go} onClick={() => { unlockAudio(); start(advance(createPatient(41),12)); }}><HeartPulse/>Free Monitor<ChevronRight/></button>
        <button onClick={() => setQuiz(true)}>Rhythm Quiz</button>
      </div>
    </main>}
    {paused && <Layer title="Paused" quit={quit} close={resume}>
      <button className={s.go} onClick={resume}><Play size={18}/>Resume</button>
    </Layer>}
  </dialog>;
}
