export function Ambulance() {
  return (
    <svg viewBox="0 0 120 78" aria-hidden stroke="#142652" strokeWidth="4" strokeLinejoin="round">
      <path d="M4 13H69V23H89L100 42L114 47V63H4Z" fill="#ffe832" />
      <path d="M5 14H68V45H5Z" fill="#20314c" />
      <path d="M24 18V41M14 24L34 35M34 24L14 35" stroke="#fffbd8" strokeWidth="5" />
      <path d="M44 23H57V34H44ZM72 25H87L96 42H72Z" fill="#83e6ff" />
      <path d="M6 13V5H21V13M43 13V5H58V13" fill="#ff454d" strokeWidth="3" />
      <path d="M24 13V5H40V13M61 13V5H77V13" fill="#378fff" strokeWidth="3" />
      {[22, 89].map((x) => (
        <g key={x}>
          <circle cx={x} cy="61" r="13" fill="#20314c" />
          <circle cx={x} cy="61" r="6" fill="white" stroke="none" />
        </g>
      ))}
      <text x="43" y="60" fontWeight="1000" fill="#122957" fontSize="14" stroke="none">
        3935
      </text>
    </svg>
  );
}

export function Place({ name }: { name: string }) {
  const color: Record<string, string> = {
    School: "#ffbd32",
    Firehouse: "#ff674b",
    Hospital: "#2dd9b1",
    Police: "#5789ed",
  };
  return (
    <svg aria-hidden viewBox="0 0 100 90" stroke="#152b53" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="50" cy="79" rx="46" ry="9" fill="#528b51" opacity=".35" stroke="none" />
      {name === "Park" ? (
        <g>
          <path d="M42 80V40H54V80Z" fill="#e69340" />
          <path d="M29 60C2 60 6 28 26 26C27-1 69-1 71 26C97 26 99 63 69 60Q48 75 29 60" fill="#49c65f" />
          <path d="M36 26Q38 17 50 17" stroke="#c4fa79" strokeWidth="7" />
          <path d="M15 70H36V81H15ZM65 70H86V81H65Z" fill="#ffa755" />
        </g>
      ) : (
        <g>
          <path d="M12 29H88V79H12Z" fill="#fff5da" />
          <path d="M6 35V24L50 6L94 24V35Z" fill={color[name]} />
          <path d="M19 45H31V60H19ZM69 45H81V60H69Z" fill="#7cd7fc" />
          <path d="M39 79V56H61V79" fill={color[name]} />
          <circle cx="50" cy="33" r="15" fill="white" />
          {name === "Hospital" ? (
            <path d="M50 24V42M41 33H59" stroke="#069462" strokeWidth="6" />
          ) : name === "School" ? (
            <path d="M50 24V33L56 37" fill="none" />
          ) : name === "Police" ? (
            <path d="M42 26L50 23L58 26V35L50 43L42 35Z" strokeWidth="2" fill="#6188f0" />
          ) : (
            <path d="M46 42Q38 37 45 29L48 32L50 22Q66 40 53 42Z" strokeWidth="2" fill="#ff7136" />
          )}
        </g>
      )}
    </svg>
  );
}

export function Cone() {
  return (
    <svg viewBox="0 0 90 90" aria-hidden stroke="#152b53" strokeWidth="4" strokeLinejoin="round">
      <path d="M19 68L38 12Q45 4 52 12L71 68Z" fill="#ff6925" />
      <path d="M38 19H52L55 29H35ZM31 42H59L62 52H28Z" fill="white" stroke="none" />
      <rect x="7" y="66" width="76" height="13" rx="5" fill="#ff862d" />
    </svg>
  );
}

export function Car({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 50" stroke="#152b53" strokeWidth="3" strokeLinejoin="round">
      <rect x="4" y="3" width="92" height="44" rx="14" fill={color} />
      <rect x="19" y="7" width="58" height="36" rx="8" fill="#c8edff" />
      <path d="M35 7H61V43H35Z" fill={color} />
      <path d="M90 11V19M90 31V39" stroke="#fff8a2" strokeWidth="5" />
      <path d="M9 11V19M9 31V39" stroke="#ed3a21" strokeWidth="5" />
    </svg>
  );
}

export function RigTop() {
  return (
    <svg viewBox="0 0 70 100" aria-hidden stroke="#152b53" strokeWidth="4" strokeLinejoin="round">
      <rect x="10" y="4" width="50" height="55" rx="13" fill="#ffe838" />
      <path d="M13 17Q35 11 57 17V31H13Z" fill="#90e4ff" />
      <rect x="4" y="32" width="62" height="63" rx="5" fill="#253555" />
      <path d="M11 40H35" stroke="#ff5146" strokeWidth="8" />
      <path d="M35 40H59" stroke="#5097ff" strokeWidth="8" />
      <path d="M35 50V85M20 59L50 76M50 59L20 76" stroke="#fff32a" strokeWidth="8" />
    </svg>
  );
}
