"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { ParadeFooter, ParadeHeading, scramble, Sticker, type Toy } from "./ParadeArt";
import s from "./Parade.module.css";

// The last wagon always has an earlier partner in the same place in a group.
const rounds: { group: number[]; length: number; toys: Toy[] }[] = [
  { group: [0, 1], length: 5, toys: ["Heart", "Star"] },
  { group: [0, 1], length: 6, toys: ["Tree", "Pup", "Bear"] },
  { group: [0, 0, 1], length: 6, toys: ["Ambulance", "Cone"] },
  { group: [0, 1, 1], length: 7, toys: ["Pup", "Heart", "Cone"] },
  { group: [0, 1, 2], length: 6, toys: ["Bear", "Star", "Tree"] },
];

function makeParade() {
  return rounds.map(({ group, length, toys }) => {
    const pieces = scramble(toys);
    const train = Array.from({ length }, (_, i) => pieces[group[i % group.length]]);
    return { train, choices: scramble(pieces), repeat: group.length };
  });
}

export default function PatternParade({ onWin }: { onWin: () => void }) {
  const [parade] = useState(makeParade);
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState<Toy[]>([]);
  const [hint, setHint] = useState(false);
  const { train, choices, repeat } = parade[index];
  const last = train.length - 1;
  const answer = train[last];
  const final = index === parade.length - 1;
  const message = solved ? final ? "All five trains are ready!" : `Yes! ${answer} goes here.`
    : missed.length ? "Try again. Match the yellow wagon."
    : hint ? "Match the picture in the yellow wagon."
    : "Finish the EMS toy train.";

  function pick(toy: Toy) {
    if (solved || missed.includes(toy)) return;
    if (toy !== answer) {
      setMissed([...missed, toy]);
      setHint(true);
      return;
    }
    setSolved(true);
    if (final) onWin();
  }
  function next() {
    setIndex(index + 1);
    setSolved(false);
    setMissed([]);
    setHint(false);
  }

  return <div className={s.game}>
    <ParadeHeading title="What comes next?" index={index} count={parade.length} solved={solved} />
    <div className={s.track}>
      <div className={s.train} role="img" aria-label={`Picture train, left to right. ${train.slice(0, last).join(", ")}, ${solved ? answer : "missing picture"}.${hint && !solved ? " Match the " + answer + "." : ""}`}>
        {train.map((toy, i) => (
          <div className={s.car} key={i} data-gap={i > 0 && i % repeat === 0}
            data-hint={!solved && hint && i === last - repeat}
            data-end={i === last ? solved ? "yes" : "empty" : undefined}>
            {i !== last || solved ? <Sticker toy={toy} /> : "?"}
          </div>
        ))}
      </div>
    </div>
    <div className={s.picks}>
      {choices.map(toy => (
        <button key={toy} type="button" aria-disabled={solved || missed.includes(toy)} aria-label={toy}
          data-correct={solved && toy === answer} onClick={() => pick(toy)}>
          <Sticker toy={toy} />
          {solved && toy === answer && <Check className={s.mark} strokeWidth={3} aria-hidden />}
        </button>
      ))}
    </div>
    <ParadeFooter {...{ message, solved, final, next }} hint={() => setHint(true)} />
  </div>;
}
