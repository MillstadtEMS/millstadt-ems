"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { ParadeFooter, ParadeHeading, scramble, Sticker, type Toy } from "./ParadeArt";
import s from "./Parade.module.css";

const rounds: { toy: Toy; count: number }[] = [
  { toy: "Cone", count: 2 },
  { toy: "Tree", count: 3 },
  { toy: "Bear", count: 3 },
  { toy: "Ambulance", count: 4 },
  { toy: "Pup", count: 4 },
];

function makeLines() {
  return rounds.map(({ toy, count }) => {
    const sizes = Array.from({ length: count }, (_, i) => i);
    const order = scramble(sizes);
    if (order.every((size, i) => size === i)) order.reverse();
    return { toy, sizes, order };
  });
}

const labels = [["Small", "Big"], ["Small", "Medium", "Big"], ["Smallest", "Small", "Big", "Biggest"]];

export default function SizeLine({ onWin }: { onWin: () => void }) {
  const [lines] = useState(makeLines);
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [hint, setHint] = useState(false);
  const [miss, setMiss] = useState<number | null>(null);
  const choices = useRef<HTMLDivElement>(null);
  const { toy, sizes, order } = lines[index];
  const solved = placed === sizes.length;
  const final = index === lines.length - 1;
  const message = solved ? final ? "Five perfect lines!" : "They’re in order!"
    : hint ? "Tap the one with the yellow ring."
    : miss !== null ? "Look for a smaller one."
    : placed ? "Tap the smallest one left." : "Tap the smallest one first.";
  const width = (size: number) => 38 + size * 62 / (sizes.length - 1) + "%";

  function place(size: number) {
    if (solved || size < placed) return;
    if (size !== placed) {
      setHint(miss !== null || hint);
      setMiss(size);
      return;
    }
    setPlaced(placed + 1);
    setMiss(null);
    setHint(false);
    if (placed + 1 === sizes.length) {
      if (final) onWin();
    } else {
      requestAnimationFrame(() => choices.current?.querySelector("button")?.focus({ preventScroll: true }));
    }
  }
  function reset() {
    setPlaced(0);
    setHint(false);
    setMiss(null);
  }

  return <div className={s.game}>
    <ParadeHeading title="Sort the crew’s toys!" index={index} count={lines.length} solved={solved} />
    <div className={s.line} role="img" aria-label={`${placed} of ${sizes.length} in order, smallest to biggest.`}>
      {sizes.map(size => (
        <div className={s.place} data-next={size === placed} key={size}>
          {size < placed ? <span style={{ width: width(size) }}><Sticker toy={toy} /></span> :
            <b>{size === placed ? <ArrowRight aria-hidden /> : size + 1}</b>}
        </div>
      ))}
    </div>
    <div className={s.sizes} ref={choices}>
      {order.map(size => size < placed ? <div className={s.sent} key={size}><Check aria-hidden /></div> : (
        <button key={size} aria-label={`${labels[sizes.length - 2][size]} ${toy.toLowerCase()}`} type="button"
          onClick={() => place(size)} data-hint={hint && size === placed} data-miss={miss === size}>
          <span style={{ width: width(size) }}><Sticker toy={toy} /></span>
        </button>
      ))}
    </div>
    <ParadeFooter message={message} solved={solved} final={final}
      next={() => { reset(); setIndex(index + 1); }} hint={() => setHint(true)} />
    {!solved && <button className={s.reset} type="button" onClick={reset}><RotateCcw size={17} aria-hidden /> Reset line</button>}
  </div>;
}
