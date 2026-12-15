import type { Gear } from "@/lib/kids/gear";

const ink = "#122957";

function Equipment({ id }: { id: Gear["id"] }) {
  switch (id) {
    case "radio":
      return (
        <g transform="rotate(-12 60 60)">
          <path strokeWidth="9" d="M47 43V10" />
          <path stroke="#8599ae" strokeWidth="3" d="M46 30V10" />
          <rect x="66" y="27" width="15" height="22" rx="4" fill="#f34f49" />
          <rect x="26" y="51" width="17" height="24" rx="5" fill="#ff8e39" />
          <rect x="33" y="38" width="58" height="73" rx="11" fill="#536791" />
          <rect x="33" y="38" width="50" height="73" rx="10" fill="#ffbe30" />
          <path d="M40 48v16" stroke="white" strokeWidth="3" />
          <rect x="44" y="49" width="28" height="17" rx="4" fill="#66e8ef" />
          <path d="M50 59v-2m7 2v-5m7 5v-6" strokeWidth="3" />
          <path d="M49 79h18M46 88h24m-20 9h16" />
          <path d="M59 13q5 2 6 6M64 5q8 3 10 11" stroke="#0573bb" strokeWidth="5" />
        </g>
      );
    case "monitor":
      return (
        <g transform="rotate(6 60 60)">
          <rect x="33" y="18" width="54" height="28" rx="10" fill="#879fcc" />
          <rect x="43" y="27" width="34" height="15" rx="3" fill="white" />
          <rect x="10" y="34" width="100" height="68" rx="12" fill="#df5934" />
          <rect x="10" y="34" width="95" height="63" rx="12" fill="#ff8d43" />
          <rect x="20" y="44" width="59" height="43" rx="6" fill="#1f3e67" />
          <path d="M26 66h9l5-7 6 18 7-24 5 13h14" strokeWidth="4" stroke="#54ffc4" />
          <circle cx="92" cy="78" r="6" fill="#fff" strokeWidth="3" />
          <path d="M88 51h8m-8 10h8" strokeWidth="4" />
          <path d="M16 53v-7q0-6 6-6h9" stroke="white" strokeWidth="3" />
        </g>
      );
    case "bag":
      return (
        <g transform="rotate(6 60 60)">
          <rect x="46" y="8" width="28" height="26" rx="7" fill="#fff" />
          <rect x="10" y="51" width="100" height="48" rx="10" fill="#c6384d" />
          <path d="M12 68h96" stroke="#ffdb52" strokeWidth="7" />
          <rect x="19" y="22" width="82" height="84" rx="22" fill="#3b587e" />
          <rect x="25" y="19" width="70" height="90" rx="20" fill="#ff5450" />
          <path d="M33 45v-4q0-13 12-14" stroke="white" strokeWidth="4" />
          <rect x="36" y="65" width="48" height="34" rx="8" fill="#c32a46" strokeWidth="4" />
          <path d="M37 79h46" stroke="#ffdd5c" strokeWidth="7" />
          <path d="M60 33v22M50 38l20 12M50 50l20-12" stroke="#fff" strokeWidth="7" />
        </g>
      );
    case "cot":
      return (
        <g>
          <path d="M28 61l58 36M84 61L30 97" strokeWidth="13" />
          <path d="M28 61l58 36M84 61L30 97" strokeWidth="5" stroke="#ffab16" />
          <path d="M11 40q-5-9 4-14l6-3q6-3 11 6l8 13h58q9 0 9 8v8H21Z" fill="#38cbff" />
          <path d="M12 42l10 16h84" strokeWidth="12" />
          <path d="M12 42l10 16h84" strokeWidth="4" stroke="#e5f8fc" />
          <rect x="54" y="32" width="35" height="26" rx="6" fill="#fff" />
          <path d="M64 40v9m8-9v9m8-9v9" strokeWidth="3" />
          <path d="M25 93h64" strokeWidth="6" />
          <circle cx="26" cy="98" r="9" fill="#6885ac" />
          <circle cx="88" cy="98" r="9" fill="#6885ac" />
        </g>
      );
    case "gloves":
      return (
        <g transform="rotate(11 60 60)">
          <path d="M34 100q-7-13-16-26l-8-15q-2-7 4-10 5-2 10 4l9 10V26a7 7 0 0114 0V15a7.5 7.5 0 0115 0v7a7.5 7.5 0 0115 0v12a7.5 7.5 0 0115 0v31q-1 17-10 33z" fill="#4cbaff" />
          <path d="M47 26v22m15-26v24m15-12v16M33 63q13 3 15 14" strokeWidth="4" />
          <path d="M84 53v10q0 16-10 29" stroke="#2683e8" strokeWidth="10" />
          <path d="M40 32v19M26 66l-9-12M54 17v10" stroke="#d8f9ff" strokeWidth="3" />
          <rect x="29" y="92" width="56" height="14" rx="6" fill="#3085ee" />
        </g>
      );
    case "light":
      return (
        <g transform="rotate(41 60 60)">
          <path d="M60 7v-13M41 12l-8-11M79 12l8-11" strokeWidth="7" stroke="#f6a700" />
          <rect x="43" y="44" width="34" height="71" rx="9" fill="#ffad26" />
          <path d="M44 102h32" strokeWidth="5" />
          <path d="M50 90V68" strokeWidth="4" stroke="white" />
          <path d="M31 28h58v9L75 58H45L31 37Z" fill="#3d5c88" />
          <rect x="27" y="18" width="66" height="19" rx="6" fill="#ffcd3b" />
          <path d="M36 25h45" stroke="white" strokeWidth="4" />
          <circle cx="62" cy="73" r="7" fill="#f3494c" strokeWidth="4" />
        </g>
      );
    case "scope":
      return (
        <g transform="rotate(-10 60 60)">
          <path d="M37 62v12c0 45 55 42 55 0V55" strokeWidth="15" />
          <path d="M37 62v12c0 45 55 42 55 0V55" strokeWidth="7" stroke="#17c5a1" />
          <path d="M26 17Q11 13 12 30c0 44 50 44 50 0q1-17-14-13" strokeWidth="11" />
          <path d="M26 17Q11 13 12 30c0 44 50 44 50 0q1-17-14-13" strokeWidth="4" stroke="#96bcd4" />
          <path d="M12 34c0 40 50 40 50 0" strokeWidth="13" />
          <path d="M12 34c0 40 50 40 50 0" strokeWidth="6" stroke="#17c5a1" />
          <rect x="20" y="8" width="12" height="19" rx="5" fill="#00b096" strokeWidth="4" />
          <rect x="43" y="8" width="12" height="19" rx="5" fill="#00b096" strokeWidth="4" />
          <circle cx="92" cy="55" r="18" fill="#fff" />
          <circle cx="92" cy="55" r="10" fill="#90d1df" strokeWidth="3" />
        </g>
      );
    case "list":
      return (
        <g transform="rotate(11 60 60)">
          <rect x="20" y="17" width="80" height="92" rx="10" fill="#9565eb" />
          <rect x="29" y="26" width="62" height="74" rx="5" fill="white" strokeWidth="3" />
          <path d="M42 15h10a8 8 0 0116 0h10v16H42Z" fill="#ffd645" />
          {[48, 67, 86].map(y => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path d="M39-1l5 5 8-10" stroke="#05976d" />
              <path d="M62 0h18" stroke="#5c70a2" />
            </g>
          ))}
        </g>
      );
  }
}

export function GearArt({ id, className }: { id: Gear["id"]; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className} fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <Equipment id={id} />
    </svg>
  );
}

export function RigArt({ packed = [], className, itemClass }: {
  packed?: Gear[];
  className?: string;
  itemClass?: string;
}) {
  return (
    <svg viewBox="0 0 438 220" aria-hidden="true" className={className} fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="219" cy="201" rx="213" ry="11" fill={ink} stroke="none" opacity=".28" />
      <path d="M70 174h320" strokeWidth="29" />
      <rect x="10" y="11" width="244" height="168" rx="12" fill="#263b56" />
      <path d="M10 95h244v85H10Z" fill="#f4fa38" />
      <rect x="20" y="36" width="224" height="116" rx="10" fill={ink} strokeWidth="3" />
      {Array.from({ length: 6 }, (_, index) => {
        const item = packed[index];
        return (
          <g key={index} transform={`translate(${24 + 73 * (index % 3)} ${39 + 56 * Math.floor(index / 3)})`}>
            <rect width="70" height="54" rx="7" strokeWidth="2" fill={item ? "#ceffe2" : "#55748d"} />
            {item
              ? <g transform="translate(8) scale(.45)"><g className={itemClass}><Equipment id={item.id} /></g></g>
              : <path d="M27 27h16M35 19v16" stroke="#b5d9e9" strokeWidth="4" />}
          </g>
        );
      })}
      <path d="M254 180V47h68q16 0 25 14l24 39 36 8q11 2 11 17v55Z" fill="#273d58" />
      <path d="M254 116h164v64H254Z" fill="#f4fa38" />
      <path d="M270 60h49q11 0 18 11l17 30h-84Z" fill="#65cdff" />
      <path d="M279 94l22-27h10l-22 27Zm18 0 22-27h6l-22 27Z" stroke="none" fill="#e0fafc" />
      <rect x="348" y="84" width="14" height="25" rx="4" fill="#b6c4db" strokeWidth="4" />
      <rect x="394" y="122" width="24" height="17" rx="5" fill="#ffba3d" strokeWidth="4" />
      <path d="M401 127h7" stroke="white" strokeWidth="4" />
      <rect x="262" y="37" width="57" height="12" rx="4" fill="#2b9cfe" />
      <path d="M266 43h24" stroke="#ff5555" strokeWidth="7" />
      {[23, 203].map(x => (
        <g key={x} strokeWidth="3">
          <rect x={x} y="17" width="19" height="12" rx="4" fill="#ff5555" />
          <rect x={x+20} y="17" width="19" height="12" rx="4" fill="#2b9cfe" />
        </g>
      ))}
      <text x="132" y="29" textAnchor="middle" fontSize="14" fontWeight="900" letterSpacing="1" stroke="none" fill="#fff">MILLSTADT EMS</text>
      <text x="297" y="150" textAnchor="middle" fontSize="21" fontWeight="900" stroke="none" fill={ink}>3935</text>
      <path d="M280 111h-10" stroke="#a3badd" />
      <path d="M28 169h197m37 0h146" stroke="#f8bd21" strokeWidth="9" />
      <rect x="5" y="169" width="44" height="16" rx="4" fill="#a2b8d4" />
      <rect x="396" y="162" width="33" height="19" rx="5" fill="#a2b8d4" />
      {[91, 357].map(x => (
        <g key={x} transform={`translate(${x} 175)`}>
          <circle r="32" fill={ink} />
          <circle r="19" fill="#edfbff" stroke="#89a5c7" />
          <circle r="8" fill="#546888" strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
}
