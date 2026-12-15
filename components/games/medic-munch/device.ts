import { callsigns } from "@/lib/games/medic-munch/copy";
import { restore, type Game } from "@/lib/games/medic-munch/engine";
import { mondayCentral, summary, validRunId, type Summary } from "@/lib/games/medic-munch/validation";

export type Row = Pick<Summary, "score" | "level" | "heldBy"> & { name: string; me: boolean };
export type Board = { scores: Row[]; myBest: number };
export type Period = "week" | "all";
export type Run = { game: Game; id: string; name: string; quip?: number };

const root = "public:medic-munch:v1:";
const preset = (name: unknown): name is string => typeof name === "string" && callsigns.includes(name);

function better(a: Summary | null, b: Summary) {
  return a && a.score >= b.score ? a : b;
}

// One cabinet per browser. Callsigns are labels for friendly competition on
// this device. Each holds at most two records, regardless of total play time.
export class Locker {
  private memory = new Map<string, string>();
  failed = false;

  get(key: string) {
    let value = this.memory.get(key) ?? null;
    if (!this.failed) {
      try {
        value = localStorage.getItem(root + key);
        if (value === null) this.memory.delete(key);
        else this.memory.set(key, value);
      } catch { this.failed = true; }
    }
    return key === "name" && !preset(value) ? null : value;
  }

  set(key: string, value: string | null) {
    if (key === "name" && !preset(value)) value = null;
    if (value === null) this.memory.delete(key);
    else this.memory.set(key, value);
    try {
      if (value === null) localStorage.removeItem(root + key);
      else localStorage.setItem(root + key, value);
    } catch { this.failed = true; }
  }

  snapshot(): Run | null {
    const raw = this.get("shift");
    if (!raw) return null;
    try {
      const { game, id, name, quip } = JSON.parse(raw);
      if (!validRunId(id) || !preset(name) || this.get("finished") === id) return null;
      const validated = restore(JSON.stringify(game));
      if (!validated || validated.phase === "over") return null;
      return { id, name, game: validated, quip: Number.isSafeInteger(quip) && quip >= 0 ? quip : undefined };
    } catch { return null; }
  }

  checkpoint(run: Run) {
    if (run.game.phase === "over" || !preset(run.name) || !validRunId(run.id)
      || this.get("finished") === run.id) return;
    // A late pagehide or unmount from another tab must not rewind this run.
    const prior = this.snapshot();
    if (prior && (prior.id !== run.id || prior.name !== run.name || prior.game.ticks > run.game.ticks)) return;
    this.set("shift", JSON.stringify(run));
  }

  private records(name: string, monday: number) {
    try {
      const data = JSON.parse(this.get("records:" + name) ?? "{}");
      return { all: summary(data.all), week: data.monday === monday ? summary(data.week) : null };
    } catch { return { all: null, week: null }; }
  }

  finish({ id, game, name }: Run) {
    if (game.phase !== "over" || !preset(name) || !validRunId(id) || this.get("finished") === id) return;
    const active = this.snapshot();
    if (active && (active.id !== id || active.name !== name)) return;
    const { score, level, heldBy, eaten, ticks } = game;
    const result = summary({ runId: id, score, level, heldBy, eaten, durationMs: Math.round(ticks * 1000 / 60) });
    this.set("finished", id);
    this.set("shift", null);
    if (!result) return;
    const monday = mondayCentral().getTime();
    const prior = this.records(name, monday);
    this.set("records:" + name, JSON.stringify({
      monday, week: better(prior.week, result), all: better(prior.all, result),
    }));
  }

  boards(name: string): Record<Period, Board> {
    const monday = mondayCentral().getTime();
    const boards: Record<Period, Board> = { week: { scores: [], myBest: 0 }, all: { scores: [], myBest: 0 } };
    for (const label of callsigns) {
      const records = this.records(label, monday);
      for (const period of ["week", "all"] as const) {
        const best = records[period];
        if (!best) continue;
        const { score, level, heldBy } = best;
        boards[period].scores.push({ name: label, score, level, heldBy, me: label === name });
        if (label === name) boards[period].myBest = score;
      }
    }
    for (const board of Object.values(boards)) board.scores.sort((a, b) => b.score - a.score);
    return boards;
  }

  async claim(): Promise<null | (() => void)> {
    if (!navigator.locks) return () => {};
    return new Promise((resolve, reject) => {
      navigator.locks.request(root, { ifAvailable: true }, lock => {
        if (!lock) { resolve(null); return; }
        return new Promise<void>(release => resolve(release));
      }).catch(reject);
    });
  }
}
