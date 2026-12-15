import { useEffect, useRef, useState, type ComponentType } from "react";
import { ArrowRight, Check, Eye, Lightbulb, Star, X } from "lucide-react";
import type { Gear } from "@/lib/kids/gear";
import { GearArt } from "../GearArt";
import { pictureRounds, type PictureRound } from "./ShadowRounds";
import styles from "./ShadowGames.module.css";

type Phase = "study" | "play" | "solved";
export type StageProps = { round: PictureRound; phase: Phase; peek: boolean };

export default function ShadowBoard({ mode, Stage, onWin }: {
  mode: "shadow" | "missing";
  Stage: ComponentType<StageProps>;
  onWin: () => void;
}) {
  const study = mode === "missing";
  const [rounds, setRounds] = useState<PictureRound[]>([]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(study ? "study" : "play");
  const [misses, setMisses] = useState<Gear[]>([]);
  const [peek, setPeek] = useState(false);
  const action = useRef<HTMLButtonElement>(null);
  const choices = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => { setRounds(pictureRounds(mode)); }, [mode]);

  useEffect(() => {
    if (!started.current) return;
    const target = phase === "play"
      ? choices.current?.querySelector<HTMLButtonElement>("button:not([aria-disabled=true])")
      : action.current;
    target?.focus({ preventScroll: true });
  }, [index, phase]);

  const round = rounds[index];
  if (!round) return <div role="status">Getting the pictures ready…</div>;

  const solved = phase === "solved";
  const done = solved && index + 1 === rounds.length;
  const count = solved ? index + 1 : index;
  const prompt = solved ? `You got it! ${round.answer.name}!`
    : phase === "study" ? "Remember these pictures."
    : misses.length > 0 ? `Try again! ${round.answer.hint}`
    : study ? "Which picture is missing?"
    : peek ? "Find the same picture."
    : "Which EMS tool fits the shadow?";

  function choose(item: Gear) {
    if (phase !== "play" || misses.includes(item)) return;
    started.current = true;
    if (item !== round.answer) {
      setMisses([...misses, item]);
      return;
    }
    setPhase("solved");
    if (index + 1 === rounds.length) onWin();
  }

  function proceed() {
    started.current = true;
    if (phase === "study") {
      setPhase("play");
    } else if (solved && !done) {
      setIndex(index + 1);
      setPhase(study ? "study" : "play");
      setMisses([]);
      setPeek(false);
    } else if (!solved) {
      if (study) setPhase("study");
      else setPeek(!peek);
    }
  }

  return (
    <div className={styles.game}>
      <div className={styles.top}>
        <div className={styles.stars} role="img" aria-label={`${count} of ${rounds.length} pictures found`}>
          {rounds.map((r, i) => (
            <Star key={r.answer.id} aria-hidden fill={i < count ? "#ffda39" : "#edf3ff"} strokeWidth={2.5} />
          ))}
        </div>
        {done ? <span className={styles.done}><Check aria-hidden /> All done!</span> : phase === "study" ?
          <span className={styles.look}><Eye aria-hidden /> Look!</span> :
          <button
            ref={action} type="button" className={styles.control} onClick={proceed}
            aria-pressed={!study && !solved ? peek : undefined}
            data-next={solved}
          >
            {solved ? <>Next <ArrowRight aria-hidden /></> :
              study ? <><Eye aria-hidden /> Peek</> :
              <><Lightbulb aria-hidden /> {peek ? "Shadow" : "Hint"}</>}
          </button>}
      </div>
      <Stage round={round} phase={phase} peek={peek} />
      <div className={styles.prompt} role="status" aria-atomic="true">
        <span>{prompt}</span>
      </div>
      {phase === "study" ? (
        <div className={styles.readyArea}>
          <button ref={action} type="button" className={styles.ready} onClick={proceed}>
            Ready! <ArrowRight aria-hidden strokeWidth={3} />
          </button>
        </div>
      ) : (
        <div ref={choices} role="group" aria-label="Choose a picture" className={styles.choices}>
          {round.choices.map(item => {
            const wrong = misses.includes(item);
            const correct = solved && item === round.answer;
            return (
              <button
                key={item.id}
                type="button"
                aria-disabled={solved || wrong}
                tabIndex={solved || wrong ? -1 : 0}
                data-state={correct ? "correct" : wrong ? "wrong" : "choice"}
                onClick={() => choose(item)}
              >
                <GearArt id={item.id} className={styles.picture} />
                {item.name}
                {correct && <Check aria-hidden strokeWidth={4} className={styles.mark} />}
                {wrong && <X aria-hidden strokeWidth={4} className={styles.mark} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
