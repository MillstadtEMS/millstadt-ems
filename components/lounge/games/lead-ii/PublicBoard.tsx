"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Trophy } from "lucide-react";
import { decodeBoard, publicNames, publicResult, topCount, type PublicEntry as Entry } from "@/lib/lounge/games/lead-ii/scoring/publicBoard";
import type { ScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";
import panel from "./Panel.module.css";
import styles from "./PublicBoard.module.css";

const endpoint = "/api/games/lead-ii/leaderboard";
const preference = "lead-ii.public.nickname.v1";
const labels: Record<ScoreLevel, string> = {
  call: "Run a Call", shift: "Shift", beginner: "Beginner", intermediate: "Intermediate", expert: "Expert",
};
type Receipt = { scores: Entry[]; rank: number | null; name: string; best: number };

function Rankings({ scores, level, own }: { scores: Entry[]; level: ScoreLevel; own?: string }) {
  return <section className={styles.rankings} aria-label={labels[level] + " public scores"}>
    <h2><Trophy aria-hidden size={20}/>{labels[level]} · Top {topCount}</h2>
    {!scores.length ? <p role="status">No scores here yet. You could be first!</p> :
      <ol>{scores.map(({ name, score }, index) => (
        <li key={name}>
          <span>{index + 1}</span>
          <b>{name}{own === name && " (you)"}</b>
          <strong>{score.toLocaleString("en-US")} pts</strong>
        </li>
      ))}</ol>}
  </section>;
}

function ScoresFor({ level }: { level: ScoreLevel }) {
  const [scores, setScores] = useState<Entry[] | "error">();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void fetch(endpoint + "?level=" + level, { cache: "no-store", signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!signal.aborted) setScores(decodeBoard(result?.scores, level));
      })
      .catch(() => { if (!signal.aborted) setScores("error"); });
    return () => controller.abort();
  }, [level, attempt]);

  if (scores === "error") return <div className={styles.actions}>
    <span role="alert">Couldn’t load scores.</span>
    <button type="button" onClick={() => { setScores(undefined); retry(n => n + 1); }}>Try again</button>
  </div>;
  if (!scores) return <p role="status">Loading {labels[level]} scores…</p>;
  return <Rankings level={level} scores={scores}/>;
}

export function PublicBoard() {
  const [level, setLevel] = useState<ScoreLevel>("call");
  return <main className={panel.scroll}>
    <div className={styles.board}>
      <div>
        <p className={panel.kicker}>Lead II · Public scores</p>
        <h1 data-focus tabIndex={-1}>Leaderboards</h1>
      </div>
      <div role="group" aria-label="Choose a leaderboard" className={styles.actions}>
        {(Object.keys(labels) as ScoreLevel[]).map(id => (
          <button type="button" key={id} aria-pressed={level === id} onClick={() => setLevel(id)}>{labels[id]}</button>
        ))}
      </div>
      <ScoresFor key={level} level={level}/>
      <p className={styles.note}>Sharing is optional. Win a call, clear a case on Shift or score points on a timed quiz to join the board.</p>
    </div>
  </main>;
}

export function ShareScore({ summary }: { summary: unknown }) {
  // Use the same eligibility check as the API before offering the picker.
  // Posting still requires the actual selected nickname and a button press.
  const eligible = publicResult({ alias: publicNames[0], summary });
  const selectId = useId();
  const [alias, choose] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt>();
  const pending = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(preference);
      if (saved && publicNames.some(name => name === saved)) choose(saved);
    } catch { /* Browser storage is optional. */ }
  }, []);

  if (!eligible) return null;
  const { level } = eligible;
  async function share() {
    if (pending.current || receipt || !publicResult({ alias, summary })) return;
    pending.current = true;
    setPosting(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alias, summary }),
      });
      if (response.status === 429) return setError("Too many posts. Please wait a moment and try again.");
      if (response.status === 409) return setError("The leaderboard is busy. Try again in a few seconds.");
      if (response.status === 503) return setError("Public scores are unavailable here. You can keep playing.");
      if (!response.ok) throw new Error();
      const data: Receipt = await response.json();
      const scores = decodeBoard(data.scores, level);
      const [entry] = decodeBoard([{ name: data.name, score: data.best }], level);
      if (data.rank !== null && (!Number.isInteger(data.rank) || scores[data.rank - 1]?.name !== entry.name)) throw new Error();
      setReceipt({ ...data, scores });
    } catch {
      setError("Couldn’t confirm your score. Try again later.");
    } finally {
      pending.current = false;
      setPosting(false);
    }
  }

  return <section className={styles.share} aria-label="Public leaderboard">
    {receipt ? <>
      <p role="status"><b>{receipt.name}</b> · {receipt.rank == null ? "Outside the top " + topCount : "Rank " + receipt.rank} · {receipt.best.toLocaleString("en-US")} pts</p>
      <details>
        <summary>View {labels[level]} scores</summary>
        <Rankings level={level} scores={receipt.scores} own={receipt.name}/>
      </details>
    </> : <>
      <label htmlFor={selectId}>Public nickname · Optional</label>
      <p className={styles.note}>Posting makes your score and numbered nickname visible on the public leaderboard.</p>
      <div className={styles.actions}>
        <select id={selectId} value={alias} disabled={posting}
          onChange={event => {
            const name = event.target.value;
            choose(name);
            setError("");
            try { localStorage.setItem(preference, name); } catch { /* Keep the current selection. */ }
          }}>
          <option value="">Choose a nickname</option>
          {publicNames.map(name => <option value={name} key={name}>{name}</option>)}
        </select>
        <button type="button" disabled={!alias || posting} onClick={share}>
          {posting ? "Posting…" : "Post score"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </>}
  </section>;
}
