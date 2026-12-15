import type { ReactNode } from "react";

const ink = "#122957";

function Drawing({ children, viewBox = "0 0 100 100" }: { children: ReactNode; viewBox?: string }) {
  return <svg aria-hidden viewBox={viewBox} fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>;
}

export function Cab() {
  return <Drawing viewBox="0 0 108 134">
    <path fill="#344566" d="M2 110V24h42q8 0 12 7L75 62l20 6q8 2 8 10v32Z"/>
    <path fill="#fff43b" d="M2 75h101v35H2z" />
    <path d="M12 34h31q6 0 8 6l13 22H12Z" fill="#7edfff"/>
    <path stroke="#fff" d="M22 56l13-16m-2 16 12-15"/>
    <path d="M5 24V14q0-4 5-4h28q5 0 5 4v10Z" fill="#fc5556"/>
    <path stroke="#339aff" strokeWidth="8" d="M25 17h13"/>
    <rect x="88" y="81" width="15" height="12" rx="3" fill="#ffc248"/>
    <text x="10" y="94" fontSize="14" fontWeight="1000" stroke="none" fill={ink}>EMS</text>
    <circle cx="65" cy="110" r="20" fill={ink} />
    <circle cx="65" cy="110" r="12" fill="#fff" stroke="#7c98bf" />
    <circle cx="65" cy="110" r="3" fill="#7283a5" />
  </Drawing>;
}

const colors = ["#feae49", "#ce9459", "#f8e2c4", "#fc93ac", "#bd91ff", "#70dfc5"];
export function Bear({ n }: { n: number }) {
  const fur = colors[n % colors.length];
  return <Drawing>
    {[22, 78].map(x => <g key={x}>
      <circle cx={x} cy="25" r="18" fill={fur}/>
      <circle cx={x} cy="25" r="10" fill="#ffcfac" stroke="none"/>
    </g>)}
    <path d="M10 57C10 3 90 3 90 57C102 106-2 106 10 57Z" fill={fur}/>
    <ellipse cx="50" cy="70" rx="23" ry="16" fill="#fff4d5" stroke="none" />
    {[32,68].map(x=><g key={x}>
      <ellipse cx={x} cy="49" rx="5" ry="7" fill={ink}/>
      <circle cx={x-2} cy="46" r="2.6" fill="white" stroke="none"/>
    </g>)}
    <path d="M44 63q6-4 12 0l-6 5Z" fill={ink}/>
    <path d="M40 72q5 6 10-2 5 8 10 2" strokeWidth="3"/>
    <path d="M33 86l17 5 17-5v12l-17-4-17 4Z" fill="#f3485f" strokeWidth="3"/>
  </Drawing>;
}

export function Strawberry() {
  return <Drawing>
    <path d="M10 42C10 12 90 12 90 42Q88 69 59 91Q50 99 41 91Q12 69 10 42Z" fill="#ff4c5e"/>
    <path d="M26 35q-4-9-11-14 13-3 24 1Q38 11 31 6q15-1 20 10Q62 5 79 8L66 22q13-2 20 7l-20 5-15 9-11-10Z" fill="#41d77b"/>
    <path d="M30 50v3m20 4v3m18-12v3M40 69v3m18 2v3" stroke="#fff2a5" strokeWidth="6"/>
    <path d="M19 42v4" stroke="#fff"/>
  </Drawing>;
}

export function Helper({ nurse }: { nurse: boolean }) {
  return <Drawing>
    <path d="M8 97Q9 68 50 68T92 97Z" fill={nurse ? "#43d1bc" : "#3265ad"}/>
    <path d="M36 72l14 14 14-14" fill="#fff"/>
    <circle cx="50" cy="39" r="36" fill={nurse ? "#442645" : "#9b522b"}/>
    <path d="M20 40q0-19 21-22 10 19 39 21v13C80 90 20 90 20 52Z" fill={nurse ? "#bc7545" : "#ffd3a2"}/>
    <path d="M36 46v4m28-4v4M43 60q7 8 14 0"/>
    <path d="M16 25Q19 3 50 3T84 25Z" fill={nurse ? "#8ff4dd" : "#1a5399"}/>
    <path d="M50 8v12m-5-9 10 6m-10 0 10-6" stroke="#fff" strokeWidth="3"/>
  </Drawing>;
}

export function Frog() {
  return <Drawing>
    <rect x="11" y="44" width="57" height="47" rx="12" fill="#ff474b"/>
    <path d="M10 69h21" stroke="#ffd335" strokeWidth="8"/>
    <path d="M29 83C18 39 91 39 79 83Q52 95 29 83Z" fill="#70dc64"/>
    <path d="M22 79q-10 0-10 13h24m48-13q10 0 10 13H70" fill="#55ce63"/>
    <path d="M20 49Q13 42 20 31C11 5 41-3 49 16q6-2 12 0C75-3 99 11 90 33Q105 67 56 67 26 66 20 49Z" fill="#9ae34d"/>
    {[35,76].map(x=><g key={x}>
      <circle cx={x} cy="24" r="10" fill="#fff" strokeWidth="3"/>
      <circle cx={x} cy="25" r="4" fill={ink}/>
    </g>)}
    <path d="M37 43q18 22 36 0M28 65l10 15"/>
    <path d="M55 70v15m-7-11 14 7m-14 0 14-7" stroke="#1750a2"/>
  </Drawing>;
}

export function FireTruck() {
  return <Drawing viewBox="0 0 125 85">
    <rect x="6" y="26" width="110" height="44" rx="9" fill="#fe4a43"/>
    <path d="M73 70V16h33l14 32v22z" fill="#fe4a43"/>
    <path d="M81 24h20l9 20H81Z" fill="#6cd2fe"/>
    <path d="M8 58h106" stroke="#ffcc22" strokeWidth="7"/>
    <path d="M7 10h63v12H7zM17 10v12m12-12v12m12-12v12m12-12v12" fill="#fff"/>
    <circle cx="30" cy="70" r="10" fill="#627894"/>
    <circle cx="95" cy="70" r="10" fill="#627894"/>
  </Drawing>;
}
