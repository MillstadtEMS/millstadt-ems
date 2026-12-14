import { MedicPouch } from "./MedicPouch";

// Belt anchors in each drawing's own coordinate space. These sit in the torso's
// transform group, so that a kick, ladder ride or a wave can't move the kit off the belt.
type Anchor = [w: number, h: number, x: number, y: number, size: number, tilt: number];
const hanging: Record<string, Anchor> = {
  jen: [477, 716, 175, 397, 78, 4],
  braeden: [543, 640, 222, 419, 68, 6],
  dylan: [466, 640, 184, 356, 72, 4],
  kalista: [416, 640, 150, 355, 70, -4],
  gabby: [450, 540, 179, 302, 54, 2],
  "medical-director": [466, 640, 172, 358, 68, -4],
};
const waving: Record<string, Anchor> = {
  braeden: [269, 619, 107, 309, 59, 4],
  dylan: [265, 619, 102, 297, 62, -3],
  gabby: [380, 501, 282, 443, 91, 3],
  "medical-director": [269, 619, 78, 303, 63, 2],
};
export default function CrewKit({ name, pose = "hanging" }: {
  name: string; pose?: "hanging" | "waving" | "skating";
}) {
  const anchor: Anchor = pose === "skating" ? [236, 367, 70, 167, 42, 23] : (pose === "waving" ? waving : hanging)[name];
  if (!anchor) return null;
  const [w,h,x,y,width,angle] = anchor;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" focusable="false" data-medic-kit={name}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
      <MedicPouch x={x} y={y} width={width} angle={angle} />
    </svg>
  );
}
