"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { ArrowRight, CircleCheckBig, FlagTriangleRight, Lightbulb, RotateCw } from "lucide-react";
import { makeMap, mapCount, roadState, type Point } from "@/lib/kids/roads";
import s from "./RescueRoads.module.css";

const cell = (p: Point) => `translate(${p.x * 100} ${p.y * 100})`;
const arrows: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 }, ArrowUp: { x: 0, y: -1 },
  ArrowRight: { x: 1, y: 0 }, ArrowDown: { x: 0, y: 1 },
};

export default function RescueRoads({ onWin }: { onWin: () => void }) {
  const [level, setLevel] = useState(0);
  const [variant, setVariant] = useState(0);
  const map = useMemo(() => makeMap(level, variant), [level, variant]);
  const [clicks, setClicks] = useState(() => map.tiles.map(() => 0));
  const [hint, setHint] = useState(1);
  const [arrived, setArrived] = useState(false);
  const tiles = roadState(map, clicks);
  const gap = tiles.findIndex(tile => tile.remaining > 0);
  const connected = gap < 0;
  const last = level === mapCount - 1;
  const guide = tiles[hint]?.remaining ? tiles[hint] : null;
  const roadButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const advance = useRef<HTMLButtonElement>(null);
  const truck = useRef<SVGGElement>(null);
  const route = useRef<SVGPathElement>(null);

  const finish = useEffectEvent(() => {
    setArrived(true);
    if (last) onWin();
  });

  useEffect(() => {
    if (!connected) return;
    const vehicle = truck.current!;
    const line = route.current!;
    const distance = line.getTotalLength();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = 600 + distance * 2;
    const start = performance.now() + 230;
    let frame: number;
    function move(now: number) {
      const progress = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
      const d = distance * progress;
      const position = line.getPointAtLength(d);
      const a = line.getPointAtLength(Math.max(0, d - 2));
      const b = line.getPointAtLength(Math.min(distance, d + 2));
      const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      vehicle.setAttribute("transform", `translate(${position.x} ${position.y}) rotate(${angle})`);
      if (progress === 1) finish();
      else frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [connected]);

  useEffect(() => {
    if (arrived && !last) advance.current?.focus({ preventScroll: true });
  }, [arrived, last]);

  function nextMap() {
    const next = level + 1;
    // Vary the layout after the one-tap tutorial, never during a puzzle.
    const nextVariant = Math.floor(Math.random() * 4);
    setVariant(nextVariant);
    setLevel(next);
    setArrived(false);
    setHint(-1);
    setClicks(makeMap(next, nextVariant).tiles.map(() => 0));
    requestAnimationFrame(() => roadButtons.current[0]?.focus({ preventScroll: true }));
  }

  const message = arrived
    ? last ? "All five roads are open!" : "You made it to the flag!"
    : connected ? "Road clear! Here goes 3935!"
    : guide && level === 0 ? "Tap the marked road to reach the flag!"
    : guide ? `Tap the marked road ${guide.remaining === 1 ? "once" : `${guide.remaining} times`} to turn it.`
    : "Tap roads to turn them. Get 3935 to the flag!";

  return (
    <div className={s.game}>
      <div className={s.layout}>
        <div className={s.info}>
          <div className={s.label}>
            <span><FlagTriangleRight size={18} strokeWidth={3} /> Map {level + 1} of {mapCount}</span>
            <strong>{map.name}</strong>
          </div>
          <p role="status" aria-live="polite" aria-atomic="true">{message}</p>
          {arrived && last ? (
            <CircleCheckBig size={44} color="#007b61" strokeWidth={3} aria-hidden="true" />
          ) : arrived ? (
            <button type="button" className={s.next} onClick={nextMap} ref={advance}>
              Next map <ArrowRight size={20} strokeWidth={3} />
            </button>
          ) : (
            <button type="button" className={s.hint} disabled={connected} onClick={() => {
              setHint(gap);
              roadButtons.current[gap]?.focus({ preventScroll: true });
            }}>
              <Lightbulb size={20} strokeWidth={2.8} /> Hint
            </button>
          )}
        </div>
        <div key={level} className={s.board} role="group"
          aria-label={`Ambulance at row ${map.origin.y + 1}, column 1. Flag at row ${map.flag.y + 1}, column ${map.cols}. Turn each tile clockwise with Space or Enter.`}
          style={{ aspectRatio: `${map.cols}/${map.rows}`, gridTemplateColumns: `repeat(${map.cols},1fr)`, gridTemplateRows: `repeat(${map.rows},1fr)` }}>
          <svg className={s.layer} viewBox={`0 0 ${map.cols * 100} ${map.rows * 100}`} aria-hidden="true">
            <Town map={map} level={level} />
            <g transform={cell(map.origin)}><Road d="M50 50H100" active /></g>
            <g transform={cell(map.flag)}>
              <Road d="M0 50H50" active={connected} />
              <Flag />
            </g>
          </svg>
          {tiles.map((tile, i) => {
            const lit = connected || i < gap;
            const marked = tile === guide;
            return (
              <button type="button" key={i} className={s.tile} disabled={connected}
                style={{ gridColumn: tile.x + 1, gridRow: tile.y + 1 }}
                ref={el => { roadButtons.current[i] = el; }}
                aria-label={`Row ${tile.y + 1}, column ${tile.x + 1}, ${tile.ends}.${lit ? " Connected." : ""}${marked ? ` Hint: turn ${tile.remaining} more.` : ""}`}
                onClick={() => {
                  if (!marked || tile.remaining === 1) setHint(-1);
                  setClicks(current => current.map((n, j) => j === i ? n + 1 : n));
                }}
                onKeyDown={event => {
                  const arrow = arrows[event.key];
                  if (!arrow) return;
                  event.preventDefault();
                  for (let n = 1; n < Math.max(map.rows, map.cols); n++) {
                    const next = tiles.findIndex(p => p.x === tile.x + n * arrow.x && p.y === tile.y + n * arrow.y);
                    if (next >= 0) {
                      roadButtons.current[next]?.focus();
                      break;
                    }
                  }
                }}
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="2" y="3" width="96" height="96" rx="13" fill="#599d51" />
                  <rect x="2" y="1" width="96" height="94" rx="13" fill={marked ? "#ffe477" : "#c3ee91"} stroke={marked ? "#122957" : "#f3ffd3"} strokeWidth="3" />
                  <g className={s.rotor} style={{ transform: `rotate(${tile.rotation * 90}deg)` }}>
                    <Road d={tile.period === 2 ? "M0 50H100" : "M0 50Q50 50 50 0"} active={lit} />
                  </g>
                </svg>
                {marked && <RotateCw className={s.turn} strokeWidth={3.4} aria-hidden="true" />}
              </button>
            );
          })}
          <svg className={s.layer} viewBox={`0 0 ${map.cols * 100} ${map.rows * 100}`} aria-hidden="true">
            <path ref={route} d={map.drivePath} fill="none" />
            <g ref={truck} transform={`translate(50 ${map.origin.y * 100 + 50})`}><Ambulance /></g>
          </svg>
        </div>
      </div>
    </div>
  );
}

function Road({ d, active }: { d: string; active: boolean }) {
  return (
    <g strokeLinecap="butt" fill="none">
      <path d={d} stroke="#fff5d5" strokeWidth="53" />
      <path d={d} stroke="#192e4e" strokeWidth="46" />
      <path d={d} stroke={active ? "#007b7a" : "#475a70"} strokeWidth="40" />
      <path d={d} stroke={active ? "#fff586" : "white"} strokeWidth={active ? 7 : 4} strokeDasharray={active ? undefined : "13 9"} />
    </g>
  );
}

function Ambulance() {
  return (
    <g strokeLinejoin="round" stroke="#122957" strokeWidth="2.5">
      <rect x="-44" y="-22" width="88" height="53" rx="12" fill="#03162e" opacity=".3" stroke="none" />
      <path d="M-41-24H10V-20H31Q43-20 43-9V9Q43 20 31 20H10V24H-41Z" fill="#fff243" stroke="white" strokeWidth="7" />
      <rect x="-42" y="-25" width="53" height="50" rx="5" fill="#fff243" />
      <rect x="-41" y="-20" width="48" height="40" rx="4" fill="#243348" />
      <path d="M-24-15h9v8l7-4 5 8-7 4 7 4-5 8-7-4v7h-9V9l-7 4-5-8 7-4-7-4 5-8 7 4Z" fill="#ffef36" stroke="none" />
      <path d="M23-18H37Q44-17 44-9V9Q44 17 37 18H23Z" fill="#253950" />
      <path d="M10-20H25Q31 0 25 20H10Z" fill="#65cdf5" />
      <path d="M19-15L25-8M19-6L24 0" stroke="white" strokeLinecap="round" opacity=".85" />
      <rect x="5" y="-21" width="10" height="42" rx="3" fill="#fefefe" />
      <path d="M10-19V-2" stroke="#fe453f" strokeWidth="6" />
      <path d="M10 2V19" stroke="#2394ff" strokeWidth="6" />
      <path d="M41-12V-7M41 7V12" stroke="#fff7a9" strokeWidth="5" strokeLinecap="round" />
      <path d="M-38-21V-15M-38 15V21" stroke="#f54839" strokeWidth="5" />
    </g>
  );
}

function Flag() {
  return (
    <g stroke="#122957" strokeWidth="4" strokeLinejoin="round">
      <ellipse cx="42" cy="58" rx="24" ry="8" fill="#122957" opacity=".35" stroke="none" />
      <path d="M20 56H56L51 46H25Z" fill="#ffba25" />
      <path d="M38 48V8" strokeWidth="6" />
      <path d="M38 10H86V42H38Z" fill="white" />
      <path d="M38 10H54V26H38ZM54 26H70V42H54ZM70 10H86V26H70Z" fill="#122957" stroke="none" />
      <circle cx="38" cy="8" r="5" fill="#ffe052" />
    </g>
  );
}

function Town({ map, level }: { map: ReturnType<typeof makeMap>; level: number }) {
  const lots = ["house", "trees", "tower", "trees", "house", "apple", "pond", "trees", "house", "trees"];
  const scenery = [
    lots,
    ["pond", "trees", "house", "pond", "trees", "house", "trees", "pond"],
    ["apple", "apple", "house", "apple", "apple", "apple", "trees"],
    ["tower", "trees", "apple", "pond", "trees", "house", "trees", "house"],
    ["house", "tower", "pond", "trees", "house", "trees", "house", "apple"],
  ][level];
  const streets = [map.origin, ...map.tiles, map.flag];
  const spaces = Array.from({ length: map.cols * map.rows }, (_, i) => ({
    x: i % map.cols, y: Math.floor(i / map.cols),
  })).filter(p => !streets.some(street => p.x === street.x && p.y === street.y));
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {spaces.map((p, i) => {
        const lot = scenery[i % scenery.length];
        return (
          <g key={i} transform={cell(p)}>
            <path d="M9 85l-3-6m8 6 3-6M85 15l-3-6m8 6 3-6" stroke="#5aaf50" strokeWidth="3" />
            {lot === "house" && <Cottage blue={i % 2 === 0} />}
            {lot === "tower" && <Tower />}
            {lot === "pond" && <Pond />}
            {(lot === "trees" || lot === "apple") && (
              <>
                <Tree x={67} y={53} size={0.78} />
                <Tree x={36} y={80} size={1.06} apples={lot === "apple"} />
                <circle cx="79" cy="81" r="5" fill="white" />
                <circle cx="79" cy="81" r="2.5" fill="#fbbf24" />
                <circle cx="89" cy="73" r="3" fill="#fffba5" />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Tree({ x, y, size, apples }: { x: number; y: number; size: number; apples?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} stroke="#1a6544" strokeWidth="3">
      <ellipse cx="2" cy="0" rx="23" ry="6" fill="#508842" opacity=".55" stroke="none" />
      <path d="M-5 0V-26H5V0Z" fill="#d4803c" stroke="#734331" />
      <path d="M-14-15Q-37-16-24-41Q-24-56-12-57Q5-77 19-55Q28-51 25-40Q37-13 10-14Q-4-7-14-15Z" fill="#15975a" />
      <path d="M-14-23Q-30-24-21-42Q-20-51-11-55Q4-70 15-53Q29-42 18-30Q5-17-14-23Z" fill={apples ? "#61c43f" : "#44bd68"} stroke="none" />
      <path d="M-14-42Q-12-50-5-51" fill="none" stroke="#c3f38b" strokeWidth="5" />
      {apples && <g fill="#ff5443" stroke="#a82b2d" strokeWidth="1.5"><circle cx="-15" cy="-32" r="6" /><circle cx="8" cy="-48" r="6" /><circle cx="9" cy="-26" r="6" /></g>}
    </g>
  );
}

function Cottage({ blue }: { blue: boolean }) {
  return (
    <g stroke="#283e59" strokeWidth="3">
      <ellipse cx="50" cy="79" rx="41" ry="10" fill="#5ea553" stroke="none" />
      <path d="M17 41H81V78H17Z" fill="#ffeabc" />
      <path d="M18 48H79V55H18Z" fill="#d3ad87" stroke="none" />
      <path d="M62 13H73V34H62Z" fill="#f89763" />
      <path d="M8 48L26 20H72L90 48Z" fill={blue ? "#3b99ed" : "#ff6247"} />
      <path d="M27 25H59M20 38H25" stroke="#fffded" opacity=".65" />
      <path d="M43 78V59H56V78Z" fill="#8d5339" />
      <path d="M24 59H35V69H24ZM63 59H74V69H63Z" fill="#73d4ff" />
      <path d="M80 80H92Q96 70 88 67Q82 60 76 69Q66 82 80 80Z" stroke="#246846" fill="#4fc15c" />
    </g>
  );
}

function Tower() {
  return (
    <g stroke="#233b57" strokeWidth="3" fill="#fbfee9">
      <ellipse cx="51" cy="88" rx="34" ry="7" fill="#5ca84d" stroke="none" />
      <path d="M35 49L27 87M63 49L71 87M49 52V87M32 57L69 84M66 57L29 84M49 5V19" strokeWidth="4" />
      <path d="M20 23Q49-1 78 23V38Q49 72 20 38Z" />
      <path d="M21 23H77V37H21Z" fill="#5cc6ee" stroke="none" />
      <path d="M16 22H82M16 39H82" />
      <path d="M50 51Q71 45 73 39H63L55 48" fill="#bbd8e2" stroke="none" />
    </g>
  );
}

function Pond() {
  return (
    <g>
      <path d="M9 47Q18 18 43 22Q88 10 90 46Q96 82 53 80Q-1 85 9 47Z" fill="#55c5fc" stroke="#e9fb96" strokeWidth="6" />
      <path d="M14 48Q20 27 42 26M63 70Q76 69 78 60M24 59H36" fill="none" stroke="#d6faff" strokeWidth="4" />
      <path d="M59 38L74 43L60 46Z" fill="#ff793b" />
      <path d="M34 44Q43 49 48 45A9 9 0 1 1 62 46Q63 62 46 60Q34 59 34 44Z" fill="#ffde45" stroke="#ad6f27" strokeWidth="2" />
      <circle cx="58" cy="39" r="2" fill="#122957" />
    </g>
  );
}
