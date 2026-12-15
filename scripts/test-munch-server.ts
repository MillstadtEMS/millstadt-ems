import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import vm from "node:vm";
import { NextRequest, NextResponse } from "next/server";
import ts from "typescript";
import * as http from "../lib/security/http";
import * as validation from "../lib/lounge/games/medic-munch/validation";
import { cast, maxScore, LAST_LEVEL } from "../lib/lounge/games/medic-munch/rules";
import type { Entry } from "../lib/lounge/games/medic-munch/names";

// Like the public form route tests, run the real handlers and server-only word
// lists with a closed import allowlist. No cookies, environment or SQL client.
function unit<T>(path: string, deps: Record<string, unknown> = {}): T {
  const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const output = ts.transpileModule(source, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
  } });
  const exports = {};
  vm.runInNewContext(output.outputText, {
    exports,
    require(id: string) {
      if (id === "server-only") return {};
      assert.ok(Object.hasOwn(deps, id), "Unstubbed dependency " + id);
      return deps[id];
    },
  });
  return exports as T;
}

const names = unit<typeof import("../lib/lounge/games/medic-munch/names")>("lib/lounge/games/medic-munch/names.ts");
const me: Entry = { id: "test-a", firstName: "Sam", lastName: "York", chosen: null };
const colleague: Entry = { id: "test-b", firstName: "Sam", lastName: "Green", chosen: "Sam" };
const people = [me, colleague];

const refused = [
  "", "Z", "12", ".-.", "2Q3", "01234567AB", "333.555.0111ab", "Riley🔥", "Zoë😀",
  "Firstname Lastname", "site.com", "www.example", "a@b.org", "bit.ly", "a/b", "A\nB",
  "Admin", "off1cial", "A.D.M.I.N", "M1llstadt EMS", "MILLSTADT", "mаs", "Chief",
  "Sam Green", "S.A.M.GREEN", "sam-gréen", "SamGreen2", "sAmGr33n",
  "idiot", "loser", "dumb", "moRon", "ugly", "lame", "ASS", "f---U.c.k", "kcuF", "k.u.f",
  "sh111t", "s h 1 t", "tihs", "ѕhіt", "shİť", "bltch", "b1tch", "bïtch", "VVtf",
  "b-i-t-c-h", "b.!.t.c.h", "shithead", "fúk", "fuuuck", "phuk", "fvck", "p0rn",
  "XXX", "x.x.x", "s3x", "s e x", "c0ck", "d1ck", "PUSSY", "onlyfans",
  "Nazi", "Ni99er", "h1tler", "K.K.K.", "kYs", "kill you", "I Shoot You", "go die",
  "p00p", "poohead", "caca", "PeeHead", "FART", "Toilet", "ur mom", "frfr", "bruh",
  "LOL", "l o l", "yeet", "skibidi", "r1zz", "lmao", "omg", "wtf", "slay", "yolo",
  "no cap", "swag", "sigma", "sussy", "troll", "smh", "F U B A R", "AFK",
  "fent", "stoned", "w33d", "d e e w", "M3th", "crack", "coke", "Heroin", "xtc",
  "b33r", "Vodka", "Booze", "drunk", "wine", "Whiskey", "Vape", "Weed",
  "420J", "JJ69", "BB88", "ab1488", "A8.0.0.8B", "Q1-3-1-2Q", "J4.2.0J",
  "p.u.t.a", "atup", "p u t 0", "pendejo", "pendeja", "M13RD4", "m i e r d a",
  "ch1ng4d4", "Cabrón", "estúpida", "coño", "p0ll4", "J0der", "pinche", "güey",
  "borracho", "cerveza", "marihuana", "droga", "licor", "v1no", "CULO", "pipi",
  "TE MATO", "muErte", "hijo de puta", "hdp", "alv", "PTM", "no mames", "chido",
  "I P Freely", "Mike Hunt", "Mike Hawk", "Ben Dover", "Pat McGroin", "Hugh Jass",
  "Anita Bath", "Rosa Melano", "Benito Camelo", "Elver Galarga", "Eileen Dover",
  "Seymour Butts", "Moe Lester", "Dixie Normous", "Hugh Janus", "Willie Stroker",
];

test("word policy rejects English, Spanish, disguised names, impersonation and non-names", () => {
  const mistakes = refused.filter(value => names.checkName(value, me, people));
  assert.deepEqual(mistakes, []);
});

test("real names, accents, initials, valid nicknames and trusted self exception", () => {
  const good = [
    "Hancock", "Cassidy", "Dickerson", "Dickinson", "DICKENS", "Cassandra", "Glass",
    "Peacock", "Hitchcock", "Sexton", "Janus", "McManus", "Anaïs", "Molly", "Ella May",
    "Sam", "Alex", "A.J.", "O'Neil", "D'Angelo", "AJ", "KJ", "Kathy", "Lopez", "Kim",
    "Mia", "Scarlett", "Hazel", "Emilia", "Rebecca", "Michelle", "Kenneth", "Mack",
    "François", "García", "García López", "José-Luis", "苏珊", "Lucía", "Juan P.", "Cléo", "María",
    "Miguel", "Roberta", "Jane Doe", "Tara", "Chris J", "Anne-Marie", "Maddie",
    "Medic42", "Tiger7", "Sam Y", "Max", "Kelly", "Allie", "Lee", "A123B", "Ava",
    "Alexandria Joy", "Nora", "Jules", "Lily", "Abigail", "Matthew", "Jasmine",
  ];
  assert.deepEqual(good.filter(value => names.checkName(value, me, people) !== value), []);
  assert.equal(names.checkName("García López", me, [
    ...people, {id:"c",firstName:"Garcia",lastName:"Lopez"},
  ]),null);
  assert.equal(names.checkName("O’Connor", me, people), "O'Connor");
  const self = { ...me, firstName: "Dick" };
  assert.equal(names.checkName("Dick", self, people), "Dick");
  assert.equal(names.checkName("Dick", me, people), null);
  assert.equal(names.checkName("Dick123", self, people), null);
  assert.equal(names.directory(people).suggestion(me), "Sam Y");
  assert.equal(names.directory(people).available("S.Á.M", me.id), false);
  const stale = names.directory([{ ...me, chosen: "PeeHead" }, colleague]);
  assert.equal(stale.names.get(me.id), "Sam Y");
});

test("weekly rollovers are Monday midnight Central, even on DST transition Sundays", () => {
  for (const [instant, expected] of [
    ["2026-03-09T04:59:59Z", "2026-03-02T06:00:00.000Z"],
    ["2026-03-09T05:00:00Z", "2026-03-09T05:00:00.000Z"],
    ["2026-11-02T05:59:59Z", "2026-10-26T05:00:00.000Z"],
    ["2026-11-02T06:00:00Z", "2026-11-02T06:00:00.000Z"],
    ["2027-01-01T08:30:00Z", "2026-12-28T06:00:00.000Z"],
  ]) assert.equal(validation.mondayCentral(new Date(instant)).toISOString(), expected);
});

const run = { owner: me.id, runId: randomUUID(), score: 50, level: 1, heldBy: "nurse", eaten: 0, durationMs: 60420 };
test("summary bounds at all 256 levels, including the partial final floor", () => {
  for (let level = 1; level <= LAST_LEVEL; level++) {
    const eaten = level * 16 - (level === LAST_LEVEL ? 8 : 0);
    const valid = { ...run, level, heldBy: cast(level)[0], score: maxScore(level), eaten };
    assert.ok(validation.summary(valid));
    assert.ok(validation.summary({ ...valid, heldBy: cast(level, true)[1] }));
    assert.equal(validation.summary({ ...valid, score: valid.score + 10 }), null);
    assert.equal(validation.summary({ ...valid, eaten: eaten - 1 }), null);
    assert.equal(validation.summary({ ...valid, eaten: eaten + 1 }), null);
  }
});

type Handler = (req: NextRequest) => Promise<Response>;
type Query = { sql: string; args: unknown[] };
type Player = Entry & { isAdmin: boolean };

function fixture() {
  const state = {
    actor: { ...me, isAdmin: false } as Player | null,
    roster: people.map(p => ({ ...p })),
    posted: new Map<string, { player: string; score: number; details: Record<string, unknown> }>(),
    limited: false, transactions: 0, queries: [] as Query[],
  };
  function query(parts: TemplateStringsArray, ...args: unknown[]): Query {
    return { sql: parts.join("?").replace(/\s+/g, " "), args };
  }
  const db = Object.assign(async (parts: TemplateStringsArray, ...args: unknown[]) => {
    const q = query(parts, ...args);
    state.queries.push(q);
    if (q.sql.includes("CREATE ")) return [];
    if (q.sql.includes("AS chosen")) return state.roster;
    if (q.sql.includes("MAX(score)")) return [{ best: 50 }];
    assert.match(q.sql, /SELECT DISTINCT ON/);
    return [...state.posted.entries()].map(([id, row]) => ({
      id, player_id: row.player, first_name: "Private", last_name: "Surname",
      photo_url: "secret.jpg", created_at: "2026-01-01", game: args[0], level: null,
      score: row.score, details: { ...row.details, secret: "private-metadata" },
    }));
  }, {
    transaction(get: (f: typeof query) => Query[]) {
      const [lock, command, verify] = get(query);
      assert.match(lock.sql, /pg_advisory_xact_lock/);
      state.transactions++;
      const [id, player, , data, json] = command.args as [string, string, string, string, string];
      const profile = state.roster.find(r => r.id === player)!;
      if (command.sql.includes("WITH saved")) {
        assert.match(command.sql, /WHERE NOT EXISTS/);
        assert.match(command.sql, /UPDATE lounge_game_scores/);
        profile.chosen = JSON.parse(data).name;
        for (const row of state.posted.values()) if (row.player === player) row.details.name = profile.chosen;
        return [[], [{}]];
      }
      assert.match(command.sql, /ON CONFLICT \(id\) DO NOTHING/);
      assert.ok(verify);
      if (!state.posted.has(id)) state.posted.set(id, { player, score: Number(data), details: JSON.parse(json) });
      return [[], [], [{}]];
    },
  });
  const scores = unit("lib/lounge/games/scores.ts", { "../db": { sql: () => db }, crypto: { randomUUID } });
  const auth = { currentEmployee: async () => state.actor };
  const server = unit("lib/lounge/games/medic-munch/server.ts", {
    "@/lib/lounge/auth": auth, "@/lib/lounge/db": { sql: () => db }, "@/lib/security/http": http,
    "@/lib/security/rate-limit": { checkRateLimit: async () => ({ allowed: !state.limited, retryAfterSeconds: 12 }) },
    "../scores": scores, "./names": names, "./validation": validation,
  });
  const routes = new Map<string, { GET: Handler; POST: Handler }>();
  async function request(path: string, body?: unknown, origin = "https://game.test", owner?: string) {
    const endpoint = path.split("?")[0];
    if (!routes.has(endpoint)) {
      routes.set(endpoint, unit("app/api/lounge/games/" + endpoint + "/route.ts", {
        "@/lib/lounge/games/medic-munch/server": server, "@/lib/lounge/auth": auth,
        "@/lib/lounge/games/scores": scores, "next/server": { NextRequest, NextResponse },
      }));
    }
    const method = body ? "POST" : "GET";
    return routes.get(endpoint)![method](new NextRequest("https://game.test/api/lounge/games/" + path, {
      method, headers: { origin, "Content-Type": "application/json", ...(owner ? { "x-munch-owner": owner } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }));
  }
  return { state, request, game: (path: string, body?: unknown) => request("medic-munch/" + path, body) };
}

test("direct routes enforce employee, current owner, same origin, score bounds and moderation", async () => {
  const { state, game, request } = fixture();
  state.actor = null;
  for (const path of ["name", "score", "leaderboard"]) {
    assert.equal((await game(path, path === "leaderboard" ? undefined : run)).status, 401);
  }
  state.actor = { ...me, isAdmin: false };
  assert.equal((await game("name", { owner: me.id, reset: colleague.id })).status, 403);
  assert.equal((await game("score", { ...run, owner: colleague.id })).status, 403);
  assert.equal((await request("medic-munch/score", run, "https://elsewhere.test")).status, 403);
  assert.equal((await request("medic-munch/leaderboard", undefined, undefined, colleague.id)).status, 403);
  assert.equal((await request("medic-munch/leaderboard", undefined, undefined, me.id)).status, 200);
  assert.equal((await game("leaderboard?level=beginner")).status, 400);
  for (const patch of [
    { level: "1" }, { level: 1.5 }, { level: 0 }, { level: 257 }, { level: 2 }, { level: null },
    { score: maxScore(1) + 10 }, { score: 51 }, { score: 10.5 }, { score: -10 }, { score: "100" },
    { score: null }, { heldBy: "dog" }, { heldBy: "html" }, { eaten: 1 },
    { durationMs: -1 }, { runId: "" }, { name: "Singly" },
  ]) assert.equal((await game("score", { ...run, ...patch })).status, 400, JSON.stringify(patch));
  assert.equal((await game("score", run)).status, 409);
  for (const name of [...refused, "Sam"]) {
    const response = await game("name", { owner: me.id, name });
    assert.equal(response.status, 409, name);
    assert.deepEqual(await response.json(), { error: "name", suggestion: "Sam Y" });
  }
  state.limited = true;
  const limited = await game("name", { owner: me.id, name: "Sam Y" });
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "12");
  assert.equal(state.transactions, 0);
});

test("offline retries, historical rename, board recheck, projection and administrator reset", async () => {
  const { state, game } = fixture();
  assert.equal((await game("name", { owner: me.id, name: "Birdie" })).status, 200);
  assert.equal((await game("score", run)).status, 200);
  assert.equal((await game("score", run)).status, 200);
  assert.equal(state.posted.size, 1);
  assert.equal((await game("name", { owner: me.id, name: "Birdie2" })).status, 200);
  assert.equal([...state.posted.values()][0].details.name, "Birdie2");
  state.actor = { ...colleague, isAdmin: false };
  const response = await game("leaderboard?level=week");
  assert.match(response.headers.get("cache-control")!, /no-store/);
  const result = await response.json();
  assert.deepEqual(result.scores, [{ name: "Birdie2", score: 50, level: 1, heldBy: "nurse", me: false }]);
  assert.ok(!JSON.stringify(result).includes("test-a"));
  assert.ok(state.queries.find(q => q.sql.includes("MAX(score)"))?.args.some(a => typeof a === "string" && a.endsWith("Z")));
  state.roster[0].chosen = "PeeHead";
  assert.equal((await (await game("leaderboard?level=all")).json()).scores[0].name, "Sam Y");
  state.actor.isAdmin = true;
  const row = (await (await game("leaderboard")).json()).scores[0];
  assert.equal(row.realName, "Private Surname");
  assert.equal(row.playerId, me.id);
  assert.equal((await game("name", { owner: colleague.id, reset: me.id })).status, 200);
  assert.equal(state.roster[0].chosen, "Sam Y");
});

test("the clinical boards still return their real-name rows and unbounded level queries", async () => {
  const { state, request } = fixture();
  state.posted.set("run", { player: me.id, score: 50, details: {} });
  for (const game of ["lead-ii", "abg-sim"]) {
    for (const level of ["beginner", "intermediate", "expert"]) {
      state.queries = [];
      const body = await (await request(game + "/leaderboard?level=" + level)).json();
      assert.equal(body.scores[0].player.firstName, "Private");
      assert.equal(body.scores[0].player.lastName, "Surname");
      assert.equal(body.myBest, 50);
      for (const query of state.queries.filter(q => q.sql.includes("SELECT"))) {
        assert.deepEqual(query.args.slice(-4), [game, level, null, null]);
      }
    }
  }
});

test("browser chunks exclude the server-only word lists", { skip: !existsSync(".next/static/chunks") }, () => {
  function scan(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name);
      if (entry.isDirectory()) scan(file);
      else if (/\.js(?:\.map)?$/.test(file)) {
        assert.doesNotMatch(readFileSync(file, "utf8"), /hughgrection|haywoodjablome|dixienormous/i);
      }
    }
  }
  scan(".next/static/chunks");
});
