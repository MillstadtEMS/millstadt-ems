import { useEffect, useRef } from "react";
import { DRIVE_MS, lampFrames, type Bank } from "./medic-pattern";
import styles from "../AmboScroll.module.css";

// The unlit transparent fleet cutout is shared by the body and wheel textures.
// Coordinates are native pixels on the 760 × 452 driver-side view.
export const MEDIC = "/images/millstadt-ems/medic-3935.webp";
const banks: Record<Bank, [number, number, number, number, number][]> = {
  roofRed: [[227,70,22,17,-4], [287,65,24,20,-5], [352,59,25,20,-5], [422,53,27,21,-5]],
  roofBlue: [[257,68,22,18,-4], [319,62,24,20,-5], [385,56,26,21,-5]],
  grilleRed: [[139,264,24,13,4], [60,322,22,12,4]],
  grilleBlue: [[66,258,20,13,3], [134,330,22,13,4]],
  sideRed: [[286,247,23,12,-6], [555,60,19,19,9], [718,86,16,10,11]],
  sideBlue: [[486,51,22,20,9], [692,83,14,15,10], [736,91,12,14,10]],
};

function Wheel({ front }: { front: boolean }) {
  // Unproject each elliptical rim to a circle before turning it, then
  // project it back into the cutout. The tire and fender stay stationary.
  const [x, y, radius, squeeze, tilt] = front ? [308, 379, 42, .65, 8] : [647, 333, 29, .50, 4];
  const id = front ? "medic-front" : "medic-rear";
  return <g transform={`translate(${x} ${y}) skewX(${-tilt}) scale(${squeeze} 1)`}>
    <clipPath id={id}><circle r={radius} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <g data-wheel={id} className={styles.spin}>
        <image href={MEDIC} width="760" height="452"
          transform={`scale(${1 / squeeze} 1) skewX(${tilt}) translate(${-x} ${-y})`} />
      </g>
      <circle r={radius} fill="url(#medic-chrome)" />
    </g>
  </g>;
}

function Lamps({ bank }: { bank: Bank }) {
  const red = bank.endsWith("Red");
  const hue = red ? "#ff1529" : "#136aff";
  const halo = red ? "url(#medic-red)" : "url(#medic-blue)";
  return <g data-bank={bank} opacity="0">
    {banks[bank].map(([x, y, w, h, angle]) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <ellipse rx={w * 2.45} ry={w * 2.2} fill={halo} />
        <ellipse rx={w * 3.6} ry="4" fill={halo} opacity=".62" />
        <g transform={`rotate(${angle})`}>
          <rect x={-w/2} y={-h/2} width={w} height={h} rx="3" fill={hue} />
          <ellipse rx={w * .78} ry={h * .86} fill={halo} />
          <rect x={-w * .39} y={-h * .31} width={w * .78} height={h * .62} rx="3"
            fill={red ? "#ffb6a7" : "#a7e2ff"} />
          <rect x={-w * .32} y={-h * .2} width={w * .64} height={h * .4} rx="2" fill="white" />
        </g>
      </g>)}
    {/* Spill on the windscreen, chrome push bar and ground tracks its source. */}
    {bank.startsWith("roof") && <ellipse cx={red ? 238 : 338} cy="108" rx="86" ry="50" opacity=".33" fill={halo} />}
    {bank.startsWith("grille") && <>
      <ellipse cx={red ? 60 : 145} cy="362" rx="102" ry="60" opacity=".33" fill={halo} />
      <ellipse cx={red ? 64 : 173} cy="419" rx="120" ry="14" opacity=".5" fill={halo} />
    </>}
    {bank.startsWith("side") && <ellipse cx={red ? 491 : 614} cy={red ? 402 : 384} rx="145" ry="14"
      transform="rotate(-9 550 392)" opacity=".4" fill={halo} />}
  </g>;
}

export default function Medic3935({ running }: { running: boolean }) {
  const overlay = useRef<SVGSVGElement>(null);
  const lights = useRef<Animation[]>([]);
  useEffect(() => {
    const svg = overlay.current;
    if (!svg) return;
    const animations: Animation[] = [];
    for (const group of svg.querySelectorAll<SVGGElement>("[data-bank]")) {
      if (!group.animate) continue;
      const animation = group.animate(lampFrames(group.dataset.bank as Bank), { duration: DRIVE_MS, fill: "both" });
      animation.pause();
      animations.push(animation);
    }
    lights.current = animations;
    return () => { for (const animation of animations) animation.cancel(); };
  }, []);
  useEffect(() => {
    for (const animation of lights.current) {
      if (!running) animation.pause();
      else if (animation.playState !== "finished") animation.play();
    }
  }, [running]);

  return <svg ref={overlay} aria-hidden="true" focusable="false" className={styles.overlay} viewBox="0 0 760 452">
    <defs>
      {([["red", "#ff1122"], ["blue", "#0054ff"], ["warm", "#ffe8bc"]]).map(([name, color]) =>
        <radialGradient key={name} id={`medic-${name}`}>
          <stop stopColor="white" /><stop offset=".12" stopColor={color} />
          <stop offset=".35" stopColor={color} stopOpacity=".58" />
          <stop offset=".7" stopColor={color} stopOpacity=".13" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>)}
      <linearGradient id="medic-chrome" x2="0" y2="1">
        <stop stopColor="#fff" stopOpacity=".22" />
        <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#02080d" stopOpacity=".32" />
      </linearGradient>
    </defs>
    <Wheel front /><Wheel front={false} />
    <ellipse cx="221" cy="299" rx="48" ry="40" fill="url(#medic-warm)" opacity=".54" />
    <path d="M201 293l33 1-3 14-30 1z" fill="#fff9dc" opacity=".93" />
    <ellipse cx="196" cy="378" rx="22" ry="21" fill="url(#medic-warm)" opacity=".66" />
    <circle cx="196" cy="378" r="7" fill="#fff9dc" />
    {(Object.keys(banks) as Bank[]).map(bank => <Lamps key={bank} bank={bank} />)}
  </svg>;
}
