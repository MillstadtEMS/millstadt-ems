import { isPageVisible, isTesla, prefersReducedMotion as reducedMotion } from "@/lib/motion";
import { throwSnowball, type Point } from "@/lib/seasonal/snowballFlight";
import { between, type Actor, type Env } from "./actor";
import { paintedAt, type XY } from "./art";
import styles from "../../WinterSnowballAmbush.module.css";

export function createEffects(env: Env) {
  const bursts = new Map<number, HTMLElement[]>();
  const jolts = new Set<Animation>();
  let disposed = false;
  const element = (actor: Actor) => env.host()?.querySelector<HTMLElement>(`[data-actor="${actor.id}"]`) ?? null;
  // Positions on screen of a point on the character's stage, through every lean, bounce and jolt.
  function anchor(actor: Actor, [x, y]: XY): Point {
    const ref = element(actor)?.querySelector<SVGGraphicsElement>("[data-stage-ref]");
    const matrix = ref?.getScreenCTM();
    if (matrix) { const p = new DOMPoint(x, y).matrixTransform(matrix); return { x: p.x, y: p.y }; }
    return { x: actor.box.x + x / actor.rig.W * actor.box.w, y: actor.box.y + y / actor.rig.H * actor.box.h };
  }
  function stagePoint(actor: Actor, at: Point) {
    const matrix = element(actor)?.querySelector<SVGGraphicsElement>("[data-stage-ref]")?.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(at.x, at.y).matrixTransform(matrix.inverse());
  }
  /** Is there painted character (not transparent space, not the snow or the floor) at this point? */
  function inkAt(actor: Actor, x: number, y: number) {
    if (x < 0 || x > window.innerWidth) return false;
    const bottom = actor.kind === "classic" || actor.kind === "wave" ? actor.box.y + actor.box.h * .86 : actor.box.y + actor.box.h - actor.cut;
    if (y > bottom) return false;
    const root = element(actor);
    if (!root) return false;
    // (A rigged forearm is its own picture, the size of the one it was cut from.)
    const { arm } = actor.rig;
    for (const picture of root.querySelectorAll<SVGSVGElement>("svg[data-frame],svg[data-arm]")) {
      if (Number(getComputedStyle(picture).opacity) < .5) continue;
      const pose = picture.dataset.arm !== undefined ? arm && { ...actor.rig.frames[arm.frame], src: arm.src } : actor.rig.frames[picture.dataset.frame ?? ""];
      const matrix = picture.querySelector("image")?.getScreenCTM();
      if (!pose || !matrix) continue;
      const p = new DOMPoint(x, y).matrixTransform(matrix.inverse());
      if (p.x < 0 || p.y < 0 || p.x >= pose.w || p.y >= pose.h) continue;
      if (paintedAt(pose.src, p.x / pose.w, p.y / pose.h) ?? true) return true;
    }
    return false;
  }

  /**
   * A snowball from the character's hand at the visitor's screen. `at` is the hand on the stage and
   * `r` the radius it was held at (stage units): the ball leaves at exactly that size on screen.
   */
  function pelt(actor: Actor, at: XY, r?: number, lob = false) {
    const from = anchor(actor, at);
    const rim = r ? anchor(actor, [at[0] + r, at[1]]) : null;
    launch(from, rim ? 2 * Math.hypot(rim.x - from.x, rim.y - from.y) : undefined, lob);
  }
  function launch(from: Point, fromSize: number | undefined, lob: boolean) {
    const to = { x: window.innerWidth * between(.3, .7), y: window.innerHeight * between(.3, .62) };
    void throwSnowball({ from, to, toward: "viewer", splat: "none", fromSize, arc: lob ? between(150, 210) : undefined, onImpact: p => splash(p, "smack") });
  }
  /** The snowball in a rigged forearm's palm leaves it from wherever the arm has swung it to (on screen). */
  function peltFromArm(actor: Actor) {
    const held = element(actor)?.querySelector<SVGCircleElement>("[data-arm-ball]");
    const m = held?.getScreenCTM();
    if (!held || !m) return false;
    const c = new DOMPoint(held.cx.baseVal.value, held.cy.baseVal.value).matrixTransform(m);
    launch({ x: c.x, y: c.y }, 2 * held.r.baseVal.value * Math.hypot(m.a, m.b), true);
    return true;
  }
  /** A short burst at contact. The loose flakes lose speed and settle after the cloud clears. */
  function splash(at: Point, kind: "puff" | "smack", size?: number) {
    const layer = env.fx();
    if (!layer || disposed || !isPageVisible() || reducedMotion()) return;
    const d = size ?? (kind === "puff" ? Math.min(40, Math.max(24, window.innerWidth * .024)) : Math.min(84, Math.max(46, window.innerWidth * .05)));
    const bits = [document.createElement("i")];
    bits[0].className = kind === "puff" ? styles.puff : styles.smack;
    bits[0].style.cssText = `left:${at.x}px;top:${at.y}px;--d:${d}px`;
    const flecks = isTesla() ? 0 : kind === "puff" ? 4 : 6;
    for (let i = 0; i < flecks; i++) {
      const fleck = document.createElement("i"), angle = i / flecks * Math.PI * 2 + Math.random() * .6, reach = d * between(.5, .85);
      fleck.className = styles.fleck;
      fleck.style.cssText = `left:${at.x}px;top:${at.y}px;--d:${d}px;--fx:${(Math.cos(angle) * reach).toFixed(1)}px;--fy:${(Math.sin(angle) * reach).toFixed(1)}px`;
      bits.push(fleck);
    }
    bits.forEach(bit => layer.appendChild(bit));
    const timer = window.setTimeout(() => {
      bits.forEach(bit => bit.remove());
      bursts.delete(timer);
    }, 390);
    bursts.set(timer, bits);
  }
  /** Ragdoll: knocked away from the hit, wobbling loosely back. */
  function ragdoll(actor: Actor, power: number, from?: Point) {
    const stage = element(actor)?.querySelector<HTMLElement>("[data-stage]");
    if (!stage || reducedMotion()) return;
    const away = from && from.x > actor.box.x + actor.box.w / 2 ? -1 : 1;
    const r = 10 * power * away, t = 7 * power * away;
    // The acrobat takes the impact on planted feet. Finish the recoil before his
    // 460 ms knee bend so no secondary wobble carries into a rotation in the air.
    const planted = actor.kind === "backflip";
    const jolt = stage.animate(planted ? [
      { rotate: "0deg" },
      { rotate: `${r * .65}deg`, offset: .24 },
      { rotate: `${-r * .28}deg`, offset: .59 },
      { rotate: "0deg" },
    ] : [
      { rotate: "0deg", translate: "0 0", scale: "1 1" },
      { rotate: `${r}deg`, translate: `${t}px ${-3 * power}px`, scale: "1.04 .95", offset: .14 },
      { rotate: `${-r * .7}deg`, translate: `${-t * .55}px 0`, scale: ".97 1.03", offset: .34 },
      { rotate: `${r * .42}deg`, translate: `${t * .25}px 0`, scale: "1 1", offset: .56 },
      { rotate: `${-r * .18}deg`, offset: .78 },
      { rotate: "0deg", translate: "0 0", scale: "1 1" },
    ], { duration: planted ? 440 : 680 + 180 * power, easing: "cubic-bezier(.2,.7,.3,1)" });
    jolts.add(jolt);
    const finished = () => jolts.delete(jolt);
    void jolt.finished.then(finished, finished);
  }

  function clear() {
    for (const [timer, bits] of bursts) {
      window.clearTimeout(timer);
      bits.forEach(bit => bit.remove());
    }
    bursts.clear();
    jolts.forEach(animation => animation.cancel());
    jolts.clear();
  }
  return {
    element, anchor, stagePoint, inkAt, pelt, peltFromArm, splash, ragdoll, clear,
    dispose() { disposed = true; clear(); },
  };
}
