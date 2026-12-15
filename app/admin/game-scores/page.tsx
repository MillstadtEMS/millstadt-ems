"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, EyeOff, RefreshCw, Undo2 } from "lucide-react";
import Brand from "@/components/ems-arcade/Brand";
import type { ListedItem, Moderation, Queue, QueueItem } from "@/lib/ems-arcade/board-types";
import { titles } from "@/lib/ems-arcade/rules";
import styles from "./review.module.css";

const endpoint = "/api/admin/game-scores";
const local = { cache: "no-store", credentials: "same-origin", mode: "same-origin" } as const;

function isEntry(item: QueueItem | ListedItem) {
  return item && typeof item.id === "string" && typeof item.name === "string" &&
    Number.isSafeInteger(item.score) && Object.hasOwn(titles, item.game);
}

function scoreText({ game, score }: QueueItem | ListedItem) {
  const unit = game === "scene-safe" ? "ft" : game === "epi-route" ? "points" : "snowmen";
  return `${titles[game]} · ${score.toLocaleString("en-US")} ${unit}`;
}

function confirmation(change: Moderation) {
  if (change.action === "undo") return "Last change reversed.";
  if (change.action === "switch") return change.typed ? "Typed names enabled." : "Made-up names only.";
  if (change.action === "remove") return change.kind === "name"
    ? "Name removed and spelling blocked. Scores stay under a made-up name."
    : "Score removed from the boards.";
  return (change.kind === "name" ? "Name" : "Score") + (change.action === "approve" ? " approved." : " hidden.");
}

function failure(status: number, action?: Moderation["action"]) {
  if (status === 401 || status === 403) return "Admin access required. Sign in again to review scores.";
  if (status === 429) return "Please wait a minute, then refresh.";
  if (status === 503 && !action) return "The boards are off or temporarily unavailable.";
  if (status === 409 && action === "switch") return "Typed names are locked or the setting changed. Refresh to check.";
  if (status === 409) return "The entry changed or Undo expired. Refresh the list.";
  return action ? "Couldn’t confirm that change. Refresh before trying again." : "Review list unavailable. Please refresh.";
}

export default function GameScoresAdmin() {
  const [list, setList] = useState<Queue | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [undo, setUndo] = useState<string | null>(null);
  const pending = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);

  async function refresh(signal?: AbortSignal) {
    let status = 0;
    try {
      const response = await fetch(endpoint, { ...local, signal });
      status = response.status;
      if (!response.ok) throw new Error();
      const data: Queue = await response.json();
      if (typeof data?.typed !== "boolean" || typeof data.typedAllowed !== "boolean" ||
          !Array.isArray(data.queue) || !data.queue.every(item =>
            isEntry(item) && (item.kind === "name" || item.kind === "score")) ||
          !Array.isArray(data.listed) || !data.listed.every(item =>
            isEntry(item) && typeof item.canRemoveName === "boolean" &&
            typeof item.week === "boolean" && typeof item.all === "boolean" && (item.week || item.all))) throw new Error();
      if (!signal?.aborted) {
        setList(data);
        setError("");
      }
    } catch {
      if (!signal?.aborted) {
        setList(null);
        setError(failure(status));
      }
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!undo) return;
    const expiry = setTimeout(() => setUndo(null), 5 * 60_000);
    return () => clearTimeout(expiry);
  }, [undo]);

  async function change(body: Moderation) {
    if (pending.current || busy) return;
    pending.current = true;
    setBusy(true);
    let status = 0;
    try {
      const response = await fetch(endpoint, {
        ...local,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      status = response.status;
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result?.undo !== null && typeof result?.undo !== "string") throw new Error();
      // Keep only the most recent undo receipt in this tab. Never persist or log it.
      setUndo(result.undo);
      setNotice(confirmation(body));
      await refresh();
    } catch {
      setList(null);
      setNotice("");
      setUndo(null);
      setError(failure(status, body.action));
      setBusy(false);
    } finally {
      pending.current = false;
      requestAnimationFrame(() => feedback.current?.focus({ preventScroll: true }));
    }
  }

  const typed = list?.typed === true;
  const names = typed ? list.queue.filter(item => item.kind === "name") : [];
  const scores = list?.queue.filter(item => item.kind === "score") ?? [];

  function remove(item: ListedItem, kind: "name" | "score") {
    const message = kind === "name"
      ? `Remove “${item.name}” and block this spelling on every board? The scores stay under a made-up name.`
      : `Remove this run for ${item.name} (${scoreText(item)}) wherever it appears? Other runs can still qualify.`;
    if (window.confirm(message + " This cannot be undone.")) {
      void change({ action: "remove", kind, id: item.id });
    }
  }

  function entries(items: QueueItem[]) {
    return <ul className={styles.rows}>
      {items.map(item => {
        const { id, kind, name } = item;
        return <li key={id} className={styles.row}>
          <div className={styles.entry} id={kind + id}>
            <bdi>{name.toUpperCase()}</bdi>
            <div>{scoreText(item)}</div>
          </div>
          <div className={styles.actions}>
            <button className={styles.approve} aria-describedby={kind + id} disabled={busy}
              onClick={() => change({ action: "approve", kind, id })}>
              <Check size={18} aria-hidden="true" /> Approve
            </button>
            <button aria-describedby={kind + id} disabled={busy} onClick={() => change({ action: "hide", kind, id })}>
              <EyeOff size={18} aria-hidden="true" /> Hide
            </button>
          </div>
        </li>;
      })}
    </ul>;
  }

  return (
    <div className={styles.review} data-snow-own-click="">
      <div className={styles.heading}>
        <div className={styles.logo}><Brand /></div>
        <div>
          <Link href="/admin"><ArrowLeft size={15} aria-hidden="true" /> Admin</Link>
          <h1>Game scores</h1>
        </div>
        <button disabled={busy} onClick={() => { setBusy(true); void refresh(); }}>
          <RefreshCw size={17} aria-hidden="true" /> Refresh
        </button>
      </div>
      {list && <div className={styles.setting}>
        <div>
          <h2 id="typed-names">Allow typed names</h2>
          <p id="typed-help">{list.typedAllowed
            ? "Turn this off to show only made-up names. Scores with the same spelling still share one spot per board."
            : "Only made-up names are available until the owner approves typed names."}</p>
        </div>
        <button role="switch" aria-checked={typed} aria-labelledby="typed-names" aria-describedby="typed-help"
          disabled={busy || !list.typedAllowed} onClick={() => change({ action: "switch", typed: !typed })}>
          <span aria-hidden="true" /> {typed ? "On" : "Off"}
        </button>
      </div>}
      <div className={styles.feedback} tabIndex={-1} ref={feedback}>
        {error && <p role="alert">{error}</p>}
        <div role="status">{busy ? "Updating review list…" : notice}</div>
        {undo && <button disabled={busy} onClick={() => change({ action: "undo", token: undo })}>
          <Undo2 size={18} aria-hidden="true" /> Undo
        </button>}
      </div>
      {list && <>
        <p className={styles.guide}>For five minutes, <strong>Undo</strong> reverses your last approval, Hide or switch change. Use it before you make another change, reload the page or leave this tab.</p>
        {typed && <section>
          <h2>Names to review <span>{names.length}</span></h2>
          <p>Waiting names appear as made-up names in public. Read each spelling aloud before approving it. <strong>Hide</strong> blocks that spelling across all games and keeps the scores.</p>
          {names.length ? entries(names) : <p className={styles.empty}>No names waiting on the boards.</p>}
        </section>}
        <section>
          <h2>Held scores <span>{scores.length}</span></h2>
          <p>Unusually high scores wait here. <strong>Approve</strong> lets the run compete for a spot. The name gets a separate check. <strong>Hide</strong> keeps that run off the boards.</p>
          {scores.length ? entries(scores) : <p className={styles.empty}>No scores waiting for review.</p>}
        </section>
        <section>
          <h2>On the boards now <span>{list.listed.length}</span></h2>
          <p><strong>Remove name</strong> blocks a typed spelling everywhere and keeps the scores under a made-up name. <strong>Remove score</strong> takes down only that run. Both actions are permanent.</p>
          {list.listed.length ? <ul className={styles.rows}>
            {list.listed.map(item => (
              <li key={item.id} className={styles.row}>
                <div className={styles.entry} id={"listed-" + item.id}>
                  <bdi>{item.name}</bdi>
                  <div>{scoreText(item)}</div>
                  <div className={styles.period}>{item.week && item.all ? "This week and all time" : item.week ? "This week" : "All time"}</div>
                </div>
                <div className={styles.actions}>
                  {item.canRemoveName && <button className={styles.remove} disabled={busy}
                    aria-describedby={"listed-" + item.id} onClick={() => remove(item, "name")}>
                    Remove name
                  </button>}
                  <button className={styles.remove} disabled={busy}
                    aria-describedby={"listed-" + item.id} onClick={() => remove(item, "score")}>
                    Remove score
                  </button>
                </div>
              </li>
            ))}
          </ul> : <p className={styles.empty}>No scores are on the boards yet.</p>}
        </section>
      </>}
    </div>
  );
}
