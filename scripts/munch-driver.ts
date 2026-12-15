/**
 * Offline QA only. To export a replay, run from the checkout:
 * node --import tsx -e "console.log(JSON.stringify(require('./scripts/munch-driver').recordRun()))"
 *
 * Use inputs[i] before step i, counting from newGame(), without skipping waits.
 * This never modifies simulated state by hand or imports the UI.
 */
import { type Game, newGame, step, tile } from "../lib/lounge/games/medic-munch/engine";
import { type Dir, opposite, distance, exits, nextTile, TOTAL } from "../lib/lounge/games/medic-munch/maze";

interface Turn {
  frame: number;
  input: Dir;
  previous?: Turn;
}

interface Route {
  game: Game;
  frames: number;
  last?: Turn;
  rank: number;
}

// Rank short paths by how much food is gone, then how far the next bean is
// down a real corridor. Keep a few options at a junction in case a lane closes.
function rank(g: Game, frames: number) {
  const at = tile(g.player);
  let nearest = 0;
  if (g.left > 0) {
    nearest = Infinity;
    for (let i = 0; i < g.beans.length; i++) {
      if (g.beans[i]) nearest = Math.min(nearest, distance(at, i));
      if (nearest <= 1) break;
    }
  }
  let risk = 0;
  for (const c of g.crew) {
    if (c.status !== "active" || (c.edible && g.coffee > 24)) continue;
    risk += Math.max(0, 4 - distance(at, tile(c))) ** 2;
  }
  return 12 * (TOTAL - g.left) - 6 * nearest - risk
    + 18 * Math.min(1, g.eaten) + g.score / 200 - frames / 40 + g.lives * 90;
}

function advance(route: Route, input: Dir): Route | undefined {
  // The game snapshot is plain JSON. Only the trial can change its copy.
  const g: Game = JSON.parse(JSON.stringify(route.game));
  const from = tile(g.player);
  let frame = route.frames;
  do {
    step(g, frame === route.frames ? input : undefined);
    frame++;
    if (g.phase === "over") return;
    if (g.phase === "clear" || (g.phase === "play" && tile(g.player) !== from)) break;
    // Failed corner, or a held direction that is pointing into a wall.
    if (g.phase === "play" && frame - route.frames > 24 && g.lives === route.game.lives) return;
    if (frame - route.frames > 360) return;
  } while (true);

  return {
    game: g, frames: frame, rank: rank(g, frame),
    last: { frame: route.frames, input, previous: route.last },
  };
}

function plan(width: number) {
  const game = newGame();
  let frames = 0;
  while (game.phase === "ready" && frames < 300) {
    step(game);
    frames++;
  }
  let candidates: Route[] = [{ game, frames, rank: 0 }];
  for (let n = 0; n < TOTAL * 3 && candidates.length; n++) {
    const next = new Map<string, Route>();
    for (const route of candidates) {
      const from = tile(route.game.player);
      for (const dir of exits(from)) {
        if (dir === opposite[route.game.player.dir]) continue;
        const trial = advance(route, dir);
        if (!trial) continue;
        const g = trial.game;
        if (g.phase === "clear") return trial;
        if (tile(g.player) !== nextTile(from, dir) && g.lives === route.game.lives) continue;
        const key = [tile(g.player), g.player.dir, g.left, g.eaten].join("/");
        if (trial.rank > (next.get(key)?.rank ?? -Infinity)) next.set(key, trial);
      }
    }
    candidates = Array.from(next.values()).sort((a, b) => b.rank - a.rank).slice(0, width);
  }
  throw Error("Level 1 could not be cleared using normal controls.");
}

export function recordRun(width = 3) {
  const route = plan(width);
  const game = newGame();
  const inputs: Record<number, Dir> = {};
  const events: { frame: number; event: string }[] = [];
  let previous: Dir | undefined;
  const turns: Turn[] = [];
  for (let turn = route.last; turn; turn = turn.previous) turns.push(turn);
  for (const turn of turns.reverse()) {
    if (turn.input !== previous) inputs[turn.frame] = turn.input;
    previous = turn.input;
  }
  let frames = 0;
  while (game.level === 1 && frames < route.frames + 240) {
    step(game, inputs[frames]);
    for (const event of game.events) {
      if (event !== "bean") events.push({ frame: frames, event });
    }
    frames++;
  }
  if (game.level !== 2) throw Error("Replay diverged.");
  return { frames, inputs, events, score: game.score, lives: game.lives };
}
