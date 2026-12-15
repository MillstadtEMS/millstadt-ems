import styles from "./WinterRoofline.module.css";

// The lines converge on the two shoulders. Inflation scales from the harness,
// so the canopy unfurls above Kenny while the lower ends stay attached.
export default function CoalParachute() {
  return <>
    <svg aria-hidden="true" className={styles.chute} viewBox="0 0 240 224" preserveAspectRatio="none">
      <defs>
        <linearGradient id="mems-canopy" x1="0" x2=".22" y2="1">
          <stop stopColor="#fd5942" /><stop offset=".52" stopColor="#ca1e27" /><stop offset="1" stopColor="#790f20" />
        </linearGradient>
        <linearGradient id="mems-gore" x1="0" x2=".35" y2="1">
          <stop stopColor="#fffef0" /><stop offset=".58" stopColor="#ffdfa0" /><stop offset="1" stopColor="#af6e29" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {([["#18202a", 4], ["#fff0c9", 1.7]] as const).map(([stroke, width]) =>
          <path key={stroke} stroke={stroke} strokeWidth={width}
            d="M4 92L100 220 41 89M92 88L100 220M236 92L140 220 199 89M148 88L140 220" />)}
      </g>
      <path fill="url(#mems-canopy)" stroke="#471d26" strokeWidth="3"
        d="M4 93C5 41 53 4 120 4S235 41 236 93Q216 72 199 90Q171 68 148 89Q120 67 92 89Q69 68 41 90Q24 72 4 93Z" />
      <path fill="url(#mems-gore)" stroke="#622025" strokeWidth="1.5"
        d="M41 90Q42 21 110 5Q89 26 92 89Q69 68 41 90M199 90Q198 21 130 5Q151 26 148 89Q171 68 199 90Z" />
      <path d="M11 69Q37 17 100 10M111 20Q115 14 122 13" fill="none" stroke="#fff9d9" opacity=".65" strokeWidth="4" strokeLinecap="round" />
      <path fill="#ffefd2" stroke="#7b0c14" d="M120 30L125 44L140 44L128 53L133 68L120 59L107 68L112 53L100 44L115 44Z" />
      <path fill="none" stroke="#f5bb56" strokeWidth="3" d="M4 93Q24 72 41 90Q69 68 92 89Q120 67 148 89Q171 68 199 90Q216 72 236 93" />
    </svg>
    <svg className={styles.ripcord} aria-hidden="true" viewBox="0 0 477 716" preserveAspectRatio="none">
      <path data-pull-line="" stroke="#ffdf95" strokeWidth="5" fill="none" />
      <g data-pull-ring="" transform="translate(312 286)">
        <path d="M-15 12Q0 -24 15 12Z" fill="none" stroke="#4a1920" strokeWidth="14" strokeLinejoin="round" />
        <path d="M-15 12Q0 -24 15 12Z" fill="none" stroke="#ff5433" strokeWidth="8" strokeLinejoin="round" />
      </g>
    </svg>
  </>;
}
