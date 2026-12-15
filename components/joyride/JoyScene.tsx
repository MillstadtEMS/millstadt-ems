import { memo } from "react";
import { AmbulanceLenses } from "../AmbulanceBar";
import { actorArt, ActorSheets, JoyActor } from "./JoyActor";
import { elfArt, pickupArt, PolicePickup, towArt, Wrecker } from "./JoyTrucks";
import { cast, ease, exits, grinch, lead, lineAt, mix, partner, phase, pickupScale, runner, seat, somersault, towWidth, traffic } from "./story";

type Motion = ReturnType<typeof traffic>;
const town = "/images/winter/millstadt-village.webp";
const unit = "/images/winter/driveby/cartoon-ambo.webp";
const kit = "/images/winter/kit/";
const driver = kit + "driveby-riders/mylie-drive-cartoon-smile.webp";
const glass = kit + "driveby-riders/cab-glass-cartoon.webp";
const thiefFrames = [
  ...["peek","finger","shush"].map(name => `/images/winter/gift-thief/${name}.webp`),
  kit + "joyride/gift-thief-angry.webp",
];
// Anchors on the sloping roof, measured at the seat of each rider.
const roof = [
  { id: 2, x: 165, y: 30, seat: .63 },
  { id: 5, x: 256, y: 21, seat: .65 },
  { id: 1, x: 349, y: 43, seat: .67 },
] as const;
export const images = [town, unit, pickupArt, driver, glass, elfArt, ...thiefFrames, ...actorArt, ...towArt];
const transform = (x: number, y: number, scale = 1) => "translate(" + x + " " + y + ") scale(" + scale + ")";
const spin = (angle: number, x = 0, y = 0) => "rotate(" + angle + " " + x + " " + y + ")";
const tau = Math.PI * 2;
const pulse = (t: number) => .75 + .25 * Math.sin(t * tau * 1.38);
const Stage = memo(function Stage() {
  return <defs>
    <ActorSheets/>
    <image id="joyElf" href={elfArt} width="1120" height="640"/>
    {thiefFrames.map((src,i) => <image key={src} id={`joyThief${i}`} href={src} width="198" height="356.4"/>)}
    <image id="joyTown" href={town} width="2220" height="1110"/>
    <image id="joyUnit" href={unit} width="420" height="280"/>
    <linearGradient id="joyPavement" x2="0" y2="1">
      <stop stopColor="#8193ad"/><stop offset=".2" stopColor="#485778"/><stop offset=".72" stopColor="#253550"/><stop offset="1" stopColor="#7088a6"/>
    </linearGradient>
    <linearGradient id="joySnow" x2=".15" y2="1">
      <stop stopColor="#b8d3ef"/><stop offset=".23" stopColor="#f5f8ff"/><stop offset="1" stopColor="#8faccd"/>
    </linearGradient>
    <linearGradient id="joyKerb" x2="0" y2="1">
      <stop stopColor="#99afc6"/><stop offset=".23" stopColor="#536986"/><stop offset="1" stopColor="#364660"/>
    </linearGradient>
    <radialGradient id="joyLight">
      <stop stopColor="#fffac2"/><stop offset=".13" stopColor="#ffda71" stopOpacity=".75"/><stop offset="1" stopColor="#ff981f" stopOpacity="0"/>
    </radialGradient>
    <radialGradient id="joyShade">
      <stop stopColor="#091426" stopOpacity=".74"/><stop offset="1" stopColor="#091426" stopOpacity="0"/>
    </radialGradient>
    <g id="joyLamp">
      <path d="M-15 0L-7 -32L-4 -207H4L8 -32L15 0Z" fill="#162036" stroke="#090e20" strokeWidth="4"/>
      <path d="M0 -206V-33" stroke="#7987a4" strokeWidth="2"/>
      <path d="M-23 -253H23L15 -209H-15Z" fill="#fff5c5" stroke="#192335" strokeWidth="5"/>
      <path d="M-32 -252L0 -287L32 -252Z" fill="#18223a" stroke="#e7f5ff" strokeWidth="6"/>
      <circle cy="-231" r="103" fill="url(#joyLight)"/>
      <circle cy="-158" r="24" stroke="#194637" fill="none" strokeWidth="14"/>
      <path d="M0 -179L-21 -190V-167L0 -178L22 -190V-167Z" fill="#cc1c36" stroke="#880c27" strokeWidth="2"/>
      {[-2,-1,0,1,2].map(i=><circle key={i} cx={23*Math.sin(i)} cy={-158+23*Math.cos(i)} r="3" fill="#ffda72"/>)}
    </g>
  </defs>;
});

function Street({ pan, t }: { pan: number; t: number }) {
  const offset = -pan * .12;
  // Use the same red-suited, shushing visitor as the snow globe hunt.
  const gesture = t<33.28 ? 0 : t<33.48 ? 2 : t<33.68 ? 1 : 3;
  const emphasis = Math.sin(Math.PI*phase(t,34.38,34.84));
  return <>
    <rect x="-900" y="-280" width="3100" height="1320" fill="#0e2353"/>
    <use href="#joyTown" transform={transform(offset-470, -390)}/>
    <rect x="-900" y="-300" width="3100" height="720" fill="#0d2350" opacity=".24"/>
    {t>32.84 && <g transform={transform(offset+590,367)}>
      {/* The top of the snow-covered hedge is fixed to the village plate. */}
      <clipPath id="joyHedge">
        <path d="M-123 -260H123V5Q100 -4 87 -9Q60 -18 38 -11T-6 3Q-31 -4 -53 -5T-123 7Z"/>
      </clipPath>
      <g clipPath="url(#joyHedge)">
        {/* Scale the visitor and his entire rise together, behind the round hedge by the garage. */}
        <g transform={transform(42,-11,.42)}>
          <g transform={transform(-5*emphasis,181*(1-ease(t,32.84,33.59))-8*emphasis)+" "+spin(-3-3*emphasis+1.2*Math.sin(t*13))}>
            <use href={`#joyThief${gesture}`} x="-92" y="-166" data-joy-actor={grinch} data-pose="peek" data-frame={gesture}/>
          </g>
        </g>
      </g>
    </g>}
    <path d="M-900 419Q-196 386 67 407T730 406T1610 408L2420 423V525H-900Z" fill="#e8f4ff"/>
    <path d="M-900 428H2480V800H-900Z" fill="url(#joyPavement)"/>
    <path d="M-900 494H2450" stroke="#f6d884" strokeWidth="4" strokeDasharray="85 74" strokeDashoffset={pan}/>
    {[-1,0,1,2].map(i=><use key={i} href="#joyLamp" transform={transform(82+i*1105-pan*.64,425,.89)}/>)}
    <path d="M-900 557H2440V588H-900Z" fill="url(#joySnow)"/>
    <path d="M-900 585H2440V629H-900Z" fill="url(#joyKerb)"/>
    <path d="M-900 629H2440V1040H-900Z" fill="url(#joySnow)"/>
    <path d="M-900 587H2440" stroke="#f6f9ff" strokeWidth="6"/>
    <path d="M-900 606H2440" stroke="#0e2242" strokeOpacity=".44" strokeWidth="38" strokeLinecap="butt" strokeDasharray="3 129" strokeDashoffset={pan}/>
    <path d="M-900 629H2440" stroke="#405876" opacity=".45" strokeWidth="5"/>
    {Array.from({length:21},(_,i)=><ellipse key={i} cx={i*130-(pan%130)-547} cy={653+i%4*17} rx={11+i%3*8} ry="2.8" fill="#566d92" opacity=".26"/>)}
  </>;
}

function Flurry({ time, pan }: { time: number; pan: number }) {
  return <g fill="#fff">
    {Array.from({length:78}, (_,i) => {
      const z=(i*13%7)/7, y=((i*71+time*(21+z*58))%775)-30;
      const x=((8400+131*i-pan*(.16+z*.72)+13*Math.sin(time+i)-time*12)%1400)-60;
      return <circle key={i} cx={x} cy={y} r={1.1+z*3} opacity={.28+z*.55}/>;
    })}
  </g>;
}

function Powder({ x, y, age }: { x: number; y: number; age: number }) {
  const p=phase(age,0,.54);
  if (age < 0 || p === 1) return null;
  return <g transform={transform(x,y)} fill="#f4fcff" opacity={1-p*p}>
    {[-4,-3,-2,-1,1,2,3,4].map(i=><circle key={i} cx={i*(6+p*15)} cy={-4*p*(1-p)*(53-Math.abs(i)*10)} r={3+Math.abs(i)*1.1}/>)}
  </g>;
}

const floor = 489;
function ambulancePitch(t:number,m:Motion) {
  const rock = Math.sin(t*11)*Math.min(1,m.braking/35+m.departing/24);
  return 5.6*m.lift - 1.18*Math.sin(Math.PI*phase(t,3.94,4.66)) + rock*.23;
}
function Ambulance({ t, motion:m }: { t:number; motion:Motion }) {
  const road = m.ambo;
  const pitch = ambulancePitch(t,m);
  const open = ease(t,7,7.52)-ease(t,13.12,13.57);
  return <g transform={transform(road, floor-236)}>
    <ellipse cx="209" cy="238" rx="231" ry="22" fill="url(#joyShade)"/>
    <g transform={spin(pitch,374,229)}>
      <clipPath id="joyWheelbase"><rect width="420" height="236"/></clipPath>
      <use href="#joyUnit" clipPath="url(#joyWheelbase)"/>
      <g transform={`scale(${420/1152})`}><AmbulanceLenses art="classic" time={t}/></g>
      {[[158,199,22,29],[371,207,8,14]].map(([x,y,w,h])=>
        <g key={x} transform={transform(x,y)+" scale("+(w/h)+" 1) "+spin((road-365)*57/(h*1.35))}>
          {Array.from({length:8},(_,n)=><circle key={n} transform={spin(n*45)} cy={-h*.65} r={h*.071} fill="#192135"/>)}
          <path d={"M0 "+(-h*.28)+"V"+(-h*.49)} stroke="#f7fcff" strokeWidth="2.3"/>
        </g>)}
      {t<exits[0] && <g transform="translate(144.38 51.04)" data-joy-actor="6" data-pose="drive">
        <clipPath id="joyGlass"><path d="M0 5.83L12.4 4.37L70.72 3.28L40.84 45.2L12.4 42.66L0 41.93Z"/></clipPath>
        <image href={driver} width="78.75" height="49.58" clipPath="url(#joyGlass)"/>
        <image href={glass} width="78.75" height="49.58"/>
      </g>}
      <path d="M279 54L336 64L329 193L271 195Z" fill="#0c1528" stroke="#b5becc" strokeWidth="2"/>
      <clipPath id="joyRear"><path d="M279 54L336 64L329 193L271 195Z"/></clipPath>
      {t<exits[4] && <g clipPath="url(#joyRear)">
        <g transform={transform(304,208+115*open*(1-ease(t,12.1,12.54)))}>
          <JoyActor id={3} pose="shock" height={142}/>
        </g>
      </g>}
      <g transform={"translate(276 0) scale("+(1-.87*open)+" 1) translate(-276 0)"}>
        <path d="M276 120L332 125L328 188H272Z" fill="#f4dc11" stroke="#202736" strokeWidth="3"/>
        <path d="M278 119L334 124L337 63L279 53Z" fill="#61748b" fillOpacity=".15" stroke="#1b212a" strokeWidth="4"/>
        <rect x="317" y="134" width="9" height="13" rx="3" fill="#313443"/>
        <text x="301" y="165" fontFamily="Arial" fontWeight="900" textAnchor="middle" fontSize="17" fill="#191c26">3935</text>
      </g>
      {roof.map(({id,x,y,seat},i) => {
        if (t >= exits[i+1]) return null;
        // Pivot at the hips. Hands wave, hair and boots move, seats stay
        // planted on 3935. The braking reaction settles into a curb pose.
        const wave = Math.floor(t*(5+i*.45))+i;
        const sway = 2.4*Math.sin(t*7+i) - 9*Math.sin(Math.PI*phase(t,3.25,3.77));
        return <g key={id} transform={transform(x,y)+" "+spin(sway)}>
          {t<3.55 ? <g transform={transform(0,136*(1-seat))}>
            <JoyActor id={id} pose="ride" step={wave} height={136}/>
          </g> : <g transform={transform(0,39)}>
            <JoyActor id={id} pose="sit" height={168}/>
          </g>}
        </g>;
      })}
      <path d="M126 58Q214 76 303 54Q355.5 101 408 105" stroke="#11302b" strokeWidth="4" fill="none"/>
      {Array.from({length:15},(_,i)=>{
        const u=(i%9)/8;
        const v=(i-8)/6;
        return <circle key={i} cx={i<=8?126+177*u:303+105*v} cy={i<=8?58+36*u-40*u*u:54+94*v-43*v*v}
          r="4" fill={["#ffd760","#ff4662","#53ffb7","#f6fdff"][i%4]} stroke="#272339" strokeWidth=".8"/>;
      })}
    </g>
  </g>;
}

const leadExit = 5.35, partnerExit = 5.68, leadBack = 24.53, partnerBack = 24.61;

function Fleet({t,m}:{t:number;m:Motion}) {
  const motor = Math.sin(t*13)*Math.min(1,Math.abs(m.police-846)/40);
  return <>
    <Ambulance t={t} motion={m}/>
    {t>17.38 && <g transform={transform(m.tow,floor)}>
      <ellipse cx={towWidth/2} rx={towWidth*.51} ry="20" fill="url(#joyShade)"/>
      <Wrecker time={t} motion={m} pitch={ambulancePitch(t,m)} light={pulse(t)}/>
    </g>}
    <ellipse cx={m.police+175*pickupScale} cy={floor+4} rx={188*pickupScale} ry="14" fill="url(#joyShade)"/>
    <g transform={transform(m.police,floor-118*pickupScale+motor,pickupScale)}>
      <PolicePickup roll={m.police*2.41/pickupScale} light={t>1.95?pulse(t):0} door={m.door}>
        {(t<partnerExit || t>=partnerBack) && <g transform={transform(120,102)}>
          <JoyActor id={partner} pose="cab" height={102}/>
        </g>}
        {(t<leadExit || t>=leadBack) && <g transform={transform(141,108)}>
          <JoyActor id={lead} pose="cab" height={112}/>
        </g>}
      </PolicePickup>
    </g>
    <Powder x={m.ambo+164} y={floor} age={t-4.03}/>
    <Powder x={m.police+63*pickupScale} y={floor} age={t-4.41}/>
  </>;
}

// Footfall, position, and shot selection are functions of the same film time.
// Use a short ease at either end of each walk and a constant pace in between.
function walk(t: number, a: number, b: number) {
  const u = phase(t,a,b);
  const edge = Math.min(u, 1-u);
  const distance = edge < .15 ? edge*edge/.3 : edge-.075;
  return u < .5 ? distance/.85 : 1-distance/.85;
}

function LeadOfficer({t}:{t:number}) {
  if (t<leadExit || t>=leadBack) return null;
  const out = ease(t,leadExit,5.83) - ease(t,24.08,leadBack);
  const approach = walk(t,5.62,6.98);
  const aside = walk(t,8.06,9.7);
  const across = walk(t,17.4,20.94);
  const back = walk(t,23.32,24.19);
  const x = 1035 - 598*approach - 316*aside + 828*across + 86*back;
  const y = 405 + out*(130 + 38*aside - 17*across - 21*back);
  const left = t<6.98 || (t>8.06 && t<9.7);
  const right = (t>17.4 && t<20.94) || t>23.32;
  const pose = left ? "walk" : right ? "return" : t<=8.06 ? "talk" :
    t<13.52 || t>21.07 && t<22.89 ? "ticket" :
    t>=15.07 && t<15.68 ? "talk" : t>=15.68 && t<17.4 ? "point" : "stand";
  const step = (left ? 1035-x : x)/32;
  return <g transform={transform(x,y)}>
    <ellipse rx="56" ry="10" fill="url(#joyShade)" opacity={out}/>
    <JoyActor id={lead} pose={pose} step={step} height={mix(119,248,out)}/>
  </g>;
}

function PartnerOfficer({t}:{t:number}) {
  if (t<partnerExit || t>=partnerBack) return null;
  const out = ease(t,partnerExit,6.1) - ease(t,24.14,partnerBack);
  const approach = walk(t,6,7.18);
  const aside = walk(t,13.66,14.98);
  const back = walk(t,23.73,24.33);
  const x = 1007 + 65*out - 231*approach + 277*aside - 46*back;
  const y = 401 + out*(126 + 43*aside - 43*back);
  const n = exits.filter(cue=>t>=cue+.2).length;
  const pose = t<7.18 || t>23.73 ? "walk" : t<7.75 ? "talk" :
    t<13.66 ? n ? "count" : "stand" : t<14.98 ? "return" :
    t<20.62 ? "hips" : t<22.75 ? "stand" : t<23.16 ? "talk" : "point";
  const step = pose==="count" ? n : (pose==="walk" ? 1080-x : x)/30;
  return <g transform={transform(x,y)}>
    <ellipse rx="52" ry="10" fill="url(#joyShade)" opacity={out}/>
    <JoyActor id={partner} pose={pose} step={step} height={mix(112,236,out)}/>
  </g>;
}

const heights = [212,226,216,230,221];

function Medic({t,i}:{t:number;i:number}) {
  const cue=exits[i], id=cast[i];
  if (t<cue) return null;
  const rider=roof[i-1];
  const from=i===0 ? [545,363,114] : rider ? [365+rider.x,292+rider.y,168] : [669,449,145];
  const emerge=phase(t,cue,cue+.37);
  const jump=phase(t,cue+.37,cue+1.3), hit=t-cue-1.3;
  const run=runner(t,i);
  const flip=jump>0 && jump<1 && (i===1||i===2);
  const air=somersault(jump,i===1?1:-1);
  const height=(flip?139:79+12*(i%3))*air.lift;
  const startX=mix(from[0],i===0 ? 560 : 673,emerge);
  const startY=mix(from[1],521,emerge)-57*4*emerge*(1-emerge);
  const x=mix(startX,run.x,jump);
  const sitAt=15.54+i*.18;
  const shout = lineAt(t)?.id===id || t>=26.12+i*.038;
  const seated = t>=sitAt+.26 && !shout;
  const pose = run.elapsed>=0 ? "run" : jump<1 ? "exit" : shout ? "shout" : seated ? "sit" : "shock";
  const step = run.step;
  const stride = run.elapsed>0 ? 11*Math.sin(Math.PI*(step+.5)/2)**2 : 0;
  const ground = 643 + ease(run.elapsed,0,.55)*(i%2?10:46);
  const y = mix(startY,ground,jump) - height - stride + 6*Math.sin(Math.PI*phase(hit,0,.24));
  const size = mix(from[2],heights[i],.7*emerge+.3*jump);
  return <>
    {jump>0 && <ellipse cx={x} cy={ground} rx={56-14*air.lift} ry="10" fill="url(#joyShade)" opacity={1-.62*air.lift}/>}
    <g transform={transform(x,y)+" "+spin(flip?air.angle:0,0,-size/2)}>
      <JoyActor id={id} pose={pose} step={step} height={size}/>
    </g>
    <Powder x={x} y={643} age={hit}/>
    <Powder x={seat(i)} y={643} age={run.elapsed}/>
  </>;
}

function Dialogue({t}:{t:number}) {
  const line=lineAt(t);
  if (!line) return null;
  const crew=line.id===-1;
  const police=line.id===lead || line.id===partner;
  const last=line.id===grinch;
  const shout=t>=26 && !last;
  const words=line.text.split(" ");
  const mid=words.reduce((best,_,i)=>Math.abs(words.slice(0,i).join(" ").length-line.text.length/2)<Math.abs(words.slice(0,best).join(" ").length-line.text.length/2)?i:best,1);
  const rows=last ? ["I’m going to get you,", "and your little ambulance too!"] : line.text.length<22?[line.text]:[words.slice(0,mid).join(" "),words.slice(mid).join(" ")];
  const width=Math.max(...rows.map(row=>row.length))*(shout?34:27)+83;
  const x=last?640:t<2.4?316:t<5?969:t<7.25?942:t<10.54?982:police?(line.id===lead?321:929):
    t<12.56?465:t<15?872:shout?742:line.id===3?771:501;
  const y=last?88:30;
  const h=rows.length===1?92:144, left=x-width/2;
  const tail=last?x+157:t<2.4?x+111:t<5?x+60:t<7.3?x-152:t<10.6?x-48:police?(line.id===lead?x-167:x+111):crew?x-132:x+26;
  const who=crew?"CREW":police?"OFFICER":line.by.toUpperCase();
  const tag=who.length*15.4+48;
  const accent=last?"#295432":police?"#143974":"#a0182b";
  const appear=ease(t,line.start,line.start+.11)-ease(t,line.end-.08,line.end);
  return <g opacity={appear} transform={"translate(0 "+(appear-1)*10+")"} fontFamily="Arial, sans-serif" fontWeight="900" strokeLinejoin="round">
    <rect x={left+4} y={y+7} width={width} height={h} rx="37" fill="#071228" opacity=".52"/>
    <rect x={left} y={y} width={width} height={h} rx="37" fill="#fff8df" stroke="#1e2031" strokeWidth="6"/>
    <path d={"M"+(tail-24)+" "+(y+h-3)+"l32 34 17 -34"} fill="#fff8df" stroke="#1e2031" strokeWidth="6"/>
    <rect x={tail-23} y={y+h-10} width="50" height="10" fill="#fff8df"/>
    <rect x={left+40} y={y-20} width={tag} height="36" rx="13" fill={accent} stroke="#fff4cf" strokeWidth="3"/>
    <text x={left+40+tag/2} y={y+6} fill="white" textAnchor="middle" fontSize="22" letterSpacing=".55">{who}</text>
    {rows.map((row,j)=><text key={row} textAnchor="middle" x={x} y={y+65+52*j} fill={shout?"#a0182b":"#132238"}
      fontFamily="Arial Black, Arial, sans-serif" fontSize={shout?46:43} letterSpacing="-.8">{row}</text>)}
  </g>;
}

export default function JoyScene({ time:t }: { time:number }) {
  const m=traffic(t);
  const close=ease(t,4.73,6.15)-ease(t,7.02,7.68);
  const pull=ease(t,7.68,8.54)-ease(t,14,15.25);
  const line=ease(t,15,15.92)-ease(t,16.92,18.07);
  const chase=ease(t,25.22,28.67);
  const stop=ease(t,1.48,2.78)-ease(t,3.16,4.7);
  const hitch=ease(t,17.05,18.04)-ease(t,25.22,28.67);
  const pan=m.camera+229*stop+close*105-31*pull-35*line-83*hitch+chase*96+620*ease(t,29.56,33.88);
  const zoom=1-.07*stop+.29*close+.105*pull+.1*line-.185*hitch-.36*chase+.34*ease(t,29.98,32.6);
  const camera="translate(640 426) scale("+zoom+") translate("+(-640-pan)+" -426)";
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"
    role="img" aria-label="A Christmas traffic stop in Millstadt" strokeLinecap="round" strokeLinejoin="round">
    <Stage/>
    <g transform={"translate(640 426) scale("+zoom+") translate(-640 -426)"}>
      <Street pan={pan} t={t}/>
    </g>
    <g transform={camera}>
      <Fleet t={t} m={m}/>
      <LeadOfficer t={t}/>
      <PartnerOfficer t={t}/>
      {cast.map((id,i)=><Medic key={id} t={t} i={i}/>)}
    </g>
    <Flurry time={t} pan={pan}/>
    <Dialogue t={t}/>
  </svg>;
}
