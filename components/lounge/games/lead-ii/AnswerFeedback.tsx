"use client";

import { Check, X } from "lucide-react";
import { useLayoutEffect, useState, type ReactNode } from "react";
import { answerCue, stopAnswerCue } from "./MonitorAudio";
import s from "./AnswerFeedback.module.css";

type Result = { passed:boolean; inline:boolean };
let display: ((result:Result)=>void) | undefined;

/** Call synchronously from a committed answer, never from render or an effect.
 * inline means the station already announces its own verdict. */
export function answerFeedback(passed:boolean, {inline=false}={}) {
  if (!display || document.hidden) return;
  display({passed,inline});
}

export function Verdict({passed,children}:{passed:boolean;children?:ReactNode}) {
  const Icon = passed ? Check : X;
  return <span className={s.verdict} data-grade={passed?"pass":"miss"}>
    <Icon size="1em" strokeWidth={3} aria-hidden/>{children ?? (passed?"Correct":"Review")}
  </span>;
}

export function choiceFeedback(passed?:boolean) {
  return passed === undefined ? undefined : passed ? s.hit : s.miss;
}

/** One subscription for the mounted, unpaused Lead II header. Absence of a
 * subscriber makes stale calls harmless, including during route teardown. */
export function receiveAnswers(show:(result:Result)=>void) {
  let accepting = true;
  const receive = (result:Result) => {
    if (!accepting) return;
    // Nested listeners on the same activation must not play a second cue.
    // A later, distinct quiz pick can immediately replace the previous sound.
    accepting = false;
    queueMicrotask(()=>{ accepting = true; });
    show(result);
    answerCue(result.passed);
  };
  display = receive;
  return () => {
    if (display !== receive) return;
    display = undefined;
    stopAnswerCue();
  };
}

export default function AnswerFeedback({paused}:{paused:boolean}) {
  return <strong className={s.brand}>Lead II <small>by Ten Eight</small>{!paused && <Indicator/>}</strong>;
}

function Indicator() {
  const [result,set] = useState<Result>();
  useLayoutEffect(()=>{
    let timer:number|undefined;
    const release = receiveAnswers(next=>{
      set(next);
      window.clearTimeout(timer);
      timer = window.setTimeout(()=>set(undefined),next.inline?650:1600);
    });
    return () => { window.clearTimeout(timer); release(); };
  },[]);
  // Inline answers keep their own wording, icon and accessible status. The
  // header accent never covers the tracing or resizes the controls.
  return <>
    {result?.inline && <i className={s.accent} data-tone={result.passed?"pass":"miss"} aria-hidden/>}
    <output className={s.notice}>{result&&!result.inline&&<Verdict passed={result.passed}/>}</output>
  </>;
}
