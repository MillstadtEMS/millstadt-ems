import { useId } from "react";

const star = "M-2-6h4v2.6l2.2-1.3 2 3.4L4 0l2.2 1.3-2 3.4L2 3.4V6h-4V3.4l-2.2 1.3-2-3.4L-4 0l-2.2-1.3 2-3.4L-2-3.4Z";

// Demers MX170 on the E-450 chassis, seen from the passenger side.
export default function Medic3935() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <g aria-hidden="true" stroke="none" strokeLinejoin="round" fill="#0a101d">
      <defs>
        <linearGradient id={`${id}-body`} x2="0" y2="1">
          <stop stopColor="#333847" /><stop offset=".36" stopColor="#61616b" />
          <stop offset=".78" stopColor="#42424b" /><stop offset="1" stopColor="#242633" />
        </linearGradient>
        <linearGradient id={`${id}-lime`} x2="0" y2="1" gradientUnits="userSpaceOnUse" y1="-47">
          <stop stopColor="#fffc72" /><stop offset=".53" stopColor="#f1f518" />
          <stop offset=".72" stopColor="#e4ec17" /><stop offset=".83" stopColor="#b5bd22" />
        </linearGradient>
        <linearGradient id={`${id}-steel`} x2="0" y2="1">
          <stop stopColor="#f2fbff" /><stop offset=".5" stopColor="#8092a9" />
          <stop offset=".7" stopColor="#d9e6f2" /><stop offset="1" stopColor="#62748c" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x2=".35" y2="1">
          <stop stopColor="#577799" /><stop offset=".52" stopColor="#203650" />
          <stop offset=".53" stopColor="#101d32" /><stop offset="1" stopColor="#040919" />
        </linearGradient>
        <radialGradient id={`${id}-beam`} cx="0" cy=".5" r=".5" gradientTransform="scale(2 1)">
          <stop stopColor="#fffbd4" stopOpacity=".58" /><stop offset=".45" stopColor="#ffe896" stopOpacity=".15" />
          <stop offset="1" stopColor="#ffe89a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-pool`}>
          <stop stopColor="#fff4bc" stopOpacity=".24" />
          <stop offset="1" stopColor="#ffe89a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="-.8" rx="79" ry="3.3" fill="#000617" opacity=".7" />
      <path transform="translate(156 -21) rotate(12)" d="M0-3 86-20V20L0 3Z" fill={paint("beam")} />
      <ellipse cx="203" cy="0" rx="42" ry="4.5" fill={paint("pool")} />
      <path d="M7-28h147v19H7zM19-9h122v3H19z" />
      <path d="M0-10h12v2.5H0zM103-10h23v2.5h-23z" fill={paint("steel")} />

      {/* The fluorescent sweep climbs to the rear corner under the Tin Man. */}
      <rect x="7" y="-61" width="97" height="51" rx="1.7" fill={paint("body")} />
      <path d="M7-60 47-27H104" fill="none" stroke="#161d26" strokeWidth="5" />
      <path d="M7-59 47-26H104v16H55a10.7 10.7 0 0 0-21 0H7Z" fill={paint("lime")} />
      <path d="M7-11V-59Q7-61 9-61H102Q104-61 104-59V-10M7-10h27a10.7 10.7 0 0 1 21 0h49" fill="none" stroke="#b8c7d7" strokeWidth="1.3" />
      <path d="M10-50h19v39H10zM64-59h20v48H64zM85-50h15v39H85z" fill="none" stroke="#141b25" strokeWidth=".7" opacity=".75" />
      <rect x="66" y="-48" width="16" height="16" rx="1.6" fill={paint("glass")} stroke="#090f17" strokeWidth="1.5" />
      <path d="M12-28h2v4h-2zM66-29h2v4h-2zM87-28h2v4h-2zM59-28h1v15h-1z" fill={paint("steel")} stroke="#343741" strokeWidth=".6" />
      <g stroke="#1b2030" strokeWidth=".85">
        <path d="M13-11 15-26 26-11 24-26 13-11M19.5-11v-17" fill="none" />
        <path d="M13-36q0-6 6.5-7 6.5 1 6.5 7v10a6.5 6.5 0 1 1-13 0ZM12-27h15v2H12Z" fill={paint("steel")} />
        <path d="M13-36q6.5-4 13 0M15-32h9m-7 1h5" fill="none" />
      </g>
      <g textAnchor="middle" fontWeight="900" fontFamily="Arial, sans-serif">
        <text x="49" y="-46" textLength="28" lengthAdjust="spacingAndGlyphs" fontFamily="Georgia, serif" fontSize="6" fill="white">Millstadt</text>
        <text x="49" y="-38" fontSize="9" fill="white" stroke="#101420" strokeWidth="1.2" paintOrder="stroke">EMS</text>
        <path d="M45-50l6-6m-6 0 6 6" stroke="#fff" strokeWidth="1.1" />
        <text x="74" y="-20" fontSize="2.9">PARAMEDIC</text>
        <text x="74" y="-16.5" fontSize="2.9">AMBULANCE</text>
      </g>
      <path d={star} transform="translate(92 -41)" stroke="#f1f518" strokeWidth=".85" />
      <path d="M92-45v8m1-7q-3 1-1 3t0 3" fill="none" stroke="#fff" strokeWidth=".8" />
      {[12, 33, 81, 99].map(x => (
        <rect key={x} x={x - 3} y="-59" width="6" height="3.4" rx=".7" fill={paint("steel")} />
      ))}
      <path d="M6-55h2v4H6zM5-18h2v4H5zM34-23h3v1.6h-3z" fill="#ff5336" />
      <path d="M103-53h2v3h-2zM52-23h3v1.6h-3z" fill="#ffad29" />

      {/* E-series cab, short hood and running board. */}
      <path d="M105-10v-33h15q2 0 3 2l10 12 19 2q4 1 4 5v12Z" fill={paint("body")} stroke="#788699" />
      <path d="M107-41h12q1 0 2 2l7 10h-21Z" fill={paint("glass")} stroke="#0a101d" />
      <path d="M108-40h8l-7 10h-1Z" fill="#b4dbff" opacity=".23" />
      <path d="M105-25h49l2 13-9 1a11 11 0 0 0-22 1h-20Z" fill={paint("lime")} />
      <path d="M105-25h48m-29 0v15m-19-1h19" fill="none" stroke="#353c40" strokeWidth=".8" />
      <path d={star} transform="translate(116 -17.7) scale(.8)" stroke="#222c39" />
      <path d="M116-21v7m-3-5 6 3m0-3-6 3" stroke="#acb9c1" strokeWidth=".8" />
      <path d="M108-24h1.6v3H108zM125-36h4v7h-4z" />
      <path d="M125-31h3v1h-3zM148-15h12v5h-12z" fill={paint("steel")} />
      <path d="M149-25h4v7h-4z" fill="#ffb125" />
      <path d="M153-24h4l1 6h-5z" fill="#fffbd6" />
      {[44.5, 136].map(x => (
        <g key={x} transform={`translate(${x} -8.6)`}>
          <circle r="8.6" fill="#090e18" />
          <circle r="6.8" stroke="#313745" />
          <circle r="5.2" fill={paint("steel")} />
          <circle r="3.9" fill="#293442" />
          <circle r="2.7" fill={paint("steel")} />
        </g>
      ))}
    </g>
  );
}
