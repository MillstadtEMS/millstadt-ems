"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ArrowRight, Lightbulb, Play, Undo2 } from "lucide-react";
import { Arrow, MazeBoard, Pad, location } from "./MazeBoard";
import { makeBoard, courses, routeHint, shortest, step, type Direction } from "./MazeMaps";
import s from "./Maze.module.css";

export default function RescueCode({ onWin }: { onWin: () => void }) {
  const [level, setLevel] = useState(0);
  const [board, setBoard] = useState(() => makeBoard(courses[0]));
  const [plan, setPlan] = useState<Direction[]>([]);
  const [driving, setDriving] = useState<number | null>(null);
  const [parked, setParked] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [hint, setHint] = useState(false);
  const slots = shortest(board,board.start).length;
  const path = [board.start];
  for (const arrow of plan) path.push(step(board,path[path.length - 1],arrow)!);
  const end = path[path.length - 1];
  const pos = driving !== null ? path[driving] : parked ? end : board.start;
  const full = plan.length === slots;
  const ready = end === board.goal;
  const won = parked && ready;
  const final = level === courses.length - 1;
  const tip = routeHint(board,path,slots);

  function edit(newPlan: Direction[]) {
    setPlan(newPlan);
    setHint(false);
    setBlocked(false);
    setParked(false);
  }

  function add(d: Direction) {
    if (driving !== null || won || full) return;
    if (step(board,end,d) === null) {
      setBlocked(true);
      return;
    }
    edit([...plan,d]);
  }

  const tick = useEffectEvent(() => {
    if (driving === null) return;
    if (driving < plan.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDriving(driving + 1);
      return;
    }
    setDriving(null);
    setParked(true);
    if (ready && final) onWin();
  });
  useEffect(() => {
    if (driving === null) return;
    const timer = window.setTimeout(tick, driving === 0 ? 120 : 390);
    return () => window.clearTimeout(timer);
  }, [driving]);

  function nextCourse() {
    setBoard(makeBoard(courses[level + 1], Math.random() < .5));
    setLevel(level + 1);
    edit([]);
  }

  const message = won ? "3935 made it!" : driving !== null ? "Watch 3935 go!"
    : ready ? "Ready! Tap Go!" : blocked ? "That way is blocked. Try another arrow."
    : hint && tip.undo ? `Undo ${tip.undo === 1 ? "one arrow" : tip.undo + " arrows"} first.`
    : hint ? `Add an arrow pointing ${tip.next}.`
    : full ? "Out of arrows! Tap Undo to change the path."
    : parked ? "Almost! Add arrows or tap Undo."
    : "Add arrows to reach the flag. Then tap Go!";
  return (
    <div className={s.game}>
      <div className={s.layout}>
        <div className={s.intro}>
          <strong>Trip {level + 1} of {courses.length}</strong>
          <p role="status" aria-atomic="true">{message}
            <span className="sr-only"> Planned stop at {location(board,end)}. {plan.length} of {slots} arrows.</span>
          </p>
        </div>
        <MazeBoard key={level} board={board} pos={pos} path={path} won={won} />
        <div className={s.controls}>
          <div className={s.plan} role="img" aria-label={`Your plan: ${plan.join(", ") || "empty"}`}
            style={{ gridTemplateColumns: `repeat(${slots > 6 ? 5 : slots},1fr)` }}>
            {Array.from({length: slots}, (_, i) => (
              <span key={i} data-filled={!!plan[i]} data-running={driving === i + 1}>
                {plan[i] ? <Arrow direction={plan[i]} /> : i + 1}
              </span>
            ))}
          </div>
          {won ? !final && <button type="button" className={s.go} onClick={nextCourse}>Next trip <ArrowRight aria-hidden /></button> : <>
            <Pad move={add} locked={full || driving !== null} hint={hint && !tip.undo ? tip.next : undefined} code />
            <div className={s.actions}>
              <button type="button" className={s.undo} disabled={!plan.length || driving !== null}
                data-hint={hint && tip.undo > 0} onClick={() => edit(plan.slice(0,-1))}><Undo2 size={19} aria-hidden /> Undo</button>
              <button type="button" className={s.hint} disabled={driving !== null || ready}
                onClick={() => {setHint(true);setBlocked(false);}}><Lightbulb size={19} aria-hidden /> Hint</button>
              <button type="button" className={s.go} disabled={!plan.length || driving !== null}
                onClick={() => {setHint(false);setBlocked(false);setParked(false);setDriving(0);}}><Play size={18} fill="currentColor" aria-hidden /> Go!</button>
            </div>
          </>}
        </div>
      </div>
    </div>
  );
}
