import { useId, type ReactNode } from "react";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const pickupArt = "/images/winter/kit/police-truck/millstadt_police_truck_side_empty.webp";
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

// A curved-fender recovery truck. Its crane, cable and hook are all in truck space,
// so the towing line can attach at (390, 94 + 44 * hook) without a second transform.
export function Wrecker({ roll, light, hook }: { roll: number; light: number; hook: number }) {
  const id = "joyWrecker" + useId().replace(/[^a-z0-9]/gi, "");
  const url = (key: string) => "url(#" + id + key + ")";
  const y = 94 + 44 * clamp(hook);
  const amber = Math.max(clamp(1-Math.abs(2*light-1)),clamp(2*light-1));
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id+"Red"} x2=".07" y2="1">
          <stop stopColor="#ff7662"/><stop offset=".1" stopColor="#ea3029"/>
          <stop offset=".49" stopColor="#c4131a"/><stop offset=".8" stopColor="#9b0d1d"/>
          <stop offset="1" stopColor="#510f1c"/>
        </linearGradient>
        <linearGradient id={id+"Chrome"} x2=".03" y2="1">
          <stop stopColor="#fff8d8"/><stop offset=".25" stopColor="#c1d3d9"/>
          <stop offset=".48" stopColor="#6d818e"/><stop offset=".51" stopColor="#334753"/>
          <stop offset=".77" stopColor="#d9e2e0"/><stop offset="1" stopColor="#6e808b"/>
        </linearGradient>
        <linearGradient id={id+"Gold"} x2=".23" y2="1">
          <stop stopColor="#ffffd4"/><stop offset=".29" stopColor="#ffd177"/>
          <stop offset=".6" stopColor="#d28d37"/><stop offset=".82" stopColor="#ffdc85"/>
          <stop offset="1" stopColor="#8d4d21"/>
        </linearGradient>
        <linearGradient id={id+"Glass"} x1=".12" y1="0" x2=".8" y2="1">
          <stop stopColor="#446679"/><stop offset=".47" stopColor="#162e3b"/>
          <stop offset="1" stopColor="#0a1924"/>
        </linearGradient>
        <radialGradient id={id+"Tyre"} cx=".39" cy=".24" r=".79">
          <stop stopColor="#58616d"/><stop offset=".72" stopColor="#22232b"/><stop offset="1" stopColor="#0f131c"/>
        </radialGradient>
        <radialGradient id={id+"Glow"}>
          <stop stopColor="#fffcdc"/><stop offset=".17" stopColor="#ffda56"/>
          <stop offset=".44" stopColor="#ffa428" stopOpacity=".7"/><stop offset="1" stopColor="#f9821c" stopOpacity="0"/>
        </radialGradient>
        <g id={id+"Wheel"}>
          <circle r="29" fill={url("Tyre")} stroke="#0e1822" strokeWidth="2"/>
          <circle r="27" fill="none" stroke="#0b111a" strokeWidth="3.5" strokeDasharray="1 4.3"/>
          <circle r="24.5" fill="none" stroke="#444952"/>
          <circle r="20.7" fill="#ede0bc" stroke="#121825" strokeWidth="2"/>
          <circle r="17.5" fill={url("Chrome")} stroke="#fef2cc"/>
          <circle r="14" fill="#850e18" stroke="#252433" strokeWidth="1.5"/>
          <circle r="11.8" stroke="#f94838" fill="none"/>
          {[0,60,120,180,240,300].map(a=>
            <g key={a} transform={"rotate("+a+")"}>
              <circle cy="-10" r="1.4" fill="#ecd89f"/>
              <path d="M0-24L1-23" stroke="#797a7b" strokeWidth="1.5"/>
            </g>
          )}
          <circle r="7.5" fill={url("Gold")} stroke="#602a22"/>
          <circle r="5" fill={url("Chrome")} stroke="#fff8dd"/>
        </g>
        <g id={id+"Flake"} stroke="#ffedbd" strokeWidth="1.65" fill="none">
          {[0,60,120,180,240,300].map(a=>
            <path key={a} d="M0 0V-11M-3-9L0-6L3-9" transform={"rotate("+a+")"}/>
          )}
        </g>
        <g id={id+"Wreath"}>
          <circle r="12" fill="none" stroke="#082828" strokeWidth="8"/>
          {[0,30,60,90,120,150,180,210,240,270,300,330].map((a,i)=>
            <g key={a} transform={"rotate("+a+")"}>
              <path d="M-5-12L-3-16L-2-14L3-17L2-14L6-14L1-9L-1-11L-4-9Z"
                fill={i%2?"#227457":"#16523d"}/>
              <path d="M-3-13L1-14" stroke="#74b280" strokeWidth="1.3"/>
              <circle cy="-12" cx="1" r="1.65" fill={i%3?"#fb3530":"#ffe099"}/>
            </g>
          )}
          <path d="M0-11L-6-4L-6-7L-9-6L-3-13L-10-12L-9-18L-1-15L7-18L9-12L2-13L8-5L5-6L4-4Z"
            fill="#ec2026" stroke="#7a0a17"/>
          <circle cy="-14" r="2.6" fill="#ffba45"/>
        </g>
      </defs>

      {/* Axles, undercarriage, running board and mud flaps. */}
      <path d="M18 116L361 113V138H351V152L344 151V140L41 137L23 142Z" fill="#161b23" stroke="#081522" strokeWidth="2"/>
      <path d="M93 137H276L266 145H114Q102 145 93 137Z" fill="#323942" stroke="#151927" strokeWidth="2"/>
      <path d="M99 137H266" stroke="#91a3aa" strokeWidth="2"/>
      <path d="M271 136Q269 93 314 93Q356 95 355 138Z" fill="#10131c"/>
      <path d="M277 135V150L272 149L269 136" fill="#252c38"/>

      {/* Rear lifting gear. A gold sheave and two strands keep the hook lined up. */}
      <g fill="none" stroke="#1b2431">
        <path d="M220 96L243 38L298 91M221 64L382 9M238 45L382 14" strokeWidth="3.3"/>
        <path d="M221 63L382 8" stroke="#bfc8c7"/>
        <path d={"M390 13V"+(y-9)} strokeWidth="3.6"/>
        <path d={"M391 13V"+(y-9)} stroke="#cbd4ce" strokeWidth="1.2"/>
      </g>
      <path d="M212 92L234 38Q241 31 247 38L301 91H288L242 49L229 90Z" fill={url("Red")} stroke="#461727" strokeWidth="2.4"/>
      <path d="M221 84L240 41L285 82" stroke="#ffcf86" strokeWidth="2" fill="none"/>
      <circle cx="241" cy="41" r="4.7" fill={url("Chrome")} stroke="#262538" strokeWidth="2"/>
      <path d="M222 85L373 7L387 20L242 105Z" fill="#82131b" stroke="#331626" strokeWidth="3"/>
      <path d="M225 85L375 8L380 14L236 94Z" fill="#e63827"/>
      <path d="M234 86L372 13" stroke={url("Gold")} strokeWidth="3"/>
      <path d="M243 98L378 21" stroke="#ff8055" strokeWidth="1.6"/>
      <path d="M301 89L335 44" stroke="#151f2a" strokeWidth="9"/>
      <path d="M303 87L335 45" stroke="#d3dada" strokeWidth="5"/>
      <path d="M301 91L319 66" stroke="#731119" strokeWidth="13"/>
      <path d="M301 90L320 65" stroke="#eb382d" strokeWidth="8"/>
      <path d="M300 89L318 65" stroke="#ff9370" strokeWidth="1.6"/>
      <circle cx="335" cy="44" r="6" fill={url("Gold")} stroke="#3b2023" strokeWidth="2"/>
      <circle cx="335" cy="44" r="2.7" fill="#202433"/>
      <path d="M340 26L370 11L380 23L347 42Z" fill="#f7d693" stroke="#481e23" strokeWidth="1.6"/>
      <path d="M348 23L350 39M358 18L360 33M368 13L370 27" stroke="#a11521" strokeWidth="5" strokeLinecap="butt"/>
      <circle cx="382" cy="13" r="10.5" fill={url("Red")} stroke="#351420" strokeWidth="2.5"/>
      <circle cx="382" cy="13" r="6.9" fill={url("Gold")} stroke="#6f3026"/>
      <circle cx="382" cy="13" r="3.1" fill="#232432" stroke="#fff3bf"/>
      <g transform={"translate(390 "+y+")"}>
        <path d="M-4-19H4L6-13L3-8H-3L-6-13Z" fill={url("Gold")} stroke="#301d21" strokeWidth="1.8"/>
        <circle cy="-13" r="2" fill="#39211d"/>
        <path d="M0-8V-5C-9-4-8 7 0 7Q7 7 7-2" stroke="#1b2230" strokeWidth="5.4" fill="none"/>
        <path d="M0-8V-5C-9-4-8 7 0 7Q7 7 7-2" stroke={url("Chrome")} strokeWidth="3.4" fill="none"/>
      </g>

      {/* Cable drum, exposed ratchet, exhaust stack. */}
      <rect x="222" y="68" width="47" height="22" rx="5" fill="#27323d" stroke="#0c1623" strokeWidth="2"/>
      <path d="M229 71V86M233 71V86M237 71V86M241 71V86M245 71V86M249 71V86M253 71V86M257 71V86"
        fill="none" stroke="#83919b" strokeWidth="2.4"/>
      <circle cx="269" cy="79" r="13.5" fill={url("Red")} stroke="#451524" strokeWidth="2"/>
      <circle cx="269" cy="79" r="9.5" fill="#3b3238" stroke="#f4cc82" strokeWidth="2"/>
      <path d="M263 76L275 82M266 85L272 73" stroke="#82858b" strokeWidth="3"/>
      <circle cx="269" cy="79" r="3" fill="#e8bc6c"/>
      <path d="M209 89V37Q209 26 221 23L224 30L218 34V91Z" fill={url("Chrome")} stroke="#2c2430" strokeWidth="2"/>
      <path d="M212 39V78" stroke="#f1f6eb" strokeWidth="2"/>

      {/* Cherry-red recovery body with ribbed lockers and swept rear arch. */}
      <path d="M202 84H357Q364 85 364 92V132L350 136Q346 103 315 103Q285 103 280 136H203Z"
        fill={url("Red")} stroke="#46121f" strokeWidth="2.5"/>
      <path d="M205 87H362V94H205Z" fill="#ffe0a0"/>
      <path d="M206 96H360" stroke="#7d1320" strokeWidth="1.4"/>
      <path d="M212 100H268V132H212Z" fill="#98131b" stroke="#661124" strokeWidth="1.6"/>
      <path d="M214 102H267M214 102V129M241 102V130" stroke="#f46f49" fill="none"/>
      <path d="M219 109H233M219 114H233M219 119H233M219 124H233" stroke="#640f18" strokeWidth="2.3"/>
      <use href={"#"+id+"Flake"} transform="translate(254 116) scale(.86)"/>
      <path d="M342 106H359V115H349Z" fill="#510e16"/>
      <rect x="357" y="99" width="8" height="20" rx="2.5" fill="#5e1d2a" stroke="#eac987" strokeWidth="2"/>
      <path d="M361 103V111" stroke="#ff5d42" strokeWidth="4"/>
      <rect x="349" y="128" width="22" height="10" rx="3" fill={url("Chrome")} stroke="#202535" strokeWidth="2"/>
      <path d="M272 135Q272 96 314 96Q350 96 355 134L348 135Q344 106 315 106Q286 106 281 135Z"
        fill={url("Red")} stroke="#501524" strokeWidth="2"/>
      <path d="M275 130Q279 99 315 99Q346 99 352 129" stroke="#ffca8b" strokeWidth="2" fill="none"/>
      <path d="M215 84Q217 79 227 82Q232 77 244 82H260L258 86H215ZM309 83Q315 79 326 82Q337 76 342 81Q355 79 359 84L352 86H310Z"
        fill="#f5fbff" stroke="#b5d3db"/>

      {/* Cab and driver. */}
      <path d="M92 82L109 40Q115 27 133 27H188Q205 27 206 47L209 130Q209 136 202 136H97Z"
        fill={url("Red")} stroke="#461323" strokeWidth="3"/>
      <path d="M98 75L113 41Q120 34 129 34H189Q199 35 200 45L202 76Z" fill="#ffe4ae" stroke="#89201e" strokeWidth="2"/>
      <path d="M104 70L117 44L126 41L117 70ZM124 70L132 42Q133 40 141 40H187Q194 40 194 46V70Z"
        fill={url("Glass")} stroke="#411d29" strokeWidth="2.4"/>
      <path d="M183 58L192 56V70H180Z" fill="#5a2527"/>
      <path d="M142 69L130 53M132 66L144 58" stroke="#0b1720" strokeWidth="3.5" fill="none"/>
      <path d="M146 70Q151 58 169 58Q180 59 184 70Z" fill="#197157" stroke="#102628" strokeWidth="1.7"/>
      <path d="M169 66L157 70H143L139 65L158 62" fill="#176849" stroke="#0b342c" strokeWidth="2"/>
      <path d="M143 62Q138 56 135 61Q131 67 142 68Z" fill="#af5a24" stroke="#341925"/>
      <path d="M160 62L177 57L179 63L166 68Z" fill="#e92726" stroke="#771521"/>
      <path d="M153 49C153 37 175 38 175 51Q175 61 164 63L154 59Z" fill="#ecab78" stroke="#593123" strokeWidth="1.4"/>
      <path d="M169 50Q176 49 173 55L168 56Q161 64 155 57L152 54Q149 63 159 66Q171 67 176 57L175 47Z"
        fill="#f4e7c9" stroke="#6e4932" strokeWidth="1.1"/>
      <circle cx="156.5" cy="51" r="1.4" fill="#251c21"/>
      <ellipse cx="153" cy="55" rx="3.6" ry="2.7" fill="#dd7349"/>
      <path d="M154 58Q158 55 162 57Q157 61 154 58Z" fill="#fff6db"/>
      <path d="M151 47Q157 35 175 42L182 48L172 46L171 49Z" fill="#d92225" stroke="#5c1420"/>
      <path d="M152 46L174 48" stroke="#fff1cb" strokeWidth="4"/>
      <circle cx="182" cy="48" r="3.1" fill="#fff1cb"/>
      <path d="M137 41L126 69H132L144 41ZM149 41L137 69H140L152 41Z" fill="#d8f8f5" opacity=".17"/>
      <path d="M122 72H195" stroke="#7f371d" strokeWidth="2"/>
      <path d="M125 74H197" stroke="#ffecb9" strokeWidth="2"/>
      <path d="M110 65L99 54V47" stroke="#18262e" strokeWidth="3" fill="none"/>
      <rect x="93" y="44" width="11" height="16" rx="4" fill={url("Chrome")} stroke="#3c2631" strokeWidth="2"/>
      <path d="M103 39Q110 21 128 21L185 21Q202 21 209 37L193 32L124 32Z"
        fill={url("Red")} stroke="#511821" strokeWidth="2"/>
      <path d="M106 32Q110 23 123 23Q130 17 144 22H178Q193 17 202 28L197 30L188 28Q183 34 176 29H131L120 31Z"
        fill="#f4fcff" stroke="#c8e1e5"/>
      <path d="M144 22H170V18H144Z" fill={url("Chrome")} stroke="#172332"/>
      <path d="M148 18L149 10Q157 1 165 10L166 18Z" fill="#ed8519" stroke="#743520" strokeWidth="2"/>
      <path d="M152 15L153 10H157" stroke="#fff9b7" strokeWidth="2.6" fill="none"/>
      <g opacity={amber}>
        <ellipse cx="157" cy="13" rx="31" ry="21" fill={url("Glow")}/>
        <ellipse cx="157" cy="13" rx="6.5" ry="4" fill="#fffbd5"/>
      </g>

      {/* Gold leaf sign on a recessed door panel. */}
      <path d="M114 77H200V125Q200 132 193 132H119L113 124Z" fill="#91101a" stroke="#62131d" strokeWidth="2"/>
      <path d="M120 81H194V124L190 128H123L118 123Z" fill={url("Red")} stroke="#e8ad60" strokeWidth="1.3"/>
      <path d="M126 86H147L155 83L163 86H185M128 122H145L155 125L165 122H185"
        stroke="#ffd684" strokeWidth="1.4" fill="none"/>
      <path d="M184 79H196" stroke="#612022" strokeWidth="4"/>
      <path d="M184 78H195" stroke="#dce7df" strokeWidth="2.4"/>
      <g fontFamily="Georgia, Times New Roman, serif" textAnchor="middle" fontWeight="900" fill="#fff3c2"
        stroke="#69101c" paintOrder="stroke" strokeWidth="2">
        <text x="156" y="101" fontSize="14" textLength="71" lengthAdjust="spacingAndGlyphs">NORTH POLE</text>
        <text x="156" y="117" fontSize="15.5" textLength="62" lengthAdjust="spacingAndGlyphs">TOWING</text>
      </g>

      {/* Rounded hood, chrome vents, headlamp, bumper and holly. */}
      <path d="M12 129V89Q13 79 27 76L100 69Q111 69 114 80V131Z" fill={url("Red")} stroke="#491322" strokeWidth="2.6"/>
      <path d="M19 84L111 76L112 82L21 90Z" fill="#ffe2a7" stroke="#a13e1e"/>
      <path d="M27 80L97 73" stroke="#ffae7a" strokeWidth="2"/>
      <path d="M17 126V92L29 91L30 126Z" fill="#14202c" stroke={url("Chrome")} strokeWidth="4"/>
      <path d="M22 96V123M26 95V122" stroke="#b8c3c2" strokeWidth="1.5"/>
      {[83,89,95,101].map(x=>
        <path key={x} d={"M"+x+" 87l2 12"} stroke="#69111c" strokeWidth="3"/>
      )}
      <path d="M27 134Q25 95 64 94Q94 93 106 122L113 130V135H99Q92 105 66 105Q38 105 34 135Z"
        fill={url("Red")} stroke="#581628" strokeWidth="2.5"/>
      <path d="M31 127Q36 97 65 97Q91 97 102 121L108 130" stroke="#ffb475" strokeWidth="2" fill="none"/>
      <path d="M12 118L29 115L36 127L28 134L9 130Z" fill="#8f1520" stroke="#421929" strokeWidth="2"/>
      <ellipse cx="33" cy="94" rx="9.2" ry="10" fill={url("Chrome")} stroke="#501a24" strokeWidth="2"/>
      <ellipse cx="30" cy="94" rx="5.5" ry="7" fill="#fff1b8" stroke="#bb8634" strokeWidth="1.6"/>
      <ellipse cx="28" cy="93" rx="3" ry="5.4" fill="#fffce7"/>
      <rect x="1" y="128" width="36" height="11" rx="3" fill={url("Chrome")} stroke="#192633" strokeWidth="2"/>
      <path d="M6 130H29" stroke="#fffbda" strokeWidth="1.5"/>
      <path d="M105 135H229L225 141H111Z" fill={url("Chrome")} stroke="#242533" strokeWidth="1.5"/>
      <use href={"#"+id+"Wreath"} transform="translate(15 107) scale(.77 .95)"/>
      {[66,315].map(x=>
        <g key={x} transform={"translate("+x+" 136)"}>
          <use href={"#"+id+"Wheel"} transform={"rotate("+roll+")"}/>
          <path d="M-13-9Q-6-19 6-15M-4-3L0-4" stroke="#fff8df" strokeWidth="1.5" opacity=".82" fill="none"/>
        </g>
      )}
    </g>
  );
}
