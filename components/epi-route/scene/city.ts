import { ROAD_HALF } from "@/lib/epi-route/config";
import { drawTree, drawShrub } from "./buildings";
import { box, chance, darker, disc, fill, INK, inked, lighter, polygon, type Ctx } from "./ink";
import type { Reach } from "./sprites";
import type { View } from "./view";

type Add = (band: number, u: number, w: number, key: string, size: Reach, paint: (ctx: Ctx) => void) => void;
type Pave = (u0: number, u1: number, w0: number, w1: number, paint: string) => void;

// A block holds three addresses, then a side street. The green signals face the route.
const district = [
  { pitch: 295, paving: "#ebd5b8", brick: "#dba17d", road: "#565e6a", verge: "#90c963" },
  { pitch: 258, paving: "#f4dbbe", brick: "#c67558", road: "#505a6d", verge: "#d4b194" },
  { pitch: 228, paving: "#d4e2df", brick: "#72adaf", road: "#405569", verge: "#9caeb6" },
  { pitch: 202, paving: "#e4dbe2", brick: "#96678a", road: "#424761", verge: "#9495aa" },
] as const;

export function boulevard(c: Ctx, v: View, level: number, travel: number, behind: number, ahead: number, strip: Pave) {
  const d = district[Math.min(level - 2, 3)];
  const period = d.pitch * 3 + 156;
  const edge = ROAD_HALF;
  c.fillStyle = d.verge;
  c.fillRect(-8, -8, v.width + 16, v.height + 16);
  for (const sign of [-1, 1]) {
    strip(behind, ahead, sign * edge, sign * 235, d.paving);
    strip(behind, ahead, sign * 148, sign * 159, d.brick);
    strip(behind, ahead, sign * edge, sign * (edge + 6), "#fff5d7");
    strip(behind, ahead, sign * edge, sign * (edge + 2), "#71788a");
    for (let u = behind - ((behind + travel) % 55 + 55); u < ahead; u += 55) {
      strip(u, u + 2, sign * (edge + 6), sign * 235, "#344f632a");
    }
  }
  strip(behind, ahead, -edge, edge, d.road);
  for (const sign of [-1, 1]) {
    strip(behind, ahead, sign * 91, sign * 94, "#f5d16b");
    strip(behind, ahead, sign * 96, sign * 100, "#192d4529");
  }
  const first = Math.floor((behind + travel) / period) - 1;
  const last = Math.ceil((ahead + travel) / period) + 1;
  for (let b = first; b <= last; b++) {
    const u = b * period - travel;
    // White lane dashes stop at the striped crossing, so the three lanes remain easy to follow.
    for (let x = u + 96; x < u + period - 127; x += 84) {
      if (x + 39 < behind || x > ahead) continue;
      for (const y of [-33.5, 33.5]) strip(x, x + 39, y - 2.1, y + 2.1, "#e6e3ce");
    }
    if (u < behind - 100 || u > ahead + 100) continue;
    strip(u - 70, u + 70, -3000, 3000, d.road);
    for (const s of [-1, 1]) {
      strip(u - 1.5,u + 1.5,s * 124,s * 2600, "#f7d161");
      strip(u - 62,u + 62,s * edge,s * 116,"#d4daea74");
      strip(u - 73,u + 73,s * 118,s * 145,d.paving);
      for (let j = -4; j <= 4; j++) {
        strip(u + s * 34, u + s * 67, j * 21 - 6, j * 21 + 6, "#e7e9e6");
      }
    }
  }
}

const shops = [
  ["CAFE", "#db7463", "#b94344"],
  ["BOOKS", "#68abb0", "#165987"],
  ["BLOOMS", "#efa982", "#c74475"],
  ["MARKET", "#df9060", "#197f68"],
  ["BAKERY", "#f0b651", "#b7523d"],
  ["RECORDS", "#a187b7", "#654792"],
] as const;

function tile(c: Ctx, x: number, y: number, w: number, h: number, shade: string, stroke = 1.6) {
  c.fillStyle = shade;
  c.fillRect(x,y,w,h);
  if (stroke) { c.strokeStyle = INK; c.lineWidth = stroke; c.strokeRect(x,y,w,h); }
}

function sign(c: Ctx, label: string, x: number, y: number, w: number, colour: string, bulbs: boolean) {
  box(c, x, y, w, 23, 4); inked(c,colour,2);
  c.fillStyle = "#fff7d9";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "900 14px system-ui, sans-serif";
  c.fillText(label, x+w*.5, y + 11.8, w-9);
  if (bulbs) {
    for (let i = 5; i < w - 1; i += 8) for (const offset of [2,21]) {
      disc(c,x+i,y+offset,1.2);fill(c,"#ffe28e");
    }
  }
}

function windowPane(c: Ctx,x:number,y:number,w:number,h:number,colour:string) {
  tile(c,x,y,w,h,colour,1.4);
  tile(c,x+1,y+1,w-2,3,"#20395552",0);
  polygon(c,[[x+2,y+h*.61],[x+w-2,y+4],[x+w-2,y+h*.43],[x+2,y+h-2]]);
  fill(c,"#dbfaff58");
  tile(c,x-1,y+h,w+2,2,"#fff0cd",0);
}

/** Both the end wall and the street-facing plane get windows and a separate shop front. */
function facade(c: Ctx, width: number, stories: number, design: number, level: number, shade: boolean) {
  const [shop,paint,accent] = shops[design];
  const modern = level >= 4;
  const glass = modern && (level === 4 || design % 2 === 0);
  const night = level === 5;
  const name = night ? ["CINEMA", "JAZZ", "BLOOMS", "MARKET", "CAFE", "RECORDS"][design] : shop;
  const height = 76 + stories * 39;
  const tint = modern ? (night ? ["#a67893","#7573a8","#536a8e"] : ["#45769a","#35898e","#588eb3"])[design % 3] : paint;
  const wall = shade ? darker(tint,.18) : tint;
  const trim = modern ? (night ? "#ffe8aa" : "#def2fa") : "#fff1cb";
  tile(c,0,-height,width,height,wall,2.3);
  if (!glass) {
    c.fillStyle = "#6a384328";
    for (let y = -height+12; y < -78; y += 12) {
      const offset = (Math.abs(y)%24) < 12 ? 0 : 14;
      for(let x = 3+offset; x < width-18; x += 40)c.fillRect(x,y,15,5);
    }
  }
  const cols = Math.max(3, Math.floor((width-4) / (glass ? 27 : 34)));
  const unit = (width-12) / cols;
  for(let row=0; row<stories; row++) {
    const top = -height + row*39;
    for(let i=0; i<cols; i++) {
      const x = 6 + i*unit;
      const lit = chance(design*80+row,i)<(night ? .31 : .09);
      if (glass) {
        tile(c,x+1,top+5,unit-2,33,lit ? "#ffdb90" : shade ? "#478cb1" : "#8cdef0",1.2);
        tile(c,x+2,top+6,unit-4,6,"#1531552f",0);
      } else {
        windowPane(c,x+4,top+7,unit-8,24,lit?"#ffda8f":"#7ec1d7");
        tile(c,x+unit*.5-1,top+7,2,24,trim,0);
        tile(c,x+2,top+5,unit-4,4,trim,0);
      }
    }
  }
  if(glass){
    c.save();c.beginPath();c.rect(3,-height+4,width-6,height-81);c.clip();
    const d = height - 76;
    polygon(c,[[-7,-80],[21,-80],[21+d*.44,-height],[-7+d*.44,-height]]);fill(c,"#eefaff32");
    polygon(c,[[32,-80],[44,-80],[44+d*.44,-height],[32+d*.44,-height]]);fill(c,"#eefaff22");
    c.restore();
  }
  // Recessed door, angled highlights on the display glass and a striped canvas awning.
  tile(c,1,-76,width-2,75,shade ? "#374961" : "#4b5f73",0);
  tile(c,2,-76,width-4,5,trim,0);
  const centre=width*.5;
  for(const x of [6,centre+13])windowPane(c,x,-40,centre-19,32,modern?"#61adc4":"#91d4d6");
  tile(c,centre-10,-42,20,42,accent);
  tile(c,centre-7,-39,14,26,"#b3e3ec",1);
  tile(c,centre+4,-12,3,6,trim,0);
  tile(c,3,-49,width-6,12,"#16223c65",0);
  const number = width > 140 ? 13 : 9;
  const step = (width-6)/number;
  for(let i=0; i<number; i++) {
    const col = i%2 === 0 ? accent : trim;
    const x = 3+step*i;
    box(c,x,-53,step+.3,12,[0,0,3,3]);inked(c,col,1);
    tile(c,x+.4,-53,step-.5,4,lighter(col,.15),0);
  }
  sign(c,name,centre-Math.min(43,centre-5),-73,Math.min(86,width-10),accent,night);
  tile(c,0,-height,width,5,trim,1.3);
}

// Origin at the near, curb-side corner. Build in street coordinates, not screen-aligned billboards.
function building(c: Ctx,v: View,side: number,length: number,depth: number,stories: number,design: number,level: number) {
  const dx = v.fx * length, dy = v.fy * length;
  const base = side < 0 ? -depth * v.rx : 0;
  const width = depth * v.rx;
  const height = 76 + stories*39;
  const right = base + width;
  c.save(); c.lineJoin = "round";
  c.save();
  c.transform(v.rx,0,0,1,base,0);facade(c,depth,stories,design,level,true);c.restore();
  if (v.fx > .03) {
    c.save();
    c.transform(v.fx,v.fy,0,1,right,0);facade(c,length,stories,design,level,false);c.restore();
  }
  const roof = level>=4 ? "#93acbb" : "#ba9780";
  polygon(c,[[base,-height],[right,-height],[right+dx,-height+dy],[base+dx,-height+dy]]);
  inked(c,roof,2.1);
  polygon(c,[[base+6,-height-3],[right-7,-height-3],[right+dx-6,-height+dy+5],[base+dx+7,-height+dy+5]]);
  fill(c,darker(roof,.23));
  {
    // Vary skylights and ventilation units where the slant of the roof is most visible.
    const at = .28 + (design%3)*.17;
    const x=base+dx*at+width*.41,y=-height+dy*at;
    if (level<4 && design%2===0) {
      c.save();
      c.transform(v.rx,0,v.fx,v.fy,x,y);
      tile(c,-19,0,46,37,"#78c4d4",2);
      tile(c,-16,3,39,8,"#b8e2e2",0);
      tile(c,2,0,3,37,"#334760",0);
      c.restore();
    } else {
    tile(c,x-17,y-14,34,15,"#788eaa");
    tile(c,x-18,y-17,36,5,"#dbedf0");
    for(let i=0;i<4;i++)tile(c,x-12+i*7,y-10,2,7,"#344760",0);
    }
    if(level>=4 && design%2===1){
      tile(c,x+27,y-40,3,39,INK,0);
      disc(c,x+28.5,y-40,3);inked(c,"#ef6151",1.3);
    }
  }
  c.restore();
}

function signal(c: Ctx) {
  disc(c,0,0,13,4);fill(c,"#17264244");
  tile(c,-3,-89,6,89,"#46566b");tile(c,-6,-11,12,11,"#657383");
  box(c,-13,-118,26,54,6);inked(c,"#ffb326",2.4);
  box(c,-10,-115,20,48,4);fill(c,"#22263b");
  for(const [y,col] of [[-107,"#75394a"],[-91,"#8f6631"],[-75,"#4cf0a4"]] as const) {
    disc(c,0,y,6.1);inked(c,col,1.2);
  }
  disc(c,-1.6,-77,2.1);fill(c,"#e6ffea");
}

function planter(c: Ctx,variant:number) {
  disc(c,0,0,23,6);fill(c,"#17264244");
  drawShrub(c,variant);
  tile(c,-17,-10,34,11,"#a95639");
  tile(c,-19,-13,38,5,"#efa064");
  for (let i=0;i<6;i++){
    disc(c,-15+i*6,-16-6*chance(variant,i),2.8);fill(c,i%2?"#ffd43c":"#fff0ce");
  }
}

function streetLamp(c: Ctx, level: number) {
  tile(c,-3,-106,6,106,"#243952");
  tile(c,-7,-14,14,14,"#516782");
  tile(c,-4,-94,30,3,INK,0);
  box(c,6,-90,18,42,2);inked(c,level===5?"#ba5386":"#167892",1.3);
  polygon(c,[[15,-85],[22,-72],[15,-59],[8,-72]]);fill(c,"#ffdd72");
  disc(c,0,-113,11);inked(c,"#fff9cb",2);
  tile(c,-6,-105,12,4,"#33425a");
}

const mod = (n:number,m:number) => ((n%m)+m)%m;

/** Tall structures on the right have a setback based on their projected height. All scenery
 * is painted before either sidewalk, so it can never cover the player or a waiting neighbor. */
export function cityLots(v: View, level: number, travel: number, behind: number, ahead: number, add: Add) {
  const d = district[Math.min(3,level-2)], period = d.pitch*3 + 156;
  const high = level>=4;
  const length = d.pitch - (level===2 ? 82 : level===3 ? 45 : 20);
  const depth = high ? 139 : 122;
  const slope = v.fx / Math.max(.05,-v.fy);
  const right = (height:number, radius:number) => 151 + (slope*height + radius + 6)/v.rx;
  const start = Math.floor((behind + travel - 480 / Math.max(.05,-v.fy))/period);
  const finish = Math.ceil((ahead+travel)/period);
  const lightReach = {left:18,right:18,up:125,down:9};
  const treeReach = {left:60,right:60,up:150,down:20};
  const flowerReach = {left:29,right:29,up:50,down:18};
  const postReach = {left:17,right:32,up:131,down:11};
  for (let b=start;b<=finish;b++) {
    const cross = b*period;
    add(.25,cross-77,-162,"signal",lightReach,signal);
    add(0,cross+77,right(120,14),"signal",lightReach,signal);
    for (let n=0;n<3;n++) {
      const i = b*3+n;
      const u = cross+92+n*d.pitch;
      for (const side of [-1,1]) {
        const variant = mod((side===1 ? 5-i : i) + level,6);
        const row = high ? (level===4 ? [5,3,6,2,4,3] : [6,4,8,3,5,7]) : (level===2 ? [1,0,1,1,0,1] : [1,2,1,2,1,2]);
        const stories = side===1 ? Math.min(2,row[variant]) : row[variant];
        const height = 76 + stories*39;
        const w = side===1 ? right(height,2) : -174;
        const span = depth*v.rx;
        const reach = {left:side===1?6:span+6,right:(side===1?span:0)+length*v.fx+6,up:height-length*v.fy+50,down:8};
        add(0,u,w,"shop"+level+"/"+side+"/"+variant,reach,c=>building(c,v,side,length,depth,stories,variant,level));
        if (high && (side<0 || v.width>650)) {
          const distant = 5+mod(i+level,3);
          const farH=76+distant*39;
          const farW = side===1 ? Math.max(w+depth+22,right(farH,4)) : w-depth-40;
          add(-1,u-45,farW,"sky"+side+"/"+distant,{...reach,up:farH-length*v.fy+50},
            c=>building(c,v,side,length,depth,distant,distant%6,level));
        }
      }
      const foliage = mod(i,3);
      if (!high) {
        // The wider view exposes the garden behind the shops.
        for (const side of [-1,1]) {
          const setback = side === 1 ? right(145,14) + depth + 42 : -174 - depth - 50;
          add(-1,u+16,setback,"canopy"+foliage,treeReach,c=>drawTree(c,foliage));
          add(-1,u+105,setback+side*61,"canopy"+n,treeReach,c=>drawTree(c,n));
          add(-1,u+73,setback+side*122,"flowers"+n,flowerReach,c=>planter(c,n));
        }
      }
      if (level===2 && n===2) {
        add(0,u-4,-208,"canopy"+foliage,treeReach,c=>drawTree(c,foliage));
      } else {
        add(0,u-8,-167,"flowers"+foliage,flowerReach,c=>planter(c,foliage));
      }
      if (n===1) add(.2,u-9,-167,"lamp",postReach,c=>streetLamp(c,level));
      if(n===2) add(0,u-38,right(120,42),"canopy"+foliage,treeReach,c=>drawTree(c,foliage));
      else if(n===1) add(0,u-14,right(125,9),"lamp",postReach,c=>streetLamp(c,level));
      else add(0,u-17,right(36,18),"flowers"+foliage,flowerReach,c=>planter(c,foliage));
    }
  }
}
