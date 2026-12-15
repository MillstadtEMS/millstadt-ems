"use client";

import { useEffect, useReducer, useRef, useState, type KeyboardEvent } from "react";
import { bindSnowballHold } from "@/lib/seasonal/snowballHold";
import { Pause, Play, Snowflake, Trophy, X } from "lucide-react";
import {
  CREW, FLIGHT_MS, PRACTICE_HITS, ROUND_MS, initialRound, nextRoundDelay, roundReducer, wave, type Lane,
} from "@/lib/seasonal/snowballRound";
import { FieldBag, crewNames, crewRig } from "./WinterSnowballAmbush";
import styles from "./WinterSnowballGame.module.css";

const bestKey = "millstadt:snowball-best:v1";
const poses = { snow: "boo", "snow-mad": "mad", "throw-windup": "windup", "throw-release": "release" } as const;
function personalBest() {
  try {
    const score = Number(localStorage.getItem(bestKey));
    return Number.isSafeInteger(score) && score > 0 ? score : 0;
  } catch { return 0; }
}

function CrewMember({ lane, elapsed }: { lane: Lane; elapsed: number }) {
  const hit = lane.hit && elapsed >= lane.hit.at + FLIGHT_MS;
  const returning = !lane.hit && elapsed >= lane.throwAt;
  const winding = (lane.hit?.at ?? elapsed) >= lane.windupAt && !returning;
  const pose = hit ? "snow-mad" : returning ? "throw-release" : winding ? "throw-windup" : "snow";
  // Match each crew member's painted windup and release hand, including Dr. Hsu's
  // lower sidearm throw. The layout scales with the lane, even after rotation.
  const rig = crewRig(lane.person);
  const frame = rig.frames[poses[pose]];
  const position = {
    backgroundImage: `url("${frame.src}")`,
    backgroundSize: `${100 * frame.w * frame.s / rig.W}% ${100 * frame.h * frame.s / rig.H}%`,
  };
  return (
    <span aria-hidden="true" className={styles.member} data-pose={pose} style={{ aspectRatio: `${rig.W} / ${rig.H}` }}>
      <span className={styles.portrait} style={position}>
        <svg viewBox={`0 0 ${rig.W} ${rig.H}`} preserveAspectRatio="none" width="100%" height="100%">
          <g transform={`translate(${frame.x},0) scale(${frame.s})`}><FieldBag pose={frame} /></g>
        </svg>
      </span>
      {winding && !lane.hit && <span className={styles.bonus}>+10 bonus</span>}
      {lane.hit && !hit && <span className={styles.shot}><i /></span>}
      {hit && lane.hit && <>
        <span className={styles.powder} />
        <span className={styles.points}>+{lane.hit.points}</span>
      </>}
      {returning && rig.ball && <span className={styles.return}><i style={{
        left: `${100 * rig.ball[0] / rig.W}%`, top: `${100 * (rig.ball[1] - frame.y) / rig.H}%`,
      }} /></span>}
    </span>
  );
}

export default function WinterSnowballGame({ onExit }: { onExit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const [game, send] = useReducer(roundReducer, initialRound);
  const [best, setBest] = useState(personalBest);
  const [art, setArt] = useState<"loading" | "ready" | "failed">("loading");
  const { phase, mode, elapsed } = game;
  const playing = phase === "playing";
  const paused = phase === "paused";
  const practice = mode === "practice";
  const finished = phase === "finished";
  const seconds = Math.ceil((ROUND_MS - elapsed) / 1000);

  useEffect(() => {
    const element = dialog.current!;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    element.showModal();
    return () => {
      element.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (art !== "loading") return;
    // Start the clock only once every pose has loaded. The main site never needs to fetch
    // all of these drawings just to show the launch button.
    let active = true;
    const pictures = CREW.flatMap(person => Object.values(poses).map(pose => {
      const image = new Image();
      image.src = crewRig(person).frames[pose].src;
      return image.decode();
    }));
    void Promise.all(pictures).then(
      () => { if (active) setArt("ready"); },
      () => { if (active) setArt("failed"); },
    );
    return () => { active = false; };
  }, [art]);

  useEffect(() => {
    if (!playing) {
      primary.current?.focus({ preventScroll: true });
      return;
    }
    // Starting/resuming replaces the focused button. Keep keyboard shortcuts inside
    // the modal instead of leaving focus on the document body.
    dialog.current?.querySelector<HTMLButtonElement>('button[aria-keyshortcuts="1"]')?.focus({ preventScroll: true });
    const holds = [...dialog.current!.querySelectorAll<HTMLButtonElement>("button[data-snow-lane]")].map((button, index) =>
      bindSnowballHold(button, () => {
        if (button.getAttribute("aria-disabled") !== "true") send({ type: "throw", index, now: performance.now() });
      }, "round"));
    function pause() { send({ type: "pause", now: performance.now() }); }
    function visibility() { if (document.hidden) pause(); }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", pause);
    return () => {
      holds.forEach(unbind => unbind());
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", pause);
    };
  }, [playing, art]);

  useEffect(() => {
    const delay = nextRoundDelay(game);
    if (!Number.isFinite(delay)) return;
    const remaining = delay - (performance.now() - game.lastTick);
    const timer = window.setTimeout(() => send({ type: "tick", now: performance.now(), roll: Math.random() }), Math.max(0, Math.ceil(remaining)));
    return () => window.clearTimeout(timer);
  }, [game]);

  useEffect(() => {
    if (!finished || practice || game.score <= personalBest()) return;
    try { localStorage.setItem(bestKey, String(game.score)); } catch { /* Private browsing still allows replay. */ }
  }, [finished, practice, game.score]);

  function close() {
    dialog.current?.close();
    onExit();
  }
  function start(mode: "round" | "practice") {
    if (art !== "ready") return;
    if (finished && !practice) setBest(Math.max(best, game.score));
    send({ type: "start", mode, now: performance.now(), roll: Math.random() });
  }
  function toss(index: number, now: number) { send({ type: "throw", now, index }); }
  function togglePause(now: number) { send({ type: paused ? "resume" : "pause", now }); }
  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.defaultPrevented) return;
    if ((playing || paused) && event.code === "KeyP") {
      event.preventDefault();
      togglePause(performance.now());
    } else if (playing && /^[123]$/.test(event.key)) {
      event.preventDefault();
      toss(Number(event.key) - 1, performance.now());
    }
  }

  return (
    <dialog ref={dialog} className={styles.game} data-phase={phase} aria-label="Millstadt EMS snowball fight"
      onKeyDown={handleKeyDown} onCancel={event => { event.preventDefault(); close(); }}>
      <div className={styles.scene}>
        <div className={styles.snow} aria-hidden="true" />
        <div className={styles.top}>
          <span className={styles.brand}><Snowflake size={19} aria-hidden="true" /> Millstadt EMS</span>
          {playing && <button type="button" onClick={() => togglePause(performance.now())} aria-label="Pause game" aria-keyshortcuts="p"><Pause size={19} /></button>}
          <button type="button" aria-label="Close snowball fight" onClick={close}><X size={22} /></button>
        </div>
        {(playing || paused) ? <>
          <div className={styles.stats}>
            <span><small>{practice ? "Practice" : `Wave ${wave(elapsed)} of 3`}</small>
              <strong data-urgent={!practice && seconds <= 5}>{practice ? `${game.hits} / ${PRACTICE_HITS}` : `0:${String(seconds).padStart(2, "0")}`}</strong></span>
            <span><small>Score</small><strong>{game.score}</strong></span>
            <span><small>Streak</small><strong>{game.streak}</strong></span>
          </div>
          {!practice && <span className={styles.clock} aria-hidden="true"><i style={{ animationDuration: `${ROUND_MS}ms` }} /></span>}
          <div className={styles.lanes} inert={paused}>
            {game.lanes.map((lane, i) => {
              const active = lane && !lane.hit && elapsed < lane.throwAt;
              const label = active ? `Throw at ${crewNames[lane.person]} in lane ${i + 1}` : `Lane ${i + 1}, wait`;
              return <button key={i} type="button" className={styles.lane} data-snow-lane="" aria-label={label} aria-keyshortcuts={String(i + 1)}
                aria-disabled={!active} onClick={() => toss(i, performance.now())}>
                {lane && <CrewMember key={lane.person} lane={lane} elapsed={elapsed} />}
                <span className={styles.marker} aria-hidden="true">{i + 1}</span>
              </button>;
            })}
          </div>
          <div className={styles.hint}>Tap or hold a lane, or press 1, 2 or 3</div>
          <span className={styles.sr} role="status">{game.notice}</span>
        </> : <div className={styles.intro}>
          <div className={styles.copy}>
            <h2>{finished ? (practice ? "Practice complete!" : game.score > best ? "New best!" : "Time’s up!") : "Snowball fight"}</h2>
            {finished ? <>
              <p className={styles.total}>{game.score} points</p>
              <p>{game.hits} {game.hits === 1 ? "hit" : "hits"} · Best streak of {game.longest}</p>
            </> : <p>Tap the crew before they throw back. Build a streak for up to 3× points. Catch a windup for 10 extra!</p>}
            {(best > 0 || (finished && !practice && game.score > 0)) &&
              <span className={styles.best}><Trophy size={16} aria-hidden="true" /> Best round · {Math.max(best, finished && !practice ? game.score : 0)}</span>}
            {art === "failed" ? <>
              <p role="alert">The crew pictures couldn’t load.</p>
              <button type="button" className={styles.action} onClick={() => setArt("loading")}>Try again</button>
            </> : <>
              <button type="button" ref={primary} className={styles.action} onClick={() => start("round")} disabled={art !== "ready"}>
                <Play size={18} fill="currentColor" aria-hidden="true" />
                {art === "loading" ? "Getting ready…" : finished ? "Play again · 30s" : "Play · 30 seconds"}
              </button>
              <button type="button" className={styles.alternate} onClick={() => start("practice")} disabled={art !== "ready"}>Practice · No timer</button>
            </>}
          </div>
          <div className={styles.cast} aria-hidden="true">
            <span><svg width="100%" height="100%" viewBox="0 0 626 560" preserveAspectRatio="xMidYMax meet">
              <FieldBag pose={crewRig("braeden").frames.boo} />
            </svg></span><span /><span />
          </div>
        </div>}
        <div className={styles.bank} aria-hidden="true" />
        {paused && <div className={styles.pause}>
          <h2>Time out</h2>
          <button type="button" ref={primary} className={styles.action} onClick={() => togglePause(performance.now())}>Resume game</button>
          <button type="button" className={styles.alternate} onClick={close}>Exit game</button>
        </div>}
      </div>
    </dialog>
  );
}
