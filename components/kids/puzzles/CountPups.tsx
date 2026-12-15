import s from "./Count.module.css";

const navy = "#122957";
const fur = ["#ffa43b", "#f7ce90", "#fff9ec"];
const ears = ["#d26b2a", "#8a4a32", "#3a4669"];
const collars = ["#3979ee", "#ec476d", "#27c5a0"];

export function Biscuit({ used = false }: { used?: boolean }) {
  return (
    <svg viewBox="0 0 48 30" aria-hidden className={s.biscuit} strokeWidth="2.8" strokeLinejoin="round"
      stroke={used ? "#cfab73" : navy} fill={used ? "#f8dead" : "#f8a74c"}>
      <path d="M13 8Q10 -1 4 4Q-2 9 6 15Q-2 22 5 26Q12 30 14 22H34Q37 31 44 26Q50 19 42 15Q49 9 44 4Q37 -1 34 8Z"/>
      {!used && <>
        <path d="M6 8Q9 4 11 11H31" strokeWidth="3" fill="none" strokeLinecap="round" stroke="#ffe0a2"/>
        <path d="M16 16h1m6 0h1m6 0h1" stroke="#a0552b" strokeWidth="3" strokeLinecap="round" />
      </>}
    </svg>
  );
}

export function Puppy({ id, happy }: { id: number; happy: boolean }) {
  const corgi = id === 0;
  return (
    <svg viewBox="0 0 156 140" aria-hidden className={s.puppy} fill={fur[id]} stroke={navy} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      {/* Patch's upright ears, a floppy spaniel and a spotted pup. */}
      {[-1, 1].map(sign => (
        <g key={sign} transform={`translate(78 0) scale(${sign} 1)`}>
          {corgi ? <>
            <path d="M17 32C28 16 54 -2 62 5S71 50 50 68Z"/>
            <path d="M29 36Q52 5 56 19Q62 40 49 52Z" fill="#f29486" stroke="#a54c33" strokeWidth="3"/>
          </> : (
            <path fill={id === 2 && sign < 0 ? "#dae5f3" : ears[id]}
              d="M35 33Q60 11 69 49Q79 86 64 92Q51 97 43 77Z"/>
          )}
        </g>
      ))}
      <path d="M37 137Q39 92 78 95Q117 92 119 137Z" />
      <rect x="42" y="102" width="72" height="23" rx="11" fill={collars[id]}/>
      <circle cx="78" cy="122" r="15" fill="#ffda3d" strokeWidth="3"/>
      <path d="M78 114v16m-7 -12 14 8m0 -8 -14 8" strokeWidth="3"/>
      <path d="M20 79Q21 23 78 23T136 79C140 124 16 124 20 79Z" />
      {corgi && <path d="M72 25Q81 37 70 57L58 82H93Q80 58 83 25Z" fill="#fff5db" stroke="none" />}
      {id === 2 && <>
        <path d="M33 58C53 24 78 51 65 74S25 83 33 58Z" fill="#3a4669" stroke="none" />
        <circle cx="96" cy="36" r="7" fill={navy} stroke="none"/>
        <circle cx="112" cy="44" r="4" fill={navy} stroke="none"/>
      </>}
      <path d="M30 88Q49 85 67 70Q78 64 89 70Q108 85 126 88Q126 109 78 109T30 88Z" fill="#fff7e7" stroke="none"/>
      {[52,104].map(x => (
        <g key={x} transform={`translate(${x} 61)`}>
          {happy ? <path d="M-10 4Q0 -11 10 4" fill="none" stroke={x === 52 && id === 2 ? "white" : navy} strokeWidth="6" /> : <>
            <ellipse rx="10" ry="13" fill="white" strokeWidth="3"/>
            <ellipse rx="7" ry="10" cy="2" fill={navy} stroke="none" />
            <circle cx="2" cy="-2" r="3" fill="white" stroke="none"/>
          </>}
        </g>
      ))}
      <path d="M40 80h7m62 0h7" stroke="#fa9480" strokeWidth="7"/>
      <path d="M66 77Q63 70 78 70T90 77Q78 95 66 77Z" fill={navy}/>
      <path d="M71 74h5" strokeWidth="3" stroke="#8796b5"/>
      {happy && <path d="M66 91Q67 118 78 118T90 91Z" fill="#ff7588"/>}
      <path d="M59 87Q68 98 78 85Q88 98 97 87" fill="none" />
      {[-1, 1].map(sign => (
        <g key={sign} transform={`translate(78 0) scale(${sign} 1)`} fill="#fff7e7">
          <path d="M25 131Q23 115 42 115T59 131Q59 138 42 138T25 131Z"/>
          <path d="M37 131v6M48 131v6" strokeWidth="2.5"/>
        </g>
      ))}
    </svg>
  );
}
