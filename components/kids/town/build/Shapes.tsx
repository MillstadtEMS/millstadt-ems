import { Heart, Star, Zap } from "lucide-react";
import PlayFrame from "../PlayFrame";
import { useBuild, type Props } from "./play";
import s from "./build.module.css";

const navy = "#122957";
const yellow = "#ffe228";
const names = ["box", "cab", "wheel", "oval", "tail", "rotor", "roof", "garage", "tower", "hull", "ring"];
const fleet = [
  {
    name: "ambulance 3935",
    bits: [
      [0, 22, 40, 300, 180],
      [1, 322, 77, 249, 143],
      [2, 85, 200, 102, 102],
      [2, 403, 200, 102, 102],
    ],
  },
  {
    name: "flight nurse’s EMS helicopter",
    bits: [
      [4, 25, 124, 228, 110],
      [3, 253, 102, 303, 181],
      [5, 209, 7, 362, 98],
    ],
  },
  {
    name: "ambulance station",
    bits: [
      [6, 78, 15, 444, 104],
      [8, 78, 119, 108, 180],
      [7, 186, 119, 228, 180],
      [8, 414, 119, 108, 180],
    ],
  },
  {
    name: "fire crew’s EMS rescue boat",
    bits: [
      [9, 16, 203, 568, 108],
      [0, 120, 43, 212, 160],
      [1, 332, 81, 177, 122],
      [10, 16, 96, 103, 103],
    ],
  },
];

function Part({ i, ghost = false }: { i: number; ghost?: boolean }) {
  const shapes = [
    <rect key="mod" x="2" y="3" width="96" height="94" rx="6" fill={yellow} />,
    <path key="cab" d="M2 97V4H61L80 45L98 51V97Z" fill={yellow} />,
    <circle key="wheel" cx="50" cy="50" r="46" fill={navy} />,
    <ellipse key="cabin" cx="50" cy="50" rx="48" ry="47" fill="#ff5946" />,
    <path key="tail" d="M2 5H27L40 39H98V74H12Z" fill="#ff5946" />,
    <path key="rotor" d="M2 50L47 24H53L98 50V70H54V97H46V70H2Z" fill="#354f77" />,
    <path key="roof" d="M1 96L50 5L99 96Z" fill="#f9504a" />,
    <path key="garage" d="M2 98V3H98V98Z" fill="#f7f8ff" />,
    <path key="tower" d="M3 98V3H97V98Z" fill="#ff9754" />,
    <path key="hull" d="M1 5H99L84 95H9Z" fill="#fd5744" />,
    <circle key="buoy" cx="50" cy="50" r="46" fill="#fff" />,
  ];
  const details = [
    <g key="ems">
      <path d="M4 57V10Q4 6 9 6H91Q96 6 96 10L68 57Z" fill={navy} />
      <path d="M12 17H25M75 17H86" stroke="#ff4744" strokeWidth="8" />
      <path d="M27 17H38M63 17H72" stroke="#339aff" strokeWidth="8" />
      <text stroke="none" x="49" y="47" fill="white">
        EMS
      </text>
    </g>,
    <g key="cab">
      <path d="M9 12H57L72 44H9Z" fill="#79e2ff" />
      <text stroke="none" x="46" y="79" fill={navy}>
        3935
      </text>
    </g>,
    <g key="hub">
      <circle cx="50" cy="50" r="29" fill="#c5d8e9" />
      <circle cx="50" cy="50" r="11" fill="#fff" />
    </g>,
    <g key="flight">
      <path d="M53 14Q85 17 91 48H53Z" fill="#adf3ff" />
      <text stroke="none" x="44" y="76" fill="white">
        EMS
      </text>
    </g>,
    <path key="tail" d="M25 16L36 60M47 51H87" stroke={yellow} strokeWidth="9" />,
    <path key="rotor" d="M5 57H15M85 57H95" stroke={yellow} strokeWidth="11" />,
    <path key="roof" d="M29 72H71" stroke="#ffdf39" strokeWidth="9" />,
    <g key="door">
      <path d="M9 99V34H91V99Z" fill="#47658d" />
      <text stroke="none" x="50" y="28" fill={navy}>
        EMS
      </text>
      <g strokeWidth="2">
        <path d="M17 90V46H60V58H73L84 74V90Z" fill={yellow} />
        <path d="M17 46H60V70H17Z" fill={navy} />
        <path d="M22 51H33" stroke="#ff5544" strokeWidth="6" />
        <path d="M43 51H55" stroke="#4bc9ff" strokeWidth="6" />
        <circle cx="31" cy="90" r="7" fill={navy} />
        <circle cx="71" cy="90" r="7" fill={navy} />
      </g>
    </g>,
    <g key="window" fill="#79e2ff">
      <rect x="20" y="13" width="60" height="29" rx="5" />
      <rect x="20" y="56" width="60" height="29" rx="5" />
    </g>,
    <path key="hull" d="M8 32H88" stroke={yellow} strokeWidth="16" />,
    <g key="center">
      <path d="M50 12V88M12 50H88" stroke="#ff6a36" strokeWidth="19" />
      <circle cx="50" cy="50" r="21" fill="#95e0ff" />
    </g>,
  ];
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      stroke={navy}
      strokeLinejoin="round"
      strokeWidth="4"
      textAnchor="middle"
      fontWeight="1000"
      fontSize="22"
    >
      <g className={ghost ? s.ghost : undefined}>{shapes[i]}</g>
      {!ghost && details[i]}
    </svg>
  );
}

export function Shapes(props: Props) {
  const { name, bits } = fleet[props.level];
  const choices = Array.from(new Set(bits.map(([n]) => n))).reverse();
  const {
    value: { built, pick },
    play,
    tell,
    frame,
    help,
  } = useBuild(props, { built: [] as number[], pick: -1 });
  const done = built.length === bits.length;
  const target = bits.findIndex(([part], i) => !built.includes(i) && (pick < 0 || part === pick));
  const answer = names[bits[target]?.[0]];
  function place(i: number) {
    if (pick < 0) return tell("Choose a shape below first.");
    if (pick !== bits[i][0]) return tell("Try a different outline for that shape.");
    play({ built: [...built, i], pick: -1 });
  }
  return (
    <PlayFrame
      {...frame(
        `Build the ${name}. Pick a shape, then tap its spot.`,
        done,
        "You built it!",
        pick < 0 ? `Pick the ${answer}.` : `Tap spot ${target + 1}.`,
        pick < 0 ? "Pick a shape below." : `Where does the ${names[pick]} fit?`,
      )}
    >
      <div className={s.scene} data-water={props.level === 3}>
        {bits.map(([part, x, y, w, h], i) => (
          <button
            key={i}
            type="button"
            aria-label={`Spot ${i + 1}, ${names[part]}`}
            disabled={built.includes(i)}
            data-clue={help && pick >= 0 && target === i}
            onClick={() => place(i)}
            style={{ left: x / 6 + "%", top: y / 3.2 + "%", width: w / 6 + "%", height: h / 3.2 + "%" }}
          >
            <Part i={part} ghost={!built.includes(i)} />
            {!built.includes(i) && <b>{i + 1}</b>}
          </button>
        ))}
      </div>
      <div className={s.shapeTray}>
        {choices.map((part) => (
          <button
            type="button"
            key={part}
            aria-pressed={part === pick}
            data-clue={help && pick < 0 && names[part] === answer}
            disabled={!bits.some(([v], i) => part === v && !built.includes(i))}
            onClick={() => play({ built, pick: part === pick ? -1 : part })}
          >
            <span style={{ width: [2, 10].includes(part) ? "50%" : part === 8 ? "33%" : "100%" }}>
              <Part i={part} />
            </span>
            {names[part]}
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}

const mirrors = [
  ["10", "11", "01"],
  ["01", "11", "10", "11"],
  ["100", "011", "111", "001"],
  ["101", "010", "110", "011", "001"],
];

export function Badges(props: Props) {
  const plan = mirrors[props.level];
  const icons = [Heart, Star, Zap, Heart];
  const Mark = icons[props.level];
  const goal = plan.map((row) => [...row].reverse().join("")).join("");
  const { value, play, frame, help } = useBuild(props, "0".repeat(goal.length));
  const wrong = [...goal].findIndex((item, i) => item !== value[i]);
  const w = plan[0].length;
  const guide =
    wrong >= 0
      ? `${value[wrong] === "1" ? "Erase" : "Stamp"} row ${Math.floor(wrong / w) + 1}, spot ${(wrong % w) + 1}.`
      : "";
  return (
    <PlayFrame
      {...frame(
        "Make the right side of the EMS patch look like a mirror.",
        value === goal,
        "The two sides match!",
        guide,
        "Tap to stamp. Tap again to erase.",
      )}
    >
      <div className={s.patch}>
        <b>✦ &nbsp; MILLSTADT EMS &nbsp; ✦</b>
        {plan.map((row, y) => (
          <div key={y}>
            {[...row].map((digit, x) => (
              <span
                key={x}
                role="img"
                aria-label={`Row ${y + 1}, left spot ${x + 1}: ${digit === "1" ? "stamp" : "blank"}`}
              >
                {digit === "1" && <Mark aria-hidden />}
              </span>
            ))}
            <i aria-hidden />
            {[...row].map((_, x) => {
              const index = y * w + x;
              return (
                <button
                  type="button"
                  key={x}
                  disabled={value === goal}
                  aria-pressed={value[index] === "1"}
                  data-clue={help && wrong === index}
                  aria-label={`Row ${y + 1}, right spot ${x + 1}`}
                  onClick={() => play([...value].map((v, j) => (j === index ? (v === "1" ? "0" : "1") : v)).join(""))}
                >
                  {value[index] === "1" && <Mark aria-hidden />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </PlayFrame>
  );
}

const drawings = [
  {
    name: "medic bag",
    color: "#f75e55",
    points: [
      [17, 24],
      [83, 24],
      [83, 81],
      [17, 81],
    ],
  },
  {
    name: "ambulance",
    color: "#ffe135",
    points: [
      [10, 21],
      [57, 21],
      [57, 43],
      [79, 43],
      [90, 77],
      [10, 77],
    ],
  },
  {
    name: "little EMS heart",
    color: "#ff5f89",
    points: [
      [50, 84],
      [11, 45],
      [18, 16],
      [35, 12],
      [50, 33],
      [65, 12],
      [82, 16],
      [89, 45],
    ],
  },
  {
    name: "EMS award star",
    color: "#ffdc35",
    points: [
      [50, 11],
      [62, 38],
      [89, 38],
      [69, 58],
      [76, 87],
      [50, 71],
      [24, 87],
      [31, 58],
      [11, 38],
      [38, 38],
    ],
  },
];

export function Dots(props: Props) {
  const { name, color, points } = drawings[props.level];
  const { value, play, tell, help, frame } = useBuild(props, 0);
  const done = value === points.length;
  return (
    <PlayFrame
      {...frame(
        `Draw a ${name}. Tap the dots in order from 1.`,
        done,
        "Picture complete!",
        `Tap number ${value + 1}.`,
        `Find ${value + 1}.`,
      )}
    >
      <div className={s.drawing}>
        <svg
          viewBox="0 0 100 100"
          aria-hidden
          stroke={navy}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        >
          {done && props.level === 0 && <path d="M35 24V12Q35 9 40 9H60Q65 9 65 12V24" strokeWidth="5" />}
          {done ? (
            <polygon points={points.map((p) => p.join(",")).join(" ")} fill={color} />
          ) : (
            <polyline
              points={points
                .slice(0, value)
                .map((p) => p.join(","))
                .join(" ")}
            />
          )}
          {done && (
            <>
              {props.level === 0 && (
                <path d="M18 67H82M50 34V57M40 40L60 51M40 51L60 40" strokeWidth="4" stroke="#fff" />
              )}
              {props.level === 1 && (
                <g fill={navy}>
                  <path d="M10 21H57V54H10Z" />
                  <path d="M61 47H75L79 56H61Z" fill="#7ddfff" />
                  <circle cx="26" cy="76" r="9" />
                  <circle cx="72" cy="76" r="9" />
                  <text x="33" y="42" stroke="none" fill="white" fontSize="11" textAnchor="middle">
                    EMS
                  </text>
                </g>
              )}
              {props.level === 2 && <path d="M29 47H40L45 36L51 59L57 44H71" stroke="#fff" strokeWidth="4" />}
              {props.level === 3 && (
                <g fill={navy}>
                  <circle cx="44" cy="47" r="2" />
                  <circle cx="56" cy="47" r="2" />
                  <path d="M44 56Q50 63 56 56" fill="none" />
                </g>
              )}
            </>
          )}
        </svg>
        {!done &&
          points.map(([x, y], i) => (
            <button
              key={i}
              type="button"
              disabled={i < value}
              aria-label={`Dot ${i + 1}`}
              data-clue={help && value === i}
              style={{ left: x + "%", top: y + "%" }}
              onClick={() => (i === value ? play(i + 1) : tell(`Look for ${value + 1} first.`))}
            >
              {i + 1}
            </button>
          ))}
      </div>
    </PlayFrame>
  );
}
