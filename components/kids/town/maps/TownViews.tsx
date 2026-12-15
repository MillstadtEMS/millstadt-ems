import { useState } from "react";
import { ArrowBigUp, ArrowRight, Check, Circle, Diamond, MapPin, RotateCcw, RotateCw } from "lucide-react";
import PlayFrame from "../PlayFrame";
import type { Round } from "./index";
import { Ambulance, Place, RigTop } from "./Art";
import { coordinates, patterns, roads, trips } from "./boards";
import s from "./Town.module.css";

const places = ["Hospital", "School", "Firehouse", "Park", "Police"];

export function FindCall({ variant, ...frame }: Round) {
  const [cols, rows, first] = coordinates[frame.round - 1];
  const [choice, pick] = useState(-1);
  const [hint, show] = useState(false);
  const target = (first + variant) % (rows * cols);
  const row = Math.floor(target / cols) + 1;
  const col = "ABCD"[target % cols];
  const address = (i: number) => "ABCD"[i % cols] + (Math.floor(i / cols) + 1);
  const name = (i: number) => places[(i * 3 + frame.round + variant) % places.length];
  const solved = choice === target;
  const lead = choice === -1 ? "" : `That’s ${address(choice)}. `;
  return (
    <PlayFrame
      {...frame}
      solved={solved}
      task={`Where’s the ambulance stop? Tap ${col} ${row}.`}
      message={
        solved
          ? `3935 found the ${name(target).toLowerCase()}${name(target) === "Police" ? " station" : ""}!`
          : lead + (hint ? "Tap where the yellow lines meet." : `Look under ${col} and across from ${row}.`)
      }
      onHint={() => show(true)}
    >
      <div className={s.map} style={{ gridTemplateColumns: `32px repeat(${cols},1fr)`, maxWidth: 42 + cols * 108 }}>
        <MapPin aria-hidden fill="#ff684a" />
        {"ABCD"
          .slice(0, cols)
          .split("")
          .map((letter) => (
            <strong key={letter} data-lit={hint && letter === col}>
              {letter}
            </strong>
          ))}
        {Array.from({ length: cols * rows }, (_, i) => {
          const sameRow = Math.floor(i / cols) + 1 === row;
          const sameCol = i % cols === target % cols;
          return (
            <div key={i} style={{ display: "contents" }}>
              {i % cols === 0 && <strong data-lit={hint && sameRow}>{Math.floor(i / cols) + 1}</strong>}
              <button
                type="button"
                aria-label={address(i) + " " + name(i)}
                disabled={solved}
                onClick={() => pick(i)}
                data-lit={hint && (sameCol || sameRow)}
                data-hint={hint && target === i}
                data-miss={choice === i && !solved}
              >
                {solved && target === i ? <Ambulance /> : <Place name={name(i)} />}
              </button>
            </div>
          );
        })}
      </div>
    </PlayFrame>
  );
}

const lightNames = ["off", "red circle", "blue diamond"];
function Lamp({ value }: { value: number }) {
  return (
    <span className={s.lamp} data-light={value}>
      {value === 1 ? <Circle fill="white" aria-hidden /> : value === 2 ? <Diamond fill="white" aria-hidden /> : null}
    </span>
  );
}

export function MirrorMedic({ variant, ...frame }: Round) {
  const [history, setHistory] = useState<number[]>([]);
  const [hint, show] = useState(false);
  const model = patterns[frame.round - 1].map((row) => (variant % 2 ? [...row].reverse() : row));
  const bars = model.map((line, i) => {
    const goal = [...line].reverse();
    const clicks = history.filter((row) => row === i).length;
    const start = 1 + ((variant + i) % (goal.length - 1));
    const offset = (start + goal.length - (clicks % goal.length)) % goal.length;
    const lights = [...goal.slice(offset), ...goal.slice(0, offset)];
    return { lights, offset };
  });
  const miss = bars.findIndex((bar) => bar.offset !== 0);
  const solved = miss < 0;
  const describe = (line: number[]) => line.map((v) => lightNames[v]).join(", ");
  return (
    <PlayFrame
      {...frame}
      task="Slide each light bar to make a mirror image."
      message={
        solved
          ? "Both sides of 3935 match!"
          : hint
            ? `Tap row ${miss + 1} ${bars[miss].offset === 1 ? "once" : bars[miss].offset + " times"}.`
            : "Tap a bar on the right. The end light moves to the front."
      }
      solved={solved}
      onHint={() => show(true)}
      onUndo={history.length ? () => setHistory(history.slice(0, -1)) : undefined}
    >
      <div className={s.mirror}>
        <div className={s.mirrorTop}>
          <Ambulance /> 3935
        </div>
        <div className={s.lights}>
          {model.map((line, r) => (
            <div key={r} style={{ display: "contents" }}>
              <div role="img" aria-label={`Left row ${r + 1}, ${describe(line)}`} data-hint={hint && miss === r}>
                {line.map((v, j) => (
                  <Lamp key={j} value={v} />
                ))}
              </div>
              <i aria-hidden />
              <button
                type="button"
                disabled={!bars[r].offset}
                data-hint={hint && miss === r}
                onClick={() => setHistory([...history, r])}
                aria-label={`Slide row ${r + 1} right. ${describe(bars[r].lights)}`}
              >
                {bars[r].lights.map((v, j) => (
                  <Lamp key={j} value={v} />
                ))}
                {bars[r].offset ? <ArrowRight aria-hidden strokeWidth={3} /> : <Check aria-hidden strokeWidth={3} />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </PlayFrame>
  );
}

function TripArt({ count, marked }: { count: number; marked: boolean }) {
  let x = 51,
    y = 64;
  const line = [`${x},${y}`];
  const dots = [];
  for (const [i, d] of [...roads[(count - 4) / 2]].entries()) {
    const dx = d === "E" ? 46 : 0;
    const dy = d === "S" ? 46 : d === "N" ? -46 : 0;
    x += dx;
    y += dy;
    line.push(`${x},${y}`);
    dots.push(
      <g key={i} transform={`translate(${x - dx / 2} ${y - dy / 2})`}>
        <circle r={marked ? 11 : 7} fill="#ffde3b" stroke="#122957" strokeWidth="1.5" />
        {marked && (
          <text textAnchor="middle" y="5" fill="#122957" fontWeight="1000" fontSize="14">
            {i + 1}
          </text>
        )}
      </g>,
    );
  }
  return (
    <svg viewBox="0 0 290 128" aria-hidden>
      <rect width="290" height="128" fill="#b8e788" />
      <path fill="#73cffe" d="M0 85Q30 103 44 128H0ZM290 43Q266 36 251 0H290Z" />
      {[15, 126, 165, 269].map((v, i) => (
        <g key={v} transform={`translate(${v} ${i === 3 ? 97 : 14})`}>
          <rect x="-2" y="0" width="4" height="15" fill="#9f7047" />
          <circle r="10" fill="#319455" />
          <circle r="6" cx="-2" cy="-3" fill="#6bc455" />
        </g>
      ))}
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <polyline points={line.join(" ")} stroke="#fff5cc" strokeWidth="28" />
        <polyline points={line.join(" ")} stroke="#385675" strokeWidth="22" />
      </g>
      {dots}
      <svg x="0" y="46" width="49" height="37">
        <Ambulance />
      </svg>
      <svg x="245" y="40" width="45" height="48">
        <Place name="Hospital" />
      </svg>
    </svg>
  );
}

export function ShortestTrip({ variant, ...frame }: Round) {
  const [choice, select] = useState(0);
  const [hint, show] = useState(false);
  const options = trips[frame.round - 1];
  const best = Math.min(...options);
  const solved = choice === best;
  return (
    <PlayFrame
      {...frame}
      task="Which ambulance route to the hospital is shortest?"
      message={
        solved
          ? `Just ${best} blocks to meet the doctor!`
          : choice
            ? `That road has ${choice} dots. Find one with fewer.`
            : "Each dot is one block. Tap the road with the fewest dots."
      }
      solved={solved}
      onHint={() => show(true)}
    >
      <div className={s.trips}>
        {(variant % 2 ? [...options].reverse() : options).map((count, i) => (
          <button
            type="button"
            key={count}
            aria-label={`Road ${i + 1} with ${count} dots`}
            disabled={solved}
            onClick={() => select(count)}
            data-hint={solved && choice === count}
            data-miss={!solved && choice === count}
          >
            <TripArt count={count} marked={hint || choice === count} />
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}

const directions = ["up", "right", "down", "left"];
const destinations = ["School", "Hospital", "Park", "Firehouse"];
export function TurnRig({ variant, ...frame }: Round) {
  const start = (frame.round - 1 + variant) % 4;
  const target = (start + [1, 3, 2, 1][frame.round - 1]) % 4;
  const [angle, turn] = useState(start);
  const [feedback, say] = useState("");
  const [won, arrive] = useState(false);
  const heading = ((angle % 4) + 4) % 4;
  const here = (i: number) => destinations[(frame.round - 1 + i - target + 4) % 4];
  const remaining = (target - heading + 4) % 4;
  const advice = [
    "You’re lined up! Tap Go.",
    "Turn right once.",
    "Turn twice in the same direction.",
    "Turn left once.",
  ][remaining];
  function rotate(step: number) {
    turn(angle + step);
    say("");
  }
  return (
    <PlayFrame
      {...frame}
      task={`Point the ambulance at the ${here(target).toLowerCase()}. Then tap Go!`}
      solved={won}
      onHint={() => say(advice)}
      message={
        won
          ? `3935 reached the ${here(target).toLowerCase()}!`
          : feedback || `The arrow points ${directions[heading]} to the ${here(heading).toLowerCase()}.`
      }
    >
      <div className={s.junction}>
        {directions.map((d, i) => (
          <div key={d} className={s.destination} data-dir={d} data-target={target === i}>
            <Place name={here(i)} />
            <span>{here(i)}</span>
          </div>
        ))}
        <div className={s.driver} data-dir={won ? directions[target] : "center"} aria-hidden>
          <div style={{ transform: `rotate(${angle * 90}deg)` }}>
            <ArrowBigUp fill="#ffde28" strokeWidth={2.5} />
            <RigTop />
          </div>
        </div>
      </div>
      <div className={s.bar}>
        <button type="button" disabled={won} onClick={() => rotate(-1)}>
          <RotateCcw size={19} aria-hidden />
          Left
        </button>
        <button
          type="button"
          className={s.go}
          disabled={won}
          onClick={() => (remaining ? say("Not quite. " + advice) : arrive(true))}
        >
          {won ? <Check aria-hidden /> : "Go!"}
        </button>
        <button type="button" disabled={won} onClick={() => rotate(1)}>
          Right
          <RotateCw size={19} aria-hidden />
        </button>
      </div>
    </PlayFrame>
  );
}
