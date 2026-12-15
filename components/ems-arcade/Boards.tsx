"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Board, Posted } from "@/lib/ems-arcade/board-types";
import { titles, type BoardGame, type BoardRun } from "@/lib/ems-arcade/rules";
import { words as w } from "./copy";
import { read, save } from "./preferences";
import css from "./boards.module.css";

// Keep the proposed spelling within the tab. A safe stand-in must not
// replace it when the same player beats a score awaiting review.
function waitingName(value?: string) {
  try {
    const key = "mems.arcade.waiting";
    if (value === "") sessionStorage.removeItem(key);
    else if (value) sessionStorage.setItem(key, value);
    return sessionStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

const endpoint = "/api/game-scores";
const request = { cache: "no-store", credentials: "omit" } as const;

export function useBoard(game: BoardGame, version: unknown) {
  const [state, set] = useState<{ game: BoardGame; version: unknown; data: Board | null }>();
  useEffect(() => {
    let live = true;
    const abort = new AbortController();
    const stop = setTimeout(() => abort.abort(), 6500);
    fetch(endpoint + "?game=" + game, { ...request, signal: abort.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return (await r.json()) as Board;
      })
      .then((b) => {
        if (live) {
          if (!b.typed) waitingName("");
          set({ game, version, data: b });
        }
      })
      .catch(() => {
        if (live) set({ game, version, data: null });
      })
      .finally(() => clearTimeout(stop));
    return () => {
      live = false;
      clearTimeout(stop);
      abort.abort();
    };
  }, [game, version]);
  return state && state.game === game && state.version === version ? state.data : undefined;
}

export function Standings({ game, close }: { game: BoardGame; close: () => void }) {
  const [period, set] = useState<"week" | "all">("week");
  const dialog = useRef<HTMLDialogElement>(null);
  const board = useBoard(game, game);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog className={css.board} data-epi={game === "epi-route" || undefined} ref={dialog} onClose={(event) => { if (!event.currentTarget.open) close(); }} aria-label={w.board}>
      <div className={css.tabs}>
        <strong>{titles[game]}</strong>
        <button type="button" onClick={close} aria-label={w.leave}>
          <X />
        </button>
      </div>
      <div className={css.tabs}>
        {(["week", "all"] as const).map((p) => (
          <button key={p} onClick={() => set(p)} aria-pressed={period === p}>
            {w[p]}
          </button>
        ))}
      </div>
      {!board ? (
        <p role="status">{board === null ? w.offline : w.waiting}</p>
      ) : !board[period].length ? (
        <p>{w.empty}</p>
      ) : (
        <ol>
          {board[period].map((row, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              <strong>{row.name}</strong>
              <b>{row.score.toLocaleString("en-US")} {game === "scene-safe" ? w.ft : game === "epi-route" ? "pts" : row.score === 1 ? w.snowman : w.snowmen}</b>
            </li>
          ))}
        </ol>
      )}
    </dialog>
  );
}

export function ScoreOffer({ run, score }: { run: BoardRun; score: number }) {
  const board = useBoard(run.game, run.runId);
  return <Offer key={run.runId} result={{run, score}} board={board} />;
}

function Offer({ result, board }: { result: { run: BoardRun; score: number }; board: ReturnType<typeof useBoard> }) {
  const [name, change] = useState("");
  const [hidden, hide] = useState(false);
  const [message, say] = useState("");
  const [busy, wait] = useState(false);
  const [receipt, received] = useState<Posted>();
  if (hidden) return null;
  if (receipt)
    return (
      <p role="status">
        {receipt.held
          ? w.held
          : receipt.pending
            ? w.pending + " " + receipt.name + ". " + w.review
            : w.posted + " " + receipt.name + "."}
      </p>
    );
  if (!board) return <small role="status">{board === null ? w.offline : w.waiting}</small>;
  if (
    result.score <= 0 ||
    [board.week, board.all].every((table) => table.length >= 10 && table[9].score >= result.score)
  )
    return null;
  const epi = result.run.game === "epi-route";
  const saved = (board.typed && waitingName()) || read("alias");
  const remembered = (epi && /['’-]/.test(saved) ? "" : saved) || board.suggestion;
  const prompt = epi ? w.lettersOnly : w.alias;
  const suggestion = board.typed || remembered.includes(" ") ? remembered : board.suggestion;
  async function submit() {
    if (busy) return;
    say("");
    wait(true);
    const chosen = name.trim() || suggestion;
    const abort = new AbortController();
    const stop = setTimeout(() => abort.abort(), 9000);
    try {
      const res = await fetch(endpoint, {
        ...request,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ run: result.run, name: chosen }),
        signal: abort.signal,
      });
      const reply = await res.json();
      if (!res.ok) {
        say(reply.error || w.offline);
        return;
      }
      if (reply.score !== result.score || !reply.name) {
        say(w.refresh);
        return;
      }
      // A pending name is displayed under a safe alias. Keep the requested
      // spelling on this device so beating the score keeps it in staff review.
      if (board?.typed) waitingName(reply.pending ? chosen : "");
      save("alias", reply.name);
      received(reply);
    } catch {
      say(w.offline);
    } finally {
      clearTimeout(stop);
      wait(false);
    }
  }
  return (
    <div className={css.offer} data-epi={epi || undefined}>
      <small>{board.typed ? prompt + " " + w.review : w.public}</small>
      <div>
        {board.typed ? (
          <input
            aria-label={prompt}
            placeholder={suggestion}
            value={name}
            maxLength={24}
            autoComplete="off"
            spellCheck={false}
            disabled={busy}
            onChange={(e) => change(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && !e.repeat) void submit();
            }}
          />
        ) : (
          <strong>{name || suggestion}</strong>
        )}
        <button data-post="" disabled={busy} onClick={submit}>
          {busy ? w.saving : w.post}
        </button>
      </div>
      {suggestion !== board.suggestion && name !== board.suggestion && (
        <button
          type="button"
          className={css.changeName}
          disabled={busy}
          onClick={() => {
            change(board.suggestion);
            say("");
          }}
        >
          {w.useName} {board.suggestion}
        </button>
      )}
      {message && <div role="alert">{message}</div>}
      <div>
        {board.typed && <small>{w.public}</small>}
        <button onClick={() => hide(true)} disabled={busy}>
          {w.skip}
        </button>
      </div>
    </div>
  );
}
