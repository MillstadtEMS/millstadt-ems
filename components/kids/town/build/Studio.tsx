import { Heart, Star, Zap, Shirt, Plus, Equal } from "lucide-react";
import { GearArt, RigArt } from "../../GearArt";
import { gear } from "@/lib/kids/gear";
import PlayFrame from "../PlayFrame";
import { useBuild, type Props } from "./play";
import s from "./build.module.css";

const ink = "#122957";
const caps = ["#ff5948", "#ffdc32", "#53bcff"];
const shirts = ["#254e80", "#20c7b4", "#a0e354"];
const marks = [Heart, Star, Zap];
const items = [gear[6], gear[0], gear[5]];
const choices = [
  ["Red hat", "Yellow hat", "Blue hat"],
  ["Navy shirt", "Teal shirt", "Lime shirt"],
  ["Heart patch", "Star patch", "Bolt patch"],
  items.map((v) => v.name),
];
const crew = [
  { name: "Bea", skin: "#975538", hair: "#3b2735", look: [1, 0] },
  { name: "Jo", skin: "#ffcc94", hair: "#7a392e", look: [2, 2, 0] },
  { name: "Sam", skin: "#cf7b4b", hair: "#38293a", look: [0, 1, 2] },
  { name: "Kai", skin: "#f6b679", hair: "#2e2532", look: [1, 1, 1, 1] },
];

function Hat({ color }: { color: string }) {
  return (
    <g fill={color}>
      <path d="M54 74Q53 18 110 18Q168 18 166 74Z" />
      <path d="M59 63L164 63Q191 73 169 82H63Q44 79 59 63Z" />
      <path d="M110 14V22" strokeWidth="10" />
      <path d="M68 51Q71 40 83 36" fill="none" stroke="#fff" opacity=".72" strokeWidth="7" />
      <text
        x="114"
        y="55"
        fill={ink}
        stroke="#fff"
        strokeWidth="3"
        paintOrder="stroke"
        textAnchor="middle"
        fontSize="23"
        fontWeight="1000"
      >
        EMS
      </text>
    </g>
  );
}

function Item({ row, i }: { row: number; i: number }) {
  const Mark = marks[i];
  if (row === 0)
    return (
      <svg aria-hidden viewBox="36 4 151 86" stroke={ink} strokeLinejoin="round" strokeWidth="5">
        <Hat color={caps[i]} />
      </svg>
    );
  if (row === 1) return <Shirt aria-hidden fill={shirts[i]} strokeWidth={1.6} />;
  if (row === 2) return <Mark aria-hidden fill={caps[i]} strokeWidth={1.6} />;
  return <GearArt id={items[i].id} />;
}

export function Dress(props: Props) {
  const { name, skin, hair, look } = crew[props.level];
  const { value, play, frame, help } = useBuild(
    props,
    look.map(() => -1),
  );
  const misses = look.map((goal, i) => goal !== value[i]);
  const first = misses.indexOf(true);
  const solved = first < 0;
  const clues = look.map((goal, i) => "a " + choices[i][goal].toLowerCase());
  const message = clues.slice(0, -1).join(", ") + " and " + clues[clues.length - 1];
  return (
    <PlayFrame
      {...frame(
        `Medic ${name} needs ${message}.`,
        solved,
        `${name} is ready for the EMS photo!`,
        solved ? "" : `Try the ${choices[first][look[first]].toLowerCase()}.`,
        value.some((v, i) => v >= 0 && misses[i]) ? "Check the clues. Pick a new piece." : "Pick one from each row.",
      )}
    >
      <div className={s.dress}>
        <div className={s.person}>
          <svg
            viewBox="0 0 220 300"
            aria-hidden
            stroke={ink}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M43 279L53 220Q55 190 111 190Q166 190 168 220L178 279Z" fill={skin} />
            <path
              d="M36 237L50 209Q59 193 94 190Q112 215 128 190Q163 193 171 210L185 238L164 249V288H55V249Z"
              fill={shirts[value[1]] ?? "#fff"}
            />
            <path d="M48 223L61 229M160 229L172 223M57 272H161" fill="none" stroke="#ffdd28" strokeWidth="10" />
            <path d="M88 168V188Q109 219 132 188V168Z" fill={skin} />
            <path
              d="M54 102C23 104 25 139 55 140Q60 178 110 182Q161 179 165 140C196 139 196 104 165 102V68H54Z"
              fill={skin}
            />
            <path d="M51 115C22 36 83 15 139 35Q194 42 169 116L152 84Q106 110 82 82L69 107Z" fill={hair} />
            {props.level % 2 === 0 && (
              <g fill={hair}>
                <circle cx="50" cy="89" r="19" />
                <circle cx="172" cy="89" r="19" />
              </g>
            )}
            <g fill={ink} stroke="none">
              <ellipse cx="84" cy="120" rx="7" ry="10" />
              <ellipse cx="136" cy="120" rx="7" ry="10" />
              <circle cx="82" cy="117" r="2.5" fill="white" />
              <circle cx="134" cy="117" r="2.5" fill="white" />
            </g>
            <path d="M96 147Q110 160 124 147" fill="none" />
            <path d="M67 136H77M143 136H153" stroke="#ff8d81" opacity=".68" strokeWidth="9" />
            <Hat color={caps[value[0]] ?? "#fff"} />
            <text
              x="83"
              y="237"
              fill="white"
              stroke={ink}
              strokeWidth="4"
              paintOrder="stroke"
              textAnchor="middle"
              fontSize="19"
              fontWeight="1000"
            >
              EMS
            </text>
          </svg>
          {value[2] >= 0 && (
            <span>
              <Item row={2} i={value[2]} />
            </span>
          )}
          {value[3] >= 0 && (
            <strong>
              <Item row={3} i={value[3]} />
            </strong>
          )}
        </div>
        <div className={s.wardrobe}>
          {look.map((goal, row) => (
            <div key={row} role="group" aria-label={choices[row][goal]}>
              {choices[row].map((name, i) => (
                <button
                  type="button"
                  key={name}
                  disabled={solved}
                  aria-label={name}
                  data-match={value[row] === i ? (goal === i ? "yes" : "no") : undefined}
                  aria-pressed={value[row] === i}
                  data-clue={help && first === row && i === goal}
                  onClick={() => play(value.map((v, k) => (k === row ? i : v)))}
                >
                  <Item row={row} i={i} />
                  <small>{row < 3 ? name.split(" ")[0] : name === "Stethoscope" ? "Scope" : name}</small>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </PlayFrame>
  );
}

const jars = ["red", "blue", "yellow", "white"];
const paints: Record<string, string> = {
  red: "#f63948",
  blue: "#2360ed",
  yellow: "#ffdf26",
  white: "#fff",
  orange: "#ff8a22",
  green: "#44c777",
  purple: "#ad59f1",
  pink: "#ff92cf",
  "sky blue": "#88ceff",
  "pale yellow": "#fff4ab",
};
const mixes: Record<string, string> = {
  "02": "orange",
  "12": "green",
  "01": "purple",
  "03": "pink",
  "13": "sky blue",
  "23": "pale yellow",
};
const posters = [
  ["orange", "sun", "02"],
  ["green", "hills", "12"],
  ["purple", "sky", "01"],
  ["pink", "hearts", "03"],
];

export function Mix(props: Props) {
  const [want, object, recipe] = posters[props.level];
  const { value, play, frame, help } = useBuild<number[]>(props, []);
  const result = mixes[value.slice().sort().join("")];
  const done = result === want;
  const pair = value.length === 1 && recipe.includes(String(value[0]));
  const next = Number(recipe[pair && String(value[0]) === recipe[0] ? 1 : 0]);
  const color = result ? paints[result] : "#fff";
  function dip(i: number) {
    if (value.length !== 1 || (help && !pair)) play([i]);
    else if (value[0] === i) play([]);
    else play([...value, i]);
  }
  return (
    <PlayFrame
      {...frame(
        `Mix two paints for the ${want} ${object} on the EMS poster.`,
        done,
        `You made ${want}!`,
        `Use ${jars[Number(recipe[0])]} and ${jars[Number(recipe[1])]}.`,
        result ? `That made ${result}. Pick two new paints!` : "Tap two different paint pots.",
      )}
    >
      <div className={s.lab}>
        <div className={s.poster}>
          <svg viewBox="0 0 400 230" aria-hidden stroke={ink} strokeWidth="4">
            <rect width="400" height="230" fill={props.level === 2 ? color : "#afeaff"} />
            <circle cx="323" cy="61" r="42" fill={props.level === 0 ? color : "#ffe458"} />
            <path d="M-4 136Q80 24 204 112Q346 71 406 118V235H-4Z" fill={props.level === 1 ? color : "#97dd75"} />
            <path d="M-4 185H405V235H-4Z" fill="#8ca4ca" />
            <path d="M0 213H400" stroke="#fff" strokeWidth="7" strokeDasharray="38 24" />
            {props.level === 3 &&
              [30, 92, 154].map((x) => (
                <path
                  key={x}
                  transform={`translate(${x},25)`}
                  d="M23 11C-1 -19 -16 15 23 44C63 15 46 -19 23 11Z"
                  fill={color}
                />
              ))}
          </svg>
          <RigArt />
        </div>
        <div className={s.equation}>
          <span style={{ background: paints[jars[value[0]]] }}>{value.length === 0 && "?"}</span>
          <Plus aria-hidden />
          <span style={{ background: paints[jars[value[1]]] }}>{value.length < 2 && "?"}</span>
          <Equal aria-hidden />
          <span style={{ background: result ? color : undefined }}>{!result && "?"}</span>
          <b>Goal</b>
          <span style={{ background: paints[want] }} aria-label={want} />
        </div>
        <div className={s.jars}>
          {jars.map((name, i) => (
            <button
              key={name}
              type="button"
              data-clue={help && next === i}
              aria-pressed={value.includes(i)}
              disabled={done}
              onClick={() => dip(i)}
            >
              <i style={{ background: paints[name] }} />
              {name}
            </button>
          ))}
        </div>
      </div>
    </PlayFrame>
  );
}

// Each sticker covers part of its immediate neighbor, so there is exactly one
// fully visible sticker at every step. Later piles wrap around the whole card.
const piles = [
  [
    [25, 50],
    [50, 50],
    [75, 50],
  ],
  [
    [25, 32],
    [50, 32],
    [75, 32],
    [60, 68],
  ],
  [
    [22, 32],
    [36, 67],
    [50, 32],
    [64, 67],
    [78, 32],
  ],
  [
    [21, 31],
    [47, 25],
    [78, 31],
    [77, 66],
    [48, 69],
    [23, 64],
  ],
];
const stickers = [gear[3], gear[5], gear[0], gear[2], gear[6], gear[1], gear[4], gear[7]];

export function Stickers(props: Props) {
  const pile = piles[props.level];
  const { value, play, frame, tell, help } = useBuild(props, pile.length);
  const item = (i: number) => stickers[(i + props.level) % stickers.length];
  return (
    <PlayFrame
      {...frame(
        "Uncover ambulance 3935. Peel the top gear sticker first.",
        value === 0,
        "There’s 3935!",
        value ? `Tap the ${item(value - 1).name.toLowerCase()}.` : "",
        "Find the sticker with nothing on top of it.",
      )}
    >
      <div className={s.stickers}>
        <RigArt />
        {pile.slice(0, value).map(([x, y], i) => (
          <button
            type="button"
            key={i}
            aria-label={item(i).name + (i === value - 1 ? ", top sticker" : ", partly covered")}
            data-clue={help && i === value - 1}
            style={{ left: x + "%", top: y + "%", background: ["#fff4b0", "#ffccd9", "#d6eaff", "#bbf7ee"][i % 4] }}
            onClick={() =>
              i === value - 1 ? play(value - 1) : tell("Another sticker covers its edge. Look for a whole circle.")
            }
          >
            <GearArt id={item(i).id} />
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}
