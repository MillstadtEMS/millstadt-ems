import type { ReactNode, Ref } from "react";
import styles from "./PaintRig.module.css";

const ink = "#122957";
const white = "#fff";

type Props = {
  canvasRef: Ref<SVGSVGElement>;
  colors: Record<string, string>;
  onPaint: (name: string, base: string) => void;
  onCycle: (direction: 1 | -1) => void;
};

/** Paint a whole object, including its fine details, with a single tap. */
export default function PaintRigScene({ canvasRef, colors, onPaint, onCycle }: Props) {
  function spot(name: string, base: string, shapes: ReactNode) {
    return (
      <g
        role="button"
        tabIndex={0}
        aria-label={`Paint ${name}`}
        className={styles.spot}
        fill={colors[name] ?? base}
        onClick={() => onPaint(name, base)}
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            if (!event.repeat) onPaint(name, base);
          }
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            onCycle(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {shapes}
      </g>
    );
  }

  return (
    <svg
      ref={canvasRef}
      viewBox="0 0 800 400"
      className={styles.scene}
      role="group"
      aria-label="Ambulance 3935 in Millstadt. Use the left and right arrows to switch colors and Space or Enter to paint."
      stroke={ink}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fontFamily="Arial, sans-serif"
      fontWeight="900"
      textAnchor="middle"
    >
      {spot("sky", "#89ddff",
        <>
          <rect x="-5" y="-5" width="810" height="410" />
          <path d="M0 156Q227 57 380 92T800 51V317H0Z" fill={white} opacity=".27" stroke="none" />
          <path d="M160 92q10 -7 18 4q6 -11 17 -7M395 53q8 -8 18 0q5 -12 16 -11" fill="none" />
        </>,
      )}
      {spot("clouds", white,
        <g strokeWidth="3.5">
          <path d="M221 69c-26 0 -24 -30 0 -30c4 -14 18 -20 30 -12c11 -31 59 -23 61 9c12 -5 25 0 28 12c26 -3 26 21 6 21Z" />
          <path d="M480 57c-22 0 -19 -26 1 -26c4 -29 43 -34 52 -4c10 -5 20 0 23 9c27 -2 23 21 7 21Z" />
          <path d="M574 53h28M187 67h-17M333 61h-41M496 48h24" strokeWidth="3" opacity=".28" />
        </g>,
      )}
      {spot("sun", "#ffda47",
        <g transform="translate(740 60) scale(.83)">
          {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -52V-61" strokeWidth="6" />)}
          <circle r="43" />
          <path d="M-32 -10Q-26 -30 -8 -33" fill="none" stroke={white} opacity=".7" strokeWidth="6" />
          <g stroke="none" fill={ink}>
            <ellipse cx="-16" cy="-3" rx="4.5" ry="7" />
            <ellipse cx="16" cy="-3" rx="4.5" ry="7" />
            <ellipse cx="-25" cy="9" rx="8" ry="4.5" fill="#ff896f" />
            <ellipse cx="25" cy="9" rx="8" ry="4.5" fill="#ff896f" />
          </g>
          <path d="M-10 10q10 15 20 0" fill="none" />
        </g>,
      )}
      {spot("hills", "#9ce477",
        <>
          <path d="M-10 167Q150 117 350 211L625 219Q735 135 810 151V323H-10Z" />
          <path d="M-10 225Q174 119 330 197L600 219Q716 152 817 196V323H-10Z" fill={ink} fillOpacity=".1" />
        </>,
      )}
      {spot("water tower", "#fff8e9",
        <g transform="translate(88 14)" strokeWidth="3.5">
          <path d="M-43 127L42 244M43 127L-42 244M-43 211H43" fill="none" />
          <path d="M-53 119V50H53V119Q49 146 8 170H-8Q-49 146 -53 119Z" />
          <path d="M34 51V115Q32 143 9 167Q52 143 53 115V50Z" fill={ink} opacity=".13" stroke="none" />
          <path d="M-43 51V104M-51 110H51M-51 57H51" fill="none" opacity=".18" />
          <path d="M-6 8L-61 43Q-65 50 -56 50H56Q65 50 61 43L6 8Z" />
          <path d="M0 10L-29 44M0 10L25 44M-56 43H58" strokeWidth="2" opacity=".32" />
          <circle r="6" cy="6" fill="#ff6748" />
          <text y="90" fontSize="16" fill={ink} stroke={white} strokeWidth="3" paintOrder="stroke" textLength="96" lengthAdjust="spacingAndGlyphs">MILLSTADT</text>
          <path d="M-50 121L-65 268H-55L-40 121ZM50 121L65 268H55L40 121Z" />
          <rect x="-62" y="114" width="124" height="10" rx="4" />
          <path d="M-61 114V100H61V114M-42 101V113M-21 101V113M0 101V113M21 101V113M42 101V113" fill="none" strokeWidth="2.5" />
        </g>,
      )}
      {spot("houses", "#ff896e",
        <>
          {[35, 761].map((x) => (
            <g key={x} transform={`translate(${x} 212)`} strokeWidth="3.5">
              <path d="M21 0V-31H34V0M-43 6L0 -22L43 6V86H-43Z" />
              <path d="M-42 11L0 -22L42 11V85H-42Z" fill={white} fillOpacity=".7" />
              <path d="M-53 7L-4 -30Q0 -33 4 -30L53 7L46 18L0 -16L-45 18Z" />
              <path d="M-12 83V39H12V83Z" />
              <path d="M-36 26H-19V49H-36ZM19 26H36V49H19Z" fill="#9ae5ff" />
              <circle cy="10" r="8" fill="#9ae5ff" />
              <path d="M-36 37H-20M20 37H36" strokeWidth="2.5" />
            </g>
          ))}
        </>,
      )}
      {spot("trees", "#39ca86",
        <>
          {[121, 206, 707].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i === 1 ? 165 : 205})`}>
              <path d="M-5 91L-4 21H4L5 91Z" fill="#c58757" />
              <path d="M-36 6C-37 -8 -23 -12 -23 -22C-20 -58 23 -57 24 -22C24 -11 36 -11 36 9C36 49 -36 50 -36 6Z" />
              <path d="M0 66V-10M0 23L-15 9M0 11L11 0" fill="none" strokeWidth="3.5" />
              <path d="M-13 -21Q-11 -32 -3 -33" stroke={white} strokeWidth="6" opacity=".55" fill="none" />
            </g>
          ))}
        </>,
      )}
      {spot("grass", "#b9ef66",
        <>
          <path d="M-10 275Q4 262 19 274Q40 241 62 274Q89 249 101 279H701Q715 252 732 267Q747 245 763 269Q776 253 800 267L810 310H-10Z" />
          <path d="M23 289l-3 -7M29 288l6 -8M70 294l4 -7M758 288l5 -9M770 289l7 -4" />
        </>,
      )}
      {spot("road", "#859dc3",
        <>
          <rect x="-5" y="305" width="810" height="101" />
          <path d="M0 317H800" stroke={white} strokeWidth="5" opacity=".55" />
          <path d="M-20 381H840" stroke={white} strokeWidth="12" strokeDasharray="67 66" />
          <ellipse cx="433" cy="347" rx="315" ry="19" fill={ink} stroke="none" opacity=".55" />
        </>,
      )}

      {/* The upward sweep on the box meets the stripe on the cab. */}
      {spot("ambulance body", white,
        <g strokeWidth="6">
          <rect x="392" y="91" width="304" height="240" rx="15" />
          <path d="M392 329H160Q142 329 142 313V257Q143 232 165 227L226 215L273 143Q283 126 311 126H392Z" />
          <path d="M148 297H693V317Q693 328 684 328H166Q146 328 148 297Z" fill={ink} opacity=".1" stroke="none" />
          <path d="M292 223V296Q296 311 309 311H372Q381 311 381 300V221M486 257V317H407V257M655 217V317H686" strokeWidth="3" fill="none" opacity=".6" />
          <path d="M369 256h-19M417 266h10M670 235h9" strokeWidth="7" />
          <path d="M316 324H480" strokeWidth="16" />
          <path d="M315 323H480" stroke="#c6d7ed" strokeWidth="7" />
          <text x="339" y="287" fontSize="28" letterSpacing="-1" fill={ink} stroke={white} strokeWidth="5" paintOrder="stroke">3935</text>
          <rect x="672" y="265" width="24" height="39" rx="5" fill="#ff5549" strokeWidth="4" />
          <rect x="655" y="312" width="55" height="19" rx="6" fill="#bed1e2" strokeWidth="4" />
        </g>,
      )}
      {spot("ambulance top", "#e3efff",
        <g strokeWidth="6">
          <path d="M392 245V106Q392 91 407 91H681Q696 91 696 106V152L596 245Z" />
          <path d="M145 245Q149 229 165 227L226 215L273 143Q283 126 311 126H392V245Z" />
          <path d="M403 106Q403 102 410 102H678M174 235L226 225M293 138H380" stroke={white} opacity=".8" fill="none" />
          <path d="M392 232H591L689 141" strokeWidth="4" stroke={white} fill="none" />
          <g stroke={white} strokeWidth="6" paintOrder="stroke" fill={ink}>
            <text x="558" y="167" fontSize="20" textLength="124" lengthAdjust="spacingAndGlyphs">MILLSTADT</text>
            <text x="558" y="219" fontSize="58" letterSpacing="-2">EMS</text>
          </g>
        </g>,
      )}
      {spot("windows", "#81d9fc",
        <g strokeWidth="6">
          <path d="M251 215L289 154Q295 145 311 145H364Q374 145 374 155V215Z" />
          <path d="M266 210L303 151H328L291 210ZM302 210L339 151H348L311 210Z" fill={white} opacity=".6" stroke="none" />
          <path d="M291 212V154" strokeWidth="5" />
          <rect x="259" y="191" width="33" height="43" rx="9" fill={ink} />
          <path d="M267 201H282" stroke="#8099bd" strokeWidth="5" />
        </g>,
      )}
      {spot("star of life", "#2688fa",
        <g transform="translate(449 181)">
          <path d="M-11 -40H11V-19L29 -30L41 -10L22 0L41 10L29 30L11 19V40H-11V19L-29 30L-41 10L-22 0L-41 -10L-29 -30L-11 -19Z" />
          <path d="M0 -23V23M-5 -13C-14 -15 -11 -6 2 -3S9 7 0 9Q-9 11 -5 16" fill="none" stroke={white} strokeWidth="5" />
        </g>,
      )}
      {spot("first set of lights", "#ff524b", <Lamps offset={0} />)}
      {spot("second set of lights", "#2186ff", <Lamps offset={1} />)}
      {spot("headlight", "#ffe473",
        <>
          <path d="M139 262Q139 253 147 253H191L179 283H139Z" />
          <path d="M151 262H173" stroke={white} strokeWidth="6" />
          <path d="M143 285H177V308H143Z" fill="#627ba1" />
          <rect x="129" y="299" width="61" height="28" rx="9" fill="#d7e6fb" strokeWidth="5" />
          <path d="M140 308H170" stroke={white} />
          <path d="M118 267H94M120 251L105 243M120 285L107 291" strokeWidth="6" />
        </>,
      )}
      {spot("wheels", "#bccbe0",
        <>
          {[244, 572].map((x) => (
            <g key={x} transform={`translate(${x} 321)`}>
              <path d="M-61 0A61 61 0 0 1 61 0" fill={ink} strokeWidth="7" />
              <circle r="51" fill="#263e66" strokeWidth="6" />
              <circle r="43" stroke="#445f85" strokeWidth="5" fill="none" strokeDasharray="8 12" />
              <circle r="33" strokeWidth="5" />
              <path d="M-23 -6Q-18 -24 -2 -24" fill="none" stroke={white} strokeWidth="5" />
              {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} transform={`rotate(${a})`} cy="-20" r="3.6" fill={ink} stroke="none" />)}
              <circle r="11" fill="#f8fbff" />
            </g>
          ))}
        </>,
      )}
    </svg>
  );
}

function Lamps({ offset }: { offset: 0 | 1 }) {
  return (
    <>
      {[302 + 36 * offset, 416 + 75 * offset, 566 + 75 * offset].map((x) => (
        <g key={x} transform={`translate(${x} ${x < 392 ? 104 : 103})`}>
          <rect width={x < 392 ? 36 : 41} height="23" rx="7" />
          <path d="M8 8H19" stroke={white} strokeWidth="5" />
        </g>
      ))}
    </>
  );
}
