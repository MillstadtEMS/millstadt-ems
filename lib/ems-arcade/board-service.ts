import { createHash, randomUUID } from "node:crypto";
import { aliasFor, checkName, isAlias } from "./names";
import { rulesFor, weekKey, titles, type BoardGame, type BoardRun } from "./rules";
import { boardCopy as copy } from "./board-copy";
import type { Board, Posted, Queue, QueueItem, ListedItem, Moderation, Row } from "./board-types";
import {
  PAGE_SIZE, typedAllowed, boardStore, boardsAvailable, onProduction,
  type Store, type Result, type State, type Change,
} from "./board-store";

export class BoardError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const games = Object.keys(titles) as BoardGame[];
// Rules 4. The six-street route ceiling is 23,720. Review these with each scoring change.
const reviewAbove: Record<BoardGame, number> = { "scene-safe": 45_000, "stand-clear": 300, "epi-route": 23_675 };
type Ranked = Row & { id: string; key: string; alias: string; waiting: string | null };

function publicName(row: Result, typed: boolean): Ranked {
  // Even an earlier approval cannot override today's block list or the switch.
  const proposed = row.decision !== "hidden" && row.digest && row.display &&
    row.digest === hash(row.display) ? checkName(row.display, row.game) : null;
  const waiting = typed && proposed?.kind === "pending" && row.decision === "waiting" ? proposed.display : null;
  const visible = proposed?.kind === "approved" ||
    (proposed?.kind === "pending" && row.decision === "approved");
  const alias = isAlias(row.alias) ? row.alias.toUpperCase() : aliasFor(row.id);
  const name = typed && visible ? proposed.display : alias;
  // Group by the submitted spelling even when approval is pending or a
  // staff member turns off typed names. Retention uses this same ranking.
  const key = proposed?.key ? "name:" + proposed.key
    : row.digest ? "hidden:" + row.digest : "alias:" + alias;
  return { id: row.id, score: row.score, name, key, alias, waiting };
}

async function rank(store: Store, game: BoardGame, typed: boolean, period: "all" | "week") {
  const leaders = new Map<string, Ranked>();
  for (let offset = 0; leaders.size < 10; offset += PAGE_SIZE) {
    const page = await store.page(game, period, offset);
    for (const row of page) {
      const rank = publicName(row, typed);
      if (!leaders.has(rank.key)) leaders.set(rank.key, rank);
      if (leaders.size === 10) break;
    }
    if (page.length < PAGE_SIZE) break;
  }
  return [...leaders.values()];
}

async function ranks(store: Store, game: BoardGame, typed: boolean) {
  const [week, all] = await Promise.all([rank(store, game, typed, "week"), rank(store, game, typed, "all")]);
  return { week, all };
}

function freeAlias(seed: string, taken: Ranked[]) {
  for (let i = 0; i < 32; i++) {
    const alias = aliasFor(seed + "/" + i);
    // Reserve fallback names too, so switching typed names off preserves distinct rows.
    if (!taken.some(entry => entry.name === alias || entry.alias === alias)) return alias;
  }
  throw new BoardError(409, copy.changed);
}

export async function readBoard(game: BoardGame, store: Store = boardStore()): Promise<Board> {
  const { typed } = await store.state();
  const { week, all } = await ranks(store, game, typed);
  const project = ({ name, score }: Ranked): Row => ({ name, score });
  return { typed, suggestion: freeAlias(randomUUID(), week.concat(all)), week: week.map(project), all: all.map(project) };
}

// Called only after the route has produced this score by replay. No score,
// visibility, approval flag or proposed alias for a typed name comes from JSON.
export async function saveVerified(
  run: BoardRun, rawName: string, score: number, store: Store = boardStore(),
): Promise<Posted> {
  const { game, runId: id, rules } = run;
  if (rules !== rulesFor(game)) throw new BoardError(409, copy.update);
  for (let attempt = 0; attempt < 3; attempt++) {
    const { typed, revision } = await store.state();
    const checked = checkName(rawName, game);
    let display = typed && (checked.kind === "approved" || checked.kind === "pending") ? checked.display : null;
    const digest = display && hash(display);
    const [prior, { week, all }] = await Promise.all([store.find(id, digest, game), ranks(store, game, typed)]);
    if (prior.seen) throw new BoardError(409, copy.replay);
    if (prior.decision === "hidden") display = null;
    const ranked = week.concat(all);
    // Keep the earliest fallback, including for a held run or a new week.
    // Don't let a manual choice claim another spelling's reserved fallback.
    const alias = prior.alias && isAlias(prior.alias) ? prior.alias
      : checked.kind === "alias" && !ranked.some(r => r.alias === checked.display && !r.key.startsWith("alias:"))
        ? checked.display : freeAlias(id, ranked);
    const decision = prior.decision ?? "waiting";
    const entry = { id, game, rules, score, alias, digest };
    const { name, key } = publicName({ ...entry, display, decision }, typed);
    const qualifies = (table: Ranked[]) => score > 0 && (table.length < 10 || score > table[9].score) &&
      !table.some(item => item.key === key && item.score >= score);
    // An older all-time best doesn't block a fresh weekly attempt.
    if (!qualifies(week) && !qualifies(all)) {
      const priorBest = week.concat(all).find(item => item.key === key && item.score >= score);
      if (priorBest) throw new BoardError(409, copy.duplicate.replace("{name}", priorBest.name)
        .replace("{score}", priorBest.score.toLocaleString("en-US")));
      throw new BoardError(409, copy.below);
    }
    if (run.week !== weekKey()) throw new BoardError(409, copy.week);
    const held = score > reviewAbove[game];
    if (await store.save(revision, entry, display, held)) {
      return { name, score, pending: typed && checked.kind !== "alias" && name === alias, held };
    }
  }
  throw new BoardError(409, copy.changed);
}

async function review(store: Store, { typed }: State): Promise<Queue> {
  const queue: QueueItem[] = [];
  const seen = new Set<string>();
  const listed: ListedItem[] = [];
  const boards = await Promise.all(games.map(game => ranks(store, game, typed)));
  for (const [index, { week, all }] of boards.entries()) {
    const game = games[index];
    const current = new Map<string, ListedItem>();
    for (const [period, rows] of [["all", all], ["week", week]] as const) {
      for (const { id, waiting, score, name } of rows) {
        const item = current.get(id) ?? { id, game, name, score, canRemoveName: !isAlias(name), all: false, week: false };
        item[period] = true;
        current.set(id, item);
        if (waiting && !seen.has(waiting)) {
          seen.add(waiting);
          queue.push({ id, kind: "name", name: waiting, score, game });
        }
      }
    }
    listed.push(...current.values());
  }
  for (const row of await store.held()) {
    const { name, id, score } = publicName(row, typed);
    queue.push({ name, id, score, game: row.game, kind: "score" });
  }
  return { typed, typedAllowed: typedAllowed(), queue, listed };
}

export async function readQueue(store: Store = boardStore()) {
  return review(store, await store.state());
}

const undoHash = (actor: string, token: string) => hash(JSON.stringify([actor, token]));
const stale = () => new BoardError(409, copy.stale);
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export function validAction(value: unknown): value is Moderation {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const { action, typed, id, kind, token } = value as Record<string, unknown>;
  const size = Object.keys(value).length;
  if (action === "switch") return size === 2 && typeof typed === "boolean";
  if (action === "undo") return size === 2 && typeof token === "string" && /^[a-zA-Z0-9_-]{30,1024}$/.test(token);
  return size === 3 && (action === "approve" || action === "hide" || action === "remove") &&
    (kind === "name" || kind === "score") && typeof id === "string" && uuid.test(id);
}

// The staff browser alone holds the proposed spelling needed for a short Undo.
// Only a digest bound to this administrator survives on the reviewed record.
// A changed, expired, superseded, cross-user or already-used token fails.
function restore(actor: string, token: string): Change {
  try {
    const { kind, id, display, typed, expires } = JSON.parse(Buffer.from(token, "base64url").toString());
    if (!Number.isSafeInteger(expires) || expires < Date.now() || typeof typed !== "boolean" ||
      (kind !== "switch" && kind !== "name" && kind !== "score") ||
      (kind === "switch" ? id !== null : typeof id !== "string" || !uuid.test(id)) ||
      (kind === "name" ? checkName(display).kind !== "pending" : display !== null)) throw stale();
    return { actor, action: "undo", kind, id, display, typed, digest: display && hash(display),
      undo: null, match: undoHash(actor, token) };
  } catch {
    throw stale();
  }
}

export async function moderate(
  actor: string, input: Moderation, store: Store = boardStore(),
): Promise<{ undo: string | null }> {
  const state = await store.state();
  if (input.action === "undo") {
    const change = restore(actor, input.token);
    if (!await store.change(state.revision, change)) throw stale();
    return { undo: null };
  }
  if (input.action === "remove") {
    // Only currently published entries can be removed. Never accept text or
    // digests from the client, and never issue an undo receipt for a removal.
    const item = (await review(store, state)).listed.find(row => row.id === input.id);
    if (!item || (input.kind === "name" && !item.canRemoveName)) throw stale();
    const digest = input.kind === "name" ? hash(item.name) : null;
    const saved = await store.change(state.revision, {
      actor, action: input.action, kind: input.kind, id: input.id,
      display: null, digest, typed: state.typed, undo: null, match: null,
    });
    if (!saved) throw stale();
    return { undo: null };
  }
  if (input.action === "switch" && input.typed && !typedAllowed()) throw stale();
  const item = input.action === "switch" ? null : (await review(store, state)).queue
    .find(row => row.id === input.id && row.kind === input.kind);
  if (input.action !== "switch" && !item) throw stale();
  const kind = item?.kind ?? "switch";
  const id = item?.id ?? null;
  const display = item?.kind === "name" ? item.name : null;
  const token = Buffer.from(JSON.stringify({
    kind, id, display, typed: state.typed, nonce: randomUUID(), expires: Date.now() + 300_000,
  })).toString("base64url");
  const saved = await store.change(state.revision, {
    actor, action: input.action, kind, id, display, digest: display && hash(display),
    typed: input.action === "switch" ? input.typed : state.typed, undo: undoHash(actor, token), match: null,
  });
  if (!saved) throw stale();
  return { undo: token };
}

export async function pruneBoard(store: Store) {
  const { revision, typed } = await store.state();
  const keep = new Set<string>();
  // Unresolved high scores stay in review. For an otherwise discarded run
  // from this week only its ID and time survive until the week rolls over.
  for (const game of games) {
    const { week, all } = await ranks(store, game, typed);
    for (const row of week.concat(all)) keep.add(row.id);
  }
  if (!await store.prune(revision, [...keep])) throw new BoardError(409, copy.changed);
}

export async function pruneApprovedGameScores() {
  if (onProduction() && boardsAvailable() && process.env.EMS_ARCADE_RETENTION_APPROVED === "yes") {
    await pruneBoard(boardStore());
  }
}
