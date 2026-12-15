import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { createMotionLoop, useDeviceProfile } from "@/lib/motion";
import { AmbulanceBar } from "../AmbulanceBar";
import EmergencyLights from "../EmergencyLights";
import NaughtyList from "./NaughtyList";
import { driveRun } from "./effects";
import type { Pass, MylieSeat } from "./passes";
import {
  JEN, roofRide, type StuckVehicle, AMBULANCE, CHAOS_AMBULANCE, ROOF_AMBULANCE,
  TRUCK_GLOWS, glowArt, ENGINE_3911, LADDER_3919, type Box, pct, place, shiftBox,
  CLASSIC, CHAOS_SHIFT, CHAOS, type Pile, CHAOS_PILE, CHAOS_PILE_MYLIE, PROP_SHEET,
  PROPS, TESLA_PROPS, ROOF, type Cab, CARTOON_CAB, CHAOS_CAB, WAVE_CYCLE,
  MYLIE_SLEIGH, CHAOS_SEAT, MYLIE_CHAOS, GABBY, GRUMBLE, GABBY_ROOF, REINDEER,
  HO_LINES, VARIANTS, stageVars, seeded, FOLLOW_GAP, convoySpec, driveSeconds,
} from "./art";
import styles from "./WinterDriveBy.module.css";

/** Elements WinterDriveBy measures and knocks about: the convoy, its ambulance, sleigh and snow. */
type SpanRef = RefObject<HTMLSpanElement | null>;

type DriveProps = {
  stuck: boolean; freed: boolean; reaction: boolean; paused: boolean;
  /** 0-1 how deep the sleigh riders are buried, and the hit count (replays the thump per hit). */
  bury: number; buried: number;
  /** Snow stage on the ambulance (0-5). */
  stage: number; truckHits: number;
  /** The same for a fire truck following the ambulance. */
  followerStage: number; followerHits: number;
  /** Snow stage on Santa's team (0-5) and the "Ho ho ho!" count. */
  santaStage: number; ho: number;
  onReactionEnd: () => void;
  /** Times Gabby has been knocked off the roof this pass; called once she's back up and dancing. */
  gabbyKnocks: number; onGabbyBack: () => void;
};

/** How far each point of a pile has risen (0-1) at burial depth `b`. */
const pileRise = (pile: Pile, b: number) => pile.x.map((_, i) => {
  const d = pile.delay?.[i] ?? 0;
  return Math.max(0, Math.min(1, (b - d) / (1 - d)));
});

/** A lumpy snow pile between two contours: 0 sits on the rim, 1 reaches the eye line. Only the points
 *  that have started to rise are drawn, so a later part grows out of the pile instead of a sliver. */
function pileTop(pile: Pile, rise: number[], n: number) {
  const pts = pile.x.slice(0, n).map((x, i) => [x, pile.base[i] + (pile.top[i] - pile.base[i]) * rise[i]] as const);
  let d = `${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const lump = Math.min(1, 2.5 * Math.min(rise[i - 1], rise[i]));
    // Between faces the snow heaps up in lumps; across a face it dips a little under the eyes.
    const cy = pile.face[i] ? Math.max(y0, y1) + 3 * lump : Math.min(y0, y1) - (x1 - x0) * .38 * lump;
    d += ` Q ${((x0 + x1) / 2).toFixed(1)} ${cy.toFixed(1)} ${x1} ${y1.toFixed(1)}`;
  }
  return d;
}

function SnowPile({ pile, bury, buried, viewBox }: { pile: Pile; bury: number; buried: number; viewBox: string }) {
  if (bury <= 0) return null;
  const rise = pileRise(pile, bury);
  // The points still waiting their turn come last: leave them out (the pile ends at its base there).
  let n = rise.length;
  while (n > 2 && rise[n - 1] <= 0) n--;
  const top = pileTop(pile, rise, n);
  let fill = `M ${pile.x[0]} ${pile.base[0]} L ${top}`;
  for (let i = n - 1; i >= 0; i--) fill += ` L ${pile.x[i]} ${pile.base[i]}`;
  return (
    <svg key={buried} className={styles.pile} viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="drivebyPileShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#eef5fc" /><stop offset="1" stopColor="#d4e3f1" />
        </linearGradient>
      </defs>
      <path d={`${fill} Z`} fill="url(#drivebyPileShade)" />
      <path d={`M ${top}`} className={styles.pileEdge} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function WinterConvoy({ pass, onFinish, drive, convoyRef, ambulanceRef, sleighRef, snowRef }: {
  pass: Pass; onFinish: () => void; drive: DriveProps;
  convoyRef: RefObject<HTMLDivElement | null>; ambulanceRef: SpanRef; sleighRef: SpanRef; snowRef: SpanRef;
}) {
  const spec = convoySpec(pass);
  const [seconds] = useState(() => driveSeconds(pass));
  const [loaded, setLoaded] = useState(0);
  const ready = loaded >= spec.images;
  const onArt = () => setLoaded(n => n + 1);

  // The art was preloaded, so this is instant; if it somehow isn't there, skip the pass rather
  // than drive an empty box across the screen.
  const finishRef = useRef(onFinish);
  useEffect(() => { finishRef.current = onFinish; });
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => finishRef.current(), 8_000);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <div
      ref={convoyRef}
      className={styles.convoy}
      style={{ ...stageVars(spec), ...(seconds ? { animationDuration: `${seconds.toFixed(2)}s` } : {}) }}
      data-variant={pass.variant}
      data-moving={ready ? "true" : undefined}
      data-stuck={drive.stuck ? "true" : undefined}
      data-reaction={drive.reaction ? "true" : undefined}
      data-drive="winterDrive"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onFinish();
      }}
    >
      {pass.variant === "classic" && <ClassicConvoy drive={drive} ambulanceRef={ambulanceRef} sleighRef={sleighRef} snowRef={snowRef} onArt={onArt}
        stage={spec.stage} follower={pass.follower} mylie={pass.mylie} seed={pass.seed} />}
      {pass.variant === "chaos" && <ChaosConvoy pass={pass} drive={drive} ambulanceRef={ambulanceRef} sleighRef={sleighRef} snowRef={snowRef} lit={ready} onArt={onArt} />}
      {pass.variant === "roof" && <RoofConvoy pass={pass} drive={drive} ambulanceRef={ambulanceRef} sleighRef={sleighRef} snowRef={snowRef} lit={ready} onArt={onArt} />}
      {pass.variant === "reindeer" && <ReindeerConvoy drive={drive} sleighRef={sleighRef} onArt={onArt} />}
      {pass.variant === "engine" && <FireTruckConvoy vehicle={ENGINE_3911} name="engine" drive={drive} ambulanceRef={ambulanceRef} snowRef={snowRef} onArt={onArt} />}
      {pass.variant === "ladder" && <FireTruckConvoy vehicle={LADDER_3919} name="ladder" drive={drive} ambulanceRef={ambulanceRef} snowRef={snowRef} onArt={onArt} />}
    </div>
  );
}

function Hit({ kind, box, frame }: { kind: "truck" | "sleigh" | "santa" | "follower" | "gabby"; box: Box; frame: Box }) {
  return <span className={styles.hit} data-hit={kind} data-drive-target={kind} data-snow-target="" style={place(box, frame)} />;
}

/** Jen waving from her sleigh (with Mylie in the back on some passes), buried by snowballs up to her eyes. */
function JenSleigh({ drive, sleighRef, box, frame, onArt, mylie = false }: { drive: DriveProps; sleighRef: SpanRef; box: Box; frame: Box; onArt: () => void; mylie?: boolean }) {
  return (
    <span ref={sleighRef} className={styles.jenSleigh} style={place(box, frame)}>
      <span className={styles.rider}>
        <Image className={styles.riderBody} src={JEN} alt="" fill unoptimized
          sizes="(max-width: 767px) 110px, 160px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        {mylie && <MylieInSleigh />}
        <Image className={styles.wavingHand} src={JEN} alt="" fill unoptimized
          sizes="(max-width: 767px) 110px, 160px" loading="eager" draggable={false} />
        {drive.bury > 0 && (
          <svg key={drive.buried} className={styles.burial} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ height: `${83 * drive.bury}%` }}>
            {/* With Mylie aboard the drift heaps up over her too, to just under her eyes. */}
            <path d={mylie
              ? "M0 100 L0 22 Q3 9 8 12 Q14 14.5 20 12 Q24 9.5 26 15 Q27.5 20 29 19 Q33 4 41 7 Q47 0 53 6 Q60 3 63 15 Q71 10 76 22 Q85 17 89 30 Q96 27 100 36 L100 100 Z"
              : "M0 100 L0 34 Q6 22 14 27 Q20 14 29 19 Q33 4 41 7 Q47 0 53 6 Q60 3 63 15 Q71 10 76 22 Q85 17 89 30 Q96 27 100 36 L100 100 Z"}
              fill="#f8fbff" stroke="#bcd3ea" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            <path d="M8 46 Q22 40 34 47 M54 38 Q68 33 80 41 M18 70 Q36 63 52 71 M60 66 Q76 60 92 68" fill="none" stroke="#d3e4f4" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        <Hit kind="sleigh" box={[30, 40, 711, 690]} frame={[0, 0, 741, 693]} />
      </span>
    </span>
  );
}

/** Mylie in the back of Jen's sleigh with her coffee: she sways along, steam curls off the cup and
 *  every few seconds she gives a happy little bounce. Laid out in the sleigh art's own pixels. */
function MylieInSleigh() {
  const frame: Box = [0, 0, 741, 693];
  return (
    <span className={styles.seat} style={{ clipPath: MYLIE_SLEIGH.seat }}>
      <span className={styles.seated} style={place(MYLIE_SLEIGH.box, frame)}>
        <Image className={styles.layerArt} src={MYLIE_SLEIGH.art} alt="" fill unoptimized
          sizes="(max-width: 767px) 60px, 90px" loading="eager" draggable={false} />
        <svg className={styles.steam} style={place(MYLIE_SLEIGH.steam, MYLIE_SLEIGH.box)} viewBox="0 0 38 77" aria-hidden="true" focusable="false">
          <path d="M19 75 C 12 63, 26 55, 19 43 S 12 23, 20 9" />
          <path d="M23 73 C 30 61, 16 51, 24 39 S 30 21, 22 5" />
        </svg>
      </span>
    </span>
  );
}

/** Mylie squeezed into the back of the chaos sleigh, leaning in to wave (and now and then wink) while
 *  everyone screams; she rides the sleigh's bounces with a little bob of her own. Laid out in the
 *  sleigh art's pixels and drawn under it, so the crew stay in front of her. */
function MylieInChaos({ frame }: { frame: Box }) {
  return (
    <span className={styles.chaosSeat} style={{ ...place(CHAOS_SEAT, frame), clipPath: MYLIE_CHAOS.clip }}>
      <span className={styles.chaosRider} style={place(MYLIE_CHAOS.box, CHAOS_SEAT)}>
        <Image className={`${styles.layerArt} ${styles.chaosEyes}`} src={MYLIE_CHAOS.body} alt="" fill unoptimized sizes="(max-width: 767px) 50px, 80px" loading="eager" draggable={false} />
        <Image className={`${styles.layerArt} ${styles.chaosWink}`} src={MYLIE_CHAOS.wink} alt="" fill unoptimized sizes="(max-width: 767px) 50px, 80px" loading="eager" draggable={false} />
        <Image className={`${styles.layerArt} ${styles.chaosWave}`} src={MYLIE_CHAOS.hand} alt="" fill unoptimized sizes="(max-width: 767px) 50px, 80px" loading="eager" draggable={false}
          style={{ transformOrigin: MYLIE_CHAOS.pivot }} />
      </span>
    </span>
  );
}

/** Gabby dancing on the roof among the crew (frames 0-31 of her sprite sheet, stepped at the roof
 *  ride's own 70 ms a frame). A snowball knocks her off: she flails and topples off the roof, a beat
 *  later peeks back up glaring with an anger mark, hops on, fumes with a grumble and then dances again.
 *  One CSS timeline drives the whole gag, so Time Out freezes it where it is; she can't be hit again
 *  until she's back. Her grumble is kept fully on screen for as long as it shows. */
function RoofGabby({ version, knocks, paused, onBack }: { version: 1 | 2; knocks: number; paused: boolean; onBack: () => void }) {
  const spot = GABBY_ROOF[version];
  const [settled, setSettled] = useState(0);
  const root = useRef<HTMLSpanElement>(null);
  const fume = useRef<HTMLSpanElement>(null);
  const grumble = useRef<HTMLElement>(null);
  const gag = knocks > settled;

  useEffect(() => {
    const box = root.current, layer = fume.current, bubble = grumble.current;
    if (paused || !gag || !box || !layer || !bubble) return;
    // Her grumble goes on the side that stays on screen for its whole hold, judged by where the truck
    // will have carried her by the time it appears and by the time it's gone.
    const convoy = box.closest<HTMLElement>("[data-drive]");
    const run = driveRun(convoy);
    const speed = convoy && !convoy.dataset.stuck && run?.playState === "running"
      ? (window.innerWidth + convoy.offsetWidth + 106) / ((Number(run.effect?.getTiming().duration) || 19_200) / 1000) * run.playbackRate : 0;
    const r = box.getBoundingClientRect(), vw = window.innerWidth;
    const head = r.left + r.width / 2, gap = r.width * .1, width = bubble.offsetWidth;
    const spill = (side: "left" | "right") => {
      // How far the bubble would stick out past either screen edge (8 px margin), at the start and end of its hold.
      const at = (t: number) => {
        const x = head - speed * t, left = side === "right" ? x + gap : x - gap - width;
        return Math.max(0, 8 - left) + Math.max(0, left + width - (vw - 8));
      };
      return Math.max(at(GRUMBLE[0]), at(GRUMBLE[1]));
    };
    const other = spot.bubble === "right" ? "left" : "right";
    layer.dataset.side = spill(spot.bubble) <= spill(other) ? spot.bubble : other;
    // If the truck will have carried her off the screen within half a second of her starting to grumble,
    // she keeps it to herself rather than leave a bubble at the edge with nobody saying it.
    if (head - speed * (GRUMBLE[0] + .5) < 0) { layer.dataset.mute = "true"; return; }
    // And whatever the screen does meanwhile (a narrow phone, a resize, the truck stopping or going on),
    // it's nudged back inside the screen and the lane every frame while it shows.
    const lane = box.closest<HTMLElement>("[data-lane]");
    const keep = () => {
      const f = layer.getBoundingClientRect(), top = lane?.getBoundingClientRect().top ?? -Infinity;
      const left = f.left + bubble.offsetLeft, right = left + bubble.offsetWidth, y = f.top + bubble.offsetTop;
      const dx = left < 8 ? 8 - left : right > window.innerWidth - 8 ? window.innerWidth - 8 - right : 0;
      const dy = y < top + 3 ? top + 3 - y : 0;
      bubble.style.translate = dx || dy ? `${dx.toFixed(1)}px ${dy.toFixed(1)}px` : "";
    };
    keep();
    return createMotionLoop(keep).dispose;
  }, [gag, knocks, paused, spot.bubble]);

  const hit: Box = spot.mirror ? [240 - GABBY.hit[2], GABBY.hit[1], 240 - GABBY.hit[0], GABBY.hit[3]] : GABBY.hit;
  return (
    <span ref={root} className={styles.gabbyRoof} data-gag={gag ? "true" : undefined} data-fall={spot.fall}
      data-mirror={spot.mirror ? "true" : undefined}
      style={{ ...place(spot.box, ROOF.art), "--clip": spot.clip, "--fall-clip": spot.fallClip, "--peek-x": pct(spot.peek) } as CSSProperties}>
      {/* Her contact shadow on the roof's rim (laid over the art even when she's under it): it shrinks
          as she's knocked up and off, and lands with her. */}
      <span key={`shadow-${knocks}`} className={styles.gabbyShadow} style={{ left: pct(spot.shadow[0]), width: pct(spot.shadow[1]) }} />
      <span key={`clip-${knocks}`} className={styles.gabbyClip}>
        <span key={knocks} className={styles.gabbyMover}
          onAnimationEnd={(event) => { if (event.target === event.currentTarget && gag) { setSettled(knocks); onBack(); } }}>
          <span className={styles.gabbyFlip}>
            <Image className={styles.gabbySheet} src={GABBY.sheet} alt="" width={Math.round(240 * GABBY.px) * GABBY.frames}
              height={Math.round(270 * GABBY.px)} unoptimized loading="eager" draggable={false} />
          </span>
          {gag && (
            <svg className={styles.gabbyAnger} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
              <path d="M17 4 C 17 11, 13 15, 5 16 M23 4 C 23 11, 27 15, 35 16 M17 36 C 17 29, 13 25, 5 24 M23 36 C 23 29, 27 25, 35 24" />
            </svg>
          )}
        </span>
      </span>
      {gag && (
        <span key={knocks} ref={fume} className={styles.gabbyFume} data-side={spot.bubble} aria-hidden="true">
          <i /><i /><i />
          {/* Fuming, not cussing (the owner's call for Gabby). */}
          <b ref={grumble} className={styles.gabbyGrumble}>HMPH!</b>
        </span>
      )}
      {!gag && <Hit kind="gabby" box={hit} frame={GABBY.frame} />}
    </span>
  );
}

/** Mylie at the wheel, seen through the windshield: she bobs on her seat and every few seconds lifts a
 *  hand off the wheel to wave (with a wink). The windshield's own glass lies over her and the pillars
 *  and dash hide the rest; snow piling up on the truck covers her with it. */
function MylieDriver({ cab, frame, seed }: { cab: Cab; frame: Box; seed: number }) {
  const delay = -seeded(seed)() * WAVE_CYCLE;
  return (
    <span className={styles.cab} style={{ ...place(cab.box, frame), "--wave-delay": `${delay.toFixed(2)}s` } as CSSProperties}>
      <span className={styles.cabWindow} style={{ clipPath: cab.clip }}>
        <span className={styles.driver}>
          <Image className={styles.driverSmile} src={`${cab.art}-smile.webp`} alt="" fill unoptimized sizes="90px" loading="eager" draggable={false} />
          <Image className={styles.driverWave} src={`${cab.art}-wave.webp`} alt="" fill unoptimized sizes="90px" loading="eager" draggable={false} />
          <Image className={styles.driverHand} src={`${cab.art}-hand.webp`} alt="" fill unoptimized sizes="90px" loading="eager" draggable={false}
            style={{ transformOrigin: cab.pivot }} />
        </span>
      </span>
      <Image className={styles.cabGlass} src={cab.glass} alt="" fill unoptimized sizes="90px" loading="eager" draggable={false} />
    </span>
  );
}

/** The light-strung tow line between an ambulance and Jen's sleigh (the drive-by's original). */
function Towline({ box, frame }: { box: Box; frame: Box }) {
  return (
    <svg className={styles.towline} style={place(box, frame)} viewBox="0 0 120 34" preserveAspectRatio="none" focusable="false" aria-hidden="true">
      <path d="M 0 17 Q 63 35 120 6" stroke="#372924" strokeWidth="5" fill="none" vectorEffect="non-scaling-stroke" />
      <path d="M 0 16 Q 63 34 120 5" stroke="#e7bf69" strokeWidth="2.3" fill="none" vectorEffect="non-scaling-stroke" />
      <g className={styles.towLights}>
        <circle cx="30" cy="22" r="3.2" fill="#ff7262" />
        <circle cx="59" cy="23" r="3.2" fill="#ffda75" />
        <circle cx="86" cy="17" r="3.2" fill="#6ef1cd" />
      </g>
    </svg>
  );
}

/** Snow piling up on an ambulance stage by stage, stacked exactly over its art. Each stage loads a
 *  step ahead so the next one is ready when it lands; the pile breaks away when the tow frees it. */
function SnowStages({ vehicle, drive, snowRef }: { vehicle: StuckVehicle; drive: DriveProps; snowRef: SpanRef }) {
  const loadUpTo = drive.truckHits > 0 ? Math.min(5, drive.stage + 1) : 0;
  return (
    <span ref={snowRef} className={styles.snowStages} data-freed={drive.freed ? "true" : undefined}>
      {vehicle.stages.slice(0, loadUpTo).map((src, i) => (
        <Image key={src} className={styles.snowStage} data-on={drive.stage === i + 1 ? "true" : undefined}
          src={src} alt="" fill unoptimized sizes="(max-width: 767px) 155px, 220px" loading="eager" draggable={false} />
      ))}
    </span>
  );
}

function ClassicConvoy({ drive, ambulanceRef, sleighRef, snowRef, onArt, stage, follower, mylie, seed }: {
  drive: DriveProps; ambulanceRef: SpanRef; sleighRef: SpanRef; snowRef: SpanRef; onArt: () => void; stage: Box; follower?: "engine" | "ladder";
  mylie?: MylieSeat; seed: number;
}) {
  const vehicle = AMBULANCE;
  const followX = VARIANTS.classic.stage[2] + FOLLOW_GAP;
  const followY = VARIANTS.classic.floor - VARIANTS.engine.floor;
  return (
    <>
      <span className={styles.groundShadow} style={place([30, 843, 1520, 950], stage)} />
      <span className={styles.groundShadow} style={place([1750, 865, 2830, 935], stage)} />
      <JenSleigh drive={drive} sleighRef={sleighRef} box={CLASSIC.sleigh} frame={stage} onArt={onArt} mylie={mylie === "sleigh"} />
      <Towline box={CLASSIC.rope} frame={stage} />
      <span className={styles.powder} style={place([2700, 820, 3080, 960], stage)} />
      <span ref={ambulanceRef} className={styles.ambulance} data-classic="" style={place(CLASSIC.art, stage)}>
        <Image className={styles.layerArt} src={vehicle.art} alt="" fill unoptimized
          sizes="(max-width: 767px) 155px, 220px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        <AmbulanceBar art="classic" />
        {mylie === "drive" && <MylieDriver cab={CARTOON_CAB} frame={CLASSIC.art} seed={seed} />}
        <SnowStages vehicle={vehicle} drive={drive} snowRef={snowRef} />
        <Hit kind="truck" box={[30, 60, 1520, 900]} frame={CLASSIC.art} />
      </span>
      {follower && <FollowerTruck name={follower} box={[followX, followY, followX + 1536, followY + 1024]} frame={stage} onArt={onArt} drive={drive} />}
    </>
  );
}

/** Engine 3911 or Ladder 3919 following the ambulance, every light on; it can be snowed in like the ambulance. */
function FollowerTruck({ name, box, frame, onArt, drive }: { name: "engine" | "ladder"; box: Box; frame: Box; onArt: () => void; drive: DriveProps }) {
  const snow = useRef<HTMLSpanElement>(null);
  const vehicle = name === "engine" ? ENGINE_3911 : LADDER_3919;
  return (
    <span className={styles.follower} data-fire-truck={name} style={place(box, frame)}>
      <span className={styles.groundShadow} style={place([40, 905, 1520, 965], [0, 0, 1536, 1024])} />
      <Image className={styles.layerArt} src={vehicle.art} alt="" fill unoptimized
        sizes="(max-width: 767px) 155px, 300px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
      {TRUCK_GLOWS[name].map(glow => (
        <Image key={glow} className={styles.truckGlow} data-glow={glow.replace(/-\d$/, "")} data-set={glow.endsWith("-1") ? "1" : undefined}
          src={glowArt(name, glow)} alt="" fill unoptimized sizes="(max-width: 767px) 155px, 300px" loading="eager" draggable={false} />
      ))}
      <SnowStages vehicle={vehicle} drive={{ ...drive, stage: drive.followerStage, truckHits: drive.followerHits }} snowRef={snow} />
      <Hit kind="follower" box={name === "engine" ? [20, 200, 1520, 940] : [20, 280, 1520, 940]} frame={[0, 0, 1536, 1024]} />
    </span>
  );
}

/** Engine 3911 or Ladder 3919 driving through on its own, every light on: the Christmas lights
 *  twinkle in two sets, the engine's red light bar flashes and the headlights wig-wag. Buried by
 *  snowballs and towed like the ambulances. */
function FireTruckConvoy({ vehicle, name, drive, ambulanceRef, snowRef, onArt }: {
  vehicle: StuckVehicle; name: "engine" | "ladder"; drive: DriveProps; ambulanceRef: SpanRef; snowRef: SpanRef; onArt: () => void;
}) {
  const frame: Box = [0, 0, 1536, 1024];
  return (
    <>
      <span className={styles.groundShadow} style={place([40, 905, 1520, 965], frame)} />
      <span className={styles.powder} style={place([1300, 820, 1680, 960], frame)} />
      <span ref={ambulanceRef} className={styles.ambulance} data-fire-truck={name} style={place(frame, frame)}>
        <Image className={styles.layerArt} src={vehicle.art} alt="" fill unoptimized
          sizes="(max-width: 767px) 155px, 220px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        {TRUCK_GLOWS[name].map(glow => (
          <Image key={glow} className={styles.truckGlow} data-glow={glow.replace(/-\d$/, "")} data-set={glow.endsWith("-1") ? "1" : undefined}
            src={glowArt(name, glow)} alt="" fill unoptimized sizes="(max-width: 767px) 155px, 220px" loading="eager" draggable={false} />
        ))}
        <SnowStages vehicle={vehicle} drive={drive} snowRef={snowRef} />
        <Hit kind="truck" box={name === "engine" ? [20, 200, 1520, 940] : [20, 280, 1520, 940]} frame={frame} />
      </span>
    </>
  );
}

function ChaosConvoy({ pass, drive, ambulanceRef, sleighRef, snowRef, lit, onArt }: { pass: Pass; drive: DriveProps; ambulanceRef: SpanRef; sleighRef: SpanRef; snowRef: SpanRef; lit: boolean; onArt: () => void }) {
  const tesla = useDeviceProfile() === "tesla";
  const stage = VARIANTS.chaos.stage;
  const sleighBox = CHAOS.sleigh;
  const random = seeded(pass.seed);
  const props = PROPS.filter(p => !tesla || TESLA_PROPS.has(p.name)).map(p => {
    const w = p.box[2] - p.box[0], h = p.box[3] - p.box[1];
    const cx = (p.box[0] + p.box[2]) / 2, cy = (p.box[1] + p.box[3]) / 2;
    // Each one leaves a hand, a head or the back of the sleigh and blows back over the crew.
    const start = p.from === "hand" ? [835 - cx + random() * 20, 195 - cy + random() * 20]
      : p.from === "head" ? [-40 - random() * 30, 14 + random() * 16]
        : [-55 - random() * 25, random() * 24 - 12];
    const end = p.from === "hand" ? [150 + random() * 90, -40 - random() * 40]
      : p.from === "head" ? [100 + random() * 60, 10 + random() * 40]
        : [110 + random() * 70, 30 + random() * 70];
    const spin = (random() < .5 ? -1 : 1) * (260 + random() * 300);
    const r0 = random() * 50 - 25;
    const lift = 30 + random() * 40;
    const vars = {
      "--x0": pct(start[0] / w), "--x1": pct(end[0] / w),
      "--y0": pct(start[1] / h), "--y1": pct(end[1] / h), "--yt": pct((Math.min(start[1], end[1]) - lift) / h),
      "--r0": `${r0.toFixed(0)}deg`, "--rm": `${(r0 + spin * .45).toFixed(0)}deg`, "--r1": `${(r0 + spin).toFixed(0)}deg`,
      "--dur": `${(1.25 + random() * .9).toFixed(2)}s`, "--delay": `${(-random() * 2.2).toFixed(2)}s`,
      "--sheet-size": `${pct(PROP_SHEET.w / p.sw)} ${pct(PROP_SHEET.h / p.sh)}`,
      "--sheet-pos": `${pct(p.sx / (PROP_SHEET.w - p.sw))} 0%`,
    } as CSSProperties;
    return { ...p, style: { ...place(p.box, sleighBox), ...vars } };
  });

  return (
    <>
      <span className={styles.groundShadow} style={place([4, 520, 783, 582], stage)} />
      <span className={styles.groundShadow} style={place([880, 530, 1415, 590], stage)} />
      <span ref={sleighRef} className={styles.chaosSleigh} style={place(shiftBox(sleighBox, CHAOS_SHIFT), stage)}>
        {/* Tow rope: from the front rider's fist to a hitch tucked behind the ambulance's back corner. */}
        <svg className={styles.rope} style={place(CHAOS.rope, sleighBox)} viewBox="588 282 230 150" aria-hidden="true" focusable="false">
          <path d="M 793 300 Q 700 376 604 404" stroke="#3a2416" strokeWidth="6.5" fill="none" strokeLinecap="round" />
          <path d="M 793 300 Q 700 376 604 404" stroke="#a0703f" strokeWidth="2.6" strokeDasharray="5 4" fill="none" strokeLinecap="round" />
        </svg>
        {/* Mylie, squeezed in at the back, sits under the crew. */}
        {pass.mylie === "sleigh" && <MylieInChaos frame={sleighBox} />}
        <Image className={styles.layerArt} src="/images/winter/driveby/chaos-sleigh.webp" alt="" fill unoptimized
          sizes="(max-width: 767px) 110px, 160px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        <span className={styles.chaosLegs} style={place(CHAOS.legs, sleighBox)}>
          <Image className={styles.layerArt} src="/images/winter/driveby/chaos-legs.webp" alt="" fill unoptimized
            sizes="40px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        </span>
        <SnowPile pile={pass.mylie === "sleigh" ? CHAOS_PILE_MYLIE : CHAOS_PILE} bury={drive.bury} buried={drive.buried} viewBox="699 1 568 567" />
        {props.map(p => <span key={p.name} className={styles.prop} style={p.style}><i /></span>)}
        <span className={styles.powder} style={place([1040, 498, 1150, 550], sleighBox)} />
        <Hit kind="sleigh" box={[752, 30, 1245, 548]} frame={sleighBox} />
        <Hit kind="sleigh" box={[1140, 455, 1262, 607]} frame={sleighBox} />
      </span>
      <span ref={ambulanceRef} className={styles.ambulance} style={place(CHAOS.ambulance, stage)}>
        <Image className={styles.layerArt} src="/images/winter/driveby/chaos-ambulance.webp" alt="" fill unoptimized
          sizes="(max-width: 767px) 150px, 216px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        {/* Or Mylie at the wheel, calm as anything while the crew screams behind her. */}
        {pass.mylie === "drive" && <MylieDriver cab={CHAOS_CAB} frame={CHAOS.ambulance} seed={pass.seed} />}
        <span className={styles.lights}><EmergencyLights unit="driveby-chaos" on={lit} /></span>
        <SnowStages vehicle={CHAOS_AMBULANCE} drive={drive} snowRef={snowRef} />
        <Hit kind="truck" box={[240, 105, 798, 492]} frame={CHAOS.ambulance} />
        <Hit kind="truck" box={[1, 230, 495, 557]} frame={CHAOS.ambulance} />
      </span>
    </>
  );
}

function RoofConvoy({ pass, drive, ambulanceRef, sleighRef, snowRef, lit, onArt }: { pass: Pass; drive: DriveProps; ambulanceRef: SpanRef; sleighRef: SpanRef; snowRef: SpanRef; lit: boolean; onArt: () => void }) {
  const stage = VARIANTS.roof.stage;
  // Gabby dancing on the roof with them; where riders nearer the viewer stand beside her she's drawn
  // under the art, so they stay in front (the drift's roof cap settles over her boots too).
  const gabby = <RoofGabby paused={drive.paused} version={pass.version} knocks={drive.gabbyKnocks} onBack={drive.onGabbyBack} />;
  const under = GABBY_ROOF[pass.version].under;
  return (
    <>
      <span className={styles.groundShadow} style={place([0, 644, 749, 705], stage)} />
      <span className={styles.groundShadow} style={place([886, 661, 1256, 701], stage)} />
      <JenSleigh drive={drive} sleighRef={sleighRef} box={ROOF.sleigh} frame={stage} onArt={onArt} mylie={pass.mylie === "sleigh"} />
      <span className={styles.powder} style={place([1196, 633, 1290, 691], stage)} />
      <svg className={styles.towline} style={place(ROOF.rope, stage)} viewBox="730 540 190 80" aria-hidden="true" focusable="false">
        <path d="M 742 569 Q 822 626 904 607" stroke="#372924" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M 742 568 Q 822 625 904 606" stroke="#e7bf69" strokeWidth="2.3" fill="none" strokeLinecap="round" />
        <g className={styles.towLights}>
          <circle cx="772" cy="588" r="3.6" fill="#ff7262" />
          <circle cx="815" cy="605" r="3.6" fill="#ffda75" />
          <circle cx="860" cy="611" r="3.6" fill="#6ef1cd" />
        </g>
      </svg>
      <span ref={ambulanceRef} className={styles.ambulance} style={place(ROOF.art, stage)}>
        {under && gabby}
        {/* The riders bounce in the animation; Time Out swaps in its first frame. */}
        <Image className={`${styles.layerArt} ${styles.roofMoving}`} src={roofRide(pass.version)} alt="" fill unoptimized
          sizes="(max-width: 767px) 180px, 252px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        <Image className={`${styles.layerArt} ${styles.roofStill}`} src={roofRide(pass.version, true)} alt="" fill unoptimized
          sizes="(max-width: 767px) 180px, 252px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
        <span className={styles.lights}><EmergencyLights unit={`driveby-roof-${pass.version}`} on={lit} /></span>
        {!under && gabby}
        <SnowStages vehicle={ROOF_AMBULANCE} drive={drive} snowRef={snowRef} />
        <Hit kind="truck" box={[0, 250, 760, 684]} frame={ROOF.art} />
        <Hit kind="truck" box={[240, 0, 640, 280]} frame={ROOF.art} />
        <Hit kind="truck" box={[740, 470, 874, 580]} frame={ROOF.art} />
      </span>
    </>
  );
}

function ReindeerConvoy({ drive, sleighRef, onArt }: { drive: DriveProps; sleighRef: SpanRef; onArt: () => void }) {
  const art = REINDEER.art;
  return (
    <>
      <span className={styles.flightShadow} />
      <span className={styles.team} data-team="">
        <span className={styles.gallop}>
          <span className={styles.santaArt} data-hidden={drive.reaction ? "true" : undefined}>
            <Image className={styles.layerArt} src={REINDEER.base} alt="" fill unoptimized
              sizes="(max-width: 767px) 230px, 330px" loading="eager" draggable={false} onLoad={onArt} onError={onArt} />
            {/* Snow builds up in five stages, stacked exactly over the art. */}
            {REINDEER.stages.slice(0, drive.santaStage).map((src, i) => (
              <Image key={src} className={styles.santaStage} data-on={drive.santaStage === i + 1 ? "true" : undefined}
                src={src} alt="" fill unoptimized sizes="(max-width: 767px) 230px, 330px" loading="eager" draggable={false} />
            ))}
          </span>
          {drive.reaction && <NaughtyList paused={drive.paused} onEnd={drive.onReactionEnd} />}
          {drive.ho > 0 && !drive.reaction && (
            <span key={drive.ho} className={styles.hoBubble}>{HO_LINES[(drive.ho - 1) % HO_LINES.length]}</span>
          )}
          <span ref={sleighRef} className={styles.santaSleigh} style={place([640, 0, 1235, 487], art)} />
          <Hit kind="santa" box={[0, 20, 640, 480]} frame={art} />
          <Hit kind="santa" box={[655, 0, 1235, 480]} frame={art} />
        </span>
      </span>
    </>
  );
}
