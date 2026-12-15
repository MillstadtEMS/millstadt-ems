import { cast, lead, partner } from "./story";

const art = "/images/winter/kit/joyride/";
const names = { [lead]: "lead", 1: "braeden", 2: "dylan", 3: "kalista", 5: "gabby", 6: "mylie", [partner]: "partner" };
const sheet = (id: keyof typeof names) => art + names[id] + ".webp";
const standing = (id: OfficerId) => art + names[id] + "-stand.webp";
const actors = [lead, partner, ...cast] as const;
export const actorArt = [...actors.map(sheet), standing(lead), standing(partner)];

// Keep the decoded images mounted when actors move between vehicles and street.
// Seeking changes only the crop, even at the exact frame an actor exits.
export function ActorSheets() {
  return <>
    {actors.map(id => {
      const rows = id === partner ? 5 : id === 3 || id === 6 ? 2 : 3;
      return <image key={id} id={`joySheet${id}`} href={sheet(id)} width="1760" height={500*rows}/>;
    })}
    {([lead,partner] as const).map(id => <image key={id} id={`joyStanding${id}`}
      href={standing(id)} width="192" height="520"/>)}
  </>;
}

type OfficerId = typeof lead | typeof partner;
type MedicId = typeof cast[number];
type OfficerPose = "stand" | "walk" | "return" | "talk" | "point" | "cab";
type Pose = { id: MedicId; pose: "exit" | "shock" | "sit" | "shout" | "run" }
  | { id: 1 | 2 | 5; pose: "ride" }
  | { id: typeof lead; pose: OfficerPose | "ticket" }
  | { id: typeof partner; pose: OfficerPose | "hips" | "count" };

// Rows are four frames wide. The walking and running rows follow distance,
// while the fingers advance exactly once per exit. No animated image clocks.
function frame({ pose }: Pose, step: number) {
  const stride = Math.floor(step) % 4;
  switch (pose) {
    case "stand": return -1;
    case "exit": return 0;
    case "shock": return 1;
    case "sit": return 2;
    case "shout": return 3;
    case "run": return 4 + stride;
    case "ride": return 8 + stride;
    case "walk": return stride;
    case "talk": return 4;
    case "point": return 5;
    case "ticket": case "hips": return 6;
    case "cab": return 7;
    case "return": return 8 + stride;
    case "count": return 11 + step;
  }
}

// All illustrated cells are 440 × 500, feet at (220,480). The two original
// standing views retain the supplied transparent padding and ground point.
export function JoyActor(props: Pose & { step?: number; height: number }) {
  const { id, pose, height, step = 0 } = props;
  const index = frame(props, step);
  const scale = height / 460;
  return <g data-joy-actor={id} data-pose={pose} data-frame={index}>
    {pose === "stand" ?
      <use href={`#joyStanding${id}`} transform={`scale(${height/490}) translate(-96 -510)`}/> :
      <svg x={-220*scale} y={-480*scale} width={440*scale} height={500*scale} overflow="hidden"
        viewBox={`${index%4*440} ${Math.floor(index/4)*500} 440 500`}>
        <use href={`#joySheet${id}`}/>
      </svg>}
  </g>;
}
