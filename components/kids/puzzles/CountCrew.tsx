"use client";

import { useEffect, useState } from "react";
import { deal, shuffle } from "@/lib/kids/play";
import { GearArt } from "../GearArt";
import { CountFrame } from "./CountFrame";
import s from "./Count.module.css";

const equipment = [
  { id: "bag", name: "bag", plural: "bags" },
  { id: "radio", name: "radio", plural: "radios" },
  { id: "gloves", name: "glove", plural: "gloves" },
  { id: "light", name: "flashlight", plural: "flashlights" },
  { id: "monitor", name: "monitor", plural: "monitors" },
] as const;

function makeDeck() {
  const items = shuffle(equipment);
  const sizes = [2, 3, 4, 6, 8];
  return deal(items.map((target, i) => {
    // Introduce mixed shelves after two rounds. Keep the count different on replay.
    const extra = i < 2 ? 0 : shuffle([1, 2])[0];
    const count = sizes[i] - extra;
    const shelf = shuffle([
      ...Array.from({ length: count }, () => target),
      ...Array.from({ length: extra }, (_, j) => items[(i + j + 1) % items.length]),
    ]);
    const distractors = shuffle([count - 1, count + 1, count === 2 ? 4 : count - 2]);
    const others: [string, string] = [String(distractors[0]), String(distractors[1])];
    return { target, shelf, others, answer: String(count) };
  }));
}

export default function CountCrew({ onWin }: { onWin: () => void }) {
  const [deck, setDeck] = useState<ReturnType<typeof makeDeck>>([]);
  const [index, setIndex] = useState(0);
  const [marks, setMarks] = useState<number[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const [tip, setTip] = useState("");
  const [showHint, setShowHint] = useState(false);

  useEffect(() => { setDeck(makeDeck()); }, []);

  if (!deck.length) return <div role="status">Filling the shelves…</div>;
  const { answer, target, shelf, options } = deck[index];
  const success = tried.includes(answer);
  const doneCounting = marks.length === Number(answer);
  const unmarked = shelf.findIndex((item, i) => item === target && !marks.includes(i));
  const feedback = doneCounting
    ? `You counted ${marks.length}! Pick the matching number.`
    : marks.length ? `${marks.length} so far! Keep counting.` : `Tap the ${target.plural}. Then pick a number.`;

  function mark(i: number) {
    if (success || marks.includes(i)) return;
    if (shelf[i] !== target) {
      setTip(`That’s a ${shelf[i].name}. Find the ${target.plural}.`);
      setShowHint(true);
      return;
    }
    setTip("");
    setMarks([...marks, i]);
  }

  function choose(value: string) {
    if (success || tried.includes(value)) return;
    setTried([...tried, value]);
    if (value !== answer) {
      setTip(doneCounting ? `You counted ${answer}. Pick ${answer}!` :
        Number(value) < Number(answer) ? "A few more! Tap each one to count." : "A little less! Tap each one to count.");
      setShowHint(true);
      return;
    }
    // An early correct answer still shows a number sticker on every matching object.
    setMarks([...marks, ...shelf.flatMap((item, i) => item === target && !marks.includes(i) ? [i] : [])]);
    if (index === deck.length - 1) onWin();
  }

  return (
    <CountFrame
      index={index} total={deck.length} success={success}
      title={<><GearArt id={target.id}/> How many {target.plural}?</>}
      message={success ? `You found ${answer} ${target.plural}!` : tip || feedback}
      next={() => { setIndex(index + 1); setMarks([]); setTried([]); setTip(""); setShowHint(false); }}
      undo={marks.length ? () => { setMarks(marks.slice(0, -1)); setTip(""); } : undefined}
      hint={() => {
        setShowHint(true);
        setTip(doneCounting ? `Find the number ${answer} below.` : `Tap the glowing ${target.name}.`);
      }}
    >
      <div className={s.rack} role="group" aria-label="Station shelves">
        <div className={s.rail} aria-hidden><i />3935<i /></div>
        <div className={s.shelf} data-size={shelf.length}>
          {shelf.map((item, i) => {
            const number = marks.indexOf(i) + 1;
            return (
              <button
                key={i} type="button" onClick={() => mark(i)}
                className={s.item} data-glow={showHint && i === unmarked}
                aria-disabled={success || !!number} tabIndex={success || number ? -1 : 0}
                aria-label={number ? `${item.name}, counted ${number}` : item.name}
              >
                <GearArt id={item.id} />
                {number > 0 && <span>{number}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {!success && (
        <div className={s.answers} role="group" aria-label="How many?">
          {options.map(n => (
            <button key={n} type="button" onClick={() => choose(n)} aria-disabled={tried.includes(n)}
              data-glow={showHint && doneCounting && n === answer}>{n}</button>
          ))}
        </div>
      )}
    </CountFrame>
  );
}
