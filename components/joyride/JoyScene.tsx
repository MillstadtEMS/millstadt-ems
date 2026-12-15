import { memo, type ComponentProps } from "react";
import { AmbulanceLenses } from "../AmbulanceBar";
import { JoyActor } from "./JoyActor";
import { JoyFace } from "./JoyFaces";
import { PolicePickup, Wrecker } from "./JoyTrucks";
import { cast, ease, exits, lineAt, mix, phase, runner, seat, somersault, startRunning, traffic } from "./story";

type Motion = ReturnType<typeof traffic>;
type Pose = ComponentProps<typeof JoyActor>["pose"];
type Mood = ComponentProps<typeof JoyActor>["mood"];
const town = "/images/winter/millstadt-village.webp";
const unit = "/images/winter/driveby/cartoon-ambo.webp";
export const images = [town, unit, "/images/winter/kit/police-truck/millstadt_police_truck_side_empty.webp"];
const transform = (x: number, y: number, scale = 1) => "translate(" + x + " " + y + ") scale(" + scale + ")";
const spin = (angle: number, x = 0, y = 0) => "rotate(" + angle + " " + x + " " + y + ")";
const tau = Math.PI * 2;
const blink = (t: number, id: number) => (t + .36 * id) % (3.14 + id * .08) < .095 && t > .1;
const pulse = (t: number) => .75 + .25 * Math.sin(t * tau * 1.38);
function talk(t: number, id: number) {
  const line = lineAt(t);
  return line && (line.id === id || (id && line.id === -1)) ? .53 + .46 * Math.sin(32 * t + id) : 0;
}

const Stage = memo(function Stage() {
  return <defs>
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

function Street({ pan }: { pan: number }) {
  const offset = -pan * .12;
  return <>
    <rect x="-900" y="-280" width="3100" height="1320" fill="#0e2353"/>
    <use href="#joyTown" transform={transform(offset-470, -390)}/>
    <rect x="-900" y="-300" width="3100" height="720" fill="#0d2350" opacity=".24"/>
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

function Driver({ id, time, x, y, size }: { id: number; time: number; x: number; y: number; size: number }) {
  return <g transform={transform(x,y,size)}>
    <path d="M-49 62V22Q-47 -5 0 -8Q44 -8 46 25V62Z" fill="#172638"/>
    <JoyFace id={id} mood={id===0&&time<21?"stern":time>3&&time<13?"shocked":"grin"} talk={talk(time,id)} blink={blink(time,id)}/>
  </g>;
}

const roof = [[189,29], [282,24], [359,54]];
const floor = 489;
function Ambulance({ t, motion:m }: { t:number; motion:Motion }) {
  const road = m.ambo;
  const rock = Math.sin(t*11)*Math.min(1,m.braking/35+m.departing/24);
  const pitch = 5.6*m.lift - 1.18*Math.sin(Math.PI*phase(t,3.94,4.66)) + rock*.23;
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
      <path d="M207 91L227 65L244 69L251 112L208 103Z" fill="#152339"/>
      {t<exits[0]&&<Driver time={t} id={6} x={233} y={104} size={.46}/>}
      <path d="M199 94L218 97L218 107L200 105Z" fill="#152236" stroke="#a7b3cc"/>
      <path d="M279 54L336 64L329 193L271 195Z" fill="#0c1528" stroke="#b5becc" strokeWidth="2"/>
      {t<exits[4]&&<Driver time={t} id={3} x={305} y={112} size={.52}/>}
      <g transform={"translate(276 0) scale("+(1-.87*open)+" 1) translate(-276 0)"}>
        <path d="M276 120L332 125L328 188H272Z" fill="#f4dc11" stroke="#202736" strokeWidth="3"/>
        <path d="M278 119L334 124L337 63L279 53Z" fill="#61748b" fillOpacity=".15" stroke="#1b212a" strokeWidth="4"/>
        <rect x="317" y="134" width="9" height="13" rx="3" fill="#313443"/>
        <text x="301" y="165" fontFamily="Arial" fontWeight="900" textAnchor="middle" fontSize="17" fill="#191c26">3935</text>
      </g>
      {roof.map(([x,y],i)=>t<exits[i+1]&&<g key={i} transform={transform(x,y-2+23*ease(t,3.31,3.56),.62)}>
        <JoyActor id={cast[i+1]} pose={t<3.35?"ride":"sit"} step={8*t+i} mood={t<3.35?"grin":"shocked"} blink={blink(t,cast[i+1])} talk={talk(t,cast[i+1])}/>
      </g>)}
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

function Fleet({t,m}:{t:number;m:Motion}) {
  const hitchX=m.tow+390*.87, hitchY=floor-(166-94-44*m.hook)*.87;
  const attach=ease(t,20.72,21.1);
  const motor = Math.sin(t*13)*Math.min(1,Math.abs(m.police-846)/40);
  return <>
    <Ambulance t={t} motion={m}/>
    {t>17.3&&<>
      <ellipse cx={m.tow+172} cy={floor} rx="196" ry="17" fill="url(#joyShade)"/>
      <g transform={transform(m.tow,floor-166*.87,.87)}>
        <Wrecker roll={m.tow*2.19} hook={m.hook} light={pulse(t)}/>
      </g>
      {attach>0 && <g strokeLinecap="round">
        <path d={"M"+hitchX+" "+hitchY+" Q"+(hitchX+17)+" "+(hitchY+25*(1-attach))+" "+(m.ambo+31)+" "+(floor-36-35*m.lift)}
          stroke="#171c27" strokeWidth={6*attach} fill="none"/>
        <path d={"M"+(m.tow+281)+" "+(floor-14)+"L"+(hitchX+168*attach)+" "+(floor-1-22*m.lift)}
          stroke="#171e29" strokeWidth="14"/>
        <path d={"M"+(m.tow+281)+" "+(floor-17)+"L"+(hitchX+168*attach)+" "+(floor-4-22*m.lift)}
          stroke="#ffc444" strokeWidth="5"/>
      </g>}
    </>}
    <ellipse cx={m.police+176} cy={floor+4} rx="188" ry="14" fill="url(#joyShade)"/>
    <g transform={transform(m.police,floor-118+motor)}>
      <PolicePickup roll={m.police*2.41} light={t>1.95?pulse(t):0} door={m.door}>
        {(t<5.4||t>24.56)&&<Driver id={0} time={t} x={136} y={40} size={.32}/>}
      </PolicePickup>
    </g>
    <Powder x={m.ambo+164} y={floor} age={t-4.03}/>
    <Powder x={m.police+63} y={floor} age={t-4.41}/>
  </>;
}

function officer(t: number) {
  const out=ease(t,5.4,6.01), back=ease(t,23.94,24.56);
  const walk=ease(t,5.9,7.42);
  const returnWalk=ease(t,22.65,24.18);
  const lineUp=ease(t,13.08,14.48);
  let x=982-270*walk+193*lineUp+77*returnWalk, reach=0;
  for (const cue of exits) {
    const grab = ease(t,cue-.19,cue+.15)-ease(t,cue+.34,cue+.56);
    reach+=grab;
    x-=16*grab;
  }
  const y=425+106*(out-back)+37*lineUp-37*returnWalk;
  const size=.32+.625*(out-back);
  const point=ease(t,14.65,15.43)-ease(t,17.51,18.19);
  const stride=(t<7.47&&t>5.81)||(t>13.13&&t<14.42)||(t>22.74&&t<24.25);
  const pose:Pose=point?"point":reach?"pull":stride?"walk":t>21.2?"wave":"idle";
  const amount=point||reach||(pose==="wave"?ease(t,21.2,21.68):1);
  return {x,y,size,pose,amount,step:stride?x/18:t*6};
}

function Officer({t}:{t:number}) {
  if (t<5.4 || t>=24.56) return null;
  const {x,y,size,pose,amount,step}=officer(t);
  const turn=ease(t,22.74,22.96)-ease(t,23.95,24.19);
  const mirrored=turn>.5;
  return <>
    <ellipse cx={x} cy={y-1} rx={54*size} ry={10*size} fill="url(#joyShade)"/>
    <g transform={transform(x,y,size)+" scale("+((mirrored?-1:1)*(.6+.4*Math.abs(2*turn-1)))+" 1)"}>
      <JoyActor {...{id:0,pose,step,amount,mirrored}} blink={blink(t,0)} talk={talk(t,0)}
        mood={t>12.43&&t<14.7?"shocked":t>20.4?"grin":"stern"}/>
    </g>
  </>;
}

// Move from the cab, roof and rear compartment to the officer’s extended
// hand, through a staggered series of hops to the curb, then into pursuit.
function Medic({t,i}:{t:number;i:number}) {
  const cue=exits[i], id=cast[i];
  if (t<cue) return null;
  const from=i===0?[598,410,.46]:i<4?[365+roof[i-1][0],274+roof[i-1][1],.62]:[670,417,.51];
  const emerge=phase(t,cue,cue+.24), pull=ease(t,cue+.19,cue+.39);
  const jump=phase(t,cue+.37,cue+1.3), hit=t-cue-1.3;
  const sit=ease(t,15.54+i*.18,16.07+i*.18)-ease(t,startRunning(i)-.39,startRunning(i));
  const run=runner(t,i);
  const flip=jump>0&&jump<1&&(i===1||i===2);
  const air=somersault(jump,i===1?1:-1);
  const landing=Math.sin(Math.PI*phase(hit,0,.24));
  const height=(flip?139:79+12*(i%3))*air.lift;
  const startX=mix(from[0],643,emerge)+16*pull;
  const startY=mix(from[1],521,emerge)-57*4*emerge*(1-emerge);
  const x=mix(startX,run.x,jump);
  const y=mix(startY,627,jump)-height+ease(run.elapsed,0,.55)*(i%2?24:49);
  let pose:Pose="idle",amount=1,step=4*t+i;
  let mood:Mood=t<cue+1.44?"shocked":id===4&&t<15?"grin":"stern";
  if (t<cue+.37) {pose="jump";amount=.8*emerge}
  else if (flip) { pose="tuck"; amount=air.tuck; }
  else if (jump<1) {pose="jump";amount=Math.sin(jump*Math.PI)**.6}
  else if (run.elapsed>=0) {pose="run";step=run.step;amount=ease(run.elapsed,0,.22);mood="shout"}
  else if (sit>0) {pose="sit";amount=sit;mood=t>17.7+i*.12?(i%3===1?"stern":"shocked"):i===5?"grin":i===2?"shocked":"stern"}
  else if (talk(t,id)>0) {pose="wave";mood="grin"}
  const turn=ease(t,cue+1.3,cue+1.55)-ease(t,17.52+i*.06,17.75+i*.06);
  const mirrored=turn>.5;
  const size=mix(from[2],.82,emerge)+.1*jump;
  const squash=1-.12*landing-.06*Math.sin(Math.PI*phase(t,cue+.2,cue+.37));
  const breadth=(mirrored?-1:1)*(.67+.33*Math.abs(2*turn-1));
  return <>
    {jump>0 && <ellipse cx={x} cy={y+height} rx={49-14*air.lift} ry="10" fill="url(#joyShade)" opacity={1-.62*air.lift}/>}
    <g transform={transform(x,y,size)+" scale("+breadth+" "+squash+") "+spin(flip?air.angle:0,0,-105)}>
      <JoyActor {...{id,step,pose,amount,mirrored,mood}} talk={talk(t,id)} blink={blink(t,id)}/>
    </g>
    <Powder x={x} y={627} age={hit}/>
    <Powder x={seat(i)} y={633} age={run.elapsed}/>
  </>;
}

function Dialogue({t}:{t:number}) {
  const line=lineAt(t);
  if (!line) return null;
  const crew=line.id===-1;
  const police=line.id===0;
  const shout=t>=26;
  const words=line.text.split(" ");
  const mid=words.reduce((best,_,i)=>Math.abs(words.slice(0,i).join(" ").length-line.text.length/2)<Math.abs(words.slice(0,best).join(" ").length-line.text.length/2)?i:best,1);
  const rows=line.text.length<22?[line.text]:[words.slice(0,mid).join(" "),words.slice(mid).join(" ")];
  const width=Math.max(...rows.map(row=>row.length))*(shout?34:27)+83;
  const x=t<2.4?369:t<5?988:t<7.25?966:t<10.54?290:police?830:t<12.56?366:t<15?819:shout?742:511;
  const y=30;
  const h=rows.length===1?92:144, left=x-width/2;
  const tail=t<2.4?x+111:t<5?x+60:t<7.3?x-152:t<10.6?x+127:police?x+120:crew?x-132:x+60;
  const who=crew?"CREW":police?"MILLSTADT PD":line.by.toUpperCase();
  const tag=who.length*15.4+48;
  const accent=police?"#143974":"#a0182b";
  const appear=ease(t,line.start,line.start+.11)-ease(t,line.end-.08,line.end);
  return <g opacity={appear} transform={"translate(0 "+(appear-1)*10+")"} fontFamily="Arial, sans-serif" fontWeight="900" strokeLinejoin="round">
    <rect x={left+4} y={y+7} width={width} height={h} rx="37" fill="#071228" opacity=".52"/>
    <rect x={left} y={y} width={width} height={h} rx="37" fill="#fff8df" stroke="#1e2031" strokeWidth="6"/>
    <path d={"M"+(tail-24)+" "+(y+h-3)+"l32 34 17 -34"} fill="#fff8df" stroke="#1e2031" strokeWidth="6"/>
    <rect x={tail-23} y={y+h-10} width="50" height="10" fill="#fff8df"/>
    <rect x={left+40} y="10" width={tag} height="36" rx="13" fill={accent} stroke="#fff4cf" strokeWidth="3"/>
    <text x={left+40+tag/2} y="36" fill="white" textAnchor="middle" fontSize="22" letterSpacing=".55">{who}</text>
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
  const pan=m.camera+close*105-72*pull-28*line+chase*230+675*ease(t,29.56,33.88);
  const zoom=1+.44*close+.13*pull+.18*line-.3*chase+.28*ease(t,29.98,32.6);
  const camera="translate(640 426) scale("+zoom+") translate("+(-640-pan)+" -426)";
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"
    role="img" aria-label="A Christmas traffic stop in Millstadt" strokeLinecap="round" strokeLinejoin="round">
    <Stage/>
    <g transform={"translate(640 426) scale("+zoom+") translate(-640 -426)"}>
      <Street pan={pan}/>
    </g>
    <g transform={camera}>
      <Fleet t={t} m={m}/>
      {cast.map((id,i)=><Medic key={id} t={t} i={i}/>)}
      <Officer t={t}/>
    </g>
    <Flurry time={t} pan={pan}/>
    <Dialogue t={t}/>
  </svg>;
}
