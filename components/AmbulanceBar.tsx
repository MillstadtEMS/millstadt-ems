import { memo } from "react";

// Lens centers and sizes in each painting's coordinates. The lens stays its
// own color throughout a flash. Only the reflection and the halo pulse.
const bars = {
  classic: {
    viewBox: "0 0 1152 768", tilt: -2.5, skew: -10, firstRed: true,
    lenses: [[485,125,36,20], [532,123,37,21], [581,120,42,22],
      [638,118,45,24], [697,116,50,26], [762,114,54,27]],
  },
  chaos: {
    viewBox: "0 0 797 469", tilt: -5.5, skew: -6, firstRed: true,
    lenses: [[252,70,22,21], [281,68,23,22], [311,63,24,22], [344,61,25,23],
      [377,58,26,24], [412,54,27,25], [448,51,30,26]],
  },
  "3925": {
    // The two staggered rows sit between the red corner lamps.
    viewBox: "0 0 760 444", tilt: -3, skew: -8, firstRed: false,
    lenses: [[275,28,15,8], [297,27,16,8], [321,26,16,8], [281,39,15,8], [304,37,16,8]],
  },
};

type Art = keyof typeof bars;

// The film supplies its own clock for pause, seeking and replay. Drive-bys
// use the same CSS pulse as the grille, and the thumbnail stays still.
export const AmbulanceLenses = memo(function AmbulanceLenses({ art, time }: { art: Art; time?: number }) {
  const { tilt, skew, firstRed, lenses } = bars[art];
  const pulse = time === undefined ? 0 : .39 * Math.sin(time * 2 * Math.PI / 1.6);
  return <g data-ambulance-bar={art}>
    {art === "classic" && <>
      {/* Cover the old blue flare behind the fifth lens. */}
      <path fill="#283043" d="M489 114L800 80L796 138L755 139Q735 139 735 161Q640 138 569 139H486Z"/>
      <path fill="#11192b" d="M489 110L802 78L802 82L489 114Z"/>
    </>}
    {art === "chaos" && <path fill="#232332" d="M235 53L468 28V68L235 88Z"/>}
    {lenses.map(([x,y,w,h], i) => {
      const red = (i % 2 === 0) === firstRed;
      const color = red ? "#ff201d" : "#1469ff";
      const reflection = red ? "#ff9483" : "#77e1ff";
      return <g key={x} data-lens={red ? "red" : "blue"}
        transform={`translate(${x} ${y}) rotate(${tilt}) skewX(${skew}) scale(${w/40} ${h/24})`}>
        <rect x="-22" y="-14" width="44" height="28" rx="5" fill="#0f1929" stroke="#665f72"/>
        <rect x="-20" y="-12" width="40" height="24" rx="4" fill={color}/>
        <path d="M-17 6V-6Q-17 -9 -13 -9H14Q17 -9 17 -6V-4H-13Z" fill={reflection}/>
        <g data-flash={red ? "red" : "blue"} opacity={.57 + (red ? pulse : -pulse)}>
          <ellipse rx="28" ry="21" opacity=".16" fill={color}/>
          <rect x="-22" y="-14" width="44" height="28" rx="7" stroke={color} strokeOpacity=".28" strokeWidth="9" fill="none"/>
          <rect x="-16" y="-8" width="32" height="16" rx="3" fill={reflection}/>
          <path d="M-12 -5H-6V4H-12ZM-3 -5H3V4H-3ZM6 -5H12V4H6Z" fill="#fff"/>
        </g>
      </g>;
    })}
  </g>;
});

export function AmbulanceBar({ art }: { art: Art }) {
  return <svg aria-hidden="true" focusable="false" viewBox={bars[art].viewBox} preserveAspectRatio="none"
    width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <AmbulanceLenses art={art}/>
  </svg>;
}
