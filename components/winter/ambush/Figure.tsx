import type { CSSProperties } from "react";
import { FieldBag, type Rig } from "./art";
import type { View } from "./actor";
import styles from "../../WinterSnowballAmbush.module.css";

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

/**
 * The snow heaped on a character (stage units), like the drive-by's buried sleigh riders: a mound
 * wider than they are, with rounded shoulders that run on down past the floor line, lumpy along the
 * top (lumpier the deeper it gets) and level across the face; at `b` = 1 it comes up to just under
 * the eyes, so they still peek out over it.
 */
function pileShape(rig: Rig, b: number) {
  const { W, H } = rig, floor = H * rig.visible, eye = (rig.eyes ?? H * .25) + H * .03;
  // (The open side of a corner lean always tips down, so the heap's foot stays below the floor line.)
  const level = floor - (floor - eye) * b, base = floor + H * .08, lump = Math.min(1, b * 2.2);
  const fx = rig.faces[0][0], half = W * .16;
  const xs = -W * .3, xe = W * 1.3;
  const fmt = (v: number) => v.toFixed(1);
  const smooth = (e0: number, e1: number, v: number) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  // Lumps of uneven widths along the top, each bulging in proportion to its width.
  const widths = [1, 1.45, .85, 1.25, 1, 1.55, .8, 1.3, 1.1, .9, 1.35, 1, 1.5, .85, 1.2];
  const total = widths.reduce((sum, w) => sum + w, 0);
  let run = 0;
  const pts = [0, ...widths].map((w, i) => {
    run += i ? w : 0;
    const u = run / total, x = xs + (xe - xs) * u, dome = smooth(0, .34, u) * smooth(1, .66, u);
    return { x, face: Math.abs(x - fx) < half, y: base - (base - level) * dome, dome };
  });
  // Lumps bulge up between the points; across the face the snow lies level, dipping a touch.
  const curve = (dy: number) => {
    let d = `${fmt(pts[0].x)} ${fmt(pts[0].y + dy)}`;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i];
      const cy = p.face && q.face ? Math.max(p.y, q.y) + H * .01 * lump
        : Math.min(p.y, q.y) - (q.x - p.x) * .55 * (.3 + .7 * lump) * Math.max(.35, Math.min(p.dome, q.dome));
      d += ` Q ${fmt((p.x + q.x) / 2)} ${fmt(cy + dy)} ${fmt(q.x)} ${fmt(q.y + dy)}`;
    }
    return d;
  };
  const top = curve(0);
  // Cool shadows tucked under the lumps, inside the heap (two rows on a deep heap).
  const shade = pts.slice(1).flatMap((q, i) => {
    const p = pts[i], mid = (p.x + q.x) / 2, reach = (q.x - p.x) * .42;
    if (p.face || q.face || Math.min(p.y, q.y) > floor - H * .05) return [];
    const rows = [Math.max(p.y, q.y) + H * .045];
    if (b > .6 && i % 2) rows.push(rows[0] + (floor - rows[0]) * .55);
    return rows.filter(y => y < floor).map(y => `M ${fmt(mid - reach)} ${fmt(y)} Q ${fmt(mid)} ${fmt(y - H * .028)} ${fmt(mid + reach)} ${fmt(y)}`);
  }).join(" ");
  return {
    fill: `M ${fmt(xs)} ${fmt(base)} L ${top} L ${fmt(xe)} ${fmt(base)} Z`, edge: `M ${top}`, shade,
    // The rim's soft inner roll, and the shadow the heap casts on the body just above it.
    roll: `M ${curve(H * .024)}`, cast: `M ${curve(-H * .014)}`,
  };
}

export function Figure({ view, onShoot }: { view: View; onShoot: (id: number) => void }) {
  const { rig, box } = view;
  const shownAt = (box.h - view.cut) / box.h;
  const lean = view.tilt * Math.PI / 180;
  // Bubbles sit over the head's resting place (shifted along a corner lean) and open toward the page.
  const headX = rig.head[0] / rig.W * box.w + (box.h * shownAt - rig.head[1] / rig.H * box.h) * Math.sin(lean);
  const headY = rig.head[1] / rig.H * box.h + (view.edge === "drift" ? 4 : -4);
  const face = rig.faces[0];
  const style = {
    "--x": box.x + "px", "--y": box.y + "px", "--w": box.w + "px", "--h": box.h + "px",
    "--cut": view.cut + "px", "--tilt": view.tilt + "deg", "--side": view.edge === "corner-right" ? -1 : 1,
    "--pivot": view.edge === "corner-left" ? `${pct(view.hide)} ${pct(shownAt)}` : view.edge === "corner-right" ? `${pct(1 - view.hide)} ${pct(shownAt)}` : "50% 100%",
    "--floor-at": pct(shownAt), "--duck": pct(rig.ground ? .8 : rig.visible * .84), "--lift": pct(-view.lift),
    "--bx": headX + "px", "--by": headY + "px",
    // Song notes float up beside the singer, on the open side, never across the face.
    "--nx": (rig.mouth?.[0] ?? 0) / rig.W * box.w + (view.talk === "left" ? -1 : 1) * Math.min(box.w * .26, box.h * .16) + "px",
    "--ny": (rig.mouth?.[1] ?? 0) / rig.H * box.h + "px", "--dir": view.talk === "left" ? -1 : 1,
    "--cx": pct(face[0] / rig.W), "--cy": pct(face[1] / rig.H), "--cw": Math.max(44, box.w * .34) + "px",
  } as CSSProperties;
  const stand = rig.ground !== undefined;
  const pile = view.bury > 0 ? pileShape(rig, view.bury) : null;
  const ballD = pct(2 * (rig.ballR ?? rig.W * .05) / rig.W);
  const arm = rig.arm, armFrame = arm ? rig.frames[arm.frame] : undefined;
  // The swish of the throwing arm, around the hand the ball leaves from.
  const swish = view.phase === "hurl" || view.phase === "release" ? rig.ball : undefined;
  return (
    <div className={styles.actor} data-actor={view.id} data-snow-ambush={view.people.join(" ")} data-kind={view.kind} data-edge={view.edge}
      data-phase={view.phase} data-frame={view.frame || undefined} data-hits={view.hits} data-stand={stand || undefined}
      data-fast={view.fast || undefined} data-slow={view.slow || undefined} data-heap={pile ? "" : undefined} style={style}>
      {(view.edge === "drift" || stand || ((view.kind === "classic" || view.kind === "wave") && view.edge === "floor")) && <div className={styles.drift} />}
      <div className={styles.clip} aria-hidden="true"><div className={styles.lean}><div className={styles.rise}><div className={styles.motion}>
        <div className={styles.stage} data-stage="">
          {Object.entries(rig.frames).map(([key, pose]) => (
            <svg key={key} className={styles.frame} data-frame={key} data-on={view.frame === key || undefined} viewBox={`0 0 ${pose.w} ${pose.h}`}
              preserveAspectRatio="none" focusable="false"
              style={{ left: pct(pose.x / rig.W), top: pct(pose.y / rig.H), width: pct(pose.w * pose.s / rig.W), height: pct(pose.h * pose.s / rig.H) }}>
              <image href={pose.src} width={pose.w} height={pose.h} preserveAspectRatio="none" />
              <FieldBag pose={pose} />
            </svg>
          ))}
          {/* The classic thrower bursts out of the drift with the snowball already on the palm of the throwing hand. */}
          {view.kind === "classic" && rig.hand && <i className={styles.heldBall} data-palm="" style={{ left: pct(rig.hand[0] / rig.W), top: pct(rig.hand[1] / rig.H), width: ballD }} />}
          {arm && armFrame && (
            // The rigged forearm over its stump (turned about the elbow by the throw's CSS), with the
            // snowball in its palm while she holds one.
            <svg className={styles.arm} data-arm="" data-on={view.frame === arm.frame || undefined} viewBox={`0 0 ${armFrame.w} ${armFrame.h}`} preserveAspectRatio="none" focusable="false"
              style={{ left: pct(armFrame.x / rig.W), top: pct(armFrame.y / rig.H), width: pct(armFrame.w * armFrame.s / rig.W), height: pct(armFrame.h * armFrame.s / rig.H) }}>
              <defs>
                <radialGradient id={`held-${view.id}`} cx="33%" cy="28%" r="78%">
                  <stop offset="0" stopColor="#fff" /><stop offset=".26" stopColor="#fff" /><stop offset=".54" stopColor="#f1f9ff" />
                  <stop offset=".84" stopColor="#cfe3f4" /><stop offset="1" stopColor="#9dbcd9" />
                </radialGradient>
              </defs>
              <g className={styles.forearm} style={{ transformOrigin: `${arm.elbow[0]}px ${arm.elbow[1]}px` }}>
                <image href={arm.src} width={armFrame.w} height={armFrame.h} preserveAspectRatio="none" />
                {view.holding && <circle data-arm-ball="" cx={arm.palm[0]} cy={arm.palm[1]} r={arm.ballR} fill={`url(#held-${view.id})`} stroke="#3b4652b3" strokeWidth={arm.ballR * .1} />}
              </g>
            </svg>
          )}
          {swish && (
            // A tapered smear following the hand's arc over the shoulder to where it lets go.
            <svg className={styles.swish} viewBox="-50 -50 100 100" focusable="false"
              style={{ left: pct(swish[0] / rig.W), top: pct(swish[1] / rig.H), width: pct(6 * (rig.ballR ?? rig.W * .05) / rig.W) }}>
              <path d="M-46 14 C-44 -22 -18 -44 14 -38 C-10 -30 -28 -12 -30 18 Z" />
              <path d="M-30 26 C-30 4 -16 -14 4 -20 C-10 -10 -18 6 -18 28 Z" opacity=".7" />
            </svg>
          )}
          <svg className={styles.stageRef} viewBox={`0 0 ${rig.W} ${rig.H}`} preserveAspectRatio="none" focusable="false">
            <rect data-stage-ref="" width={rig.W} height={rig.H} fill="none" />
          </svg>
        </div>
      </div></div>
        {/* The snow heaped on them stays put in front while they wriggle, and sink, under it. */}
        {pile && (
          <svg key={view.hits} className={styles.pile} viewBox={`0 0 ${rig.W} ${rig.H}`} preserveAspectRatio="none" focusable="false">
            <defs>
              <linearGradient id={`pile-${view.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" /><stop offset=".3" stopColor="#f4f8fd" /><stop offset=".65" stopColor="#dbe7f3" /><stop offset="1" stopColor="#b3c7dc" />
              </linearGradient>
            </defs>
            <path d={pile.cast} className={styles.pileCast} />
            <path d={pile.fill} fill={`url(#pile-${view.id})`} />
            <path d={pile.roll} className={styles.pileRoll} />
            <path d={pile.shade} className={styles.pileShade} />
            <path d={pile.edge} className={styles.pileEdge} />
          </svg>
        )}
      </div></div>
      <i className={styles.target} data-snow-fighter={view.people.join(" ")} data-snow-role="target" data-snow-own-click="" aria-hidden="true" />
      {view.notes && rig.mouth && <span className={styles.notes} data-sour={view.notes === "sour" || undefined} aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></span>}
      {view.bubble && <span key={view.bubble} className={styles.bubble} data-side={view.talk} data-mood={view.mood || undefined} aria-hidden="true">{view.bubble}</span>}
      {view.hittable && <i className={styles.aim} data-snow-target="" aria-hidden="true" />}
      {view.toughness > 1 && view.hittable && <span className={styles.remaining} aria-hidden="true">
        {Array.from({ length: view.toughness }, (_, index) =>
          <i key={index} data-landed={index < view.hits} />)}
      </span>}
      {view.hittable && <button type="button" className={styles.counter} aria-keyshortcuts="Alt+Shift+S"
        aria-label={`Throw a snowball back at ${view.name}. ${view.toughness - view.hits} to go.`} onClick={() => onShoot(view.id)} />}
    </div>
  );
}
