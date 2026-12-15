import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Plus } from "lucide-react";
import PlayFrame from "../PlayFrame";
import type { Round } from "./index";
import { Ambulance, Car, Cone, Place } from "./Art";
import { bridgeHint, bridges, coneHint, garageClear, garageHint, garages, lots, slide, stops } from "./boards";
import s from "./Town.module.css";

export function Garage({ variant, ...frame }: Round) {
  const cars = garages[frame.round - 1];
  const [selected, select] = useState(variant % cars.length);
  const [history, save] = useState([cars.map((car) => car.start)]);
  const [hint, show] = useState(false);
  const [won, depart] = useState(false);
  const at = history[history.length - 1];
  const clear = garageClear(cars, at);
  const active = cars[selected];
  const advice = hint ? garageHint(cars, at) : undefined;
  const axis = active.vertical ? ["up", "down"] : ["left", "right"];
  const blocked = !slide(cars, at, selected, -1) && !slide(cars, at, selected, 1);
  const tip = advice
    ? `Move car ${advice.index + 1} ${axis[advice.sign === 1 ? 1 : 0]}.`
    : blocked
      ? `Car ${selected + 1} is stuck. Tap a different car.`
      : "Pick a car. Tap an arrow to slide it.";
  return (
    <PlayFrame
      {...frame}
      task="Slide the cars out of the ambulance lane."
      solved={won}
      message={won ? "Off goes 3935!" : clear ? "The lane is clear! Tap Go." : tip}
      onHint={
        clear
          ? undefined
          : () => {
              select(garageHint(cars, at)!.index);
              show(true);
            }
      }
      onUndo={
        history.length > 1
          ? () => {
              save(history.slice(0, -1));
              show(false);
            }
          : undefined
      }
    >
      <div className={s.garage}>
        <div className={s.lane} aria-hidden>
          <ArrowRight />
          <ArrowRight />
          <ArrowRight />
        </div>
        <div className={s.rig} data-go={won} role="img" aria-label="Ambulance in row two facing right">
          <Ambulance />
        </div>
        {cars.map((car, i) => (
          <button
            type="button"
            key={i}
            className={s.car}
            disabled={clear}
            aria-label={`Car ${i + 1}, ${car.name}, ${car.vertical ? "vertical" : "horizontal"}, row ${Math.floor(at[i] / 5) + 1}, column ${(at[i] % 5) + 1}`}
            data-vertical={car.vertical}
            aria-pressed={!clear && selected === i}
            style={{ left: (at[i] % 5) * 20 + "%", top: Math.floor(at[i] / 5) * 25 + "%" }}
            onClick={() => {
              select(i);
              show(false);
            }}
          >
            <Car color={car.color} />
            <b>{i + 1}</b>
          </button>
        ))}
      </div>
      <div className={s.bar}>
        {clear ? (
          <button type="button" className={s.go} disabled={won} onClick={() => depart(true)}>
            Go! <ArrowRight size={20} aria-hidden />
          </button>
        ) : (
          [-1, 1].map((sign, i) => {
            const next = slide(cars, at, selected, sign);
            const Icon = active.vertical ? (sign === -1 ? ArrowUp : ArrowDown) : sign === -1 ? ArrowLeft : ArrowRight;
            return (
              <button
                type="button"
                key={i}
                disabled={!next}
                aria-label={`Move car ${selected + 1} ${axis[i]}`}
                data-hint={advice?.sign === sign}
                onClick={() => {
                  if (next) save([...history, next]);
                  show(false);
                }}
              >
                <Icon aria-hidden />
                {axis[i]}
              </button>
            );
          })
        )}
      </div>
    </PlayFrame>
  );
}

const visitNames: Record<string, string> = {
  School: "the school",
  Police: "the police station",
  Firehouse: "the firefighters",
  Hospital: "the hospital nurse",
};
export function StopOrder({ variant, ...frame }: Round) {
  const [visits, visit] = useState<string[]>([]);
  const [hint, show] = useState(false);
  const [wrong, miss] = useState("");
  const answer = [...stops[frame.round - 1]];
  if (variant % 2) answer.reverse();
  const offset = 1 + ((frame.round + variant) % (answer.length - 1));
  const choices = [...answer.slice(offset), ...answer.slice(0, offset)];
  const clues = answer
    .slice(0, -1)
    .map((name, i) => [name, answer[i + 1]])
    .reverse();
  const solved = visits.length === answer.length;
  const target = answer[visits.length];
  const speak = clues.map(([a, b]) => `${a} comes before ${b}.`).join(" ");
  return (
    <PlayFrame
      {...frame}
      task="Plan the ambulance visits. Read each arrow as “before.”"
      solved={solved}
      onHint={() => show(true)}
      message={
        solved
          ? "The crew’s visits are in order!"
          : hint
            ? `Visit ${visitNames[target]} next.`
            : wrong
              ? `Another stop comes before ${visitNames[wrong]}.`
              : `Tap the ${visits.length ? "next" : "first"} stop. ${speak}`
      }
      onUndo={
        visits.length
          ? () => {
              visit(visits.slice(0, -1));
              miss("");
              show(false);
            }
          : undefined
      }
    >
      <div className={s.clues}>
        {clues.map(([a, b]) => (
          <div key={a} data-done={visits.includes(b)}>
            <Place name={a} />
            <ArrowRight size={19} strokeWidth={3} aria-label="before" />
            <Place name={b} />
          </div>
        ))}
      </div>
      <div className={s.order}>
        <Ambulance />
        {answer.map((name, i) => (
          <div key={name}>{visits[i] ? <Place name={name} /> : i + 1}</div>
        ))}
      </div>
      <div className={s.stops} style={{ gridTemplateColumns: `repeat(${choices.length},1fr)` }}>
        {choices.map((name) => (
          <button
            type="button"
            key={name}
            data-hint={hint && name === target}
            data-miss={wrong === name && !hint}
            disabled={visits.includes(name)}
            onClick={() => {
              if (name === target) visit([...visits, name]);
              miss(name === target ? "" : name);
              show(false);
            }}
          >
            <Place name={name} />
            {name}
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}

function Plank({ size }: { size: number }) {
  return (
    <span className={s.plank} aria-hidden>
      {Array.from({ length: size }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

export function Bridge({ variant, ...frame }: Round) {
  const { size, pieces: source } = bridges[frame.round - 1];
  const pieces = variant % 2 ? [...source].reverse() : source;
  const [used, build] = useState<number[]>([]);
  const [hint, show] = useState(false);
  const [long, tooLong] = useState(false);
  const left = size - used.reduce((sum, i) => sum + pieces[i], 0);
  const solved = left === 0;
  const advice = solved ? null : bridgeHint(size, pieces, used);
  const help = advice?.undo
    ? "Try Undo. The pieces left won’t fit."
    : hint && advice
      ? `Try a piece with ${pieces[advice.next]} ${pieces[advice.next] === 1 ? "board" : "boards"}.`
      : "";
  return (
    <PlayFrame
      {...frame}
      task="Fill the gap so 3935 can cross the river."
      solved={solved}
      onHint={() => {
        show(true);
        tooLong(false);
      }}
      message={
        solved
          ? "A perfect fit! Across goes the ambulance."
          : help || `${long ? "Too long! " : ""}${left} ${left === 1 ? "space" : "spaces"} left. Tap a piece.`
      }
      onUndo={
        used.length
          ? () => {
              build(used.slice(0, -1));
              tooLong(false);
              show(false);
            }
          : undefined
      }
    >
      <div className={s.river} role="img" aria-label={`${size - left} of ${size} bridge spaces filled`}>
        <div className={s.banks} />
        <div className={s.crossing} data-cross={solved}>
          <Ambulance />
        </div>
        <div className={s.span}>
          {used.map((i) => (
            <div key={i} style={{ flex: pieces[i] }}>
              <Plank size={pieces[i]} />
            </div>
          ))}
          {Array.from({ length: left }, (_, i) => (
            <span key={-1 - i} />
          ))}
        </div>
        <svg viewBox="0 0 100 40" aria-hidden>
          <path
            d="M25 8q4 4 8 0t8 0M52 33q4 4 8 0t8 0M56 6q4 4 8 0M28 35q3 2 6 0"
            stroke="white"
            opacity=".7"
            strokeWidth="1"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className={s.pieces}>
        {pieces.map((n, i) => (
          <button
            key={i}
            type="button"
            disabled={solved || used.includes(i)}
            data-hint={hint && !advice?.undo && advice?.next === i}
            aria-label={`Piece ${i + 1}, length ${n}`}
            onClick={() => {
              if (n <= left) build([...used, i]);
              tooLong(n > left);
              show(false);
            }}
          >
            <Plank size={n} />
            <b>{n}</b>
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}

export function Cones({ variant, ...frame }: Round) {
  const lot = [...lots[frame.round - 1]];
  if (variant % 2) lot.reverse();
  const n = lot.length;
  const [placed, put] = useState<number[]>([]);
  const [message, say] = useState("");
  const [hint, show] = useState(false);
  const solved = placed.length === n;
  const advice = hint && !solved ? coneHint(lot, placed) : null;
  const row = (i: number) => Math.floor(i / n);
  const col = (i: number) => i % n;
  function mark(i: number) {
    show(false);
    if (placed.includes(i)) {
      put(placed.filter((p) => p !== i));
      say("");
    } else if (placed.some((p) => row(p) === row(i))) say("That row has a cone already. Try another row.");
    else if (placed.some((p) => col(p) === col(i))) say("That column has a cone already. Try another column.");
    else {
      put([...placed, i]);
      say("");
    }
  }
  return (
    <PlayFrame
      {...frame}
      task="Ambulance parking! Put one cone in each row and each column."
      message={
        solved
          ? "One across and one down. Great parking!"
          : advice
            ? `${advice.remove ? "Remove the cone at" : "Put a cone at"} row ${row(advice.next) + 1}, column ${col(advice.next) + 1}.`
            : message || "Tap an empty spot. Tap a cone to take it back."
      }
      solved={solved}
      onHint={() => show(true)}
      onUndo={placed.length ? () => mark(placed[placed.length - 1]) : undefined}
    >
      <div className={s.lot} style={{ gridTemplateColumns: `32px repeat(${n},1fr)`, maxWidth: 50 + n * 89 }}>
        <Cone />
        {lot.map((_, i) => (
          <span key={i}>
            {placed.some((p) => col(p) === i) ? (
              <Check aria-label="Column filled" />
            ) : (
              <ArrowDown aria-label="Column empty" />
            )}
          </span>
        ))}
        {lot.map((line, r) => (
          <div key={r} style={{ display: "contents" }}>
            <span>
              {placed.some((p) => row(p) === r) ? (
                <Check aria-label="Row filled" />
              ) : (
                <ArrowRight aria-label="Row empty" />
              )}
            </span>
            {[...line].map((value, c) => {
              const i = r * n + c;
              return value === "#" ? (
                <div key={c} role="img" aria-label={`Ambulance at row ${r + 1}, column ${c + 1}`}>
                  <Ambulance />
                </div>
              ) : (
                <button
                  type="button"
                  key={c}
                  disabled={solved}
                  data-hint={advice?.next === i}
                  aria-pressed={placed.includes(i)}
                  aria-label={`Cone at row ${r + 1}, column ${c + 1}`}
                  onClick={() => mark(i)}
                >
                  {placed.includes(i) ? <Cone /> : <Plus aria-hidden />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </PlayFrame>
  );
}
