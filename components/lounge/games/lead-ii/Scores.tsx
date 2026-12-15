import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import type { ScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";
import type { GameScoreRow } from "@/lib/lounge/games/scores";
import s from "./Panel.module.css";
import m from "./Missions.module.css";

const labels: Record<ScoreLevel, string> = {
  call: "Run a Call", shift: "Shift", beginner: "Beginner", intermediate: "Intermediate", expert: "Expert",
};
type Board = { scores: GameScoreRow[]; myBest: number };

export default function Scores({ playerKey }: { playerKey: string }) {
  const [level, choose] = useState<ScoreLevel>("call");
  const [board, update] = useState<Board | "error">();
  useEffect(() => {
    const request = new AbortController();
    void fetch("/api/lounge/games/lead-ii/leaderboard?level=" + level, {
      signal: request.signal, cache: "no-store",
    }).then(async response => {
      if (!response.ok) throw new Error();
      const result: Board = await response.json();
      if (!request.signal.aborted) update(result);
    }).catch(() => { if (!request.signal.aborted) update("error"); });
    return () => request.abort();
  }, [level]);

  return <main className={s.scroll}><div className={m.home}>
    <div className={m.welcome}>
      <div><p className={s.kicker}>Millstadt EMS · Staff lounge</p>
        <h1 data-focus tabIndex={-1}>Leaderboards</h1></div>
      {board && board !== "error" && <strong className={m.summary}>
        <Trophy size={20}/> My best · {board.myBest} pts
      </strong>}
    </div>
    <div className={s.row}>
      {(Object.keys(labels) as ScoreLevel[]).map(id => <button key={id} aria-pressed={id === level}
        onClick={() => { if (id !== level) { update(undefined); choose(id); } }}>{labels[id]}</button>)}
    </div>
    <section className={m.board} aria-label={labels[level] + " rankings"}>
      <h2>{labels[level]} · Top 25</h2>
      {!board ? <p role="status">Loading scores…</p> : board === "error" ?
        <p role="alert">Scores unavailable. Check your lounge session and try again.</p> :
        !board.scores.length ? <p role="status">No scores yet for {labels[level]}.</p> :
        <ol>{board.scores.map((entry, i) => <li key={entry.id}>
          <span>{i + 1}</span>
          <b>{entry.player.firstName} {entry.player.lastName}{entry.player.id === playerKey && " (you)"}</b>
          {level === "shift" && <small>{Number(entry.details.calls)} cleared</small>}
          <strong>{entry.score} pts</strong>
        </li>)}</ol>}
    </section>
    <p className={m.note}>Each player appears once per board. A Shift posts after the first missed objective. Guided calls and practice stay off the boards.</p>
  </div></main>;
}
