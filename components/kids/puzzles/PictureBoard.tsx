import { useRef, useState } from "react";
import { ArrowBigUp, ArrowRight, Check, Move, Lightbulb, Pointer, PartyPopper, RefreshCw } from "lucide-react";
import { fixed, hint, move, newBoard, rounds, type Mode, type Scene } from "./PictureRounds";
import styles from "./PictureBoard.module.css";

// The first six scenes share the local two-column, three-row cover sheet.
// Keep an inset around each scene to avoid neighboring artwork at the seams.
const sheetIndex: Record<Exclude<Scene, "crew" | "badge">, number> = {
  rig: 0, bag: 1, paint: 2, hearts: 3, dispatch: 4, patch: 5,
};

function art(scene: Scene, square = false) {
  if (scene === "badge") return {
    backgroundImage: 'url("/kids-club/kids-club-home.png")',
    backgroundSize: "100% 100%",
  };
  if (scene === "crew") return {
    backgroundImage: 'url("/kids-club/rescue-crew.webp"),linear-gradient(160deg,#7ee9ff,#ebfcff 72%,#a4dc5d 72%)',
    backgroundSize: "100% 100%",
  };
  const index = sheetIndex[scene];
  const column = index % 2;
  const row = Math.floor(index / 2);
  const size = 1254;
  const w = square ? 402 : 603;
  const h = 402;
  const x = (column * 627 + (627 - w) / 2) / (size - w);
  const y = (row * 418 + (418 - h) / 2) / (size - h);
  return {
    backgroundImage: 'url("/kids-club/game-covers.webp")',
    backgroundSize: `${size * 100 / w}% ${size * 100 / h}%`,
    backgroundPosition: `${x * 100}% ${y * 100}%`,
  };
}

type Props = { mode: Mode; onWin: () => void };

export default function PictureBoard({ mode, onWin }: Props) {
  const [level, setLevel] = useState(0);
  const [board, setBoard] = useState(() => newBoard(mode, 0));
  const [selected, setSelected] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [feedback, setFeedback] = useState("");
  const tray = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const set = rounds[mode];
  const { across, down, scene, description, square } = set[level];
  const background = art(scene, square);
  const aspectRatio = square ? "1" : "3 / 2";
  const turn = mode === "turn";
  const count = board.filter((v, i) => fixed(mode, v, i)).length;
  const solved = count === board.length;
  const last = level === set.length - 1;
  const advised = help && !solved ? hint(mode, board, selected) : -1;
  const instructions = turn ? "Tap a tile to turn its arrow up." : "Tap two pieces to swap them.";
  const message = solved ? (last ? "All four pictures fixed!" : "You fixed it!")
    : help ? "Tap the pointing hand."
    : selected !== null ? "Now tap its new spot."
    : feedback || instructions;

  function focusNext() {
    requestAnimationFrame(() => {
      const target = nextButton.current ?? tray.current?.querySelector<HTMLButtonElement>('button[aria-disabled="false"]');
      target?.focus({ preventScroll: true });
    });
  }

  function play(pos: number, keyboard: boolean) {
    if (fixed(mode, board[pos], pos)) return;
    if (!turn && (selected === null || selected === pos)) {
      setSelected(selected === null ? pos : null);
      setFeedback("");
      return;
    }

    const next = move(mode, board, pos, selected);
    const total = next.filter((v, i) => fixed(mode, v, i)).length;
    setBoard(next);
    setSelected(null);
    if (total === next.length) {
      setHelp(false);
      if (last) onWin();
      else focusNext();
      return;
    }

    if (total > count) setFeedback(turn ? "Yes! Turn another tile." : "It fits! Swap two more.");
    else setFeedback(turn ? "Tap it again!" : "Try a different pair.");
    if (keyboard && fixed(mode, next[pos], pos)) focusNext();
  }

  function nextRound() {
    setBoard(newBoard(mode, level + 1));
    setLevel(level + 1);
    setSelected(null);
    setFeedback("");
    setHelp(false);
    focusNext();
  }

  return (
    <div className={styles.game}>
      <div className={styles.bar}>
        <span>Picture {level + 1} of {set.length}</span>
        <div className={styles.progress} aria-hidden>
          {set.map(({ scene: name }, i) => (
            <span key={name} data-current={i === level} data-done={i < level || (i === level && solved)}>
              {i < level || (i === level && solved) ? <Check size={17} strokeWidth={4} /> : i + 1}
            </span>
          ))}
        </div>
      </div>
      <div className={styles.layout}>
        <div className={styles.guide}>
          <div className={styles.example} role="img" aria-label={`Finished picture. ${description}`} style={{ ...background, aspectRatio }} />
          <div className={styles.note}>
            <div role="status" aria-live="polite" aria-atomic="true" className={styles.words}>
              {message}
              <span className="sr-only"> {count} of {board.length} correct.{advised >= 0 && ` Tap spot ${advised + 1}.`}</span>
            </div>
            {!solved && (
              <button type="button" onClick={() => { setHelp(!help); setFeedback(""); }} aria-pressed={help} className={styles.hint}>
                <Lightbulb size={20} fill="#ffdf44" aria-hidden /> {help ? "Hide hint" : "Hint"}
              </button>
            )}
            {solved && !last && (
              <button type="button" className={styles.next} onClick={nextRound} ref={nextButton}>
                Next picture <ArrowRight size={21} strokeWidth={3} aria-hidden />
              </button>
            )}
            {solved && last && <PartyPopper size={38} color="#1264d5" aria-hidden />}
          </div>
        </div>
        <div className={styles.puzzle} data-square={!!square}>
          <div
            className={styles.tray}
            role="group"
            aria-label={`${description}. ${instructions}`}
            ref={tray}
            style={{ gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${down}, minmax(0, 1fr))`, aspectRatio }}
          >
            {board.map((value, pos) => {
              const done = fixed(mode, value, pos);
              const tile = turn ? pos : value;
              const info = turn ? `${4 - value} turn${value === 3 ? "" : "s"} to go` : `belongs in spot ${tile + 1}`;
              return (
                <button
                  type="button"
                  key={pos}
                  aria-label={`Spot ${pos + 1}, ${done ? "fixed" : info}${pos === advised ? ", tap here" : ""}`}
                  aria-disabled={done}
                  aria-pressed={turn ? undefined : pos === selected}
                  tabIndex={done ? -1 : 0}
                  className={styles.tile}
                  data-hint={pos === advised}
                  onClick={(event) => play(pos, event.detail === 0)}
                >
                  <span
                    aria-hidden
                    className={styles.crop}
                    style={turn ? { transform: `rotate(${value * 90}deg)` } : undefined}
                  >
                    <span className={styles.slice} style={{
                      ...background,
                      width: `${across * 100}%`,
                      height: `${down * 100}%`,
                      left: `${-(tile % across) * 100}%`,
                      top: `${-Math.floor(tile / across) * 100}%`,
                    }} />
                    {turn && !done && <ArrowBigUp className={styles.arrow} strokeWidth={2.5} fill="#ffda39" />}
                  </span>
                  {!solved && done && <span aria-hidden className={styles.lock}><Check size={16} strokeWidth={4} /></span>}
                  {pos === selected && <span className={styles.chosen} aria-hidden><Move size={17} /></span>}
                  {pos === advised && <span className={styles.point} aria-hidden><Pointer strokeWidth={2.7} fill="white" /></span>}
                </button>
              );
            })}
            {solved && <span className={styles.finished} role="img" aria-label={description} style={background} />}
          </div>
          <div className={styles.meter} aria-hidden>
            {turn ? <RefreshCw size={17} /> : <Check size={18} strokeWidth={3} />}
            {count} / {board.length} {turn ? "upright" : "in place"}
          </div>
        </div>
      </div>
    </div>
  );
}
