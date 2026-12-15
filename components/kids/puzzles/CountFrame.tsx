import { ArrowRight, Check, Lightbulb, Undo2 } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import s from "./Count.module.css";

export function CountFrame({ index, total, title, message, success, next, undo, hint, children }: {
  index: number;
  total: number;
  title: ReactNode;
  message: string;
  success: boolean;
  next: () => void;
  undo?: () => void;
  hint: () => void;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const last = index === total - 1;

  useEffect(() => {
    if (success) (last ? result : nextButton).current?.focus({ preventScroll: true });
    else if (index > 0) heading.current?.focus({ preventScroll: true });
  }, [index, success, last]);

  return (
    <div className={s.game}>
      <div className={s.row}>
        <span className={s.round}>Round {index + 1} of {total}</span>
        {!success && <>
          <button type="button" className={s.undo} onClick={undo} disabled={!undo}><Undo2 aria-hidden size={18}/>Undo</button>
          <button type="button" className={s.hint} onClick={hint}><Lightbulb aria-hidden size={18}/>Hint</button>
        </>}
      </div>
      <h3 ref={heading} className={s.title} tabIndex={-1}>{title}</h3>
      <div className={s.feedback} ref={result} tabIndex={-1} data-won={success} role="status">
        {success && <Check size={22} strokeWidth={3} aria-hidden />}{message}
      </div>
      {children}
      {success && !last && (
        <button ref={nextButton} type="button" className={s.next} onClick={next}>
          Next round <ArrowRight aria-hidden size={23} />
        </button>
      )}
    </div>
  );
}
