import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { isTap } from "@/lib/motion";
import { bindSnowballHold } from "@/lib/seasonal/snowballHold";
import { useSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import CrewKit from "../../CrewKit";
import { skaterArt, type SkaterArt, type SkaterId } from "./simulation";
import { rigs, type Rig } from "./skateRig";
import { startRink } from "./startRink";
import bodyStyles from "./SkateBody.module.css";
import styles from "../../WinterStreet.module.css";

// Reuse the same painted pixels at each joint and in the reflection. The
// whole figure is still one accessible image, separate from the tap target.
function SkateBody({ art, rig, id }: { art: SkaterArt; rig: Rig; id: string }) {
  const piece = (part: keyof Omit<Rig, "blade">) => {
    const mask = part === "thigh" ? rig.thigh : rig[part].mask;
    return <>
      <defs><clipPath id={`${id}-${part}`}><path d={mask} /></clipPath></defs>
      <use href={`#${id}-paint`} clipPath={`url(#${id}-${part})`} />
    </>;
  };
  return (
    <svg className={bodyStyles.paint} viewBox={`0 0 ${art.width} ${art.height}`} role="img" aria-label={art.alt}>
      <defs><image id={`${id}-paint`} href={art.frames[0].src} width={art.width} height={art.height} /></defs>
      <g id={id}>
        <g data-joint="free">{piece("free")}</g>
        {piece("thigh")}
        <g data-joint="knee">
          {piece("knee")}
          <g data-joint="ankle">{piece("ankle")}</g>
        </g>
        <g data-joint="hip">
          {piece("hip")}
          {art.id === "dylan" && <CrewKit name="dylan" pose="skating" />}
        </g>
      </g>
    </svg>
  );
}

function SkaterLane({ art, timeout, onShoot }: { art: SkaterArt; timeout: boolean; onShoot: (id: SkaterId) => void }) {
  const id = useId(), rig = rigs[art.id];
  const box = art.frames[0].body;
  const drag = useRef({ clientX: 0, clientY: 0, moved: false });
  const target = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!timeout && target.current) return bindSnowballHold(target.current, () => onShoot(art.id));
  }, [art.id, onShoot, timeout]);
  const style = {
    "--tall": art.tall, "--aspect": `${art.width} / ${art.height}`,
    "--bx": box[0] * 100 + "%", "--by": box[1] * 100 + "%", "--bw": box[2] * 100 + "%", "--bh": box[3] * 100 + "%",
  } as CSSProperties;
  return <>
    <div className={styles.lane} data-skater={art.id} data-on="false" data-facing="1" data-pose="0" style={style}>
      <span className={styles.skateShadow} data-part="shadow" aria-hidden="true" />
      <div className={styles.reflection} data-part="reflection" aria-hidden="true">
        {rig ? (
          <svg className={bodyStyles.mirror} viewBox={`0 0 ${art.width} ${art.height}`}><use href={`#${id}`} /></svg>
        ) : art.frames.map((frame, i) => <Image key={frame.src} data-frame={i} src={frame.src} alt=""
          width={art.width} height={art.height} sizes="10vw" unoptimized draggable={false} />)}
      </div>
      <div className={styles.figure} data-part="figure">
        {rig ? <SkateBody art={art} rig={rig} id={id} /> : art.frames.map((frame, i) =>
          <Image key={frame.src} data-frame={i} src={frame.src} alt={i ? "" : art.alt}
            width={art.width} height={art.height} sizes="(max-width: 720px) 90px, 14vw" unoptimized draggable={false} />)}
      </div>
      {/* Knocked down: they settle onto their side, propped on an elbow, until the medics come. */}
      <span className={styles.lie} data-part="lie" aria-hidden="true">
        <Image src={art.lie.src} alt="" width={art.lie.width} height={art.lie.height} sizes="(max-width: 720px) 110px, 16vw"
          unoptimized draggable={false} loading="eager" />
      </span>
      <span className={styles.hitCount} aria-hidden="true"><i /><i /><i /></span>
      <button ref={target} type="button" className={styles.skateTarget} data-snow-target="" aria-disabled={timeout || undefined}
        aria-label={`Throw a snowball at ${art.name}`} aria-describedby="rink-snowball-instructions"
        onPointerDown={e => { drag.current = { clientX: e.clientX, clientY: e.clientY, moved: false }; }}
        onPointerMove={e => { if (e.buttons && !isTap(drag.current, e)) drag.current.moved = true; }}
        onPointerCancel={() => { drag.current.moved = true; }}
        onClick={e => { if (!e.detail || !drag.current.moved) onShoot(art.id); }} />
    </div>
    {/* The snowball fight aims at this box, which runs a moment ahead of the skater so balls land on them. */}
    <div className={styles.leadLane} data-lead={art.id} data-snow-off="true" data-facing="1" style={style} aria-hidden="true">
      <i className={styles.lead} data-snow-fighter={`skater-${art.id}`} data-snow-role="target" data-snow-hand="0.5,0.3" />
    </div>
  </>;
}

export function RinkSkaters({ active }: { active: boolean }) {
  const ice = useRef<HTMLDivElement>(null);
  const shoot = useRef<((id: SkaterId) => void) | null>(null);
  // Keep the hold alive when the live score updates on each hit.
  const onShoot = useCallback((id: SkaterId) => shoot.current?.(id), []);
  const [status, setStatus] = useState("");
  const timeout = useSnowballTimeout();

  useEffect(() => {
    const layer = ice.current;
    if (!layer?.parentElement) return;
    const rink = startRink(layer, layer.parentElement, setStatus);
    if (!rink) return;
    shoot.current = rink.visitorShot;
    return () => {
      shoot.current = null;
      rink.dispose();
    };
  }, []);

  return (
    <div className={styles.ice} ref={ice} data-active={active}>
      <svg className={styles.filters} aria-hidden="true" focusable="false">
        <filter id="winter-rink-spin" x="-25%" y="0" width="150%" height="100%"><feGaussianBlur stdDeviation="1.25 0" /></filter>
      </svg>
      <svg className={styles.tracks} viewBox="0 0 490 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {skaterArt.map(art => <path key={art.id} data-track={art.id} />)}
      </svg>
      {skaterArt.map(art => <SkaterLane key={art.id} art={art} timeout={timeout} onShoot={onShoot} />)}
      <i className={styles.puck} data-part="puck" data-on="false" aria-hidden="true" />
      <span role="status" className={styles.announcement}>{status}</span>
    </div>
  );
}
