import { GearArt, RigArt } from "../../GearArt";
import { gear } from "@/lib/kids/gear";
import PlayFrame from "../PlayFrame";
import { canStack, caseParts, findSpot, insert, packable, stations } from "./mechanics";
import { useBuild, type Props } from "./play";
import s from "./build.module.css";

const colors = ["#ffd84a", "#76ddff", "#a4eba0", "#ff9dc0", "#c6b6ff"];
const supplies = [gear[0], gear[1], gear[4], gear[5], gear[6]];

export function Fit(props: Props) {
  const { width, parts, empty } = caseParts(props.level);
  const {
    value: { grid, id },
    frame,
    play,
    help,
    tell,
  } = useBuild(props, { grid: empty, id: 0 });
  const done = id < 0;
  const target = !done && help ? findSpot(grid, width, parts, id) : -1;
  const name = supplies[id]?.name.toLowerCase();
  function place(pos: number) {
    if (done) return;
    const next = insert(grid, width, parts[id], id, pos);
    if (!next) return tell("It bumps an edge or another piece. Try a new spot.");
    if (!packable(next, width, parts)) return tell("Leave room for the other gear. Try a different spot.");
    play({ grid: next, id: parts.findIndex((_, i) => !next.includes(i)) });
  }

  return (
    <PlayFrame
      {...frame(
        "Fill the EMS case. Tap where the gear picture goes.",
        done,
        "A perfect fit!",
        `Put the ${name} in spot ${target + 1}.`,
        `Find a spot for the ${name}. The blocks come with it!`,
      )}
    >
      <div className={s.pack}>
        <div className={s.case}>
          <div className={s.cells} style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }}>
            {grid.map((item, i) => (
              <button
                type="button"
                key={i}
                disabled={item >= 0}
                data-clue={i === target}
                aria-label={`Spot ${i + 1}${item < 0 ? "" : ", " + supplies[item].name}`}
                onClick={() => place(i)}
                style={{ background: colors[item] }}
              >
                {item < 0 ? i + 1 : grid.indexOf(item) === i ? <GearArt id={supplies[item].id} /> : <i />}
              </button>
            ))}
          </div>
        </div>
        <div className={s.parts} role="group" aria-label="Pick a gear piece">
          {parts.map((part, i) => {
            const min = Math.min(...part.map((p) => p[0]));
            return (
              <button
                type="button"
                key={i}
                aria-label={supplies[i].name}
                aria-pressed={id === i}
                disabled={grid.includes(i)}
                onClick={() => {
                  if (i !== id) play({ grid, id: i });
                }}
              >
                <span>
                  {part.map(([x, y], k) => (
                    <i key={k} style={{ gridColumn: x - min + 1, gridRow: y + 1, background: colors[i] }}>
                      {!k && <GearArt id={supplies[i].id} />}
                    </i>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </PlayFrame>
  );
}

export function Stacks(props: Props) {
  const { heights, blocks } = stations[props.level];
  const { value, play, help, frame, tell } = useBuild<number[]>(props, []);
  const size = blocks[value.length];
  const space = heights.map((h, i) => value.reduce((n, bay, j) => (bay === i ? n - blocks[j] : n), h));
  const done = value.length === blocks.length;
  function possible(i: number) {
    return (
      space[i] >= size &&
      canStack(
        space.map((v, j) => (j === i ? v - size : v)),
        blocks.slice(value.length + 1),
      )
    );
  }
  const guide = help && !done ? heights.findIndex((_, i) => possible(i)) : -1;
  function build(i: number) {
    if (space[i] < size) return tell("Too tall! Try a bay with more room.");
    if (!possible(i)) return tell("Save that space for a taller block.");
    play([...value, i]);
  }
  return (
    <PlayFrame
      {...frame(
        "Build the EMS station. Tap a bay to add the next block.",
        done,
        "The station is built!",
        `Try bay ${guide + 1}.`,
        `Add ${size} ${size === 1 ? "floor" : "floors"}. Fill the dotted spaces.`,
      )}
    >
      <div className={s.stacks}>
        <div className={s.queue} aria-label="Floor blocks">
          {!done && <b>Next</b>}
          {blocks.slice(value.length).map((n, i) => (
            <span key={i} aria-label={n + (n === 1 ? " floor" : " floors")} style={{ background: colors[n - 1] }}>
              {n}
              <i aria-hidden>{"•".repeat(n)}</i>
            </span>
          ))}
          {done && <b>MILLSTADT EMS</b>}
        </div>
        <div className={s.towers}>
          {heights.map((h, i) => (
            <button
              type="button"
              key={i}
              data-clue={i === guide}
              disabled={!space[i]}
              aria-label={`Bay ${i + 1}, ${space[i]} empty floors`}
              onClick={() => build(i)}
            >
              {Array.from({ length: space[i] }, (_, k) => (
                <span key={k} className={s.empty} />
              ))}
              {value
                .map(
                  (bay, j) =>
                    bay === i && (
                      <span className={s.block} style={{ background: colors[blocks[j] - 1] }} key={"b" + j}>
                        {Array.from({ length: blocks[j] }, (_, k) => (
                          <i key={k} />
                        ))}
                      </span>
                    ),
                )
                .reverse()}
              <b>{i + 1}</b>
              <RigArt />
            </button>
          ))}
        </div>
      </div>
    </PlayFrame>
  );
}
