// Tiny picture clues let younger players choose a mission before they can read.
const ink = "#122957", sun = "#ffd333", coral = "#ff6559", blue = "#5fcdfa", mint = "#50dcaa";
const twinkle = <path d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z" fill={sun} strokeWidth="2" />;
const smile = <g fill={ink}>
  <circle cx="-9" cy="-2" r="1.6" /><circle cx="9" cy="-2" r="1.6" />
  <path d="M-4 2q4 6 8 0" fill="none" />
</g>;
const wheel = <g><circle r="9" fill={ink} /><circle r="4" fill="white" /></g>;

function Drawing({ id }: { id: number }) {
  switch (id) {
    case 1: case 8: case 23: return <g>
      <path d="M12 65V46l13-16h24V19h38v46Z" fill={id === 1 ? "#ffef3b" : coral} />
      <path d="M13 46l12-16h24v16Z" fill={blue} />
      <path d="M35 30v16M49 46v19M39 51h4" />
      {id === 1 ? <><path d="M49 20h38v25H49Z" fill={ink} /><path d="M68 25v15m-7-12 14 9m-14 0 14-9" stroke={sun} /></> :
        <><path d="M49 30h21l15 16H49z" fill={blue} /><path d="M51 32l14 14" strokeWidth="5" /></>}
      <g transform="translate(29 65)">{wheel}</g><g transform="translate(71 65)">{wheel}</g>
    </g>;
    case 2: case 5: case 14: return <g transform="rotate(11 50 50)">
      <rect x="25" y="10" width="50" height="77" rx="10" fill={id === 5 ? coral : mint} />
      <rect x="31" y="20" width="38" height="51" rx="5" />
      <path d="M44 15h12" /><circle cx="50" cy="79" r="3" />
      {id === 5 ? <path d="M41 45a4 4 0 1 0-8 0 4 4 0 1 0 8 0v2l-5 8m11-11 5-4v15m5-11 5-4v15" fill="none" /> :
        <g transform="translate(50 46) scale(1.25)">{smile}</g>}
    </g>;
    case 3: case 17: return <g fill="#dc924e">
      <circle cx="27" cy="28" r="14" /><circle cx="73" cy="28" r="14" />
      <ellipse cx="50" cy="51" rx="34" ry="31" />
      <ellipse cx="50" cy="61" rx="17" ry="13" fill="#fff4c9" />
      <g transform="translate(50 54) scale(1.5)">{smile}</g>
      <path d="M45 55q5-4 10 0l-5 4Z" fill={ink} />
      <g transform="translate(62 31) rotate(28)"><rect x="-13" y="-5" width="26" height="10" rx="4" fill="#ffe5ae" /><path d="M-3-4v8M3-4v8" /></g>
    </g>;
    case 4: case 20: return <g>
      <path d="M20 39h60v40H20z" fill={sun} />
      <path d="M10 37l40-27 40 27-6 9-34-23-34 23Z" fill={coral} />
      <path d="M30 54h16v25H30zM56 50h16v16H56z" fill={blue} />
      <path d="M64 50v16m-8-8h16" />
    </g>;
    case 6: return <g transform="rotate(-12 50 50)">
      <rect x="14" y="38" width="69" height="39" rx="17" fill={blue} />
      <path d="M25 48q4-5 13-5" stroke="white" />
      <g transform="translate(49 57) scale(1.3)">{smile}</g>
      <circle cx="37" cy="23" r="9" /><circle cx="58" cy="21" r="6" /><circle cx="74" cy="31" r="5" />
    </g>;
    case 7: case 16: return <g>
      <path d="M27 50l21 29h13l9-30M48 79l10-27" fill="none" strokeWidth="6" />
      <path d="M13 51C15 3 76 2 82 43l8 7-58 5-4 9-11-1Z" fill={coral} />
      <path d="M17 40l62-5 3 8-68 5Z" fill={sun} />
      <path d="M29 30l8-3m9-1 8-1" strokeWidth="5" />
    </g>;
    case 9: return <g>
      <rect x="30" y="8" width="40" height="78" rx="9" fill={ink} />
      <circle cx="50" cy="25" r="10" fill={coral} /><circle cx="50" cy="47" r="10" fill={sun} /><circle cx="50" cy="69" r="10" fill={mint} />
    </g>;
    case 10: case 18: return <g>
      <path d="M32 42V28a18 18 0 1 1 36 0v14H57V28a7 7 0 1 0-14 0v14Z" />
      <rect x="21" y="37" width="58" height="43" rx="9" fill={sun} />
      <circle cx="50" cy="55" r="6" fill={ink} /><path d="M50 59v8" strokeWidth="6" />
    </g>;
    case 11: return <g>
      <path d="M50 45v42m0-7Q25 83 26 66q19-3 24 14Q55 59 75 62 72 81 50 80" fill={mint} />
      {[0,60,120,180,240,300].map(angle => <circle key={angle} cx="50" cy="20" r="13" fill={coral} transform={`rotate(${angle} 50 40)`} />)}
      <circle cx="50" cy="40" r="17" fill={sun} /><g transform="translate(50 40)">{smile}</g>
    </g>;
    case 12: case 13: case 15: return <g>
      <rect x="33" y="15" width="34" height="22" rx="6" fill={sun} />
      <rect x="12" y="27" width="76" height="52" rx="10" fill={id === 15 ? "#3486ec" : coral} />
      <path d="M14 51h72M23 28v7h8v-7m38 0v7h8v-7" fill={sun} />
      <circle cx="50" cy="53" r="19" />
      {id === 15 ? <path d="M52 39l-12 16h8v11l12-16h-8Z" fill={sun} /> :
        <path d="M50 43v20M40 53h20" stroke="#13815e" strokeWidth="7" />}
    </g>;
    case 19: return <g>
      <path d="M51 84V55" strokeWidth="9" />
      <path d="M52 10q22 1 21 23c27 8 17 43-10 34q-10 13-26 0C8 77 3 39 28 33Q27 10 52 10Z" fill={mint} />
      <g transform="translate(50 48) scale(1.24)">{smile}</g>
    </g>;
    case 21: return <g>
      <path d="M29 57C0 55 8 21 29 25Q45-4 67 21c27-3 31 37 2 36Z" />
      <path d="M49 35L32 66h15l-4 21 26-36H54l6-16Z" fill={sun} />
    </g>;
    case 22: return <g>
      {Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i*45} 50 48)`} d="M50 23V11m-4 0h8" strokeWidth="5" />)}
      <circle cx="50" cy="48" r="28" fill={mint} />
      <circle cx="40" cy="32" r="4" /><circle cx="63" cy="64" r="3" /><g transform="translate(50 49) scale(1.3)">{smile}</g>
    </g>;
    default: return <g>
      <path d="M25 17C1 66 78 68 53 17M39 54C39 94 78 88 78 49" fill="none" strokeWidth="8" />
      <circle cx="78" cy="38" r="12" fill={coral} /><circle cx="78" cy="38" r="5" />
      <circle cx="26" cy="17" r="6" fill={blue} /><circle cx="52" cy="17" r="6" fill={blue} />
    </g>;
  }
}

export default function MissionArt({ id }: { id: number }) {
  return <svg viewBox="0 0 100 96" fill="white" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    <g transform={`rotate(${id % 2 ? -7 : 7} 50 48)`}><Drawing id={id} /></g>
    <g transform="translate(12 17)">{twinkle}</g>
    <g transform="translate(87 80) scale(.8)">{twinkle}</g>
  </svg>;
}
