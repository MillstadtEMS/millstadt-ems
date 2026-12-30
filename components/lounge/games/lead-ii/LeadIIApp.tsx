"use client";
import FieldPracticeButton from "./FieldPracticeButton";

import Image from "next/image";
import dynamic from "next/dynamic";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";
import type { Station } from "@/lib/lounge/games/lead-ii/topics";
import { flushSync } from "react-dom";
import { onInterruption } from "./interruption";
import { Activity, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Syringe, Ambulance, List, Compass, Library, Ruler, PanelsTopLeft, Waypoints, Stethoscope, ArrowLeft, ArrowRight, BookOpen, MonitorPlay, ScanLine, ChartNoAxesColumn, ChevronRight, GraduationCap, HeartPulse, Pause, Play, Radio, RotateCcw, Timer, Trophy, X } from "lucide-react";
import { advance, CALLS, createPatient, DRAFT, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { blank, completeRun, dispatch, readHistory, type History, type Run, type RunMode } from "@/lib/lounge/games/lead-ii/runs";
import type { LevelId } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import { defaultSeed } from "@/lib/lounge/games/lead-ii/quiz/rng";
import { stopAudio, unlockAudio } from "./MonitorAudio";
import {createSimPatient} from "@/lib/lounge/games/lead-ii/simLab";
import {SimLabMenu, SimLabReview} from "./SimLab";
import Console, { callPanels, type Result } from "./Console";
import Debrief, {RecordedStrips} from "./Debrief";
import TitleSequence from "./TitleSequence";
import Crest from "./Crest";
import Sound from "./Sound";
import AnswerFeedback, {answerFeedback} from "./AnswerFeedback";
import RecordPanel from "./RecordPanel";
import Quiz, { Learn } from "./Quiz";
import RhythmLab from "./RhythmLab";
import Scores from "./Scores";
import { PublicBoard, ShareScore } from "./PublicBoard";
import Basics from "./Basics";
import Layer from "./Layer";
import s from "./Panel.module.css";
import m from "./Missions.module.css";
import h from "./Training.module.css";
import PreviewStrip from "./PreviewStrip";

function Loading() {return <p className={m.loading} role="status">Opening practice…</p>;}
const TopicGuide=dynamic(()=>import("./TopicGuide"),{loading:Loading});
const DrugRounds=dynamic(()=>import("./DrugRounds"),{loading:Loading});
const Vessels=dynamic(()=>import("./Vessels"),{loading:Loading});
const Axis=dynamic(()=>import("./Axis"),{loading:Loading});
const Measurement=dynamic(()=>import("./Measurement"),{loading:Loading});
const Conference=dynamic(()=>import("./Conference"),{loading:Loading});
const FieldRounds=dynamic(()=>import("./FieldRounds"),{loading:Loading});
const DiagnosticDesk=dynamic(()=>import("./DiagnosticDesk"),{loading:Loading});

type Screen = "sim" | "handover" | "DrugRounds" | "Vessels" | "guide" | "Axis" | "FieldRounds" | "Conference" | "DiagnosticDesk" | "Measurement" | "intro" | "home" | "calls" | "scores" | "lab" | "learn" | "quiz" | "basics" | "dispatch" | "play" | "debrief";
const difficulty = ["","Foundation","Intermediate","Advanced"];

export default function LeadIIApp({ playerName, initialLevel, playerKey = playerName, access = "public" }: {
  playerName: string; playerKey?:string; access?:"staff" | "public" | "preview"; initialLevel?: LevelId;
}) {
  const localOnly = access !== "staff";
  const root = useRef<HTMLDialogElement>(null);
  const [screen, navigate] = useState<Screen>(initialLevel ? "quiz" : "home");
  const [section, selectSection] = useState<"Train" | "Practice stations" | "Progress">("Train");
  const [example, showExample]=useState<RhythmId>();
  const [related, setRelated] = useState<Station>();
  // Keep only this visit's guide while its own unranked station is open.
  const linkedPractice = related === screen;
  const [run, setRun] = useState<Run>();
  const [free, setFree] = useState<Patient>();
  const [result, setResult] = useState<Result>();
  const [paused, pause] = useState(false);
  const [history, setHistory] = useState<History>(blank);
  const [publicScore, offer] = useState<ReturnType<typeof completeRun>["submission"]>(null);
  const [posting, report] = useState("");
  const storage = "lead-ii.adult.v1." + playerKey;
  const live = ["sim","handover","DrugRounds","Vessels","Axis", "guide", "FieldRounds", "Conference", "DiagnosticDesk", "Measurement",
    "play", "quiz", "learn", "basics", "lab"].includes(screen);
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
    const source = screen === "guide" && related
      ? root.current?.querySelector<HTMLButtonElement>(`[data-practice-station="${related}"]`)
      : undefined;
    (source ?? root.current?.querySelector<HTMLElement>("[data-focus]"))?.focus({preventScroll:true});
  }, [screen, related]);
  const home = useCallback(() => {
    stopAudio();
    pause(false);
    setResult(undefined);
    setRun(undefined);
    setFree(undefined);
    showExample(undefined);
    setRelated(undefined);
    navigate("home");
  }, []);
  function returnToGuide() {
    stopAudio();
    showExample(undefined);
    navigate("guide");
  }
  const stationBack = linkedPractice ? returnToGuide : home;
  const suspend = useCallback(() => { stopAudio(); pause(true); }, []);
  function resume() {
    if (document.hidden) return;
    unlockAudio();
    pause(false);
  }
  useLayoutEffect(() => {
    if (!live || paused) return;
    if (document.hidden) { suspend(); return; }
    // Browser lifecycle events can freeze this task immediately. Commit the
    // pause and clean up active clocks before another frame can be delivered.
    return onInterruption(() => flushSync(suspend));
  }, [live, paused, suspend]);

  function prepare(mode:RunMode, id?:string, prior?:Run) {
    unlockAudio();
    setResult(undefined);
    pause(false);
    setRun(dispatch(mode,defaultSeed(),id,history.last,prior));
    navigate("dispatch");
  }
  function enterLab(id:string,seed=defaultSeed()) {
    unlockAudio();
    setResult(undefined);
    setRun(undefined);
    setFree(createSimPatient(id,seed));
    navigate("play");
  }
  const finish = useCallback((r:Result) => {
    if (r.patient.simLab) {
      setResult(r);
      setFree(undefined);
      navigate("handover");
      return;
    }
    if (!run) return;
    pause(false);
    answerFeedback(r.patient.outcome==="won",{inline:true});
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

  return <dialog aria-label="Lead II by Ten Eight training" className={s.app} ref={root}
    onCancel={e => { e.preventDefault(); if (live) suspend(); else home(); }}>
    {screen === "intro" ? <TitleSequence enter={home}/> : <>
      {screen === "home" ? <header className={h.bar}>
        <div className={h.chrome}>
          <div className={h.brand}>
            <Crest/>
            <h1 tabIndex={-1} data-focus>Lead II
              <span>by <Image src="/lounge/games/lead-ii/ten-eight-header-night.png" width={750} height={120} alt="Ten Eight" unoptimized/></span>
            </h1>
          </div>
          <div className={h.utilities}>
            <Sound/>
            {access !== "preview" && <a href={access === "public" ? "/" : "/lounge/games"}>
              <ArrowLeft size={16}/>{access === "public" ? "Home" : "Games"}</a>}
          </div>
          <nav className={h.nav} aria-label="Lead II">
            {(["Train","Practice stations","Progress"] as const).map(item =>
              <button key={item} aria-current={section === item ? "page" : undefined}
                onClick={() => selectSection(item)}>{item}</button>)}
          </nav>
        </div>
      </header> : <header className={s.header}>
        {linkedPractice ? <div style={{display:"flex", alignItems:"center", gridRow:"1 / 3", gap:3}}>
          <Crest/>
          <button onClick={returnToGuide} aria-label="Back to ECG A–Z" title="Back to ECG A–Z"
            style={{paddingInline:2, gap:2, color:"var(--cyan)", fontSize:12}}>
            <ArrowLeft size={14} aria-hidden/>A–Z
          </button>
        </div> : <Crest/>}
        <AnswerFeedback paused={paused}/>
        <span>{DRAFT}</span>
        <Sound/>
        {live && <button onClick={suspend} aria-label="Pause"><Pause size={18}/></button>}
        <button onClick={home}><X size={16}/> Quit</button>
      </header>}
      {screen === "home" && <main key={section} aria-label={section} className={s.scroll}>
        <div className={h.body}>
          {section === "Train" && <>
            <button className={h.monitor} aria-label="Free Monitor" onClick={() => {
              unlockAudio();
              setFree(advance(createPatient(defaultSeed()),12));
              navigate("play");
            }}>
              <PreviewStrip/>
              <span className={h.caption}>
                <span>Normal sinus rhythm</span>
                <b>Free Monitor <ArrowUpRight size={18}/></b>
              </span>
            </button>

            <div className={h.columns}>
              <section className={h.calls}>
                <div className={h.line}><h2>Run a Call</h2><span>{CALLS.length} adult cases</span></div>
                <div className={h.actions}>
                  <button data-primary={!history.guided} onClick={() => prepare("guided")}>
                    <Play size={16} fill="currentColor" aria-hidden/>Guided call
                  </button>
                  <button data-primary={!!history.guided} onClick={() => navigate("calls")}>
                    <List size={18} aria-hidden/>Choose call
                  </button>
                </div>
                <div className={h.rows}>
                  <button onClick={() => prepare("shift")}><Timer/><b>Shift</b>
                    <span>{history.longestShift ? "Longest run · "+history.longestShift+(history.longestShift===1 ? " call" : " calls") : "Run consecutive calls"}</span>
                  </button>
                  <FieldPracticeButton>
                    <MonitorPlay aria-hidden/><b>Field monitor</b><span>8 devices · ECG, SpO₂ and capnography</span>
                  </FieldPracticeButton>
                  <button onClick={() => navigate("sim")}><Ambulance/><b>Sim Lab</b><span>Assess a patient and give handoff</span></button>
                </div>
              </section>
              <section>
                <div className={h.line}><h2>ECG training</h2></div>
                <div className={h.rows}>
                  <button onClick={() => {unlockAudio(); navigate("learn");}}>
                    <MonitorPlay/><b>Learn Rhythms</b><span>Study one strip at a time</span></button>
                  <button onClick={() => { unlockAudio(); navigate("quiz"); }}>
                    <GraduationCap/><b>Rhythm Quiz</b><span>Practice or race the clock</span></button>
                  <button onClick={() => navigate("basics")}>
                    <BookOpen/><b>ECG Basics</b><span>27 lessons · 18 questions</span></button>
                  <button onClick={() => {unlockAudio(); navigate("lab");}}>
                    <ScanLine/><b>Rhythm Lab</b><span>Compare rhythms and mechanisms</span></button>
                </div>
              </section>
            </div>
          </>}
          {section === "Practice stations" && <section aria-label="Practice stations" className={h.stations}>
            <div className={h.line}><h2>Practice stations</h2><span>Unranked · Fictional adults</span></div>
            <div className={h.rows}>
              <button onClick={() => navigate("sim")}><Ambulance aria-hidden/><b>Sim Lab</b><span>Run an EMS or ED case through handoff</span></button>
              <button onClick={() => navigate("guide")}><Library aria-hidden/><b>ECG A–Z</b><span>Look up a topic and open related strips</span></button>
              <button onClick={() => {unlockAudio(); navigate("DrugRounds");}}><Syringe aria-hidden/><b>Drug response</b><span>Compare patients before and after treatment</span></button>
              <button onClick={() => {unlockAudio(); navigate("Vessels");}}><HeartPulse aria-hidden/><b>Guess the Vessel</b><span>Locate the injury and identify the artery</span></button>
              <button onClick={() => navigate("Measurement")}><Ruler aria-hidden/><b>Strip workshop</b><span>Mark beats, measure intervals and trace a pause</span></button>
              <button onClick={() => navigate("DiagnosticDesk")}><PanelsTopLeft aria-hidden/><b>Diagnostic desk</b><span>Review 12 leads, signal quality and lab results</span></button>
              <button onClick={() => navigate("Axis")}><Compass aria-hidden/><b>Axis and voltage</b><span>Plot direction and measure voltage across leads</span></button>
              <button onClick={() => navigate("Conference")}><Waypoints aria-hidden/><b>Rhythm conference</b><span>Compare irregular, narrow and wide rhythms</span></button>
              <button onClick={() => navigate("FieldRounds")}><Stethoscope aria-hidden/><b>Field rounds</b><span>Check pulses and pacers as a scene changes</span></button>
            </div>
          </section>}
          {section === "Progress" && <section className={h.progress}>
            <div className={h.line}><h2>Progress</h2><span>On this device</span></div>
            <RecordPanel history={history}/>
            {access !== "preview" && <button onClick={() => navigate("scores")}><Trophy size={16}/>Leaderboards</button>}
          </section>}
          <footer className={h.foot}>
            <p>Fictional patients for training only. {DRAFT}</p>
            <button onClick={() => navigate("intro")}><RotateCcw size={15}/>Replay opening</button>
          </footer>
        </div>
      </main>}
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
        <p className={m.note}>Time starts when you enter. Keys 1–{callPanels.length} switch panels. Press {callPanels.indexOf("IV/IO") + 1} for IV/IO, fluids and pressors. Esc closes a dialog or pauses the call.</p>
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
      {screen === "learn" && <Learn level="beginner" paused={paused} rhythm={example} fullLibrary={!!example} back={example ? returnToGuide : home}/>}
      {screen === "sim" && <SimLabMenu back={home} launch={enterLab}/>}
      {screen === "handover" && result?.patient.simLab && <SimLabReview p={result.patient}
        retry={()=>enterLab(result.patient.caseId!,result.patient.seed)}
        back={()=>{setResult(undefined);navigate("sim");}}>
        <RecordedStrips sheets={result.sheets}/>
      </SimLabReview>}
      {screen === "DrugRounds" && <DrugRounds back={home} playerKey={playerKey} paused={paused}/>}
      {screen === "Vessels" && <Vessels back={stationBack} playerKey={playerKey} paused={paused}/>}
      {screen === "Axis" && <Axis back={stationBack} playerKey={playerKey} paused={paused}/>}
      {screen === "quiz" && <Quiz localOnly={localOnly} publicPlay={access === "public"} playerName={playerKey} initialLevel={initialLevel} paused={paused} onExit={home}/>}
      {screen === "lab" && <RhythmLab player={playerKey} paused={paused} quit={stationBack}/>}
      {screen === "Measurement" && <Measurement back={stationBack} playerKey={playerKey} paused={paused}/>}
      {screen === "DiagnosticDesk" && <DiagnosticDesk back={stationBack} playerKey={playerKey} paused={paused}/>}
      {screen === "Conference" && <Conference back={stationBack} playerKey={playerKey} paused={paused}/>}
      {screen === "FieldRounds" && <FieldRounds back={stationBack} playerKey={playerKey} paused={paused}/>}
      {access === "public" && screen === "scores" && <PublicBoard/>}
      {!localOnly && screen === "scores" && <Scores playerKey={playerKey}/>}
      {screen === "basics" && <Basics onExit={stationBack}/>}
      {(screen==="guide" || (screen==="learn" && example) || linkedPractice) &&
        <Activity mode={screen==="guide"?"visible":"hidden"}>
          <TopicGuide back={home}
            study={id=>{setRelated(undefined);showExample(id);unlockAudio();navigate("learn");}}
            practice={station=>{setRelated(station);navigate(station);}}/>
        </Activity>}
      {live && paused && <Layer title="Paused" quit={home}>
        {screen === "play" && <p>Time is stopped. Any undelivered charge was canceled. Recheck the patient and settings after resuming.</p>}
        <button className={s.go} onClick={resume} onKeyDown={e => {
          if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
        }}><Play size={18}/>Resume</button>
      </Layer>}
    </>}
  </dialog>;
}
