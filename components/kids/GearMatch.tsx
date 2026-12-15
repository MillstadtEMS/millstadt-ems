"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { shuffle } from "@/lib/kids/play";
import { gear, type Gear } from "@/lib/kids/gear";
import { GearArt } from "./GearArt";
import styles from "./GearGames.module.css";

function deal(size: number) {
  const cards = shuffle(gear).slice(0, size);
  return shuffle([...cards, ...cards]);
}

export default function GearMatch({ onWin, onResume }: { onWin: () => void; onResume?: () => void }) {
  const [deck, setDeck] = useState<Gear[]>([]);
  const [solved, setSolved] = useState<Gear[]>([]);
  const [flips, setFlips] = useState<number[]>([]);
  const [turns, setTurns] = useState(0);
  const pairs = deck.length / 2;
  const done = pairs > 0 && solved.length === pairs;

  useEffect(() => { setDeck(deal(3)); }, []);

  function start(size: number) {
    if (size === pairs) return;
    onResume?.();
    setDeck(deal(size));
    setSolved([]);
    setFlips([]);
    setTurns(0);
  }

  function pick(index: number) {
    const item = deck[index];
    if (solved.includes(item)) return;

    // Let the player study a miss until they choose the first card of the next turn.
    if (flips.length !== 1) {
      setFlips([index]);
      return;
    }
    if (index === flips[0]) return;
    setTurns(turns + 1);
    if (deck[flips[0]] !== item) {
      setFlips([flips[0], index]);
      return;
    }
    setFlips([]);
    setSolved([...solved, item]);
    if (solved.length + 1 === pairs) onWin();
  }

  if (!pairs) return <div role="status">Shuffling cards…</div>;

  const message = done ? `All ${pairs} pairs in ${turns} turns!`
    : flips.length === 2 ? "No match. Pick any card to start again."
    : flips.length === 1 ? `${deck[flips[0]].name}! Find its twin.`
    : solved.length ? `${solved[solved.length - 1].name} pair! Find another.`
    : "Flip two cards. Find all the matching pictures.";

  return (
    <div className={styles.game}>
      <div className={styles.bar}>
        <div className={styles.levels} role="group" aria-label="How many pairs?">
          {[3, 6, 8].map(size => (
            <button
              type="button"
              key={size}
              aria-pressed={size === pairs}
              onClick={() => start(size)}
            >
              {size} pairs
            </button>
          ))}
        </div>
        <span className={styles.score}>{solved.length} / {pairs} found</span>
      </div>
      <div role="status" aria-atomic="true" className={styles.message}>
        {message}
        {flips.length === 2 && (
          <span className="sr-only">{deck[flips[0]].name} and {deck[flips[1]].name}.</span>
        )}
      </div>
      <div className={styles.board} data-pairs={pairs} role="group" aria-label="Matching cards">
        {deck.map((item, index) => {
          const matched = solved.includes(item);
          const faceUp = matched || flips.includes(index);
          return (
            <button
              key={index}
              type="button"
              aria-label={`Card ${index + 1}, ${faceUp ? item.name : "face down"}${matched ? ", matched" : ""}`}
              aria-disabled={matched}
              tabIndex={matched ? -1 : 0}
              data-state={matched ? "done" : faceUp ? "up" : "ready"}
              className={styles.card}
              onClick={() => pick(index)}
            >
              {faceUp ? <GearArt id={item.id} className={styles.face} /> : <span aria-hidden>?</span>}
              {matched && <Check className={styles.tick} strokeWidth={4} aria-hidden />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
