import { useEffect, useEffectEvent, useState } from "react";
import { Check, Eye, Lightbulb, RotateCcw } from "lucide-react";
import type { EscapeAudio } from "./audio";
import s from "./challenges.module.css";

type Props = { hard: boolean; solve: () => void; sound: EscapeAudio };

// Give the player a moment to see the finished puzzle before the award.
function useAward(done: boolean, solve: () => void) {
  const award = useEffectEvent(solve);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => award(), 680);
    return () => clearTimeout(timer);
  }, [done]);
}

// Sattolo's shuffle gives one cycle so no piece starts locked in place.
function scramble(count: number) {
  const tiles = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}

export function TownMap({ hard, solve, sound }: Props) {
  const columns = hard ? 4 : 3;
  const rows = hard ? 3 : 2;
  const labels = hard
    ? [
        "Apple orchard",
        "Windmill",
        "Hilltop houses",
        "Water tower",
        "Pond",
        "Corner shop",
        "Main Street",
        "Railroad",
        "EMS station",
        "Ambulance",
        "Stone bridge",
        "Baseball field",
      ]
    : [
        "Apple orchard",
        "Church",
        "Water tower",
        "EMS station",
        "Gazebo",
        "Baseball field",
      ];
  const [tiles, setTiles] = useState(() => scramble(columns * rows));
  const [first, setFirst] = useState(-1);
  const [hint, setHint] = useState(false);
  const [peek, setPeek] = useState(false);
  const fixed = tiles.filter((tile, slot) => tile === slot).length;
  const done = fixed === tiles.length;
  useAward(done, solve);

  const firstOpen = tiles.findIndex((tile, slot) => tile !== slot);
  const pick = hint ? firstOpen : -1;
  const pair = hint ? tiles.indexOf(pick) : -1;

  function select(slot: number) {
    if (first < 0 || first === slot) {
      setFirst(first === slot ? -1 : slot);
      sound.play("tap");
      return;
    }
    const next = tiles.slice();
    [next[first], next[slot]] = [next[slot], next[first]];
    setTiles(next);
    setFirst(-1);
    setHint(false);
    sound.play(next[slot] === slot || next[first] === first ? "found" : "pop");
  }

  const message = done
    ? "Millstadt is back together!"
    : peek
      ? "Here’s the finished map."
      : hint
        ? `Swap the gold pieces in spots ${pick + 1} and ${pair + 1}.`
        : first >= 0
          ? "Choose another piece to swap."
          : "Tap two pieces to swap them.";

  return (
    <div className={s.map}>
      <p role="status" className={s.message}>
        {message}
      </p>
      <div
        className={s.frame}
        data-complete={done}
        data-peek={peek}
        style={{
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {tiles.map((tile, slot) => {
          const matched = tile === slot;
          return (
            <button
              key={slot}
              type="button"
              className={s.tile}
              data-first={firstOpen === slot ? "" : undefined}
              data-slot={slot}
              data-tile={tile}
              data-hint={slot === pick || slot === pair}
              style={{
                backgroundSize: `${columns * 100}% ${rows * 100}%`,
                backgroundPosition: `${((tile % columns) * 100) / (columns - 1)}% ${(Math.floor(tile / columns) * 100) / (rows - 1)}%`,
              }}
              aria-label={`Spot ${slot + 1}, ${labels[tile]}${matched ? ", correct" : ""}`}
              aria-pressed={first === slot}
              disabled={matched || peek}
              onClick={() => select(slot)}
            >
              {matched && !done && <Check aria-hidden />}
              {(slot === pick || slot === pair) && (
                <b aria-hidden>{slot + 1}</b>
              )}
            </button>
          );
        })}
      </div>
      <div className={s.tools}>
        <strong>
          <Check aria-hidden />
          {fixed}/{tiles.length}
        </strong>
        <button
          type="button"
          aria-pressed={peek}
          disabled={done}
          onClick={() => {
            setPeek(!peek);
            sound.play("tap");
          }}
        >
          <Eye aria-hidden />
          {peek ? "Go back" : "See map"}
        </button>
        <button
          type="button"
          disabled={done}
          onClick={() => {
            setPeek(false);
            setHint(true);
            setFirst(-1);
            sound.play("hint");
          }}
        >
          <Lightbulb aria-hidden />
          Show swap
        </button>
      </div>
    </div>
  );
}

function makeTune(length: number) {
  const notes = [Math.floor(Math.random() * 4)];
  while (notes.length < length) {
    // Avoid adjacent repeats to make each light change easy to spot.
    notes.push(
      (notes[notes.length - 1] + 1 + Math.floor(Math.random() * 3)) % 4,
    );
  }
  return notes;
}

export function Echo({ hard, solve, sound }: Props) {
  const [tunes] = useState(() => (hard ? [4, 5, 6] : [3, 4]).map(makeTune));
  const [round, setRound] = useState(0);
  const [watch, setWatch] = useState(true);
  const [show, setShow] = useState(false);
  const [lit, setLit] = useState(-1);
  const [hits, setHits] = useState(0);
  const [miss, setMiss] = useState(false);
  const tune = tunes[round];
  const complete = hits === tune.length;
  const done = complete && round === tunes.length - 1;
  useAward(done, solve);

  const playNote = useEffectEvent((index: number) => sound.note(index));
  useEffect(() => {
    if (!watch) return;
    const timers: number[] = [];
    tune.forEach((note, i) => {
      const at = 540 + i * 700;
      timers.push(
        window.setTimeout(() => {
          setLit(i);
          playNote(note);
        }, at),
      );
      timers.push(window.setTimeout(() => setLit(-1), at + 510));
    });
    timers.push(
      window.setTimeout(() => setWatch(false), 540 + tune.length * 700),
    );
    return () => timers.forEach(clearTimeout);
  }, [watch, tune]);

  useEffect(() => {
    if (!complete || done) return;
    const timer = setTimeout(() => {
      setRound(round + 1);
      setWatch(true);
      setHits(0);
    }, 850);
    return () => clearTimeout(timer);
  }, [round, complete, done]);

  function press(note: number) {
    if (watch || complete) return;
    if (note !== tune[hits]) {
      setMiss(true);
      sound.play("wrong");
      return;
    }
    sound.note(note);
    setMiss(false);
    setHits(hits + 1);
  }

  const message = complete
    ? done
      ? "Perfect tune!"
      : "Got it! Here comes the next tune."
    : watch
      ? "Watch the pads light up."
      : miss
        ? "So close! Try this note again."
        : hits === 0
          ? "Your turn! Play the same tune."
          : "Keep going!";

  return (
    <div className={s.echo}>
      <p role="status" className={s.message}>
        {message}
      </p>
      <div className={s.display}>
        <b>
          Round {round + 1}/{tunes.length}
        </b>
        <div className={s.notes}>
          {tune.map((note, i) => {
            const visible = show || i === lit || i < hits;
            return (
              <span
                key={i}
                data-note={visible ? note + 1 : undefined}
                data-current={watch ? lit === i : i === hits}
                data-hit={i < hits}
              >
                {visible ? note + 1 : "·"}
              </span>
            );
          })}
        </div>
      </div>
      <div className={s.pads}>
        {[0, 1, 2, 3].map((note) => (
          <button
            type="button"
            key={note}
            className={s.pad}
            aria-label={`Pad ${note + 1}`}
            aria-disabled={watch || complete}
            data-first={note === 0 ? "" : undefined}
            data-note-color={note + 1}
            data-lit={tune[lit] === note}
            onClick={() => press(note)}
          >
            {note + 1}
          </button>
        ))}
      </div>
      <div className={s.tools}>
        <button
          type="button"
          disabled={watch || complete}
          onClick={() => {
            setHits(0);
            setMiss(false);
            setWatch(true);
            sound.play("tap");
          }}
        >
          <RotateCcw aria-hidden />
          Replay
        </button>
        <button
          type="button"
          aria-pressed={show}
          disabled={complete}
          onClick={() => {
            setShow(!show);
            sound.play("tap");
          }}
        >
          <Lightbulb aria-hidden />
          {show ? "Hide tune" : "Show tune"}
        </button>
      </div>
    </div>
  );
}
