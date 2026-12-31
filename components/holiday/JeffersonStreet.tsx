import Medic3935 from "./Medic3935";
import styles from "./VisitorGreeting.module.css";

// A southward view looking down Jefferson at Washington. Use the District 39
// street layout, compressing the blocks toward Madison and White into a
// backdrop. West is screen right. Everything here is decorative and local.
function Paint() {
  return (
    <defs>
      <linearGradient id="jefferson" x2="0" y2="1">
        <stop stopColor="#a98ba0" /><stop offset=".4" stopColor="#363762" />
        <stop offset=".68" stopColor="#22243e" /><stop offset="1" stopColor="#0a1029" />
      </linearGradient>
      <linearGradient id="washington">
        <stop stopColor="#50568b" /><stop offset=".32" stopColor="#84555a" />
        <stop offset=".51" stopColor="#292846" /><stop offset=".8" stopColor="#645074" />
        <stop offset="1" stopColor="#2b3465" />
      </linearGradient>
      <linearGradient id="glass" x1="0" x2=".15" y2="1">
        <stop stopColor="#ff924a" /><stop offset=".38" stopColor="#ffdc86" /><stop offset="1" stopColor="#fff0b6" />
      </linearGradient>
      <linearGradient id="brick" x2=".12" y2="1">
        <stop stopColor="#632b3c" /><stop offset=".4" stopColor="#ac5040" /><stop offset="1" stopColor="#491f32" />
      </linearGradient>
      <linearGradient id="zinc" x2=".2" y2="1">
        <stop stopColor="#7ab8cc" /><stop offset=".45" stopColor="#327280" /><stop offset="1" stopColor="#182944" />
      </linearGradient>
      <radialGradient id="lantern">
        <stop stopColor="#fff" /><stop offset=".07" stopColor="#fff8bd" />
        <stop offset=".22" stopColor="#ffb342" stopOpacity=".72" /><stop offset="1" stopColor="#ff9433" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="red-beacon">
        <stop stopColor="#fff0aa"/><stop offset=".19" stopColor="#ff4b1c"/><stop offset=".48" stopColor="#ff2218" stopOpacity=".62"/><stop offset="1" stopColor="#ff2400" stopOpacity="0"/>
      </radialGradient>
      <pattern id="masonry" width="16" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0H16M0 4H16M4 0V4M12 4V8" stroke="#eb9772" strokeOpacity=".26" fill="none"/>
      </pattern>
      <pattern id="standing-seam" width="13" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-21)">
        <path d="M0 0V9" stroke="#a9d7eb" strokeWidth="2.2" opacity=".48"/>
      </pattern>
      <g id="street-window">
        <path d="M0 0Q6-4 12 0V22H0Z" fill="url(#glass)" stroke="#fce1ab" strokeWidth="2" />
        <path d="M0 10H12M6 0V22" stroke="#6c3c3b" strokeWidth="1.8"/>
        <path d="M-3 24H15" stroke="#f0c488" strokeWidth="2"/>
      </g>
      <g id="maple">
        <path fill="#1e2951" d="M-40 0q-6-13 5-19-4-11 9-12-2-14 14-12 11-15 23-3 17-5 19 10 11 2 9 14 16 12 0 25Z"/>
        <path fill="#0b1935" d="M-39 2q2-22 18-16 3-25 24-20 14-9 24 11 18-1 18 21Z"/>
        <path stroke="#09142d" strokeWidth="5" d="M1-21V18m0-18-13-14M1-9l11-12"/>
      </g>
      <g id="street-lamp">
        <path d="M0 0V-76Q0-91 22-91" fill="none" stroke="#15162d" strokeWidth="4.5"/>
        <path d="M2 0V-76Q2-89 22-89" fill="none" stroke="#abb7db" strokeWidth="1.4"/>
        <ellipse cy="-89" cx="24" rx="9" ry="3.2" fill="#fffcce"/>
        <circle cy="-88" cx="24" r="38" fill="url(#lantern)"/>
        <ellipse cx="24" rx="57" ry="14" fill="url(#lantern)" opacity=".44" />
      </g>
      <g id="car">
        <ellipse rx="28" ry="4" fill="#0b112e"/>
        <path d="M-24-4v-8l9-2 6-7h17l7 7 11 3v7Z" fill="currentColor" stroke="#090e22" strokeWidth="2" />
        <path d="M-12-14l5-6H6l6 6Z" fill="#192442" />
        <path d="M-10-20H7M16-13h8" stroke="#c4cdff" strokeWidth="1.6" />
        <path d="M21-10h5" stroke="#ffe997" strokeWidth="3" />
        <circle cx="-14" cy="-4" r="5" fill="#080e20"/><circle cx="15" cy="-4" r="5" fill="#080e20"/>
      </g>
    </defs>
  );
}

function Horizon() {
  return (
    <>
      <path d="M0 31Q82-4 210 12T458 22Q570 34 735 14T944 7T1200 2V105H0Z" fill="#473956"/>
      <path d="M0 51Q60 28 137 33T360 35T597 43T861 33T1200 27V105H0Z" fill="#211c42"/>
      {Array.from({ length: 62 }, (_, i) => (
        <path key={i} d={`M${(i * 157) % 1200} ${30 + i * i % 26}h3m3 0h2`} stroke={i % 4 ? "#ffc074" : "#bbddff"} strokeWidth="2" />
      ))}
      {[15,70,129,213,277,312,368,412,535,558,640,669,730,796,864,922,1012,1084,1149,1199].map((x,i) =>
        <use key={x} href="#maple" transform={`translate(${x} ${63 - (i * 11) % 21}) scale(${.7 + (i % 4) * .24})`} />
      )}
      {/* Zion on W White, clock faces and four corner pinnacles. */}
      <g transform="translate(979 0)">
        <path d="M-140 123V54L-61 7 26 60V123Z" fill="#3c233b"/>
        <path d="M-147 57L-68 4H-4L73 54H13L-65 12-143 62Z" fill="url(#zinc)" />
        <path d="M-112 50h34v53h-34Z" fill="#18233e" />
        {[-105,-82,-59].map(x => <use href="#street-window" key={x} x={x} y="58"/>)}
        <path d="M-28 98V-1H18V98Z" fill="url(#brick)" />
        <path d="M18-1L34 10V106L18 98Z" fill="#382139"/>
        <path d="M-32 0L-5-89 23 0ZM-33 0L-29-34-24 0M13 0L18-34 23 0M23 4L32-22 37 10" fill="url(#zinc)" stroke="#a0b9cd" strokeWidth="1.4" />
        <path d="M-5-87V-104M-11-98H1M-33 0H22M-32 35H21" stroke="#ffdfad" strokeWidth="2.8"/>
        <circle cx="-5" cy="18" r="12" fill="#142340" stroke="#f6d7a9" strokeWidth="2" />
        <path d="M-12 15L-5 18 0 11" fill="none" stroke="#ffe9b2" strokeWidth="2.4"/>
        <path d="M-17 78V56Q-17 47-5 43Q7 47 7 56V78Z" stroke="#fab66a" strokeWidth="2" fill="#281c35" />
        <path d="M-12 56H2M-12 62H2M-12 68H2" stroke="#ca8051" strokeWidth="2"/>
      </g>
      {/* Community Center and old engine house beyond E Madison. */}
      <g transform="translate(-4 -25)">
      <path d="M447 103V51L548 60V105Z" fill="url(#brick)" stroke="#231731" strokeWidth="3"/>
      <path d="M447 55L548 63M447 61L548 68" stroke="#da946c" strokeWidth="2"/>
      <path d="M464 103V73H493V103Z" fill="#c3a4a2" /><path d="M470 84h6m4 0h6" stroke="#14213b" strokeWidth="5"/>
      <path d="M498 96V28H527V96Z" fill="#aa5242" /><path d="M527 28L536 33V100L527 96Z" fill="#511e32" />
      <path d="M493 28L513 5 533 28 540 33H530Z" fill="#223455" stroke="#aacbe9" strokeWidth="1.5"/>
      <path d="M505 57V37Q512 34 520 37V57Z" fill="#14223c" stroke="#efe1cd" strokeWidth="2"/>
      <path d="M505 43H520M505 49H520M499 58H527" stroke="#e9ddcf" strokeWidth="2"/>
      <path d="M307 127V44L390 44 490 65V128Z" fill="url(#brick)" />
      <path d="M389 45L490 65V128H389Z" fill="#652d3c"/>
      <path d="M307 127V44L390 44 490 65V128Z" fill="url(#masonry)" />
      <path d="M355 16L439 27 493 65 382 47Z" fill="url(#zinc)"/>
      <path d="M355 16L439 27 493 65 382 47Z" fill="url(#standing-seam)"/>
      <path d="M303 44Q322 42 326 16H370Q371 38 393 44Z" fill="#273852" stroke="#a6b8cd" strokeWidth="2" />
      <path d="M302 45H391L492 65" stroke="#ffdbb5" strokeWidth="3.3"/>
      <path d="M412 24V3H432V28Z" fill="#f6d2ac" />
      <path d="M417 20V8M427 22V9" stroke="#1f3350" strokeWidth="4.5"/>
      <path d="M406 4L422-15 438 4Z" fill="#384764" stroke="#bac9e1" strokeWidth="1.5"/>
      {[320,359,402,430,458].map((x,i) => <use key={x} href="#street-window" x={x} y={55 + Math.max(0, i-1) * 5}/>)}
      <path d="M487 104V90H506V104M511 103V87H523V103" fill="#ffdf97"/>
      </g>
      <use href="#maple" x="271" y="89"/><use href="#maple" x="839" y="86"/><use href="#maple" x="1120" y="47"/>
    </>
  );
}

function FarCorners() {
  return (
    <>
      {/* Spike's metal roof and covered patio, southeast. */}
      <path d="M-4 166V89H450V164Z" fill="url(#brick)" />
      <path d="M-4 166V89H450V164Z" fill="url(#masonry)" />
      <path d="M450 164V89L493 84V143Z" fill="#392132"/>
      <path d="M-4 92L23 53H404L456 92Z" fill="url(#zinc)" />
      <path d="M-4 92L23 53H404L456 92Z" fill="url(#standing-seam)"/>
      <path d="M404 53L496 85 455 92Z" fill="#192743" />
      <path d="M-4 92H457M23 53H404" stroke="#dce7f7" strokeWidth="3"/>
      <path d="M210 159V113H438V159Z" fill="#231932" />
      <path d="M224 142V128H302V142ZM316 148V126H367V148Z" fill="url(#glass)" />
      <path d="M-4 100H178V150H-4Z" fill="#1b1930" />
      {[11,42,73,104,135,166,218,260,302,344,386,430].map(x =>
        <path key={x} d={`M${x} 111V157`} stroke="#643a37" strokeWidth="6" />
      )}
      <path d="M181 119L215 98H414L453 119ZM0 139H179V161H0Z" fill="#172846" stroke="#806072" strokeWidth="2"/>
      <path d="M211 119H435M201 153H440" stroke="#eba969" strokeWidth="2.2" />
      {Array.from({length:16}, (_,i) => <circle key={i} cx={216+i*14} cy={123 + (i%5) * (5-i%5) * .64} r="2.2" fill="#fff4a8" />)}
      <text x="314" y="115" fill="#ffd68f" fontSize="17" fontFamily="Georgia,serif" fontWeight="bold" letterSpacing="2" textAnchor="middle">SPIKE’S</text>

      {/* Empire Auto Sales' flag, low building and car lot, southwest. */}
      <path d="M712 133V85L759 69H1200V134Z" fill="#554964"/>
      <path d="M748 133V82H1200V133Z" fill="#a69baa" />
      <path d="M706 90L753 70H1200V84H748L706 94Z" fill="#1c2747"/>
      <path d="M752 72H1200" stroke="#ffc997" strokeWidth="3" />
      {[758,809,877,920,967,1040,1090,1141].map(x => (
        <g key={x}>
          <path d={`M${x} 99h37v22h-37Z`} fill="url(#glass)" stroke="#423555" strokeWidth="3"/>
          <path d={`M${x+18} 99v22`} stroke="#413756" strokeWidth="2" />
        </g>
      ))}
      <path d="M773 165V-8" stroke="#eedcbb" strokeWidth="3.5" />
      <circle cx="773" cy="-8" r="3.6" fill="#ffe68c"/>
      <g transform="translate(775 -4)">
        <g className={styles.flag}>
          <path d="M0 0C20-13 39 8 63-3V30C43 41 24 20 0 33Z" fill="#ce323e" />
          {[4,9,14,19,24,29].map(y => <path key={y} d={`M0 ${y}c20-13 39 8 63-3`} fill="none" stroke="#ffe7d0" strokeWidth="2.5"/>)}
          <path d="M0 0Q11-7 27-3V15Q13 11 0 18Z" fill="#1e4485" />
          <path d="M4 3L24 0M4 8L24 5M4 13L24 10" stroke="#f8e5c8" strokeWidth="2.5" strokeDasharray="2 3"/>
        </g>
      </g>
      {["#b03136","#728ec1","#ded1c2","#bf6331","#e3d5d3","#2c4c80","#ab2433"].map((c,i) =>
        <use key={c} href="#car" color={c} transform={`translate(${735+74*i} ${148 + Math.min(i,2)*5}) scale(1.36)`}/>
      )}
    </>
  );
}

function Roads() {
  return (
    <>
      <path d="M0 77H1200V320H0Z" fill="#151b36" />
      <path d="M593 41H607L843 320H357Z" fill="url(#jefferson)" />
      <path d="M547 66H648M521 95H674" stroke="#dfa481" strokeWidth="2" opacity=".78" />
      <path d="M561 76L594 41M641 76L606 41" stroke="#f4d8ab" strokeWidth="2" />
      <path d="M573 62V42H590V55M612 53V41H633V67Z" fill="#1f1d35" />
      <path d="M578 46h3m2 0h3m30 1h6m2 0h4" stroke="#ffe3a9" strokeWidth="3" />
      <ellipse cx="596" cy="50" rx="13" ry="4" fill="url(#lantern)" />
      <ellipse cx="591" cy="50" rx="9" ry="4" fill="url(#lantern)" />
      <path d="M0 175H462L563 70 432 155H0ZM1200 175H738L637 70 768 155H1200Z" fill="#ac8170" />
      <path d="M0 175H462L572 58M1200 175H738L628 58" stroke="#ffdb90" strokeWidth="3" fill="none" />
      <path d="M0 174H1200V255H0Z" fill="url(#washington)" />
      <path d="M0 175H1200M0 254H1200" stroke="#0a142b" strokeWidth="5" opacity=".75"/>
      <path d="M0 213H474M0 218H474M726 213H1200M726 218H1200M599 66L597 164M601 66L603 164M596 266L595 320M604 266L605 320" stroke="#ffbf53" strokeWidth="2.9" />
      <path d="M475 180V211M725 221V248M488 165H593M608 266H775" stroke="#f3decd" strokeWidth="5" />
      <path d="M137 254H407L313 320H0ZM1200 254H793L887 320H1200Z" fill="#60435a"/>
      <path d="M137 254H407L313 320M1200 254H793L887 320" stroke="#ba99a1" strokeWidth="6" fill="none" />
      <path d="M510 132L446 200H391M689 132L747 200H815M480 243L401 320M747 260L807 320" fill="none" stroke="#7d7bab" strokeWidth="2.2" opacity=".32" />
      <g className={styles.reflection}>
        <ellipse cx="601" cy="226" rx="155" ry="84" fill="url(#red-beacon)" opacity=".3" />
        <path d="M349 194H620L816 235H551L415 283H287L544 215Z" fill="currentColor" opacity=".36" />
      </g>
      <path d="M109 202H303M842 182H1137M668 246h67M764 232h203M328 192h56M481 282h47M499 295h82M617 303h110" stroke="#eccd9e" strokeWidth="2" opacity=".33" />
    </>
  );
}

function NearCorners() {
  return (
    <>
      {/* Central Bank's Jefferson elevation, cream trim over red brick. */}
      <path d="M-10 130L248 181V262L56 320H-10Z" fill="url(#brick)" />
      <path d="M-10 130L248 181V262L56 320H-10Z" fill="url(#masonry)" />
      <path d="M-10 133L248 180M-10 207L248 222M-10 315L248 258" stroke="#ecc69d" strokeWidth="6" />
      <path d="M-10 123L258 176V184L-10 139Z" fill="#2e2237" stroke="#fcdcaf" strokeWidth="3" />
      {[0,67,123,170,211].map((x,i) =>
        <g key={x} transform={`translate(${x} ${154 + x * .16}) scale(${2.13 - i * .31} ${1.75 - i * .21})`}>
          <use href="#street-window"/><use y="38" href="#street-window"/>
        </g>
      )}
      <g transform="translate(-6 206) skewY(3)">
        <rect width="221" height="34" fill="#054943" stroke="#e1cc93" strokeWidth="2.5" />
        <text x="127" y="24" fill="#fff4cb" fontSize="22" fontFamily="Georgia,serif" fontWeight="bold" textAnchor="middle">Central Bank</text>
      </g>
      <path d="M224 266V234Q225 222 239 225H249Q261 225 261 237V268Z" fill="#254378" stroke="#091632" strokeWidth="3" />
      <path d="M225 242H260M231 263V278M253 263V274" stroke="#14213b" strokeWidth="4"/>
      <path d="M229 231H241L236 236H229Z" fill="#c6dbff" />
      {/* Circle K canopy and pumps to the northwest. */}
      <path d="M899 225H1200V320H953Z" fill="#262238" />
      <path d="M909 191L1200 117V189L997 239Z" fill="#ffdb9f" />
      <path d="M902 161L1200 85V152L902 199Z" fill="#ca2f2f" stroke="#2c1634" strokeWidth="4"/>
      <path d="M903 185L1200 132M904 193L1200 144" stroke="#ffb13e" strokeWidth="6"/>
      <path d="M901 168L1200 94M903 195L1200 146" stroke="#fff0c2" strokeWidth="5"/>
      <path d="M955 203V272M1090 181V320" stroke="#c89988" strokeWidth="20"/>
      <path d="M948 207V270M1083 183V320" stroke="#ffedc7" strokeWidth="5"/>
      {[993,1140].map((x,i) => (
        <g key={x} transform={`translate(${x} ${221+20*i}) scale(${1+i*.43})`}>
          <path d="M-14 54V3H14V54Z" fill="#d23e34" stroke="#210e23" strokeWidth="3"/>
          <rect x="-13" y="14" width="26" height="20" fill="#ffe4b2"/>
          <path d="M-10 21H10M-15 53H15" stroke="#172443" strokeWidth="7"/>
          <path d="M14 23Q34 72 23 5L16 11" stroke="#1a162f" strokeWidth="3" fill="none"/>
          <circle cy="-20" r="26" fill="url(#lantern)"/>
        </g>
      ))}
      <g transform="translate(878 154)">
        <path d="M0 0V123" stroke="#202036" strokeWidth="16"/>
        <rect x="-30" width="60" height="59" fill="#e43124" stroke="#fff4d0" strokeWidth="3"/>
        <path d="M-28 54H28" stroke="#ffb83a" strokeWidth="6"/>
        <circle cy="24" r="21" fill="#fff5d5" />
        <path d="M-9 10V38M-8 27L6 11M-3 20L10 38" stroke="#df3324" strokeWidth="7" />
      </g>
    </>
  );
}

function FourWay() {
  return (
    <>
      <path d="M247 169L242-13M838 267L859 4" stroke="#271828" strokeWidth="8" />
      <path d="M244 169L239-13M835 267L856 4" stroke="#ae8381" strokeWidth="2" />
      <path d="M220 0H266M834 17H883M840 30H876" stroke="#372743" strokeWidth="5" />
      <path d="M-50-10Q114 37 242 0Q604 107 859 17Q1029 86 1230-9M-50 7Q104 45 242 11M858 30Q1068 92 1230 5" fill="none" stroke="#131525" strokeWidth="2.6"/>
      <path d="M600 57V78" stroke="#101222" strokeWidth="5"/>
      <path d="M581 77H619V101H581Z" fill="#13203a" stroke="#bea576" strokeWidth="2"/>
      <path d="M578 75H621V80H578Z" fill="#ecac56" />
      <circle cx="591" cy="89" r="6" fill="#99251e"/><circle cx="609" cy="89" r="6" fill="#99251e"/>
      <g className={styles.beacon}>
        <circle cx="591" cy="89" r="24" fill="url(#red-beacon)" />
        <circle cx="609" cy="89" r="24" fill="url(#red-beacon)" />
      </g>
      <use href="#street-lamp" transform="translate(429 166) scale(.86)"/>
      <use href="#street-lamp" transform="translate(758 167) scale(-.88 .88)"/>
      <use href="#street-lamp" transform="translate(540 98) scale(.36)" />
      <use href="#street-lamp" transform="translate(679 124) scale(-.52 .52)" />
      <use href="#street-lamp" transform="translate(316 292) scale(1.28)"/>
      <use href="#street-lamp" transform="translate(901 301) scale(-1.37 1.37)"/>
    </>
  );
}

function Signs() {
  return (
    <g fontFamily="Arial,sans-serif" fontWeight="bold" textAnchor="middle">
      <path d="M785 153V277M839 193V278" stroke="#191d33" strokeWidth="7"/>
      <path d="M783 153V277M837 193V278" stroke="#d3c9c2" strokeWidth="2"/>
      <path d="M722 138H843V161H722Z" fill="#006445" stroke="#fcfbe2" strokeWidth="2.5"/>
      <text x="782" y="155" fontSize="16" fill="#fff">Washington St</text>
      <path d="M772 167H798L815 184V210L798 227H772L755 210V184Z" fill="#c62e29" stroke="#fff8e4" strokeWidth="3"/>
      <text x="785" y="204" fontSize="18" fill="#fff">STOP</text>
      <rect x="757" y="232" width="56" height="16" fill="#bc292b" stroke="#fff8e4" strokeWidth="2"/>
      <text x="785" y="244" fontSize="10" fill="#fff">ALL WAY</text>
      <g transform="translate(462 0)">
        <rect x="355" y="188" width="50" height="49" rx="4" fill="#fffae5" stroke="#202039" strokeWidth="3"/>
        <text x="380" y="201" fontSize="9" fill="#10142b">ILLINOIS</text>
        <text x="380" y="231" fontSize="26" fill="#10142b">158</text>
        <path d="M355 240H405V257H355Z" fill="#fffae5"/>
        <path d="M362 248H398M368 243L362 248 368 253M392 243L398 248 392 253" fill="none" stroke="#12172f" strokeWidth="3"/>
      </g>
    </g>
  );
}

export default function JeffersonStreet() {
  return (
    <svg className={styles.town} aria-hidden="true" viewBox="0 0 1200 320" preserveAspectRatio="none">
      <Paint />
      <Horizon />
      <Roads />
      <FarCorners />
      <FourWay />
      <g className={styles.ambulance}>
        <Medic3935 />
      </g>
      <NearCorners />
      <Signs />
    </svg>
  );
}
