// Original two-tone illustration of the Millstadt Tin Man. The same outline
// appears on the title, cup bracket, award and both neutral-zone ice stamps.
export function paintTower(a,x,y,size,stamp=false){
  a.save();
  a.translate(x,y);a.scale(size/320,size/320);
  const fill=(path,color)=>{a.fillStyle=color;a.fill(new Path2D(path))};
  const line=(path,color,w)=>{a.lineWidth=w;a.strokeStyle=color;a.stroke(new Path2D(path))};
  const arc=(x,y,r,c)=>{a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fillStyle=c;a.fill()};
  const gold=stamp?'#467491':'#fcef03',edge=stamp?'#184663':'#101923',silver=stamp?'#dbecf3':'#f4fbfe';
  const metallic=a.createLinearGradient(80,0,240,0);
  for(const [n,c] of [[0,'#698794'],[.1,'#b2c9d4'],[.34,'#f5fcff'],[.65,'#d6e7ee'],[.95,'#85a2b1'],[1,'#567382']])metallic.addColorStop(n,c);
  arc(160,160,157,edge);
  arc(160,160,151,gold);
  arc(160,160,142,edge);
  const sky=a.createLinearGradient(0,36,0,273);
  for(const [n,c] of [[0,'#112031'],[.52,'#204b69'],[1,'#b3dfed']])sky.addColorStop(n,c);
  arc(160,160,135,stamp?'#85b8cf':sky);
  a.save();a.beginPath();a.arc(160,160,136,0,Math.PI*2);a.clip();
  for(let i=0;i<34;i++)arc(25+(i*31)%265,44+(i*41)%159,i%5?1.2:2,silver);
  for(const offset of [0,29]){
    const c=offset?edge:'#31556c';
    for(let i=0;i<14;i++){
      const tx=i*24-10,ty=201+((i*53+offset)%41)+offset;
      fill('M'+tx+' '+ty+'l14 -11 14 11v120h-28z',c);
      a.fillStyle=gold;
      if(i%3!==0)for(let j=0;j<2;j++)a.fillRect(tx+5+j*11,ty+8,5,7);
    }
  }
  fill('M51 235v-53h-6l19-53 18 53h-6v53z',edge);
  arc(64,190,6,silver);
  line('M64 118v27M56 126h16',silver,2.4);
  line('M160 166v118',edge,23);line('M160 166v118',metallic,14);
  for(const p of ['M109 160L90 287M211 160l19 127','M121 163l-11 107M199 163l11 107']){
    line(p,edge,12);line(p,silver,6);
  }
  line('M107 171l118 72H95l118-72M104 203h112M95 244l108 48M225 244l-108 48',edge,5);
  line('M107 171l118 72H95l118-72M104 203h112M95 244l108 48M225 244l-108 48',silver,2);
  const tank='M95 70Q160 54 225 70V150C225 211 95 211 95 150Z';
  fill(tank,stamp?silver:metallic);line(tank,edge,5);
  line('M96 142Q160 157 224 142M96 93Q160 80 224 93','#38577177',1.8);
  fill('M92 72L160 40l68 32Q160 55 92 72',silver);
  fill('M160 40L228 72L158 65Z','#7994a7');
  line('M88 73L160 40L232 73Q160 57 88 73Z',edge,5);
  line('M160 33V42',silver,5);arc(160,32,4,stamp?edge:'#ff633b');
  line('M86 146Q160 158 234 146',edge,7);line('M86 146Q160 158 234 146',silver,2);
  a.textAlign='center';a.fillStyle=edge;a.font='bold 11px sans-serif';a.fillText('VILLAGE OF',160,106,105);
  a.font='bold 25px Georgia,serif';a.fillText('Millstadt',160,135,118);
  fill('M37 272L283 246V315H37Z',edge);
  a.fillStyle=gold;a.font='italic 900 33px Turbo,sans-serif';a.fillText('39',160,294,80);
  a.restore();a.restore();
}

export function towerBadge(){
  return '<canvas class="tower" width="512" height="512" role="img" aria-label="Millstadt water tower"></canvas>';
}
