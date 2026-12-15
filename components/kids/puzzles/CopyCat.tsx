"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, Play, RotateCcw } from "lucide-react";
import { shuffle } from "@/lib/kids/play";
import Pet from "./OddPets";
import s from "./Odd.module.css";

const pads = [
  { name: "Star", path: "M50 5 64 32 95 37 73 59 78 90 50 76 22 90 27 59 5 37 36 32Z", color: "#ffcf2b" },
  { name: "Heart", path: "M50 89C39 80 6 59 6 34C6 9 36 4 50 24C64 4 94 9 94 34C94 59 61 80 50 89Z", color: "#ff6e8c" },
  { name: "Cloud", path: "M25 80C1 80 1 44 19 43C18 24 42 12 58 25C74 20 86 32 83 45C99 48 100 80 77 80Z", color: "#67cfff" },
  { name: "Leaf", path: "M22 74Q-4 32 51 22Q76 18 82 8C100 45 81 99 29 80L13 93Q7 95 7 88Z", color: "#65d898" },
];

function patternSet() {
  const [a,b,c,d] = shuffle(pads);
  const [p,q,r] = shuffle(pads);
  const [w,x,y,z] = shuffle(pads);
  return [[a,b], [c,d], [p,q,p], [q,r,p], [w,x,y,z]];
}

type Phase = "ready" | "show" | "copy" | "won";

export default function CopyCat({ onWin }: { onWin: () => void }) {
  const [patterns, setPatterns] = useState<ReturnType<typeof patternSet>>([]);
  const [level, setLevel] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const [slow, setSlow] = useState(false);
  const [hint, setHint] = useState(false);
  const [miss, setMiss] = useState(false);
  const first = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const sequence = patterns[level];
  const last = level === patterns.length - 1;
  const won = phase === "won";
  const watching = phase === "show";
  const playing = phase === "copy";

  useEffect(() => { setPatterns(patternSet()); }, []);
  // Advance only the demonstration. Children can play at their own pace.
  useEffect(() => {
    if (!watching) return;
    const timer = window.setTimeout(() => {
      if (step + 1 < sequence.length) {
        setStep(step + 1);
      } else {
        setStep(0);
        setPhase("copy");
      }
    }, slow ? 1850 : 1100);
    return () => window.clearTimeout(timer);
  }, [watching, sequence, slow, step]);

  useEffect(() => {
    if (playing) first.current?.focus({ preventScroll: true });
    if (won) next.current?.focus();
  }, [playing, won]);

  function show(round: number, slower = false) {
    setLevel(round);
    setStep(0);
    setSlow(slower);
    setMiss(false);
    setHint(false);
    setPhase("show");
  }

  function tap(pad: typeof pads[number]) {
    if (!playing) return;
    if (pad !== sequence[step]) {
      setMiss(true);
      setHint(true);
      return;
    }
    setStep(step + 1);
    setMiss(false);
    if (step + 1 === sequence.length) {
      setPhase("won");
      if (last) onWin();
    }
  }

  if (!sequence) return <div role="status">Kitten is getting ready…</div>;
  const message = won ? "You copied the whole pattern!" :
    watching ? `Watch! ${step + 1} of ${sequence.length}. ${sequence[step].name}!` :
    !playing ? "Watch the EMS kitten, then copy the taps." :
    hint ? (miss ? "Try again. " : "") + "Tap the " + sequence[step].name.toLowerCase() + "." :
    step ? `Yes! What’s next? ${step} of ${sequence.length} done.` : "Your turn! Tap in the same order.";

  return (
    <div className={s.game}>
      <div className={s.bar}>
        <strong>Round {level + 1} of {patterns.length}</strong>
        {won && !last && <button ref={next} type="button" className={s.action} onClick={() => show(level+1)}>
          Next round <ArrowRight aria-hidden size={18}/>
        </button>}
        {playing && <button type="button" className={s.action} onClick={() => { setMiss(false); setHint(!hint); }} aria-pressed={hint}>
          <Lightbulb aria-hidden size={18}/>{hint ? "Hide hint" : "Hint"}
        </button>}
      </div>
      <div className={s.clue} role="status" aria-atomic="true" data-win={won}><Pet look="cat"/>{message}</div>
      <div className={s.steps} role="group" aria-label="Pattern">
        {sequence.map(({name, path, color}, i) => {
          const shown = won || (watching ? i <= step : i < step || (hint && i === step));
          return (
            <span key={i} data-active={i === step && !won} role="img" aria-label={`Step ${i+1}, ${shown ? name : "hidden"}`}>
              {shown ? <svg viewBox="0 0 100 100" aria-hidden><path d={path} fill={color} stroke="currentColor" strokeWidth="6" strokeLinejoin="round"/></svg> : i + 1}
              {!watching && i < step && <Check className={s.check} aria-hidden strokeWidth={4}/>}
            </span>
          );
        })}
      </div>
      <div className={s.pads} role="group" aria-label="Kitten’s buttons">
        {pads.map(({name, path, color}, i) => {
          const lit = (watching || (playing && hint)) && pads[i] === sequence[step];
          return (
            <button type="button" key={name} ref={i === 0 ? first : undefined}
              disabled={!playing} aria-label={name} data-lit={lit}
              onClick={() => tap(pads[i])}>
              <svg viewBox="0 0 100 100" aria-hidden>
                <path d={path} fill={color} stroke="currentColor" strokeWidth="5" strokeLinejoin="round"/>
                <circle cx="41" cy="45" r="3.8" /><circle cx="59" cy="45" r="3.8" />
                <path d="M44 54Q50 61 56 54" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
              </svg>
              {lit && <b>{step + 1}</b>}
            </button>
          );
        })}
      </div>
      <div className={s.replay}>
        {phase === "ready" && <button type="button" className={s.action} onClick={() => show(0)}>
          <Play aria-hidden size={19} fill="currentColor"/> Show me
        </button>}
        {playing && <button type="button" className={s.action} onClick={() => show(level, true)}>
          <RotateCcw aria-hidden size={19}/> Replay slowly
        </button>}
      </div>
    </div>
  );
}
