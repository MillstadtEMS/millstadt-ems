import JeffersonStreet from "./JeffersonStreet";
import styles from "./VisitorGreeting.module.css";

const stars = Array.from({ length: 85 }, (_, i) => (
  <circle key={i} cx={(i * 173 + i * i * 31) % 1000} cy={(i * 73 + i * i * 17) % 460}
    r={i % 7 ? .8 : 1.5} opacity={.22 + (i % 5) * .13} />
));

// Restored Tin Man behind the Community Center on E Madison. The stepped
// lettering and windmill are paths so the mark works even on small phones.
function TinMan() {
  return (
    <svg className={styles.tower} aria-hidden="true" viewBox="0 0 120 520" fill="none">
      <defs>
        <linearGradient id="tin-silver">
          <stop stopColor="#5076b2" /><stop offset=".04" stopColor="#97cbff" />
          <stop offset=".2" stopColor="#b7cded" /><stop offset=".48" stopColor="#e1ecff" />
          <stop offset=".67" stopColor="#fff6dd" /><stop offset=".91" stopColor="#b3afd0" />
          <stop offset="1" stopColor="#ffe2a2" />
        </linearGradient>
        <linearGradient id="tin-hat" x2=".92" y2=".36">
          <stop stopColor="#40689b" /><stop offset=".48" stopColor="#adccf5" />
          <stop offset=".62" stopColor="#fff6db" /><stop offset="1" stopColor="#a79cc4" />
        </linearGradient>
        <linearGradient id="tin-bowl" x2=".15" y2="1">
          <stop stopColor="#546496" /><stop offset=".32" stopColor="#849ac3" />
          <stop offset="1" stopColor="#222c58" />
        </linearGradient>
        <path id="tin-arch" d="M19 82Q59 61 102 82" />
        <path id="tin-tank" d="M14 33Q60 21 106 33V146Q60 156 14 146Z" />
      </defs>
      <g strokeLinecap="round">
        <path d="M40 149L24 518M80 149L96 518" stroke="#53618c" strokeWidth="5"/>
        <path d="M60 172V519" stroke="#243256" strokeWidth="12" />
        <path d="M57 172V519" stroke="#a5c2e5" strokeWidth="5" />
        <path d="M63 172V519" stroke="#e0b69e" strokeWidth="2" />
        {[0, 1, 2, 3].map(i => {
          const w = 39 + i * 4;
          return (
            <g key={i} transform={`translate(60 ${151 + 91 * i})`}>
              <path d={`M-${w} 0L${w + 4} 91H-${w + 4}L${w} 0`} stroke="#223359" strokeWidth="4"/>
              <path d={`M-${w} 0L${w + 4} 91H-${w + 4}L${w} 0`} stroke="#b4ccec" strokeWidth="2.3"/>
              <path d={`M-${w} 0L-${w - 17} 91M${w} 0L${w - 17} 91`} stroke="#8097c1" strokeWidth="1.8"/>
            </g>
          );
        })}
        <path d="M21 145L5 519M99 145L115 519" stroke="#101d3d" strokeWidth="10" />
        <path d="M21 145L5 519M99 145L115 519" stroke="#809ac3" strokeWidth="7" />
        <path d="M19 145L3 519M97 145L113 519" stroke="#e0efff" strokeWidth="2.6" />
        <path d="M14 144C18 205 102 205 106 144Z" fill="url(#tin-bowl)" stroke="#95b7db" strokeWidth="1.5"/>
        <path d="M30 151Q35 181 50 188M90 151Q85 181 70 188" stroke="#16284f" opacity=".5"/>
        <use href="#tin-tank" fill="url(#tin-silver)" />
        <use href="#tin-tank" className={styles.glint} />
        <path d="M14 56Q60 48 106 56M14 91Q60 88 106 91M14 119Q60 121 106 119" stroke="#3c4774" opacity=".28" />
        <text fill="#0c1831" fontFamily="Arial,sans-serif" fontSize="12" fontWeight="900" letterSpacing=".7">
          <textPath href="#tin-arch" startOffset="50%" textAnchor="middle">VILLAGE OF</textPath>
        </text>
        <g fill="#0d1932">
          <path d="M17 104l3-4 2 2 3-3 2 2 3-4 2 2v12l-2 2-1-2v-10l-2 2v9l-2 2-1-2v-10l-2 2v8l-2 2-1-2v-11Zm17-5 3-3 1 2v12l2 2-3 2-2-2V99Zm0-6 2-3 2 2-2 3Zm7-2 4-3v21l2 2-3 3-3-3Zm7-3 4-3v24l2 2-3 3-3-3Z" />
          <path d="M57 93l4-3 9 10q8 10-4 16l-6-2q-4-1-5 2-1-5 5-6l5 1q5-5-1-10Zm16-10 4-2v10h3v3h-3v15l2 2-3 3-3-3V94h-2v-3h2Zm9 14q8-3 8 4v9l2 2-2 2-2-2q-7 6-7-3 0-4 5-6l-5-4Zm5 8q-5 3-1 6l1-1Zm5-14 7 8v12l-4 3q-6-4 1-14Zm4 12q-4 4 0 8Z" fillRule="evenodd"/>
          <path d="M100 97v-3l2-2v7h2v2h-2v10l2 2-2 2-2-2v-12h-1v-2h1Z"/>
          <path d="M52 78L72 97M52 97L72 78" stroke="#0d1932" strokeWidth="2.8" strokeLinecap="square" />
          <circle cx="62" cy="87" r="2.8" stroke="#eaf3ff" strokeWidth=".8" />
        </g>
        <path d="M60 6V18M54 13Q60 6 66 13V17H54Z" fill="#c6d5ef" stroke="#c6d5ef" strokeWidth="2" />
        <path d="M8 36L55 15H65L112 36Q60 24 8 36Z" fill="url(#tin-hat)" stroke="#ecf8ff" strokeWidth="1.2" />
        <path d="M32 31L57 16M60 16V30M64 16L89 31" stroke="#3c5388" opacity=".7" />
        <path d="M8 36Q60 24 112 36M8 145Q60 157 112 145" stroke="#273454" strokeWidth="3"/>
        <path d="M6 135Q60 147 114 135M6 129Q60 141 114 129M6 129V145M24 132V148M47 134V150M73 134V150M96 132V148M114 129V145" stroke="#50658e" strokeWidth="1.5"/>
        <path d="M5 144Q60 156 115 144" stroke="#e2f5ff" strokeWidth="3.4"/>
        <circle cx="60" cy="5" r="3.4" fill="#ffd9a4" />
      </g>
    </svg>
  );
}

export default function NightSky() {
  return (
    <>
      <svg className={styles.stars} aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="#c9dcff">
        {stars}
      </svg>
      <TinMan />
      <JeffersonStreet />
    </>
  );
}
