import { ArrowRight, Lightbulb, Star } from "lucide-react";
import { useEffect, useRef } from "react";
import s from "./Parade.module.css";

export type Toy = "Pup" | "Bear" | "Star" | "Heart" | "Cone" | "Tree" | "Ambulance";

const ink = "#122957";
const face = <g fill={ink} stroke="none">
  <ellipse cx="36" cy="52" rx="4" ry="5" />
  <ellipse cx="64" cy="52" rx="4" ry="5" />
  <path d="M44 59q6 8 12 0" fill="none" stroke={ink} strokeWidth="3" />
  <ellipse cx="27" cy="61" rx="6" ry="3" fill="#ff8574" />
  <ellipse cx="73" cy="61" rx="6" ry="3" fill="#ff8574" />
</g>;

function Picture({ toy }: { toy: Toy }) {
  switch (toy) {
    case "Star":
      return <>
        <path fill="#ffce26" d="M44 10Q50-1 56 10L68 32 92 35Q102 37 94 46L76 64 80 88Q81 99 71 94L50 82 29 94Q19 99 20 88L24 64 6 46Q-2 37 8 35L32 32Z" />
        <path d="M43 28l6-12" stroke="white" />
        {face}
      </>;
    case "Heart":
      return <>
        <path d="M50 96Q3 65 3 35C3 4 34 1 50 22 66 1 97 4 97 35Q97 65 50 96Z" fill="#ff575c" />
        <path d="M14 34q1-12 13-14" fill="none" stroke="white" strokeWidth="6" />
        <g transform="translate(0 -6)">{face}</g>
      </>;
    case "Pup": case "Bear": {
      const puppy = toy === "Pup";
      return <g fill={puppy ? "#ffab46" : "#c28457"}>
        {puppy ? <>
          <path d="M8 53Q-2-15 17 8L42 32M92 53Q102-15 83 8L58 32" />
          <path d="M14 21l3 23 14-8zM86 21l-3 23-14-8Z" fill="#ff958a" stroke="none" />
        </> : <>
          <circle cx="22" cy="23" r="19" /><circle cx="78" cy="23" r="19" />
          <circle cx="22" cy="23" r="10" fill="#ffc98a" /><circle cx="78" cy="23" r="10" fill="#ffc98a" />
        </>}
        <path d="M7 58C7 8 93 8 93 58Q101 96 50 96T7 58Z" />
        <path d="M15 60C25 73 41 64 50 31 59 64 75 73 85 60Q91 90 50 90T15 60" stroke="none" fill={puppy ? "white" : "#ffcb94"} />
        <g fill={ink}>
          <circle cx="30" cy="53" r="5" /><circle cx="70" cy="53" r="5" />
          <circle cx="28" cy="51" r="2.5" fill="white" stroke="none" /><circle cx="68" cy="51" r="2.5" fill="white" stroke="none" />
          <path d="M44 64q6-4 12 0l-6 5Z" />
        </g>
        <path d="M43 75q6 20 14 0" fill="#ff8080" strokeWidth="3" />
        <path d="M37 72q6 8 13-2 7 10 13 2" fill="none" strokeWidth="3" />
      </g>;
    }
    case "Cone":
      return <>
        <path d="M41 10Q50-1 59 10L83 84H17Z" fill="#ff722f" />
        <path d="M38 26h24l4 12H34ZM26 62h48l4 12H22Z" fill="#fff" stroke="none" />
        <g transform="translate(12 9) scale(.76)">{face}</g>
        <rect x="5" y="83" width="90" height="13" rx="5" fill="#ff922d" />
      </>;
    case "Tree":
      return <>
        <rect x="40" y="64" width="20" height="32" rx="4" fill="#ca8055" />
        <path d="M50 4C26 4 22 20 21 32 1 34-5 81 29 76Q50 88 71 76C105 81 99 34 79 32 78 20 74 4 50 4Z" fill="#48d696" />
        <path d="M31 31q1-12 13-16" stroke="#beffc6" fill="none" strokeWidth="6" />
        {face}
      </>;
    case "Ambulance":
      return <>
        <rect x="16" y="9" width="68" height="76" rx="8" fill={ink} />
        <path d="M22 34h56l12 27H10Z" fill="#80dcff" />
        <path d="M31 43h34" stroke="#c7fcff" />
        <path d="M22 18h10m14 0h10m14 0h9" stroke="#ff4646" strokeWidth="7" />
        <path d="M35 18h8m16 0h8" stroke="#62c9ff" strokeWidth="7" />
        <rect x="8" y="59" width="84" height="30" rx="6" fill="#fdf02a" />
        <rect x="14" y="86" width="16" height="10" rx="3" fill={ink} />
        <rect x="70" y="86" width="16" height="10" rx="3" fill={ink} />
        <circle cx="21" cy="74" r="7" fill="white" /><circle cx="79" cy="74" r="7" fill="white" />
        <path d="M37 72h26m-24 7h22" />
      </>;
  }
}

export function Sticker({ toy }: { toy: Toy }) {
  return <svg viewBox="0 0 100 100" aria-hidden stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
    <Picture toy={toy} />
  </svg>;
}

export function scramble<T>(items: readonly T[]) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function ParadeHeading({ title, index, count, solved }: {
  title: string; index: number; count: number; solved: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (index > 0) heading.current?.focus({ preventScroll: false });
  }, [index]);
  return <div className={s.heading}>
    <h3 ref={heading} tabIndex={-1}>{title}</h3>
    <div role="img" aria-label={`Round ${index + 1} of ${count}`}>
      {Array.from({ length: count }, (_, i) => <Star key={i} aria-hidden fill={i < index + Number(solved) ? "#ffcf26" : "#eaf2fc"} />)}
    </div>
  </div>;
}

export function ParadeFooter({ message, solved, final, hint, next }: {
  message: string; solved: boolean; final: boolean; hint: () => void; next: () => void;
}) {
  const nextButton = useRef<HTMLButtonElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (solved) (nextButton.current ?? status.current)?.focus();
  }, [solved]);
  return <div className={s.footer}>
    <p ref={status} tabIndex={-1} role="status" data-solved={solved}>{message}</p>
    {solved ? !final && <button ref={nextButton} type="button" className="club-btn" onClick={next}>
      Next <ArrowRight size={22} aria-hidden />
    </button> : <button type="button" className={s.hint} onClick={hint}>
      <Lightbulb fill="#ffda39" aria-hidden /> Hint
    </button>}
  </div>;
}
