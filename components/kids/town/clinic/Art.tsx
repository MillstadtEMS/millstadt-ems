import s from "./Clinic.module.css";

const ink = "#122957";
const gold = "#ffce36";
const pink = "#ff6789";
const aqua = "#40e5c1";

export type Role = "Medic" | "Nurse" | "Doctor" | "Sam";
export const feelings = ["Worried", "Sad", "Curious", "Happy", "Angry"];
export const brows = ["raised in the middle", "teary eyes", "one brow up", "closed smiles", "slanting down"];
export const smiles = ["wavy", "frown", "round", "smile", "straight"];

// These are cartoon expressions to copy, never a test of how a real person feels.
function Features({ eyes, mouth }: { eyes: number; mouth: number }) {
  return (
    <g stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" fill="none">
      {[0,1].map(side => (
        <g key={side} transform={`translate(${side ? 76 : 44} 57) scale(${side ? -1 : 1} 1)`}>
          {eyes === 3 ? <path d="M-7 1Q0 -10 7 1" strokeWidth="4"/> : <>
            <ellipse rx="4" ry="6" fill={ink} stroke="none"/>
            <circle cx="-1" cy="-2" r="1.2" stroke="none" fill="white"/>
          </>}
          {eyes === 0 && <path d="M-8 -8Q2 -9 7 -16"/>}
          {eyes === 1 && <>
            <path d="M-8 -9Q3 -9 6 -13"/>
            <path d="M-7 2Q-17 15 -8 15Q0 15 -7 2Z" fill="#6ed9ff" strokeWidth="2"/>
          </>}
          {eyes === 2 && <path d={side ? "M-7 -11Q1 -21 7 -13" : "M-5 -9H6"}/>}
          {eyes === 4 && <path d="M-9 -16L6 -8" strokeWidth="4"/>}
        </g>
      ))}
      {mouth === 0 && <path d="M48 75Q52 67 58 73T71 71"/>}
      {mouth === 1 && <path d="M50 76Q60 64 70 76"/>}
      {mouth === 2 && <ellipse cx="60" cy="73" rx="5" ry="6" fill={pink}/>}
      {mouth === 3 && <path d="M48 69Q60 76 72 69Q70 80 60 80T48 69Z" fill={pink}/>}
      {mouth === 4 && <path d="M51 74H69" strokeWidth="4"/>}
    </g>
  );
}

export function Portrait({ role = "Sam", eyes = 3, mouth = eyes }: { role?: Role; eyes?: number; mouth?: number }) {
  const sam = role === "Sam";
  const hair = role === "Nurse" ? "#6c3935" : sam ? "#58362b" : "#293353";
  const skin = role === "Medic" ? "#c17c50" : role === "Nurse" ? "#ffc695" : role === "Doctor" ? "#b5734d" : "#ecac71";
  const shirt = sam ? gold : role === "Nurse" ? aqua : role === "Doctor" ? "white" : "#235694";
  return (
    <svg className={s.portrait} viewBox="0 0 120 120" aria-hidden strokeWidth="3.6" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="60" cy="61" r="56" fill={sam ? "#b8efff" : "#ffdf7f"} stroke="none"/>
      {role === "Nurse" && <circle cx="91" cy="21" r="17" fill={hair}/>}
      <path d="M20 111Q26 83 60 83T100 111Q60 124 20 111Z" fill={shirt}/>
      <path d="M44 81V91Q60 116 76 91V81" fill={skin}/>
      <path fill={hair} d={sam
        ? "M19 62Q6 53 15 40Q9 21 29 23Q33 6 48 12Q60 -1 72 11Q90 2 95 25Q114 22 105 43Q116 55 98 66Z"
        : "M18 58Q8 11 49 10Q103 0 103 59Z"}/>
      <path fill={skin} d="M24 48Q12 45 15 59Q16 67 26 66C34 100 86 100 94 66Q104 66 105 56Q106 45 96 48L94 33Q80 39 69 23Q56 40 25 37Z"/>
      <path d="M31 66h6m46 0h6" stroke="#f58277" strokeWidth="5"/>
      <Features eyes={eyes} mouth={mouth}/>
      {role === "Medic" && <>
        <path d="M21 34Q17 5 60 5T99 34Z" fill="#2866c1"/>
        <rect x="16" y="29" width="88" height="8" rx="4" fill="#81ceff"/>
        <path d="M60 11v12m-5 -9 10 6m0 -6 -10 6" stroke="white" strokeWidth="3"/>
        <path d="M30 100h13M77 100h13" stroke={gold} strokeWidth="6"/>
      </>}
      {role === "Nurse" && <>
        <rect x="72" y="95" width="15" height="15" rx="3" fill="white"/>
        <path d="M76 101h7M76 105h4" strokeWidth="1.6"/>
      </>}
      {role === "Doctor" && <>
        <path d="M38 88C23 105 40 116 48 103M80 88Q89 98 81 108" fill="none"/>
        <circle cx="81" cy="108" r="6" fill="#65bbff"/>
        <path d="M30 51H55Q58 70 44 70T30 51ZM65 51H90Q90 70 76 70T65 51ZM55 54H65" fill="none" strokeWidth="2.5"/>
      </>}
    </svg>
  );
}

export const toys = ["Ball", "Book", "Blanket", "Headphones", "Toy ambulance", "Crayons"] as const;
export type Toy = (typeof toys)[number] | "Teddy";

export function ToyArt({ toy }: { toy: Toy }) {
  return (
    <svg className={s.toy} viewBox="0 0 100 100" aria-hidden stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {toy === "Ball" && <g transform="rotate(-25 50 50)">
        <circle cx="50" cy="50" r="40" fill="#ffca36"/>
        <path d="M50 10A40 40 0 0 1 90 50Q66 62 50 50T50 10Z" fill={aqua}/>
        <path d="M50 90A40 40 0 0 1 10 50Q34 38 50 50T50 90Z" fill={pink}/>
        <circle cx="50" cy="50" r="8" fill="white"/>
        <path d="M25 31Q30 24 37 23" stroke="white" strokeWidth="5"/>
      </g>}
      {toy === "Teddy" && <g fill="#bc7842">
        <ellipse cx="50" cy="69" rx="27" ry="24"/>
        <ellipse cx="50" cy="72" rx="16" ry="17" fill="#ffda9c" stroke="none"/>
        <circle cx="25" cy="81" r="12"/><circle cx="75" cy="81" r="12"/>
        <circle cx="22" cy="21" r="15"/><circle cx="78" cy="21" r="15"/>
        <circle cx="22" cy="21" r="7" fill="#ffb78a" stroke="none"/><circle cx="78" cy="21" r="7" fill="#ffb78a" stroke="none"/>
        <ellipse cx="50" cy="36" rx="34" ry="28" fill="#e5a963"/>
        <path d="M36 32v3m28 -3v3" strokeWidth="7"/>
        <ellipse cx="50" cy="46" rx="16" ry="13" fill="#fff5da" stroke="none"/>
        <path d="M44 41h12l-6 5Z" fill={ink}/><path d="M44 51q6 5 12 0" fill="none" strokeWidth="2.5"/>
        <path d="M50 65L33 59V74L50 68L67 74V59Z" fill={pink}/><circle cx="50" cy="66" r="5" fill={gold} strokeWidth="2"/>
      </g>}
      {toy === "Book" && <g transform="rotate(-10 50 50)">
        <rect x="18" y="13" width="63" height="76" rx="7" fill="#ec5344"/>
        <rect x="23" y="69" width="56" height="14" rx="5" fill="white"/>
        <path d="M18 77V19Q18 10 28 10H83V70H28Q18 70 18 77Z" fill="#ff7557"/>
        <path d="M30 14V65" stroke="#fff" strokeWidth="3"/>
        <path d="M56 22L61 33L74 34L64 43L67 56L56 49L44 56L47 43L38 34L51 33Z" fill={gold}/>
      </g>}
      {toy === "Blanket" && <g transform="rotate(9 50 50)">
        <rect x="9" y="50" width="82" height="32" rx="12" fill="#3e91d9"/>
        <rect x="9" y="40" width="82" height="23" rx="10" fill="#6edeff"/>
        <rect x="9" y="19" width="82" height="26" rx="10" fill="#9ae8ff"/>
        {[25,44,63,81].map(x => <path key={x} d={`M${x} 46V68`} stroke="#fff" strokeWidth="6"/>)}
        <path d="M26 27L37 36L48 27L59 36L70 27" stroke="#3e91d9" fill="none"/>
      </g>}
      {toy === "Headphones" && <>
        <path d="M13 69V48A37 37 0 0 1 87 48V69" fill="none" strokeWidth="14"/>
        <path d="M13 69V48A37 37 0 0 1 87 48V69" fill="none" stroke="#976aff" strokeWidth="7"/>
        <rect x="7" y="51" width="24" height="31" rx="9" fill="#b894ff"/>
        <rect x="69" y="51" width="24" height="31" rx="9" fill="#b894ff"/>
        <rect x="23" y="46" width="14" height="41" rx="6" fill={pink}/>
        <rect x="63" y="46" width="14" height="41" rx="6" fill={pink}/>
      </>}
      {toy === "Toy ambulance" && <>
        <path d="M8 74V22H64V38H79L94 55V74Z" fill="#245085"/>
        <path d="M67 43H77L87 54H67Z" fill="#bcf6ff" strokeWidth="2"/>
        <path d="M11 62H91V70H11Z" fill={gold} stroke="none"/>
        <path d="M35 31V53M25 36L45 48M45 36L25 48" stroke="#fff" strokeWidth="6"/>
        <circle cx="27" cy="74" r="10" fill="#dee9ee"/><circle cx="76" cy="74" r="10" fill="#dee9ee"/>
        <rect x="14" y="13" width="15" height="9" rx="3" fill="#ff604d"/><rect x="45" y="13" width="15" height="9" rx="3" fill="#75dbff"/>
      </>}
      {toy === "Crayons" && [pink, gold, aqua].map((color, i) => (
        <g key={color} transform={`rotate(${i*22-22} 50 126) translate(0 ${i===1?0:10})`} fill={color}>
          <rect x="39" y="26" width="22" height="56" rx="4"/>
          <path d="M39 26L50 8L61 26Z"/>
          <path d="M40 36H60M40 68H60" strokeWidth="6"/>
        </g>
      ))}
    </svg>
  );
}
