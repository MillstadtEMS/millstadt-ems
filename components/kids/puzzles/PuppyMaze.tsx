"use client";

import { useState } from "react";
import { ArrowRight, Lightbulb } from "lucide-react";
import { MazeBoard, Pad, location } from "./MazeBoard";
import { makeBoard, mazes, shortest, step, type Direction } from "./MazeMaps";
import s from "./Maze.module.css";

export default function PuppyMaze({ onWin }: { onWin: () => void }) {
  const [level, setLevel] = useState(0);
  const [board, setBoard] = useState(() => makeBoard(mazes[0]));
  const [path, setPath] = useState([board.start]);
  const [hint, setHint] = useState<Direction>();
  const [blocked, setBlocked] = useState(false);
  const pos = path[path.length - 1];
  const won = pos === board.goal;
  const final = level === mazes.length - 1;

  function move(d: Direction) {
    if (won) return;
    const next = step(board, pos, d);
    setBlocked(next === null);
    if (next === null) return;
    setHint(undefined);
    // Backtracking erases paw prints. Even many detours keep the trail short.
    const previous = path.indexOf(next);
    setPath(previous === -1 ? [...path, next] : path.slice(0, previous + 1));
    if (next === board.goal && final) onWin();
  }

  function nextMaze() {
    const map = makeBoard(mazes[level + 1], Math.random() < .5);
    setBoard(map);
    setPath([map.start]);
    setLevel(level + 1);
  }

  return (
    <div className={s.game}>
      <div className={s.layout}>
        <div className={s.intro}>
          <strong>Maze {level + 1} of {mazes.length}</strong>
          <p role="status" aria-atomic="true">
            {won ? "Patch is home!" : blocked ? "Oops! Try an open path." : hint ? `Go ${hint} on the yellow path!` : "Tap an arrow to get Patch home after his EMS shift!"}
            <span className="sr-only"> Patch is at {location(board,pos)}.</span>
          </p>
        </div>
        <MazeBoard key={level} board={board} pos={pos} path={path} hint={hint} onWalk={move} won={won} />
        <div className={s.controls}>
          {won ? !final && <button type="button" className={s.go} onClick={nextMaze}>Next maze <ArrowRight aria-hidden /></button> : <>
            <Pad move={move} locked={false} hint={hint} />
            <button type="button" className={s.hint} onClick={() => {
              setBlocked(false);
              setHint(shortest(board,pos)[0]);
            }}><Lightbulb size={20} aria-hidden /> Hint</button>
          </>}
        </div>
      </div>
    </div>
  );
}
