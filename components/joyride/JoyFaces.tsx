// Portrait space is chin (0, 0), crown (0, -80). The actor mirrors this
// three-quarter view as a whole, including the gaze and asymmetrical trim.
export const skinTones = ["#f1ae80", "#d88a53", "#f6b57f", "#ce8259", "#d8986b", "#edab7c", "#f6b182"] as const;

type Mood = "grin" | "stern" | "shocked" | "shout";
type FaceProps = { id: number; blink?: boolean; mood?: Mood; talk?: number; mirrored?: boolean };

const ink = "#2a1920";
const cream = "#fff9e9";
const shadows = ["#cd784f", "#ac583b", "#d77951", "#a5543c", "#b36448", "#ca7353", "#d87858"];
const irises = ["#775334", "#6e3820", "#816842", "#643525", "#553328", "#673721", "#689090"];
const brow = ["#5c3024", "#321d1a", "#79432c", "#38201b", "#433132", "#482b21", "#75402b"];

// Different jawlines and temples share eye and nose registration points.
const contours = [
  "M-30-44 Q-31-76-4-76 Q30-78 30-43 L28-26 Q26-12 15-5 Q11 0-4 0 Q-16 0-23-10 Q-30-19-30-33Z",
  "M-29-41 Q-31-74-4-75 Q26-78 28-44 L26-28 Q25-16 11-6 Q3 1-6 0 Q-17-1-26-21 Q-30-30-29-41Z",
  "M-30-40 Q-31-78-2-77 Q29-79 30-43 L30-30 Q27-15 18-8 Q9 0-1 0 Q-13 1-20-7 Q-31-17-30-40Z",
  "M-27-44 C-30-63-19-76-5-77 C18-79 28-67 27-45 L25-27 Q24-18 8-5 Q2 1-6 0 Q-13 0-24-20 Q-28-27-27-44Z",
  "M-31-41 Q-31-75-3-75 Q30-77 30-43 L29-30 Q30-21 19-10 Q10 0-3 0 Q-16 0-24-12 Q-32-22-31-41Z",
  "M-28-41 Q-31-72-5-75 Q22-78 27-48 Q30-33 23-22 Q20-14 7-4 Q-2 3-10-2 Q-22-10-27-25 Q-29-31-28-41Z",
  "M-29-39 Q-28-75-4-76 Q30-76 28-41 Q28-27 20-16 Q16-9 5-3 Q-6 3-15-3 C-24-9-30-22-29-39Z",
];

function Ears({ id }: { id: number }) {
  return <g fill={skinTones[id]} transform={id === 0 ? "translate(0 4) scale(1 1.12)" : undefined}>
    <path d="M-25-39 C-36-49-39-34-33-27 Q-27-19-24-29Z"/>
    <path d="M24-37 C28-47 40-45 36-33 Q35-29 31-26 C29-20 23-22 23-27Z"/>
    <path fill={shadows[id]} stroke="none" d="M27-34 Q33-43 34-36 Q32-35 31-31 Q30-27 27-28Z"/>
    <path fill="none" stroke="#86402d" strokeWidth="1.3" d="M-33-36q0-4 4 0M27-34q4-8 7-3M29-30q3-1 1-4"/>
    <path d="M29-40q5-4 6 1" fill="none" stroke="#ffd59e" strokeWidth="1.4"/>
    {(id === 3 || id === 5 || id === 6) && <circle cx="28.4" cy="-24.8" r="2.25" fill="#ffdb76" strokeWidth="1.25"/>}
    {id === 6 && <path d="M30-24q4 9-2 8q-5-1-1-7" fill="none" stroke="#ffdd85" strokeWidth="1.7"/>}
  </g>;
}

function Eyes({ id, mood, blink }: Required<Pick<FaceProps, "id" | "mood" | "blink">>) {
  const angry = mood === "stern" || mood === "shout";
  const wide = mood === "shocked";
  const lashes = id === 3 || id >= 5;
  const small = id === 2 || id === 4;
  const aperture = wide ? 1.16 : angry ? .72 : small ? .79 : id === 1 ? 1.05 : .95;
  return <g>
    {[-1, 1].map(side => {
      const x = side < 0 ? -17 : 9.5;
      const y = id === 4 ? -39.5 : -40.5;
      const pupil = (wide ? -1.25 : -1.05) * side;
      return <g key={side} transform={`translate(${x} ${y}) scale(${side < 0 ? -.86 : 1} 1)`}>
        <path d="M-9 1Q-10-11 1-11Q10-10 11 0Q7-5 3-4Z" fill={shadows[id]} opacity=".72" stroke="none"/>
        <path d="M-7 4Q1 11 8 4Q3 13-7 4" fill="#8c4435" opacity=".45" stroke="none"/>
        {blink ? <path d={angry ? "M-8 2L9-2" : "M-8 1Q-1-5 8 1l2-1"} fill="none" strokeWidth="2.7"/> :
          <g transform={`scale(1 ${aperture})`}>
            <path fill="#fff9ec" strokeWidth="1.45" d="M-8.5 1C-8-8 5-10 8.5 0Q2 8-8.5 3Z"/>
            <g transform={`translate(${pupil} -.4) scale(${wide ? .78 : 1})`}>
              <circle r="4.85" fill={irises[id]} strokeWidth="1"/>
              <path d="M-3 .5 Q1 5 3 .5Q2 5-1 4Z" fill="#ffcf78" stroke="none" opacity=".62"/>
              <circle r="2.8" fill="#1c141b" stroke="none"/>
              <circle cx={side * -1.4} cy="-1.85" r="1.55" fill="white" stroke="none"/>
              <circle cx={side * 1.3} cy="1.6" r=".6" fill="white" stroke="none"/>
            </g>
            {angry && <path fill={shadows[id]} stroke="none" d="M-9 0L-9-7Q-1-13 10-6L10-4Z"/>}
            <path d={angry ? "M-8 0L9-4" : "M-8.5 1C-8-8 5-10 8.5 0"} fill="none" strokeWidth={lashes ? 2.5 : 1.8}/>
          </g>}
        {lashes && <path d="M5-2Q9 1 12-4L9-3L9-6Q6-2 4-3Z" strokeWidth=".75" fill={ink}/>}
        {small && <path d="M7 4l4 1M6 7l3 2" strokeWidth=".95" stroke="#9d523d"/>}
      </g>;
    })}
  </g>;
}

function Brows({ id, mood }: { id: number; mood: Mood }) {
  const scowl = mood === "stern";
  const up = mood === "shocked";
  return <g fill={brow[id]} strokeWidth=".8">
    {scowl && <path stroke="#983f2c" fill="none" strokeWidth="1.45" d="M-9-53q4 1 4 5M-2-48q1-5 4-6"/>}
    {[-1, 1].map(side =>
      <g key={side} transform={`translate(${side < 0 ? -16.5 : 9.5} ${up ? -55 : scowl ? -50.5 : side < 0 ? -51.5 : -52.5}) scale(${side < 0 ? -.86 : 1} ${id === 1 ? 1.15 : id === 0 ? .95 : .84})`}>
        <path d={scowl ? "M-11 1Q-3-1 3-5Q8-8 11-5L9-3Q2 1-7 6Q-12 6-11 1Z" :
          mood === "shout" ? "M-10 0Q0-8 7-5L11-1Q3-4-7 4Q-10 5-10 0Z" :
          up ? "M-9 2Q-4-8 5-3L10 2Q1-3-5 3Q-9 6-9 2Z" :
          "M-9-1Q1-7 9-2L11 2Q2-2-7 3Q-11 3-9-1Z"}/>
      </g>
    )}
  </g>;
}

function Nose({ id }: { id: number }) {
  const broader = id === 0 || id === 4;
  return <g transform={`translate(-5 -30) scale(${broader ? 1.24 : .93} 1)`}>
    <path d="M-1-11Q-1-6-6-3Q-10 1-4 2Q-2 5 2 2Q8 3 6-2Q5 2 1 0L-1-2Z" fill={shadows[id]} stroke="none"/>
    <path d="M-3-4Q-6-3-6-1Q-5 0-2-1L1-2Q0-5-3-4" fill="#ffdfaa" opacity=".76" stroke="none"/>
    <path d="M-3-7Q-3-5-6-3Q-10 1-5 2M-3 2Q-1 3 1 2M3 1q3 1 3-2" stroke="#85402d" strokeWidth="1.45" fill="none"/>
    {id === 6 && <circle cx="4.5" cy="-.7" r="1.4" fill="#fff3cd" stroke="#773f32" strokeWidth=".6"/>}
  </g>;
}

function Glasses({ id }: { id: number }) {
  const square = id === 0;
  return <g fill="none" stroke="#151622" strokeWidth={square ? 2.45 : id === 4 ? 1.95 : 2.3}>
    <path d="M-30-43l-3-2m28 4q2-4 4 0m24-3l8 3"/>
    {[-1, 1].map(side =>
      <g key={side} transform={`translate(${side < 0 ? -17 : 10.5} -40) scale(${side < 0 ? -.91 : 1} 1)`}>
        <path fill="#97d1f5" fillOpacity=".07" d={square ?
          "M-11-7Q-2-8 11-7L13-6L12 5Q11.5 8 8 8H-7Q-11 8-11 5L-12-4Z" :
          id === 5 ? "M-11-6Q-5-8 14-9Q14 7 5 9Q-10 12-11 1Z" :
          "M-11-5Q-6-10 9-8Q15-6 11 4Q7 12-3 9Q-11 8-11-5Z"}/>
        <path stroke="#fbfbff" opacity=".72" strokeWidth="1.2" d="M7-5h3L7-1"/>
        <path stroke="#8c959f" strokeWidth="1.1" d="M7-7.3l3 .1"/>
      </g>
    )}
  </g>;
}

function Mouth({ id, mood, talk }: Required<Pick<FaceProps, "id" | "mood" | "talk">>) {
  const grim = mood === "stern";
  const round = mood === "shocked";
  const yell = mood === "shout";
  const width = round ? 8 + 2 * talk : grim ? 11 + talk : yell ? 15 : [15.5,16,16,14,13,14,13.5][id];
  const drop = grim ? .65 + 7 * talk : round ? 11 + 3 * talk : yell ? 12 + 2 * talk : [6,10,11,9,7,6,5][id] + 4 * talk;
  return <g transform={`translate(-4.7 -20) scale(${width / 15} 1)`} strokeWidth="1.5">
    {grim ? <>
      <path d={`M-15 3Q-3-5 15 3Q6 ${drop - 1} 0 ${drop - 1}Q-9 ${drop - 1} -15 3Z`} fill="#4a1c26" strokeWidth="2.2"/>
      {talk > .32 && <path fill="#fdf2db" stroke="none" d="M-9 1.4Q-2-1.6 9 1.2Q1 3-9 1.4"/>}
      <path fill="none" d={`M-8 ${drop + 3}q6-3 12-.5`} stroke="#8c462f"/>
    </> : round ? <>
      <path d={`M-14 2C-13-9 11-10 14 1Q16 ${drop} 2 ${drop}Q-13 ${drop + 1}-14 2Z`} fill="#3f1521" strokeWidth="2"/>
      <path fill="#ee7670" stroke="none" d={`M-10 ${drop-3}Q0 ${drop-9} 10 ${drop-3}Q0 ${drop+1}-10 ${drop-3}`}/>
      <path fill={cream} stroke="none" d="M-9-3Q0-8 8-3Q-1-1-9-3"/>
    </> : <>
      <path fill="#3d1220" d={`M-15-3Q-3 ${yell ? -7 : 1} 15-4C12 ${drop * .65} 6 ${drop} 0 ${drop}Q-10 ${drop} -15-3Z`}/>
      <path fill={cream} stroke="none" d={yell ? "M-13-2Q-3-6 13-3L11 0Q2-2-12 1Z" :
        id === 0 ? "M-13-2.4Q-3 1 13-3L10 1.1Q1 5-10 1.8Z" : "M-13-2Q-3 2 13-3L10 .8Q1 4-10 1Z"}/>
      {!yell && <path fill="none" stroke="#dfc3a6" strokeWidth=".5" d="M-7 0l.4 1.6M6-.4l-.3 2M0 1.4v1"/>}
      {drop > 6 && <path fill="#ff8178" stroke="none" d={`M-7 ${drop - 2.7} Q-2 ${drop-6} 7 ${drop - 2.7}Q0 ${drop + .6} -7 ${drop-2.7}`}/>}
      <path fill="none" d={`M-6 ${drop + 1}q5 2 11 0`} stroke={id === 0 ? "#a96649" : "#b95040"}/>
    </>}
  </g>;
}

// The back locks sit below the ears. More tightly drawn flyaways cross the
// temples in the foreground, so the hair still reads against a dark coat.
const backLocks = [
  null, null, null,
  <g key="curls" fill="#3a2020">
    <path d="M-25-59C-38-54-29-42-36-35Q-43-28-35-23C-33-19-42-15-33-9C-26-5-35 1-33 5Q-23 7-20-7Q-16-4-18-1L15-3Q28 8 32 1Q40 9 46 1Q37-1 43-7Q49-14 43-22Q49-27 42-34Q48-38 39-44Q42-58 26-61L15-73Z"/>
    <path d="M30-56q10 5 6 14t3 14q4 4-1 10t1 11M33-34q-9 6-4 13t-2 13M-28-30q-8 7-2 11t-1 8" fill="none" stroke="#815044" strokeWidth="2.5"/>
    <path d="M38-53C57-44 39-36 45-31Q52-25 45-20M37-17Q45-11 39-6T44 5M-31-39Q-40-34-34-28T-37-13" fill="none" strokeWidth="1.8"/>
  </g>,
  null,
  <g key="length" fill="#362326">
    <path d="M-27-61C-39-45-29-31-37-10Q-42 2-38 11L-28 1L-27 9Q-18 4-14-15L12-9Q15 4 24 10L22 1L36 10Q31 2 32-4L41 3Q34-14 36-26Q38-60 20-70Z"/>
    <path d="M-27-53Q-36-23-33-12L-34 3Q-25-10-29-21ZM28-46Q34-38 30-23T35 1Q22-10 27-38Z" fill="#99603b" stroke="none"/>
    <path d="M-32-28Q-30-6-36 2M31-22Q29-13 36 2" fill="none" stroke="#f5c47e" strokeWidth="1.6"/>
  </g>,
  <g key="bun" fill="#874724">
    <path d="M18-54Q12-73 17-83Q23-93 32-87Q45-88 44-76Q56-69 46-60Q48-51 35-50L24-46Z"/>
    <path d="M20-81Q33-89 40-74T32-56M30-67q12-4 7-11M40-60q9-2 5-9" fill="none" stroke="#f0b661" strokeWidth="3"/>
    <path d="M32-54Q53-33 33-31Q25-26 33-20Q36-25 36-24Q36-18 29-17L15-21L8-58Z"/>
    <path fill="none" d="M32-53Q52-46 39-33T38-18M8-80Q10-95 26-89" stroke="#c47e42" strokeWidth="1.6"/>
  </g>,
];

const hair = [
  <g key="fade">
    <path fill="#704333" d="M-31-47L-31-56C-31-72-20-79-3-79C25-82 32-66 31-46L27-42L24-48L20-61L13-66L0-65L-7-62L-15-65L-24-63L-27-51L-28-43Z"/>
    <path fill="#412726" d="M-31-53Q-32-65-26-70Q-25-76-10-77L-14-80Q-6-80-1-78Q7-81 15-77L20-77L18-75Q30-71 30-58L24-54L23-60L17-65L9-66L1-65L-6-62L-14-65Q-21-66-25-62L-28-54Z"/>
    <path fill="#966043" stroke="none" d="M-25-68Q-23-75-9-75L-16-71L-7-74L-10-71L1-75L-7-69L-5-72L-16-68L-13-71Z"/>
    <path d="M25-54l3-3m-1 6l2-2m-1 5l2-2M-29-55l2 3" stroke="#b67652" strokeWidth="1.35"/>
  </g>,
  <g key="fringe" fill="#321d1b">
    <path d="M-30-37Q-35-56-26-66L16-75Q33-60 28-38L24-46Q16-49 17-61Q11-54-2-58L-10-55L-8-61Q-23-53-24-57Z"/>
    <path d="M-22-60q7-8 17-5M-6-62q18 3 19-4M20-60l5 8" stroke="#75402b" fill="none" strokeWidth="2.5"/>
  </g>,
  <g key="crewcut" fill="#704029">
    <path d="M-29-38Q-35-63-23-69L20-72Q34-62 30-42L25-36L21-55Q9-68-16-61Q-27-56-29-38Z"/>
    <path d="M19-62L25-51L23-61L28-57L25-66M-27-54L-21-63" fill="none" stroke="#bc7950"/>
  </g>,
  <g key="waves" fill="#39211f">
    <path d="M-27-36Q-37-62-22-71Q-1-84 25-69Q34-62 27-37Q20-43 19-54Q16-56 12-65Q1-63-8-64Q-25-62-27-36Z"/>
    <path d="M23-60C33-48 22-37 27-30Q31-23 25-19Q22-14 27-12Q19-13 22-21Q25-28 21-34Z"/>
    <path fill="none" stroke="#905242" d="M24-47Q23-42 26-37M26-28Q28-25 24-21M-24-58q5-6 10-6" strokeWidth="1.8"/>
  </g>,
  <g key="salt" fill="#39282a">
    <path d="M-30-40Q-35-61-25-69L27-68Q34-54 30-42L27-35L23-49Q21-60 7-62Q-17-65-23-56Q-27-50-27-40Z"/>
    <path fill="#aa9b90" stroke="none" d="M22-58Q30-52 28-39L25-48L26-52ZM-30-54L-28-44L-26-53Z"/>
  </g>,
  <g key="balayage" fill="#392625">
    <path d="M-7-65Q-24-61-28-39Q-31-17-35-4Q-34-12-35-25C-37-51-35-70-12-74L8-75Q37-70 32-32Q28-41 22-46Q12-61-7-65Z"/>
    <path fill="#d99a55" stroke="#82502f" strokeWidth="1.3" d="M-4-70Q-25-69-29-51Q-33-39-31-22Q-26-50-17-57Q-14-61-5-66L-1-65Q13-70 28-46Q22-68 7-71Z"/>
    <path fill="none" stroke="#ffdd95" strokeWidth="2.25" d="M-7-68Q-21-65-28-44M3-68Q14-70 22-59"/>
    <path d="M29-34Q20-24 28-10L25 1Q31-6 29-12Q25-26 29-34Z" fill="#df9d5d" strokeWidth="1.2"/>
  </g>,
  <g key="swept" fill="#8c4c29">
    <path d="M-29-40Q-35-74-10-76Q31-86 33-56L27-37Q24-54 8-56Q-2-58-9-66Q-24-65-29-40Z"/>
    <path d="M-11-66Q-31-64-29-40Q-28-36-34-31Q-41-23-34-16Q-39-26-30-29Q-23-32-26-42Q-27-56-11-66Z" fill="#ecae62" strokeWidth="1.2"/>
    <path d="M-11-69Q2-55 24-61Q10-61 4-67Q15-62 23-66Q6-73-11-69" fill="#f0b05b" stroke="none"/>
    <path d="M-5-66Q1-61 19-59Q26-56 27-45M-22-66Q-26-62-29-55" stroke="#ffe0a2" fill="none" strokeWidth="1.55"/>
  </g>,
];

function FacialHair({ id }: { id: number }) {
  if (id === 1) return <g>
    <path d="M-21-22Q-17-28-6-26Q4-27 12-22Q1-24-5-23Q-13-25-21-21Z" fill="#44271e" strokeWidth=".8"/>
    <path d="M-11-5l1 2m2-3 1 2m3-2v2m4-3-1 2m5-3-1 2M-21-13l1 2m31 0 1-2" stroke="#7c412d" strokeWidth="1.1"/>
  </g>;
  if (id !== 0) return null;
  return <g>
    <path fill="#80452b" strokeWidth="1.35" d="M-29-37Q-26-27-20-23Q-17-26-10-26L-5-25L0-26Q10-26 13-22Q24-25 27-38L28-27Q27-14 20-9L18-6L16-7Q10 1-4 0L-10-1Q-16 0-22-9Q-30-17-29-37Z"/>
    <path d="M-28-28Q-22-7-8-5Q6-2 16-10Q22-14 27-24Q23-8 12-5L9-3Q-9 3-17-5Q-27-11-28-28" fill="#563025" stroke="none"/>
    <path d="M-22-20l2 3m-3 1 3 3m2 0 2 2m25 1 2-2m5 0 2-3m0-3 3-3m-1 6 3-5m-29 15 2 2m2-3 1 2m3-3-1 2" stroke="#b47345" strokeWidth="1.4"/>
    <path fill="#df9365" stroke="none" d="M-20-21Q-5-27 11-21Q11-13 4-10L-4-9Q-16-9-20-21"/>
    <path fill="#613122" strokeWidth=".7" d="M-22-20Q-17-27-7-26L-5-25L-2-26Q9-26 13-21Q9-24 7-23Q-1-23-5-24Q-9-23-17-23Z"/>
  </g>;
}

// Festive trim is shared in local coordinates; no external fonts or SVG IDs.
const holly = <g strokeWidth="1.25">
  <path d="M0 0Q-5-6-1-12Q-9-7-12-9Q-10-3-13-2Q-5 2 0 0Q3-8 13-10Q10-5 13-3Q9-1 9 3Z" fill="#168451"/>
  <path d="M-9-5l8 5M2 0l7-5" stroke="#88d75e"/>
  <circle cx="-3" cy=".5" r="3.1" fill="#e83038"/><circle cx="3" cy="1" r="3" fill="#bd1e35"/>
  <circle cy="-3" r="3" fill="#ff4141"/><circle cx="-1" cy="-4" r=".85" fill="white" stroke="none"/>
</g>;

const pom = <g>
  <path d="M-9-4Q-10-9-5-9Q-2-13 2-10Q8-11 9-5Q13-2 10 2Q11 7 6 8Q3 12-2 10Q-6 12-8 7Q-13 6-10 0Q-13-2-9-4Z" fill={cream}/>
  <path d="M-9 2Q-5 6-1 3Q5 6 9 0Q7 9 0 9Q-7 9-9 2" fill="#a9c0db" stroke="none"/>
</g>;

function SantaCap({ reverse, wine }: { reverse?: boolean; wine?: boolean }) {
  return <g transform={reverse ? "scale(-1 1)" : undefined}>
    <path fill={wine ? "#ad1234" : "#da2735"} d="M-33-66Q-30-91-13-95Q7-102 23-87Q40-76 43-50L35-48Q29-69 17-68L-13-69Z"/>
    <path d="M-25-80Q-8-101 10-91Q2-93-4-87Q-7-87-11-86Q-18-86-25-80" fill="#ff7564" stroke="none"/>
    <path d="M-8-79Q15-89 28-69L24-80Q34-69 38-54L34-53Q28-71 18-70Z" fill="#811532" stroke="none"/>
    <path d="M-31-71Q-27-79-20-78Q-13-84-4-81Q4-84 11-80Q20-81 24-76Q31-76 32-69Q37-65 32-59Q28-55 20-62Q17-64 13-64Q9-68 2-66Q-5-68-9-65Q-15-67-20-63Q-25-64-29-59Q-35-55-36-62Q-38-69-31-71Z" fill={cream}/>
    <path d="M-33-65Q-29-66-25-69Q-18-68-14-72Q-4-70 0-73Q7-70 12-71Q17-67 23-68Q28-62 33-66Q33-57 26-60Q8-74-15-66Q-23-67-30-60Q-34-59-33-65" fill="#b6c8de" stroke="none"/>
    <g transform="translate(40 -47) scale(.9)">{pom}</g>
    {wine && <g transform="translate(-22 -70) scale(.76)">{holly}</g>}
  </g>;
}

const sunglasses = <g strokeWidth="2">
  <path d="M-26-68Q-10-71-5-67Q-5-55-15-56Q-24-56-26-68ZM-1-67Q11-71 23-68Q21-56 11-56Q0-56-1-67Z" fill="#372639"/>
  <path d="M-24-66Q-18-68-11-66L-20-60ZM1-66Q10-68 15-66L7-59Z" fill="#996978" stroke="none"/>
  <path d="M-26-68Q-16-70-5-67H-1Q11-71 23-68" stroke="#ffcf7c" fill="none" strokeWidth="1.4"/>
  <path d="M-22-65l5-1M6-65l5-1" stroke="#fffce6" strokeWidth="1.4"/>
</g>;

const headwear = [
  null,
  <g key="fiesta">
    <path d="M-25-70Q-24-93-15-94L-6-95L5-99Q21-101 25-73Z" fill="#c2823d"/>
    <path d="M-19-82L-17-90L4-95Q13-99 15-90L2-88Z" fill="#efb957" stroke="none"/>
    <path d="M-52-59Q-35-90 8-86Q39-85 53-62L47-53Q13-74-43-50Z" fill="#22725a"/>
    <path d="M-49-59Q-29-84 7-81Q38-79 48-61" fill="none" stroke="#ffbe52" strokeWidth="5"/>
    <path d="M-47-61L-39-61L-36-70L-28-66L-23-77L-15-71L-7-80L2-73L13-81L20-72L27-76L32-67L39-68L42-60" stroke="#bd2631" strokeWidth="4" fill="none"/>
    <path d="M-52-59Q3-92 53-62Q43-50 27-52Q1-75-31-53Q-46-47-52-59Z" fill="#d68f3f"/>
    <path d="M-43-55Q-10-74 23-66L38-60L29-57Q-8-72-32-54Z" fill="#965229" stroke="none"/>
    <g transform="translate(-8 -77) scale(.83)">{holly}</g>
    {[-44,44].map(x => <g key={x} transform={`translate(${x} -54)`}>
      <path d="M0 0v9" fill="none"/><circle cy="12" r="5" fill={x < 0 ? "#eb3043" : "#34ac82"}/>
      <circle cx="-1.7" cy="10" r="1.6" fill={cream} stroke="none"/>
    </g>)}
  </g>,
  <SantaCap key="red"/>,
  <g key="tilt"><SantaCap reverse/><g transform="rotate(-6 0 -63)">{sunglasses}</g></g>,
  <g key="helmet">
    <path d="M-35-62Q-30-95-4-97Q26-97 33-68L31-58Z" fill="#ffd9a0"/>
    <path d="M-29-68Q-28-83-15-89L-23-68M12-91Q27-83 27-71L20-72" fill={cream} stroke="none"/>
    <path d="M-44-56Q-47-65-31-70Q-8-77 23-72Q39-70 44-62L39-55Q13-65-24-60L-38-54Z" fill="#f7dcad"/>
    <path d="M-37-57Q0-70 39-57" stroke="#9a7152" strokeWidth="4" fill="none"/>
    <path d="M-21-68L-20-87L-5-100L12-90L14-69Q-6-72-21-68Z" fill="#fff4da"/>
    <circle cx="-5" cy="-97" r="3" fill="#ebad47"/>
    <g transform="translate(24 -70) scale(.8)">{holly}</g>
  </g>,
  <SantaCap key="claret" wine/>,
  <g key="antlers">
    <path d="M-30-60Q-11-89 27-68" strokeWidth="7" fill="none"/>
    <path d="M-30-60Q-11-89 27-68" strokeWidth="4.5" stroke="#119056" fill="none"/>
    {[-1,1].map(s=><g key={s} transform={`translate(${s < 0 ? -20 : 17} -72) scale(${s} 1)`}>
      <path d="M-2 1L-9-9Q-10-15-5-14L-1-9L1-23Q1-30 6-29Q10-28 8-19L14-24Q19-26 19-21Q17-16 8-12L6-9Q12-8 16-12Q21-13 20-9Q19-4 6-3L5 1Z" fill="#d79750"/>
      <path d="M4-19l1-7M9-6l6-2" fill="none" stroke="#ffd986"/>
    </g>)}
    <g transform="rotate(5 0 -63)">{sunglasses}</g>
    <g transform="translate(21 -70) scale(.65)">{holly}</g>
  </g>,
];

export function JoyFace({ id, blink = false, mood = "grin", talk = 0, mirrored = false }: FaceProps) {
  const angry = mood === "stern" || mood === "shout";
  const cheeks = id === 0 || id === 6 ? "#e65354" : "#bb403c";
  return <g stroke={ink} strokeWidth="2.15" strokeLinejoin="round" strokeLinecap="round">
    {backLocks[id]}
    <Ears id={id}/>
    <g transform={id === 0 ? "scale(.91 1)" : undefined}>
      <path d={contours[id]} fill={skinTones[id]}/>
      <g stroke="none">
        <path d="M-23-56Q-7-71 16-56Q26-42 20-24Q15-14 9-10Q23-17 25-39Q28-66 5-69Q-19-72-23-56" fill={shadows[id]}/>
        <path d="M-19-54Q-12-61-4-58L4-56Q-13-57-19-54" fill="#ffe4b3" opacity=".7"/>
        <path d="M-16-8Q-1 0 17-14Q8-2-4-1Q-11-1-16-8" fill={shadows[id]}/>
        <ellipse cx="-21" cy="-31" rx="5.5" ry="4.75" fill={cheeks} opacity=".35"/>
        <ellipse cx="14" cy="-30" rx="8.5" ry="5.5" fill={cheeks} opacity=".31"/>
        <path d="M9-31Q13-36 19-32Q15-33 9-31M-25-32Q-24-35-20-33Z" fill="#ffd8ac" opacity=".85"/>
        {(id === 2 || id === 6) && <path d="M10-30h.3m4-1h.3m-2 3h.3m5-2h.3m-41-1h.3m3 2h.3" stroke="#a65136" strokeWidth="1.35"/>}
      </g>
      {hair[id]}
      {id === 4 && <path d="M-13-58q10-3 20 0M-14-56q10-3 19 0M-16-29l-5 6M6-28l7 6" stroke="#995637" strokeWidth="1" fill="none"/>}
      <FacialHair id={id}/>
      <Eyes id={id} mood={mood} blink={blink}/>
      <Nose id={id}/>
      {(id === 0 || id === 4 || id === 5) && <Glasses id={id}/>}
      <Brows id={id} mood={mood}/>
      {mood === "grin" && <path fill="none" d="M-20-25l-2 3M10-26q4 0 5 5" stroke="#873e32" strokeWidth="1.5"/>}
      {angry && <path fill="none" d="M-18-31l-4 4M9-31l6 4" stroke="#8c392a" strokeWidth="1.5"/>}
      <Mouth id={id} mood={mood} talk={Math.min(1, Math.max(0, talk))}/>
      {headwear[id]}
      {id === 4 && (
        <g transform={mirrored ? "translate(-10 0) scale(-1 1)" : undefined}>
          <path d="M-15-84Q-9-90-7-84Q-6-81-11-80Q-4-80-7-76Q-10-73-15-76M4-80Q-4-78-2-85Q1-90 5-86L5-79Q4-73-1-75" strokeWidth="3.5" fill="none"/>
        </g>
      )}
    </g>
  </g>;
}
