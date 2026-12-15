import { MAZE, TOTAL, BONUS } from "@/lib/games/medic-munch/maze";
import { SCENE_FRAMES, LAST_LEVEL, bonusIndex, rules, INTERVAL } from "@/lib/games/medic-munch/rules";
import { names, script as s, snacks, lines, comeback } from "@/lib/games/medic-munch/copy";
import type { Game } from "@/lib/games/medic-munch/engine";
import { drawScene } from "./cutscenes";
import { pixel, width } from "./lettering";
import { drawPerson, drawItem, colors } from "./sprites";

type C = CanvasRenderingContext2D;
const night = "#040d1a", gold = "#ffd54a", mint = "#62fbe2", cream = "#fff8de";
const cell = 24, W = 672, H = 744, top = 60;
const sx = (i: number) => i % 28 * cell + 12;
const sy = (i: number) => Math.floor(i / 28) * cell + 12;
const px = (n: number) => Math.round(n * cell / 256);

function box(c: C, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color;
  c.fillRect(x,y,w,h);
}
function centered(c: C, label: string, x: number, y: number, size: number, max: number, color: string) {
  pixel(c,label,x,y,Math.min(size,max/width(label)),color,"center");
}

// Trace the navigable graph as layered strokes, ending with a dark linoleum lane.
// All wall and sign geometry is cached. No bitmap downloads or layout reads per tick.
function floor() {
  const sheet = document.createElement("canvas");
  sheet.width = W;
  sheet.height = H;
  const c = sheet.getContext("2d")!;
  box(c,"#0b2543",0,0,W,H);
  for (let i = 0; i < 31; i++) {
    box(c,"#102e50",0,i*24+12,W,2);
    box(c,"#102e50",i*24+12,0,2,H);
  }
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  for (const [y,row] of MAZE.entries()) for (let x = 0; x < row.length; x++) {
    if (row[x] === "#") continue;
    const a = x*cell+12, b = y*cell+12;
    if (row[x+1] !== "#") { c.moveTo(a,b); c.lineTo(a+cell,b); }
    if (MAZE[y+1][x] !== "#") { c.moveTo(a,b); c.lineTo(a,b+cell); }
    if (!x) { c.moveTo(a,b); c.lineTo(-12,b); }
  }
  for (const [stroke,size] of [
    ["#071328",44], ["#186498",40], ["#49b7cf",36], ["#163964",32], ["#040a19",28],
  ] as const) {
    c.lineWidth = size;
    c.strokeStyle = stroke;
    c.stroke();
  }
  // Reflective sill plates and painted bay chevrons.
  for (const x of [17, 519]) for (const y of [5,H-9]) {
    for (let k=0; k<6; k++) box(c,k%2? "#62d7ed":"#ffba46",x+k*24,y,18,4);
  }
  for (const side of [1,-1]) {
    c.save();
    c.translate(side === 1 ? 5 : W-5,372);
    c.scale(side,1);
    for (let i=0; i<3; i++) for (let j=-3; j<=3; j++)
      box(c,"#3894af",i*16+Math.abs(j)*2,j*2,4,2);
    c.restore();
  }
  box(c,"#1f4766",248,320,176,104);
  box(c,"#0a172b",252,324,168,96);
  box(c,"#68ffda",301,314,46,5);
  pixel(c,s.serving,258,333,1.9,"#cdf7f9");
  pixel(c,s.number,412,330,2.5,gold,"right");
  for (let i=0; i<4; i++) {
    box(c,"#1b4f70",260+i*40,390,32,12);
    box(c,"#4483a5",260+i*40,390,32,3);
    box(c,"#537897",265+i*40,402,4,10);
    box(c,"#537897",284+i*40,402,4,10);
  }
  // Parked rig in the service bay, below the waiting room.
  const rig = [
    "          cc rr cc   ",
    "       wwwwwwwwwwwww ",
    "  wwww wwwwrwwwwbbbw ",
    " wbbbw wwwrrrwwwbbbw ",
    "wwbbbw wwwwrwwwwwwww ",
    "ywwwwwwwwwwwwwwwwwww ",
    "rrrrrrrrrrrrrrrrrrrrr",
    " wdddwddddddddwdddw  ",
    "  dwd          dwd   ",
    "  ddd          ddd   ",
  ];
  const ink:Record<string,string> = {w:"#89a5b8",c:"#41a9be",r:"#d35357",b:"#245373",y:gold,d:"#061324"};
  for(const [row,data] of rig.entries()) for(const [col,key] of data.split("").entries()) {
    if(key !== " ") box(c,ink[key],294+col*4,471+row*4,4,4);
  }
  return sheet;
}

function notice(c:C, a:string, b:string, color:string) {
  const w=Math.min(626,Math.max(300,width(a,5)+44,width(b,3.5)+44));
  const x=Math.round((W-w)/2);
  box(c,night,x-4,342,w+8,106);
  box(c,color,x,346,w,98);
  box(c,"#08162d",x+4,350,w-8,90);
  centered(c,a,336,361,5,w-24,color);
  centered(c,b,336,407,3.5,w-24,cream);
}

// Leave room beside each portrait for two balanced lines of pixel text.
function speech(c:C, text:string, x:number, y:number) {
  const size=4;
  if(width(text,size)<=486) {
    centered(c,text,x,y+20,size,486,cream);
    return;
  }
  let split=0, narrowest=Infinity;
  for(let i=1;i<text.length;i++) {
    if(text[i]!==" ") continue;
    const widest=Math.max(width(text.slice(0,i)),width(text.slice(i+1)));
    if(widest<narrowest) { split=i; narrowest=widest; }
  }
  const scale=Math.min(size,486/narrowest);
  centered(c,text.slice(0,split),x,y,scale,486,cream);
  centered(c,text.slice(split+1),x,y+40,scale,486,cream);
}

function caught(c:C, who:NonNullable<Game["heldBy"]>, quip:number) {
  const index=quip%lines[who].length;
  const answer=comeback(who,index);
  const y=answer?277:351;
  const height=answer?302:154;
  box(c,night,16,y-5,640,height+10);
  box(c,colors[who],21,y,630,height);
  box(c,"#08162d",25,y+4,622,height-8);
  drawPerson(c,who,98,y+77,108,6,"right");
  centered(c,s.thanks+" "+names[who],394,y+20,3.5,486,colors[who]);
  speech(c,lines[who][index],394,y+61);
  if(answer) {
    box(c,"#36506e",40,y+149,592,3);
    drawPerson(c,"medic",574,y+222,108,6,"left");
    centered(c,s.medic,278,y+167,3.5,486,gold);
    speech(c,answer,278,y+208);
  }
}

export interface Rival { name:string; score:number; me:boolean }
export function display(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d",{alpha:false})!;
  const board = floor();
  let message = "", until = 0;
  return (g: Game, rivals: Rival[], best: number, reduced: boolean, countdown=0, quip=0) => {
    c.imageSmoothingEnabled = false;
    if (g.phase === "scene") {
      drawScene(c,g.level,SCENE_FRAMES-g.timer,reduced);
      pixel(c,s.skip,336,819,3,cream,"center");
    } else {
      box(c,night,0,0,W,864);
      c.save();
      c.translate(0,top);
      c.drawImage(board,0,0);
      if (g.phase === "clear") {
        c.globalAlpha=reduced ? 0.13 : 0.14 + 0.07*Math.sin(g.timer/9);
        box(c,mint,0,0,W,H);
        c.globalAlpha=1;
      }
      const f=g.ticks;
      for(let i=0; i<g.beans.length; i++) {
        if (!g.beans[i]) continue;
        const x=sx(i), y=sy(i);
        if(g.beans[i]===2) {
          drawItem(c,8,x,y,44,reduced?0:f);
          continue;
        }
        box(c,"#dc884c",x-4,y-2,8,5);
        box(c,"#ffe0a0",x-3,y-4,6,7);
        box(c,"#a76245",x-2,y,2,2);
        box(c,"#a76245",x,y-2,2,2);
      }
      if(g.bonus) drawItem(c,bonusIndex(g.level),sx(BONUS),sy(BONUS),48,reduced?0:f);
      const bar = g.coffee ? g.coffee/rules(g.level).coffee : ((TOTAL-g.left)%INTERVAL)/INTERVAL;
      const accent = g.coffee ? gold : g.handoff ? "#ff9184" : mint;
      centered(c,g.coffee?s.coffee:g.handoff?s.handoff:s.level+" "+g.level,336,235,3,162,accent);
      box(c,"#071328",261,268,150,6);
      box(c,accent,261,268,Math.round(bar*150),6);
      if(g.level===LAST_LEVEL) {
        c.globalAlpha=.32;
        for(let n=0;n<48;n++) box(c,n%3===0?"#502675":"#144269",336,16*n,336,14);
        c.globalAlpha=1;
        for(let n=0;n<3;n++) {
          box(c,"#250d34de",366+16*n,90+n*221,238,60);
          pixel(c,s.crash,376+16*n,99+n*221,3,"#ff8499");
          pixel(c,s.saving,376+16*n,130+n*221,2,cream);
        }
      }
      for (const p of g.crew) {
        if (g.phase==="gulp" && g.gulped===p.who) continue;
        const warn = !reduced && g.coffee < 100 && Math.floor(g.coffee/15)%2===0;
        const mode = p.status==="shoes"?"shoes":p.edible?warn?"warning":"gown":"normal";
        const x=px(p.x), y=px(p.y);
        const paint = (v:number) => drawPerson(c,p.who,v,y,44,p.status==="active"?g.clock:f,p.dir,mode,p.look);
        paint(x);
        if(x<24 || x>W-24) paint(x<24?x+W:x-W);
      }
      const m=g.player;
      const paint=(v:number)=>drawPerson(c,"medic",v,px(m.y),48,g.clock,m.dir,g.phase==="gulp"?"gulp":"normal");
      paint(px(m.x));
      if(px(m.x)<24 || px(m.x)>W-24) paint(px(m.x)<24?px(m.x)+W:px(m.x)-W);
      c.restore();
      if(g.events.includes("bonus")) {message=snacks[bonusIndex(g.level)]+" +"+rules(g.level).bonus;until=f+108;}
      if(g.events.includes("extra")) {message=s.extra;until=f+130;}
      const rival = rivals.filter(r=>!r.me && r.score>=g.score).at(-1);
      pixel(c,s.score,12,3,2.5,mint);
      pixel(c,String(g.score).padStart(6,"0"),12,26,4,cream);
      pixel(c,s.left,W-12,3,2.5,mint,"right");
      pixel(c,String(g.left),W-12,26,4,cream,"right");
      centered(c,rival?(rival.score-g.score+10)+" "+s.pass+" "+rival.name:s.record+" "+Math.max(g.score,best),366,17,3.5,336,gold);
      for(let i=0;i<g.lives;i++) drawPerson(c,"medic",24+i*39,832,40,0,"right");
      g.items.slice(-4).forEach((v,i)=>drawItem(c,v,W-24-i*39,832,42,0));
      const caption = f<until?message:g.bonus?snacks[bonusIndex(g.level)]:g.handoff?s.handoff:"";
      if(caption) centered(c,caption,329,824,3,314,cream);
      if(g.phase==="ready") notice(c,s.level+" "+g.level,s.opener[(g.level-1)%s.opener.length],gold);
      if(g.phase==="caught" && g.heldBy) caught(c,g.heldBy,quip);
      if(g.phase==="clear") notice(c,s.clear,s.next+" "+(g.level+1),mint);
      if(g.phase==="gulp") {
        const cx=Math.max(147,Math.min(W-147,px(m.x)));
        const y=top+px(m.y)+(m.y<1000?34:-102);
        box(c,"#061229f5",cx-146,y,292,70);
        pixel(c,"+"+g.points,cx,y+6,4,gold,"center");
        centered(c,s.gulp[(g.eaten-1)%s.gulp.length],cx,y+42,3,276,cream);
      }
    }
    if(countdown) {
      box(c,"#040d1ad4",0,0,W,864);
      pixel(c,String(countdown),336,330,26,gold,"center");
    }
  };
}
