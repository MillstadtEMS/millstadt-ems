type Look = "duck" | "hat" | "cat" | "crown" | "glasses" | "wink" | "tongue" | "pup";

export default function Pet({ look }: { look: Look }) {

  if (look === "duck" || look === "hat") {
    const hat = look === "hat";
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true" stroke="#122957" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="61" cy="102" rx="53" ry="10" fill="#5cd5f8" stroke="none"/>
        <path d="M44 68C34 64 28 57 28 46C28 12 77 10 85 39Q92 57 79 68Q93 79 110 56Q119 104 66 105C37 105 19 101 19 85Q19 71 44 68Z" fill={hat ? "#fc7eb9" : "#ffdf35"}/>
        <path d="M51 81Q63 67 88 81Q75 102 54 91" fill={hat ? "#ffbcd8" : "#ffef95"}/>
        <path d="M29 47Q39 48 43 55Q42 66 20 61L9 55Q5 50 16 51Z" fill="#ff8b32"/>
        <circle cx="55" cy="45" r="8" fill="#122957"/><circle cx="52" cy="42" r="3.5" fill="white" stroke="none"/>
        <ellipse cx="66" cy="58" rx="7" ry="4" fill="#ff8f64" stroke="none"/>
        {hat && <g transform="rotate(-8 54 20)"><path d="M38 27V6H72V27Z" fill="#8266ed"/><path d="M40 20H70" stroke="#ffdf35" strokeWidth="6"/><rect x="27" y="25" width="56" height="7" rx="3" fill="#926bf9"/></g>}
      </svg>
    );
  }
  const cat = look === "cat";
  const fur = cat ? "#92c4ef" : "#ffad46";
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" stroke="#122957" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" fill={fur}>
      <path fill="#fc4463" d="M27 85Q60 75 93 85L89 104L61 116L31 104Z" />
      <path fill="#a92e58" stroke="none" d="M30 89L89 89L87 102Q60 111 33 102Z" />
      {[false, true].map(right =>
        <g key={String(right)} transform={right ? "translate(120) scale(-1 1)" : undefined}>
          <path d={cat ? "M13 62L12 14Q12 8 18 11L53 35Z" : "M17 62C7 51 5 7 14 6Q24 2 49 37Z"}/>
          <path d="M20 50L17 20L38 39Z" fill="#ff8b86" stroke="none"/>
        </g>
      )}
      <path d="M33 34Q60 17 87 34Q101 44 104 65L111 72L104 74L108 82Q87 103 60 102Q33 103 12 82L16 74L9 72L16 65Q19 44 33 34Z"/>
      <path d="M17 78Q24 61 44 67Q54 63 55 36L60 27L65 36Q66 63 76 67Q96 61 103 78Q85 100 60 100Q35 100 17 78Z" fill="#fffaf0" stroke="none" />
      {cat && <path d="M6 67L24 71M6 83L24 79M114 67L96 71M114 83L96 79M50 30L51 38M60 28V38M70 30L69 38" strokeWidth="3" />}
      {look === "tongue" && <path fill="#fc4463" d="M48 80C47 105 73 105 72 80L60 75Z"/>}
      <path d="M43 77Q51 86 60 75Q69 86 77 77" fill="none" />
      <path d="M52 68Q60 64 68 68Q66 74 60 75Q54 74 52 68Z" fill={cat ? "#fc6581" : "#122957"} />
      {[36, 84].map(x =>
        x === 84 && look === "wink" ? <path key={x} d="M73 60Q84 50 95 60" fill="none" strokeWidth="6"/> :
        <g key={x}>
          <ellipse cx={x} cy="56" rx="8" ry="10" fill="#122957"/>
          <circle cx={x-2} cy="52" r="3.8" fill="white" stroke="none"/>
        </g>
      )}
      {look === "glasses" && <g fill="none" strokeWidth="5"><path d="M5 49H16M54 56Q60 50 66 56M104 49H115"/><circle cx="36" cy="56" r="18"/><circle cx="84" cy="56" r="18"/></g>}
      {look === "crown" && <g>
        <path fill="#ffdc38" d="M37 35L29 8L48 17L60 3L72 17L91 8L83 35Z"/>
        <path fill="#fc4463" d="M60 15L66 22L60 29L54 22Z" strokeWidth="2"/>
      </g>}
    </svg>
  );
}
