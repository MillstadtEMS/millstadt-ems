import { VEHICLE, type ObstacleKind } from "@/lib/epi-route/config";
import { box, clamp01, darker, disc, fill, INK, inked, lerp, lighter, type Ctx } from "./ink";
import type { View } from "./view";

/**
 * Solid things on the road. Each is drawn around its own centre on the ground, with `at` turning
 * street directions into screen offsets, so the same code serves every camera angle.
 */
type Corner = readonly [along: number, across: number, up: number];

function at(view: View, [u, w, h]: Corner): [number, number] {
  return [u * view.fx + w * view.rx, u * view.fy + w * view.ry - h];
}

function face(ctx: Ctx, view: View, corners: readonly Corner[], colour: string, line = 2) {
  ctx.beginPath();
  corners.forEach((corner, i) => {
    const [x, y] = at(view, corner);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.lineJoin = "round";
  if (line > 0) inked(ctx, colour, line); else fill(ctx, colour);
}

/** The three sides of a block the camera can see: its back, its right side and its top. */
function block(
  ctx: Ctx, view: View, u0: number, u1: number, w0: number, w1: number, h0: number, h1: number,
  colours: { back: string; side: string; top: string }, line = 2,
) {
  face(ctx, view, [[u0, w0, h0], [u0, w1, h0], [u0, w1, h1], [u0, w0, h1]], colours.back, line);
  face(ctx, view, [[u0, w1, h0], [u1, w1, h0], [u1, w1, h1], [u0, w1, h1]], colours.side, line);
  face(ctx, view, [[u0, w0, h1], [u0, w1, h1], [u1, w1, h1], [u1, w0, h1]], colours.top, line);
}

/** Draws flat artwork onto the right-hand side of something: x runs forward, y runs down. */
function onSide(ctx: Ctx, view: View, u: number, w: number, h: number, draw: () => void) {
  ctx.save();
  const [x, y] = at(view, [u, w, h]);
  ctx.transform(view.fx, view.fy, 0, 1, x, y);
  draw();
  ctx.restore();
}

/** The same for the back: x runs left to right, y runs down. */
function onBack(ctx: Ctx, view: View, u: number, w: number, h: number, draw: () => void) {
  ctx.save();
  const [x, y] = at(view, [u, w, h]);
  ctx.transform(view.rx, view.ry, 0, 1, x, y);
  draw();
  ctx.restore();
}

function wheel(ctx: Ctx, view: View, u: number, w: number, radius: number, spin: number) {
  onSide(ctx, view, u, w, radius, () => {
    disc(ctx, 0, 0, radius + 1.2); fill(ctx, INK);
    disc(ctx, 0, 0, radius * 0.58); fill(ctx, "#c8d0de");
    ctx.strokeStyle = "#7c869c"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 3; i += 1) {
      const a = spin + (i * Math.PI) / 3;
      ctx.moveTo(-Math.cos(a) * radius * 0.5, -Math.sin(a) * radius * 0.5);
      ctx.lineTo(Math.cos(a) * radius * 0.5, Math.sin(a) * radius * 0.5);
    }
    ctx.stroke();
  });
}

function groundShadow(ctx: Ctx, view: View, length: number, width: number) {
  ctx.globalAlpha = 0.22;
  face(ctx, view, [
    [-length - 3, -width - 2, 0], [-length - 3, width + 5, 0], [length + 2, width + 5, 0], [length + 2, -width - 2, 0],
  ], "#101a2c", 0);
  ctx.globalAlpha = 1;
}

/** A six-armed star with a staff, simplified far enough to survive at a few pixels across. */
function starOfLife(ctx: Ctx, x: number, y: number, size: number, colour: string, staff: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  for (let i = 0; i < 3; i += 1) {
    ctx.save(); ctx.rotate((i * Math.PI) / 3); ctx.fillRect(-size * 0.22, -size, size * 0.44, size * 2); ctx.restore();
  }
  ctx.fillStyle = staff;
  ctx.fillRect(-size * 0.06, -size * 0.72, size * 0.12, size * 1.44);
  ctx.restore();
}

export type AmbulanceState = {
  /** Distance driven, for the wheels. */
  travelled: number;
  time: number;
  /** -1 to 1 while steering. */
  lean: number;
  /** 0 to 1 just after a bump. */
  shake: number;
  /** Seconds since the last throw and which side it went. */
  throwing: { side: -1 | 1; since: number } | null;
  calm: boolean;
};

const BLACK = "#1c212b";
const HIVIS = "#f4ff24";
const STEEL = "#bdc8d8";
const WHITE = "#fffef4";
const BOX_FRONT = 15;
const ROOF = 79;
const FLOOR = 12;

function panel(c: Ctx, x: number, y: number, w: number, h: number, color: string, edge = INK, stroke = 1.1) {
  box(c,x,y,w,h,Math.min(1.2, h/3)); inked(c,color,stroke,edge);
}

function lettering(c: Ctx, label: string, x: number, y: number, px: number, width: number, color: string) {
  c.fillStyle = color;
  c.textAlign = "center"; c.textBaseline = "middle";
  c.font = "900 " + px + "px 'Arial Black',system-ui,sans-serif";
  c.fillText(label,x,y,width);
}

function tyre(c: Ctx,v: View,u: number,w: number,spin:number) {
  onSide(c,v,u,w,10,()=>{
    disc(c,0,0,10.8);inked(c,"#0f1724",1.5);
    disc(c,0,0,7.1);inked(c,STEEL,1.5,"#363c48");
    disc(c,0,0,5.2);fill(c,"#657388");
    c.rotate(spin);
    for (let i=0;i<6;i++){
      disc(c,4.2,0,.94); fill(c,WHITE); c.rotate(Math.PI/3);
    }
    disc(c,0,0,2.9);inked(c,"#fdfdff",1);
  });
}

// The 3935 module has a rising yellow rear quarter and a painted Village water tower.
function passenger(c: Ctx) {
  c.fillStyle="#3a414f"; c.fillRect(0,1,77,6);
  c.beginPath(); c.moveTo(0,5); c.lineTo(31,36); c.lineTo(77,36);
  c.lineTo(77,66); c.lineTo(0,66); c.closePath();fill(c,HIVIS);
  c.beginPath(); c.moveTo(0,2); c.lineTo(32,34); c.lineTo(77,34);
  c.strokeStyle="#525761";c.lineWidth=1.2;c.stroke();
  c.fillStyle="#c0c61a"; c.fillRect(0,63,77,3);
  c.strokeStyle="#545b6b"; c.lineWidth=.66;
  c.strokeRect(58,9,17,54); c.strokeRect(33,37,19,26); c.strokeRect(1,21,14,42);
  c.fillStyle="#191f2c"; c.fillRect(59.4,38,2.8,5); c.fillRect(47,48,2.8,5);
  c.fillStyle=STEEL; c.fillRect(0,65,77,2);
  starOfLife(c,66.5,22.5,9,HIVIS,WHITE);
  starOfLife(c,66.5,22.5,7.4,"#0b1019",WHITE);
  panel(c,43,13.5,13,18,"#161d29","#070c15",.8);
  c.fillStyle="#293553"; c.fillRect(44,15,10.7,4.7);
  lettering(c,"Millstadt",30,14.7,9.6,24,WHITE);
  lettering(c,"EMS",32,24.8,10,19,WHITE);
  lettering(c,"PARAMEDIC UNIT",42.5,40.7,3.3,16,INK);
  lettering(c,"AMBULANCE",42.5,44.7,3.3,14,INK);
  c.strokeStyle=INK; c.lineWidth=1.15;
  c.beginPath();c.moveTo(3,64);c.lineTo(4.2,40);c.lineTo(13,64);c.moveTo(3,64);c.lineTo(12,40);c.lineTo(13,64);c.stroke();
  c.beginPath();c.moveTo(2.5,40);c.lineTo(2.5,29);c.quadraticCurveTo(8,21,13.5,29);c.lineTo(13.5,40);c.lineTo(8,48);c.closePath();
  inked(c,"#929aa5",1.1);c.fillStyle="#d1d8e2"; c.fillRect(3,30,10,8);
  lettering(c,"Millstadt",8,34,3,9,INK);
  for (const x of [3,18,58,69])panel(c,x,2,6,3.4,STEEL);
  panel(c,16,37,4,2.7,"#ff8d29"); panel(c,27,37,4,2.7,"#d83126");
}

function chassis(c: Ctx,v: View) {
  const L=VEHICLE.halfLength, W=VEHICLE.halfWidth;
  // The cab sits a little inboard of the patient box, with a chrome step and black mirrors.
  const cab=W-3;
  face(c,v,[[14,cab,11],[62,cab,11],[62,cab,34],[48,cab,38],[37,cab,60],[14,cab,60]],BLACK);
  face(c,v,[[14,cab,12],[62,cab,12],[62,cab,32],[14,cab,32]],HIVIS,0);
  face(c,v,[[14,-cab,60],[14,cab,60],[37,cab,60],[37,-cab,60]],"#3b4250");
  face(c,v,[[37,-cab,60],[37,cab,60],[48,cab,38],[48,-cab,38]],"#759eb6",1.7);
  face(c,v,[[48,-cab,38],[48,cab,38],[62,cab,34],[62,-cab,34]],"#333c4b",1.6);
  onSide(c,v,14,cab,60,()=>{
    c.beginPath();c.moveTo(5,4);c.lineTo(20,4);c.lineTo(28,21);c.lineTo(5,21);c.closePath();inked(c,"#59738b",1.4);
    c.fillStyle="#a1ccdf"; c.beginPath();c.moveTo(6,5);c.lineTo(17,5);c.lineTo(9,20);c.lineTo(6,20);c.fill();
    c.lineWidth=.8;c.strokeStyle=INK;c.strokeRect(3,22,25,25);
    panel(c,4,24,4,2.5,STEEL);
    panel(c,24,13,6.5,8,"#263140");panel(c,31,22,6.5,3.5,"#e73235");
    c.beginPath();c.moveTo(9,34);c.lineTo(15,31);c.lineTo(21,34);c.lineTo(20,42);c.lineTo(15,45);c.lineTo(10,42);c.closePath();inked(c,BLACK,1);
    starOfLife(c,15,37.7,4,WHITE,BLACK);
    panel(c,1,48,27,3,STEEL);panel(c,44,43,6,6,STEEL);
    panel(c,45,29,3.5,7,"#fff9c2");
  });
  block(c,v,-L,BOX_FRONT,-W,W,FLOOR,ROOF,{back:BLACK,side:BLACK,top:"#393f4c"},2.2);
  onSide(c,v,-L,W,ROOF,()=>passenger(c));
  onBack(c,v,-L,-W,ROOF,()=>rear(c));
  // Upper rails.
  for(const w of [-W+1,W-2])face(c,v,[[-L+1,w,ROOF],[BOX_FRONT-1,w,ROOF],[BOX_FRONT-1,w+1.1,ROOF],[-L+1,w+1.1,ROOF]],"#8b99ac",0);
}

// Reference IMG_7784 and IMG_8512. The chevrons continue across both tinted windows.
function rear(c: Ctx) {
  c.fillStyle=HIVIS; c.fillRect(0,0,58,59);
  c.save();
  c.beginPath(); c.rect(1.3,0,55.4,59); c.clip();
  c.strokeStyle="#151920"; c.lineWidth=4.7; c.lineJoin="miter";
  for(let y=-23;y<61;y+=11.6){
    c.beginPath(); c.moveTo(-2,y+30); c.lineTo(29,y); c.lineTo(60,y+30); c.stroke();
  }
  c.restore();
  c.fillStyle="#8d99aa";c.fillRect(0,0,58,1.2);
  c.strokeStyle="#212536"; c.lineWidth=1.25;
  c.strokeRect(10.5,8.6,37,50.4);c.beginPath();c.moveTo(29,9);c.lineTo(29,60);c.stroke();
  for(const x of [12,30])panel(c,x,16,16,19,"rgba(10,18,37,.33)","#0c1324",.8);
  for(const x of [5.8,52.2]){
    starOfLife(c,x,25.5,5.45,HIVIS,WHITE);
    starOfLife(c,x,25.5,4.55,"#101522",WHITE);
  }
  c.lineJoin="round";
  function print(text:string,y:number,px:number,width:number) {
    c.textAlign="center"; c.textBaseline="middle";
    c.font="900 "+px+"px 'Arial Black',system-ui,sans-serif";
    c.lineWidth=px*.32;c.strokeStyle=WHITE;c.strokeText(text,29,y,width);
    c.fillStyle="#101525"; c.fillText(text,29,y,width);
  }
  print("IN GOD WE TRUST",12.5,3.7,25);
  print("PARAMEDIC UNIT",37.5,3.5,25);
  for (const x of [24.8,30.6])panel(c,x,39.7,2.6,3.8,STEEL);
  print("Millstadt",47.2,7,29);
  print("EMS",54,9.4,24);
  c.fillStyle=STEEL; c.fillRect(0,59,58,7.8);
  c.fillStyle="#7d899d"; c.fillRect(0,65,58,2.7);
  c.fillStyle="#eef1f6"; c.fillRect(1,65,56,.8);
  for (const x of [3.6,54.4]) {
    const d=x<29?1:-1;
    for(let i=0;i<3;i++){
      disc(c,x+d*i*4.1,62.1,1.72);inked(c,["#ed362c","#ff8b19","#f7f9ff"][i],.65);
    }
  }
}

const RED="#ff222b", BLUE="#197dff";
function lamp(c: Ctx,x:number,y:number,w:number,h:number,blue:boolean,strength:number) {
  const hue=blue?BLUE:RED;
  if (strength === 0) {
    panel(c,x-w/2-.7,y-h/2-.7,w+1.4,h+1.4,"#c2ced9",INK,.9);
    c.fillStyle=hue;c.fillRect(x-w/2,y-h/2,w,h);
    return;
  }
  if (strength < 0) return;
  c.save();
  c.translate(x,y);
  const radius=w*2.1;
  const glow=c.createRadialGradient(0,0,0,0,0,radius);
  glow.addColorStop(0,hue);glow.addColorStop(.45,hue+"9c");glow.addColorStop(1,hue+"00");
  c.fillStyle=glow;
  c.fillRect(-radius,-radius,radius*2,radius*2);
  c.fillStyle=blue?"#cffcff":"#ffe9bc";
  c.fillRect(-w*.39,-h*.25,w*.78,h*.5);
  c.restore();
}

/** Both colours remain lit, with alternating peaks and no pulsing in reduced motion. */
function lights(c: Ctx, v: View, layer: "base" | "red" | "blue") {
  const {halfLength:L,halfWidth:W}=VEHICLE;
  const glow=(blue:boolean)=>layer==="base" ? 0 : blue===(layer==="blue") ? 1 : -1;
  // Alternating red and blue lenses across the seven positions on the module.
  onBack(c,v,-L,-W,ROOF,()=>{
    for (let i=0;i<7;i++) {
      const end=i===0||i===6, blue=i%2===0;
      lamp(c,5+8*i,5.4,end?6.6:5.6,end?4.5:3.8,blue,glow(blue));
    }
  });
  onSide(c,v,-L,W,ROOF,()=>{
    [5.8,20.5,60.8,71.9].forEach((x,i)=>{
      const blue=i%2===1;
      lamp(c,x,4.1,6,3.9,blue,glow(blue));
    });
  });
  // Let the upper light array peek over the front lip of the box in the elevated view.
  onBack(c,v,BOX_FRONT-4,-W,ROOF+2.3,()=>{
    if (layer === "base") panel(c,1,-1,56,6.5,"#383f51");
    for(let i=0;i<7;i++){
      const blue=i%2===0;
      lamp(c,5+8*i,2.2,5.7,3.9,blue,glow(blue));
    }
  });
}

// Cache the painted panels and both lamp colours at each camera size. No run state is
// retained. The medic, bounce and spinning wheels are always drawn in the current pose.
type BodyLayer = (ctx: Ctx) => void;
const livery = new WeakMap<View, BodyLayer[]>();
function painted(v: View): BodyLayer[] {
  const previous = livery.get(v);
  if (previous) return previous;
  const width = Math.ceil(Math.abs(v.fx)*65 + Math.abs(v.rx)*30 + 20);
  const depth = Math.ceil(Math.abs(v.fy)*65 + Math.abs(v.ry)*30 + 20);
  const top = depth + ROOF + 5;
  const density = 2.5;
  const bake = (draw: BodyLayer): BodyLayer => {
    if (typeof document === "undefined") return draw;
    const image = document.createElement("canvas");
    image.width = width*2*density;
    image.height = Math.ceil((top+depth)*density);
    const c = image.getContext("2d");
    if (!c) return draw;
    c.setTransform(density,0,0,density,width*density,top*density);
    draw(c);
    return ctx => ctx.drawImage(image,-width,-top,image.width/density,image.height/density);
  };
  const layers = [
    bake(c => { chassis(c,v); lights(c,v,"base"); }),
    bake(c => lights(c,v,"red")),
    bake(c => lights(c,v,"blue")),
  ];
  livery.set(v,layers);
  return layers;
}

export function drawAmbulance(ctx: Ctx, view: View, state: AmbulanceState) {
  const {time,calm}=state;
  const {halfLength:L,halfWidth:W}=VEHICLE;
  const bounce=calm?0:Math.sin(state.travelled * .09)*.65+Math.sin(time*70)*3.2*state.shake;
  const spin=state.travelled/10;
  ctx.save();
  groundShadow(ctx,view,L,W);
  ctx.rotate(state.lean*.035);
  ctx.translate(0,-bounce);
  // Underbody and the two dark mud flaps behind the rear wheels.
  onBack(ctx,view,-L,-W,FLOOR,()=>{
    panel(ctx,2,-1,54,5,"#272d39");
    for(const x of [3,45])panel(ctx,x,2,10,5,"#101420");
  });
  const [body,red,blue] = painted(view);
  body(ctx);
  tyre(ctx,view,-39,W+.4,spin);
  tyre(ctx,view,49,W-2.4,spin);
  ctx.save();
  const pulse = calm ? 0 : .43 * Math.sin(time * Math.PI * 3);
  const level = calm ? .8 : .57;
  ctx.globalAlpha = level + pulse;
  red(ctx);
  ctx.globalAlpha = level - pulse;
  blue(ctx);
  ctx.restore();
  crew(ctx,view,state,ROOF);
  ctx.restore();
}

/** A helmeted medic in the roof hatch, so it is always clear who is throwing and which way. */
function crew(ctx: Ctx, view: View, { throwing, time, calm }: AmbulanceState, roof: number) {
  const [x, y] = at(view, [-22, 0, roof]);
  const side = throwing?.side ?? 1;
  const swing = throwing ? clamp01(throwing.since / 0.26) : 1;
  const rest = throwing ? clamp01((throwing.since - 0.3) / 0.3) : 1;
  const idle = calm ? 0 : Math.sin(time * 2.4) * 0.8;
  ctx.save();
  ctx.translate(x, y + 2);
  disc(ctx, 0, 0, 15, 7.5); inked(ctx, "#171b2b", 1.8);
  ctx.save();
  ctx.beginPath(); ctx.rect(-40, -60, 80, 62); ctx.clip();
  ctx.beginPath(); ctx.roundRect(-11, -20 + idle, 22, 26, [9, 9, 2, 2]); inked(ctx, "#22335c", 2);
  ctx.fillStyle = HIVIS; ctx.fillRect(-10, -9 + idle, 20, 3.2);
  ctx.restore();

  const raise = throwing ? Math.sin(swing * Math.PI) : 0;
  const reachX = lerp(lerp(-side * 8, side * 25, swing), side * 13, rest);
  const reachY = lerp(-16 - raise * 18, -5, rest) + idle;
  for (const [hx, hy] of [[reachX, reachY], [-side * 13, -4 + idle]]) {
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(Math.sign(hx) * 8, -15 + idle); ctx.lineTo(hx, hy);
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 5.4; ctx.strokeStyle = "#22335c"; ctx.stroke();
    disc(ctx, hx, hy, 4); inked(ctx, "#58b7d6", 1.6);
  }

  const look = throwing && rest < 1 ? side * 3 : 1.5;
  disc(ctx, 0, -30 + idle, 12.5, 12); inked(ctx, "#dfa177", 2);
  disc(ctx, look - 4, -28 + idle, 1.7, 2.1); fill(ctx, INK);
  disc(ctx, look + 4, -28 + idle, 1.7, 2.1); fill(ctx, INK);
  ctx.beginPath(); ctx.arc(look, -25 + idle, 3.6, 0.2, Math.PI - 0.2); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -31 + idle); ctx.bezierCurveTo(-14, -50 + idle, 14, -50 + idle, 14, -31 + idle); ctx.closePath();
  inked(ctx, "#f4f6fb", 2);
  starOfLife(ctx, look, -38.5 + idle, 4.4, "#2f6fd8", "#ffffff");
  ctx.restore();
}

/** The thrown pen: a plain auto-injector, orange at the needle end. `turn` spins it in flight. */
export function drawPen(ctx: Ctx, x: number, y: number, size: number, turn: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  box(ctx, -15, -4.6, 25, 9.2, 4); inked(ctx, "#fff6d6", 2);
  ctx.fillStyle = "#f0b429"; ctx.fillRect(-8, -3.7, 12, 7.4);
  box(ctx, 8, -3.6, 8, 7.2, [1, 3.4, 3.4, 1]); inked(ctx, "#ff7a1a", 1.8);
  box(ctx, -18, -3.2, 5, 6.4, 2); inked(ctx, "#2f6fd8", 1.6);
  ctx.restore();
}

export function drawKit(ctx: Ctx, view: View, time: number, calm: boolean) {
  const hover = calm ? 4 : 4 + Math.sin(time * 4) * 3;
  ctx.globalAlpha = 0.2; disc(ctx, 0, 0, 19, 8); fill(ctx, "#101a2c"); ctx.globalAlpha = 1;
  ctx.globalAlpha = calm ? 0.35 : 0.28 + Math.sin(time * 4) * 0.12;
  disc(ctx, 0, -2, 30, 14); fill(ctx, "#fff3b8"); ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(0, -hover);
  block(ctx, view, -11, 11, -15, 15, 0, 21, { back: "#f0b429", side: "#d99a14", top: "#ffd36a" });
  onBack(ctx, view, -11, -15, 21, () => {
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(15, 10.5, 8, 0, Math.PI * 2); ctx.fill();
    starOfLife(ctx, 15, 10.5, 6.4, "#2f6fd8", "#ffffff");
  });
  const [hx, hy] = at(view, [0, 0, 21]);
  ctx.beginPath(); ctx.arc(hx, hy, 7, Math.PI, 0); ctx.lineWidth = 5.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 2.4; ctx.strokeStyle = "#f4f6fb"; ctx.stroke();
  ctx.restore();
}

const CAR_PAINT = ["#3f7fd8", "#e08a3c", "#2fa37c", "#7a63d2", "#d9dde6"] as const;

export function drawObstacle(ctx: Ctx, view: View, kind: ObstacleKind, id: number, time: number, moved: number, pace = 0) {
  switch (kind) {
    case "car": {
      const taxi = pace > 0 && id % 3 !== 0;
      const paint = taxi ? "#ffc327" : CAR_PAINT[id % CAR_PAINT.length];
      groundShadow(ctx, view, 54, 25);
      block(ctx, view, -54, 54, -25, 25, 8, 29, { back: darker(paint, 0.22), side: paint, top: lighter(paint, 0.2) }, 2.2);
      block(ctx, view, -34, 20, -21, 21, 29, 47, { back: "#9bd0e8", side: "#86bfdc", top: lighter(paint, 0.28) }, 2);
      onSide(ctx, view, -34, 21, 47, () => { ctx.fillStyle = darker(paint, 0.1); ctx.fillRect(24, 0, 4, 18); });
      onBack(ctx, view, -54, -25, 29, () => {
        ctx.fillStyle = "#ff6a5e"; ctx.fillRect(3, 4, 8, 6); ctx.fillRect(39, 4, 8, 6);
        ctx.fillStyle = "#f4f6fb"; ctx.fillRect(18, 11, 14, 6);
      });
      if (taxi) {
        onSide(ctx, view, -51, 25.2, 28, () => {
          ctx.fillStyle = INK;
          for (let j = 0; j < 20; j++) ctx.fillRect(j*5,(j%2)*4,5,4);
        });
        block(ctx, view, -11, 1, -17, 17, 47, 59, {back:"#fff3bd",side:"#f49817",top:"#ffdc54"}, 1.6);
        const [tx,ty]=at(view, [-11,0,51]);
        ctx.fillStyle=INK;ctx.textAlign="center";ctx.font="900 10px system-ui";ctx.fillText("TAXI",tx,ty,30);
      }
      const spin = pace > 0 ? time * 5 : 0.4;
      wheel(ctx, view, -32, 25.5, 9.5, spin);
      wheel(ctx, view, 32, 25.5, 9.5, spin);
      break;
    }
    case "can": {
      ctx.globalAlpha = 0.2; disc(ctx, 0, 1, 17, 8); fill(ctx, "#101a2c"); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(-12, -33); ctx.lineTo(-10, 0); ctx.quadraticCurveTo(0, 6, 10, 0); ctx.lineTo(12, -33); ctx.closePath();
      inked(ctx, "#8a97ad", 2.2);
      ctx.strokeStyle = "rgba(27,34,56,.4)"; ctx.lineWidth = 1.6;
      for (const x of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(x, -28); ctx.lineTo(x * 0.85, 1); ctx.stroke(); }
      disc(ctx, 0, -33, 14, 5.6); inked(ctx, "#b3bed0", 2.2);
      box(ctx, -4, -40, 8, 5, 2); inked(ctx, "#8a97ad", 1.8);
      break;
    }
    case "cone":
      ctx.globalAlpha = 0.2; disc(ctx, 0, 1, 15, 7); fill(ctx, "#101a2c"); ctx.globalAlpha = 1;
      disc(ctx, 0, 0, 13.5, 6); inked(ctx, "#d95f1e", 2);
      ctx.beginPath(); ctx.moveTo(-8.5, -1); ctx.lineTo(-2.6, -31); ctx.quadraticCurveTo(0, -33, 2.6, -31); ctx.lineTo(8.5, -1); ctx.quadraticCurveTo(0, 3.4, -8.5, -1); ctx.closePath();
      inked(ctx, "#ff8a33", 2.2);
      ctx.beginPath(); ctx.moveTo(-6.4, -11); ctx.lineTo(-4.6, -20); ctx.quadraticCurveTo(0, -18, 4.6, -20); ctx.lineTo(6.4, -11); ctx.quadraticCurveTo(0, -8, -6.4, -11); ctx.closePath();
      fill(ctx, "#ffffff");
      break;
    case "barrier": {
      groundShadow(ctx, view, 14, 25);
      for(const x of [-18,18]) {
        block(ctx, view, -8, 10, x-3, x+3, 0, 38, {back:"#f7fcff",side:"#bac8da",top:"#ffffff"},1.5);
        const [px,py]=at(view,[0,x,40]);
        disc(ctx,px,py,4.8);inked(ctx,"#ffb32e",2);
      }
      block(ctx, view,-7, 3,-26,26,12,32,{back:"#fff1ce",side:"#f37616",top:"#ffcf7e"},2);
      onBack(ctx,view,-7,-26,32,()=>{
        ctx.fillStyle="#f25519";
        for(let i=0;i<3;i++){
          ctx.beginPath();ctx.moveTo(i*17+9,1);ctx.lineTo(i*17+17,1);ctx.lineTo(i*17+8,19);ctx.lineTo(i*17,19);ctx.closePath();ctx.fill();
        }
      });
      break;
    }
    case "bale": {
      const turn = moved / 21;
      ctx.globalAlpha = 0.22; disc(ctx, 0, 2, 27, 12); fill(ctx, "#101a2c"); ctx.globalAlpha = 1;
      // Rolling across the road, so the round end faces the camera.
      for (const step of [1, 0]) {
        const [x, y] = at(view, [step * 36 - 18, 0, 21]);
        disc(ctx, x, y, 22, 21); inked(ctx, step ? "#c9962f" : "#e8bf57", 2.2);
        if (step) {
          const [x2, y2] = at(view, [-18, 0, 21]);
          ctx.beginPath(); ctx.moveTo(x - 20, y - 8); ctx.lineTo(x2 - 20, y2 - 8); ctx.lineTo(x2 + 20, y2 + 8); ctx.lineTo(x + 20, y + 8); ctx.closePath(); fill(ctx, "#d9a93f");
        }
      }
      const [x, y] = at(view, [-18, 0, 21]);
      ctx.strokeStyle = "#a8781f"; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 44; i += 1) {
        const a = turn + i * 0.36; const r = i * 0.42;
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.95);
      }
      ctx.stroke();
      break;
    }
    case "tractor": {
      const jig = Math.sin(time * 22) * 0.7;
      groundShadow(ctx, view, 46, 26);
      ctx.save(); ctx.translate(0, jig);
      block(ctx, view, 4, 46, -13, 13, 16, 41, { back: "#2c7a3d", side: "#3b9a4f", top: "#58b96b" });
      wheel(ctx, view, 36, 20, 11, time * 3);
      block(ctx, view, -34, 6, -17, 17, 16, 36, { back: "#2c7a3d", side: "#3b9a4f", top: "#58b96b" });
      block(ctx, view, -27, 1, -14, 14, 36, 66, { back: "#a9d8ee", side: "#93c8e0", top: "#f2c531" }, 2);
      const [px, py] = at(view, [26, 4, 41]);
      box(ctx, px - 2.4, py - 19, 4.8, 20, 2); inked(ctx, "#4b5470", 1.6);
      onSide(ctx, view, -22, 25, 25, () => {
        disc(ctx, 0, 0, 25); fill(ctx, INK);
        disc(ctx, 0, 0, 13); fill(ctx, "#f2c531");
        disc(ctx, 0, 0, 4.5); fill(ctx, "#9a7a12");
        ctx.strokeStyle = "#4b5470"; ctx.lineWidth = 3;
        for (let i = 0; i < 10; i += 1) {
          const a = time * 1.6 + (i * Math.PI) / 5;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * 17, Math.sin(a) * 17); ctx.lineTo(Math.cos(a + 0.2) * 23, Math.sin(a + 0.2) * 23); ctx.stroke();
        }
      });
      // The orange triangle every slow farm vehicle carries.
      onBack(ctx, view, -34, -17, 36, () => {
        ctx.beginPath(); ctx.moveTo(17, 1); ctx.lineTo(27, 17); ctx.lineTo(7, 17); ctx.closePath(); inked(ctx, "#ff7a1a", 2, "#b3271e");
      });
      ctx.restore();
      break;
    }
  }
}
