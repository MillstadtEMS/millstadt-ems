import "server-only";
import type { NextRequest } from "next/server";
import { currentEmployee } from "@/lib/lounge/auth";
import { sql } from "@/lib/lounge/db";
import { hasContentType, isSameOriginRequest, noStoreJson, readBoundedJson } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { ensureScoreSchema, topScores, myBestScore } from "../scores";
import { checkName, directory, nameKey, type Entry } from "./names";
import { mondayCentral, summary, validHolder } from "./validation";

const GAME = "medic-munch";
// One reservation per employee, even before their first completed run. Separate
// game key keeps these zero-point rows out of every leaderboard and personal best.
const RESERVATIONS = GAME + ":name";
const fail = (status: number, error: string) => noStoreJson({ error }, { status });

async function roster() {
  await ensureScoreSchema();
  const db = sql();
  return await db`
    SELECT e.id, e.first_name AS "firstName", e.last_name AS "lastName",
           p.details->>'name' AS chosen
    FROM lounge_employees e
    LEFT JOIN lounge_game_scores p ON p.player_id = e.id AND p.game = ${RESERVATIONS}
    ORDER BY e.id
  ` as unknown as Entry[];
}

// Serialize the uniqueness decision with writes from other tabs and servers.
// At READ COMMITTED the statement after the lock sees the preceding commit.
// The reservation and all prior scores change in the same transaction.
async function rename(id: string, name: string) {
  const db = sql();
  const key = nameKey(name);
  const [, changed] = await db.transaction(tx => [
    tx`SELECT pg_advisory_xact_lock(hashtext(${RESERVATIONS}))`,
    tx`
      WITH saved AS (
        INSERT INTO lounge_game_scores (id, player_id, game, details)
        SELECT ${RESERVATIONS + ":" + id}, ${id}, ${RESERVATIONS}, ${JSON.stringify({ name, key })}::jsonb
        WHERE NOT EXISTS (
          SELECT 1 FROM lounge_game_scores
          WHERE game = ${RESERVATIONS} AND player_id <> ${id} AND details->>'key' = ${key}
        )
        ON CONFLICT (id) DO UPDATE SET details = EXCLUDED.details
        RETURNING player_id
      ), renamed AS (
        UPDATE lounge_game_scores s
        SET details = jsonb_set(s.details, '{name}', to_jsonb(${name}::text))
        FROM saved WHERE s.game = ${GAME} AND s.player_id = saved.player_id
      )
      SELECT player_id FROM saved
    `,
  ], { isolationLevel: "ReadCommitted" });
  return changed.length > 0;
}

async function submit(playerId: string, run: NonNullable<ReturnType<typeof summary>>, name: string) {
  const db = sql();
  const { runId, score, ...details } = run;
  const id = GAME + ":" + playerId + ":" + runId;
  const [, , match] = await db.transaction(tx => [
    tx`SELECT pg_advisory_xact_lock(hashtext(${RESERVATIONS}))`,
    tx`
      INSERT INTO lounge_game_scores (id, player_id, game, score, details)
      SELECT ${id}, ${playerId}, ${GAME}, ${score}, ${JSON.stringify({ ...details, name })}::jsonb
      FROM lounge_game_scores
      WHERE game = ${RESERVATIONS} AND player_id = ${playerId} AND details->>'name' = ${name}
      ON CONFLICT (id) DO NOTHING
    `,
    tx`SELECT id FROM lounge_game_scores
       WHERE id = ${id} AND player_id = ${playerId} AND game = ${GAME}
         AND score = ${score} AND details - 'name' = ${JSON.stringify(details)}::jsonb`,
  ], { isolationLevel: "ReadCommitted" });
  return match.length > 0;
}

export async function board(req: NextRequest) {
  try {
    const me = await currentEmployee();
    if (!me) return fail(401, "auth");
    const owner = req.headers.get("x-munch-owner");
    if (owner !== null && owner !== me.id) return fail(403, "auth");
    const period = req.nextUrl.searchParams.get("level") ?? "week";
    if (period !== "week" && period !== "all") return fail(400, "invalid");
    const since = period === "week" ? mondayCentral() : undefined;
    const [rows, myBest, people] = await Promise.all([
      topScores(GAME, null, 200, since), myBestScore(me.id, GAME, null, since), roster(),
    ]);
    const profile = people.find(p => p.id === me.id);
    if (!profile) return fail(403, "auth");
    const { names, suggestion } = directory(people);
    const scores = rows.flatMap(({ player, score, details }) => {
      const name = names.get(player.id);
      const { level, heldBy } = details;
      if (!name || typeof level !== "number" || !validHolder(heldBy, level)) return [];
      // Never spread a database row into this response. IDs, photos, timestamps,
      // the raw name and arbitrary details must stay behind the projection.
      return [{ name, score, level, heldBy, me: player.id === me.id,
        ...(me.isAdmin ? { playerId: player.id, realName: player.firstName + " " + player.lastName } : {}),
      }];
    });
    return noStoreJson({ scores, myBest, myName: names.get(me.id) ?? null, suggestion: suggestion(profile) });
  } catch {
    return fail(503, "unavailable");
  }
}

export async function write(req: NextRequest, action: "name" | "score") {
  try {
    const me = await currentEmployee();
    if (!me) return fail(401, "auth");
    if (!isSameOriginRequest(req)) return fail(403, "auth");
    if (!hasContentType(req, "application/json")) return fail(400, "invalid");
    const limit = await checkRateLimit(req, GAME + ":" + action, {
      discriminator: me.id, limit: action === "name" ? 8 : 60, windowMs: 60_000,
    });
    if (!limit.allowed) return noStoreJson({ error: "limited" }, {
      status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) },
    });
    const parsed = await readBoundedJson(req, 2048);
    if (!parsed.ok || typeof parsed.value !== "object" || !parsed.value) return fail(400, "invalid");
    const data = parsed.value as Record<string, unknown>;
    // A tab left open during a shift change may have another user's cookies.
    if (data.owner !== me.id) return fail(403, "auth");
    if ("reset" in data && (!me.isAdmin || action !== "name")) return fail(403, "auth");
    const run = action === "score" ? summary(data) : null;
    if (action === "score" && (!run || "name" in data)) return fail(400, "invalid");
    const people = await roster();
    const profile = people.find(p => p.id === ("reset" in data ? data.reset : me.id));
    if (!profile) return fail(400, "invalid");
    const { names, suggestion, available } = directory(people);
    const rejected = () => noStoreJson({ error: "name", suggestion: suggestion(profile) }, { status: 409 });
    if (run) {
      const name = names.get(me.id);
      if (!name) return rejected();
      // Refresh names invalidated by a policy change before accepting scores.
      if (name !== profile.chosen && !await rename(me.id, name)) return rejected();
      if (!await submit(me.id, run, name)) return fail(503, "unavailable");
      return noStoreJson({ ok: true, name });
    }
    const name = "reset" in data ? suggestion(profile) : checkName(data.name, profile, people);
    if (!name || !available(name, profile.id)) return rejected();
    if (!await rename(profile.id, name)) {
      const refreshed = directory(await roster());
      return noStoreJson({ error: "name", suggestion: refreshed.suggestion(profile) }, { status: 409 });
    }
    return noStoreJson({ ok: true, name });
  } catch {
    return fail(503, "unavailable");
  }
}
