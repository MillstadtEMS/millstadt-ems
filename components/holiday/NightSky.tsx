import styles from "./VisitorGreeting.module.css";

// Static scenery is a separate layer so the particle renderer never has to
// repaint the town, windows or the water tower as shells burst overhead.
const stars = Array.from({ length: 85 }, (_, i) => (
  <circle key={i} cx={(i * 173 + i * i * 31) % 1000} cy={(i * 73 + i * i * 17) % 460}
    r={i % 7 ? .8 : 1.5} opacity={.22 + (i % 5) * .13} />
));

const roofs = Array.from({ length: 33 }, (_, i) => {
  const width = 24 + i * 37 % 16;
  const h = 22 + (i * 29 + i * i) % 17;
  const roof = i % 4 ? `M0 0l${width / 2} -${7 + i % 9}L${width} 0` : `M0 0v-4h${width}v4`;
  return (
    <g key={i} transform={`translate(${i * 31 - 5} ${95 - h})`}>
      <path d={`${roof}v${h}H0Z`} fill="#030716" />
      <path d={roof} stroke="#6579af" fill="none" strokeWidth=".9" />
      <path d="M6 6v5m5-5v5m10-5v5" strokeWidth="2.3" stroke={i % 3 ? "#ffcb7c" : "#a2caff"} opacity={.24 + (i % 6) * .12} />
    </g>
  );
});

export default function NightSky() {
  return (
    <>
      <svg className={styles.stars} aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="#c9dcff">
        {stars}
      </svg>
      <svg className={styles.tower} aria-hidden="true" viewBox="0 0 100 212" fill="#080d20" stroke="#7e97c7">
        <path d="M21 67L12 212M79 67L88 212M50 67V212" stroke="#060b19" strokeWidth="7" />
        <path d="M19 70L10 212M77 70L86 212M48 74V212" strokeWidth="1.4" />
        <path d="M22 81L82 141H18L78 81M18 141L84 195H16L82 141" fill="none" stroke="#02081b" strokeWidth="3" />
        <path d="M50 4V20M12 31L46 16H54L88 31V63Q84 83 50 85Q16 83 12 63Z" />
        <path d="M13 31H87V64H13Z" fill="#1f355d" stroke="none" />
        <path d="M14 32L20 31V64L14 63Z" fill="#697999" stroke="none" />
        <path d="M7 57H93V65H7ZM9 32H91M24 26L48 18" fill="none" />
        <text x="51" y="50" textAnchor="middle" fontFamily="system-ui,sans-serif" fontWeight="800" fontSize="10.4" letterSpacing=".4" stroke="none" fill="#d2e5ff">MILLSTADT</text>
        <circle cx="50" cy="5" r="3.2" fill="#ff7967" stroke="none" />
      </svg>
      <svg className={styles.town} aria-hidden="true" viewBox="0 0 1000 95" preserveAspectRatio="none">
        <path d="M0 53Q88 38 190 47T420 44Q481 41 602 54T815 45T1000 42V95H0Z" fill="#111939" />
        <path d="M863 72V38L871 32L875 3L879 32L887 38V72M875 42L911 57V71H875" fill="#080e25" stroke="#6579af" />
        <path d="M874 38V44M879 38V44" stroke="#ffdfa0" strokeWidth="2" />
        {roofs}
        <path d="M0 77Q53 66 113 75T257 78T450 75T610 77T766 73T1000 77V95H0Z" fill="#020510" />
      </svg>
    </>
  );
}
