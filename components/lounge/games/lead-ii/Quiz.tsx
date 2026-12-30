"use client";

import { answerFeedback, Verdict, choiceFeedback } from "./AnswerFeedback";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import { liveMonitorLeadForRhythm } from "@/lib/lounge/games/lead-ii/ecg/generators/twelveLeadPatternLiveGenerator";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { QUIZ_REPORTS, type Timing } from "@/lib/lounge/games/lead-ii/clinical";
import { RHYTHM_BY_ID } from "@/lib/lounge/games/lead-ii/ecg/rhythmCatalog";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";
import { ECG_GRID_STANDARD as grid } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import { LEVEL_LABEL, rhythmsForLevel, tierForRhythm, type LevelId } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import { displayNameFor } from "@/lib/lounge/games/lead-ii/levels/rhythmDisplay";
import { recognition } from "@/lib/lounge/games/lead-ii/quiz/recognition";
import { createRng, shuffle, defaultSeed } from "@/lib/lounge/games/lead-ii/quiz/rng";
import { practiceItem, startRound, tickRound, selectAnswer, quizSummary, ROUND_SECONDS, type Round } from "@/lib/lounge/games/lead-ii/quiz/round";
import { createPatient } from "@/lib/lounge/games/lead-ii/patient";
import { cancelSound, unlockAudio } from "./MonitorAudio";
import { HZ } from "./monitorSignal";
import { acquireStrip } from "./paperData";
import RateLesson, { type RateSnapshot } from "./RateLesson";
import Sweep, { type SweepHandle } from "./Sweep";
import styles from "./Study.module.css";
import { ShareScore } from "./PublicBoard";

type QuizProps = { localOnly?: boolean; publicPlay?: boolean; playerName: string; initialLevel?: LevelId; paused: boolean; onExit: () => void };
type Session = { mode: "practice"; level:LevelId; seed:number } | { mode: "learn"; level: LevelId; rhythm: RhythmId } | { mode: "timed"; level: LevelId; seed: number };
type Best = { score: number; bestStreak: number };
type History = Partial<Record<LevelId, Best>>;
const levels = Object.keys(LEVEL_LABEL) as LevelId[];

function readBest(key: string) {
  const records: History = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const level of levels) {
      const item = saved?.[level];
      if (Number.isSafeInteger(item?.score) && Number.isSafeInteger(item?.bestStreak) &&
          item.score >= 0 && item.bestStreak >= 0) records[level] = item;
    }
  } catch { /* Practice works without browser storage. */ }
  return records;
}

export default function Quiz({ localOnly = true, publicPlay = false, initialLevel, playerName, paused, onExit }: QuizProps) {
  const [mode, setMode] = useState<Session["mode"]>("timed");
  const learn = mode==="learn";
  const [session, setSession] = useState<Session>();
  const [records, setRecords] = useState<History>({});
  const storageKey = "lead-ii.quiz.v1." + playerName;
  useEffect(() => { if (!session) setRecords(readBest(storageKey)); }, [storageKey, session]);
  const back = () => setSession(undefined);
  const practice = (level: LevelId, rhythm = rhythmsForLevel(level)[0]) => {
    unlockAudio();
    setSession({ mode: "learn", level, rhythm });
  };
  const play = (level: LevelId) => {
    unlockAudio();
    setSession({ mode: "timed", level, seed: defaultSeed() });
  };

  if (session?.mode === "practice") return <SkillPractice {...session} ids={rhythmsForLevel(session.level)} paused={paused} back={back}/>;
  if (session?.mode === "learn") return <Learn {...session} paused={paused} back={back} />;
  if (session?.mode === "timed") return (
    <Timed localOnly={localOnly} publicPlay={publicPlay} key={session.seed} {...session} paused={paused} back={back} storageKey={storageKey}
      replay={() => play(session.level)}  />
  );

  return (
    <section className={styles.page} aria-label="Rhythm quiz">
      <div className={styles.row}>
        <h2 tabIndex={-1} data-focus>Rhythm quiz</h2>
        <button onClick={onExit}>All modes</button>
      </div>
      <div className={styles.toggle}>
        <button aria-pressed={mode==="timed"} onClick={() => setMode("timed")}>Timed</button>
        <button aria-pressed={mode==="practice"} onClick={() => setMode("practice")}>Practice</button>
        <button aria-pressed={learn} onClick={() => setMode("learn")}>Learn</button>
      </div>
      <p>{learn ? "Study the live strip, then switch to a similar rhythm and spot the difference." : mode==="practice" ? "Same rhythms as the quiz. Take your time, compare your answer and retry the strips you miss." : "Choose the best fit for the strip and the additional report. Fast first attempts and streaks earn bonus points."}</p>
      <div className={styles.levels}>
        {levels.map(level => (
          <button key={level} className={level === initialLevel ? styles.suggested : undefined}
            onClick={() => learn ? practice(level) : mode==="practice" ? (unlockAudio(),setSession({mode,level,seed:defaultSeed()})) : play(level)}>
            <b>{LEVEL_LABEL[level]}</b>
            <span>{rhythmsForLevel(level).length} rhythms{mode==="timed" && " · " + ROUND_SECONDS[level] + " s"}</span>
            {mode==="timed" && records[level] && <small>Device best {records[level].score} · streak {records[level].bestStreak}</small>}
          </button>
        ))}
      </div>
    </section>
  );
}

export function Trace({ rhythm, paused, timing, scopeRef, tools, paperOnly }: {
  paperOnly?: boolean; tools?: { paper:boolean; switchGrid():void; inspect():void };
  rhythm: RhythmId; paused: boolean; timing?: Timing; scopeRef?: RefObject<SweepHandle|null>;
}) {
  const lead = liveMonitorLeadForRhythm(rhythm);
  const cycles = rhythm === "vent.flutter" || rhythm === "electrolyte.hyperk-sine-wave";
  const local = useRef<SweepHandle>(null);
  const scope = scopeRef ?? local;
  const elapsed = useRef(0);
  const [hr, setHr] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (paused) {
      scope.current?.hold();
      return;
    }
    const patient = { ...createPatient(1, undefined, rhythm), study:timing };
    let frame = 0;
    let prior = performance.now();
    let displayed: number | null = null;
    function draw(now: number) {
      if (document.hidden) return;
      elapsed.current += Math.max(0, now - prior) / 1000;
      prior = now;
      patient.time = 12 + elapsed.current;
      const measured = scope.current?.frame(patient, {
        lead, gain: grid.voltageGainMmPerMv, frozen: false,
      }) ?? null;
      if (measured !== displayed) {
        displayed = measured;
        setHr(measured);
      }
      frame = requestAnimationFrame(draw);
    }
    // Populate the pre-roll before buttons become interactive. A fast Freeze,
    // Strip or Check rate must work even if the first display frame is late.
    draw(prior);
    return () => { cancelAnimationFrame(frame); cancelSound("beat"); };
  }, [rhythm, paused, scope, timing, lead]);
  return (
    <div className={styles.trace}>
      <div className={styles.scope}><Sweep ref={scope} mode="ecg" paper={tools?.paper ?? paperOnly} /></div>
      <div className={styles.scale}>
        <span className={styles.number}>
          {!tools && <>Lead {lead} · </>}{cycles ? "Cycle avg" : "Ventricular avg"}
          <b>{hr ? hr + (cycles ? " /min" : " bpm") : "—"}</b>
        </span>
        {tools && <>
          <button onClick={tools.switchGrid} aria-pressed={tools.paper} aria-label="Pink ECG paper">{tools.paper ? "Dark grid" : "Pink grid"}</button>
          <button onClick={tools.inspect} aria-haspopup="dialog">Check rate</button>
        </>}
      </div>
    </div>
  );
}

const library = listLiveMonitorRhythms();
export function Learn({ level, rhythm = rhythmsForLevel(level)[0], fullLibrary=false, paused, back }: {
  level: LevelId; rhythm?: RhythmId; fullLibrary?:boolean; paused: boolean; back: () => void;
}) {
  const [group, choose] = useState<LevelId | "all">(fullLibrary?"all":level);
  const [active, pick] = useState(rhythm);
  const [compare, setCompare]=useState(false);
  const [practiceSeed,setPracticeSeed] = useState<number>();
  const pair=recognition[active];
  const visible=compare && pair ? pair.compare : active;
  const tier=tierForRhythm(visible);
  function select(id:RhythmId) { setCompare(false); pick(id); }
  const gridRef = useRef<HTMLDivElement>(null);
  const scope = useRef<SweepHandle>(null);
  const [paper, setPaper] = useState(false);
  const [reading, inspect] = useState<RateSnapshot>();
  function checkRate() {
    const display = scope.current;
    if (!display) return;
    const strip = display.strip(10 + 1/HZ);
    if (strip.points.length < 2) return;
    const start = strip.points[0].t;
    const beats = display.recentQrs();
    inspect({
      sheet:acquireStrip(strip),
      times:beats.map(t => Math.round((t-start)*1000)),
      cycles:visible === "vent.flutter" || visible === "electrolyte.hyperk-sine-wave",
    });
  }
  const pool = group === "all" ? library.map(d => d.id) : rhythmsForLevel(group);
  const selected = RHYTHM_BY_ID.get(visible)!;
  const index = pool.indexOf(active);
  const title = (id: RhythmId) => tierForRhythm(id) ? displayNameFor(id) : RHYTHM_BY_ID.get(id)!.displayName;
  function step(offset: number) {
    const j = (index + offset + pool.length) % pool.length;
    select(pool[j]);
    gridRef.current?.children[j]?.scrollIntoView({block:"nearest"});
  }
  if (practiceSeed!==undefined) {
    const testLevel=group==="all" ? "expert" : group;
    return <SkillPractice level={testLevel} ids={rhythmsForLevel(testLevel)} seed={practiceSeed}
      paused={paused} back={()=>setPracticeSeed(undefined)}/>;
  }
  return (
    <section className={styles.library} aria-label="Learn rhythms">
      <div className={styles.row}>
        <h2 data-focus tabIndex={-1}>Learn Rhythms</h2>
        <select aria-label="Rhythm set" value={group} onChange={e => {
          const next = e.target.value as typeof group;
          choose(next);
          select(next === "all" ? library[0].id : rhythmsForLevel(next)[0]);
          gridRef.current?.scrollTo(0,0);
        }}>
          {levels.map(l => <option key={l} value={l}>{LEVEL_LABEL[l]} ({rhythmsForLevel(l).length})</option>)}
          <option value="all">All patterns ({library.length})</option>
        </select>
      </div>
      <Trace key={visible} rhythm={visible} paused={paused || !!reading} scopeRef={scope}
        tools={{paper,switchGrid:()=>setPaper(!paper),inspect:checkRate}}/>
      {reading && <RateLesson reading={reading} close={()=>inspect(undefined)} quit={back}/>}
      <div key={"notes-"+active} className={styles.reading} role="region" tabIndex={0} aria-live="polite" aria-label="Rhythm notes">
        <div className={styles.insight}>
          <h3>{compare && <small>Compared with {title(active)}</small>}{title(visible)}</h3>
          {pair && <button aria-pressed={compare} onClick={e=>{
            e.currentTarget.closest('[role=region]')?.scrollTo(0,0);
            setCompare(!compare);
          }}>{compare?"Original":"Compare"}</button>}
        </div>
        {pair && <p className={styles.point}><b>Key clue</b> · {recognition[visible]?.look}</p>}
        {QUIZ_REPORTS[visible] && <p className={styles.point}><b>Report</b> · {QUIZ_REPORTS[visible]}</p>}
        {pair && <p className={styles.point}><b>{title(active)} vs. {title(pair.compare)}</b> · {pair.contrast}</p>}
        <small>{selected.family} · {tier?LEVEL_LABEL[tier]:"Library only"}</small>
        {!pair && <p>{selected.description}</p>}
        <p>A single lead cannot establish a pulse, a mechanism or a 12-lead diagnosis.</p>
      </div>
      <div className={styles.browse}>
        <div className={styles.row}>
          <button onClick={() => step(-1)}>Previous</button>
          <span>{compare?"vs.":(index + 1)+" / "+pool.length}</span>
          <button onClick={() => step(1)}>Next</button>
          {group!=="all" && <button onClick={()=>setPracticeSeed(defaultSeed())}>Practice</button>}
          <button onClick={back}>Back</button>
        </div>
        <div className={styles.rhythms} role="region" aria-label="Rhythm list" ref={gridRef}>
          {pool.map(id => <button key={id} aria-pressed={id === visible} onClick={() => select(id)}>
            {visible === id && <span aria-hidden>▶</span>}{title(id)}
          </button>)}
        </div>
      </div>
    </section>
  );
}

type TimedProps = {
  localOnly: boolean; publicPlay: boolean;
  level: LevelId; seed: number; paused: boolean; storageKey: string; back: () => void;
  replay: () => void;
};

export function Timed({ level, seed, paused, ...actions }: TimedProps) {
  const [round, setRound] = useState(() => startRound(level, seed));
  // React may batch a key shortcut and a pointer click into one render.
  // Keep the current choice immutable until the accepted state is visible.
  const pending = useRef(false);
  useLayoutEffect(() => { pending.current = false; }, [round]);
  const clock = useRef(0);
  const origin = useRef(0);
  const buttons = useRef<HTMLDivElement>(null);
  const done = round.secondsLeft === 0;

  useLayoutEffect(() => {
    if (paused || done) return;
    origin.current = performance.now() - clock.current;
    function tick() {
      if (document.hidden) return;
      const ms = performance.now() - origin.current;
      clock.current = ms;
      setRound(r => tickRound(r, ms));
    }
    const timer = window.setInterval(tick, 50);
    function shortcut(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || !/^[1-4]$/.test(event.key)) return;
      event.preventDefault();
      buttons.current?.querySelectorAll("button")[Number(event.key) - 1]?.click();
    }
    window.addEventListener("keydown", shortcut);
    return () => {
      clock.current = performance.now() - origin.current;
      clearInterval(timer);
      window.removeEventListener("keydown", shortcut);
    };
  }, [paused, done]);

  function pick(event: MouseEvent<HTMLButtonElement>) {
    if (paused || document.hidden || pending.current) return;
    const id = round.choices[Number(event.currentTarget.value)].rhythmId;
    const next = selectAnswer(round, performance.now() - origin.current, id);
    if (next === round) return;
    pending.current = true;
    answerFeedback(next.correct > round.correct, {inline:true});
    setRound(next);
  }

  useLayoutEffect(()=>{
    buttons.current?.parentElement?.scrollTo(0,0);
  },[round.questionAt]);
  const correct = !!round.advanceAt && round.streak > 0;
  if (done) return <Result paused={paused} round={round} {...actions} />;
  return (
    <section className={styles.play} aria-label="Timed rhythm quiz">
      <div className={styles.hud}>
        <span>Time<b>{Math.floor(round.secondsLeft / 60)}:{String(round.secondsLeft % 60).padStart(2, "0")}</b></span>
        <span>Score<b>{round.score}</b></span>
        <span>Streak<b>{round.streak}</b></span>
        <span>Right<b>{round.correct}</b></span>
        <span>Wrong<b>{round.wrong}</b></span>
      </div>
      <Trace key={round.questionAt} paused={paused} rhythm={round.current} />
      <div className={styles.answers} role="region" aria-label="Question and choices" tabIndex={0}>
        <strong role="status">{round.feedback && <><Verdict passed={correct}>{round.feedback}</Verdict> · </>}{round.observation}</strong>
        <div className={styles.choices} ref={buttons}>
          {round.choices.map((choice, i) => {
            const locked = round.locked.includes(choice.rhythmId);
            return (
              <button key={i} className={choiceFeedback(locked ? false : !!round.advanceAt && choice.rhythmId === round.current ? true : undefined)}
                aria-disabled={paused || locked || !!round.advanceAt}
                value={i} onClick={pick} aria-keyshortcuts={String(i + 1)}>
                <b>{locked ? "×" : !!round.advanceAt && choice.rhythmId === round.current ? "✓" : i + 1}</b>{" "}
                {locked && <span>Missed · </span>}{!!round.advanceAt && choice.rhythmId===round.current && "Answer · "}{choice.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Result({ round, storageKey, back, replay, paused, localOnly, publicPlay }: Pick<TimedProps, "publicPlay" | "localOnly" | "storageKey" | "back" | "replay" | "paused"> & { round: Round }) {
  const submitted = useRef(false);
  const [reviewing,study] = useState<RhythmId>();
  const [retry,tryAgain] = useState<number>();
  const [message, setMessage] = useState("Saving score…");
  useEffect(() => {
    if (submitted.current) return;
    submitted.current = true;
    const summary = quizSummary(round);
    if (!summary.questionsAnswered) { setMessage("No attempts to save."); return; }
    const records = readBest(storageKey);
    const prior = records[round.level];
    records[round.level] = {
      score: Math.max(prior?.score ?? 0, round.score),
      bestStreak: Math.max(prior?.bestStreak ?? 0, round.bestStreak),
    };
    try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* Optional local history. */ }
    if (localOnly) { setMessage("Local result"); return; }
    void fetch("/api/lounge/games/lead-ii/score", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(summary),
    }).then(async response => {
      const saved = response.ok && (await response.json()).ok;
      setMessage(saved ? "Score saved to the lounge." : "Score could not be saved to the lounge.");
    }).catch(() => setMessage("Score could not be saved to the lounge."));
  }, [round, storageKey, localOnly]);

  if(reviewing)return <Learn level={round.level} rhythm={reviewing} paused={paused} back={()=>study(undefined)}/>;
  if(retry!==undefined)return <SkillPractice level={round.level} ids={round.missed} paused={paused} back={()=>tryAgain(undefined)} seed={retry}/>;
  return (
    <section className={styles.page} aria-label="Quiz results">
      <h2>{LEVEL_LABEL[round.level]} · {round.score} points</h2>
      <p>{round.correct} correct · {round.wrong} missed attempts · best streak {round.bestStreak}</p>
      <small role="status">{message}</small>
      {publicPlay && <ShareScore summary={quizSummary(round)}/>}
      <div className={styles.row}>
        <button className={styles.primary} onClick={replay}>Play again</button>
        <button onClick={back}>Levels</button>
      </div>
      {round.missed.length > 0 && <>
        <h3>Review missed rhythms</h3>
        <button className={styles.primary} onClick={()=>tryAgain(defaultSeed())}>Retry missed · No timer ({round.missed.length})</button>
        {round.review.map(({target,picked,observation})=><div key={target} className={styles.miss}>
          <b>{displayNameFor(target)}</b>
          <p>{recognition[target]?.look}</p>
          <p>Report · {observation}</p>
          <p>Your first pick was {displayNameFor(picked)}. {recognition[picked]?.look}</p>
          <button onClick={()=>study(target)}>Study {displayNameFor(target)}</button>
        </div>)}
      </>}
    </section>
  );
}

type PracticeProps = {
  level: LevelId;
  ids: readonly RhythmId[];
  paused: boolean;
  back: () => void;
  seed: number;
};

function SkillPractice({level, ids, paused, back, seed}: PracticeProps) {
  const [deck,setDeck] = useState(() => shuffle([...ids],createRng(seed)));
  const [index,setIndex] = useState(0);
  const [pass,setPass] = useState(1);
  const [missed,setMissed] = useState<RhythmId[]>([]);
  const [picked,setPicked] = useState<RhythmId>();
  const [other,setOther] = useState(false);
  const [paper,setPaper] = useState(false);
  const [frozen,setFrozen] = useState(false);
  const choices = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const done = index >= deck.length;
  const id = deck[index];
  const item = useMemo(()=>done ? undefined : practiceItem(level,id,(seed+pass*313+index)>>>0),[level,id,seed,pass,index,done]);
  useLayoutEffect(()=>{
    if(panel.current) panel.current.scrollTop=0;
    if (picked || done) heading.current?.focus({preventScroll:true});
    else choices.current?.querySelector("button")?.focus({preventScroll:true});
  },[index,pass,picked,done]);
  useEffect(()=>{
    if(paused || picked || done) return;
    const key=(e:KeyboardEvent)=>{
      if(e.repeat || e.ctrlKey || e.altKey || e.metaKey || !/^[1-4]$/.test(e.key))return;
      e.preventDefault();
      choices.current?.querySelectorAll("button")[Number(e.key)-1]?.click();
    };
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[paused,picked,done]);
  const answered = useRef(false);
  function reset() { answered.current = false; setPicked(undefined); setOther(false); setFrozen(false); }
  function answer(choice:RhythmId) {
    if(paused || answered.current || document.hidden)return;
    answered.current = true;
    setPicked(choice);
    if(choice!==id) setMissed(old=>[...old,id]);
    answerFeedback(choice===id,{inline:true});
  }
  if(!item) return (
    <section className={styles.page} aria-label="Practice results">
      <h2 tabIndex={-1} ref={heading}>{missed.length ? "Try the tricky strips again" : "Set complete"}</h2>
      <p>{deck.length-missed.length} of {deck.length} recognized on this pass. No timer or leaderboard.</p>
      <div className={styles.row}>
        <button className={styles.primary} onClick={()=>{
          setDeck(shuffle(missed.length ? missed : [...ids], createRng(seed+pass)));
          setMissed([]); setIndex(0); setPass(p=>p+1); reset();
        }}>{missed.length ? "Retry missed ("+missed.length+")" : "Shuffle again"}</button>
        <button onClick={back}>Back</button>
      </div>
      {missed.map(m=><div key={m} className={styles.miss}><b>{displayNameFor(m)}</b><p>{recognition[m]?.look}</p></div>)}
    </section>
  );
  const clue=recognition[id]!;
  const alternate=picked && picked!==id ? picked : clue.compare;
  const showing=other ? alternate : id;
  return (
    <section className={styles.play+" "+styles.coached} aria-label="Untimed rhythm practice">
      <div className={styles.skillBar}>
        <b>Practice · {index+1} / {deck.length}</b>
        <button onClick={()=>setPaper(v=>!v)} aria-pressed={paper}>{paper?"Dark":"Pink"}</button>
        <button onClick={()=>setFrozen(v=>!v)} aria-pressed={frozen}>{frozen?"Run":"Freeze"}</button>
        <button onClick={back}>Back</button>
      </div>
      <Trace key={index+"-"+(other?1:0)} rhythm={showing} paused={paused || frozen} paperOnly={paper}/>
      <div className={styles.answers+" "+styles.teaching} ref={panel} role="region" aria-label="Practice question and feedback" tabIndex={0}>
        {!picked ? <>
          <strong>Which rhythm fits this strip and report?</strong>
          <p>{item.observation}</p>
          <div ref={choices} className={styles.choices}>
            {item.choices.map((c,i)=><button key={i} aria-keyshortcuts={String(i+1)} onClick={()=>answer(c.rhythmId)}>
              <b>{i+1}</b> {c.label}
            </button>)}
          </div>
        </> : <>
          <h3 ref={heading} tabIndex={-1} role="status">
            {other ? "Comparing" : <Verdict passed={picked===id}/>} · {displayNameFor(showing)}
          </h3>
          <div className={styles.skillButtons}>
            <button className={styles.primary} onClick={()=>{reset();setIndex(index+1);}}>{index+1===deck.length?"Finish set":"Next strip"}</button>
            <button onClick={()=>{setOther(v=>!v);setFrozen(false);if(panel.current)panel.current.scrollTop=0;}}>
              {other?"Original strip":picked!==id?"See your pick":"Compare strips"}
            </button>
          </div>
          <p><b>Key clue</b> · {recognition[showing]?.look}</p>
          <p><b>Report</b> · {QUIZ_REPORTS[showing]}</p>
          {picked!==id ?
            <p><b>{other?"Original answer":"Your choice"} · {displayNameFor(other?id:picked)}</b> · {recognition[other?id:picked]?.look}</p> :
            <p><b>Distinguish from {displayNameFor(recognition[showing]!.compare)}</b> · {recognition[showing]?.contrast}</p>}
        </>}
      </div>
    </section>
  );
}
