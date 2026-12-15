"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowRight, Lightbulb, Undo2 } from "lucide-react";
import Listen from "../Listen";
import s from "./PlayFrame.module.css";

type Props = {
  round: number;
  total: number;
  task: string;
  message?: string;
  narration?: string;
  solved: boolean;
  onWin: () => void;
  onNext: () => void;
  onHint?: () => void;
  onUndo?: () => void;
  children: ReactNode;
};

export default function PlayFrame({round,total,task,message,narration,solved,onWin,onNext,onHint,onUndo,children}: Props) {
  const won = useRef(false);
  const next = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  const previous = useRef(1);

  useEffect(() => {
    if (round !== previous.current) {
      previous.current = round;
      title.current?.focus({preventScroll:true});
    }
    if (!solved) return;
    if (round < total) {
      next.current?.focus({preventScroll:true});
    } else if (!won.current) {
      won.current = true;
      onWin();
    }
  }, [onWin, round, solved, total]);

  return (
    <div className={s.frame}>
      <div className={s.progress}>
        <b>Round {round} of {total}</b>
        <div aria-hidden>{Array.from({length: total}, (_, i) => <i key={i} data-done={i < round - Number(!solved)} />)}</div>
        <Listen text={narration ?? task + " " + (message ?? "")} className={s.listen} />
      </div>
      <p tabIndex={-1} ref={title} className={s.task}>{task}</p>
      <div className={s.play}>{children}</div>
      <div className={s.help} data-solved={solved}>
        <p role="status" aria-atomic="true">{message || (solved ? "You did it!" : "")}</p>
        <div className={s.actions}>
          {!solved && onUndo && <button type="button" onClick={onUndo}><Undo2 size={18} aria-hidden />Undo</button>}
          {!solved && onHint && <button type="button" onClick={onHint}><Lightbulb size={18} aria-hidden fill="#ffda39" />Hint</button>}
          {solved && round < total && <button type="button" ref={next} className={s.next} onClick={onNext}>Next <ArrowRight size={21} aria-hidden /></button>}
        </div>
      </div>
    </div>
  );
}
