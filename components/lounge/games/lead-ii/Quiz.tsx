"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { RHYTHM_BY_ID } from "@/lib/lounge/games/lead-ii/ecg/rhythmCatalog";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";
import { ECG_GRID_STANDARD as grid } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import { LEVEL_LABEL, rhythmsForLevel, type LevelId } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import { displayNameFor } from "@/lib/lounge/games/lead-ii/levels/rhythmDisplay";
import { defaultSeed } from "@/lib/lounge/games/lead-ii/quiz/rng";
import { startRound, tickRound, selectAnswer, quizSummary, ROUND_SECONDS, type Round } from "@/lib/lounge/games/lead-ii/quiz/round";
import { createPatient } from "@/lib/lounge/games/lead-ii/patient";
import { ding, buzzer, cancelSound } from "./MonitorAudio";
import Sweep, { type SweepHandle } from "./Sweep";
import styles from "./Study.module.css";

type QuizProps = { playerName: string; initialLevel?: LevelId; paused: boolean; onExit: () => void };
type Session = { mode: "learn"; level: LevelId; rhythm: RhythmId } | { mode: "timed"; level: LevelId; seed: number };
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

export default function Quiz({ initialLevel, playerName, paused, onExit }: QuizProps) {
  const [learn, setLearn] = useState(false);
  const [session, setSession] = useState<Session>();
  const [records, setRecords] = useState<History>({});
  const storageKey = "lead-ii.quiz.v1." + playerName;
  useEffect(() => { if (!session) setRecords(readBest(storageKey)); }, [storageKey, session]);
  const back = () => setSession(undefined);
  const practice = (level: LevelId, rhythm = rhythmsForLevel(level)[0]) => setSession({ mode: "learn", level, rhythm });
  const play = (level: LevelId) => setSession({ mode: "timed", level, seed: defaultSeed() });

  if (session?.mode === "learn") return <Learn {...session} paused={paused} back={back} />;
  if (session?.mode === "timed") return (
    <Timed key={session.seed} {...session} paused={paused} back={back} storageKey={storageKey}
      replay={() => play(session.level)} review={(id) => practice(session.level, id)} />
  );

  return (
    <section className={styles.page} aria-label="Rhythm quiz">
      <div className={styles.row}>
        <h2>Rhythm quiz</h2>
        <button onClick={onExit}>All modes</button>
      </div>
      <div className={styles.toggle}>
        <button aria-pressed={!learn} onClick={() => setLearn(false)}>Timed</button>
        <button aria-pressed={learn} onClick={() => setLearn(true)}>Learn</button>
      </div>
      <p>{learn ? "Pick a rhythm to study at your own pace." : "Choose a level to start. Fast first attempts and streaks earn bonus points."}</p>
      <div className={styles.levels}>
        {levels.map(level => (
          <button key={level} className={level === initialLevel ? styles.suggested : undefined}
            onClick={() => learn ? practice(level) : play(level)}>
            <b>{LEVEL_LABEL[level]}</b>
            <span>{rhythmsForLevel(level).length} rhythms{!learn && " · " + ROUND_SECONDS[level] + " s"}</span>
            {!learn && records[level] && <small>Device best {records[level].score} · streak {records[level].bestStreak}</small>}
          </button>
        ))}
      </div>
    </section>
  );
}

function Trace({ rhythm, paused }: { rhythm: RhythmId; paused: boolean }) {
  const scope = useRef<SweepHandle>(null);
  const elapsed = useRef(0);
  const [hr, setHr] = useState<number | null>(null);
  useEffect(() => {
    if (paused) return;
    const patient = createPatient(1, undefined, rhythm);
    let frame = 0;
    let prior = performance.now();
    let displayed: number | null = null;
    function draw(now: number) {
      elapsed.current += Math.max(0, now - prior) / 1000;
      prior = now;
      patient.time = 12 + elapsed.current;
      const measured = scope.current?.frame(patient, {
        lead: "II", gain: grid.voltageGainMmPerMv, frozen: false,
      }) ?? null;
      if (measured !== displayed) {
        displayed = measured;
        setHr(measured);
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); cancelSound("beat"); };
  }, [rhythm, paused]);
  return (
    <div className={styles.trace}>
      <div className={styles.scope}><Sweep ref={scope} mode="ecg" /></div>
      <div className={styles.scale}>
        <span>Heart rate</span>
        <b>{hr || "—"} bpm</b>
      </div>
    </div>
  );
}

function Learn({ level, rhythm, paused, back }: { level: LevelId; rhythm: RhythmId; paused: boolean; back: () => void }) {
  const pool = rhythmsForLevel(level);
  const [index, setIndex] = useState(pool.indexOf(rhythm));
  const active = pool[index];
  return (
    <section className={styles.play} aria-label="Learn a rhythm">
      <div className={styles.row}>
        <h2>Learn · {LEVEL_LABEL[level]}</h2>
        <button onClick={back}>Levels</button>
      </div>
      <Trace key={index} rhythm={active} paused={paused} />
      <div className={styles.learn}>
        <select value={index} aria-label="Rhythm" onChange={e => setIndex(Number(e.target.value))}>
          {pool.map((id, i) => <option key={id} value={i}>{displayNameFor(id)}</option>)}
        </select>
        <p role="status">{RHYTHM_BY_ID.get(active)?.description}</p>
        <small>These are simulated examples. Assess pulse and stability independently.</small>
        <div className={styles.row}>
          <button onClick={() => setIndex((index + pool.length - 1) % pool.length)}>Previous</button>
          <span>{index + 1} / {pool.length}</span>
          <button onClick={() => setIndex((index + 1) % pool.length)}>Next</button>
        </div>
      </div>
    </section>
  );
}

type TimedProps = {
  level: LevelId; seed: number; paused: boolean; storageKey: string; back: () => void;
  replay: () => void; review: (id: RhythmId) => void;
};

function Timed({ level, seed, paused, ...actions }: TimedProps) {
  const [round, setRound] = useState(() => startRound(level, seed));
  const clock = useRef(0);
  const origin = useRef(0);
  const buttons = useRef<HTMLDivElement>(null);
  const done = round.secondsLeft === 0;

  useEffect(() => {
    if (paused || done) return;
    origin.current = performance.now() - clock.current;
    function tick() {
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
    if (paused) return;
    const id = round.choices[Number(event.currentTarget.value)].rhythmId;
    const next = selectAnswer(round, performance.now() - origin.current, id);
    if (next === round) return;
    if (next.correct > round.correct) ding();
    else buzzer();
    setRound(next);
  }

  if (done) return <Result round={round} {...actions} />;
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
      <div className={styles.answers}>
        <strong role="status">{round.feedback || "Identify the rhythm"}</strong>
        <div className={styles.choices} ref={buttons}>
          {round.choices.map((choice, i) => {
            const locked = round.locked.includes(choice.rhythmId);
            return (
              <button key={i} aria-disabled={paused || locked || !!round.advanceAt}
                value={i} onClick={pick} aria-keyshortcuts={String(i + 1)}>
                <b>{locked ? "×" : i + 1}</b>
                {locked && <span>Missed · </span>}{choice.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Result({ round, storageKey, back, replay, review }: Pick<TimedProps, "storageKey" | "back" | "replay" | "review"> & { round: Round }) {
  const submitted = useRef(false);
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
    void fetch("/api/lounge/games/lead-ii/score", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(summary),
    }).then(async response => {
      const saved = response.ok && (await response.json()).ok;
      setMessage(saved ? "Score saved to the lounge." : "Score could not be saved to the lounge.");
    }).catch(() => setMessage("Score could not be saved to the lounge."));
  }, [round, storageKey]);

  return (
    <section className={styles.page} aria-label="Quiz results">
      <h2>{LEVEL_LABEL[round.level]} · {round.score} points</h2>
      <p>{round.correct} correct · {round.wrong} missed attempts · best streak {round.bestStreak}</p>
      <small role="status">{message}</small>
      <div className={styles.row}>
        <button className={styles.primary} onClick={replay}>Play again</button>
        <button onClick={back}>Levels</button>
      </div>
      {round.missed.length > 0 && <>
        <h3>Review missed rhythms</h3>
        <div className={styles.choices}>
          {round.missed.map(id => <button key={id} onClick={() => review(id)}>{displayNameFor(id)}</button>)}
        </div>
      </>}
    </section>
  );
}
