"use client";

import { useEffect, useRef } from "react";
import { drawAmbulance } from "./scene/vehicles";
import { drawHouse, drawTree, drawWaterTower } from "./scene/buildings";
import { disc, fill, inked, INK, type Ctx } from "./scene/ink";
import type { View } from "./scene/view";
import { words } from "./words";

/** Cover illustration, in the same ink and with the same rig as the playable street. */
function bee(c: Ctx, x: number, y: number, size: number, angle: number) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(size,size);
  c.lineJoin="round";
  c.lineCap="round";
  for (const side of [-1,1]) {
    disc(c,side*7,-14,7,13,side*.63); inked(c,"#e5fcff",2.4);
    disc(c,side*8,-18,2.3,5,side*.63); fill(c,"white");
  }
  c.beginPath(); c.moveTo(-13,-4); c.lineTo(-26,-1); c.lineTo(-13,4); fill(c,INK);
  disc(c,0,0,18,12); inked(c,"#ffbb16",3);
  c.save(); c.clip();
  c.lineWidth=6; c.strokeStyle=INK;
  for(const dx of [-11,0]){
    c.beginPath(); c.moveTo(dx+4,-12); c.quadraticCurveTo(dx-5,0,dx,12); c.stroke();
  }
  c.restore();
  disc(c,12,-1,9,10); fill(c,INK);
  disc(c,15,-4,3,3.7); fill(c,"#fff");
  c.restore();
}

function paint(c:Ctx) {
  const view:View={width:1100,height:480,anchorX:0,anchorY:0,scale:1,fx:.94,fy:-.22,rx:.47,ry:.52,up:1};
  const sky=c.createLinearGradient(0,0,0,325);
  sky.addColorStop(0,"#3ac9f6"); sky.addColorStop(1,"#d2faff");
  c.fillStyle=sky; c.fillRect(0,0,1100,480);
  // Sunburst behind the lettering.
  c.save(); c.translate(235,209);
  for(let i=0;i<24;i++){
    c.rotate(Math.PI/12);
    c.beginPath(); c.moveTo(0,0); c.lineTo(550,20); c.lineTo(550,84);
    fill(c,"#ffffff24");
  }
  c.restore();
  for(const [x,y,k] of [[-40,107,1.1],[435,153,.85],[965,87,1.2],[597,40,.48],[180,254,1.4],[818,160,1.3]]){
    for(const [dx,dy,r] of [[0,0,45],[46,-15,47],[96,1,30],[129,15,16],[30,27,65]]){
      disc(c,x+dx*k,y+dy*k,r*k,(dy===27?12:r)*k);fill(c,"#fffce9");
    }
  }
  function prop(x:number,y:number,k:number,draw:()=>void) {
    c.save(); c.translate(x,y); c.scale(k,k); draw(); c.restore();
  }
  function strip(y:number,h:number,color:string){
    c.beginPath(); c.moveTo(0,y);c.lineTo(1100,y-110);c.lineTo(1100,y+h-110);c.lineTo(0,y+h);fill(c,color);
  }
  strip(332,260,"#8ad15d");
  prop(982,245,.70,()=>drawWaterTower(c));
  for(let i=0;i<18;i++) prop(i*68-20,321-i*6.6,.50+(i%3)*.13,()=>drawTree(c,i));
  for(let i=0;i<6;i++) prop(70+i*188,328-i*18,.72,()=>drawHouse(c,view,i+2));
  for(let i=0;i<6;i++) prop(i*186+36,350-i*18,.93,()=>drawTree(c,i+4));
  strip(398,181,INK);strip(403,171,"#f9e7b8");strip(420,143,"#49556b");
  c.save(); c.rotate(-Math.atan(.1));
  c.fillStyle="#ffe8a5";
  for(let i=0;i<13;i++) c.fillRect(i*118-28,472,69,8);
  for(let i=0;i<13;i++) c.fillRect(i*118+7,523,80,8);
  c.restore();
  for(let i=0;i<10;i++) {
    const x=408+i*31;
    disc(c,x,430-(i%3)*6,12+i*3,10+i*2);fill(c,"#fff6cf");
  }
  prop(796,393,2.87,()=>{
    c.rotate(.07);
    drawAmbulance(c,view,{travelled:8,shake:0,lean:0,time:0,calm:true,throwing:{side:1,since:.18}});
  });
  c.lineWidth=3.8; c.strokeStyle=INK; c.setLineDash([9,11]); c.lineCap="round";
  c.beginPath(); c.moveTo(244,32); c.bezierCurveTo(306,6,452,100,504,49);
  c.bezierCurveTo(538,13,457,0,476,45); c.quadraticCurveTo(506,110,551,104);c.stroke();c.setLineDash([]);
  for(let i=0;i<24;i++) bee(c,472+((i*47)%192),153+Math.sin(i*2)*35+(i%5)*21,.34+.12*(i%3),-.3+(i%6)*.08);
  bee(c,553,103,2.15,-.35);bee(c,506,232,1.33,.15);bee(c,627,66,.95,-.2);
  bee(c,1043,341,1.37,-.29);bee(c,1006,404,.78,.16);bee(c,1072,387,.48,-.11);
  // Speed lines are painted once so the menu stays still for readers.
  c.lineWidth=5; c.strokeStyle="#fffde2";
  for(const [x,y,w] of [[482,375,109],[530,354,49],[474,402,74],[951,461,122],[999,445,98]]){
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+w,y-11); c.stroke();
  }
}

export default function Poster({className}: {className?:string}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const c=ref.current?.getContext("2d");
    if(!c)return;
    c.save();c.scale(2,2);paint(c);c.restore();
  },[]);
  return <canvas className={className} ref={ref} aria-label={words.art} role="img" width={2200} height={960}/>;
}
