import { useState } from "react";

export type Props = { level: number; onNext: () => void; onWin: () => void };

export function useBuild<T>(props: Props, initial: T) {
  const [history, setHistory] = useState<T[]>([initial]);
  const [help, setHelp] = useState(false);
  const [note, tell] = useState("");
  function play(next: T, message = "") {
    setHistory([...history.slice(-48), next]);
    setHelp(false);
    tell(message);
  }
  function frame(task: string, solved: boolean, success: string, clue: string, prompt = "") {
    return {
      round: props.level + 1,
      total: 4,
      task,
      solved,
      onNext: props.onNext,
      onWin: props.onWin,
      message: solved ? success : help ? clue : note || prompt,
      onHint: () => setHelp(true),
      onUndo:
        history.length > 1
          ? () => {
              setHistory(history.slice(0, -1));
              tell("");
              setHelp(false);
            }
          : undefined,
    };
  }
  return { value: history[history.length - 1], play, help, tell, frame };
}
