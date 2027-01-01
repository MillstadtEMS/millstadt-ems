// Run with Node to reproduce the reviewed layout. No generator runs on a player's device.
import assert from "node:assert/strict";
const words = "AMBULANCE PARAMEDIC DISPATCHER STRETCHER TOURNIQUET STETHOSCOPE OXYGEN SPLINT STROKE ADDRESS HELMET SIREN PULSE GAUZE AED CPR EMT".split(" ");
let seed = 39;
const random = () => (seed=seed*16807%2147483647)/2147483647;
const key = (r,c) => r*256+c;
function attempt(){
  const grid=new Map(), placed=[];
  let top=0,left=0,right=0,bottom=0;
  function fits(word,row,col,down){
    const dr=down?1:0, dc=1-dr;
    if(grid.has(key(row-dr,col-dc)) || grid.has(key(row+word.length*dr,col+word.length*dc)))return;
    let crosses=0;
    for(let i=0;i<word.length;i++){
      const r=row+i*dr,c=col+i*dc,cell=grid.get(key(r,c));
      if(cell){
        if(cell.letter!==word[i]||cell.both||cell.down===down)return;
        crosses++;
      }else if(grid.has(key(r+dc,c+dr))||grid.has(key(r-dc,c-dr)))return;
    }
    const h=Math.max(bottom,row+dr*(word.length-1))-Math.min(top,row)+1;
    const w=Math.max(right,col+dc*(word.length-1))-Math.min(left,col)+1;
    if(Math.max(h,w)>18)return;
    return {word,row,col,down,rank:crosses*25+word.length*5-Math.max(h,w)*4-h-w+random()*16};
  }
  function add({word,row,col,down}){
    placed.push([word,row,col,down?'Down':'Across']);
    for(let i=0;i<word.length;i++){
      const r=row+(down?i:0),c=col+(down?0:i),k=key(r,c);
      grid.set(k,{r,c,down,letter:word[i],both:grid.has(k)});
      top=Math.min(r,top);left=Math.min(c,left);right=Math.max(c,right);bottom=Math.max(r,bottom);
    }
  }
  add({word:'STETHOSCOPE',row:0,col:0,down:random()<.5});
  while(placed.length<words.length){
    const choices=[];
    for(const word of words){
      if(placed.some(([w])=>w===word))continue;
      for(const {r,c,letter,down,both} of grid.values()){
        if(both)continue;
        for(let i=word.indexOf(letter);i>=0;i=word.indexOf(letter,i+1)){
          const item=fits(word,r-(down?0:i),c-(down?i:0),!down);
          if(item)choices.push(item);
        }
      }
    }
    if(!choices.length)return;
    choices.sort((a,b)=>b.rank-a.rank);
    add(choices[Math.floor(random()**2*Math.min(6,choices.length))]);
  }
  const layout=placed.map(([word,r,c,d])=>[word,r-top,c-left,d]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]);
  const width=right-left+1,height=bottom-top+1;
  return {layout,width,height,rank:width*height+Math.max(width,height)*14+grid.size*6};
}
let best;
for(let i=0;i<1800;i++){
  const a=attempt();
  if(a && (!best || a.rank<best.rank))best=a;
}
const {layout,width,height}=best;
const letters=Array.from({length:height},()=>Array(width).fill('.'));
let intersections=0;
const connected=new Set();
for(const [word,row,col,d] of layout){
  for(let j=0;j<word.length;j++){
    const r=row+(d==='Down'?j:0),c=col+(d==='Across'?j:0);
    if(letters[r][c]!=='.'){assert.equal(letters[r][c],word[j]);intersections++;}
    letters[r][c]=word[j];
  }
}
const lines=letters.map(a=>a.join(''));
const runs=lines.concat(letters[0].map((_,j)=>letters.map(row=>row[j]).join('')));
assert.deepEqual(runs.flatMap(line=>line.match(/[A-Z]{2,}/g)||[]).sort(),words.slice().sort());
function visit(r,c){
  if(!letters[r]?.[c] || letters[r][c]==='.'||connected.has(key(r,c)))return;
  connected.add(key(r,c));
  visit(r-1,c);visit(r+1,c);visit(r,c+1);visit(r,c-1);
}
visit(layout[0][1],layout[0][2]);
assert.equal(connected.size,lines.join('').replaceAll('.','').length);
console.log(JSON.stringify({width,height,intersections,connectedCells:connected.size,across:layout.filter(x=>x[3]==='Across').length,layout,lines},null,2));
