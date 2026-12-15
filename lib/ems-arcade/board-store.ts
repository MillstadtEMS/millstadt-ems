import { sql } from "@/lib/neon";
import { rulesFor, titles, weekKey, type BoardGame } from "./rules";
import type { Moderation } from "./board-types";

// NODE_ENV alone also matches "next start" with somebody's production .env.
// No test, development server or local release build opens a score connection.
export function onProduction() {
  return process.env.NODE_ENV === "production" && process.env.VERCEL === "1" &&
    process.env.VERCEL_ENV === "production" && !process.env.NODE_TEST_CONTEXT;
}

export function boardsAvailable() {
  if (process.env.NODE_TEST_CONTEXT) return true;
  // Unrecognized production hosts and Vercel previews stay closed. Even a
  // misconfigured deployment must never expose a server-local score list.
  if (!onProduction()) return process.env.NODE_ENV === "development" && process.env.VERCEL !== "1";
  return !!process.env.DATABASE_URL && process.env.EMS_ARCADE_PRIVACY_APPROVED === "yes" &&
    process.env.EMS_ARCADE_COUNSEL_CLEARED === "yes";
}

export function typedAllowed() {
  return !onProduction() || process.env.EMS_ARCADE_NAMES_REVIEWED === "yes";
}

type Moderated = { undo: string | null };
type Name = Moderated & { display: string | null; decision: "waiting" | "approved" | "hidden" };
type Entry = { id: string; game: BoardGame; rules: number; score: number; alias: string; digest: string | null };
type Status = "listed" | "held" | "hidden";
type Stored = Entry & Moderated & { status: Status; when: Date };
type Label = { display: string | null; decision: Name["decision"] | null };
export type Result = Entry & Label;
export type State = { typed: boolean; revision: number };
export type Change = {
  actor: string; action: Moderation["action"]; kind: "name" | "score" | "switch";
  id: string | null; display: string | null; digest: string | null; typed: boolean;
  undo: string | null; match: string | null;
};
export const PAGE_SIZE = 32;
export interface Store {
  state(): Promise<State>;
  page(game: BoardGame, period: "week" | "all", offset: number): Promise<Result[]>;
  held(): Promise<Result[]>;
  find(id: string, digest: string | null, game: BoardGame): Promise<{ seen: boolean; decision: Name["decision"] | null; alias: string | null }>;
  save(revision: number, row: Entry, display: string | null, held: boolean): Promise<boolean>;
  change(revision: number, update: Change): Promise<boolean>;
  prune(revision: number, keep: string[]): Promise<boolean>;
}

// Development and tests. Ties retain insertion order via stable Array.sort.
export function memoryBoard() {
  const scores = new Map<string, Stored>();
  const names = new Map<string, Name>();
  const spent = new Map<string, string>();
  const audit: Pick<Change, "actor" | "action" | "kind" | "id">[] = [];
  const settings: State & Moderated = { typed: Boolean(process.env.NODE_TEST_CONTEXT), revision: 0, undo: null };
  const join = (row: Stored): Result => {
    const label = row.digest && names.get(row.digest);
    return { ...row, display: label ? label.display : null, decision: label ? label.decision : null };
  };
  const store: Store = {
    async state() { return { typed: settings.typed === true, revision: settings.revision }; },
    async page(game, period, offset) {
      const week = weekKey();
      return [...scores.values()].filter(row => row.game === game && row.rules === rulesFor(game) && row.status === "listed" &&
        (period === "all" || weekKey(row.when) === week)).sort((a, b) => b.score - a.score)
        .slice(offset, offset + PAGE_SIZE).map(join);
    },
    async held() {
      return [...scores.values()].filter(row => row.status === "held" && row.rules === rulesFor(row.game)).map(join);
    },
    async find(id, digest, game) {
      const first = digest ? [...scores.values()].find(row =>
        row.game === game && row.rules === rulesFor(game) && row.digest === digest) : null;
      return {
        seen: scores.has(id) || spent.get(id) === weekKey(),
        decision: digest ? names.get(digest)?.decision ?? null : null,
        alias: first?.alias ?? null,
      };
    },
    async save(revision, row, display, held) {
      if (revision !== settings.revision || scores.has(row.id) || spent.get(row.id) === weekKey()) return false;
      if (row.digest && display && !names.has(row.digest)) {
        names.set(row.digest, { display, decision: "waiting", undo: null });
      }
      scores.set(row.id, { ...row, status: held ? "held" : "listed", when: new Date(), undo: null });
      settings.revision++;
      return true;
    },
    async change(revision, update) {
      const { actor, action, kind, id, display, digest, typed, match, undo } = update;
      if (revision !== settings.revision) return false;
      if (kind === "switch") {
        if (action === "undo" && settings.undo !== match) return false;
        Object.assign(settings, { typed, undo });
      } else if (kind === "score") {
        const score = id && scores.get(id);
        const expected = action === "remove" ? "listed" : "held";
        if (!score || (action === "undo" ? score.undo !== match : score.status !== expected)) return false;
        score.status = action === "undo" ? "held" : action === "approve" ? "listed" : "hidden";
        score.undo = undo;
      } else {
        const label = digest && names.get(digest);
        if (!label || (action === "undo" ? label.undo !== match
          : action === "remove" ? label.decision === "hidden" : label.decision !== "waiting")) return false;
        label.decision = action === "undo" ? "waiting" : action === "approve" ? "approved" : "hidden";
        label.display = label.decision === "hidden" ? null : display;
        label.undo = undo;
      }
      audit.push({ actor, action, kind, id });
      settings.revision++;
      return true;
    },
    async prune(revision, keep) {
      if (revision !== settings.revision) return false;
      const week = weekKey();
      for (const [id, entered] of spent) if (entered !== week) spent.delete(id);
      for (const [id, row] of scores) {
        if (row.rules !== rulesFor(row.game) || row.status === "held" || keep.includes(id)) continue;
        if (weekKey(row.when) === week) spent.set(id, week);
        scores.delete(id);
      }
      const active = new Set([...scores.values()].map(row => row.digest));
      for (const [key, name] of names) if (name.decision === "waiting" && !active.has(key)) names.delete(key);
      settings.revision++;
      return true;
    },
  };
  return { store, scores, names, audit, settings, spent };
}

// One schema promise per adapter. The application supplies Neon only after
// its production gates pass. Tests can supply an isolated SQL implementation.
export function createSqlBoard(db: ReturnType<typeof sql>): Store {
  const versions = JSON.stringify(Object.fromEntries(
    (Object.keys(titles) as BoardGame[]).map(game => [game, rulesFor(game)]),
  ));
  let ready: Promise<void> | undefined;
  async function ensureSchema() {
    ready ??= (async () => {
      await db.transaction([
        db`CREATE TABLE IF NOT EXISTS arcade_settings (
          singleton BOOLEAN PRIMARY KEY CHECK(singleton), revision INTEGER NOT NULL DEFAULT 0,
          typed BOOLEAN NOT NULL DEFAULT false, undo TEXT)`,
        db`INSERT INTO arcade_settings(singleton) VALUES (true) ON CONFLICT DO NOTHING`,
        db`CREATE TABLE IF NOT EXISTS arcade_names (
          digest TEXT PRIMARY KEY, display TEXT,
          decision TEXT NOT NULL DEFAULT 'waiting' CHECK(decision IN ('waiting','approved','hidden')), undo TEXT)`,
        db`CREATE TABLE IF NOT EXISTS arcade_scores (
          id UUID PRIMARY KEY, game TEXT NOT NULL, rules INTEGER NOT NULL, score INTEGER NOT NULL, alias TEXT NOT NULL,
          digest TEXT REFERENCES arcade_names(digest), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          ordinal BIGINT GENERATED ALWAYS AS IDENTITY, status TEXT NOT NULL CHECK(status IN ('listed','held','hidden')), undo TEXT)`,
        // An unversioned score cannot safely be assigned to today's game. Keep
        // it intact under version zero and out of both ranking and cleanup.
        db`ALTER TABLE arcade_scores ADD COLUMN IF NOT EXISTS rules INTEGER NOT NULL DEFAULT 0`,
        db`CREATE INDEX IF NOT EXISTS arcade_rank_rules ON arcade_scores(game, rules, status, score DESC, ordinal)`,
        db`CREATE INDEX IF NOT EXISTS arcade_first_alias ON arcade_scores(game, rules, digest, ordinal) WHERE digest IS NOT NULL`,
        db`CREATE INDEX IF NOT EXISTS arcade_recent ON arcade_scores(game, created_at DESC)`,
        db`CREATE TABLE IF NOT EXISTS arcade_spent_runs (id UUID PRIMARY KEY, entered_at TIMESTAMPTZ NOT NULL)`,
        db`CREATE TABLE IF NOT EXISTS arcade_moderation_audit (
          at TIMESTAMPTZ NOT NULL DEFAULT NOW(), actor_id TEXT NOT NULL, action TEXT NOT NULL,
          kind TEXT NOT NULL, run_id UUID)`,
      ]);
    })().catch(error => { ready = undefined; throw error; });
    return ready;
  }

  // Each write acquires the singleton revision with a conditional UPDATE. A
  // concurrent submission or moderation forces a fresh ranking before a retry.
  // The score contains neither the input trace nor identifying request data.
  return {
    async state() {
      await ensureSchema();
      const [row] = await db`SELECT typed, revision FROM arcade_settings WHERE singleton`;
      if (!row || !Number.isSafeInteger(row.revision)) throw new Error("Score settings unavailable");
      return { typed: row.typed === true && typedAllowed(), revision: row.revision };
    },
    async page(game, period, offset) {
      await ensureSchema();
      return await db`
        SELECT s.id, s.game, s.rules, s.score, s.alias, s.digest, n.display, n.decision
        FROM arcade_scores s LEFT JOIN arcade_names n USING(digest)
        WHERE game = ${game} AND rules = ${rulesFor(game)} AND status = 'listed' AND (${period === "all"}::boolean OR
          created_at >= date_trunc('week', NOW() AT TIME ZONE 'America/Chicago') AT TIME ZONE 'America/Chicago')
        ORDER BY score DESC, ordinal LIMIT ${PAGE_SIZE} OFFSET ${offset}` as Result[];
    },
    async held() {
      await ensureSchema();
      return await db`
        SELECT s.id, s.game, s.rules, s.score, s.alias, s.digest, n.display, n.decision
        FROM arcade_scores s LEFT JOIN arcade_names n USING(digest)
        WHERE status = 'held' AND rules = (${versions}::jsonb ->> s.game)::integer ORDER BY ordinal` as Result[];
    },
    async find(id, digest, game) {
      await ensureSchema();
      const [item] = await db`
        SELECT (EXISTS(SELECT 1 FROM arcade_scores WHERE id = ${id}::uuid) OR
          EXISTS(SELECT 1 FROM arcade_spent_runs WHERE id = ${id}::uuid)) AS seen,
        (SELECT decision FROM arcade_names WHERE digest = ${digest}) AS decision,
        (SELECT alias FROM arcade_scores WHERE game = ${game} AND rules = ${rulesFor(game)}
          AND digest = ${digest} ORDER BY ordinal LIMIT 1) AS alias`;
      return { seen: item.seen === true, decision: item.decision ?? null, alias: item.alias ?? null };
    },
    async save(revision, row, display, held) {
      await ensureSchema();
      const inserted = await db`
        WITH gate AS (
          UPDATE arcade_settings SET revision=revision+1 WHERE singleton AND revision=${revision}
          RETURNING singleton
        ), label AS (
          INSERT INTO arcade_names(digest, display) SELECT ${row.digest}::text, ${display}::text
          FROM gate WHERE ${row.digest}::text IS NOT NULL ON CONFLICT DO NOTHING RETURNING digest
        )
        INSERT INTO arcade_scores(id, game, rules, score, alias, digest, status)
        SELECT ${row.id}::uuid, ${row.game}, ${row.rules}::integer, ${row.score}::integer, ${row.alias},
               COALESCE((SELECT digest FROM label), ${row.digest}), ${held ? "held" : "listed"}
        FROM gate WHERE NOT EXISTS(SELECT 1 FROM arcade_spent_runs WHERE id=${row.id}::uuid)
        ON CONFLICT DO NOTHING RETURNING id`;
      return inserted.length === 1;
    },
    async change(revision, update) {
      await ensureSchema();
      const { actor, action, kind, id, display, digest, typed, undo, match } = update;
      const restoring = action === "undo";
      // The audit and the decision are atomic. The audit never includes a name,
      // proposed spelling, undo token, session data or IP.
      const rows = await db`
        WITH gate AS (
          UPDATE arcade_settings SET revision=revision+1,
            typed=CASE WHEN ${kind === "switch"} THEN ${typed} ELSE typed END,
            undo=CASE WHEN ${kind === "switch"} THEN ${undo} ELSE undo END
          WHERE singleton AND revision=${revision}
            AND (${kind !== "switch" || !restoring} OR undo=${match})
          RETURNING singleton
        ), labels AS (
          UPDATE arcade_names SET display=${action === "hide" || action === "remove" ? null : display},
            decision=${restoring ? "waiting" : action === "approve" ? "approved" : "hidden"}, undo=${undo}
          FROM gate WHERE ${kind === "name"} AND digest=${digest}
            AND (CASE WHEN ${restoring} THEN arcade_names.undo=${match}
              WHEN ${action === "remove"} THEN decision <> 'hidden' ELSE decision='waiting' END)
          RETURNING digest
        ), scores AS (
          UPDATE arcade_scores SET status=${restoring ? "held" : action === "approve" ? "listed" : "hidden"}, undo=${undo}
          FROM gate WHERE ${kind === "score"} AND id=${id}::uuid
            AND (CASE WHEN ${restoring} THEN arcade_scores.undo=${match} ELSE status=${action === "remove" ? "listed" : "held"} END)
          RETURNING id
        )
        INSERT INTO arcade_moderation_audit(actor_id, action, kind, run_id)
        SELECT ${actor}, ${action}, ${kind}, ${id}::uuid FROM gate
        WHERE ${kind === "switch"} OR EXISTS(SELECT 1 FROM labels) OR EXISTS(SELECT 1 FROM scores)
        RETURNING at`;
      return rows.length === 1;
    },
    async prune(revision, keep) {
      await ensureSchema();
      const [removed] = await db.transaction([
        db`
          WITH gate AS (
            UPDATE arcade_settings SET revision=revision+1 WHERE singleton AND revision=${revision}
            RETURNING singleton
          ), discarded AS (
            DELETE FROM arcade_scores USING gate WHERE status <> 'held'
              AND rules = (${versions}::jsonb ->> game)::integer AND NOT (id=ANY(${keep}::uuid[]))
            RETURNING id, created_at
          ), guards AS (
            INSERT INTO arcade_spent_runs(id, entered_at) SELECT id, created_at FROM discarded
            WHERE created_at >= date_trunc('week', NOW() AT TIME ZONE 'America/Chicago') AT TIME ZONE 'America/Chicago'
          )
          SELECT singleton FROM gate`,
        db`DELETE FROM arcade_spent_runs WHERE
          entered_at < date_trunc('week', NOW() AT TIME ZONE 'America/Chicago') AT TIME ZONE 'America/Chicago'`,
        db`DELETE FROM arcade_names n WHERE decision='waiting' AND
          NOT EXISTS(SELECT 1 FROM arcade_scores s WHERE s.digest=n.digest)`,
      ]);
      return removed.length === 1;
    },
  };
}

let neonBoard: Store | undefined;
declare global {
  var __millstadtArcadeStore: Store | undefined;
}
export function boardStore(): Store {
  if (!boardsAvailable()) throw new Error("Score storage disabled");
  if (onProduction()) return neonBoard ??= createSqlBoard(sql());
  return globalThis.__millstadtArcadeStore ??= memoryBoard().store;
}
