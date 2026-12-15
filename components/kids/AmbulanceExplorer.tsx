"use client";

import { useEffect, useState } from "react";
import { Check, Lightbulb } from "lucide-react";
import { shuffle } from "@/lib/kids/play";
import { gear, type Gear } from "@/lib/kids/gear";
import { GearArt, RigArt } from "./GearArt";
import styles from "./GearGames.module.css";

const capacity = 6;

export default function AmbulanceExplorer({ onWin }: { onWin: () => void }) {
  const [round, setRound] = useState<{ choices: Gear[]; order: Gear[] } | null>(null);
  const [count, setCount] = useState(0);
  const [miss, setMiss] = useState<Gear | null>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const choices = shuffle(gear).slice(0, capacity);
    setRound({ choices, order: shuffle(choices) });
  }, []);

  if (!round) return <div role="status">Opening the ambulance…</div>;

  const target = round.order[count];
  const packed = round.order.slice(0, count);
  const last = packed[count - 1];

  function choose(item: Gear) {
    if (!target || packed.includes(item)) return;
    if (item !== target) {
      setMiss(item);
      setHint(true);
      return;
    }
    setMiss(null);
    setHint(false);
    setCount(count + 1);
    if (count + 1 === capacity) onWin();
  }

  return (
    <div className={styles.game}>
      <div className={styles.dispatch}>
        <div className={styles.scene}>
          <RigArt packed={packed} className={styles.truck} itemClass={styles.load} />
        </div>
        <div className={styles.clue}>
          <div className={styles.clueTop}>
            <span className={styles.score}>{count} / {capacity} packed</span>
            {target && (
              <button
                type="button"
                aria-pressed={hint}
                onClick={() => { setHint(!hint); setMiss(null); }}
                className={styles.hint}
              >
                <Lightbulb size={18} strokeWidth={2.6} aria-hidden />
                {hint ? "Hide hint" : "Hint"}
              </button>
            )}
          </div>
          <div role="status" aria-atomic="true">
            <div className={styles.question}>
              {target?.clue ?? "All packed! 3935 is ready to roll."}
            </div>
            <div className={styles.tip}>
              {hint && target && <GearArt id={target.id} className={styles.preview} />}
              <span>
                {miss && <strong>Try again! </strong>}
                {hint && target ? target.hint
                  : last ? <strong>{last.name} packed!</strong>
                  : "Tap the picture that fits the clue."}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.shelf} role="group" aria-label="Choose equipment for the ambulance">
        {round.choices.map((item) => {
          const loaded = packed.includes(item);
          return (
            <button
              key={item.id}
              type="button"
              aria-disabled={loaded}
              tabIndex={loaded ? -1 : 0}
              aria-label={loaded ? `${item.name} packed` : item.name}
              data-state={loaded ? "done" : item === miss ? "miss" : "ready"}
              className={styles.choice}
              onClick={() => choose(item)}
            >
              <GearArt id={item.id} className={styles.gear} />
              {item.name}
              {loaded && <Check className={styles.tick} strokeWidth={4} aria-hidden />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
