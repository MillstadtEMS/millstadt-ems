import { useEffect, useEffectEvent, useRef } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, PawPrint } from "lucide-react";
import { directions, step, type Board, type Direction } from "./MazeMaps";
import s from "./Maze.module.css";

const icons = { up: ArrowUp, left: ArrowLeft, down: ArrowDown, right: ArrowRight };

export function Arrow({ direction }: { direction: Direction }) {
  const Icon = icons[direction];
  return <Icon strokeWidth={3.5} aria-hidden />;
}

export function Pad({ move, hint, locked, code = false }: {
  move: (d: Direction) => void; hint?: Direction; locked: boolean; code?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const keydown = useEffectEvent((event: KeyboardEvent) => {
    if (locked || event.altKey || event.ctrlKey || event.metaKey || root.current?.closest("[inert]")) return;
    if (document.activeElement !== document.body && root.current?.closest("dialog") !== document.activeElement?.closest("dialog")) return;
    const direction = directions.find(d => event.key.toLowerCase() === "arrow" + d);
    if (!direction) return;
    event.preventDefault();
    if (!event.repeat) move(direction);
  });
  useEffect(() => {
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);
  return (
    <div className={code ? s.line : s.pad} role="group" aria-label={code ? "Add an arrow" : "Move Patch"}>
      {directions.map(d => (
        <button type="button" key={d} disabled={locked} aria-label={`${code ? "Add" : "Move"} ${d}`}
          data-hint={hint === d} onClick={() => move(d)}>
          <Arrow direction={d} />
        </button>
      ))}
    </div>
  );
}

export function location(board: Board, i: number) {
  return `row ${Math.floor(i / board.cols) + 1}, column ${i % board.cols + 1}`;
}

export function MazeBoard({ board, pos, path, hint, onWalk, won }: {
  board: Board; pos: number; path: number[]; hint?: Direction; onWalk?: (d: Direction) => void; won: boolean;
}) {
  const { cols, rows, cells, goal } = board;
  const puppy = !!onWalk;
  const destination = path[path.length - 1];
  const center = (i: number) => `${i % cols + .5},${Math.floor(i / cols) + .5}`;
  return (
    <div className={s.board} data-park={puppy} role="group"
      aria-label={`${puppy ? "Doghouse" : "Flag"} at ${location(board, goal)}. ${puppy ? "Hedges" : "Cones"} at ${Array.from(cells, (c,i) => c === "#" ? location(board,i) : "").filter(Boolean).join(" and ")}.`}
      style={{ aspectRatio: `${cols}/${rows}`, gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)` }}>
      {Array.from(cells, (c,i) => {
        const d = puppy && !won ? directions.find(dir => step(board,pos,dir) === i) : undefined;
        return (
          <div key={i} className={s.tile} data-wall={c === "#"} data-goal={i === goal && !won}>
            {c === "#" ? puppy ? <Hedge flower={i % 3 !== 2} /> : <Cone />
              : i === goal && !won ? puppy ? <House /> : <Flag className={s.flag} fill="#fc5946" strokeWidth={2.8} aria-hidden />
              : i !== pos && puppy && path.includes(i) ? <PawPrint className={s.trail} aria-hidden />
              : null}
            {d && <button type="button" aria-label={`Walk ${d} to ${location(board,i)}`} onClick={() => onWalk?.(d)}
              data-hint={hint === d} className={s.walk}><Arrow direction={d} /></button>}
          </div>
        );
      })}
      {!puppy && path.length > 1 && (
        <svg className={s.track} viewBox={`0 0 ${cols} ${rows}`} aria-hidden>
          <polyline points={path.map(center).join(" ")} stroke="#2163ac" strokeWidth=".08" strokeDasharray=".12 .08" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {destination !== goal && <circle cx={destination % cols + .5} cy={Math.floor(destination / cols) + .5} r=".17" fill="#ffeb57" stroke="#122957" strokeWidth=".05" />}
        </svg>
      )}
      <div aria-hidden className={s.player} style={{width: 100/cols + "%", height: 100/rows + "%", left: (pos % cols)*100/cols+"%", top: Math.floor(pos / cols)*100/rows+"%"}}>
        {puppy ? <Patch /> : <Truck />}
      </div>
    </div>
  );
}

function Patch() {
  return (
    <svg viewBox="0 0 100 100" stroke="#122957" strokeWidth="3.7" fill="#ffae3c" strokeLinejoin="round">
      <ellipse cx="50" cy="89" rx="35" ry="6" fill="#704e31" stroke="none" opacity=".24" />
      <path d="M26 76Q50 66 74 76V85Q50 94 26 85Z" fill="#165888" />
      <circle cx="50" cy="86" r="7" fill="#ffde2a" />
      <path d="M15 49C4 27 6 4 14 6Q24 4 38 23Q50 19 62 23Q76 4 86 6C94 4 96 27 85 49Q100 76 63 81Q50 88 37 81Q0 76 15 49Z" />
      <path d="M18 37Q13 22 17 14Q24 15 32 27ZM82 37Q87 22 83 14Q76 15 68 27Z" fill="#fd8773" stroke="none" />
      <path d="M44 24H56L60 52C90 50 89 73 63 79Q50 85 37 79C11 73 10 50 40 52Z" fill="#fff8df" stroke="none" />
      {[32,68].map(x => <g key={x}><ellipse cx={x} cy="45" rx="7" ry="9" fill="#35201b"/><circle cx={x+2} cy="41" r="3" fill="white" stroke="none" /></g>)}
      <path d="M35 60Q50 69 65 60Q63 78 50 77Q37 78 35 60Z" fill="#ff7c85" />
      <path d="M42 54Q50 49 58 54Q56 62 50 62Q44 62 42 54Z" fill="#122957" />
    </svg>
  );
}

function House() {
  return (
    <svg viewBox="0 0 100 100" stroke="#122957" strokeWidth="4" strokeLinejoin="round" aria-hidden>
      <path d="M15 43L50 21L85 43V89H15Z" fill="#ffc552"/>
      <path d="M5 43L50 8L95 43L88 52L50 24L12 52Z" fill="#ff5346"/>
      <path d="M34 89V68A16 16 0 0 1 66 68V89Z" fill="#713734"/>
      <path d="M43 39Q38 31 34 38Q28 44 36 46Q41 50 44 45H56Q59 50 64 46Q72 44 66 38Q62 31 57 39Z" fill="white" strokeWidth="2"/>
    </svg>
  );
}

function Hedge({ flower }: { flower: boolean }) {
  return (
    <svg viewBox="0 0 100 100" strokeWidth="3" aria-hidden>
      <rect x="2" y="2" width="96" height="96" rx="18" fill="#177345" stroke="#135436" />
      <rect x="4" y="3" width="92" height="80" rx="18" fill="#48b84c" />
      <path d="M10 41Q6 7 33 10H55M75 59l8-12M35 66l-7-10" stroke="#92e461" strokeWidth="8" strokeLinecap="round" fill="none" />
      {flower && <g fill="#fff7ea">{[0,90,180,270].map(a => <circle key={a} cx="61" cy="22" r="7" transform={`rotate(${a} 61 31)`} />)}<circle cx="61" cy="31" r="6" fill="#ffc200" /></g>}
    </svg>
  );
}

function Truck() {
  return (
    <svg viewBox="0 0 100 100" stroke="#122957" strokeWidth="4" strokeLinejoin="round">
      <path d="M6 20H58V32H75L84 51L94 55V76H6Z" fill="#ffee34" />
      <path d="M7 21H57V55H7Z" fill="#263954" />
      <path d="M31 25V51M20 31L42 45M42 31L20 45" stroke="white" strokeWidth="6" />
      <path d="M59 34H74L81 51H59Z" fill="#75deff" />
      <path d="M14 17V11H29V17" fill="#fe4641" /><path d="M35 17V11H50V17" fill="#2787f8" />
      {[24,73].map(x => <g key={x}><circle cx={x} cy="76" r="12" fill="#253347"/><circle cx={x} cy="76" r="5" fill="#c9ddea" stroke="none"/></g>)}
    </svg>
  );
}

function Cone() {
  return (
    <svg viewBox="0 0 100 100" stroke="#122957" strokeWidth="4" strokeLinejoin="round" aria-hidden>
      <ellipse cx="50" cy="82" rx="41" ry="9" fill="#122957" opacity=".2" stroke="none"/>
      <path d="M22 71H78L59 17Q50 8 41 17Z" fill="#ff612c"/>
      <path d="M41 24H59L62 34H38ZM33 48H67L71 59H29Z" fill="white" stroke="none"/>
      <rect x="10" y="68" width="80" height="12" rx="5" fill="#f9662e"/>
    </svg>
  );
}
