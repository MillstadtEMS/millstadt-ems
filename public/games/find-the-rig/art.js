// Neighbors at the open house. Local origin is on the ground between the shoes.
const Folks = (() => {
  const ink='#302637', ivory='#fff9e9', gold='#ffca3d',red='#ed4540',teal='#22b6a6',sky='#70dbe5',blue='#326ac5',navy='#253b5d',rose='#ff7785',mint='#91d979';
  const shirts=[red,'#ef6e38',teal,gold,blue,rose,'#8950a5',mint,'#186b86',ivory], skins=['#ffe0b7','#ca8452','#915539','#f5b984','#774334','#bd7045','#ffcd9f','#ab6544'], hairColors=['#442727','#973e24','#281e28','#653421','#251c25','#c8652f','#f3b644','#e6d6bc'];
  const paths=new Map();
  function draw(c,x,y,scale,kind='guest',seed=0){
    const k=kind, n=Math.imul((seed|0)^0x3851,2654435761)>>>0;
    const kid=['kid','balloon','kite','icecream','skater','snow'].includes(k);
    const fire=k==='fire'||k==='hose', medic=k==='medic', space=k==='astronaut', wheel=k==='wheelchair', bike=k==='bike', band=k==='band', winter=k==='snow'||k==='santa', santa=k==='santa', clown=k==='clown'||k==='juggle', chef=k==='chef';
    const shirt=fire?'#c8842d':medic||band?navy:chef||space?ivory:santa?red:clown?gold:shirts[(n>>>8)%10];
    const accent=[red,sky,gold,teal,rose,blue][(n>>>14)%6],pants=medic?navy:space?ivory:fire?'#926036':clown?'#3696be':[navy,'#493d68','#346f92','#536647','#8e4554'][n%5];
    const skin=skins[(n>>>17)%8],hair=santa?'#efebe0':clown?red:hairColors[(n>>>21)%8], style=(n>>>25)%8;
    c.save(); c.translate(x,y); c.scale((n&1024)?-scale:scale,scale); c.lineJoin=c.lineCap='round';
    function paint(f,w=1.55,s=ink,p){
      if(f){c.fillStyle=f;p?c.fill(p):c.fill();}
      if(w){c.lineWidth=w;c.strokeStyle=s;p?c.stroke(p):c.stroke();}
    }
    function line(d,f=null,w,s){
      if(!paths.has(d))paths.set(d,new Path2D(d));
      paint(f,w,s,paths.get(d));
    }
    function oval(a,b,r,h,f,w,s){
      c.beginPath();c.ellipse(a,b,r,h,0,0,6.2832);paint(f,w,s);
    }
    const dot=(a,b,r,f,w=0)=>oval(a,b,r,r,f,w);
    function bar(a,b,d,e,w,f){
      c.beginPath();c.moveTo(a,b);c.lineTo(d,e);paint(null,w,f);
    }
    function limb(a,b,d,e,w,f){
      bar(a,b,d,e,w+2.8,ink);bar(a,b,d,e,w,f);
    }
    const shadow=(w)=>oval(2,-1,w,3.1,'#462e542f',0);
    const star=(a,b,r,color)=>{
      c.save(); c.translate(a,b); c.scale(r,r);
      line('M0 -1L.3 -.34L1 -.27L.5 .24L.6 .95L0 .61L-.6 .95L-.5 .24L-1 -.27L-.3 -.34Z',color,0);c.restore();
    };
    if(k==='duck'){
      shadow(11);line('M-12 -12Q-6 -9 -2 -11Q4 -15 8 -11Q12 -2 1 -2Q-10 -1 -12 -12Z',gold);
      line('M-8 -9Q-1 -11 2 -9Q0 -4 -6 -7',ivory,1);
      dot(6,-14,5.6,gold,1.5);dot(7,-15,1.25,ink);
      line('M10 -14L16 -13Q14 -9 10 -11Z','#fa7723',1.2);
      if(n%3===0)line('M1 -18Q3 -24 8 -21L11 -18L14 -17L1 -17Z',red,1.3);
      c.restore();return;
    }
    if(k==='dog'||k==='cat'){
      const cat=k==='cat', coat=[ivory,'#ef9d47','#ae5d30','#9697a1',ivory][n%5], spot=cat?'#974321':ink;
      shadow(18);
      if(cat)line('M-8 -9C-22 -5 -24 -26 -19 -23Q-17 -11 -10 -14',coat);
      else line('M-10 -10Q-23 -18 -17 -21L-8 -13',coat);
      line('M-12 -4L-13 -12Q-12 -18 -6 -17L6 -16L12 -11L11 -5Q15 -2 12 -1L6 -1L4 -7L-5 -7L-7 -2Q-14 1 -12 -4Z',coat);
      if(!cat){dot(-6,-13,4,spot);dot(-1,-11,1.8,spot);}
      else line('M-9 -16L-8 -12M-5 -16L-4 -13',null,2,spot);
      line('M2 -15L13 -13L4 -7Z',red,1.2);
      line(cat?'M2 -19L1 -29L7 -25Q11 -26 14 -25L19 -29L18 -20Q20 -13 12 -12Q3 -11 2 -19Z':'M3 -16Q0 -26 8 -26Q16 -28 17 -20L21 -19Q24 -12 14 -12Q5 -11 3 -16Z',coat);
      if(!cat)line('M6 -25Q-2 -27 -2 -17Q0 -11 6 -20Z',spot,1.3);
      if(!cat&&coat===ivory)dot(9,-21,3.3,spot);
      if(cat){bar(5,-17,0,-16,1,ink);bar(16,-17,21,-16,1,ink);}
      dot(10,-20,1.35,ink);dot(15,-20,1.3,ink);dot(cat?13:20,-17,1.8,cat?rose:ink);
      if(!cat){line('M16 -14Q17 -7 13 -10L12 -14Z',rose,1.2);dot(10,-20,.55,ivory);}
      if(n%4===1)line('M3 -25L7 -37L14 -26Z',gold,1.3);
      if(n%4===2&&!cat){line('M1 -25Q2 -32 9 -31Q14 -31 15 -26L20 -24L0 -23Z',red,1.3);star(10,-28,2,gold);}
      c.restore();return;
    }
    if(kid)c.scale(.77,.73);
    shadow(bike?30:wheel?21:15);
    if(k==='skater'){
      dot(-10,-2,2.8,ink);dot(10,-2,2.8,ink);
      line('M-23 -8Q-16 -6 -10 -7L14 -7L24 -10Q24 -3 14 -3L-16 -3Q-23 -3 -23 -8Z',teal);
      c.translate(0,-6);
    }
    if(k==='umbrella'){
      bar(-16,-22,-16,-83,2,ink);
      line('M-52 -59Q-49 -78 -16 -81Q13 -80 20 -59Q11 -63 2 -58Q-8 -63 -16 -58Q-23 -63 -34 -58Q-42 -63 -52 -59Z',red);
      line('M-34 -58Q-34 -72 -16 -81L-16 -58Q-23 -63 -34 -58ZM2 -58Q3 -73 -16 -81Q13 -80 20 -59Q11 -63 2 -58Z',gold,1);
    }
    if(k==='kite'){
      line('M-15 -34Q-53 -59 -44 -89',null,1.2);
      line('M-44 -88L-65 -100L-60 -118L-39 -114Z',red);
      line('M-44 -88L-52 -107L-39 -114ZM-60 -118L-52 -107L-65 -100Z',gold,1.1);
      line('M-44 -89Q-59 -81 -58 -66',null,1.3);line('M-61 -83L-51 -75L-59 -74L-53 -83Z',sky,1.1);
    }
    if(k==='balloon'){
      for(let j=0;j<3;j++){
        const X=-30+j*13,Y=[-69,-83,-64][j];
        bar(-15,-34,X,Y+11,1,ink);oval(X,Y,10,12,[red,teal,gold][j]);oval(X-4,Y-4,2,3,ivory,0);dot(X,Y+12,1.8,ink);
      }
    }
    if(bike){
      for(const X of [-18,20]){dot(X,-13,11.8,ivory,3);dot(X,-13,9,'#c3dcdb');dot(X,-13,2.3,ink);}
      line('M-18 -13L-5 -27L1 -13ZM-5 -27L14 -27L1 -13M20 -13L12 -34L18 -35',null,4.8);
      line('M-18 -13L-5 -27L1 -13ZM-5 -27L14 -27L1 -13M20 -13L12 -34L18 -35',null,2,red);
      c.translate(-4,-7);
    }
    if(wheel){dot(15,-5,4,ink);bar(-14,-8,-16,-32,4,ink);bar(-15,-32,-20,-32,3,ink);bar(-13,-9,14,-8,3,ink);}
    const lively=k==='dancer'||k==='skater'||k==='juggle'||k==='hose'||k==='kid'||k==='kite';
    const stride=lively?12:5+(n%4);
    function shoe(X,Y){
      oval(X+1,Y,5.7,3.2,fire||medic||band?ink:space?'#bcc9cd':accent,1.5);
      bar(X-2,Y+1,X+4,Y+1,1.1,ivory);
    }
    if(wheel||bike){
      limb(-4,-19,9,-18,6,pants);limb(9,-18,bike?4:13,bike?-6:-7,5,pants);shoe(bike?5:15,bike?-6:-7);
      if(bike){limb(-3,-19,-7,-13,5,pants);shoe(-6,-13);}
    }else{
      for(const side of [-1,1]){
        const X=stride*side,Y=lively&&side<0&&k!=='hose'?-10:-4;
        limb(side*4,-21,X,Y-2,6.4,pants);shoe(X,Y);
        if(fire)bar(X-2.8,Y-5,X+2.8,Y-5,2.5,'#ffeb5c');
      }
    }
    if(!fire&&!medic&&!space&&!chef&&!winter&&!clown&&style===2)oval(-10,-44,8,14,hair);
    if(space)line('M-11 -17L-17 -17L-17 -41L-8 -41Z','#a3bdcf');
    line('M-10 -18L-8 -34Q-7 -39 0 -39Q7 -39 9 -34L10 -18Q1 -15 -10 -18Z',shirt);
    if(fire){bar(-8,-22,8,-22,4,'#ffed52');bar(-7,-30,7,-30,2.4,'#ffed52');bar(0,-21,0,-35,1.3,ink);}
    else if(medic||band||space){line('M-6 -35L0 -30L6 -35',ivory,1);line('M-9 -20H9',null,2.8,ink);star(4,-29,3.7,medic?sky:gold);if(medic)bar(-6,-28,-2,-28,1.1,ivory);}
    else if(santa){bar(0,-20,0,-36,4,ivory);bar(-8,-23,8,-23,4,ink);dot(0,-23,2.8,gold);}
    else if(chef||clown){
      for(let j=0;j<3;j++)dot(0,-22-j*4,1.5,clown?red:ink);
      line('M-6 -36L6 -30L6 -36L-6 -30Z',red,1.1);
    }else if((n%3)===0){bar(-8,-26,8,-26,2.5,ivory);bar(-7,-31,7,-31,2.5,ivory);}
    else if(n%3===1)star(0,-28,5,shirt===ivory?red:ivory);
    if(wheel){dot(-6,-12,11.6,'#dee3e6',2.4);dot(-6,-12,8.3,sky,1.3);dot(-6,-12,2.4,navy);line('M-12 -18L0 -6M0 -18L-12 -6',null,1.1);}
    function arm(side,X,Y,bend=0){
      const ex=side*12,ey=-28+bend;
      limb(side*7,-33,ex,ey,5.5,shirt);limb(ex,ey,X,Y,4,fire||space||winter?shirt:skin);
      dot(X,Y,3.2,space?ivory:skin,1.35);
    }
    const raised=k==='juggle'||k==='dancer'||k==='skater';
    if(k!=='camera'){
      if(k==='hose'){arm(-1,5,-24);arm(1,15,-26);}
      else if(bike){arm(-1,13,-28);arm(1,20,-28);}
      else{
        arm(-1,raised?-22:-15,raised?-40:['balloon','kite','umbrella'].includes(k)?-34:-21,raised?-4:0);
        if(k==='icecream'||band)arm(1,18,-32);
        else if(raised||(!wheel&&n%4===0))arm(1,19,-42,-6);
        else arm(1,14,-22);
      }
    }
    if(k==='hose'){
      line('M-42 -3Q-13 2 -12 -13Q-10 -27 15 -25',null,5.5);
      line('M-42 -3Q-13 2 -12 -13Q-10 -27 15 -25',null,2.6,gold);
      limb(12,-25,21,-28,5,navy);
      line('M24 -29Q45 -46 56 -22M25 -28Q40 -42 48 -32',null,2.1,'#43c4e0');dot(57,-18,2.5,sky);dot(54,-31,1.8,blue);dot(47,-15,2.2,sky);
    }
    if(k==='juggle'){
      for(let j=0;j<4;j++){const a=-24+j*16,b=[-52,-77,-83,-57][j];dot(a,b,5.2,[blue,red,mint,rose][j],1.4);dot(a-2,b-2,1.5,ivory);}
      line('M-28 -62L-25 -67M22 -69L19 -74',null,1.1);
    }
    if(k==='icecream'){line('M18 -31L12 -44L23 -44Z',gold);dot(18,-45,5,rose,1.2);dot(18,-51,5.2,mint,1.2);dot(18,-57,4.8,ivory,1.2);dot(22,-39,1.7,rose);}
    c.save();c.translate(0,-47);c.rotate(raised?-.21:kid?.11:((n>>>7)%5-2)*.037);
    if(kid)c.scale(1.11,1.12);
    if(space)dot(0,0,16,ivory,2);
    if(style===3&&!space&&!fire&&!chef&&!band&&!clown&&!winter)dot(-6,-10,6,hair,1.3);
    dot(-10,1,3,skin,1.4);dot(11,1,2.5,skin,1.3);
    line('M-11 -2Q-11 -12 0 -12Q12 -12 12 -1Q15 10 2 11Q-11 11 -11 -2Z',skin);
    if(clown){dot(-11,-4,5,red,1.3);dot(10,-7,4,red,1.3);}
    if(!space&&style!==6){
      line(style%2?'M-10 2Q-16 -10 -6 -12Q8 -17 12 -7L12 -1L8 -6L5 -4L4 -7Q0 -3 -7 -4L-8 1Z':'M-10 2Q-15 -11 -6 -12Q5 -16 12 -9L13 -4Q9 -4 6 -7Q3 -3 -2 -4L0 -7Q-5 -3 -8 -3L-8 1Z',hair,1.2);
      if(style===4||style===0){dot(-8,-8,4.7,hair);dot(-2,-10,5.4,hair);dot(5,-9,4.3,hair);}
    }
    if(santa)line('M-10 1Q-6 5 0 3Q6 2 12 2Q11 15 -1 16Q-12 14 -10 1Z',ivory,1.1);
    if((n>>>9)%6===1&&!space&&!clown){
      dot(-2,1,4.4,'#ffffed40',1.1);dot(8,1,4.3,'#ffffed40',1.1);bar(2,0,4,0,1.1,ink);bar(-9,-1,-6,0,1.1,ink);
    }
    if(raised||n%9===4)line('M-5 1Q-3 -2 -1 1M6 1Q8 -2 10 1',null,1.6);
    else for(const X of [-2,8]){oval(X,.3,1.35,1.9,ink,0);dot(X+.4,-.4,.44,ivory);}
    oval(-6,4,2.1,1.2,'#ec735578',0);
    if(clown)dot(3,3,2.8,red,1);
    if(raised||n%3===1)line('M0 5Q4 6 7 4Q6 9 3 9Q1 9 0 5Z',red,1.2);
    else line('M1 6Q4 8 6 5',null,1.3);
    if(fire){
      line('M-14 -6Q-11 -17 0 -17Q10 -17 12 -7L17 -5L-15 -3L-18 -5Z',n%2?red:gold);
      line('M-6 -7Q-5 -16 -1 -17M-13 -6L11 -8',null,1.2);
      line('M-1 -14L6 -14L7 -9L3 -6L-1 -8Z',ivory,1.2);star(3,-11,2,ink);
    }else if(winter){
      line('M-11 -6Q-11 -23 6 -18L16 -9Q10 -12 11 -5Z',santa?red:accent);
      limb(-11,-6,11,-6,5,ivory);dot(16,-9,4.4,ivory,1.3);
    }else if(chef)line('M-10 -5L-11 -13C-22 -17 -12 -26 -6 -22Q-1 -31 6 -23Q19 -25 11 -14L10 -5Z',ivory);
    else if(space){dot(1,-1,13,'#a7ffff39',1.5);line('M-10 -3Q-9 -8 -5 -10',null,2.5,ivory);}
    else if(band||medic||bike||k==='skater'||(!clown&&n%5===1)){
      if(band){line('M-12 -6L-13 -20L12 -20L11 -6Z',navy);star(2,-14,4,gold);oval(-3,-24,3.8,7,red);}
      line('M-12 -4Q-11 -15 0 -15Q10 -15 12 -6L17 -5Q16 -3 11 -4Z',band?gold:medic?navy:bike?red:accent);if(medic)star(4,-10,3,ivory);
    }else if(clown){line('M-10 -10L-5 -23L4 -11Z',teal);dot(-5,-23,3,gold,1);}
    else if(style===6){line('M-9 -5L-6 -6M6 -6L10 -5',null,2,hair);}
    c.restore();
    if(k==='camera'){arm(-1,-6,-39,-2);arm(1,11,-39,-2);line('M-7 -45H11V-35H-7Z',navy);dot(3,-40,4.6,sky,1.4);dot(3,-40,2.5,ink);dot(8,-43,1,ivory);}
    if(band){line('M5 -40L20 -39L28 -44V-29L20 -35L5 -38Z',gold,1.35);oval(28,-36,2,7,'#de8434',1.1);line('M34 -45V-53L40 -55V-48',null,1.5);dot(32,-45,2.3,ink);dot(38,-48,2.3,ink);}
    c.restore();
  }
  return {draw};
})();
// Original ink & gouache scenery, drawn once for the current spread.
// All distances are in page coordinates. The moving camera stays independent
// of the art and of the alpha masks used for picking partially covered rigs.
const Art=(()=>{
const W=2720,H=1640,ink='#302b3b',chalk='#fff8df',red='#ef5140',blue='#407aa8',gold='#ffca33',teal='#219e91',pinks='#f58b85';
const colors=[red,gold,teal,'#56afd3','#fc9053','#e883a8','#7f95c5'];
const extra=['3911','3912','3917','3918','3919','3910','columbia1929','engine32','tiller','vintage','mpd','sheriff','isp','smithton','utv','3999','plow'];
const sprites={};
function bitmap(id){return sprites[id]||(sprites[id]=new Promise((yes,no)=>{const im=new Image();im.onload=()=>yes(im);im.onerror=()=>{delete sprites[id];no(Error('Missing '+id))};im.src='assets/'+id+'.webp'}))}
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const rand=(n)=>()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296};
async function paint(level){
 const {w,n,roads,cells,wanted,others,story}=level, snowy=w===6,night=w===8,rain=w===7;
 const images={};await Promise.all([...extra,...wanted,...others].map(async k=>images[k]=await bitmap(k)));
 const factor=Math.min(1.45,Math.max(1,devicePixelRatio*.8)), bg=make(Math.round(W*factor),Math.round(H*factor));
 let c=bg.getContext('2d',{alpha:false}); c.scale(factor,factor);
 let random=rand(5831*n),pick=a=>a[Math.floor(random()*a.length)],r=(a,b)=>a+random()*(b-a);
 const grass=snowy?'#e7f4f8':night?'#397478':rain?'#88b887':'#abd772',shade=snowy?'#95c6df':night?'#16485b':'#6aaf60';
 const dark=night?'#293e56':rain?'#6a7889':'#969eaa',stone=night?'#686b78':snowy?'#ccdbea':'#e9d3ae';
 const leaf=night?['#13474f','#226857','#50926b']:snowy?['#285a5d','#52977c','#f6fcff']:['#2b7854','#56ad54','#9ed951'];
 function set(){c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle'}
 function finish(fill,stroke=ink,t=2){if(fill){c.fillStyle=fill;c.fill()}if(stroke&&t){c.lineWidth=t;c.strokeStyle=stroke;c.stroke()}}
 function b(x,y,a,h,f,s=ink,t=2,rad=0){c.beginPath();if(rad)c.roundRect(x,y,a,h,rad);else c.rect(x,y,a,h);finish(f,s,t)}
 function e(x,y,a,h,f,s=ink,t=2){c.beginPath();c.ellipse(x,y,a,h,0,0,Math.PI*2);finish(f,s,t)}
 function line(p,s=ink,t=2,f=null){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(f)c.closePath();finish(f,s,t)}
 function path(d,f=null,s=ink,t=2){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=t;c.strokeStyle=s;c.stroke(p)}}
 function txt(v,x,y,size,col,width,font='800 '+size+'px Display, sans-serif'){c.font=font;c.fillStyle=col;c.fillText(v,x,y,width)}
 function at(x,y,k,fn){c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()}
 const sh=(x,y,a,h)=>e(x,y,a,h,'#29223736',null);
 const who=(x,y,k,kind,seed=Math.floor(random()*1e6))=>Folks.draw(c,x,y,k,kind,seed);
 function flags(x,y,len,sag=27,lights=false){
  const Y=u=>y+sag*Math.sin(Math.PI*u);let pts=[];
  for(let j=0;j<=30;j++)pts.push(x+len*j/30,Y(j/30));line(pts,ink,2);
  const count=Math.floor(len/(lights?22:33));
  for(let j=0;j<count;j++){
   const f=(j+.5)/count,v=x+len*f,l=Y(f);
   if(lights||night){b(v-3,l,6,7,ink);e(v,l+10,5,7,[gold,chalk,'#ff877b','#9affde'][j%4],ink,1.2)}
   else line([v-12,Y(f-11/len),v+12,Y(f+11/len),v-1,l+23],ink,1.6,[red,chalk,teal,gold,'#79b8df'][j%5]);
  }
 }
 function shrub(x,y,k=1,palette=leaf){
  at(x,y,k,()=>{
   path('M-35 -2 Q-50 -20 -33 -25 Q-36 -40 -19 -39 Q-6 -62 10 -44 Q29 -51 31 -30 Q52 -25 36 -1 Q7 9 -35 -2Z',palette[0]);
   path('M-34 -11Q-41 -27 -25 -25Q-29 -39 -13 -35Q-3 -52 10 -40Q26 -45 25 -26Q42 -28 35 -15Q18 -21 13 -11Q0 -20 -10 -9Q-22 -16 -34 -11',palette[1],null);
   path('M-31 -26 Q-30 -41 -16 -37 Q-6 -55 9 -43Q27 -47 26 -29 Q15 -35 11 -28Q1 -39 -9 -30Q-16 -36 -31 -26',palette[2],null);
   for(const [a,h] of [[-21,-22],[6,-18],[20,-33],[-9,-8]])line([a-5,h-2,a,h+1,a+3,h-4],palette[0],1.7)
  })
 }
 function tree(x,y,k=1,pine=false){
  at(x,y,k,()=>{
   sh(13,0,67,16);
   path('M-16 1L-7 -14L-6 -44L-34 -84L-5 -58L-1 -111L8 -64L34 -84L9 -43L10 -11L21 2Q10 0 6 -4L-3 4L-7 -3Z','#976344');
   line([-6,-6,1,-30,1,-69],'#e7a465',3);
   if(pine)for(let j=0;j<3;j++){
    const y=-42-40*j,a=65-13*j;line([-a,y,0,y-85,a,y,15,y-7,0,y+4,-14,y-8],ink,2,leaf[j?1:0]);
    if(snowy||j===2)line([-a*.82,y-13,0,y-85,a*.82,y-13,12,y-28,0,y-18,-16,y-27],null,0,leaf[2])
   }else{
    shrub(-18,-61,1.34);shrub(28,-69,1.22);shrub(-3,-106,1.48);
    if(w===2||w===0)for(let j=0;j<5;j++)e(r(-38,38),r(-140,-84),4,4,j%2?'#ffc243':'#f97855',ink,1)
   }
   if(night||snowy&&n%2){flags(-49,-101,93,17,true);flags(-38,-73,80,16,true)}
  })
 }
 function flowers(x,y,k){
  at(x,y,k,()=>{for(let a=0;a<11;a++){let g=a*9-46,h=r(-16,1);line([g-4,h,g,h+9,g+6,h-1],shade,3);e(g,h,4,4,pick([chalk,gold,pinks,red]),ink,1);e(g,h,1.7,1.7,gold,null)}})
 }
 function skyline(){
  b(0,0,W,H,grass,null);
  b(0,0,W,201,night?'#29354f':rain?'#8598ac':snowy?'#a8d9e7':'#8ad8ea',null);
  const sun=190+(n*457)%2290;
  e(sun,72,47,47,night?chalk:'#ffda5f',night?'#ded3a4':'#fff8b3',5);
  if(night)for(let i=0;i<120;i++)e(r(0,W),r(0,150),r(1,3),2,chalk,null);
  for(let i=0;i<12;i++)at(i*248+r(-45,45),r(20,129),r(.6,1.5),()=>{
   path('M-68 6Q-73 -11 -48 -11Q-42 -29 -21 -22Q-2 -62 25 -23Q44 -26 48 -8Q81 -13 71 7Z',night?'#465674':rain?'#b0bccc':chalk,null);
   line([-35,15,24,15],night?'#455976':'#d4eff2',4);
  });
  for(let i=0;i<24;i++){const x=r(0,W),y=r(20,112);line([x-9,y-3,x,y+3,x+10,y-3],night?chalk:'#435263',2.2)}
  for(let i=-1;i<10;i++)e(325*i,203,322,r(74,116),night?'#375663':snowy?'#cae4f4':'#73b99b',null);
  for(let i=0;i<92;i++){
   const x=i*32-8,y=r(111,163),h=r(34,71);
   b(x,y,51,h,pick(night?['#263949','#344659']:['#f6daaa','#e6b69a','#ecbd85']),'#44545b',1.6);
   line([x-5,y,x+23,y-r(12,37),x+55,y],'#44545b',1.8,pick(['#96504c','#628499','#c86b4d']));
   b(x+8,y+9,8,10,night?gold:blue,null);b(x+27,y+9,7,10,night?gold:blue,null);
  }
  for(let i=0;i<56;i++)shrub(i*51,192+r(-9,18),r(.75,1.55));
  for(let i=0;i<5600;i++){
   const x=r(0,W),y=r(213,H);line([x,y,x+5,y-4,x+4,y,x+12,y-3],i%3?'#192d3e18':'#ffffdd56',1.7)
  }
  for(let i=0;i<105;i++){let x=r(0,W),y=r(227,H);for(let j=0;j<5;j++)e(x+r(0,40),y+r(0,12),2.6,2,pick([chalk,'#ffe25c','#e99a86']),null)}
 }
 function streets(){
  const paths=roads.map(road=>{
   const pts=road.split(' ').map(([i,j])=>[170+i*340,329+j*234]);
   const extend=([x,y],[a,b])=>[x+(x-a)*1.9,y+(y-b)*1.9];
   const p=new Path2D();p.moveTo(...extend(pts[0],pts[1]));
   for(let j=0;j<pts.length-1;j++){let [x,y]=pts[j],[a,b]=pts[j+1];p.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2)}
   p.lineTo(...extend(pts.at(-1),pts.at(-2)));return p
  });
  c.save();c.beginPath();c.rect(0,192,W,H);c.clip();
  for(let [width,color] of [[205,shade],[195,stone],[157,'#595369'],[151,chalk],[146,dark],[5,'#fff7cc']]){
   if(width===5)c.setLineDash([39,38]);c.lineWidth=width;c.strokeStyle=color;for(let p of paths)c.stroke(p)
  }
  c.restore();
 }
 function pane(x,y,a,h,lit){
  b(x,y,a,h,'#5a4650',ink,2);b(x+4,y+4,a-8,h-9,lit?'#ffdf7d':'#5794ad',chalk,2);
  line([x+6,y+h-15,x+a-9,y+7,x+a-6,y+13,x+14,y+h-7],null,0,lit?'#fff8bd':'#9ad4da');
  line([x+a/2,y+5,x+a/2,y+h-5],ink,1.8);line([x+5,y+17,x+a-5,y+17],ink,1.8);
  b(x-3,y+h-2,a+6,6,chalk,ink,1.4)
 }
 function awning(x,y,a,col){
  for(let j=0;j<10;j++){
   let p=x+a*j/10,u=a/10,fill=j%2?chalk:col;
   line([p+4,y,p+u+4,y,p+u,y+22,p,y+22],ink,1.4,fill);
   b(p,y+22,u,11,fill,ink,1.5,[0,0,6,6])
  }
 }
 function structure(type,label){
  const station=type==='S',home=type==='H',church=type==='Q',barn=type==='R',a=station?272:home?101:133,h=station?174:home?103:church?146:137;
  const col=station?'#b86143':barn?'#cd5640':church?chalk:pick(['#f5b967','#eb9980','#efdbb2','#e48558','#c97751','#80beb8']);
  const roof=snowy?chalk:pick(['#376276','#a3493b','#42516a','#2e7476']);
  sh(4,4,a+30,21);
  line([a,0,a+32,-23,a+32,-h-22,a,-h],ink,2.7,'#975e4e');
  b(-a,-h,a*2,h,col,ink,3,2);b(-a,-13,a*2,13,'#ddbf96',ink,1.7);
  for(let y=-h+7;y<-17;y+=10)for(let x=-a+7+(y%3)*2;x<a-19;x+=26)if(random()<.58)b(x,y,19,5,random()<.5?'#601f2a21':'#ffeac42e',null);
  if(home||church||barn){
   b(48,-h-54,27,46,col);b(43,-h-61,37,9,ink);
   line([-a-12,-h,0,-h-76,a+10,-h],ink,3,col);
   line([0,-h-76,30,-h-94,a+42,-h-24,a+10,-h],ink,3,roof);
   line([-a-12,-h,0,-h-76,a+10,-h],ink,13);line([-a-12,-h,0,-h-76,a+10,-h],chalk,7);
   e(0,-h-32,14,14,night?gold:blue,ink,3);line([0,-h-45,0,-h-19],chalk,3);
   if(church){b(-27,-h-107,54,54,chalk);pane(-12,-h-101,24,31,false);line([-36,-h-107,0,-h-187,36,-h-107],ink,3,'#337d7c');line([0,-h-180,0,-h-206]);line([-9,-h-197,9,-h-197])}
   for(let i of [-1,1])pane(i*(a-36)-20,-h+19,40,h-54,night);
   b(-26,-76,52,76,barn?'#953a35':teal,ink,3);pane(-16,-69,32,33,night);e(15,-26,3,3,gold);
   b(-33,-5,66,8,chalk);b(-39,3,78,8,'#ccc4b5');shrub(-a+5,6,.84);flowers(a-28,8,.95)
  }else{
   line([-a-7,-h, -a+24,-h-28,a+37,-h-28,a+7,-h],ink,3,snowy?chalk:'#6c6564');
   b(-a-7,-h-5,a*2+14,12,chalk,ink,2);b(-a,-h+8,2*a,6,'#793a37',null);
   if(station){
    b(-152,-h+16,304,42,'#fff0cf',ink,2.5,3);txt('MILLSTADT  AMBULANCE',0,-h+37,30,'#213653',264);
    for(let i=0;i<3;i++){
     const x=-251+i*137; b(x,-109,124,109,'#263649',ink,3);
     const open=i===n%3?47:104;
     b(x+4,-106,116,open,'#fff5de');for(let j=8;j<open;j+=10)line([x+6,-106+j,x+118,-106+j],'#baaf99',1.3);
     if(open>60)for(let j=0;j<4;j++)b(x+10+j*27,-55,22,16,'#40637a',ink,1.5,4);
     txt('Millstadt',x+62,-90,18,'#2c3952',80);txt(['3935','3926','3925'][i],x+62,-73,17,'#203456',50);
     if(open<60)for(let j=0;j<3;j++)who(x+22+33*j,0,.88,'medic')
    }
    b(169,-97,78,97,'#e6cfa6');pane(177,-90,62,65,night);
    for(let i=0;i<3;i++)at(208,-59,1,()=>{c.rotate(i*Math.PI/3);b(-5,-16,10,32,'#1463b8',null)});
    flags(-287,-192,580,28)
   }else{
    b(-a+9,-h+17,a*2-18,33,roof,ink,2.4,4);txt(label,0,-h+34,24,chalk,2*a-40);
    pane(-a+13,-78,136,63,night);b(28,-77,77,77,roof);pane(37,-66,59,46,true);awning(-a-5,-h+51,2*a+9,pick(colors));
    flowers(-66,4,1.05)
   }
  }
  if(snowy)for(let j=0;j<4;j++)e(r(-a,a),0,32,9,chalk,'#accbd7',1.5)
 }
 function tower(){
  sh(15,1,95,13);
  for(const i of [-1,1]){line([i*76,1,i*51,-183],ink,11);line([i*76,1,i*51,-183],chalk,6);line([i*70,-12,-i*59,-93,i*52,-170],'#4b5561',4)}
  line([-66,-91,67,-91],ink,5);line([0,-160,0,0],ink,12);line([0,-160,0,0],chalk,7);
  path('M-89 -245Q-85 -307 0 -311Q85 -307 89 -245V-183Q76 -149 0 -141Q-76 -149 -89 -183Z','#f5f0dc',ink,3);
  path('M-85 -179Q12 -158 65 -195L66 -282Q90 -261 87 -243V-184Q23 -115 -85 -179','#b9c4be',null);
  e(0,-249,88,12,null,ink,2);line([-93,-190,93,-190],ink,5);
  txt('VILLAGE OF',0,-222,15,ink,102);txt('Millstadt',0,-204,25,ink,146,'italic 800 25px Georgia');
  b(-3,-330,6,19,ink);e(0,-331,5,6,red);flags(-76,-90,150)
 }
 function tent(label,col,index=0){
  sh(0,0,114,15);
  for(let x of [-91,91]){b(x,-111,6,111,chalk);line([x-11,-5,x+15,-5],ink,3)}
  who(0,-15,1.04,index?'chef':'medic');b(-87,-38,174,37,col);b(-93,-43,186,9,chalk);
  for(let i=0;i<9;i++){let l=i*20-90;line([l,-101,l+20,-101,0,-155],ink,1.6,i%2?chalk:col);b(l,-100,20,12,i%2?chalk:col,ink,1.8,[0,0,7,7])}
  b(-77,-102,154,27,chalk,ink,2,4);txt(label,0,-88,20,ink,139);
  for(let x of [-64,-46,42,60]){b(x,-53,13,12,chalk);e(x+6,-55,7,7,pick(colors))}
  line([0,-155,0,-188],ink,3);line([1,-187,40,-179,1,-168],ink,2,col)
 }
 function cone(x,y,k=1){at(x,y,k,()=>{b(-17,-5,34,7,'#fb692f');line([-12,-5,0,-39,12,-5],ink,2,'#ff7324');line([-8,-15,7,-15,4,-22,-5,-22],null,0,chalk)})}
 function car(x,y,k,col){
  at(x,y,k,()=>{
   sh(0,0,102,13);
   path('M-92 -11V-37Q-89 -50 -66 -52L-43 -82Q-34 -87 8 -86Q26 -86 54 -53Q96 -49 98 -29L94 -10Z',col,ink,3);
   path('M-50 -53L-33 -77H-11V-53Z M-3 -77H10Q22 -77 43 -53H-3Z','#365267');
   line([-37,-62,-30,-73,-23,-73],chalk,2);line([-7,-47,-7,-19,38,-19,46,-48],ink,1.7);b(-78,-39,10,6,red);b(79,-40,14,9,chalk,ink,2,3);
   line([1,-43,10,-43],ink,3);for(let i of [-58,62]){e(i,-13,19,19,ink);e(i,-13,11,11,'#bcc8c8');e(i,-13,4,4,chalk)}
  })
 }
 function picnic(){
  at(-45,0,1,()=>{line([0,-13,0,-111],ink,6);path('M-81 -99Q-29 -162 31 -142Q76 -126 88 -99Z',red,ink,2.6);path('M-41 -99L6 -147L34 -99',chalk);e(4,-147,6,5,gold)});
  for(let x of [-60,55])line([x-17,1,x+18,-38,x+45,2],'#634330',11);
  b(-108,-43,216,13,'#bb7545');b(-100,-20,200,10,'#df9b57');
  for(let i=-2;i<3;i++){e(i*36,-45,16,6,chalk);e(i*36,-49,11,6,pick([red,gold,'#d89157']))}
 }
 function water(fountain){
  for(let j=0;j<3;j++)e(0,-24,147-j*9,68-j*6,[stone,chalk,night?'#4a95a1':'#6cd2d5'][j],ink,1.8);
  for(let j=0;j<20;j++){let a=r(-113,90),h=r(-50,5);line([a,h,a+20,h],chalk,2)}
  if(fountain){
   b(-15,-114,30,92,chalk);e(0,-30,42,12,chalk);e(0,-96,48,14,chalk);e(0,-99,44,10,teal);e(0,-130,16,16,gold);
   for(let i of [-1,1])for(let a of [67,87,111]){const d='M0 -111 Q'+(a*i)+' -183 '+(a*i)+' -22';path(d,null,teal,5);path(d,null,chalk,2)}
  }else{shrub(-103,-58,.75);shrub(85,25,.7)}
  who(-54,-14,.95,'duck');who(-19,15,.68,'duck')
 }
 function stage(){
  sh(0,1,137,16);b(-131,-21,262,25,'#a56844');b(-126,-149,252,128,red);
  for(let i=0;i<11;i++)line([-120+i*24,-141,-120+i*24,-28],'#c5413e',7);
  awning(-131,-171,262,teal);
  for(let i=-2;i<3;i++) who(i*48,-21,1.19,i%2?'dancer':'band');
  for(let i of [-1,1]){b(112*i-18,-66,36,60,ink);e(112*i,-31,14,14,'#555969');e(112*i,-53,6,6,'#bfc5bb')}
 }
 function extraEvent(type){
  if(type==='A'){
   for(let i of [-1,1]){sh(i*117,0,21,8);b(i*117-7,-151,14,151,'#d2964d');cone(i*92,0)}
   b(-136,-153,272,47,teal,ink,3,7);b(-127,-146,254,33,chalk,ink,1.6,4);
   txt(['OPEN HOUSE','MILLSTADT','SOUTH MULBERRY','IL 163','TOWN FESTIVAL','CLOWN WORLD','SNOW DAY','CREW CHECK-IN','NIGHT LIGHTS','MUTUAL AID'][w],0,-128,26,ink,234);
   flags(-115,-108,230)
  }else if(type==='C'){
   for(let j=0;j<5;j++)cone(j*55-110,Math.sin(j*2)*31-25,1.15);who(-40,29,1,'bike');who(81,22,.92,'dog');who(-98,-36,1,'fire')
  }else if(type==='G'){
   for(let j=0;j<4;j++) shrub(j*65-95,-20+Math.sin(j*2)*13,r(.82,1.33));
   for(let j=0;j<3;j++){b(j*76-114,-5,76,23,'#b66c46');flowers(j*76-72,-9,.89)}
   who(32,-31,1,'cat')
  }else if(type==='T'){
   tree(-64,-27,.95,snowy);tree(33,-52,1.14,w===3||snowy);shrub(84,-6,1.37);flowers(37,21,1);who(-13,17,.87,'dog')
  }else if(type==='D'){
   for(let j=0;j<2;j++){let a=j*148-72;b(a-56,-60,112,11,'#f7e2ab');for(let i=0;i<7;i++)b(a-57+i*17,-73,12,56,chalk,ink,1.5,3)}
   for(let j=0;j<5;j++)who(j*48-90,30*Math.cos(j*1.6),r(.78,1.2),j===2?'kid':'dog')
   for(let j=0;j<3;j++)e(15+j*33,-7+j*13,8,8,pick(colors))
  }else if(type==='E'){
   for(let i=0;i<10;i++)who((i%5-2)*50+r(-9,9),Math.floor(i/5)*44-38,r(.88,1.2),i%3?pick(crowd):story)
  }else if(type==='P'||type==='V'){
   const model=type==='P'?extra[(pc++*3+n)%10]:pick(extra.slice(10));
   const a=type==='P'?287:216,h=a*images[model].height/800;
   if(type==='V'&&random()<.45)car(0,0,1.13,pick(colors));
   else{sh(0,-4,a*.49,14);c.drawImage(images[model],-a/2,-h,a,h)}
   who(a*.36,20,1.02,type==='P'?'fire':'camera');cone(-a*.45,8,.9)
  }else if(type==='U'||type==='L')water(type==='U');
  else if(type==='M'||type==='I'||type==='K')tent(type==='M'?pick(['LEMONADE','HOT DOGS','PIE WALK','PANCAKES','POPCORN','BBQ']):type==='I'?'ICE CREAM':pick(['JUNIOR EMS','HELMET FIT','STICKERS','PUP PATROL']),pick(colors),type!=='K');
  else if(type==='X')picnic();
  else if(type==='N')stage();
  else if(type==='W')tower();
  else if('HSBRQ'.includes(type))structure(type,pick(['BAKERY','MARKET','BARBER','BOOKS','FLOWERS','COFFEE']));
 }
 const crowd=['kid','guest','guest','dog','medic','fire','balloon','wheelchair','kid','camera','icecream','bike','guest',story,story];
 const jobs=[],trucks=[];let wi=0,oi=0,pc=0;
 const queue=(x,y,draw)=>jobs.push({x,y,draw});
 set();skyline();streets();
 cells.forEach((row,j)=>[...row].forEach((type,i)=>{
  if(type==='_')return;
  random=rand(3943*n+91*j+827*i);random();random();
  const wide=type==='S',isRig='abcdef*'.includes(type);
  const x=Math.round(170+i*340+(wide?170:0)+r(-1,1)*(isRig?28:39)),y=Math.round(345+j*234+r(-48,50));
  const k=r(.89,1.05),paved='SBQMIVPNACK'.includes(type)||isRig;
  if(paved){
   const a=wide?328:162;
   b(x-a,y-102,a*2,153,type==='P'||isRig||wide?dark:stone,'#52423c66',2,30);
   if('SVP'.includes(type)||isRig)for(let m of [-1,1])line([x+a*m*.86,y-72,x+a*m*.89,y+20],'#fffbd29e',4)
  }
  if(isRig){
   const correct=type!=='*',id=correct?wanted[wi++]:others[oi++],im=images[id],cover=correct?type:pick('abcdef');
   let width=Math.round(256-7*w+r(-9,11)),height=Math.round(width*im.height/im.width);
   if(Atlas.family(id)==='air'){e(x,y-30,120,61,'#77838a',chalk,6);txt('H',x,y-28,95,chalk,90)}
   trucks.push({id,im,correct,cover,x:x-width/2,y:y-height,width,height,anchorX:x,anchorY:y});
  }else{
   const s=Math.floor(random()*1e7);
   queue(x,y,()=>{random=rand(s);at(0,0,k,()=>extraEvent(type))})
  }
  // Walkers follow the near edge of each lot. Some travel together.
  const base=y+r(29,85),m=Math.floor(r(2,5.8))+Math.floor(w/4);
  for(let h=0;h<m;h++){
   const kind=h===0&&i%3===0?story:pick(crowd),s=Math.floor(r(1,1e6)),dx=r(-126,122)+(wide?r(-125,125):0),u=r(.75,1.14);
   queue(x+dx,base+r(-14,26),()=>who(0,0,u,kind,s));
  }
  if(!isRig&&random()<.54){const side=pick([-1,1]);queue(x+side*(wide?290:137),y+22,()=>shrub(0,0,.95))}
  if(!isRig&&random()<.21)queue(x+129,y+41,()=>{b(-3,-128,6,128,ink);b(-12,-151,24,26,night?gold:chalk,ink,2,5);b(-16,-154,32,6,ink);e(0,-160,5,6,ink)});
 }));
 jobs.sort((a,b)=>a.y-b.y);for(const j of jobs)at(j.x,j.y,1,j.draw);
 if(night||rain){b(0,0,W,H,night?'#1824494d':'#3a455520',null)}
 if(snowy||rain)for(let i=0;i<980;i++){const x=r(0,W),y=r(0,H);if(snowy)e(x,y,2,2,'#fff9',null);else line([x,y,x-6,y+12],'#eefbff94',1.6)}
 // Print grain is fixed to the page as the reader moves the magnifying glass.
 const tile=make(140,140),tc=tile.getContext('2d'),grain=tc.createImageData(140,140);
 for(let j=0;j<grain.data.length;j+=4){let a=random()<.5?255:0;grain.data.set([a,a,a,Math.floor(random()*14)],j)}
 tc.putImageData(grain,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,H);
 // Render the occluder on its own transparent layer. Pick masks are built
 // from the actual cutout after subtracting the opaque foreground pixels.
 for(const [index,t] of trucks.entries()){
  random=rand(n*3401+index*23443);
  const {width:a,height:h}=t,scale=2,px=100,py=116;
  const layer=make((a+2*px)*scale,(h+py+55)*scale);c=layer.getContext('2d',{willReadFrequently:true});
  c.scale(scale,scale);c.translate(px,py);set();
  const side=t.id.startsWith('d-')||t.id.startsWith('sccad')?1:-1;
  const edge=side===1?a:0;
  const size=Math.min(1,h/91),near=h+10;
  // Most foreground detail stays along one edge or below the wordmark.
  const over=a*(.04+w*.006);
  if(t.cover==='a')tree(edge+side*(32*size-over),near,size*.92,snowy);
  if(t.cover==='b')for(let j=0;j<4;j++)who(a*(.15+j*.22),near+8+Math.cos(j)*6,size*.82,['kid','dog','medic','kid'][j]);
  if(t.cover==='c')at(edge+side*(44*size-over),near,size*.76,()=>tent('MAPS',teal));
  if(t.cover==='d')car(edge+side*(26*size-over),near+9,size*.82,pick(colors));
  if(t.cover==='e'){shrub(a*.2,near,.89*size);shrub(a*.41,near+3,.68*size);flowers(a*.25,near+2,.8)}
  if(t.cover==='f'){who(edge-side*(over+10),near,.98*size,'balloon');who(edge-side*(over+32),near+9,size*.9,'dog')}
  if(t.cover==='a'||t.cover==='c'||t.cover==='d')who(edge-side*over,near,.84*size,'kid');
  const fg=c.getImageData(px*scale,py*scale,a*scale,h*scale).data;
  c.globalCompositeOperation='destination-over';c.drawImage(t.im,0,0,a,h);sh(a/2,h-5,a*.48,11);c.globalCompositeOperation='source-over';
  const mask=make(a,h).getContext('2d',{willReadFrequently:true});mask.drawImage(t.im,0,0,a,h);
  const raw=mask.getImageData(0,0,a,h).data;let total=0,count=0,clear=0,core=0;
  const hit=new Uint8Array(a*h);
  for(let y=0;y<h;y++)for(let x=0;x<a;x++){
   if(raw[(y*a+x)*4+3]<132)continue;
   const open=fg[(y*4*a+x*2)*4+3]<96;total++;
   if(open){hit[y*a+x]=1;count++}
   if(x>a*.25&&x<a*.75&&y>h*.16&&y<h*.58){core++;if(open)clear++}
  }
  Object.assign(t,{view:layer,left:t.x-px,top:t.y-py,ratio:count/total,core:clear/core,hit});
 }
 return {bg,trucks};
}
function draw(ctx,page){
 ctx.drawImage(page.bg,0,0,W,H);
 for(const t of page.trucks)ctx.drawImage(t.view,t.left,t.top,t.view.width/2,t.view.height/2)
}
return {W,H,paint,draw,bitmap};
})();
