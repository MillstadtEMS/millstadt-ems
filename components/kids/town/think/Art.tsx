import { Flower2, Heart, Star, Zap } from "lucide-react";
import { gear, type Gear } from "@/lib/kids/gear";
import { extras } from "./levels";
import { GearArt } from "../../GearArt";

const ink = "#122957";
export const symbols = ["heart", "star", "bolt", "flower"] as const;
export const shapes = ["circle", "shield", "hexagon"] as const;
const fills = ["#ff6783", "#ffdf42", "#72ddfd", "#9be886"];
export function Sign({ id }: { id: number }) {
  const Icon = [Heart, Star, Zap, Flower2][id];
  return <Icon fill={fills[id]} stroke={ink} aria-hidden />;
}

export function Bag({ picture, number, byPicture }: { picture: number; number: number; byPicture: boolean }) {
  return (
    <svg viewBox="0 0 190 134" fill="none" stroke={ink} strokeWidth="4" strokeLinejoin="round" aria-hidden>
      <path d="M68 32V14Q68 7 75 7H115Q122 7 122 14V32" strokeWidth="12"/>
      <rect x="3" y="56" width="184" height="65" rx="14" fill="#2188c5"/>
      <rect x="14" y="24" width="162" height="105" rx="21" fill="#47cdf6"/>
      <path d="M16 86H174V101H16Z" fill="#ffef74"/>
      <path d="M32 40H158M148 40V51" strokeLinecap="round"/>
      <rect x="27" y="54" width="65" height="65" rx="14" fill="white" stroke={byPicture ? "#03704b" : ink} strokeWidth={byPicture ? 7 : 3}/>
      <g transform="translate(36 63) scale(1.97)"><Sign id={picture}/></g>
      <rect x="98" y="54" width="65" height="65" rx="14" fill="white" stroke={!byPicture ? "#03704b" : ink} strokeWidth={!byPicture ? 7 : 3}/>
      <text x="131" y="104" textAnchor="middle" fontWeight="1000" fontSize="49" stroke="none" fill={ink}>{number}</text>
    </svg>
  );
}

export function Patch({ shape, icon }: { shape: number; icon?: number }) {
  const outline = [
    "M60 6a54 54 0 1 0 0 108a54 54 0 1 0 0-108Z",
    "M60 6Q80 16 110 16V51Q110 92 60 115Q10 92 10 51V16Q40 16 60 6Z",
    "M33 8H87L116 60L87 112H33L4 60Z",
  ][shape];
  return (
    <svg aria-hidden viewBox="0 0 120 120" stroke={ink} strokeWidth="5" strokeLinejoin="round">
      <path d={outline} fill={icon === undefined ? "white" : "#375898"}/>
      <path d={outline} transform="translate(7.2 7.2) scale(.88)" stroke={icon === undefined ? ink : "#ffe581"} strokeWidth="4" strokeDasharray="5 4" fill="none"/>
      {icon !== undefined && <>
        <circle cx="60" cy="58" r="33" strokeWidth="2" fill="white"/>
        <g transform="translate(32 30) scale(2.333)"><Sign id={icon}/></g>
      </>}
    </svg>
  );
}

export function MiniRig({ dir }: { dir: number }) {
  return (
    <svg viewBox="0 0 166 166" aria-hidden stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <g transform={`rotate(${dir * 45} 83 83)`}>
        <path d="M72 35V22H59L83 3L107 22H94V35Z" fill="#ffc532"/>
        <rect x="49" y="50" width="68" height="21" rx="8" fill={ink}/>
        <rect x="46" y="113" width="74" height="21" rx="8" fill={ink}/>
        <rect x="55" y="38" width="56" height="66" rx="12" fill="#f4fb40"/>
        <path d="M65 42H73M93 42H101" stroke="#fff" strokeWidth="4"/>
        <rect x="60" y="51" width="46" height="19" rx="4" fill="#7edfff"/>
        <path d="M67 63L74 55M73 65L81 56" stroke="white"/>
        <rect x="51" y="71" width="64" height="79" rx="6" fill="#33426b"/>
        <rect x="55" y="77" width="56" height="63" rx="4" fill="#f4fb40"/>
        {[0,1,2,3].map(i=><rect key={i} x={56+i*14} y="72" width="12" height="8" rx="2" strokeWidth="1" fill={i%2 ? "#50bbff" : "#ff514f"}/>)}
        <path d="M83 91V126M68 99L98 118M68 118L98 99" stroke="#1866c2" strokeWidth="9"/>
        <path d="M59 145H68M98 145H107" stroke="#ff6e64"/>
      </g>
    </svg>
  );
}

export function CrewFace({ id }: { id: number }) {
  const skin = ["#995c3e", "#ffbe85", "#d88c63", "#ffddb5"][id];
  const shirt = ["#27d6c6", "#ffc53b", "#fff", "#3e68b4"][id];
  const hair = ["#332338", "#994722", "#423338", "#e29446"][id];
  return (
    <svg viewBox="0 0 110 118" aria-hidden stroke={ink} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" fill={skin}>
      <path d="M8 114V103Q8 86 36 83H74Q102 86 102 103V114Z" fill={shirt}/>
      <path d="M42 83L55 100L68 83" fill="#ffe7a2"/>
      <circle cx="55" cy="52" r="38" fill={hair}/>
      <circle cx="20" cy="61" r="8"/><circle cx="90" cy="61" r="8"/>
      <rect x="21" y="27" width="68" height="63" rx="29"/>
      <path d="M20 55Q15 17 51 15Q92 13 90 54Q69 43 62 31Q51 46 20 55Z" fill={hair}/>
      <circle cx="42" cy="59" r="2.7" fill={ink}/><circle cx="68" cy="59" r="2.7" fill={ink}/>
      <path d="M47 72Q55 80 63 72" fill="none"/>
      {id===0 && <>
        <path d="M15 40Q10 4 55 5Q101 4 96 40Q56 27 15 40Z" fill="#31d4cc"/>
        <path d="M29 88Q37 105 28 107M81 88Q74 98 80 101" fill="none"/>
        <circle cx="81" cy="104" r="5" fill="#e6ecff"/>
      </>}
      {id===1 && <>
        <path d="M13 37Q14 8 55 6Q96 8 97 37L105 41Q106 49 55 45Q5 49 5 41Z" fill="#ff5f58"/>
        <path d="M43 15H67V30L55 37L43 30Z" fill="#ffd442"/>
        <path d="M13 106H97" stroke="#fff9c8" strokeWidth="8"/>
      </>}
      {id===2 && <>
        <circle cx="42" cy="59" r="11" fill="none"/><circle cx="68" cy="59" r="11" fill="none"/>
        <path d="M28 91Q27 110 36 111M82 91Q80 99 84 103M53 59H57" fill="none"/>
        <circle cx="84" cy="105" r="5" fill="#4cdef8"/>
      </>}
      {id===3 && <>
        <path d="M14 31L7 17L55 5L103 17L96 31Z" fill="#436494"/>
        <path d="M14 31H96Q89 52 14 38Z" fill="#274679"/>
        <path d="M48 14H62V23L55 28L48 23ZM73 95H87V104L80 109L73 104Z" fill="#ffdc67" strokeWidth="2"/>
      </>}
    </svg>
  );
}

export function nameOf(id: number) {
  return (gear[id] as Gear | undefined)?.name.toLowerCase() ?? extras[id - gear.length];
}

export function Supply({ id }: { id: number }) {
  if (id < gear.length) return <GearArt id={gear[id].id}/>;
  return (
    <svg viewBox="0 0 120 120" aria-hidden stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      {[
        <g key="water"><rect x="41" y="8" width="38" height="24" rx="5" fill="#0d83c0"/><path d="M43 29H77Q92 41 92 62V99Q92 113 77 113H43Q28 113 28 99V62Q28 41 43 29Z" fill="#55d3ff"/><path d="M30 58H90V88H30Z" fill="#fff"/></g>,
        <g key="pen" transform="rotate(32 60 60)"><rect x="47" y="9" width="26" height="82" rx="9" fill="#dc75ee"/><path d="M47 90H73L60 112Z" fill="#aaaaef"/><path d="M42 22H78V50" fill="none"/></g>,
        <g key="clock"><circle cx="60" cy="60" r="51" fill="#ffdc73"/><circle cx="60" cy="60" r="42" fill="white"/><path d="M60 29V60L81 71" fill="none"/></g>,
        <g key="bell"><circle cx="60" cy="94" r="15" fill="#ffab31"/><path d="M42 24Q60 4 78 24Q91 31 91 70L106 91H14L29 70Q29 31 42 24Z" fill="#ffe02e"/></g>,
      ][id - gear.length]}
    </svg>
  );
}
