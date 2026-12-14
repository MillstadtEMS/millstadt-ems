import styles from "../../WinterTrinketHunt.module.css";

const stockingBody = "M52 16H90V54C90 71 81 84 66 84H46C39 84 34 79 34 73C34 66 39 62 46 61C50 60.5 52 58 52 54Z";
const stockingCuff = "M48 11Q48 5 54 5.5Q58 3.6 62 5.2Q66 3.6 70 5.1Q74 3.4 78 5.1Q82 3.6 86 5.2Q93.6 5 94 11V19"
  + "Q94 24 89 24.2Q85 26 81 24.3Q77 26.2 73 24.4Q69 26.1 65 24.3Q61 26 57 24.4Q53 25.8 50.6 24Q48 22.8 48 19Z";
const hollyLeaf = "M0 0L2.3-2.3L3.6-1.5L5.3-3.4L6.7-2.1L8.6-3.4L9.8-1.7L12.4 0L9.8 1.7L8.6 3.4L6.7 2.1L5.3 3.4L3.6 1.5L2.3 2.3Z";

/** The hand-drawn stocking: red velvet, a fur cuff, a holly sprig and a gold tag for the count. */
export function StockingArt({ id, tag = true }: { id: string; tag?: boolean }) {
  const ref = (name: string) => `url(#${id}-${name})`;
  return (
    <svg className={styles.stockingArt} viewBox={tag ? "-8 0 108 88" : "30 0 70 88"} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-velvet`} cx="40%" cy="28%" r="78%">
          <stop offset="0" stopColor="#f4505f" />
          <stop offset=".42" stopColor="#cc1a31" />
          <stop offset=".8" stopColor="#990f26" />
          <stop offset="1" stopColor="#6d0819" />
        </radialGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset=".5" stopColor="#3a0010" stopOpacity="0" />
          <stop offset="1" stopColor="#3a0010" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id={`${id}-under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a0010" stopOpacity=".6" />
          <stop offset="1" stopColor="#3a0010" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#f5f0e7" />
          <stop offset="1" stopColor="#d3c6b1" />
        </linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="-3" x2="12" y2="3" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3cad66" />
          <stop offset="1" stopColor="#0b5530" />
        </linearGradient>
        <radialGradient id={`${id}-berry`} cx="35%" cy="32%" r="70%">
          <stop offset="0" stopColor="#ff8a8d" />
          <stop offset=".45" stopColor="#e0213a" />
          <stop offset="1" stopColor="#8a0a1e" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c2" />
          <stop offset=".45" stopColor="#f5c64f" />
          <stop offset="1" stopColor="#b47b0e" />
        </linearGradient>
        <pattern id={`${id}-nap`} width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="2.6" height=".9" fill="#ffffff" fillOpacity=".055" />
        </pattern>
        <clipPath id={`${id}-body`}><path d={stockingBody} /></clipPath>
      </defs>
      {tag && (
        <g>
          <path d="M50 15.5C44.5 21 38.5 28 33.2 35" fill="none" stroke="#5a3c0a" strokeOpacity=".5" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M50 15.5C44.5 21 38.5 28 33.2 35" fill="none" stroke="#f1d27a" strokeWidth=".8" strokeLinecap="round" />
          <g transform="translate(33.4 35.6) rotate(-12)">
            <path d="M-36 -6.8Q-36 -8.6 -34.2 -8.6H-1.6L3.6 0L-1.6 8.6H-34.2Q-36 8.6 -36 6.8Z" fill={ref("gold")} stroke="#8f600c" strokeWidth=".7" />
            <path d="M-34 -6.6H-2.6" stroke="#fffbe6" strokeOpacity=".75" strokeWidth=".7" strokeLinecap="round" />
            <circle cx="-.2" cy="0" r="1.3" fill="#5b3a06" />
          </g>
        </g>
      )}
      <path d={stockingBody} fill={ref("velvet")} />
      <g clipPath={ref("body")}>
        <rect x="30" y="10" width="66" height="80" fill={ref("nap")} />
        <rect x="30" y="10" width="66" height="80" fill={ref("shade")} />
        <rect x="48" y="22" width="46" height="9" fill={ref("under")} />
        <path d="M90 57C90 72 81 84 66 84C71 79 75 72 75 64C75 60 81 58 90 57Z" fill="#7e0a1f" fillOpacity=".55" />
        <path d="M34 73C34 79 39 84 46 84H49C45.5 80 44 75 44.6 68.5C45 65 45.4 62.8 46.4 61C39.4 62 34 66 34 73Z" fill="#7e0a1f" fillOpacity=".55" />
      </g>
      {/* Gold blanket stitch around the heel and toe, and the velvet's sheen. */}
      <path d="M66 84C71 79 75 72 75 64C75 60 81 58 90 57M49 84C45.5 80 44 75 44.6 68.5C45 65 45.4 62.8 46.4 61"
        fill="none" stroke="#ffd36a" strokeOpacity=".9" strokeWidth=".9" strokeDasharray="1.6 1.5" strokeLinecap="round" />
      <path d={stockingBody} fill="none" stroke="#4d0512" strokeOpacity=".45" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M58.5 29C57.5 38 57.5 46 59 53" fill="none" stroke="#ffffff" strokeOpacity=".17" strokeWidth="5" strokeLinecap="round" />
      <path d="M39.5 69C41 65.5 43.5 63.8 47 63.3" fill="none" stroke="#ffffff" strokeOpacity=".2" strokeWidth="2.4" strokeLinecap="round" />
      <path d={stockingCuff} fill={ref("fur")} stroke="#a8977c" strokeOpacity=".45" strokeWidth=".6" />
      <path d="M55 11.5q1.6-1.6 3.2 0M63 15.5q1.6-1.6 3.2 0M71.5 11q1.6-1.6 3.2 0M79.5 15.5q1.6-1.6 3.2 0M87 11.5q1.6-1.6 3.2 0M58.5 20q1.6-1.6 3.2 0M67.5 20.5q1.6-1.6 3.2 0M76 19.8q1.6-1.6 3.2 0M84.5 20.4q1.6-1.6 3.2 0"
        fill="none" stroke="#c4b49b" strokeOpacity=".75" strokeWidth=".8" strokeLinecap="round" />
      <path d="M88.6 6.6C87.8 1.4 93.6 .4 94.2 5.4" fill="none" stroke={ref("gold")} strokeWidth="1.5" strokeLinecap="round" />
      <g transform="translate(57 13)">
        <path d={hollyLeaf} transform="rotate(196)" fill={ref("leaf")} />
        <path d={hollyLeaf} transform="rotate(-16)" fill={ref("leaf")} />
        <path d="M0 0L-11.4-3.3M0 0L11.5-3.3" stroke="#a6e3bb" strokeOpacity=".55" strokeWidth=".5" />
        <circle cx="-1.8" cy="1.5" r="2.2" fill={ref("berry")} />
        <circle cx="1.9" cy="1.7" r="2.1" fill={ref("berry")} />
        <circle cx=".1" cy="-1.2" r="2" fill={ref("berry")} />
        <path d="M-2.5 .7h.01M1.2 .9h.01M-.6-1.9h.01" stroke="#ffffff" strokeOpacity=".9" strokeWidth="1.1" strokeLinecap="round" />
      </g>
    </svg>
  );
}
