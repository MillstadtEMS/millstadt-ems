import { backedIn, coupled, ease, elf, mix, phase, towWidth, type traffic } from "./story";
import { useId, type ReactNode } from "react";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const pickupArt = "/images/winter/kit/police-truck/millstadt_police_truck_side_empty.webp";
const scale = 350 / 529;
const lettering = "Arial Black, Arial, Helvetica, sans-serif";

// Coordinates for the pickup's paintwork are in reflected source pixels.
// Only the photograph is reflected. The window slot stays in 350 × 118 stage units.
export function PolicePickup({ roll, light, door, children }: {
  roll: number; light: number; door: number; children?: ReactNode;
}) {
  const id = "joyPickup" + useId().replace(/[^a-z0-9]/gi, "");
  const url = (key: string) => "url(#" + id + key + ")";
  const red = clamp(1 - Math.abs(2 * light - 1)), blue = clamp(2 * light - 1);
  const open = clamp(door);
  const sweep = Math.sin(open * 1.31);
  const plane = Math.cos(open * 1.31);
  const body = "translate(0 4.2) scale(" + scale + ")";
  const glass = "M142 51 Q162 29 191 17 Q205 13 237 15 L237 58 L151 57 Z";
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={id+"Ink"} x2="0" y2="1">
          <stop stopColor="#222835"/><stop offset=".12" stopColor="#383c46"/>
          <stop offset=".21" stopColor="#161920"/><stop offset=".43" stopColor="#06080c"/>
          <stop offset=".68" stopColor="#0c0d11"/><stop offset=".71" stopColor="#383a45"/>
          <stop offset=".78" stopColor="#4a4b56"/><stop offset=".8" stopColor="#101118"/>
          <stop offset="1" stopColor="#07090c"/>
        </linearGradient>
        <linearGradient id={id+"Silver"} x2=".18" y2="1">
          <stop stopColor="#adb8bf"/><stop offset=".35" stopColor="white"/>
          <stop offset=".79" stopColor="#d7dce5"/><stop offset="1" stopColor="white"/>
        </linearGradient>
        <linearGradient id={id+"Glass"} x2=".28" y2="1">
          <stop stopColor="#314357"/><stop offset="1" stopColor="#121b25" stopOpacity=".4"/>
        </linearGradient>
        {["#ff2133","#2278ff"].map((color,i)=>
          <radialGradient id={id+"Glow"+i} key={color}>
            <stop stopColor="white"/><stop offset=".09" stopColor="white"/>
            <stop offset=".25" stopColor={color}/><stop offset=".5" stopColor={color} stopOpacity=".55"/>
            <stop offset="1" stopColor={color} stopOpacity="0"/>
          </radialGradient>
        )}
        <clipPath id={id+"Shell"}>
          <path d="M0 178V58L140 48Q178 7 213 7H334V55H529V178Z"/>
        </clipPath>
        <clipPath id={id+"Window"}><path d={glass} transform={body}/></clipPath>
        <clipPath id={id+"Front"}><path d="M134 9H242V134H134Z"/></clipPath>
        <clipPath id={id+"Back"}><path d="M242 52H330V137H242Z"/></clipPath>
        {[92,427].map(x=>
          <clipPath key={x} id={id+"Wheel"+x}><circle cx={x} cy="136" r="34.8"/></clipPath>
        )}
        <image id={id+"Art"} href={pickupArt} width="529" height="178" transform="translate(529 0) scale(-1 1)"/>
        {/* A continuous painted door graphic, split at the B-pillar for the opening motion. */}
        <g id={id+"Decal"}>
          <path d="M142 58L315 59V127L146 128Z" fill={url("Ink")}/>
          <path d="M147 106L314 107M148 115H314" stroke="#b2b8c9" strokeOpacity=".28"/>
          <path d="M145 61L310 62" stroke="#c9d4e4" strokeOpacity=".25"/>
          <g fontFamily={lettering} fontWeight="900" fill={url("Silver")}>
            <g transform="translate(193 70) skewX(-12)">
              <text fontSize="11.8" textLength="66" lengthAdjust="spacingAndGlyphs">MILLSTADT</text>
            </g>
            <g transform="translate(181 103) skewX(-12)">
              <text fontSize="39" stroke="#e9edf3" strokeWidth="1.65" paintOrder="stroke"
                textLength="124" lengthAdjust="spacingAndGlyphs">POLICE</text>
            </g>
            <text transform="translate(153 120) skewX(-16)" fontSize="13" stroke="#b52539"
              strokeWidth="1.8" paintOrder="stroke" textLength="21" lengthAdjust="spacingAndGlyphs">250</text>
          </g>
          <path d="M162 74L171 71L180 74V88Q179 96 171 99Q163 96 162 88Z" fill={url("Silver")} stroke="#767f88"/>
          <path d="M171 77L173 82L179 82L174 86L176 92L171 88L166 92L168 86L163 82L169 82Z" fill="#5a6670"/>
          <circle cx="171" cy="85" r="2" fill="#dce2e5"/>
          <path d="M242 59V126" stroke="#000" strokeOpacity=".68" strokeWidth="1.5"/>
          <path d="M244 60V124" stroke="#e5ecfa" strokeOpacity=".14"/>
          <path d="M143 58L148 126H240" stroke="#656b72" strokeOpacity=".44" fill="none"/>
        </g>
      </defs>
      <g transform={body}>
        <g clipPath={url("Shell")}><use href={"#"+id+"Art"}/></g>
        {/* Replace the reversed small fender motto with a pinstripe above the arch. */}
        <path d="M58 61L124 59L123 77Q96 68 59 76Z" fill="#242831"/>
        <path d="M61 62L123 60L121 64L62 69Z" fill="#454b56"/>
        <path d="M65 71Q96 64 119 66" fill="none" stroke="#969fae" strokeWidth="1.2"/>
        <path d="M70 72Q94 67 118 68" fill="none" stroke="#0c121b"/>
        {[92,427].map(x=>
          <g key={x} clipPath={url("Wheel"+x)}>
            <g transform={"rotate("+roll+" "+x+" 136)"}>
              <use href={"#"+id+"Art"}/>
              <path d={"M"+(x-14)+" 108l5-1"} stroke="#93a0ab" strokeWidth="1.3" opacity=".65"/>
            </g>
            <path d={"M"+(x-19)+" 132a19.5 19.5 0 0 1 33-10"} fill="none" stroke="#bcc9d4" opacity=".32"/>
          </g>
        )}
        <use href={"#"+id+"Decal"} clipPath={url("Back")}/>
        {/* Recess behind the open door, upholstery, sill and steering wheel. */}
        <path d="M139 51Q166 19 193 14L242 13V129H145Z" fill="#070b11" stroke="#424952" strokeWidth="2"/>
        <path d="M151 57Q167 32 197 18H234V84H160Z" fill={url("Glass")}/>
        <path d="M216 41Q215 32 228 34L231 40L230 85L191 91L185 83L213 77Z" fill="#29303c" stroke="#050708" strokeWidth="3"/>
        <path d="M147 56L174 62L174 77L151 82" fill="#161b22" stroke="#3a4249"/>
        <ellipse cx="172" cy="57" rx="4" ry="14" transform="rotate(-32 172 57)" stroke="#060709" strokeWidth="4" fill="none"/>
        <path d="M150 124H239M155 120H214" stroke="#667385" strokeWidth="1.5"/>
      </g>
      <g clipPath={url("Window")}>{children}</g>
      <g transform={body}>
        <g transform={"translate(142 52) matrix("+plane+" "+(.09*sweep)+" 0 "+(1+.085*sweep)+" 0 0) translate(-142 -52)"}>
          <path d="M142 51Q162 25 190 14Q212 10 240 12L241 126H145Z" fill="none" stroke="#090e14" strokeWidth={4+7*sweep}/>
          <path d={glass} fill="#7bb9dd" fillOpacity=".08" stroke="#404858" strokeWidth="2"/>
          <path d="M166 32L155 53H162L177 25ZM189 19L171 53H175L194 17Z" fill="#badbf4" opacity=".11"/>
          <use href={"#"+id+"Decal"} clipPath={url("Front")}/>
          <path d="M155 56L172 62" stroke="#0c0e12" strokeWidth="7"/>
          <rect x="141" y="45" rx="4" width="24" height="14" fill="#11151b" stroke="#040506" strokeWidth="2"/>
          <path d="M143 47H161L163 51" fill="none" stroke="#777e8a"/>
          <path d="M238 16V124" stroke="#777e8a" strokeWidth={1+sweep}/>
        </g>
        <path d="M185 8V4Q185 2 189 2H237Q241 2 241 5V8Z" fill="#111827" stroke="#070909"/>
        {[red,blue].map((intensity,i)=>
          <g key={i}>
            <rect x={188+i*26} y="3" width="23" height="4" rx="1.5" fill={i?"#173768":"#732032"}/>
            <g opacity={intensity}>
              <ellipse cx={199+i*26} cy="6" rx="50" ry="28" fill={url("Glow"+i)}/>
              <rect x={189+i*26} y="3.5" width="20" height="2.8" rx="1.3" fill="white"/>
              <ellipse cx="18" cy={84+i*14} rx="23" ry="18" fill={url("Glow"+i)}/>
              <path d={"M13 "+(84+i*14)+"h9"} stroke="white" strokeWidth="2.5"/>
            </g>
          </g>
        )}
      </g>
    </g>
  );
}

// Supplied turntable views. All five are drawn with readable lettering.
export const towArt = [0, 1, 2, 3, 4].map(i => `/images/winter/kit/joyride/tow-${i}.webp`);
export const elfArt = "/images/winter/kit/joyride/elf.webp";
const wheels = [115, 316, 452, 525, 598];
const towScale = towWidth / 700;
const ground = 838 * 700 / 1792;
const cabX = 219 * towScale;
const hookX = 665 * towScale;
type Motion = ReturnType<typeof traffic>;

function ElfFrame({frame, x, y, size}: {frame: number; x: number; y: number; size: number}) {
  const pose = ["climb","run","run","stand","reach","attach","return","return"][frame];
  return <g transform={`translate(${x} ${y}) scale(${size})`} data-joy-actor={elf} data-pose={pose} data-frame={frame}>
    <svg x="-140" y="-308" width="280" height="320" overflow="hidden"
      viewBox={`${frame%4*280} ${Math.floor(frame/4)*320} 280 320`}>
      <use href="#joyElf"/>
    </svg>
  </g>;
}

// The elf steps down from the running board, catches the hanging hook,
// clips the chain to the front bumper and climbs back into the cab.
function TowOperator({t}: {t: number}) {
  const outside = ease(t,19.4,19.84) - ease(t,23.52,23.95);
  if (outside === 0) return null;
  const there = phase(t,19.84,20.69);
  const back = phase(t,21.97,23.52);
  const stride = (there+back)*9;
  const move = Math.floor(stride)%2;
  // Cell 4 has a grip 102 px right of centre, cell 5 ends in a
  // chain link 128 px right of centre. The sprites render at 1:2.
  const x = mix(cabX+21*outside, hookX-51, there-back) + 33*(ease(t,20.92,21.09)-back);
  const frame = outside<1 ? 0 : there<1 ? 1+move : t<20.99 ? 4 :
    t<21.73 ? 5 : t<21.97 ? 3 : 6+move;
  const bounce = 11*Math.sin(Math.PI*stride)**2;
  const y = -59*(1-outside) - 29*4*outside*(1-outside) - bounce;
  return <>
    <ellipse cx={x} rx="55" ry="9" opacity={outside} fill="url(#joyShade)"/>
    <ElfFrame x={x} y={y} frame={frame} size={mix(.27,.5,outside)}/>
  </>;
}

export function Wrecker({ time:t, motion:m, pitch, light }: {
  time: number; motion: Motion; pitch: number; light: number;
}) {
  const view = t < 17.71 ? 0 : t < 17.83 ? 1 : t < 17.95 ? 2 : t < 18.08 ? 3 : 4;
  const roll = m.tow*180/(Math.PI*44*towScale);
  const swing = Math.cos(m.cab*1.28);
  // Rotate the attachment point (21,198) about 3935’s rear axle.
  const a = pitch * Math.PI / 180;
  const x = (towWidth+374-353*Math.cos(a)+31*Math.sin(a))/towScale;
  const y = ground + (-7-353*Math.sin(a)-31*Math.cos(a))/towScale;
  const grip = mix(665,x-32,m.latch);
  const height = mix(mix(153,ground-117/towScale,m.hook),y,m.latch);
  const cab = t<=19.4 || t>=23.95;
  return <g data-tow-view={view} data-tow-phase={t<18.08?"turn":t<backedIn?"reverse":t<coupled?"connect":t<24.6?"lift":"tow"}>
    <g transform={`scale(${towScale}) translate(0 ${-ground})`}>
      {view !== 4 ? <image href={towArt[view]} width="700" height="350"/> : <>
        <defs>
          <image id="joyTow" href={towArt[4]} width="700" height="350"/>
          <clipPath id="joyBody"><path d="M0 0H700V110H650V167H700V350H0Z"/></clipPath>
          <clipPath id="joyHook"><rect x="650" y="110" width="38" height="57"/></clipPath>
          <clipPath id="joyTowCab"><rect x="189" y="120" width="61" height="104" rx="4"/></clipPath>
          <clipPath id="joyTowGlass"><rect x="190" y="122" width="59" height="34" rx="4"/></clipPath>
          {wheels.map(x => <clipPath key={x} id={`joyHub${x}`}><circle cx={x} cy="282" r="28"/></clipPath>)}
        </defs>
        <use href="#joyTow" clipPath="url(#joyBody)"/>
        {wheels.map(x => <g key={x} clipPath={`url(#joyHub${x})`}>
          <use href="#joyTow" transform={`rotate(${roll} ${x} 282)`}/>
        </g>)}
        {m.cab>0 && <>
          <rect x="189" y="120" width="61" height="104" rx="4" fill="#1b1720"/>
          <g transform={`translate(189 120) scale(${swing} 1) translate(-189 -120)`}>
            <use href="#joyTow" clipPath="url(#joyTowCab)"/>
          </g>
        </>}
        {cab && <g clipPath="url(#joyTowGlass)">
          <ElfFrame frame={3} x={218} y={204} size={.31}/>
        </g>}
        <path d={`M665 106L${grip} ${height-31}`} stroke="#272635" strokeWidth="6"/>
        <path d={`M665 106L${grip} ${height-31}`} stroke="#babdce" strokeWidth="2"/>
        <g transform={`translate(${grip-665} ${height-153})`}>
          <use href="#joyTow" clipPath="url(#joyHook)"/>
        </g>
        {t>=coupled && <g data-coupled="true">
          <path d={`M${grip} ${height+3}L${x} ${y}`} fill="none" stroke="#131624" strokeWidth="8"/>
          <path d={`M${grip} ${height+3}L${x} ${y}`} fill="none" stroke="#d5d9e0" strokeWidth="3" strokeDasharray="5 4"/>
        </g>}
        <ellipse cx="219" cy="91" rx="72" ry="32" fill="url(#joyLight)" opacity={light}/>
      </>}
    </g>
    {view===4 && <TowOperator t={t}/>}
  </g>;
}
