import { title, lines, names, script as s } from "@/lib/lounge/games/medic-munch/copy";
import { cast } from "@/lib/lounge/games/medic-munch/rules";
import { drawPerson, drawItem, colors } from "./sprites";
import { pixel, width } from "./lettering";

type C = CanvasRenderingContext2D;

// Same artwork is used by the attract screen and square arcade tile.
export function marquee(c: C, frame: number, card = false) {
  c.save();
  c.imageSmoothingEnabled = false;
  const rect = (x:number,y:number,w:number,h:number,ink:string) => {
    c.fillStyle = ink;
    c.fillRect(x,y,w,h);
  };
  const sky = ["#071533","#0a2246","#123056","#183b67","#2f497a","#71456a","#c15a50"];
  sky.forEach((ink,i) => rect(0,48*i,720,49,ink));
  for (let i=1;i<50;i++) {
    const x=i*163%716, y=i*i*31%206;
    rect(x,y,3,3,i%3?"#5893b6":"#ffffc9");
    if(i%6===0) {rect(x-4,y,11,3,"#fff7bf");rect(x,y-4,3,11,"#fff7bf");}
  }
  // Amber window light and a crescent above the loading dock.
  for(let y=-9;y<=9;y++) {
    const a=Math.round(Math.sqrt(90-y*y))*4;
    rect(656-a,58+y*4,a*2,4,"#ffe48a");
    rect(639-a,52+y*4,a*2,4,y< -1?sky[0]:y<11?sky[1]:sky[2]);
  }
  for(let k=0;k<18;k++) {
    const x=k*42, y=202+k*37%89;
    rect(x,y,44,340-y,"#07132d");
    for(let j=y+8;j<316;j+=14) for(let m=0;m<3;m++) {
      rect(x+m*12+4,j,7,7,(m+j+k)%6?"#173455":"#ffa957");
    }
  }
  rect(0,324,720,94,"#122943");
  rect(0,324,720,6,"#6399aa");
  rect(0,331,720,7,"#02102b");
  for(let i=0;i<10;i++) rect(i*90-Math.floor(frame*2)%90,366,51,6,"#ffad49");
  for(let i=0;i<24;i++) rect(i*30,397,30,7,i%2?"#fa5259":"#f8edc9");
  const words=title.split(" ");
  c.save();
  c.transform(1,-.05,-.085,1,0,0);
  words.forEach((word,i)=>{
    const size=Math.min(14,368/width(word)), y=60+i*120, x=49;
    for(let j=22;j>=0;j-=2) pixel(c,word,x+Math.round(j*.4),y+j,size,j>16?"#030b21":j>5?i?"#b43e35":"#1f74a2":i?"#ff902e":"#6be8ee");
    pixel(c,word,x,y,size,i?"#ffda38":"#fffeda");
    c.save(); c.beginPath(); c.rect(x,y,425,size*1.75); c.clip();
    pixel(c,word,x,y,size,i?"#fff98b":"#ffffff"); c.restore();
  });
  c.restore();
  rect(460,335,188,13,"#081226");
  drawPerson(c,"medic",565,206,287,frame,"left","gulp");
  drawItem(c,8,345,310,97,frame);
  for (let i=0;i<3;i++) rect(409+23*i,278-6*i,11,10,"#ffe095");
  if(card) {
    rect(0,405,720,315,"#07122a");
    cast(1).forEach((person,i)=>drawPerson(c,person,95+176*i,525,166,6,"left"));
  }
  c.restore();
}

export function lineup(c:C, variant:number) {
  c.clearRect(0,0,720,384);
  cast(1).forEach((person,index) => {
    const y=96*index;
    drawPerson(c,person,48,y+47,84,5,"right");
    pixel(c,names[person],108,y+10,4,colors[person]);
    const line=lines[person][variant%lines[person].length];
    pixel(c,line,108,y+54,Math.min(3.6,594/width(line)),"#f1f3ee");
  });
}

export function end(c:C, person: keyof typeof names, score:number, level:number) {
  c.clearRect(0,0,720,252);
  drawPerson(c,person,119,122,194,6,"right");
  pixel(c,s.thanks,250,20,4,"#bed9ec");
  pixel(c,names[person],250,68,Math.min(7,446/width(names[person])),colors[person]);
  pixel(c,s.level+" "+level,250,151,3.5,"#62fbe2");
  pixel(c,String(score),250,188,7,"#ffda38");
}
