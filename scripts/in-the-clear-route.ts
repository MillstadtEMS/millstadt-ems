// Test player only. Every candidate is evaluated by the real, fixed-step game.
// Returning inputs instead of edited game state lets a recording or a test replay
// the whole route independently, including moving carts and nurse sight lines.
import { clone, press, step, type Game, type Direction } from "../lib/games/in-the-clear/rules";

type Input = Direction | null;
type Candidate = { game: Game; tape: Input[]; cost: number };
const actions: Input[] = ["up", null, "left", "right", "down"];

export function route(initial: Game, door: number, tempo: number | number[] = 8): Input[] {
  const intervals = typeof tempo === "number" ? [tempo] : tempo;
  const target = 1 << door;
  if (
    initial.mode !== "play" ||
    initial.doors & target ||
    initial.hop ||
    !intervals.length ||
    intervals.some((t) => t < 8)
  ) {
    throw new Error("Route needs a stationary start, an unused door and at least eight ticks per move");
  }

  // Search in successive time slices, giving preference to forward progress and then
  // distance to the chosen exit. Keep alternatives in case a gap closes.
  // A passenger one hop behind can make two paths to the same tile differ.
  const duration = (i: number) => intervals[i % intervals.length];
  for (const width of [16, 64]) {
    let frontier: Candidate[] = [{ game: initial, tape: [], cost: 0 }];
    for (let depth = 0; depth < 120 && frontier.length; depth++) {
      const stride = duration(depth);
      const next = new Map<number, Candidate>();
      for (const { game, tape } of frontier) {
        for (const action of actions) {
          if (action === "up" && game.row === 12 && Math.abs(game.x - 2 * door) > 0.7 + 1e-9) continue;
          const g = clone(game);
          if (action) press(g, action);
          let ticks = 0;
          while (ticks < stride && g.mode === "play") {
            step(g);
            ticks++;
          }
          if (g.doors & target) {
            return [...tape, action].flatMap((input, i) => {
              const length = i === depth ? ticks : duration(i);
              return [input, ...Array<Input>(length - 1).fill(null)];
            });
          }
          if (g.mode !== "play" || g.doors !== initial.doors) continue;

          const follower = g.passenger ? g.passenger.row * 9 + g.passenger.x : 0;
          const key = (g.row * 9 + g.x) * 128 + follower;
          const cost = 13 - g.row + 0.6 * Math.abs(g.x - 2 * door) + g.seen / 60;
          const other = next.get(key);
          if (!other || cost < other.cost) {
            next.set(key, { game: g, cost, tape: [...tape, action] });
          }
        }
      }
      frontier = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, width);
    }
  }
  throw new Error(`No route found to door ${door + 1} from tick ${initial.tick} with tempo ${tempo}`);
}
