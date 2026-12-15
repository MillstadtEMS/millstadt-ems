"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb } from "lucide-react";
import Pet from "./OddPets";
import s from "./Odd.module.css";

const rounds = [
  { size: 4, columns: 2, look: "hat", name: "duck in a hat", clue: "Look for a purple hat." },
  { size: 6, columns: 3, look: "crown", name: "puppy in a crown", clue: "Look for a crown." },
  { size: 9, columns: 3, look: "glasses", name: "puppy with glasses", clue: "Who has glasses?" },
  { size: 12, columns: 4, look: "tongue", name: "puppy sticking out its tongue", clue: "Who has a pink tongue?" },
  { size: 16, columns: 4, look: "wink", name: "winking puppy", clue: "Who has one eye closed?" },
] as const;

export default function OddOneOut({ onWin }: { onWin: () => void }) {
  const [spots, setSpots] = useState<number[]>([]);
  const [level, setLevel] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [found, setFound] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const round = rounds[level];
  const ducks = round.look === "hat";
  const last = level === rounds.length - 1;
  useEffect(() => { setSpots(rounds.map(({size}) => Math.floor(Math.random() * size))); }, []);
  useEffect(() => { if (found) next.current?.focus(); }, [found]);
  useEffect(() => { if (level > 0) first.current?.focus(); }, [level]);

  function choose(i: number) {
    if (found || tried.includes(i)) return;
    if (i === spots[level]) {
      setFound(true);
      if (last) onWin();
    } else {
      setTried([...tried, i]);
      setHint(true);
    }
  }

  function advance() {
    setHint(false);
    setTried([]);
    setFound(false);
    setLevel(level + 1);
  }

  if (!spots.length) return <div role="status">Gathering the pets…</div>;
  return (
    <div className={s.game}>
      <div className={s.bar}>
        <strong>Round {level + 1} of {rounds.length}</strong>
        {found ? !last && <button ref={next} type="button" className={s.action} onClick={advance}>Next round <ArrowRight aria-hidden size={18}/></button>
          : <button type="button" className={s.action} aria-pressed={hint} onClick={() => setHint(!hint)}>
            <Lightbulb aria-hidden size={19}/>{hint ? "Hide hint" : "Hint"}
          </button>}
      </div>
      <div className={s.clue} role="status" aria-atomic="true" data-win={found}>
        {(hint || found) && <Pet look={round.look}/>}
        {found ? "You found the " + round.name + "!" : hint ?
          (tried.length ? "Try again! " : "") + round.clue : "Find the odd toy at the EMS station."}
      </div>
      <div className={s.faces} role="group" aria-label="Find the different face"
        style={{ gridTemplateColumns: "repeat(" + round.columns + ", minmax(0, 1fr))" }}
        data-size={round.size}>
        {Array.from({ length: round.size }, (_, i) => {
          const special = i === spots[level];
          const dim = found ? !special : tried.includes(i);
          return (
            <button key={i} type="button" ref={i === 0 ? first : undefined}
              aria-label={`Face ${i+1}, ${special ? round.name : ducks ? "yellow duck" : "smiling puppy"}`}
              aria-disabled={found || dim} tabIndex={found || dim ? -1 : 0}
              data-state={dim ? "dim" : found ? "found" : "ready"}
              onClick={() => choose(i)}>
              <Pet look={special ? round.look : ducks ? "duck" : "pup"} />
              {found && special && <Check className={s.check} aria-hidden strokeWidth={4}/>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
