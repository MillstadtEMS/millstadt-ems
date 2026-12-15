import { GearArt } from "../../GearArt";
import Pet from "../../puzzles/OddPets";
import { Sticker } from "../../puzzles/ParadeArt";

const navy = "#122957", red = "#ff535d", gold = "#ffce38", blue = "#62d6ff", mint = "#5ae2ba";
const ems = <path d="M0-10V10M-9-5 9 5M-9 5 9-5" stroke="white" strokeWidth="5" />;

function Helper({ who }: {who: string}) {
  const skin = who === "nurse" ? "#b66c4c" : who === "medic" ? "#edac74" : "#f8c593";
  const uniform = who === "nurse" ? mint : who === "doctor" ? "white" : "#2863bf";
  return <>
    <path d="M10 96Q10 63 50 63T90 96Z" fill={uniform} />
    <circle cx="50" cy="27" r="24" fill="#5e3941" />
    <path d="M21 37q-15 1-8 14l10 3C23 86 77 86 77 54l10-3q7-13-8-14Q76 14 50 13T21 37Z" fill={skin} />
    <path d="M19 41Q14 8 50 10T81 41Q59 38 49 24 38 39 19 41Z" fill="#593a42" />
    {who === "medic" && <>
      <path d="M18 29Q20 3 50 3T82 29Z" fill="#3265ad" />
      <rect x="14" y="24" width="72" height="9" rx="4" fill={gold} />
      <g transform="translate(50 15) scale(.66)">{ems}</g>
    </>}
    <path d="M36 49v1m28-1v1" strokeWidth="7" />
    <path d="M43 61q7 8 14 0" fill="none" />
    {who === "doctor" && <>
      <circle cx="36" cy="49" r="10" fill="none" /><circle cx="64" cy="49" r="10" fill="none" />
      <path d="M46 48h8" />
    </>}
    <path d="M27 75q0 18 18 5m25-4 4 11" fill="none" />
    <circle cx="74" cy="88" r="6" fill={blue} />
    <rect x="27" y="79" width="32" height="18" rx="3" fill={gold} strokeWidth="2" />
    <text x="43" y="92" fill={navy} stroke="none" fontSize="12" fontWeight="950" textAnchor="middle">{who === "nurse" ? "RN" : who === "medic" ? "EMS" : "MD"}</text>
  </>;
}

function Draw({ name }: {name: string}) {
  switch (name) {
    case "medic": case "doctor": case "nurse": return <Helper who={name} />;
    case "Patch": case "pup": case "cat":
      return <>
        <svg x="0" y="4" width="100" height="95"><Pet look={name === "cat" ? "cat" : "pup"} /></svg>
        <path d="M22 30Q28 5 50 5T78 30Z" fill="#2d64b9" />
        <rect x="19" y="26" width="62" height="8" rx="4" fill={gold} strokeWidth="3" />
        <g transform="translate(50 16) scale(.65)">{ems}</g>
      </>;
    case "duck": return <Pet look="duck" />;
    case "ambulance": return <Sticker toy="Ambulance" />;
    case "cone": return <Sticker toy="Cone" />;
    case "heart": return <Sticker toy="Heart" />;
    case "star": return <Sticker toy="Star" />;
    case "cot": case "bag": case "radio": case "gloves": return <GearArt id={name} />;
    case "backpack": return <GearArt id="bag" />;
    case "light": case "flashlight": return <GearArt id="light" />;
    case "flag": return <><path d="M20 90V10" strokeWidth="8"/><path d="M22 13Q40 3 58 13T93 13V62Q76 72 58 62T22 62Z" fill={red}/><circle cx="56" cy="37" r="12" fill={gold}/></>;
    case "hat": case "sunhat": return <g transform="rotate(9 50 50)">
      <path d="M19 64Q20 15 50 15T81 64Z" fill={name==="hat"?red:gold}/>
      <rect x="18" y="50" width="64" height="14" rx="5" fill={name==="hat"?gold:red}/>
      <ellipse cx="50" cy="68" rx="45" ry="12" fill={name==="hat"?red:gold}/>
    </g>;
    case "van": case "truck": return <>
      <path fill={name==="truck"?red:"#f2ed37"} d="M5 65V29q0-7 7-7h53l25 25q5 3 5 13v16H5Z" />
      <path d="M61 29v20h22L64 29Z" fill={blue}/>
      <path d="M6 54h51v13H6Z" fill={navy}/>
      <path d="M49 19v-8h13v8" fill={red}/>
      {name==="truck"?<path d="M10 30h40v13H10Zm9 0v13m10-13v13m10-13v13" fill="white"/>:<g transform="translate(32 38)" stroke="#135297"><circle r="15" fill="#135297" />{ems}</g>}
      {[23,77].map(x=><circle key={x} cx={x} cy="76" r="12" fill="#8faecd" strokeWidth="8" />)}
    </>;
    case "vest":return <><path d="M23 9h15l12 16L62 9h15q-5 26 13 31v50H10V40Q28 35 23 9Z" fill="#e5f64d"/><path d="M30 17V66m40-49V66M13 67h74" stroke="#ff872e" strokeWidth="10"/><path d="M50 25v62"/></>;
    case "nest": return <><ellipse cx="34" cy="41" rx="18" ry="25" fill="#dcf9ff"/><ellipse cx="65" cy="41" rx="18" ry="25" fill={blue}/><path d="M5 48Q52 58 95 48 90 89 50 89T5 48Z" fill="#ca8051"/><path d="M17 56l58 20m9-18L23 75m7-11 33 17" stroke="#804237"/></>;
    case "dot":return <circle cx="50" cy="50" r="33" fill="#9b71ed"/>;
    case "bell": return <g transform="rotate(12 50 50)"><circle cx="50" cy="79" r="12" fill="#e48639"/><circle cx="50" cy="17" r="10"/><path d="M24 47a26 26 0 0 1 52 0q0 13 14 25v6H10v-6q14-12 14-25Z" fill={gold}/><path d="M35 46q0-9 9-12" stroke="white"/></g>;
    case "shell":return <><path d="M36 83Q-9 44 14 34q-1-17 18-15 17-20 36 0 19-2 18 15 23 10-22 49Z" fill="#ff9cc7"/><path d="M14 34l25 42-7-57 18 57L68 19l-6 57 24-42" stroke="#c6456b" strokeWidth="3"/><ellipse cx="50" cy="83" rx="17" ry="8" fill="#ffd584"/></>;
    case "fan":return <><path d="M46 76v9H28v7h44v-7H54v-9" fill={blue}/><circle cx="50" cy="42" r="36" fill="#daf6ff"/>{[0,120,240].map(a=><path key={a} transform={`rotate(${a} 50 42)`} d="M50 42Q26 21 48 15T50 42Z" fill="#3286ee" strokeWidth="3"/>)}<circle cx="50" cy="42" r="8" fill={gold}/></>;
    case "kite":return <><path d="M45 70q-20 32 14 19t32 3" fill="none"/><path d="M46 6 10 36 46 78 82 36Z" fill="#b79aff"/><path d="M46 6V36H10ZM82 36H46V78Z" fill={gold}/></>;
    case "moon":return <path d="M60 8A43 43 0 1 0 92 64Q42 67 60 8Z" fill={gold}/>;
    case "mask":return <><ellipse cx="50" cy="48" rx="46" ry="22" fill="none"/><path d="M18 24q32-11 64 0v47q-32 15-64 0Z" fill={blue}/><path d="M28 34h44M28 48h44M28 62h44" stroke="white"/></>;
    case "sun":return <>{Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${45*i} 50 50)`} d="M50 5v10" stroke="#ff9824" strokeWidth="9"/>)}<circle cx="50" cy="50" r="27" fill={gold}/></>;
    case "sock":return <><path d="M38 21h40v47L44 89q-21 9-26-9-3-13 20-22Z" fill={mint}/><rect x="34" y="11" width="48" height="16" rx="5" fill={red}/><path d="M39 40h37" stroke="white" strokeWidth="8"/></>;
    case "pen":return <g transform="rotate(35 50 50)"><rect x="38" y="9" width="24" height="63" rx="5" fill="#367beb"/><path d="M38 70h24L50 94Z" fill={gold}/><path d="M39 15h-8v29" fill="none"/></g>;
    case "bandage": return <g transform="rotate(-33 50 50)"><rect x="3" y="32" width="94" height="36" rx="17" fill="#ffc689"/><rect x="33" y="28" width="34" height="44" rx="8" fill="#f8889d"/><path d="M15 46h8m-8 9h8m55-9h8m-8 9h8" stroke="#a25744" strokeWidth="3"/><path d="M50 43v14m-7-7h14" stroke="white"/></g>;
    case "kit":return <><rect x="35" y="18" width="30" height="20" rx="4" fill="white"/><rect x="6" y="30" width="88" height="56" rx="12" fill={red}/><circle cx="50" cy="58" r="21" fill={navy}/><g transform="translate(50 58) scale(1.35)">{ems}</g></>;
    case "wheelchair":return <><path d="M12 13h16l6 43h39l9 25h12M34 33h33v23" fill="none" strokeWidth="9"/><circle cx="35" cy="65" r="27" fill={blue}/><path d="M35 39v52M9 65h52M17 46l36 38m-36 0 36-38" strokeWidth="3"/><circle cx="35" cy="65" r="6"/><circle cx="81" cy="85" r="8" fill={gold}/></>;
    case "police":return <><path d="M50 7Q78 22 91 22 90 77 50 94 10 77 9 22 24 22 50 7Z" fill="#317edc"/><path d="M50 21l8 17 18 3-13 13 3 18-16-9-16 9 3-18-13-13 18-3Z" fill={gold}/></>;
    case "siren":return <><path d="M20 74V48a30 30 0 0 1 60 0v26" fill={red}/><rect x="11" y="70" width="78" height="18" rx="5" fill={navy}/><path d="M34 51v-6q0-6 7-11" stroke="white" fill="none"/><path d="M9 15l9 8M90 15l-9 8M50 4v5" stroke="#ff9824" strokeWidth="7"/></>;
  }
}

export function Pic({ name }: { name: string }) {
  return <svg aria-hidden="true" viewBox="0 0 100 100" stroke={navy} strokeWidth="4.4" fill="white" strokeLinecap="round" strokeLinejoin="round">
    <Draw name={name} />
  </svg>;
}
