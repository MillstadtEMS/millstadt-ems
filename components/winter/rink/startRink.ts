import { isPageVisible, isTesla, prefersReducedMotion } from "@/lib/motion";
import { screenToRink } from "@/lib/seasonal/winterMotion";
import { claimPerson } from "@/lib/seasonal/cast";
import { snowballLayer, throwSnowball, visitorThrow, windUp, type Point } from "@/lib/seasonal/snowballFlight";
import { isSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import { rinkKnockdownEvent, rinkRescueEvent, type RinkKnockdown, type RinkRescueState } from "../../WinterRinkRescue";
import { snowHit } from "../../WinterSnowballFight";
import { rinkSceneEvent } from "../../WinterMylieRink";
import { createRenderer, type RinkWorld } from "./renderer";
import { startRinkClock } from "./clock";
import {
  clamp, CREW, depthScale, dylanShow, FALL, figurePose, GETUP, hittable, HOP, IMPACT, inJump, K, LIE_LENGTH, lyingPose, newSim, rand, restFacing,
  SHOW, skaterArt, snowballInHand, step, stillSpots, type Sim, type SkaterId,
} from "./simulation";

// Orchestrate interactions, skating, rare hockey scenes and handoff to the rescue crew.
export function startRink(layer: HTMLElement, rink: HTMLElement, say: (message: string) => void) {
  const tesla = isTesla();
  const params = new URLSearchParams(window.location.search);
  const preview = params.get("preview") === "ve";
  const dylanPreview = preview && params.get("dylan-preview") === "now";
  const hockeyPreview = preview && params.get("hockey-preview") === "now";
  const sims = new Map(skaterArt.map(art => [art.id, newSim(art)] as const));
  const world: RinkWorld = { aspect: 4.9, sims, width: 0, height: 0, clock: 0, still: prefersReducedMotion(), loosePuck: null };
  const renderer = createRenderer(layer, rink, world, tesla);
  if (!renderer) return;
  const { lanes, screenOf, interceptFor, puff, spray, clearParticles, render, placeLead, renderPuck, trace } = renderer;
  let running = false, disposed = false, frames = 0, nextTrack = 0, deferred = 0;
  let rescue: RinkRescueState | null = null;
  // The hockey pair is a surprise every few minutes the rink is on screen (the first within a
  // minute or two of seeing it).
  let hockeyClock = 0, hockeyLive = false;
  let hockeyNext = hockeyPreview ? 3 : rand(40, 90);
  let dylanTry = dylanPreview ? 1 : 4, dylanRelease: (() => void) | null = null;
  const ownAnimations = new WeakSet<Animation>();

  if (world.still) placeStill();

  function placeStill() {
    for (const s of sims.values()) {
      const spot = stillSpots[s.id];
      if (!spot || !s.route?.loop) continue;
      const [x, f, facing] = spot;
      s.x = x; s.f = f; s.facing = s.flipFrom = facing; s.turn = 1; s.ux = s.uz = 0; s.lean = 0;
    }
  }

  function wobble(s: Sim, fromX: number, strength: number) {
    if (world.still) return;
    const me = screenOf(s, s, .5, .5);
    const away = me.x >= fromX ? 1 : -1;
    s.wobV += away * strength;
    s.stun = world.clock + .55;
    s.bump = world.clock;
    s.flail = world.clock + .38;
    if (s.art.frames.length > 1 && s.id === "girl") s.frame = 1;
  }

  const capital = (name: string) => name[0].toUpperCase() + name.slice(1);

  const hitWindow = 2500;
  function land(s: Sim, to: Point, from: Point, visitor: boolean) {
    const lane = lanes.get(s.id)!;
    if (isSnowballTimeout() || !running) return;
    const box = rink.getBoundingClientRect();
    const impact = screenToRink(box, to);
    if (!hittable(s) || !lane.on) {
      puff(layer, impact.x, impact.y, 16);
      return;
    }
    const chest = screenOf(s, { x: s.x, f: s.f, facing: s.facing, lift: figurePose(s, world.clock, world.still).lift }, s.art.chest[0], s.art.chest[1]);
    const reach = s.art.tall / 100 * world.height * depthScale(s.f) * .34 + 8;
    if (Math.hypot(chest.x - to.x, chest.y - to.y) > reach) {
      puff(layer, impact.x, impact.y, 14);
      return;
    }
    puff(layer, impact.x, impact.y, clamp(reach * .4, 10, 24));
    wobble(s, from.x, visitor ? 150 : 120);
    if (!visitor) return;
    const now = performance.now();
    s.hits = s.hits.filter(time => now - time <= hitWindow);
    s.hits.push(now);
    if (s.hits.length >= 3) {
      s.hits = [];
      const along = impact.x - screenToRink(box, from).x;
      knockDown(s, along * s.facing > 0);
      say(`${capital(s.art.name)} is down! Calling the Millstadt medics.`);
    } else say(`Snowball hit ${s.hits.length} of 3 on ${s.art.name}.`);
    lane.lane.dataset.hits = String(s.hits.length);
  }

  // Time out stops snowballs on the ice too, the same as clicks on characters anywhere else.
  function visitorShot(id: SkaterId) {
    const s = sims.get(id);
    if (!s || isSnowballTimeout() || !hittable(s) || !lanes.get(id)!.on) return;
    const to = interceptFor(s, null);
    void visitorThrow(to, { splat: "none", onImpact: () => { if (!disposed) land(s, to, { x: window.innerWidth / 2, y: window.innerHeight }, true); } });
  }

  function knockDown(s: Sim, forward = false) {
    if (!hittable(s)) return;
    s.forward = forward;
    if (!world.still && inJump(s, world.clock)) { s.pendingFall = true; return; }
    if (s.mode === "show") {
      const at = dylanShow(world.clock - s.t0, s.art.height);
      if (s.pendingFall && s.facing !== at.facing) s.forward = !s.forward;
      s.x = at.x; s.f = at.f; s.facing = s.flipFrom = at.facing;
    }
    s.entryLean = figurePose(s, world.clock, world.still).rot;
    s.bump = s.hop = -1; s.flail = 0;
    s.turn = 1; s.ux = s.uz = 0; s.frame = 0; s.pendingFall = false;
    s.mode = "fall"; s.t0 = world.clock;
    if (world.still) { s.mode = "down"; s.t0 = world.clock; callMedics(s); }
  }

  // Keyboard players keep their place when a skater goes down; a mouse or finger tap leaves focus
  // alone, so no focus ring jumps onto another skater.
  function focusElsewhere(s: Sim) {
    const lane = lanes.get(s.id)!;
    if (document.activeElement !== lane.button || !lane.button.matches(":focus-visible")) return;
    const other = [...sims.values()].find(o => o !== s && hittable(o) && lanes.get(o.id)!.on);
    if (other) lanes.get(other.id)!.button.focus({ preventScroll: true });
  }

  // Hand the fallen skater to the medics, exactly where they lie.
  function callMedics(s: Sim) {
    const end = lyingPose(s.art, s.forward), shrink = depthScale(s.f);
    const unit = s.art.tall * shrink / s.art.height; // rink-height percent per canvas px
    let started = false;
    const detail: RinkKnockdown = {
      person: s.id, name: s.art.name, ambulance: true,
      x: s.x + s.facing * end.centre * unit / 100 * world.height / world.width,
      floor: s.f, scale: shrink * CREW, width: s.art.height * LIE_LENGTH * unit, flip: restFacing(s),
      patient: { src: s.art.lie.src, width: s.art.lie.width, height: s.art.lie.height, rest: .97 },
      onStart: () => {
        if (disposed) return;
        started = true;
        focusElsewhere(s);
        s.mode = "rest"; s.until = Infinity;
        render(s);
      },
      onComplete: () => {
        if (disposed) return;
        if (!started) { s.mode = "down"; s.until = world.clock + .4; return; }
        // Everyday skaters lace up again and come back; Dylan and the hockey players are done for now.
        if (!s.route?.loop) { s.mode = "gone"; if (s.id === "dylan") releaseDylan(); return; }
        s.mode = "rest"; s.until = world.clock + rand(3, 6);
      },
    };
    const accepted = !window.dispatchEvent(new CustomEvent(rinkKnockdownEvent, { cancelable: true, detail }));
    s.until = accepted ? Infinity : world.clock + 1.3;
  }

  // A rescued skater laces up again and skates back in from the side (or simply reappears in
  // their spot when motion is reduced).
  function comeBack(s: Sim) {
    const route = s.route!, l = route.loop!, spot = stillSpots[s.id];
    s.x = l.dir > 0 ? -.1 : 1.1; s.f = l.cf - l.af * .6;
    s.ux = route.cruise * .8 * l.dir; s.uz = 0; s.facing = s.flipFrom = l.dir; s.turn = 1;
    s.wob = s.wobV = 0; s.lean = 0;
    if (world.still && spot) { [s.x, s.f, s.facing] = spot; s.flipFrom = s.facing; s.ux = 0; }
    s.mode = "loop"; s.nextEvent = world.clock + rand(6, 12);
    if (rescue || spotlight()) hold(s, rescue?.x ?? .45);
  }

  function releaseDylan() {
    dylanRelease?.();
    dylanRelease = null;
    // Back up to the lights or off on another antic for a while before the next show.
    dylanTry = world.clock + (dylanPreview ? 6 : rand(25, 40));
    releaseHolds();
  }

  // Dylan's axel, the hockey surprise and Mylie's cocoa run (WinterMylieRink) get the ice to themselves.
  let sceneOn = false;
  function spotlight() {
    const dylan = sims.get("dylan")!;
    return !world.still && (hockeyLive || sceneOn || dylan.mode === "show" || dylan.mode === "exit");
  }
  const onScene = (event: Event) => {
    const detail = (event as CustomEvent<{ active: boolean; x: number }>).detail;
    sceneOn = Boolean(detail?.active);
    if (sceneOn) clearIce(detail.x); else releaseHolds();
  };

  function clearIce(x: number) {
    for (const s of sims.values()) if (s.route?.loop && ["loop", "brake", "aim", "throw", "spin"].includes(s.mode)) hold(s, x);
  }

  function releaseHolds() {
    if (rescue || spotlight()) return;
    for (const s of sims.values()) if (s.mode === "hold" && s.route?.loop) resume(s);
  }

  // While the medics work (or a show is on), everyone else drifts to the back boards and watches.
  function hold(s: Sim, x: number) {
    const taken = [...sims.values()].filter(o => o !== s && o.mode === "hold").map(o => o.holdX);
    const slots = [.2, .29, .38, .6, .68, .75].filter(slot => Math.abs(slot - x) > .14 && !taken.includes(slot));
    if (!slots.length) return;
    s.holdX = slots.reduce((best, slot) => Math.abs(slot - s.x) < Math.abs(best - s.x) ? slot : best);
    s.holdF = rand(.36, .43); s.lookX = x; s.mode = "hold"; s.frame = 0;
    eligible(s, false);
  }

  function onRescue(event: Event) {
    if (!(event instanceof CustomEvent)) return;
    const state = event.detail as RinkRescueState;
    rescue = state.active ? state : null;
    for (const s of sims.values()) {
      if (s.id === "dylan") continue;
      if (state.active && s.id !== state.person && ["loop", "brake", "aim", "throw", "spin"].includes(s.mode)) hold(s, state.x);
      else if (!state.active && s.mode === "hold") resume(s);
    }
  }

  // Back to the laps; a hockey player who watched his teammate get carried off skates away.
  function resume(s: Sim) {
    if (!s.route?.loop) { s.mode = "exit"; return; }
    if (spotlight() && !rescue) return;
    s.mode = "loop"; s.nextEvent = Math.max(s.nextEvent, world.clock + rand(3, 6));
  }

  // The green-jacket skater can be picked as a thrower by the site-wide fight only while he
  // stands with a snowball cocked; the rest of the time he's just a target.
  function eligible(s: Sim, on: boolean) {
    const lead = lanes.get(s.id)!.lead;
    if (on) {
      lead.removeAttribute("data-snow-role");
      const box = s.art.frames[0].body, hx = s.facing > 0 ? snowballInHand[0] : 1 - snowballInHand[0];
      const left = s.facing > 0 ? box[0] : 1 - box[0] - box[2];
      lead.dataset.snowHand = `${((hx - left) / box[2]).toFixed(3)},${((snowballInHand[1] - box[1]) / box[3]).toFixed(3)}`;
    } else lead.dataset.snowRole = "target";
  }

  function canThrow() {
    if (isSnowballTimeout() || world.still || !isPageVisible() || rescue || !running) return false;
    const typing = document.activeElement?.matches('input:not([type="button"]):not([type="submit"]),textarea,select,[contenteditable="true"]');
    return !typing && !document.querySelector('dialog[open],[aria-modal="true"]');
  }

  function pickTarget(s: Sim): HTMLElement | null {
    const me = lanes.get(s.id)!.lead;
    const vw = window.innerWidth, vh = window.innerHeight, origin = screenOf(s, s, .5, .4);
    const choices = [...document.querySelectorAll<HTMLElement>("[data-snow-fighter]")].filter(el => {
      if (el === me || el.closest('[data-snow-off="true"]')) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.bottom < 70 || r.top > vh - 24 || r.right < 0 || r.left > vw) return false;
      return Math.hypot(r.left + r.width / 2 - origin.x, r.top + r.height / 2 - origin.y) < Math.max(320, vw * .6);
    });
    const skaters = choices.filter(el => el.closest("[data-lead]"));
    const pool = skaters.length && Math.random() < .65 ? skaters : choices;
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }

  function aimAt(target: HTMLElement, from: Point): { to: Point; skater: Sim | null } {
    const id = target.closest<HTMLElement>("[data-lead]")?.dataset.lead as SkaterId | undefined;
    const skater = id ? sims.get(id) ?? null : null;
    if (skater && hittable(skater)) return { to: interceptFor(skater, from), skater };
    const r = target.getBoundingClientRect();
    return { to: { x: r.left + r.width * rand(.4, .6), y: r.top + r.height * rand(.25, .45) }, skater: null };
  }

  function ownThrow(s: Sim, target: HTMLElement | null) {
    eligible(s, false);
    s.mode = "throw"; s.until = world.clock + .62;
    if (!target || !target.isConnected || !canThrow()) { s.frame = 0; return; }
    const figure = lanes.get(s.id)!.figure;
    const motion = windUp(figure, s.facing, .8);
    void motion.release.then(() => {
      s.frame = 0;
      if (disposed || !canThrow() || !target.isConnected) return;
      const from = screenOf(s, { x: s.x, f: s.f, facing: s.facing, lift: 0 }, snowballInHand[0], snowballInHand[1]);
      const { to, skater } = aimAt(target, from);
      void throwSnowball({ from, to, splat: "none", onImpact: () => {
        if (disposed) return;
        if (skater) land(skater, to, from, false);
        else if (target.isConnected) { snowHit(target, from); puff(snowballLayer(), to.x, to.y, 15, true); }
        else puff(snowballLayer(), to.x, to.y, 12, true);
      } });
    });
  }

  let throwTarget: HTMLElement | null = null, frameDt = 0;
  // True on the one frame when a timeline passes a moment (for one-off effects like ice spray).
  const crossed = (t: number, moment: number) => t >= moment && t - frameDt < moment;
  function behave(s: Sim) {
    const lane = lanes.get(s.id)!;
    if (s.pendingFall && !inJump(s, world.clock)) knockDown(s, s.forward);
    if (s.hop >= 0 && crossed(world.clock - s.hop, HOP.land)) spray(s, -s.facing, .6);
    if (s.frame && s.id === "girl" && world.clock > s.flail && s.mode !== "spin") s.frame = 0;
    switch (s.mode) {
      case "loop":
        if (world.clock < s.nextEvent || world.still) break;
        if (s.id === "speed") { s.hop = world.clock; s.nextEvent = world.clock + rand(6, 11); }
        else if (s.id === "girl" && !rescue) { s.mode = "brake"; s.next = "spin"; s.until = world.clock + .7; }
        else if (s.id === "green") {
          throwTarget = canThrow() ? pickTarget(s) : null;
          if (throwTarget) { s.mode = "brake"; s.next = "aim"; s.until = world.clock + .75; spray(s, s.facing, .7); }
          else s.nextEvent = world.clock + 3;
        } else s.nextEvent = world.clock + 30;
        break;
      case "brake":
        // A stop before a spin or a throw ends once they've stopped; a hockey stop holds its ground.
        if (world.clock < s.until && (!s.next || Math.hypot(s.ux, s.uz) > .05)) break;
        if (s.next === "spin") { s.mode = "spin"; s.t0 = world.clock; s.until = world.clock + 1.3; s.spinTurns = [2, 2.5, 3][Math.floor(Math.random() * 3)]; }
        else if (s.next === "aim") {
          s.mode = "aim"; s.frame = 1; s.until = world.clock + rand(.75, 1.25);
          const r = throwTarget?.getBoundingClientRect(), me = screenOf(s, s, .5, .5);
          const box = rink.getBoundingClientRect();
          const across = r && screenToRink(box, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
          s.lookX = across ? s.x + (across.x - screenToRink(box, me).x) / Math.max(1, world.width) : s.x + s.facing;
          eligible(s, true);
        } else if (s.next === "hold") { hold(s, s.lookX); s.until = world.clock + 3; }
        else s.mode = s.route?.loop ? "loop" : "exit";
        s.next = null;
        break;
      case "spin":
        if (world.clock < s.until) break;
        if (s.spinTurns % 1) s.facing = s.flipFrom = s.facing > 0 ? -1 : 1;
        s.turn = 1; s.mode = "loop"; s.nextEvent = world.clock + rand(10, 17);
        break;
      case "aim": {
        // Picked by the site-wide fight: wind up for real and let the ball go from his hand.
        const picked = lane.lead.getAnimations().find(a => !ownAnimations.has(a) && a.playState === "running" &&
          (a.effect as KeyframeEffect | null)?.getKeyframes?.()[1]?.offset === .42);
        if (picked) {
          ownAnimations.add(picked);
          eligible(s, false);
          const motion = windUp(lane.figure, s.facing, .8);
          void motion.release.then(() => { s.frame = 0; });
          s.mode = "throw"; s.until = world.clock + .62;
        } else if (world.clock >= s.until) ownThrow(s, throwTarget);
        break;
      }
      case "throw":
        if (world.clock < s.until) break;
        s.frame = 0; s.mode = "loop"; s.nextEvent = world.clock + rand(8, 14); throwTarget = null;
        break;
      case "rush":
        if (s.x > 1.25 || s.x < -.25) s.mode = "gone";
        break;
      case "charge": {
        const rival = s.rival ? sims.get(s.rival) : undefined;
        const live = rival?.mode === "rush" || rival?.mode === "charge";
        if (rival && live && Math.hypot((rival.x - s.x) * world.aspect, (rival.f - s.f) * K) < .42) collide(s, rival);
        else if (!live || world.clock > s.until) s.mode = "exit";
        break;
      }
      case "fall":
        if (crossed(world.clock - s.t0, FALL * IMPACT)) spray(s, -restFacing(s), 1.1);
        if (world.clock - s.t0 < FALL) break;
        s.mode = "down"; s.t0 = world.clock;
        callMedics(s);
        break;
      case "down":
        if (world.clock >= s.until) { s.mode = "getup"; s.t0 = world.clock; }
        break;
      case "getup":
        if (world.clock - s.t0 < GETUP) break;
        s.wob = s.wobV = 0;
        if (!s.route?.loop) s.mode = "exit";
        else { s.mode = "loop"; if (rescue || spotlight()) hold(s, rescue?.x ?? s.x); }
        break;
      case "rest":
        if (world.clock >= s.until && s.route?.loop) comeBack(s);
        break;
      case "exit":
        if (s.x < -.2 || s.x > 1.2) { s.mode = "gone"; if (s.id === "dylan") releaseDylan(); }
        break;
      case "show": {
        const t = world.clock - s.t0;
        if (crossed(t, SHOW[1])) spray(s, -1, .8);
        else if (crossed(t, SHOW[2])) spray(s, -1, 1.2);
        if (s.mode === "show" && t >= SHOW[4]) { s.mode = "gone"; releaseDylan(); }
        break;
      }
      case "gone":
        if (s.id !== "dylan" || world.clock < dylanTry) break;
        dylanTry = world.clock + 4;
        if (rescue || hockeyLive || isSnowballTimeout() || !running) break;
        dylanRelease = dylanPreview ? () => {} : claimPerson("dylan");
        if (!dylanRelease) break;
        s.mode = "show"; s.t0 = world.clock; s.wob = s.wobV = 0; s.hits = []; s.pendingFall = false;
        if (world.still) {
          const [x, f] = stillSpots.dylan!;
          s.x = x; s.f = f; s.facing = 1; s.mode = "hold"; s.holdX = x; s.holdF = f; s.until = world.clock + 7;
        } else clearIce(.44);
        say("Dylan from Millstadt EMS just skated onto the rink.");
        break;
      case "hold":
        if (s.id === "dylan" && world.clock >= s.until && !rescue) { s.mode = "gone"; releaseDylan(); }
        else if (!s.route?.loop && s.id !== "dylan" && !rescue && world.clock >= s.until) s.mode = "exit";
        break;
    }
  }

  // The rare hockey surprise: the Red Wings player rushes in with the puck, the Blues player
  // charges from the other side, they meet with a real check and one of them goes down for the
  // medics. Everyone else clears to the back boards and watches; the other player skates off after.
  function hockeyTick(dt: number) {
    const red = sims.get("redwings")!, blue = sims.get("blues")!;
    if (hockeyLive && red.mode === "gone" && blue.mode === "gone") {
      hockeyLive = false;
      releaseHolds();
    }
    if (hockeyLive || sceneOn || rescue || world.still || isSnowballTimeout() || sims.get("dylan")!.mode !== "gone") return;
    hockeyClock += dt;
    if (hockeyClock < hockeyNext) return;
    hockeyClock = 0;
    hockeyNext = hockeyPreview ? 25 : rand(150, 240);
    const meetX = rand(.42, .58), meetF = rand(.12, .2);
    hockeyLive = true;
    clearIce(meetX);
    Object.assign(red, { x: -.12, f: meetF + .025, ux: red.route!.cruise, uz: 0, facing: 1, flipFrom: 1, turn: 1, mode: "rush",
      holdX: 1.4, holdF: meetF, rival: "blues", wob: 0, wobV: 0, hits: [], lean: 4 } satisfies Partial<Sim>);
    Object.assign(blue, { x: 1.12, f: meetF - .02, ux: -blue.route!.cruise, uz: 0, facing: -1, flipFrom: -1, turn: 1, mode: "charge",
      until: world.clock + 6, rival: "redwings", wob: 0, wobV: 0, hits: [], lean: -4 } satisfies Partial<Sim>);
    world.loosePuck = null;
    say("Hockey on the rink! A Red Wings player and a Blues player are racing for the puck.");
  }

  function collide(a: Sim, b: Sim) {
    const loser = Math.random() < .5 ? a : b, winner = loser === a ? b : a;
    const red = sims.get("redwings")!;
    world.loosePuck = { x: red.x + red.facing * .035, f: red.f, vx: red.ux * 1.25 / world.aspect, t0: world.clock };
    spray(a, a.facing, 1.5); spray(b, b.facing, 1.5);
    // Both bounce off the hit; the loser's feet go out from under him.
    winner.ux *= -.3; winner.uz = 0;
    winner.mode = "brake"; winner.next = "hold"; winner.until = world.clock + .9; winner.lookX = loser.x;
    wobble(winner, screenOf(loser, loser, .5, .5).x, 260);
    loser.wob = 0; loser.wobV = 0;
    knockDown(loser);
    say(`Big hit! ${capital(loser.art.name)} is down on the ice.`);
  }

  function advance(time: number, seconds: number, still: boolean) {
    if (!running || disposed) return;
    frames++;
    // The car's browser runs the rink at half rate.
    if (tesla && !still && frames % 2) { deferred = seconds; return; }
    const dt = still ? seconds : Math.min(.05, deferred + seconds);
    deferred = 0;
    world.clock += dt; frameDt = dt;
    for (const s of sims.values()) behave(s);
    if (!still) {
      hockeyTick(dt);
      for (const s of sims.values()) step(s, dt, world.clock, world);
    }
    for (const s of sims.values()) {
      render(s);
      if (time >= nextTrack) trace(s);
      if (s.hits.length && (time - s.hits[0] > hitWindow || !hittable(s))) {
        s.hits = hittable(s) ? s.hits.filter(hit => time - hit <= hitWindow) : [];
        lanes.get(s.id)!.lane.dataset.hits = String(s.hits.length);
      }
    }
    if (time >= nextTrack) nextTrack = time + 48;
    renderPuck(dt);
    if (still || frames % (tesla ? 6 : 3) === 0) for (const s of sims.values()) placeLead(s);
  }

  const size = new ResizeObserver(([entry]) => {
    if (disposed) return;
    world.width = entry.contentRect.width; world.height = entry.contentRect.height;
    if (world.height) world.aspect = world.width / world.height;
    if (running) for (const s of sims.values()) render(s);
  });
  size.observe(layer);
  const stopClock = startRinkClock(rink, {
    advance, placeStill,
    setRunning(next, still) {
      world.still = still;
      running = next;
      deferred = 0;
      if (!running || world.still) clearParticles();
    },
    clearHits() {
      for (const s of sims.values()) {
        s.hits = [];
        lanes.get(s.id)!.lane.dataset.hits = "0";
      }
    },
  });
  window.addEventListener(rinkRescueEvent, onRescue);
  window.addEventListener(rinkSceneEvent, onScene);
  // Snowballs from anyone else in the fight knock skaters off balance.
  const onHit = (event: Event) => {
    const id = (event.currentTarget as HTMLElement).closest<HTMLElement>("[data-lead]")?.dataset.lead as SkaterId | undefined;
    const s = id && sims.get(id);
    const from = (event as CustomEvent<{ from?: Point }>).detail?.from;
    if (s && hittable(s)) wobble(s, from?.x ?? window.innerWidth / 2, 125);
  };
  for (const lane of lanes.values()) lane.lead.addEventListener("mems:snow-hit", onHit);
  function dispose() {
    disposed = true;
    running = false;
    stopClock();
    clearParticles();
    size.disconnect();
    window.removeEventListener(rinkRescueEvent, onRescue);
    window.removeEventListener(rinkSceneEvent, onScene);
    for (const lane of lanes.values()) lane.lead.removeEventListener("mems:snow-hit", onHit);
    dylanRelease?.();
  }
  return { visitorShot, dispose };
}
