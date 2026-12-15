import { RULES, weekKey, type Game, type Run, type Tap } from "@/lib/ems-arcade/rules";
import { eventStep, Timeline } from "@/lib/ems-arcade/timeline";
import { canDive, MAX_AIM, MIN_AIM } from "@/lib/ems-arcade/sim/scene";
import { difficulty } from "@/lib/ems-arcade/sim/stand";
import { drawStand } from "./stand-art";
import { loadCrew } from "./scene-crew";
import { drawScene } from "./scene-art";
import { Sound, looks } from "./audio";
import type { View } from "./view";
import { quips } from "./copy";

export function read(key: string) {
  try {
    return localStorage.getItem("mems.arcade." + key) || "";
  } catch {
    return "";
  }
}
export function save(key: string, value: string | number) {
  try {
    localStorage.setItem("mems.arcade." + key, String(value));
  } catch {
    /* Private browsing can disable storage. */
  }
}
export type Result = {
  practice: boolean;
  run: Run;
  score: number;
  previous: number;
  longest: number;
  misses: number;
  line: string;
  flight?: { hits: number; mph: number; height: number };
};
export type Display = {
  practice: boolean;
  level: number;
  aim: number;
  active: boolean;
  coffee: boolean;
  refill: boolean;
  ride: boolean;
  dive: boolean;
  paused: number;
  best: number;
  ready: boolean;
  misses: number;
  longest: number;
  single: boolean;
  result?: Result;
};
export const blank: Display = {
  practice: false,
  level: 0,
  aim: 40,
  active: false,
  coffee: true,
  refill: false,
  ride: false,
  dive: false,
  paused: 0,
  best: 0,
  ready: true,
  misses: 0,
  longest: 0,
  single: false,
};
export type Controls = ReturnType<typeof controller>;
export function controller(
  game: Game,
  canvas: HTMLCanvasElement,
  getScore: () => HTMLElement | null,
  getMeter: () => HTMLElement | null,
  render: (next: Display) => void,
  options: {
    winter: boolean;
    crew: number;
    muted: boolean;
  },
) {
  const ctx = canvas.getContext("2d")!;
  let sound = new Sound();
  let away = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = game === "scene-safe";
  const practiceKey = game + "-practice";
  const bests = { [game]: Number(read(game)) || 0, [practiceKey]: Number(read(practiceKey)) || 0 };
  if (scene) void loadCrew();
  let best = bests[game];
  const touches: { x: number; y: number; time: number }[] = [];
  let aim = 40,
    frame = 0,
    zero = 0,
    finished = 0,
    frozen = -1,
    resumeAt = 0;
  let loaded = -1;
  let selectedAt = 0;
  let line: Timeline;
  let waiting = !scene;
  let firstStart = true;
  let last: Display = { ...blank, best };
  let lastEffect = -1,
    round = 0,
    currentTime = 0;
  let result: Result | undefined;
  const pointers = new Map<number, { y: number; angle: number; drag: boolean; time: number }>();
  function start(now: number, practice = false) {
    best = bests[practice ? practiceKey : game];
    touches.length = 0;
    line = new Timeline(
      {
        game,
        runId: crypto.randomUUID(),
        aim: scene ? aim : 0,
        rules: RULES,
        week: weekKey(),
        taps: [],
      },
      practice,
    );
    waiting = !scene && !practice;
    zero = now;
    canvas.dataset.zero = String(zero);
    finished = resumeAt = 0;
    frozen = -1;
    pointers.clear();
    result = undefined;
    round++;
    lastEffect = sound.beat = -1;
    currentTime = 0;
  }
  function unlock() {
    sound.muted = options.muted;
    if (!options.muted) sound.unlock();
    else sound.sleep();
  }
  function pause() {
    if (finished || frozen >= 0) return;
    frozen = performance.now();
    pointers.clear();
    sound.sleep();
  }
  function resume() {
    if (frozen < 0 || resumeAt) return;
    resumeAt = performance.now() + 3000;
    unlock();
  }
  // A browser may keep the entire game (including its animation clock)
  // alive in the back/forward cache. Discard the run before leaving and
  // start a new meter on return. The foreground Pause button is separate.
  function leave() {
    if (away) return;
    away = true;
    cancelAnimationFrame(frame);
    pointers.clear();
    sound.stop();
    aim = blank.aim;
    last = { ...blank, best };
    render(last);
  }
  function enter(event?: PageTransitionEvent) {
    if (document.hidden) return;
    if (!away && event?.persisted) leave();
    if (!away) return;
    away = false;
    sound = new Sound();
    loaded = -1;
    start(performance.now());
    paint(zero);
  }
  function interrupt() {
    if (document.hidden) leave();
    else enter();
  }
  function pointerTime(stamp: number) {
    return stamp > 1e12 ? stamp - performance.timeOrigin : stamp;
  }
  function tap(stamp: number, side: Tap["side"], input: Tap["input"]) {
    if (away || frozen >= 0 || finished) return;
    unlock();
    const time = pointerTime(stamp);
    if (waiting) {
      waiting = false;
      zero = time;
      canvas.dataset.zero = String(zero);
      // Use the same clock as resume, so music, scoring and replay all
      // start on beat zero and no inputs from the countdown can leak in.
      if (firstStart) {
        firstStart = false;
        frozen = time;
        resumeAt = time + 3000;
      }
      return;
    }
    const step = eventStep(time - zero);
    if (time < zero || line.run.taps.length >= 1800) return;
    line.record({ step, side, input });
  }
  function tilt(n: number) {
    if (frozen >= 0 || !("launched" in line.state) || line.state.launched || line.run.taps.length) return;
    aim = line.run.aim = line.state.aim = Math.min(MAX_AIM, Math.max(MIN_AIM, Math.round(n)));
  }
  function expert(stamp: number) {
    if (!waiting || scene || frozen >= 0 || finished) return;
    unlock();
    start(pointerTime(stamp), true);
  }
  function again(normal = false) {
    if (finished && performance.now() - finished >= 400) {
      unlock();
      start(performance.now(), line.practice && !normal);
    }
  }
  function keys(e: KeyboardEvent) {
    if (e.target instanceof Element && e.target.closest("dialog[open]")) return;
    if (away || e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement) return;
    if (e.key === "Escape" || e.code === "KeyP") {
      if (!e.repeat) {
        if (frozen >= 0) resume();
        else pause();
      }
      return;
    }
    const space = e.code === "Space" || e.key === " ";
    if (
      space &&
      e.target instanceof HTMLElement &&
      e.target.closest("a,button") &&
      e.target.matches(":focus-visible")
    ) {
      if (e.repeat) e.preventDefault();
      return;
    }
    if (!space && !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    if (e.repeat) return;
    if (finished) {
      if (space) again();
      return;
    }
    if (frozen >= 0) {
      if (space) resume();
      return;
    }
    if (!scene) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || (space && waiting))
        tap(e.timeStamp, e.key === "ArrowLeft" ? -1 : 1, "key");
      return;
    }
    if (space) tap(e.timeStamp, 1, "key");
    else tilt(aim + (e.key === "ArrowUp" || e.key === "ArrowRight" ? 2 : -2));
  }
  function down(e: PointerEvent) {
    if (away || e.button > 0 || finished || frozen >= 0) return;
    if (!("launched" in line.state)) {
      // Handle each contact on pointerdown, even if another finger is still down.
      // Either half of the road works so the player's finger can stay off the cue.
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      if (!waiting && e.pointerType !== "mouse" && !reduced.matches) {
        if (touches.length >= 8) touches.shift();
        touches.push({ x, y: (e.clientY - r.top) / r.height, time: pointerTime(e.timeStamp) });
      }
      return tap(e.timeStamp, x < 0.5 ? -1 : 1, e.pointerType === "mouse" ? "key" : "touch");
    }
    unlock();
    if (!line.state.launched) {
      if (pointers.size) return;
      if (canvas.isConnected && e.isTrusted) canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { y: e.clientY, angle: aim, time: e.timeStamp, drag: false });
    } else tap(e.timeStamp, 1, "touch");
  }
  function move(e: PointerEvent) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (Math.abs(p.y - e.clientY) > 6) p.drag = true;
    if (p.drag) tilt(p.angle + (p.y - e.clientY) / 3);
  }
  function up(e: PointerEvent) {
    const p = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (p && !p.drag) tap(p.time, 1, "touch");
  }
  function cancel(e: PointerEvent) {
    pointers.delete(e.pointerId);
  }
  function paint(now: number) {
    if (resumeAt && now >= resumeAt) {
      zero += resumeAt - frozen;
      canvas.dataset.zero = String(zero);
      frozen = -1;
      resumeAt = 0;
    }
    const paused = frozen < 0 ? 0 : resumeAt ? Math.min(3, Math.ceil((resumeAt - now) / 1000)) : -1;
    currentTime = Math.max(0, (frozen < 0 ? now : frozen) - zero);
    if (scene && options.crew !== loaded) {
      selectedAt = currentTime;
      loaded = options.crew;
      void loadCrew(loaded, true);
    }
    sound.winter = options.winter;
    // A long wait in the launcher must not create an unbounded trace.
    // Removing complete meter cycles leaves the visible power unchanged.
    if (scene && !line.run.taps.length && currentTime > 300000 && !pointers.size && !paused) {
      const offset = Math.floor(currentTime / 1600) * 1600;
      zero += offset;
      currentTime -= offset;
      line.state.step = 0;
      canvas.dataset.zero = String(zero);
    }
    const s = line.advance(waiting ? 0 : eventStep(currentTime));
    const active = "launched" in s ? s.launched : !waiting;
    if (!("launched" in s) && !paused && active && !s.done) {
      sound.music(currentTime / 1000);
      if (s.actionStep !== lastEffect && s.lastAction) {
        lastEffect = s.actionStep;
        sound.effect(s.lastAction, 0);
      }
    }
    if ("launched" in s && !paused && s.hitStep !== lastEffect && s.lastHit) {
      lastEffect = s.hitStep;
      sound.effect(s.lastHit, options.crew, s.bounces);
    }
    if (s.done && !finished) {
      // A frame stall may deliver a tap that was already past the landing.
      while (line.run.taps.length && line.run.taps[line.run.taps.length - 1].step >= s.step)
        line.run.taps.pop();
      finished = now;
      const list = quips["ending" in s ? s.ending || "paperwork" : "snow"];
      result = {
        practice: line.practice,
        score: s.score,
        run: line.run,
        misses: "misses" in s ? s.misses : 0,
        longest: "longest" in s ? s.longest : 0,
        flight: "bounces" in s ? {
          hits: s.bounces,
          mph: Math.round(s.peakSpeed * 3600 / 5280),
          height: Math.round(s.peakHeight),
        } : undefined,
        previous: best,
        line: list[(round + s.seed) % list.length],
      };
      best = Math.max(best, s.score);
      const key = line.practice ? practiceKey : game;
      bests[key] = best;
      save(key, best);
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const d = Math.max(1, Math.min(2, devicePixelRatio, Math.sqrt(2100000 / (w * h))));
    const pw = Math.round(w * d),
      ph = Math.round(h * d);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const view: View = {
      w,
      h,
      t: waiting ? -1 : currentTime / 1000,
      endTime: finished ? (now - finished) / 1000 : 0,
      winter: options.winter,
      reduced: reduced.matches,
      crew: options.crew,
      crewAge: Math.max(0, currentTime - selectedAt) / 1000,
      best: result?.previous ?? best,
      rival: null,
    };
    if (w && h) {
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if ("launched" in s) drawScene(ctx, s, view);
      else {
        drawStand(ctx, s, view);
        while (touches.length && now - touches[0].time >= 210) touches.shift();
        if (!paused && !reduced.matches && touches.length) {
          ctx.save();
          ctx.strokeStyle = looks[options.winter ? "winter" : "normal"].ink;
          ctx.lineWidth = 2;
          for (const tap of touches) {
            const u = Math.max(0, (now - tap.time) / 210);
            ctx.globalAlpha = Math.max(0, 0.8 * (1 - u));
            ctx.beginPath();
            ctx.arc(tap.x * w, tap.y * h, 15 + 14 * u, 0, 2 * Math.PI);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
    const score = getScore();
    const text = s.score.toLocaleString("en-US");
    if (score && score.textContent !== text) score.textContent = text;
    const meter = getMeter();
    if (meter && "launched" in s) meter.style.transform = "scaleX(" + s.power + ")";
    const next: Display = {
      ...blank,
      single: s.score === 1,
      active,
      paused,
      best,
      aim,
      ...("launched" in s
        ? { coffee: s.coffee, refill: s.bounces % 2 === 1, ride: !!s.ride, dive: canDive(s) }
        : {
            practice: line.practice,
            level: difficulty(s),
            ready: s.step >= s.readyStep,
            misses: s.misses,
            longest: s.longest,
          }),
      result,
    };
    if ((Object.keys(next) as (keyof Display)[]).some((k) => next[k] !== last[k]) || now === zero) {
      last = next;
      render(next);
    }
    frame = requestAnimationFrame(paint);
  }
  start(performance.now());
  render(last);
  frame = requestAnimationFrame(paint);
  document.addEventListener("visibilitychange", interrupt);
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", enter);
  window.addEventListener("keydown", keys);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", cancel);
  return {
    expert,
    tap,
    tilt,
    unlock,
    pause,
    resume,
    again,
    dispose() {
      cancelAnimationFrame(frame);
      sound.stop();
      document.removeEventListener("visibilitychange", interrupt);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", enter);
      window.removeEventListener("keydown", keys);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
    },
  };
}
