"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, BookOpen, MonitorPlay, ScanLine, ChartNoAxesColumn, ChevronRight, GraduationCap, HeartPulse, Pause, Play, Radio, RotateCcw, Timer, Trophy, X } from "lucide-react";
import { advance, CALLS, createPatient, DRAFT, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { blank, completeRun, dispatch, readHistory, type History, type Run, type RunMode } from "@/lib/lounge/games/lead-ii/runs";
import type { LevelId } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import { defaultSeed } from "@/lib/lounge/games/lead-ii/quiz/rng";
import { stopAudio, unlockAudio } from "./MonitorAudio";
import Console, { type Result } from "./Console";
import Debrief from "./Debrief";
import TitleSequence from "./TitleSequence";
import Sound from "./Sound";
import RecordPanel from "./RecordPanel";
import Quiz, { Learn } from "./Quiz";
import RhythmLab from "./RhythmLab";
import Scores from "./Scores";
import { PublicBoard, ShareScore } from "./PublicBoard";
import Basics from "./Basics";
import Layer from "./Layer";
import s from "./Panel.module.css";
import m from "./Missions.module.css";

type Screen = "intro" | "home" | "calls" | "scores" | "lab" | "learn" | "quiz" | "basics" | "dispatch" | "play" | "debrief";
const difficulty = ["","Foundation","Intermediate","Advanced"];

export default function LeadIIApp({ playerName, initialLevel, playerKey = playerName, access = "public" }: {
  playerName: string; playerKey?:string; access?:"staff" | "public" | "preview"; initialLevel?: LevelId;
}) {
  const localOnly = access !== "staff";
  const root = useRef<HTMLDialogElement>(null);
  const [screen, navigate] = useState<Screen>(initialLevel ? "quiz" : "intro");
  const [run, setRun] = useState<Run>();
  const [free, setFree] = useState<Patient>();
  const [result, setResult] = useState<Result>();
  const [paused, pause] = useState(false);
  const [history, setHistory] = useState<History>(blank);
  const [publicScore, offer] = useState<ReturnType<typeof completeRun>["submission"]>(null);
  const [posting, report] = useState("");
  const storage = "lead-ii.adult.v1." + playerKey;
  const live = screen === "play" || screen === "quiz" || screen === "learn" || screen === "lab";
  useLayoutEffect(() => {
    const el = root.current!;
    const original = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    el.showModal();
    return () => {
      document.documentElement.style.overflow = original;
      el.close();
      stopAudio();
    };
  }, []);
  useEffect(() => {
    try { setHistory(readHistory(localStorage.getItem(storage))); } catch { /* Private storage disabled. */ }
  }, [storage]);
  useLayoutEffect(() => {
    root.current?.querySelector<HTMLElement>("[data-focus]")?.focus({preventScroll:true});
  }, [screen]);
  const home = useCallback(() => {
    stopAudio();
    pause(false);
    setResult(undefined);
    setRun(undefined);
    setFree(undefined);
    navigate("home");
  }, []);
  const suspend = useCallback(() => { stopAudio(); pause(true); }, []);
  function resume() { unlockAudio(); pause(false); }
  useEffect(() => {
    if (!live) return;
    function hide() { if (document.hidden) suspend(); }
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", suspend);
    window.addEventListener("blur", suspend);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", suspend);
      window.removeEventListener("blur", suspend);
    };
  }, [live, suspend]);

  function prepare(mode:RunMode, id?:string, prior?:Run) {
    unlockAudio();
    setResult(undefined);
    setRun(dispatch(mode,defaultSeed(),id,history.last,prior));
    navigate("dispatch");
  }
  const finish = useCallback((r:Result) => {
    if (!run) return;
    const {completed, history:updated, submission} = completeRun(run,r.patient,history);
    setRun(completed);
    setHistory(updated);
    setResult(r);
    navigate("debrief");
    try { localStorage.setItem(storage,JSON.stringify(updated)); } catch { /* Keep session bests. */ }
    offer(access === "public" ? submission : null);
    report("");
    if (localOnly && submission) {
      report("Local result");
    } else if (submission) {
      report("Saving…");
      void fetch("/api/lounge/games/lead-ii/score",{
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(submission),
      }).then(async response => {
        if (!response.ok || !(await response.json()).ok) throw new Error("Score unavailable");
        report("Score saved to the lounge.");
      }).catch(() => report("Score unavailable on the lounge board."));
    }
  }, [history, run, storage, localOnly, access]);

  const shift = run?.mode === "shift";
  const guided = run?.mode === "guided";
  const more = shift && result?.patient.outcome === "won";
  const patient = run?.patient ?? free;

  return <dialog aria-label="Lead II training" className={s.app} ref={root}
    onCancel={e => { e.preventDefault(); if (live) suspend(); else home(); }}>
    {screen === "intro" ? <TitleSequence enter={home}/> : <>
      <header className={s.header}>
        <Activity size={26} aria-hidden/><strong>Lead II</strong>
        <span>{DRAFT}</span>
        <Sound/>
        {live && <button onClick={suspend} aria-label="Pause"><Pause size={18}/></button>}
        {screen === "home" ? <a href={access === "public" ? "/" : "/lounge/games"}>
          <ArrowLeft size={16}/>{access === "public" ? "Home" : "Games"}</a> :
          <button onClick={home}><X size={16}/> Quit</button>}
      </header>
      {screen === "home" && <main className={s.scroll}><div className={m.home}>
        <div className={m.mast}>
          <h1 tabIndex={-1} data-focus className={m.wordmark}>
            <Image src="/lounge/games/lead-ii-pads.png" width={1536} height={1024}
              alt="Millstadt EMS Lead II" unoptimized/>
          </h1>
          <RecordPanel history={history}/>
        </div>
        <div className={m.feature}>
          <Radio size={32} aria-hidden/>
          <div><h2>Run a Call</h2><p>13 adult calls. Your first one has a walkthrough.</p></div>
          <div className={m.actions}>
            <button className={!history.guided ? s.go : undefined} onClick={() => prepare("guided")}>Guided call <ChevronRight size={16}/></button>
            <button className={history.guided ? s.go : undefined} onClick={() => navigate("calls")}>Choose call <ChevronRight size={16}/></button>
          </div>
        </div>
        <div className={m.tiles}>
          <button onClick={() => {unlockAudio(); navigate("learn");}}>
            <MonitorPlay/><b>Learn Rhythms</b><span>Watch one strip at a time</span></button>
          <button onClick={() => {unlockAudio(); setFree(advance(createPatient(defaultSeed()),12)); navigate("play");}}>
            <HeartPulse/><b>Free Monitor</b><span>Try all 81 rhythms</span></button>
          <button onClick={() => prepare("shift")}><Timer/><b>Shift</b><span>{history.longestShift ? "Longest run · "+history.longestShift+(history.longestShift===1 ? " call" : " calls") : "How many calls can you clear?"}</span></button>
          <button onClick={() => { unlockAudio(); navigate("quiz"); }}><GraduationCap/><b>Rhythm Quiz</b><span>Beat the clock</span></button>
          <button onClick={() => navigate("basics")}><BookOpen/><b>ECG Basics</b><span>27 lessons · 18 questions</span></button>
          <button onClick={() => {unlockAudio(); navigate("lab");}}><ScanLine/><b>Rhythm Lab</b><span>Field to EP · Compare AVNRT</span></button>
        </div>
        <div className={m.foot}>
          <div className={s.row}>{access === "preview" ? <span>Preview · Local scores only</span> : <button onClick={() => navigate("scores")}><Trophy size={16}/>Leaderboards</button>}
          <button onClick={() => navigate("intro")}><RotateCcw size={16}/>Replay opening</button></div>
          <p className={m.note}>Training simulation only. This is not a medical device or a substitute for protocol. All patients are fictional.</p>
        </div>
      </div></main>}
      {screen === "calls" && <main className={s.scroll}><div className={m.home}>
        <div className={m.welcome}><h1 tabIndex={-1} data-focus>Run a Call</h1>
          <button className={s.go} onClick={() => prepare("call")}>Random dispatch <Radio size={17}/></button></div>
        <div className={m.cases}>{[1,2,3].map(tier =>
          <section key={tier}><h2><ChartNoAxesColumn size={18}/>{difficulty[tier]}</h2>
            {CALLS.filter(c => c.difficulty === tier).map(c => <button key={c.id} onClick={() => prepare("call",c.id)}>
              <span>{c.id}</span>{c.title}<ChevronRight size={17}/></button>)}
          </section>)}</div>
      </div></main>}
      {screen === "dispatch" && run && <main className={s.scroll}><section className={m.brief}>
        <p className={s.kicker}><Radio size={20}/> {guided ? "Guided call" : shift ? "Shift · Call "+(run.cleared+1)+" · "+run.points+" points" : "Dispatch"} · {difficulty[run.patient.scenario!.difficulty]}</p>
        <h1 tabIndex={-1} data-focus>{run.patient.scenario?.title}</h1>
        <p className={m.story}>{run.patient.dispatch}</p>
        <p>Your partner can assist with CPR and ventilation. {guided ? "Follow the prompts below the screen." :
          "Use Impression to log what you see. Check the patient again after treatment."}</p>
        {shift && <p>One missed call ends your shift.</p>}
        <button className={s.go} onClick={() => {unlockAudio(); navigate("play");}}>Enter scene <ArrowRight size={18}/></button>
        <p className={m.note}>Time starts when you enter. Keys 1–5 switch panels. Esc pauses.</p>
      </section></main>}
      {screen === "play" && patient && <Console initial={patient} paused={paused} guided={guided} finish={finish} quit={home}/>}
      {screen === "debrief" && result && run && <Debrief result={result} quit={home}
        nextLabel={more ? "Next dispatch" : shift ? "New shift" : guided ? "Choose call" : "Run again"}
        again={() => guided ? navigate("calls") : prepare(run.mode,shift ? undefined : run.patient.caseId,more ? run : undefined)}
        summary={<><div className={m.summary} role="status">
          <Trophy size={17}/>{shift ? "Shift · "+run.cleared+" cleared · "+run.points+" points" :
            guided ? "Guided practice" : "Best call "+history.bestCall+" · Streak "+history.streak}
          <span>{posting}</span>
          {!guided && <RecordPanel history={history} compact/>}
        </div>
        {publicScore && <ShareScore summary={publicScore}/>}</>}/>}
      {screen === "learn" && <Learn level="beginner" paused={paused} back={home}/>}
      {screen === "quiz" && <Quiz localOnly={localOnly} publicPlay={access === "public"} playerName={playerKey} initialLevel={initialLevel} paused={paused} onExit={home}/>}
      {screen === "lab" && <RhythmLab player={playerKey} paused={paused} quit={home}/>}
      {access === "public" && screen === "scores" && <PublicBoard/>}
      {!localOnly && screen === "scores" && <Scores playerKey={playerKey}/>}
      {screen === "basics" && <Basics onExit={home}/>}
      {paused && <Layer title="Paused" quit={home} close={resume}>
        <button className={s.go} onClick={resume}><Play size={18}/>Resume</button>
      </Layer>}
    </>}
  </dialog>;
}
