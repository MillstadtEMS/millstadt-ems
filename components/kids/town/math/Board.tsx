import { useEffect, useRef, useState, type ReactNode } from "react";
import PlayFrame from "../PlayFrame";
import { numberChoices } from "./levels";
import s from "./Math.module.css";

export type GameProps = {
  index: number;
  onNext: () => void;
  onWin: () => void;
};

export function Board({ index, onNext, onWin, children, ...frame }: GameProps & {
  task: string;
  message: string;
  solved: boolean;
  onHint: () => void;
  onUndo?: () => void;
  children: ReactNode;
}) {
  // The controls are remounted on each round. Keep keyboard focus in the game.
  const board = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (index > 0) board.current?.focus({ preventScroll: true });
  }, [index]);
  return (
    <PlayFrame round={index + 1} total={5} onNext={onNext} onWin={onWin} {...frame}>
      <div ref={board} className={s.board} role="group" aria-label={frame.task} tabIndex={-1}>{children}</div>
    </PlayFrame>
  );
}

export function useTurns<T>(initial: T) {
  const [history, setHistory] = useState([initial]);
  const [hint, setHint] = useState(false);
  const [notice, setNotice] = useState("");
  function update(next: T[]) {
    setHistory(next);
    setHint(false);
    setNotice("");
  }
  return {
    value: history[history.length - 1],
    previous: history[history.length - 2],
    hint,
    notice,
    warn: setNotice,
    move: (next: T) => update([...history, next]),
    onHint: () => { setHint(true); setNotice(""); },
    onUndo: history.length > 1 ? () => update(history.slice(0, -1)) : undefined,
  };
}

export function PickTotal({ answer, pick, solved, hint }: {
  answer: number; pick: (n: number) => void; solved: boolean; hint: boolean;
}) {
  const [choices] = useState(() => numberChoices(answer));
  return (
    <div role="group" aria-label="Pick a number" className={s.numbers}>
      {choices.map(n => (
        <button key={n} type="button" disabled={solved} onClick={() => pick(n)}
          data-glow={(hint || solved) && n === answer}>{n}</button>
      ))}
    </div>
  );
}

export function range(n: number) {
  return Array.from({ length: n }, (_, i) => i);
}
