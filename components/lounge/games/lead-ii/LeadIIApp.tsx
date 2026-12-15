"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Activity, ArrowLeft, ChevronRight, HeartPulse, Pause, Play, X } from "lucide-react";
import { advance, createPatient, DRAFT, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import type { LevelId } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import TitleSequence from "./TitleSequence";
import Sound from "./Sound";
import { stopAudio, unlockAudio } from "./MonitorAudio";
import LegacyQuiz from "./LegacyQuiz";
import Console, { type Result } from "./Console";
import Debrief from "./Debrief";
import { defaultSeed } from "@/lib/lounge/games/lead-ii/quiz/rng";
import Layer from "./Layer";
import s from "./Panel.module.css";

export default function LeadIIApp({ playerName, initialLevel }: { playerName: string; initialLevel?: LevelId }) {
  const root = useRef<HTMLDialogElement>(null);
  const [intro, setIntro] = useState(!initialLevel);
  const [quiz, setQuiz] = useState(!!initialLevel);
  const [dispatch, brief] = useState<Patient>();
  const [result, finish] = useState<Result>();
  function guided() {
    finish(undefined);
    unlockAudio();
    brief(createPatient(defaultSeed(),"01"));
  }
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
  const quit = useCallback(() => { stopAudio(); pause(false); finish(undefined); brief(undefined); start(undefined); setQuiz(false); }, []);
  const complete = useCallback((r:Result) => { finish(r); start(undefined); }, []);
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
    onCancel={e => { e.preventDefault(); if (intro) { stopAudio(); setIntro(false); } else if (patient || quiz) suspend(); else quit(); }}>
    {intro ? <TitleSequence enter={() => {stopAudio();setIntro(false);}}/> : <>
    <header className={s.header}>
      <Activity size={26} aria-hidden/><strong>Lead II</strong>
      <span>{DRAFT}</span>
      <Sound/>
      {patient || quiz ? <><button onClick={suspend} aria-label="Pause"><Pause size={18}/></button>
        <button onClick={quit}><X size={16}/> Quit</button></> : result || dispatch ? <button onClick={quit}><X size={16}/> Quit</button> : <a href="/lounge/games"><ArrowLeft size={16}/>Games</a>}
    </header>
    {patient ? <Console initial={patient} paused={paused} guided={!!patient.caseId} finish={complete} quit={quit}/>
    : result ? <Debrief result={result} again={guided} nextLabel="Practice again" quit={quit}/>
    : dispatch ? <main className={s.scroll}><div className={s.home}>
      <p className={s.kicker}>Dispatch · Guided call</p>
      <h1>{dispatch.scenario?.title}</h1>
      <p>{dispatch.dispatch}</p>
      <p>Your partner can assist with compressions and ventilation. Follow the blue prompts. Time starts when you enter.</p>
      <button className={s.go} onClick={() => { unlockAudio(); start(dispatch); brief(undefined); }}>Enter scene<ChevronRight/></button>
    </div></main>
    : quiz ? <div className={s.scroll}><LegacyQuiz playerName={playerName} initialLevel={initialLevel}/></div>
    : <main className={s.scroll}>
      <div className={s.home}>
        <p className={s.kicker}>Adult simulation</p>
        <h1>Lead II</h1>
        <p>Training simulation only. This is not a medical device or a substitute for protocol.</p>
        <button className={s.go} onClick={guided}>Guided call<ChevronRight/></button>
        <button onClick={() => { unlockAudio(); start(advance(createPatient(41),12)); }}><HeartPulse/>Free Monitor<ChevronRight/></button>
        <button onClick={() => setQuiz(true)}>Rhythm Quiz</button>
      </div>
    </main>}
    {paused && <Layer title="Paused" quit={quit} close={resume}>
      <button className={s.go} onClick={resume}><Play size={18}/>Resume</button>
    </Layer>}
    </>}
  </dialog>;
}
