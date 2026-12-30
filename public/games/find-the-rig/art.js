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
  // South Jefferson's white mill, old brick shop roofs, grain bins, dormers
  // and the steeples along Washington break up the distant tree line.
  const country=w===3||w===5,roof=snowy?chalk:night?'#324462':'#796375';
  const stoneLine=night?'#233046':'#45546a',sash=night?gold:'#507b92';
  const choices=[...cells[0]].map((type,i)=>({x:i*340+170,type,i}));
  // The taller objects need an open patch of sky behind the first row.
  const rank=t=>'WQiSvsk'.includes(t)?3:'GBX*LDR7T=E'.includes(t)?0:1;
  choices.sort((a,b)=>rank(a.type)-rank(b.type)||((a.i*5+n)%8)-((b.i*5+n)%8));
  // In these three skylines the tall pines would cover the Tin Man lettering.
  const towerColumn={33:5,56:0,60:6}[n];
  if(towerColumn!==undefined)choices.unshift(...choices.splice(choices.findIndex(c=>c.i===towerColumn),1));
  const distant=cells[0].includes('W')?null:choices.shift().x;
  const mill=choices.shift().x,church=choices.shift().x,fest=choices.shift().x;
  function littleWindow(x,y,k=1){
   at(x,y,k,()=>{b(-5,-8,10,17,sash,stoneLine,1.3,2);line([-4,-1,4,-1],chalk,1.2);line([-6,9,6,9],chalk,2)})
  }
  c.save();c.beginPath();c.rect(0,0,W,185);c.clip();
  for(let i=0;i<(country?18:36);i++){
   const x=(i+.25)*W/(country?18:36)+r(-17,17),y=r(112,151);
   const wall=pick(night?['#253c56','#486279']:['#eda476','#f4cb93','#df7966','#a7d3cf','#f9e1ca']);
   at(x,y,r(.82,1.28),()=>{
    b(-36,0,72,78,wall,stoneLine,1.9);
    if(country||i%3){
     b(18,-24,8,22,wall,stoneLine,1.6);line([-42,0,-3,-30,42,0],stoneLine,2.2,snowy?chalk:pick([roof,'#9c5353','#578590']));
     if(i%4===1)e(-3,-11,6,6,sash,chalk,1.4)
    }else{
     b(-39,-22,78,25,wall,stoneLine,1.6);b(-41,-27,82,8,chalk,stoneLine,1.5);
     for(let u=-33;u<=31;u+=13)b(u,-18,8,5,stoneLine,null)
    }
    for(let u=-23;u<25;u+=23)littleWindow(u,14);
    if(i%3===0)awning(-34,26,67,i%2?red:teal)
   })
  }
  c.restore();
  if(distant!=null)at(distant,191,1,()=>tower(true));
  at(mill,186,.98,()=>{
   const flour=night?'#658299':'#efece2';
   // The mill's white corrugated siding, high narrow windows and the
   // landing between the main building and the tall bins.
   b(-91,-110,112,109,flour,stoneLine,2);
   line([21,-110,37,-125,37,-12,21,-1],stoneLine,2,night?'#54627d':'#c1b8af');
   line([-95,-110,-77,-125,37,-125,21,-110],stoneLine,2,roof);
   for(let u=-85;u<18;u+=6)line([u,-107,u,-4],night?'#455a77':'#c6c6be',1);
   for(let v of [-98,-51,-23])for(let u=-74;u<=12;u+=32)littleWindow(u,v,.86);
   b(-79,-85,87,22,flour,null);txt('MILLSTADT',-36,-73,17,night?chalk:stoneLine,83);
   b(-44,-141,66,18,flour,stoneLine,1.7);b(-48,-145,73,5,roof,stoneLine,1.4);
   line([16,-134,95,-117,95,-109,16,-127],stoneLine,1.4,flour);
   for(let i=0;i<2;i++){
    const u=62+i*39,v=-83-i*23;
    b(u-22,v,44,-v,night?'#556e85':'#b8ccce',stoneLine,1.8);
    for(let j=5;j<-v;j+=8)line([u-21,v+j,u+21,v+j],stoneLine,1);
    line([u-25,v,u,v-15,u+25,v],stoneLine,1.8,snowy?chalk:'#80a5b3');
    line([u-12,v+4,u-12,-1],'#ffffff87',4)
   }
   b(-111,-27,125,28,'#a84f3d',stoneLine,1.6)
  });
  if(cells[0].indexOf('Q')<0)at(church,192,1,()=>{
   const brick=night?'#6f4149':'#c67052';
   b(-56,-74,130,70,brick,stoneLine,1.8);
   line([-66,-74,-39,-103,51,-103,84,-74],stoneLine,1.7,roof);
   for(let u=-21;u<60;u+=24)littleWindow(u,-53);
   b(-70,-104,39,105,brick,stoneLine,1.8);
   for(let i of [-58,-43])littleWindow(i,-87);
   b(-73,-113,45,8,chalk,stoneLine,1.7);
   line([-73,-113,-50,-168,-28,-113],stoneLine,1.8,snowy?chalk:'#528574');
   line([-50,-160,-50,-178,-50,-172,-55,-172,-45,-172],stoneLine,2.2)
  });
  if(w===4||w===5||w===9)at(fest,79,.85,()=>{
   // A little duck drifts over the parade in a cluster of balloons.
   for(let i=-2;i<=2;i++){
    const u=i*20,v=-44+i*i*5;
    line([u,v+14,0,23],ink,1.4);e(u,v,13,17,[blue,red,gold,teal,pinks][i+2]);
    e(u-4,v-4,3,5,chalk,null)
   }
   who(-1,22,1.2,'duck',n*11)
  });
  if(w===0||w===2||w===3||w===7||w===8)at(fest,177,1,()=>{
   // The slim radio mast beside the village skyline.
   line([-8,5,0,-153,7,5],stoneLine,1.8,night?'#68768c':'#c6cccc');
   for(let i=0;i<2;i++){
    const v=-132+i*16;line([-14,v,13,v],stoneLine,2);
    for(let u of [-12,0,12])b(u-2,v-6,5,12,chalk,stoneLine,1.3)
   }
   e(0,-151,2.8,2.8,red,ink,1.5)
  });
  for(let i=0;i<53;i++)shrub(i*53,188+r(-5,6),r(.57,1.12));
  for(let i=0;i<5600;i++){
   const x=r(0,W),y=r(213,H);line([x,y,x+5,y-4,x+4,y,x+12,y-3],i%3?'#192d3e18':'#ffffdd56',1.7)
  }
  for(let i=0;i<105;i++){let x=r(0,W),y=r(227,H);for(let j=0;j<5;j++)e(x+r(0,40),y+r(0,12),2.6,2,pick([chalk,'#ffe25c','#e99a86']),null)}
 }
 // Driveways branch from the closest sampled curve. Side paths share the
 // pavement color of their block, even on the snow and night spreads.
 function branches(){
  const links=[];
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const type=cells[j][i];if(!'SBHVQPRMKI*abcdef012345'.includes(type))continue;
   const wide=type==='S',large=wide||'PV*abcdef'.includes(type);
   const dice=rand(n*3943+91*j+827*i);dice();dice();
   const x=170+i*340+(wide?170:0)+(dice()*2-1)*('abcdef*'.includes(type)?28:39),y=345+j*234+dice()*98-48;
   let u,v,min=Infinity;
   for(let [xx,yy] of samples){
    const d=(x-xx)**2+(y-yy)**2;
    if(d<min&&yy>198){u=xx;v=yy;min=d}
   }
   if(min>122**2)links.push({x,y,u,v,size:wide?166:large?86:39,col:large?dark:stone})
  }
  c.save();c.beginPath();c.rect(0,192,W,H);c.clip();
  for(let stroke of [true,false])for(const {x,y,u,v,size,col} of links){
   const d=Math.hypot(u-x,v-y),l=stroke?Math.max(0,1-72/d):Math.max(0,1-54/d);
   line([x,y,x+(u-x)*l,y+(v-y)*l],stroke?'#433a4338':col,size+(stroke?8:0))
  }
  c.restore()
 }
 function welcome(){
  if(night){
   for(let i=0;i<48;i++){
    const x=170+i%8*340,y=345+Math.floor(i/8)*234;
    if(!'HBSN!^>MKIOJ'.includes(cells[Math.floor(i/8)][i%8]))continue;
    e(x,y+5,148,68,'#ffcc431c',null);e(x,y-12,104,56,'#ffb32419',null)
   }
  }
  if(w===5||w===4||w===9||w===0){
   const d=rand(1237*n);
   for(let i=0;i<(w===0?310:550);i++){
    const x=d()*W,y=d()*(H-250)+250;
    line([x,y,x+d()*10-5,y+5],colors[Math.floor(d()*colors.length)]+'aa',2.6)
   }
  }
 }
 // District 39 street names and park signboards. Each small sign is set
 // on a clear verge of a road. Its placement never changes a rig or mask.
 function neighborhoodSigns(){
  const streets=[
   ['E Laurel St','S Breese St','E White St','S Jefferson St'],
   ['W Washington St','S Jefferson St','W White St','E Madison St'],
   ['S Mulberry St','Commercial St','Van Buren St','E Laurel St'],
   ['Concordia Church Rd','Forest Hill School Rd','Town Hall Rd','Millstadt Rd'],
   ['W Parkview Dr','E Washington St','S Jefferson St','S Breese St'],
   ['Saeger Rd','Kropp Rd','Mule Rd','Triple Lakes Rd'],
   ['W Laurel St','S Jackson St','W Elm St','E Madison St'],
   ['E Madison St','Benham Dr','W Washington St','E White St'],
   ['W Parkview Dr','W Laurel St','E Madison St','S Breese St'],
   ['S Jefferson St','E Laurel St','W Parkview Dr','S Breese St']
  ][w];
  const local={
   8:'Breese St',11:'Jefferson St',15:'W White St',21:'S Mulberry St',23:'Van Buren St',
   30:'Commercial St',32:'Concordia Church Rd',33:'Forest Hill School Rd',
   36:'Millstadt Rd',43:'W Parkview Dr',69:'W Laurel St',73:'E Madison St',
   79:'W Washington St',83:'E Madison St',95:'W Parkview Dr',96:'S Breese St'
  };
  const plaques=['EMS STATION','VILLAGE HALL','MILLSTADT','ILLINOIS','VILLAGE PARK',
   'CLOWN WORLD','WEST LAUREL','LAKE AUDREY','FIREMEN’S PARK','DISTRICT 39'];
  const dice=rand(8191*n+9217),seen=[],candidates=jobs.slice();
  for(let j=0;j<3;j++){
   let best,score=-Infinity;
   for(let k=0;k<100;k++){
    const [u,v]=samples[Math.floor(dice()*samples.length)],angle=dice()*Math.PI*2;
    const x=u+Math.cos(angle)*100,y=v+Math.sin(angle)*100;
    if(x<95||x>W-95||y<472||y>H-20||seen.some(a=>Math.hypot(a.x-x,a.y-y)<530))continue;
    if(trucks.some(t=>Math.abs(t.anchorX-x)<198&&Math.abs(t.anchorY-y+80)<145))continue;
    let room=190;
    for(const p of candidates)room=Math.min(room,Math.abs(p.x-x)+Math.abs(p.y-y+54)*1.35);
    if(room>score){best={x,y};score=room}
   }
   if(!best)continue;
   seen.push(best);
   queue(best.x,best.y,()=>{
    sh(1,1,25,5);b(-4,-132,8,134,'#a4b0b3',ink,1.8,3);
    line([-1,-80,-1,-3],chalk,1.5);b(-9,-7,18,9,'#79888e',ink,1.6,2);
    if(j<2){
     const main=local[n]||streets[(w===0||w===5||w===6)?0:n%4];
     const name=j?streets.filter(s=>s!==main)[n%3]:main;
     const width=Math.max(94,name.length*8+28);
     b(-width/2,-128,width,29,'#146348',ink,2.3,4);
     b(3-width/2,-125,width-6,23,null,chalk,1.4,3);txt(name,0,-113,18,chalk,width-14);
     if(j===1){
      line([-21,-82,-9,-94,9,-94,21,-82,21,-64,9,-52,-9,-52,-21,-64],ink,2,'#b82c2b');
      txt('STOP',0,-73,16,chalk,36)
     }else if((n+w)%2===0)who(4,-128,.8,'duck',n+221)
    }else if(w===3||w===2){
     b(-31,-126,62,60,chalk,ink,2.5,4);
     txt('ILLINOIS',0,-114,12,ink,53);line([-29,-105,29,-105],ink,1.5);
     txt(w===3?'163':'158',0,-87,34,ink,51)
    }else{
     b(-67,-130,134,57,'#774831',ink,2.4,6);b(-63,-126,126,49,'#fce7b7',ink,1.4,4);
     villageMark(0,-111,.47);txt(plaques[w],0,-88,16,ink,113);
     if(night||snowy)flags(-63,-78,126,7,true)
    }
   })
  }
 }
 function curbProp(x,y,i){
  at(x,y,.9,()=>{
   sh(0,0,22,6);
   if(i===0){
    b(-12,-44,24,44,red,ink,2,5);b(-15,-36,30,8,'#e76442');b(-19,-27,38,11,red,ink,2,3);
    e(0,-23,8,8,'#ffe149');b(-14,-7,28,6,red);e(0,-45,13,6,red);line([5,-41,5,-35],chalk,2);
   }else if(i===1){
    b(-14,-42,28,40,teal,ink,2,4);b(-17,-46,34,10,ink);b(-8,-42,16,2,chalk,null);line([-8,-31,-8,-7],chalk,2);
   }else if(i===2){
    line([-33,1,-19,-24,1,-15,17,-26,31,1],ink,5);b(-40,-30,80,18,chalk);
    for(let j=-34;j<37;j+=18)line([j,-14,j+7,-28],'#ef6e2e',7);
   }else{
    b(-33,-34,66,35,'#a96742');b(-39,-39,78,9,'#cd9156');flowers(0,-42,.7);line([-28,-25,21,-25],'#edba76',3)
   }
  })
 }
 function ticketBooth(){
  sh(0,1,92,10);
  b(-76,-138,152,137,'#c86e4c',ink,3);
  for(let j=0;j<9;j++)for(let i=0;i<5;i++)b(i*27-68+j%2*6,-132+j*14,23,11,j%2?'#ed9b72':'#a74d45',null);
  b(-84,-150,168,14,chalk,ink,2,4);b(-70,-134,140,37,ink);
  txt(w===5?'TICKETS':'INFO',0,-115,27,chalk,124);
  pane(-60,-83,73,58,night);b(25,-82,39,81,teal);e(34,-43,4,4,gold);awning(-69,-99,140,red)
 }

 const samples=[];
 function streets(){
  const paths=roads.map(road=>{
   const pts=road.split(' ').map(([i,j])=>[170+i*340,329+j*234]);
   for(let i=1;i<pts.length;i++){const [x,y]=pts[i-1],[a,b]=pts[i];for(let j=0;j<=24;j++)samples.push([x+(a-x)*j/24,y+(b-y)*j/24])}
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
 // Open house at 100 East Laurel. The taller, pale block wing has two
 // roll-up doors. A separate red-brick sign stands by the flagpole.
 function stationHouse(){
  const wall='#ebddbc',trim='#fff9e9',brick='#a04c3f',shingles=snowy?trim:'#796a63';
  function wing(x,y,a,h,rise){
   b(x,y,a,h,wall,ink,2.8);b(x,y+h-19,a,19,brick,ink,1.4);
   for(let j=0;j<h-20;j+=12){
    const start=x+((j/12)%2?3:17);
    line([x+2,y+j,x+a-2,y+j],'#b09f844d',1.7);
    for(let u=start;u<x+a;u+=30)line([u,y+j,u,y+j+11],'#947a673a',1.5)
   }
   line([x-12,y,x+rise,y-rise,x+a-rise+25,y-rise,x+a+14,y],ink,2.7,shingles);
   for(let j=4;j<rise-3;j+=6)line([x+j,y-j,x+a+11-j*.7,y-j],snowy?'#aac4d4':'#695c56',1.6);
   b(x-12,y-3,a+26,8,trim,ink,1.7);
   for(let u of [x+6,x+a-7])b(u,y+4,4,h-4,trim,'#806b5f',1)
  }
  sh(3,6,307,21);
  wing(-279,-109,200,109,48);
  for(let u of [-235,-179,-123])pane(u-20,-87,40,53,night);
  line([273,0,300,-21,300,-171,270,-155],ink,2.6,'#ad957c');
  line([290,-25,290,-167],trim,4);
  wing(-96,-158,368,158,53);
  b(-70,-85,50,85,ink);pane(-68,-83,46,49,night);e(-29,-27,3,3,gold);
  for(let u of [-80,-12])b(u,-90,6,90,trim,ink,1.8);
  line([-91,-87,-44,-115,4,-87],ink,4,trim);
  line([-91,-91,-44,-119,4,-91],ink,6);line([-91,-91,-44,-119,4,-91],trim,2.8);
  for(let j=0;j<2;j++){
   const u=9+130*j;
   b(u,-118,112,118,'#253347',ink,3);b(u-4,-126,120,9,'#964c42');
   b(u+4,-114,104,61,'#eae4d4',ink,2);
   for(let k=1;k<6;k++)line([u+6,-114+10*k,u+106,-114+10*k],'#aa9d89',1.5);
   for(let k=0;k<4;k++)b(u+8+k*25,-79,20,14,night?gold:'#4b7487',ink,1.5,2);
   for(let k=0;k<3;k++)who(u+21+32*k,-2,.82,(k+j+n)%3?'medic':'kid');
   for(let x of [u-2,u+113]){b(x-3,-31,6,31,gold);line([x-2,-18,x+2,-20],ink,3)}
   if(w===0)flags(u,-123,112,6)
  }
  b(-73,-150,313,21,'#f9f0d5',ink,1.5,3);
  txt('MILLSTADT  AMBULANCE  SERVICE',83,-139,18,'#203656',297);
  // Flag, stone panel, two brick piers, low landscape lighting.
  const pole=-132;
  line([pole,0,pole,-199],ink,4);line([pole+1,0,pole+1,-199],trim,1.6);e(pole,-199,4,4,gold);
  at(pole,-191,1,()=>{
   path('M0 0C-31 10 -38 -8 -72 1V41C-38 32 -31 50 0 40Z',trim);
   for(let i=0;i<7;i++)at(0,2+i*6,1,()=>path('M0 0C-31 10 -38 -8 -71 1',null,'#c73833',3));
   path('M-1 1Q-14 5 -30 1V22Q-14 26 -1 22Z','#293e66',null);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)e(-4-i*7,6+j*6,1.4,1.4,trim,null)
  });
  b(-277,-48,122,56,'#dac29b',ink,2.2,3);
  for(let u of [-288,-162]){
   b(u,-61,21,71,brick);b(u-2,-63,25,6,trim);
   for(let i=0;i<8;i++)line([u,-50+i*7,u+21,-50+i*7],'#ffb29b',1.2)
  }
  villageMark(-215,-30,.49);txt('AMBULANCE SERVICE',-215,-9,12,ink,97);
  b(-290,6,152,8,'#ccb897',ink,1.5);
  for(let i of [-121,259]){shrub(i,6,.77);flowers(i,6,.71)}
  who(-89,15,.88,'camera');who(-18,11,.92,'dog')
 }
 function structure(type,label){
  if(type==='S'){stationHouse();return}
  const home=type==='H',church=type==='Q',barn=type==='R',a=home?101:133,h=home?103:church?146:137;
  const variant=(Math.floor(c.getTransform().e/93)+n)%3;
  const col=barn?'#c7553d':church?'#b6644d':pick(['#f5b967','#eb9980','#efdbb2','#e48558','#c97751','#80beb8']);
  const roof=snowy?chalk:pick(['#376276','#a3493b','#42516a','#2e7476']);
  sh(4,4,a+30,21);
  line([a,0,a+32,-23,a+32,-h-22,a,-h],ink,2.7,'#975e4e');
  b(-a,-h,a*2,h,col,ink,3,2);b(-a,-13,a*2,13,'#ddbf96',ink,1.7);
  for(let y=-h+7;y<-17;y+=10)for(let x=-a+7+(y%3)*2;x<a-19;x+=26)if(random()<.58)b(x,y,19,5,random()<.5?'#601f2a21':'#ffeac42e',null);
  if(home||church||barn){
   if(home&&variant===1){
    // The broad roof, paired dormers and front porch on East Madison.
    line([-112,-99,-78,-175,80,-175,126,-99],ink,3,roof);b(-112,-106,237,8,chalk);
    for(let d of [-54,54]){
     b(d-20,-149,40,45,chalk);line([d-26,-149,d,-170,d+25,-149],ink,2.5,col);
     pane(d-13,-144,26,31,night)
    }
   }else{
    if(home){b(48,-h-54,27,46,col);b(43,-h-61,37,9,ink)}
    line([-a-12,-h,0,-h-76,a+10,-h],ink,3,col);
    line([0,-h-76,30,-h-94,a+42,-h-24,a+10,-h],ink,3,roof);
    line([-a-12,-h,0,-h-76,a+10,-h],ink,13);line([-a-12,-h,0,-h-76,a+10,-h],chalk,7);
    e(0,-h-32,14,14,night?gold:blue,ink,3);line([0,-h-45,0,-h-19],chalk,3)
   }
   if(church){
    // Brick steeple and lancets like the ones on West Washington.
    const m=c.getTransform(),s=Math.min(1,(m.f/m.d-207)/141);
    at(0,-200,s,()=>{
     b(-31,-60,62,61,col);b(-35,-67,70,9,chalk);
     for(let i of [-13,13])at(i,-11,1,()=>{
      path('M-8 0V-28Q-8 -38 0 -43Q8 -38 8 -28V0Z','#404856',chalk,2.5);
      for(let j=0;j<6;j++)line([-6,-5-j*5,6,-5-j*5],'#9da2a2',1.2)
     });
     line([-36,-66,0,-130,36,-66],ink,2.5,snowy?chalk:'#6a8981');
     line([-12,-66,0,-130,14,-66],ink,1.4,'#88ada2');
     line([0,-126,0,-143],ink,3);line([-7,-137,7,-137],ink,3)
    });
    for(let u of [-93,-56,56,93])at(u,-28,1,()=>{
     path('M-13 0V-70L0 -91L13 -70V0Z',night?gold:'#497396',chalk,3);
     line([0,-1,0,-88,0,-61,-12,-61,13,-61],ink,2);
     b(-17,0,34,6,chalk,ink,1.3)
    });
    b(-40,-98,80,18,'#612c2b',chalk,1.7,3);
    txt(['ST. JAMES','ZION','TRINITY'][variant],0,-88,13,chalk,72)
   }else for(let i of [-1,1])pane(i*(a-36)-20,-h+19,40,h-54,night);
   if(barn){
    b(-63,-107,126,107,'#9d3f36',chalk,3);
    for(let u of [-64,0]){line([u,0,u+64,-107,u+64,0,u,-107],chalk,4)}
    who(-17,3,1.17,'duck');who(15,3,1.04,'duck')
   }else{
    b(-26,-76,52,76,church?'#873835':teal,ink,3);pane(-16,-69,32,33,night);e(15,-26,3,3,gold);
    if(home&&variant!==0){
     for(let u of [-88,-33,33,88])b(u-3,-72,6,73,chalk,ink,1.7);
     line([-104,-71,-84,-96,86,-96,104,-71],ink,2.5,roof);
     b(-104,-73,208,6,chalk,ink,1.7);if(night||snowy)flags(-99,-69,198,7,true);
     if(variant===1)who(-57,-8,1.1,'cat')
    }
    b(-33,-5,66,8,chalk);b(-39,3,78,8,'#ccc4b5')
   }
   shrub(-a+5,6,.84);flowers(a-28,8,.95)
  }else{
   line([-a-7,-h,-a+24,-h-28,a+37,-h-28,a+7,-h],ink,3,snowy?chalk:'#6c6564');
   b(-a-7,-h-5,a*2+14,12,chalk,ink,2);b(-a,-h+8,2*a,6,'#793a37',null);
   if(variant!==1){
    // Raised brick cornice, limestone coping and tall upper-story windows.
    b(-a,-h-63,a*2,61,col,ink,2.7);
    for(let i=-2;i<=2;i++)pane(i*49-14,-h-51,28,38,night);
    path('M-137 -199Q-84 -199 -74 -219H74Q83 -199 137 -199V-192H-137Z',roof,ink,2.3);
    line([-76,-219,78,-219],chalk,5);
    if(variant===0)txt('MILLSTADT',0,-206,15,snowy?ink:chalk,127)
   }
   const local=['VILLAGE HALL','COMMUNITY CENTER','LEE’S HOME CENTER','FARM MARKET','FISH STAND','CLOWN WORLD','MILLSTADT PHARMACY','PUBLIC WORKS','HAPPY DAYS','POST OFFICE'];
   const trim=snowy?'#345066':roof;
   b(-a+9,-h+17,a*2-18,33,trim,ink,2.4,4);
   txt(variant===0?local[w]:label,0,-h+34,24,chalk,2*a-40);
   pane(-a+13,-78,136,63,night);b(28,-77,77,77,trim);pane(37,-66,59,46,true);awning(-a-5,-h+51,2*a+9,pick(colors));
   flowers(-66,4,1.05)
  }
  if(snowy)for(let j=0;j<4;j++)e(r(-a,a),0,32,9,chalk,'#accbd7',1.5)
 }
 // The Tin Man's name is painted in blackletter. These small ink shapes
 // preserve the windmill in the S even without an installed display font.
 function villageMark(u,v,k,paint='#161b2b'){
  at(u,v,k,()=>{
   const glyph=d=>path(d,paint,null);
   // mill
   glyph('M-95 1L-89 -4L-84 -1L-79 -4L-74 -1L-68 -4L-63 -1V16L-60 18L-65 22L-70 19V2L-74 3V16L-72 18L-77 22L-81 19V2L-85 3V17L-83 19L-89 22L-94 19L-92 16V3Z');
   glyph('M-60 0L-54 -4L-50 -2V16L-47 19L-53 22L-57 19V3ZM-58 -9L-53 -14L-49 -10L-54 -6Z');
   for(const x of [-45,-33])at(x,0,1,()=>glyph('M0 -15L7 -21V16L10 19L5 22L0 19Z'));
   // The scroll loops around the windmill axle.
   glyph('M-18 24Q-17 13 -3 15C5 15 -20 1 -11 -13Q-6 -21 3 -17L14 -22Q7 -11 -3 -13C-14 -11 19 4 9 17Q5 23 -6 20Q-14 26 -18 24Z');
   path('M-9 -8C-12 -1 6 8 2 15C9 8 -6 1 -9 -8Z','#f1f4e9',null);
   at(-2,-10,1,()=>{
    c.rotate(-.86);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);path('M-1.5 0V-8H-4V-25H3V0Z',paint,'#f2f5e9',1.3)}
    e(0,0,2.7,2.7,paint,null)
   });
   // tadt
   for(const x of [18,84])at(x,0,1,()=>glyph('M0 -17L7 -14V-5H12V-2H7V16L11 18L6 22L0 19V-2H-4V-5H0Z'));
   glyph('M34 -6Q53 -6 53 2V15L56 18L51 22L46 19Q37 26 32 18Q27 11 39 4ZM39 -1L46 6Q47 -2 39 -1ZM40 8Q33 17 42 17L46 15V13Z');
   glyph('M56 -21L77 -2V17L67 22L58 18V3L68 -3ZM64 5V16L69 18L70 16V1Z')
  })
 }
 function tower(distant=false){
  const m=c.getTransform(),size=distant?.55:Math.min(1.14,(m.f/m.d-6)/336);
  at(0,0,size,()=>{
   const steel='#52657b',light='#e5eced',rail='#304459',shadow='#758da2';
   const tint=c.createLinearGradient(-66,0,66,0);
   for(const [p,h] of [[0,shadow],[.12,'#b4c9d3'],[.28,'#fffdf2'],[.54,'#eef2f1'],[.79,'#cfdee2'],[1,shadow]])tint.addColorStop(p,h);
   const beam=(a,f,d)=>{line(a,rail,d+2.5);line(a,f,d)};
   if(!distant){
    sh(8,0,109,13);
    if(night){e(0,-233,91,106,'#f4df861c',null);e(0,-332,12,12,'#ff59334d',null)}
   }
   // Four laced supports on concrete footings, riser, tie rods and ladder.
   for(const side of [-1,1]){
    beam([side*43,-11,side*30,-176],shadow,4);
    b(side*43-7,-14,14,8,shadow,rail,1.5,2)
   }
   b(-8,-145,16,142,tint,rail,2,5);
   for(let j=1;j<5;j++)b(-9,-29*j,18,4,shadow,rail,1);
   for(let j=0;j<4;j++){
    const u=74-j*6,v=-4-j*42;
    for(const side of [-1,1])line([side*u,v,-side*(u-6),v-42],steel,1.8);
    beam([-u+6,v-42,u-6,v-42],light,2.1)
   }
   for(const side of [-1,1]){
    const u=74*side;
    beam([u,-4,side*50,-172],light,7);
    line([u+1,-4,side*50+1,-172],shadow,2);
    b(u-10,-7,21,9,'#ccc1ac',ink,1.7,2);b(u-7,-11,14,5,steel,ink,1)
   }
   line([-60,-22,-38,-169,-47,-169,-69,-22],steel,2);
   for(let j=0;j<20;j++)line([-69+1.1*j,-22-j*7.3,-60+1.1*j,-22-j*7.3],steel,1.2);
   // Rounded bowl below the cylindrical riveted tank.
   path('M-65 -171C-62 -99 62 -99 65 -171Z',shadow,rail,2.8);
   path('M-63 -170Q-52 -113 19 -128Q45 -136 53 -172Z',tint,null);
   for(let u of [-47,-22,22,47])path('M'+u+' -166Q'+u*.83+' -133 0 -119',null,'#52658277',1.3);
   path('M-65 -296Q0 -313 65 -296V-171Q0 -157 -65 -171Z',tint,ink,2.8);
   path('M-64 -297Q-6 -285 64 -297V-282Q-11 -290 -64 -281Z','#627a8b77',null);
   for(const v of [-272,-202,-179]){
    path('M-64 '+v+'Q0 '+(v-8)+' 64 '+v,null,'#5b72877d',1.3);
    for(let u=-60;u<=60;u+=6)e(u,v-2+u*u/1024,.9,.9,steel,null)
   }
   for(let j=0;j<3;j++){
    const v=[-296,-272,-202,-179][j],bottom=[-272,-202,-179][j];
    for(let u of [-52,52])line([u,v,u,bottom],'#52658261',1.2)
   }
   // Ribbed conical cap and finial.
   path('M-72 -294L-2 -320H2L72 -294Q0 -305 -72 -294Z',tint,ink,2.6);
   path('M-2 -318L-59 -296L-31 -299Z',light,null);
   for(let u of [-57,-34,-14,8,29,50])line([u,-299+u*u/810,0,-319],'#617386b0',1.4);
   path('M-71 -293Q0 -305 71 -293',null,rail,4);
   if(snowy)path('M-70 -296Q0 -308 70 -296',null,'#fffef7',4);
   b(-5,-325,10,6,light,ink,1.6,2);line([0,-332,0,-325],ink,2.2);
   e(0,-332,3.2,3.3,red,ink,1.4);
   // The arched small caps and blackletter are separate, as on the tank.
   for(const [i,ch] of [...'VILLAGE OF'].entries()){
    const u=(i-4.5)*10.1;
    at(u,-254+u*u*.0024,1,()=>{c.rotate(u*.0048);txt(ch,0,0,14,'#171e30',10.2,'bold 14px Arial,sans-serif')})
   }
   villageMark(0,-225,.61);
   // Wraparound catwalk, railing and the occasional feathered observer.
   for(const v of [-186,-178,-170])path('M-77 '+v+'Q0 '+(v+13)+' 77 '+v,null,rail,v===-170?5:1.9);
   path('M-77 -171Q0 -158 77 -171',null,light,2);
   for(let j=-6;j<7;j++){
    const u=Math.sin(j*Math.PI/12)*77,v=-179.5-u*u/912;
    line([u,v,u,v+16],rail,2);if(night||snowy&&n%2)e(u,v,2.7,3.5,[gold,chalk,red,teal][(j+6)%4],ink,1)
   }
   if(!distant){
    if(n%2===0)who(58,-185,.68,n%4?'duck':'cat',n*193);
    if(w===0||w===4||w===9)flags(-63,-83,126,13);
    if(n%3===0)who(-42,4,.73,'dog',n*427)
   }
  })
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
// District 39 landmarks, interpreted as picture-book spreads. Groundwork
// precedes the road strokes, keeping field edges behind the shoulders.
function townGround(){
 c.save();
 c.beginPath();c.rect(0,190,W,H);c.clip();
 const rnd=rand(76319+n*739),jitter=(a,z)=>a+(z-a)*rnd();
 if(w===1){
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const t=cells[j][i];
   if(!'0123BVPEXU*abcdef'.includes(t))continue;
   const x=i*340-9,y=211+234*j;
   b(x,y,358,238,'#e7b982','#c38e6c',3,28);
   b(x+7,y+6,344,225,'#f4d8a6','#fff2c9',3,21);
   for(let a=1;a<8;a++)line([x+44*a,y+9,x+44*a,y+226],'#bb825037',2);
   for(let a=1;a<5;a++)line([x+10,y+46*a,x+347,y+46*a],'#bb825037',2);
   for(let a=0;a<18;a++)b(x+28+jitter(0,296),y+14+jitter(0,199),jitter(3,12),3,'#9b652837',null);
  }
 }else if(w===2){
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   if(!'456PV*abcdef'.includes(cells[j][i]))continue;
   const x=i*340-18,y=188+234*j;
   b(x,y,385,266,'#c1ae91','#96896d',2,48);
   for(let a=0;a<182;a++){const u=jitter(19,361),v=jitter(12,249);line([x+u,y+v,x+u+jitter(2,7),y+v-1],a%3?'#f7e4bb8a':'#6d626558',2)}
   for(let a of [0,15])line([x+37,y+146+a,x+75,y+134+a,x+259,y+121+a,x+340,y+99+a],'#735b4547',6);
  }
 }else if(w===3){
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const x=i*680+jitter(-54,20),y=190+j*468+jitter(-39,21);
   const p=(i*7+j*11+n)%4;
   const plow=['#f5c85f','#e4a060','#9fca54','#bedb65'][p],furrow=['#cc8f43','#b76d49','#689740','#7da645'][p];
   c.save();c.beginPath();c.roundRect(x,y,711,475,[85,75,107,39]);c.clip();
   b(x,y,711,475,plow,null);
   for(let a=-540;a<1120;a+=26){
    const dir=(i+n)%2?1:-1;
    let u=x+a;
    path('M'+u+' '+y+'q'+(dir*212)+' 258 '+(dir*276)+' 482',null,furrow,9);
    for(let h=4;h<472;h+=25){
     const t=h/482,stem=u+dir*(424*t-148*t*t),v=y+516*t-34*t*t;
     if(stem<x-25||stem>x+741)continue;
     line([stem-9,v-3,stem,v+2,stem+8,v-8],p<2?'#ffe89b':'#dcef86',3);
    }
   }
   c.restore();
  }
 }
 c.restore();
}
function town(type){
 const brick='#b95b41',putty='#f8deae',pine='#195b51',slate='#375675',glass='#7cc6d1',metal='#c5d3d3',wood='#b87345';
 const q=(n-1)%10;
 const pos=c.getTransform(),col=Math.round((pos.e/factor-170)/340),row=Math.round((pos.f/factor-345)/234);
 // Each storefront on a block has its own tenant. The featured one is
 // selected by its place in the spread, not by a fresh random draw.
 const order=cells.slice(0,row).join('').split(type).length-1+cells[row].slice(0,col).split(type).length-1;
 const sign=(label,x,y,a,h,color,letter=chalk,size=h*.68)=>{
  b(x-a/2,y-h/2,a,h,color,ink,2.3,4);b(x-a/2+4,y-h/2+4,a-8,h-8,null,letter,1.1,3);
  txt(label,x,y+1,size,letter,a-19)
 };
 function masonry(x,y,a,h,col){
  b(x,y,a,h,col,ink,2.5);
  for(let j=0;j<h-7;j+=10)for(let i=0;i<a-23;i+=23){
   if(random()<.73)b(x+2+i+(j%20?6:0),y+j+2,17,6,random()<.5?'#542e301d':'#fff0cd3d',null);
  }
 }
 function shell(a,h,trim,wall){
  sh(6,6,a+19,21);
  line([a,-h,a+23,-h-22,a+23,-23,a,0],ink,2.4,'#8d544a');
  masonry(-a,-h,a*2,h,wall);
  line([-a-6,-h,-a+20,-h-22,a+30,-h-22,a+6,-h],ink,2.4,'#78727a');
  b(-a-6,-h-5,2*a+12,12,trim,ink,2.4,2);
  b(-a+1,-13,a*2-2,13,putty);
  for(let x=-a+6;x<a-10;x+=19)b(x,-h+8,10,7,trim,ink,1.2);
 }
 function door(x,y,col){
  b(x-21,y-74,42,74,col,ink,2.5);
  b(x-16,y-69,32,46,glass);line([x-15,y-45,x+5,y-68],chalk,2.8);
  e(x+13,y-17,2.7,2.7,gold,ink,1);
  b(x-28,y-3,56,6,putty);
 }
 function crate(x,y,a,label){
  b(x-a/2,y-a*.78,a,a*.78,'#d5944f',ink,2,2);
  b(x-a*.085,y-a*.78,a*.17,a*.78,'#ffd18a',null);
  line([x-a*.45,y-a*.65,x+a*.45,y-a*.65],ink,1.4);
  if(label)txt(label,x,y-a*.32,a*.3,ink,a*.77);
 }
 function rim(x,y,a,col){
  e(x,y,a,a,'#353342',ink,3);
  for(let i=0;i<14;i++)at(x,y,1,()=>{c.rotate(i*Math.PI/7);line([a*.17,-a*.95,-a*.04,-a*.83],'#666372',a*.07)});
  e(x,y,a*.62,a*.62,col,ink,2.5);e(x,y,a*.24,a*.24,chalk,ink,2);
  for(let i=0;i<6;i++)e(x+a*.415*Math.cos(i*1.047),y+a*.415*Math.sin(i*1.047),a*.049,a*.049,ink,null)
 }
 function corn(x,y,k){
  at(x,y,k,()=>{
   line([0,0,-1,-59],pine,3);
   path('M0 -21Q-15 -47 -27 -42Q-10 -38 0 -12M0 -37Q13 -59 25 -49Q11 -49 0 -27','#5eae4b',ink,1.7);
   e(-8,-31,6,12,gold,ink,1.5);line([-10,-23,-9,-37],'#fff092',2);
   line([-7,-65,0,-54,4,-65],wood,2);
  })
 }
 function hay(x,y,a){
  e(x+7,y-a,a+4,a,'#eaa74a',ink,2.3);e(x-4,y-a,a,a,'#f8cd57',ink,2.3);
  for(let j=.3;j<1;j+=.25)e(x-4,y-a,j*a,j*a,null,'#b67637',1.8);
  line([x-a*.84,y-a*.52,x-a*.35,y-a*.34,x+a*.34,y-a*.53],chalk,1.8)
 }
 function parcel(x,y,k){
  at(x,y,k,()=>{
   sh(1,3,77,8);
   b(-50,-33,100,22,red,ink,2,4);line([-50,-17,-79,-53,-87,-53],ink,4);
   for(let p of [-32,32])rim(p,-10,11,metal);
   crate(-24,-34,38,'↑');crate(17,-34,40);crate(-1,-65,34,'↑');
   who(-3,-93,.95,'cat');who(61,3,.8,'dog')
  })
 }
 function daisies(x,y,count){
  for(let j=0;j<count;j++)at(x+16*j,y,r(.63,1.04),()=>{
   line([0,0,1,-59],pine,3);
   path('M0 -25Q-25 -24 -17 -37Q-3 -40 0 -25M0 -36Q25 -37 19 -48Q7 -51 0 -36','#74b742',ink,1.4);
   for(let a=0;a<8;a++)e(Math.cos(a*Math.PI/4)*10,-61+Math.sin(a*Math.PI/4)*10,6,7,gold,ink,1);
   e(0,-61,8,8,'#834432');e(-2,-63,1.8,1.8,putty,null);
  });
 }
 function terrace(){
  b(-154,-42,307,70,'#ead1ac','#ac7c5a',2,11);
  for(let j=-124;j<139;j+=31)line([j,-40,j,26],'#c5a083',1.6);
  line([-150,9,150,9],'#fff4d6',3)
 }
 if('012345'.includes(type))terrace();
 if(type==='0'){
  // Central Bank, Washington St. Eight porch columns and green dogwood sign.
  shell(136,164,putty,brick);
  for(let x of [-118,-48,28,78])pane(x,-130,36,48,false);
  for(let x of [-122,-75,43,86])pane(x,-75,34,52,true);
  door(0,1,pine);
  for(let x of [-128,-98,-68,-38,38,68,98,128]){
   b(x-5,-80,10,80,chalk);b(x-8,-82,16,10,putty);b(x-8,-8,16,9,putty);
  }
  line([-148,-77,-116,-103,108,-103,149,-77],ink,3,pine);
  sign('CENTRAL BANK',0,-98,184,32,pine);
  b(-27,-182,54,58,chalk,ink,2.5,5);e(0,-155,21,21,putty);
  for(let j=0;j<12;j++)at(0,-155,1,()=>{c.rotate(j*Math.PI/6);line([0,-18,0,-16],ink,1.7)});
  line([-8,-159,0,-155,8,-166],ink,3);
  shrub(-119,11,.75);flowers(-104,14,.8);
  who(95,12,1,'guest');who(47,16,.97,'juggle');
  for(let i=0;i<5;i++)e(13+i*6,6-3*i,7,2.7,gold,ink,1);
 }else if(type==='1'){
  // Happy Days, 119 W Washington. Black awning, white brick, big cone.
  shell(113,135,chalk,'#fff2d9');
  line([-124,-136,2,-211,125,-136],ink,3,chalk);
  line([-123,-136,2,-211,124,-136],ink,10);line([-123,-136,2,-211,124,-136],slate,5);
  sign('HAPPY DAYS',0,-151,155,33,'#2f303c',chalk,22);
  pane(-90,-83,109,65,true);door(65,0,red);
  path('M-109 -101H109L118 -77H-117Z',ink);b(-117,-78,235,12,ink,ink,2,4);
  txt('ICE CREAM',0,-85,21,chalk,135);
  who(-37,-36,.79,'chef');b(-99,-37,123,8,chalk);
  line([-124,-10,-148,-80,-98,-80],ink,2.5,'#e99e4f');
  for(let i=0;i<4;i++)line([-142+i*5,-72+13*i,-109-i*4,-76+11*i],chalk,1.7);
  for(let j=0;j<3;j++){const y=-82-20*j;e(-122+(j===2?13:j*2),y,25-j*3,19,pick([chalk,pinks,'#72cfb4']),ink,2.3)}
  e(-103,-144,6,6,red);who(-91,12,1,'dog');e(-68,12,22,7,pinks);e(-71,5,13,9,chalk);
  who(-47,14,1.08,'icecream')
 }else if(type==='2'){
  // Stepped parapet, red and yellow boards at 105 S Jefferson.
  shell(131,137,chalk,'#f2d9b8');
  path('M-133 -136V-155H-90V-178H-54V-194H54V-178H90V-155H133V-136Z','#ce4736',ink,2.7);
  path('M-131 -148H-86V-172H-50V-187H50V-172H86V-148H131',null,gold,4);
  sign('BREADEAUX',-4,-138,190,41,gold,'#7b292d',25);
  for(let x of [-119,35])pane(x,-87,84,64,false);
  door(0,1,red);awning(-137,-111,276,'#dd453b');
  txt('PIZZA',0,-161,16,chalk,83);
  who(-72,8,1.15,'chef');
  for(let i=0;i<6;i++){let x=-39+Math.sin(i*2)*6;b(x,-8-i*8,58,9,i%2?chalk:red,ink,1.5,2)}
  who(-8,-55,1.12,'cat');who(77,13,.9,'bike');
  at(106,-140,.9,()=>{c.rotate(.3);path('M0 35L-29 -19Q0 -37 30 -19Z',gold);path('M-29 -19Q0 -37 30 -19',null,'#be7139',7);for(let [u,v] of [[3,9],[-12,-11],[10,-12]])e(u,v,5,5,red,ink,1)})
 }else if(type==='3'){
  // Other local shopfronts along Washington, Jefferson, White and Laurel.
  const a=([0,4,5,1,2,3,6,4,7,0][q]+order)%8;
  const [label,trim,wall]=[
   ['MILLSTADT PHARMACY',pine,brick],['STUDIO 3','#655688','#efd8b1'],['POST OFFICE',slate,brick],
   ['MILLSTADT FISH STAND','#236e75','#d17958'],['CORNER CUTS',red,putty],['BOLT & CUPP','#955277','#eeb686'],['ART WALK','#236882','#f9c166'],['BLISS FLORAL',teal,'#ffdda4']
  ][a];
  const tall=[0,1,5,6].includes(a);
  shell(133,tall?193:132,chalk,wall);
  if(tall)for(let i=-1;i<2;i++)pane(i*84-23,-171,47,49,i===1);
  door(85,1,trim);pane(-116,-84,152,64,true);
  awning(-125,-100,174,trim);
  sign(label,-2,-111,253,32,trim,chalk,20);
  if(a===2){
   path('M-121 13V-38Q-121 -61 -104 -61H-75Q-51 -61 -51 -38V13Z',blue,ink,2.6);
   b(-114,-45,55,12,ink);b(-103,-53,35,23,chalk);
   line([-103,-53,-85,-40,-68,-53]);who(-42,7,.96,'dog');parcel(27,11,.71);
  }else if(a===3){
   who(-41,-21,.88,'chef');b(-123,-24,166,11,chalk);
   for(let i=0;i<4;i++)who(-103+34*i,12,.9,'cat');
   path('M-105 -40Q-90 -53 -71 -39L-58 -47V-29L-71 -37Q-88 -24 -105 -40Z',teal);e(-97,-40,2,2,ink,null);
  }else if(a===4||a===1){
   b(-138,-82,18,72,chalk,ink,2.5,8);
   for(let i=0;i<5;i++)line([-136,-66+i*11,-122,-75+11*i],i%2?red:blue,5);
   e(-129,-85,12,7,gold);who(-55,12,1.11,'dog');who(-81,13,.9,'dog');who(-26,13,.88,'dog')
  }else if(a===6){
   b(-121,-82,170,81,'#70c1d2',ink,2.4);
   for(let i=0;i<4;i++)path('M-114 -8Q-49 -134 43 -14',null,[pinks,gold,teal,'#e3fff3'][i],21-6*i);
   who(31,8,1,'dancer');for(let j=0;j<4;j++)b(-99+23*j,-12,19,22,colors[j],ink,1.6,3)
  }else{
   b(-117,-21,147,31,wood);flowers(-72,-24,.9);flowers(-14,-24,.85);
   if(a===7)daisies(59,16,5);else who(64,10,1,'wheelchair')
  }
 }else if(type==='4'){
  // MAC Medical. Ten numbered receiving doors, a blue band and west oval.
  shell(150,137,slate,'#e0d4b3');
  for(let j=-144;j<147;j+=10)line([j,-119,j,-75],'#b1a682',1.7);
  b(-149,-91,298,10,'#427da8');
  e(-65,-111,69,26,chalk,slate,2.8);
  txt('MAC',-65,-116,23,slate,91,'italic 900 23px Georgia');txt('MEDICAL',-65,-100,11,slate,85);
  txt('RECEIVING',73,-108,15,slate,108);
  for(let j=0;j<10;j++){
   const x=-142+j*29;
   b(x,-56,24,50,slate,ink,1.8);
   b(x+2,-52,20,j===(q+3)%10?13:40,metal,ink,1.3);
   txt(j+1,x+12,-68,14,ink,19);
   if(j!==(q+3)%10)for(let k=0;k<6;k++)line([x+3,-48+k*6,x+21,-48+k*6],'#687983',1.1);
   b(x,-11,24,7,ink);b(x-3,-19,4,24,gold,ink,1.2);
  }
  who(-130+29*((q+3)%10),-5,.78,'cat');crate(-101,10,38);crate(-63,10,34,'↑');crate(-87,-19,34,'↑');who(122,15,.94,'medic');
 }else if(type==='5'){
  const shop=([2,1,3,0,1,0,1,0,3,2][q]+order)%4;
  const [label,trim,wall]=[['CUSTOM MARBLE','#743f37','#c67852'],['MIKE’S AUTOMOTIVE','#006a99','#e4e6e1'],['SMOTHERS BROS','#925e43','#e3cd9f'],['MOORE ASPHALT','#143d2d','#eae4cf']][shop];
  shell(139,133,chalk,wall);
  if(shop)for(let i=-133;i<139;i+=8)line([i,-128,i,-4],'#8a693338',2);
  line([-142,-131,-39,-166,13,-144,51,-169,147,-133],ink,2.8,trim);
  sign(label,0,-113,235,33,trim,chalk,21);
  const count=shop===0?5:2;
  for(let i=0;i<count;i++){
   const a=195/count,x=i*a-126;
   b(x,-81,a-6,73,'#41495a',ink,2.4);
   for(let k=0;k<(i===1?3:8);k++)b(x+2,-79+8*k,a-10,8,metal,'#637681',1);
   if(i===1)who(x+a/2-4,-7,.76,'dog');
   b(x-5,-28,5,34,gold,ink,1.5,2)
  }
  door(99,0,trim);
  if(!shop){
   for(let j=0;j<3;j++)at(-128+j*27,8,1,()=>{c.rotate(-.17);b(0,-53,43,54,['#e2c8b5','#a2b8c1',chalk][j]);path('M3 -30L15 -38L25 -37L40 -51M16 -37L24 -48M4 -10Q24 -21 29 -10L41 -18',null,'#62586476',1.8)})
   who(-66,-46,.94,'cat')
  }else if(shop===1){
   for(let j=0;j<3;j++)rim(-112+j*31,-7,17,metal);
   rim(-98,-38,16,metal);who(-99,-52,1.02,'duck');who(64,6,1.03,'bike')
  }else{cone(51,11);cone(82,11);parcel(-90,9,.88)}
 }else if(type==='6'){
  const kind=(q+order+1)%4;
  sh(-6,2,132,14);
  if(kind===0||kind===2){
   // Forklift delivering a leaning stack of party supplies.
   const color=kind?gold:'#ffa343';
   b(-108,-110,9,112,slate);b(-98,-92,6,90,metal);
   b(-139,-11,59,6,slate);
   line([-79,-57,-63,-118,4,-118,34,-48],ink,8);
   b(-72,-126,86,9,color);e(-6,-134,7,7,red);
   who(-29,-38,.98,'guest');
   path('M-85 -54H32L49 -43V-14L-83 -12Z',color,ink,3);
   line([-41,-47,-41,-22,2,-22,2,-47],ink,2.1);
   rim(-64,-14,21,metal);rim(29,-14,18,metal);
   for(let j=0;j<3;j++)crate(-117+(j%2)*6,-11-29*j,37,j===1?'↑':'');
   who(-114,-98,1.08,kind?'cat':'duck');
   for(let i=0;i<3;i++)who(65+i*27,12-i*6,.92,kind?'dog':'duck')
  }else{
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)b(-147+j*34,-10-i*14,31,13,'#80523e');
   for(let i=0;i<5;i++)b(-151,-18-i*14,110,6,'#eba968');
   who(-97,-75,1.3,kind===1?'juggle':'dog');
   parcel(46,6,1.15);
  }
 }else if(type==='7'){
  const scene=(order+[0,2,1,2,0,1,2,3,0,3][q])%4;
  if(scene===0){
   // Galvanized farm wind pump and timber trough.
   sh(-14,0,128,14);
   for(let s of [-1,1]){
    line([-25+s*52,0,-25+s*12,-140],ink,8);
    line([-25+s*52,0,-25+s*12,-140],metal,4);
    line([-25+s*46,-12,-25-s*34,-56,-25+s*22,-106],slate,3);
   }
   b(-78,-120,108,9,wood);line([-22,-147,91,-154],ink,6);
   path('M40 -149L94 -176L100 -136Z',red);
   for(let i=0;i<12;i++)at(-25,-152,1,()=>{c.rotate(i*Math.PI/6+.16);line([-3,-10,-10,-74,20,-68,5,-12],ink,1.8,i%3?metal:chalk);line([1,-19,2,-66],blue,1.3)});
   e(-25,-152,13,13,red);e(-25,-152,5,5,gold);
   b(13,-33,103,41,wood,ink,2.2,6);e(65,-31,52,9,'#58cde0');who(61,-31,1.36,'duck');who(80,-24,.73,'duck');
   flowers(-87,12,1.15)
  }else if(scene===1){
   for(let j=0;j<2;j++){
    const x=33+63*j,y=j?-162:-205;
    b(x-38,y,76,-y,metal);e(x,y,38,7,chalk);
    for(let a=y+16;a<-15;a+=16)path('M'+(x-37)+' '+a+'q37 10 74 0',null,'#6c818a',2);
    line([x-43,y,x,y-35,x+43,y],ink,2.4,j?slate:red);
    for(let s of [-1,1])line([x-17+s*6,-1,x-17+s*6,y],ink,2.5);
    for(let h=y+3;h<-9;h+=10)line([x-23,h,x-11,h],ink,1.6)
   }
   at(-44,6,.66,()=>structure('R'));hay(-88,15,27);who(-85,-39,.99,'dog')
  }else if(scene===2){
   for(let i=0;i<3;i++)for(let j=0;j<9;j++)corn(j*32-129+7*(i%2),-100+47*i,r(1,1.38));
   who(-80,-43,1,'cat');who(30,16,1.18,'kite');hay(-47,6,24);who(-41,-37,1.15,'duck')
  }else{
   daisies(-129,-53,16);daisies(-95,-10,14);
   line([-71,-4,-71,-131,-74,-166],wood,8);line([-122,-109,-23,-109],wood,7);
   path('M-86 -117H-59L-25 -122L-22 -98L-51 -99L-43 -65H-97L-92 -101L-119 -98L-122 -119Z',blue);
   e(-73,-134,22,20,'#f2c57e');e(-80,-136,2,2,ink);e(-65,-136,2,2,ink);
   path('M-82 -128Q-74 -120 -63 -128',null,ink,2.3);
   b(-93,-172,42,28,'#e6a235',ink,2,10);e(-72,-149,37,6,gold);
   who(-73,-170,1,'cat');who(23,9,1,'camera')
  }
 }else if(type==='8'){
  // Wagon, orchard tractor, or picnic haystack.
  const mode=(order+[0,2,1,2,0,0,1,2,0,1][q])%3;
  sh(0,5,133,14);
  if(mode===0){
   const color=q%2?'#228065':'#d94935';
   b(-117,-80,154,57,color,ink,3,8);
   b(-87,-136,10,57,'#52525b',ink,2,5);b(-84,-143,17,10,ink,ink,2,3);
   b(-112,-77,22,53,ink);for(let j=0;j<6;j++)line([-111,-69+j*7,-91,-69+j*7],metal,2);
   line([-15,-72,6,-151,89,-151,112,-66],ink,9);
   who(41,-63,1.21,'guest');
   line([2,-159,94,-159,108,-145,-16,-145],ink,2.4,color);
   b(-12,-95,132,53,color,ink,2,14);
   b(-129,-45,31,14,metal);e(-116,-69,8,8,chalk);
   rim(-86,-23,30,gold);rim(63,-50,56,gold);who(-40,-78,.94,'dog');who(117,13,.8,'duck')
  }else if(mode===1){
   b(-121,-42,231,25,'#dc6438',ink,2.5,4);
   for(let x of [-89,72])rim(x,-19,22,metal);
   for(let i=-1;i<=1;i++)hay(i*68-7,-43,33);
   who(-56,-94,1,'dog');who(20,-105,1.17,'duck');who(68,-104,.92,'cat');
   for(let y of [-65,-45])b(-124,y,238,9,'#cd8a51');
   for(let x of [-118,-8,100])b(x,-81,8,60,wood);
   line([112,-27,150,-32],ink,5)
  }else{
   for(let j=0;j<3;j++)for(let i=0;i<=2-j;i++)hay(-74+i*69+j*35,0-59*j,35);
   who(-4,-184,.96,'dog');who(110,9,1.15,'camera');
   who(-98,-52,1.1,'cat');flowers(-80,15,.95)
  }
 }else if(type==='9'){
  const place=['N JEFFERSON ST','CONCORDIA CHURCH RD','FOREST HILL SCHOOL RD','TOWN HALL RD','IMBS STATION RD','MILLSTADT RD','TOWN HALL RD','FOREST HILL SCHOOL RD','CONCORDIA CHURCH RD','MILLSTADT RD'][q];
  for(let s of [-1,1])b(s*83-5,-139,10,141,metal,ink,2.3);
  sign(order?'MILLSTADT':place,0,-118,278,42,pine,chalk,21);
  b(-46,-201,92,69,chalk,ink,3,5);txt('ILLINOIS',0,-188,13,ink,74);txt('163',0,-158,42,ink,79);
  const dir=place.startsWith('FOREST')?-1:1;
  at(0,-82,1,()=>{c.scale(dir,1);path('M-34 -6H7V-14L36 0L7 14V6H-34Z',chalk,ink,2.4)});
  shrub(-110,-6,.94);daisies(55,8,5);
  who(7,14,.97,'bike');who(-59,9,.98,'dog');who(2,-201,.98,'duck');
 }
}

 // The fair travels from the village green to Saeger Road. Its wooden
 // booths and strings of bulbs reappear at the winter carnival.
 function fair(type){
  const snow='#fffcf5',ice='#a6e2ec',frost='#518da5',pine='#237160',navy='#214763',
    orange='#ff883e',plum='#873957',wood='#a75031',cream='#ffe5a9';
  const striped=pick([red,teal,orange,blue,pinks]);
  const pin=(x,y,d=4,f=gold)=>e(x,y,d,d,f,ink,1.6);
  const rail=(a,x=ink,q=5)=>{line(a,ink,q+3);line(a,x,q)};
  const sparkle=(x,y,k,col=gold)=>at(x,y,k,()=>path('M0 -13L3 -4L13 0L3 4L0 13L-3 4L-13 0L-3 -4Z',col,ink,1.6));
  const rim=(x,y,rx,ry,col)=>{e(x,y,rx,ry,null,ink,8);e(x,y,rx,ry,null,col,4)};
  const bulbs=(x,y,count,step=19)=>{for(let j=0;j<count;j++)pin(x+j*step,y,3.7,[chalk,gold,pinks,ice][j%4])};
  function bunting(x,y,len){
   for(let j=0;j<8;j++){
    const dx=x+len*j/8;
    line([dx,y,dx+len/8,y,dx+len/16,y+17],ink,1.6,[red,gold,teal,chalk][j%4]);
   }
  }
  function rosette(x,y,col){
   for(let j=0;j<8;j++)pin(x+Math.cos(j*Math.PI/4)*11,y+Math.sin(j*Math.PI/4)*11,6,col);
   pin(x,y,9,chalk);pin(x,y,4,gold)
  }
  function pennant(x,y,k=1){
   at(x,y,k,()=>{line([0,0,0,-44],ink,3);line([1,-43,43,-31,1,-21],ink,2,striped);pin(0,-45)})
  }
  function lantern(x,y){
   at(x,y,.84,()=>{line([0,0,0,-128],ink,6);b(-7,-9,14,11,ink);b(-13,-127,26,33,gold,ink,2,4);
    line([-16,-126,0,-148,16,-126],ink,2,navy);line([-7,-116,-7,-109],chalk,4);pin(0,-147,4,red)})
  }
  function plank(x,y,a,label,col=red){
   b(x-a/2,y-14,a,28,chalk,ink,2,6);b(x-a/2+4,y-10,a-8,20,null,col,1.7,4);
   txt(label,x,y+1,18,ink,a-16)
  }
  function wheels(){
   for(let d of [-1,1]){pin(76*d,-15,19,ink);pin(76*d,-15,12,chalk);pin(76*d,-15,6,teal)}
  }
  function steam(x,y){
   for(let j=-1;j<=1;j++)at(x+9*j,y-(j===0?7:0),.8,()=>{
    path('M0 0 Q-9 -11 2 -19 T0 -38',null,'#4989a777',6);
    path('M0 0 Q-9 -11 2 -19 T0 -38',null,snow,3)
   })
  }
  sh(4,1,117,14);
  if(type==='g'){ // A gigantic duck leads the parade
   wheels();
   b(-122,-49,244,30,teal,ink,3,8);b(-125,-54,250,11,gold,ink,2,6);
   who(-91,-53,1.12,'dancer');who(95,-52,1.05,'band');
   path('M-71 -108Q-37 -89 -5 -100Q15 -152 49 -117Q85 -84 38 -56Q-56 -41 -71 -108Z',gold,ink,3);
   path('M-49 -91Q-27 -91 -4 -80Q-17 -63 -40 -75',cream);
   pin(31,-125,34,gold);pin(42,-133,5,ink);pin(44,-135,1.8,chalk);
   path('M52 -124Q74 -127 83 -120Q75 -101 50 -113Z',orange);
   path('M-3 -150Q32 -189 56 -147L72 -143L57 -139L-5 -143Z',red);sparkle(25,-154,.8);
   bunting(-115,-48,230);rosette(-101,-31,red);rosette(101,-31,red);who(-58,14,1.35,'duck')
  }else if(type==='h'){ // Carousel with individually bobbing ponies
   e(0,-13,124,20,red);b(-124,-21,248,13,red,ink,2,4);bulbs(-112,-14,13,18.7);
   e(0,-24,124,15,cream);
   b(-12,-145,24,118,teal,ink,2,5);
   for(let i=-1;i<=1;i++){
    const x=i*77;rail([x,-131,x,-26],gold,4);
    at(x,-68+Math.sin(i*1.9+n)*12,.93,()=>{
     path('M-29 1Q-41 -8 -44 9Q-39 4 -34 14L-22 7Z',plum);
     path('M-28 -8Q-12 -16 6 -11L16 -36L19 -47L29 -35L38 -29Q45 -14 23 -20L22 1L36 15L31 21L12 10L-7 9L-24 24L-30 18L-20 6Q-34 3 -28 -8Z',i===1?'#dda173':chalk,ink,2.5);
     path('M3 -11Q0 -37 17 -39L11 -30L14 -21L7 -19Z',plum);
     pin(28,-30,2.5,ink);b(-18,-13,24,16,i?teal:red,ink,2,4);sparkle(-6,-6,.56);
     if(i===0)who(-5,-9,.85,'kid')
    })
   }
   for(let i=0;i<10;i++){const x=i*26-130;line([x,-138,x+26,-138,0,-187],ink,1.4,i%2?chalk:striped)}
   b(-132,-143,264,17,gold,ink,3,4);bulbs(-121,-134,14,18.6);bunting(-125,-126,250);pennant(0,-187,.88)
  }else if(type==='i'){ // Ferris wheel
   const rad=104,cy=-140;
   for(let i=-1;i<=1;i+=2)rail([i*69,-2,0,cy,i*48,-2],teal,9);
   rim(0,cy,rad-25,rad-25,gold);rim(0,cy,rad,rad,red);
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5+n*.1, x=Math.sin(a)*rad,y=cy+Math.cos(a)*rad;
    line([0,cy,x,y],ink,3);
    at(x,y,1,()=>{
     const hue=[red,blue,gold,teal,pinks][j%5];
     line([-15,19,0,0,15,19],ink,3);pin(0,0,4);
     b(-18,8,36,28,ice,ink,2,7);
     path('M-18 20L18 20L14 36L-14 36Z',hue);b(-20,6,40,7,hue,ink,2,4);
     line([-12,17,-8,14],snow,2);pin(0,28,3,chalk)
    })
   }
   pin(0,cy,24,navy);pin(0,cy,18,gold);sparkle(0,cy,1.1,snow);b(-96,-8,192,13,red,ink,2,4);bulbs(-85,-2,10)
  }else if(type==='j'){ // Timber coaster, three linked cars
   const track=x=>-102+49*Math.sin(x*.029-.41);
   for(let j=-4;j<=4;j++){
    const x=j*30,y=track(x);
    if(j<4){line([x,0,x+30,track(x+30),x+30,0,x,y],wood,4)}
    rail([x,1,x,y],cream,5);b(x-8,-8,16,10,ink)
   }
   const points=[];
   for(let x=-120;x<=120;x+=3)points.push(x,track(x));
   const returnTrip='M-120 '+track(-120)+'C-148 -55 -150 -12 -97 -10L100 -10Q138 -10 120 '+track(120);
   path(returnTrip,null,ink,10);path(returnTrip,null,teal,6);
   rail(points,red,12);line(points,chalk,2);
   for(let j=-1;j<2;j++){
    const x=j*35-2;
    at(x,track(x),1,()=>{
     c.rotate(Math.atan(1.421*Math.cos(x*.029-.41)));
     who(0,-3,.74,j===0?'clown':'guest');
     b(-20,-28,40,24,j===0?red:gold,ink,2,5);
     pin(-12,-5,5,navy);pin(12,-5,5,navy);sparkle(0,-17,.62,snow)
    })
   }
   pennant(-34,track(-34)-7);plank(71,-16,120,pick(['WHIRLWIND','LOOP DE LOOP','SKY ROCKET']));
   if(n===59)at(34,-157,.98,()=>{
    c.rotate(.55);
    path('M-93 18Q-64 23 -56 12T-65 4Q-76 17 -35 7',null,navy);
    b(-16,-28,32,28,plum,ink,2,4);b(-16,-12,32,10,gold);
    e(0,0,28,5,plum);sparkle(8,-8,.42,snow)
   })
  }else if(type==='k'){ // Big top
   path('M-116 -4L-104 -113L104 -113L117 -4Z',chalk);
   for(let i=-4;i<=4;i+=2)line([i*24-10,-110,i*24+10,-110,i*27+9,-4,i*27-9,-4],ink,1.4,red);
   path('M-50 -3Q-9 -34 0 -108Q16 -38 50 -3Z',navy);
   for(let j=0;j<10;j++){
    const x=j*26-130,hue=j%2?chalk:red;
    line([x,-110,x+26,-110,0,-199],ink,1.6,hue);e(x+13,-110,13,11,hue)
   }
   pennant(0,-199);plank(0,-109,146,w===4?'BIG TOP':'CLOWN WORLD',teal);
   who(-78,15,1.14,'juggle');who(-7,6,1,'clown');who(79,11,1.02,'dancer');who(105,16,.92,'dog')
  }else if(type==='l'){
   b(-103,-118,206,111,teal,ink,2,7);b(-94,-99,188,62,navy);
   for(let j=-3;j<=3;j++){
    const x=j*25,y=j%2?-71:-49;
    b(x-5,y-15,10,28,cream,ink,1.8,4);
    e(x,y+6,12,5,null,j%2?gold:red,3.5)
   }
   awning(-108,-155,216,striped);plank(0,-118,124,'RING TOSS');
   b(-110,-35,220,31,striped);b(-116,-41,232,8,chalk);
   for(let j=0;j<4;j++)e(-77,-39-j*4,15,5,null,j%2?gold:blue,3);
   e(80,-78,14,6,null,pinks,4);line([98,-78,116,-68],ink,1.9);
   who(99,9,1.1,'kid');who(-25,11,.95,'dog')
  }else if(type==='m'||type==='n'){
   const cocoa=type==='n',special={42:'FRESH PIES',45:'LEMONADE',47:'STRAWBERRIES',56:'POPCORN'}[n];
   const shade=n===45?gold:cocoa?pine:red;
   wheels();rail([-95,-23,-95,-133,95,-133,95,-23],teal,4);
   who(4,-30,1.24,cocoa?'snow':'chef');b(-105,-58,210,34,cocoa?wood:pinks,ink,2,4);b(-109,-64,218,10,chalk);
   awning(-111,-151,222,shade);plank(0,-117,144,cocoa?'HOT COCOA':special||'CANDY CART');
   for(let i of [-74,-45,48,76]){
    if(cocoa){
     rim(i+8,-73,7,6,chalk);b(i-10,-83,20,18,red,ink,2,4);e(i,-83,10,3,wood);pin(i,-83,3,chalk);at(i,-87,.48,()=>steam(0,0))
    }else if(n===42){
     e(i,-70,14,5,wood);e(i,-74,14,8,'#f9b74e');
     for(let d=-5;d<=5;d+=5)line([i+d-2,-77,i+d+1,-72],wood,2);
     at(i,-86,.48,()=>steam(0,0))
    }else if(n===45){
     b(i-10,-90,20,25,gold,ink,2,3);line([i-4,-86,i-4,-79],chalk,3);
     line([i,-81,i+4,-97,i+11,-99],teal,3);
     pin(i-8,-89,7,cream);pin(i-8,-89,4,gold)
    }else if(n===47){
     at(i,-65,1,()=>{
      path('M0 0C-25 -22 -7 -35 0 -27C12 -36 21 -20 0 0Z',red);
      path('M0 -28L-12 -32L-3 -23L0 -19L3 -24L13 -31L4 -29L3 -37Z',pine);
      for(let x of [-6,0,6])line([x,x?-19:-13,x,x?-17:-11],gold,2)
     })
    }else if(n===56){
     line([i-8,-65,i-12,-88,i+12,-88,i+8,-65],ink,2,chalk);
     for(let x of [-6,0,6])line([i+x,-67,i+1.4*x,-87],red,3.5);
     for(let x of [-8,1,8,-3,4])pin(i+x,-98+Math.abs(x),5,x>0?cream:gold)
    }else{
     line([i,-65,i,-88],ink,3);pin(i,-90,12,pick(colors));
     e(i,-90,6,6,null,chalk,2.6);pin(i,-90,2,chalk)
    }
   }
   flags(-89,-31,178,13,cocoa);who(118,6,1,cocoa?'santa':'icecream')
  }else if(type==='o'){
   e(0,-30,132,62,snow,frost,3);e(0,-30,124,54,ice,frost,2);
   for(let j=0;j<12;j++){let x=r(-85,60),y=r(-66,6);line([x,y,x+24,y-6],snow,2.4)}
   path('M-77 -6Q-29 -51 10 -24Q44 8 71 -48',null,snow,3);
   lantern(-118,-14);who(-58,-28,1.03,'dancer');who(42,-51,1,'snow');who(64,-3,1.1,'dancer');who(-9,1,1.14,'duck')
  }else if(type==='p'){
   for(let j=-1;j<=1;j++)at(j*77,Math.abs(j)*9,j===0?1:.68,()=>{
    const hat=j?striped:navy;
    line([-19,-61,-55,-87,-55,-96,-55,-87,-66,-90],wood,5);line([22,-61,57,-84,54,-93,57,-84,68,-89],wood,5);
    for(const [y,d] of [[-37,43],[-85,34],[-126,26]]){e(0,y,d,d,ice);e(4,y-2,d-4,d-4,snow,null)}
    for(const y of [-34,-57,-81])pin(1,y,3.5,ink);
    pin(-9,-130,3,ink);pin(10,-130,3,ink);line([2,-125,29,-121,2,-118],ink,1.3,orange);
    line([-12,-115,0,-110,8,-112],ink,2.3);
    rail([-25,-105,17,-101,24,-76],red,7);
    b(-25,-174,50,26,hat,ink,2,4);b(-32,-151,64,8,hat,ink,2,4);b(-24,-160,48,8,gold)
   });
   who(31,15,.95,'snow');who(119,18,.9,'dog')
  }else if(type==='q'){
   b(-105,-109,210,106,'#c27548',ink,3,6);
   line([-121,-108,0,-185,121,-108],ink,3,'#c27548');
   rail([-119,-102,0,-181,119,-102],chalk,14);
   for(let j=-5;j<=5;j++)pin(j*22,-180+Math.abs(j)*14,5,j%2?red:'#65c891');
   e(0,-130,18,18,ice,chalk,6);line([-17,-130,17,-130,0,-130,0,-147,0,-113],ink,2);
   for(let x of [-74,74])pane(x-19,-77,38,49,true);
   b(-25,-77,50,77,red,ink,2,16);rosette(0,-54,pine);pin(14,-27,4,gold);
   flags(-103,-109,206,21,true);b(-109,-7,218,11,snow,frost,2,7);
   for(let x of [-108,108]){rail([x,-3,x,-87],chalk,8);for(let j=0;j<6;j++)line([x-4,-12-j*13,x+4,-7-j*13],red,4)}
   who(-46,12,.96,'santa');who(-80,12,.9,'cat')
  }else if(type==='r'){
   const brick=(x,y)=>{b(x,y,43,24,ice,frost,2,5);b(x+2,y+2,37,16,snow,null,0,5)};
   for(let j=0;j<4;j++)for(let i=-3;i<=2;i++)brick(i*43+j%2*12,-22-j*24);
   for(let x of [-110,101]){brick(x-21,-116);brick(x-21,-140);pennant(x,-140)}
   for(let x of [-55,0,55])who(x,-82,.95,'snow');
   for(let i=-2;i<=2;i++)brick(i*42-17,-91);
   path('M-32 0V-41Q-3 -89 32 -41V0Z',frost,ink,2);
   who(3,3,1.27,'dog');who(96,3,1.16,'snow');for(let i=0;i<7;i++)pin(-111+i*10,3-10*(i%2),8,snow)
  }else if(type==='s'){
   for(let j of [-1,1])line([j*27,-87,j*70,-47,j*74,-4,j*23,-28],ink,3,red);
   path('M-35 -23C-38 -93 -52 -147 0 -217C51 -153 38 -90 35 -23Z',chalk,ink,3);
   path('M-31 -157Q-20 -195 0 -217Q19 -192 31 -157Z',red);
   pin(0,-109,28,blue);pin(0,-109,22,ice);line([-13,-111,-5,-121,5,-122],chalk,4);
   b(-36,-46,72,15,teal);b(-75,-13,150,16,gold);bulbs(-65,-6,8);
   sparkle(-74,-136,1);sparkle(62,-191,.86);who(96,4,1.09,'astronaut');who(-81,16,1,'kite')
  }else if(type==='t'){
   tree(0,0,1.15,true);
   for(let j=0;j<3;j++)flags(-39-13*j,-149+j*46,78+26*j,18,true);
   sparkle(0,-237,2.2);
   for(let j=-2;j<=2;j++){
    const x=j*43,h=r(26,46);
    b(x-18,-h,36,h,pick([red,teal,pinks,blue]),ink,2,3);line([x,-h,x,-1],gold,5);line([x-16,-h+8,x+16,-h+8],gold,4)
   }
   who(-49,-31,.92,'cat');who(111,11,1,'snow')
  }else if(type==='u'){
   const lane=pick([teal,blue,red]);rail([-128,-24,120,-24],gold,5);
   for(let j=0;j<5;j++){const x=j*48-96;who(x,-22,1.15,j===0?'dog':'kid');e(x,-12,18,23,j%2?lane:gold,ink,2);line([x-12,-18,x+10,-11,x-10,-5],chalk,2)}
   pennant(-124,-26);pennant(124,-26);who(5,19,.86,'duck')
  }else if(type==='v'){
   path('M-31 -76C-159 -214 -58 -265 0 -265C76 -265 146 -198 31 -76Z',striped,ink,3);
   path('M-21 -76C-104 -199 -48 -265 0 -265C57 -265 96 -191 21 -76Z',chalk);
   path('M-9 -76Q-47 -240 0 -265Q46 -235 9 -76Z',gold);
   rail([-28,-76,-20,-14,20,-14,28,-76],wood,2);
   who(1,-9,.97,'guest');b(-28,-31,56,31,wood,ink,2,5);b(-33,-35,66,7,cream);
   bunting(-59,-154,118);plank(0,-180,119,'MILLSTADT');
   who(-66,11,.92,'balloon');who(82,4,.93,'camera')
  }else if(type==='w'){
   rail([-109,-4,-13,-4,3,-11],wood,6);
   b(-100,-23,87,13,red);b(-93,-16,7,12,wood);b(-24,-16,7,12,wood);
   who(-66,-23,.93,'snow');who(-36,-21,.96,'cat');
   line([-12,-19,107,-26],ink,2.3);
   for(let j=0;j<3;j++)who(20+j*43,5-7*(j%2),1.21,'dog');
   for(let j=0;j<3;j++)line([j*45-120,9,j*45-86,9],frost,2.4)
  }else if(type==='x'){
   for(let x of [-113,113]){
    rail([x,-2,x,-131],snow,9);pin(x,-133,9,gold);
    for(let j=0;j<7;j++)line([x-5,-12-j*17,x+5,-8-j*17],red,6)
   }
   flags(-113,-131,226,20,true);flags(-113,-112,226,27,true);
   const event=['MAIN STREET','PIE JUDGING','ROCKET PARK','DUCK DASH','LEMONADE LANE','BEST IN SHOW','BERRY FAIR','BALLOON BRIGADE','BRASS BAND','GRAND FINALE'][n-41];
   plank(0,-143,201,w===6?'WEST LAUREL':w===5?'SAEGER ROAD':event,teal);
   who(-72,2,.96,w===6?'santa':'fire');who(0,-7,1.1,story);who(66,9,.98,'camera')
  }else if(type==='y'){
   for(let i=-2;i<=2;i++)who(i*52,-7+17*Math.cos(i*2),1.12,i?'band':'dancer');
   for(let i=0;i<26;i++)at(r(-130,126),r(-139,-86),1,()=>{c.rotate(r(-1,1));b(0,0,5,11,pick(colors),ink,1)});
   who(-25,23,1.15,'dog')
  }else if(type==='z'){
   // Carved ice duck, complete with an ice crown and a plinth of blue blocks.
   b(-92,-32,184,34,ice,frost,3,8);b(-84,-26,168,17,snow,null,0,6);
   line([-80,-101,-37,-93,3,-105,-6,-137,20,-169,59,-166,70,-137,102,-129,80,-113,62,-113,70,-76,40,-34,-34,-34,-65,-54],frost,3,ice);
   line([-58,-86,-39,-58,15,-60,-14,-83],snow,3,'#72bdde');
   line([5,-113,39,-86,32,-46,58,-77,51,-117,76,-123],snow,3);
   line([16,-167,6,-194,32,-184,47,-203,58,-182,77,-194,62,-164],frost,2,snow);
   pin(46,-145,5,navy);sparkle(-64,-105,1.3,snow);sparkle(73,-102,.85,snow);
   who(-99,14,1.07,'snow');who(26,15,1.3,'duck');who(90,7,.86,'camera')
  }
 }

 function special(type){
  function beacon(x,y){at(x,y,1,()=>{b(-10,-10,20,10,ink);b(-7,-22,14,13,gold,ink,2,[6,6,1,1]);line([-14,-20,-23,-25],gold,4);line([13,-21,20,-29],gold,4);line([-1,-29,0,-38],gold,4)})}
  function floodlight(x,y,k=1){
   at(x,y,k,()=>{line([-25,0,0,-65,23,0],ink,6);b(-4,-152,8,147,'#a2a7b8');b(-33,-180,66,39,'#4c5055',ink,3,6);
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)e(i*19,-168+16*j,7,6,chalk,'#ffb145',2);
    if(night)line([-30,-140,28,-140,100,5,-100,5],null,0,'#fff7a426');
   })
  }
  function utility(label,details){
   sh(0,0,142,21);
   for(const x of [-100,100]){b(x-7,-125,14,125,'#c4d3d5');e(x,0,17,5,ink)}
   line([-137,-113,-95,-154,86,-154,134,-113],ink,3,blue);
   for(let a=-90;a<=90;a+=30)line([a,-149,a*1.31,-116],'#29456b',3);
   b(-136,-117,272,37,teal,ink,3,5);
   txt(label,0,-99,25,chalk,246);beacon(99,-119);
   b(-92,-47,184,46,'#d5dfd8');b(-100,-51,200,12,'#46638a');
   txt(details,0,-22,20,'#214675',166);
   who(-59,-49,.91,'medic');who(42,-44,.92,'fire');cone(-126,16);cone(125,10)
  }
  if(type==='Z'){
   utility('WEATHER TEAM','WIND CHECK');
   b(-101,-236,7,151,chalk);e(-98,-237,8,8,gold);
   for(let i=0;i<5;i++){const a=-97+22*i,y=-216+i*4,h=18-2*i;line([a,y-h,a+22,y-h+6,a+22,y+h+2,a,y+h],ink,1.5,i%2?chalk:red)}
   for(let j=0;j<3;j++)line([46,-218+15*j,118-j*19,-218+15*j],chalk,3)
  }else if(type==='Y'){
   sh(0,0,144,22);path('M-4 -13Q42 17 114 0Q166 -13 103 -28L50 -21Q55 -42 122 -50',null,ink,14);path('M-4 -13Q42 17 114 0Q166 -13 103 -28L50 -21Q55 -42 122 -50',null,gold,9);
   b(-64,-74,113,66,red,ink,3,9);b(-42,-88,72,14,'#a7282d');e(-22,-42,25,25,chalk);line([-22,-42,-8,-55],ink,4);b(15,-61,26,29,ink);beacon(-31,-88);
   for(let i of [-47,31])e(i,-10,15,15,ink);
   who(-101,-3,1.15,'hose');who(87,15,.87,'duck')
  }else if(type===':'){
   sh(0,0,136,17);
   for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
    const x=-127+52*i+j*26,y=-20-j*22;b(x,y,54,26,'#d1a977',ink,1.6,11);
    line([x+7,y+8,x+39,y+5],'#ffe1a4',4);line([x+6,y+16,x+11,y+21],'#996b52',2)
   }who(78,-25,1,'dog');who(-85,-45,1.05,'fire');who(101,28,.9,'umbrella')
  }else if(type==='~'){
   e(0,-23,139,62,'#75bfd1','#47809e',2);e(0,-23,113,46,null,'#aee5de',3);
   for(let i=0;i<4;i++){
    const x=-105+61*i,h=-22+Math.sin(9*i)*21;
    line([x-25,h,x+23,h,x+15,h+14,x-14,h+14],ink,2,pick(colors));line([x-5,h-35,x-5,h,x+18,h],ink,1.5,chalk);line([x-5,h-35,x-5,h,x-21,h],ink,1.5,pick(colors));
   }
   who(113,12,.82,'duck');who(-80,28,1,'umbrella')
  }else if(type==='='){
   water(false);
   for(let j=-8;j<=8;j++){const y=Math.abs(j)*3;b(j*18-9,y-48,18,38,'#cea072');if(j%4===0)b(j*18-5,y-67,9,74,'#945937')}
   line([-144,-46,0,-68,144,-46],'#694331',6);who(-35,-29,.92,'camera');who(51,-24,.95,'dog')
  }else if(type==='J'){
   for(let x of [-112,112])b(x,-128,9,128,'#814331');
   line([-147,-111,-52,-178,83,-178,153,-111],ink,3,'#9f4136');
   for(let i=0;i<12;i++)line([-129+i*24,-114,-52+i*12,-172],'#c9734f',4);
   b(-88,-151,176,26,'#55372d',ink,2,3);txt(n===74?'GOODING SHELTER':'MILLSTADT',0,-137,18,chalk,160);
   flags(-119,-110,241,21);picnic();who(86,17,1,'chef')
  }else if(type==='?'){
   sh(0,0,130,19);b(-104,-82,203,75,gold,ink,3,9);
   for(let j=0;j<8;j++)b(-84+j*9,-66,5,31,'#373746');
   b(4,-69,81,37,ink);txt('POWER',44,-50,22,chalk,72);
   b(-121,-22,236,19,'#7d8592');for(let i of [-66,47]){e(i,-6,20,20,ink);e(i,-6,11,11,chalk)}
   floodlight(116,12,.9);beacon(-80,-82);who(-116,4,1,'fire')
  }else if(type==='O'){
   for(let x of [-100,100])b(x,-154,12,140,'#956141');
   b(-140,-192,280,156,'#192636',ink,4,6);b(-127,-181,254,134,'#31557c',chalk,4,3);
   e(46,-121,39,39,'#ffebb5',null);for(let i=0;i<31;i++)e(r(-118,116),r(-175,-65),2,2,chalk,null);
   who(-48,-64,1.39,'astronaut');who(12,-59,1.15,'dog');
   flags(-132,-219,264,24,true);
   for(let i=0;i<6;i++){const x=i*42-107;who(x,13,.82,'kid');b(x-19,-6,36,24,pick(colors),ink,2,6)}
  }else if(type==='^'){
   for(let i of [-1,1]){b(132*i,-159,6,159,'#733f37');e(132*i+3,-162,8,9,gold)}
   flags(-130,-159,265,25,true);
   for(let j=0;j<5;j++){
    const x=j*50-100,y=-132+Math.sin(j*1.6)*20+j*7;line([x,-144,x,y+18],ink,1.8);e(x,y+20,18,24,pick([gold,red,pinks]),ink,2);
    e(x,y+20,11,23,'#ffe89b',null);b(x-9,y-7,18,6,ink);b(x-10,y+42,20,6,ink);line([x,y+48,x,y+65],red,4)
   }
   who(54,5,.95,'balloon');who(-32,15,1.03,'kid')
  }else if(type==='!'){
   for(let x of [-127,127]){b(x-8,-129,16,129,'#9bb2bd');for(let j=0;j<5;j++)line([x-8,-125+j*24,x+8,-101+j*24,x-8,-101+j*24,x+8,-125+j*24]);cone(x,14)}
   b(-149,-174,298,49,ink,ink,2,7);
   for(let j=0;j<20;j++)for(let y of [-169,-130])e(j*15-142,y,3,3,j%2?chalk:gold,null);
   txt(night?'MILLSTADT  AFTER  DARK':rain?'STORM  TEAM':'WELCOME  CREWS',0,-149,27,chalk,263);
   flags(-133,-123,266,23)
  }else if(type==='>'){
   floodlight(-100,0);floodlight(100,0);
   if(n===85&&firstSign('scoreboard')){
    b(-84,-198,168,59,'#17494a',ink,3,4);
    txt('TUFFY FIELD',0,-182,20,chalk,158);
    txt('HOME   3      GUEST   9',0,-157,16,gold,151)
   }
   for(let j=0;j<3;j++){const y=-82+j*38;b(-117,y,234,42,'#b9b2a7');b(-123,y-3,246,9,chalk);for(let i=0;i<6;i++)who(i*38-95,y,.9,pick(['guest','guest','kid','band','camera']))}
   flags(-111,-150,222,16,true)
  }else if(type==='+')utility('MUTUAL AID','CHECK-IN');
  else if(type==='&'){
   e(0,-37,143,68,'#616876',chalk,5);e(0,-37,121,54,null,gold,4);
   txt('H',0,-39,99,chalk,94);for(let i of [-1,1])beacon(i*112,16);who(-81,-31,1,'medic')
  }
 }
 function weather(){
  if(rain){
   if(n===80)for(let i=0;i<6;i++){
    c.beginPath();c.arc(1902,362,350-i*17,Math.PI,Math.PI*2);c.strokeStyle=[red,'#ff9933',gold,'#7ecc70','#68cfd2','#6d81be'][i];c.lineWidth=18;c.stroke()
   }
   for(let j=0;j<115;j++){
    const x=r(0,W),y=r(209,H);e(x,y,r(18,63),r(4,12),'#acdbe492',null);line([x-16,y+2,x+18,y+2],chalk,1.4)
   }
  }
  if(night)for(let j=0;j<14;j++){
   const x=r(0,W),y=r(25,164),color=pick([gold,'#99ebed',pinks,chalk]);
   for(let i=0;i<12;i++){let a=i*Math.PI/6,k=r(20,62);line([x+Math.sin(a)*13,y+Math.cos(a)*13,x+Math.sin(a)*k,y+Math.cos(a)*k],color,2);e(x+Math.sin(a)*(k+10),y+Math.cos(a)*(k+10),2,2,color,null)}
  }
 }

 const signboards=new Set();
 function firstSign(name){
  if(signboards.has(name))return false;
  signboards.add(name);
  return true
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
  }else if(type==='U'||type==='L'){
   water(type==='U');
   if(type==='L'&&[73,83,93].includes(n)&&firstSign('lake')){
    for(let x of [-74,74])b(x-3,-117,6,45,'#a96b42');
    b(-87,-127,174,36,'#215862',ink,2.5,5);txt('LAKE AUDREY',0,-107,22,chalk,154);
    who(-58,-127,.92,'duck',n);
    e(57,-41,27,6,chalk);e(57,-45,25,7,red);
    who(57,-44,.85,'dog',n);e(57,-39,23,3,red,null)
   }
  }
  else if(type==='M'||type==='I'||type==='K')tent(type==='M'?pick(['LEMONADE','HOT DOGS','PIE WALK','PANCAKES','POPCORN','BBQ']):type==='I'?(n%2&&firstSign('sundae')?'HAPPY DAYS':'ICE CREAM'):pick(['JUNIOR EMS','HELMET FIT','STICKERS','PUP PATROL']),pick(colors),type!=='K');
  else if(type==='X')picnic();
  else if(type==='N')stage();
  else if(type==='W')tower();
  else if(w>=1&&w<=3&&/[0-9]/.test(type))town(type);
  else if(w>=4&&w<=6&&/[g-z]/.test(type))fair(type);
  else if(w>=7&&'ZY:~=J?O^!>+&'.includes(type))special(type);
  else if('HSBRQ'.includes(type))structure(type,pick(['BAKERY','MARKET','BARBER','BOOKS','FLOWERS','COFFEE']));
 }
 const crowd=['kid','guest','guest','dog','medic','fire','balloon','wheelchair','kid','camera','icecream','bike','guest',story,story];
// Normalized [left, top, right, bottom] of the recognizable detail on each sprite.
// Keep the cab visible too on the yellow Millstadt variants, which share side art.
const rigCues = {
 'r-millstadt':   [.14,.11,.38,.46],
 'r-f550':       [.625,.40,.81,.55], // F550 badge just in front of the door
 'r-transit':    [.65,.46,.84,.62], // 3925
 'r-reserve':    [.59,.43,.78,.61], // 3926
 'r-braun':      [.19,.13,.46,.56],
 'r-green':      [.58,.37,.77,.58],
 'r-columbia':   [.17,.09,.46,.45],
 'r-dupo':       [.095,.075,.41,.57],
 'r-mascoutah':  [.11,.13,.39,.43],
 'r-monroe':     [.09,.18,.38,.45],
 'r-ofallon':    [.15,.12,.415,.45],
 'r-abbott':     [.22,.12,.47,.48],
 'r-medstar':    [.09,.10,.39,.49],
 'r-mehlville':  [.12,.05,.39,.41],
 'r-highland':   [.175,.15,.43,.52],
 'r-granite':    [.10,.12,.34,.57],
 'r-creve':      [.16,.13,.45,.42],
 'r-fenton':     [.12,.09,.38,.43],
 'r-collinsville':[.08,.10,.38,.47],
 'r-edwardsville':[.065,.14,.37,.40],
 'r-university': [.15,.18,.40,.46],
 'r-stcharles':  [.04,.14,.26,.605],
 'r-metrowest':  [.20,.06,.46,.45],
 'r-westcounty': [.145,.13,.445,.48],
 'r-gerald':     [.17,.09,.38,.51],
 'r-medic10':    [.34,.40,.52,.75], // 10 with thin red trim
 'r-childrens':  [.13,.03,.36,.54],
 'r-frontenac':  [.12,.065,.455,.32],
 'r-blackjack':  [.16,.10,.46,.41],
 'r-francois':   [.18,.13,.43,.51],
 'r-robertson':  [.12,.10,.40,.42],
 'r-troy':       [.12,.09,.36,.44],
 'r-alton':      [.125,.11,.38,.47],
 'r-christian':  [.21,.10,.46,.48],
 'r-cardinal':   [.13,.21,.43,.58],
 'r-medic9':     [.03,.36,.22,.59],
 'r-medic2':     [.34,.43,.53,.75],
 'sccad-medic':  [.49,.08,.77,.38],
 'sccad-ambubus':[.37,.29,.71,.53],
 'd-m3935':      [.62,.24,.84,.51],
 'd-m3925':      [.25,.53,.47,.71],
 'd-m3926':      [.26,.63,.45,.79],
 'd-f550':       [.039,.635,.22,.735],
 'd-ram':        [.039,.635,.22,.735],
 'd-mv':         [.039,.635,.22,.735],
 'd-durastar':   [.039,.635,.22,.735],
 'd-teslamedic': [.02,.62,.22,.77],
 'd-teslamd':    [.025,.605,.22,.75],
 'd-arch':       [.275,.46,.48,.74],
 'd-air':        [.33,.47,.56,.74],
 'd-training':   [.65,.28,.90,.57],
 'd-support':    [.40,.32,.67,.66]
};

 // Little incidents in the lanes. Local dice keep extra spectators from
 // moving any of the landmarks or vehicles on the spread.
 function bustle(x,y,kind,seed){
  const dice=rand(Math.imul(seed,11317)^Math.imul(kind+1,75311)^n),one=a=>a[Math.floor(dice()*a.length)];
  const hue=one(colors),trim=one([teal,red,blue,pinks]),brown='#a95931',cream='#ffdfa1',water='#78d4e5',snow='#fffff5';
  const visitor=one([story,story,'camera','wheelchair','guest','guest','kid','medic']);
  const guide=one([['fire','medic'],['guest','bike'],['camera','dog'],['fire','medic'],['dancer','band'],['clown','astronaut'],['snow','santa'],['umbrella','fire'],['band','dancer'],['fire','medic']][w]);
  const kid=snowy?'snow':one(['kid','kid','skater','icecream']);
  function actor(u,v,role,k=1,left=u>0){
   let s=(dice()*1e7)|0;
   // Match the direction bit in Folks so the dog looks at the sandwich.
   if(Boolean(Math.imul(s^0x3851,2654435761)&1024)!==left)s^=1024;
   who(u,v,k,role,s)
  }
  const dot=(u,v,r,f,s=ink,t=1.45)=>e(u,v,r,r,f,s,t);
  const rod=(points,f,d=4)=>{line(points,ink,d+2.6);line(points,f,d)};
  const glint=(u,v,k=1)=>at(u,v,k,()=>path('M0 -8L2 -2L7 0L2 2L0 8L-2 2L-7 0L-2 -2Z',snow,ink,1));
  const ray=(u,v,k=1)=>at(u,v,k,()=>path('M-9 1L-15 -4M-5 -5L-8 -13M1 -6L4 -12',null,night?gold:ink,2));
  const splash=(u,v,k=1)=>at(u,v,k,()=>{
   path('M-49 -4Q-44 -11 -20 -8Q-6 -17 9 -9Q28 -14 28 -8Q57 -9 45 -1Q26 5 4 2Q-24 9 -29 3Q-56 4 -49 -4Z',snowy?'#c8edf4':water,blue,1.5);
   path('M-33 -3H-18M12 0H29M27 -5H34',null,snow,2)
  });
  const ball=(u,v,k=1)=>at(u,v,k,()=>{
   dot(0,0,18,chalk);path('M-18 0Q-16 -15 0 -18Q-8 -7 1 0Q-8 -3 -18 0',hue,ink,1.2);
   path('M1 0Q5 -9 16 -8Q19 -2 17 6Q9 -1 1 0M1 0Q5 13 -1 18Q-10 17 -14 11Q-5 10 1 0',red,ink,1);
   dot(1,0,3,gold);e(-8,-9,4,2,snow,null)
  });
  function cart(u,v,k,col){
   at(u,v,k,()=>{
    sh(2,-2,42,5);
    for(const a of [-24,24]){dot(a,-9,9,ink);dot(a,-9,5,chalk);dot(a,-9,2,trim)}
    b(-39,-30,78,17,col,ink,2,5);b(-41,-32,82,6,cream,ink,1.5,3);
    for(let a=-29;a<=29;a+=14)dot(a,-20,2.7,night?gold:chalk)
   })
  }
  function pennant(u,v,k=1){
   at(u,v,k,()=>{rod([0,0,0,-50],cream,2.6);path('M1 -51Q-12 -57 -26 -48L-20 -42L-25 -36Q-13 -42 1 -35Z',hue);dot(-11,-45,4,gold)})
  }
  at(x,y,.91+dice()*.11,()=>{
   if(dice()<.5)c.scale(-1,1);
   if(night||rain||snowy){
    if(night){e(0,-26,76,45,'#ffc14b1c',null);glint(-59,-68,.8);glint(46,-58,.65)}
    else if(rain)splash(one([-28,23]),1,.86);
    else for(let j=0;j<5;j++)e(j*28-54,dice()*9-4,14,4,snow,'#9ec9d6',1)
   }
   switch(kind){
    case 0: // A picnic thief
     actor(-52,-9,'chef');actor(-20,2,kid);actor(44,-5,'dog',1.28,true);
     at(22,-25,.9,()=>{c.rotate(-.28);b(-19,-6,38,14,cream,ink,1.7,7);rod([-21,0,21,0],brown,6);path('M-15 1L-10 -2L-4 1L1 -2L7 1L13 -1',null,gold,2)});
     ray(-25,-63);path('M53 -39L64 -44M56 -35L72 -37',null,ink,1.5);actor(4,6,'duck',.85,false);break;
    case 1: // Washing day, one sock short
     for(let u of [-55,55])rod([u,-2,u,-75],cream,4);
     path('M-55 -72Q0 -53 55 -72',null,ink,2);
     for(let i=-2;i<=2;i++)at(i*19,-62-i*i*1.3,.95,()=>{
      c.rotate(i*-.09);
      if(i%2)path('M-5 0H6V15L11 18Q16 27 1 25L-4 21Z',i>0?chalk:gold);
      else path('M-5 0H4L12 6L8 13L6 10V24H-7V10L-10 13L-14 7Z',i?hue:trim);
      line([-2,-3,-1,4],brown,3.5)
     });
     actor(-55,3,visitor,.87);actor(-13,-1,'cat');actor(37,4,'dog',1.13,true);
     path('M23 -19L26 -13L15 -3L2 -4Q-5 -11 9 -10Z',gold);break;
    case 2: // The bubble chase
     actor(-52,-1,snowy?'snow':'kid',1.1);actor(52,2,'dancer',.96);actor(16,2,'dog');
     line([-38,-29,-29,-47],ink,2);dot(-28,-48,6,null,teal,2.6);
     for(let i=0;i<11;i++){
      const u=i*7-20,v=-38-dice()*45,d=3+dice()*8;
      dot(u,v,d,'#bef8ff99',blue,1.2);e(u-d*.32,v-d*.4,d*.38,1.55,snow,null);dot(u+d*.43,v+d*.44,1.4,pinks,null)
     }
     b(-32,-13,12,13,hue,ink,1.4,3);glint(5,-70);break;
    case 3: // Crossing guard and the very slow parade
     for(let j=-2;j<=2;j++)line([j*20-9,-13,j*20+4,-13,j*20+12,2,j*20-1,2],null,0,'#fffae0c0');
     actor(-55,-9,guide,.94);rod([-39,-28,-39,-70],chalk,2.3);
     line([-39,-87,-22,-70,-39,-53,-56,-70],ink,2,gold);actor(-39,-63,'duck',.6,false);
     for(let j=0;j<4;j++)actor(-25+j*28,j%2?2:-8,'duck',.76+j*.12,false);
     actor(27,-26,visitor,.84);break;
    case 4: // A dog tests the hose
     splash(24,0,1.15);actor(42,-7,rain?'umbrella':kid,.91);actor(-32,-2,'hose',1.04);
     actor(23,5,'dog',1.12,true);
     for(let i=0;i<7;i++)e(6+dice()*38,-25-dice()*20,2,3,water,blue,1);
     for(let j=0;j<3;j++)e(-51,-4-j*3,20,5,null,gold,2);break;
    case 5: // Pups on wheels
     actor(-61,-3,'skater');actor(42,-35,'bike',.88);actor(-26,-22,guide,.91);
     for(let j=0;j<2;j++)at(j*55-14,3-j*6,.97,()=>{
      actor(0,-10,j?'cat':'dog',1.03,false);
      for(let a of [-12,12])dot(a,-4,4,ink);
      path('M-24 -12Q-17 -9 -6 -10L17 -10L26 -14Q26 -4 15 -5H-17Z',j?trim:gold);
      line([-32,-8,-24,-8],ink,1.4)
     });break;
    case 6: // The neighborhood pet of honor
     actor(-58,2,snowy?'santa':'band',.96);actor(59,0,visitor,.87);
     b(-28,-70,56,45,trim,ink,2,10);
     for(let j=-2;j<=2;j++)dot(j*13,-72-Math.cos(j)*7,6,j%2?hue:gold);
     b(-35,-43,70,13,red,ink,2,6);actor(0,-37,one(['dog','cat','duck']),1.04);
     path('M-16 -66L-18 -81L-8 -74L0 -86L9 -74L17 -81L15 -66Z',gold);dot(0,-73,3,red);
     cart(0,2,1,hue);glint(29,-76);break;
    case 7: // A leaping fish
     splash(-4,-3);actor(-52,-3,'camera');actor(54,0,visitor,.91);
     path('M-24 -13Q-40 -53 -13 -66M12 -59Q39 -49 25 -12',null,water,3);
     at(0,-55,1,()=>{
      c.rotate(-.53);
      path('M-15 0L-31 -10L-28 1L-31 11L-15 4Q5 18 22 0Q5 -15 -15 0Z','#fa8a39');
      path('M-8 -4L-7 -14L5 -8M0 0L-7 6L-10 0',gold);dot(10,-2,3,ink)
     });
     for(let i=0;i<6;i++)dot(33*dice()-15,-7-dice()*24,2.5,water,blue,1);
     actor(8,5,'cat',1.04);ray(-33,-54,.9);break;
    case 8: // The wobbly wedding cake
     actor(-55,-4,'chef');actor(48,1,kid,1.14);cart(-5,3,.94,hue);
     at(-4,-26,1,()=>{
      c.rotate(.11);
      for(let i=0;i<3;i++){
       const a=27-i*6;b(-a,-18,a*2,18,i%2?cream:pinks,ink,2,4);
       for(let j=-a+4;j<a;j+=8)e(j,-16,4.8,5,chalk,ink,1);
       c.translate(2,-17);c.rotate(.12)
      }
      actor(0,0,'duck',.8)
     });
     ray(30,-76,.8);actor(-43,5,'cat',.8);break;
    case 9: // A gust whisks away three hats
     actor(-58,-4,guide,.86);actor(-17,-1,'dancer',.92);actor(44,2,kid);
     path('M-41 -56C-3 -93 10 -42 44 -68Q57 -81 45 -84Q33 -83 41 -76',null,chalk,2.8);
     for(let j=-1;j<=1;j++)at(j*39+6,j===0?-82:-56,.92,()=>{
      c.rotate(j*.64+.2);
      e(0,0,17,5,cream);b(-11,-13,22,13,j?trim:gold,ink,1.6,5);line([-10,-4,10,-4],ink,3)
     });
     actor(9,4,'dog');break;
    case 10: // A spill at the farm stand
     actor(-47,-12,visitor,.93);actor(-12,-20,'chef',.94);actor(54,-3,kid,1.08);
     for(let j=0;j<2;j++)at(j*46-44,-2,1,()=>{
      c.rotate(j?.33:0);b(-22,-27,44,27,cream);
      for(let i=0;i<7;i++){const u=i*6-18,v=-26-(i%2)*5;dot(u,v,6,j?red:'#95ca41');line([u,v-5,u+3,v-10],ink,1.3)}
      for(let v of [-22,-11])b(-24,v,48,9,'#cd7d44',ink,1.5)
     });
     for(let j=0;j<6;j++)dot(20+j*9,dice()*9-3,5,j%2?red:gold);actor(-4,7,'duck');break;
    case 11: // The neighborhood express
     actor(-48,-10,snowy?'snow':'kid',1.1);actor(2,-13,'dog',1.17);actor(39,-13,'cat',.94);
     rod([-60,-8,62,-8],brown,3);
     for(let i=-1;i<=1;i++)cart(i*51,3,.59,i?hue:teal);
     b(52,-39,24,26,red,ink,2,4);b(57,-60,13,25,ink);b(53,-62,22,9,gold,ink,2,3);
     for(let i=0;i<5;i++)dot(59-i*11,-74-Math.sin(i)*8,4+i,night?cream:snow);
     pennant(-73,-12,.61);break;
    case 12: // Cardboard spacewalk
     actor(-57,2,one(['astronaut','camera','kid']),.92);actor(58,-3,'astronaut',.96);
     for(let i of [-1,1])at(i*19,i*4,i===1?1.05:.86,()=>{
      rod([-10,-16,-10,-5,-15,-5],ink,5);rod([10,-16,10,-5,15,-5],ink,5);
      rod([i*13,-32,i*23,-25,i*29,-41],cream,5);dot(i*29,-42,5,hue);
      b(-14,-40,28,27,cream,ink,1.8,3);b(-17,-63,34,25,i===1?hue:trim,ink,2,4);
      for(let u of [-7,7]){dot(u,-53,5,chalk);dot(u+1,-52,2,ink)}
      line([-5,-44,6,-44],ink,2);line([0,-63,i*6,-75],ink,1.8);dot(i*6,-75,4,red);
      b(-10,-33,21,8,teal);dot(-6,-29,2,gold);dot(4,-29,2,red)
     });break;
    case 13: // Marching band with a feathered drummer
     actor(-49,-8,'band',.96);actor(52,0,'band',1);actor(-10,-31,'dancer',1.01);
     b(-26,-35,52,31,hue,ink,2,5);e(0,-35,26,8,chalk);e(0,-5,26,5,gold);
     for(let i=-2;i<2;i++)line([i*12,-29,i*12+6,-10,i*12+12,-29],chalk,2);
     actor(8,-35,'duck');rod([-26,-50,-14,-36],cream,2);dot(-26,-50,4,red);
     actor(22,6,'dog',.97);break;
    case 14: // Tallest block tower on the block
     actor(-53,-3,kid,1.21);actor(53,-6,visitor);actor(-30,-24,'cat');
     for(let j=0;j<5;j++)at(Math.sin(j)*5,-1-j*16,1,()=>{
      c.rotate(j===4?.32:j*.035);
      b(-18,-16,36,16,[trim,gold,hue,cream,red][j],ink,1.7,2);
      for(let i of [-10,10])b(i-3,-13,7,7,chalk,ink,1.2,1)
     });
     actor(8,-79,'duck',.84);ray(31,-58,.78);ball(23,-6,.62);break;
    case 15: // A cat sprouts in the flower garden
     actor(-68,-1,guide,.93);actor(65,-5,visitor,.98);
     for(let i=-1;i<=1;i++)at(i*35,Math.cos(i*2)*6,.9,()=>{
      if(i===0)actor(0,-16,'cat',1.13);
      else for(let j=-1;j<=1;j++){
       const u=j*13,v=-52-Math.cos(j*2)*9;
       line([0,-11,u,v],ink,3);line([0,-24,u,v],teal,2);
       for(let a=0;a<6;a++)dot(u+Math.sin(a*1.05)*6,v+Math.cos(a*1.05)*6,4,snowy?snow:j?hue:gold,ink,1);
       dot(u,v,4,brown)
      }
      line([-15,-18,15,-18,11,0,-11,0],ink,1.8,'#d57e47');b(-17,-22,34,7,cream,ink,1.7,2)
     });break;
    case 16: // The neighborhood tug-of-war
     actor(-53,-15,visitor);actor(47,-16,guide,.92);
     actor(-12,-9,'dancer',1.02);
     actor(-59,3,'dog',1.16);actor(59,3,'dog',1.16);
     rod([-41,-14,1,-10,40,-14],cream,3);path('M0 -11L-10 -19L-9 -4L9 -17L10 -4Z',red);
     ray(-32,-26,.8);ray(34,-26,.7);break;
    case 17: // An ambitious ice cream order
     actor(-53,-2,'icecream',1.14);actor(53,-5,'chef',1.08);
     rod([-26,-23,28,-23],cream,3);b(-8,-16,16,15,water,ink,2,3);
     path('M-28 -37Q0 12 28 -37Z',water);e(0,-36,29,6,chalk);
     for(let j=0;j<5;j++){
      const u=Math.sin(j*.62)*13,v=-37-j*11;
      dot(u,v,11,[pinks,cream,teal,hue,chalk][j]);line([u-6,v-5,u-3,v-6],snow,2)
     }
     dot(5,-92,5,red);path('M5 -96Q2 -102 10 -102',null,ink,1.5);
     e(-25,1,17,4,pinks);dot(-26,-3,9,pinks);actor(31,6,'dog',1);break;
    case 18: // Pet portraits, while you wait
     actor(-57,1,'camera');actor(-24,-10,guide,.96);
     rod([-7,-2,13,-75,37,-2],brown,4);
     b(-8,-68,45,47,cream);b(-5,-65,39,41,chalk,trim,2);
     actor(15,-31,one(['dog','cat','duck']),.81);line([-1,-28,11,-28],trim,1.3);
     actor(58,4,'dog',1.1,true);e(-23,-18,14,8,cream);
     for(let j=-1;j<=1;j++)dot(-23+j*7,-18+Math.cos(j*2)*3,3,j?red:blue);break;
    case 19: // Pinwheel parade
     actor(-64,0,kid,1.17);actor(65,-2,guide,.93);
     for(let i=-1;i<=1;i++){
      const u=i*29,v=-58-Math.cos(i*2)*23;
      rod([i*16,-20,u,v],cream,2);
      at(u,v,1,()=>{
       c.rotate(i*.6+dice());
       for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);path('M0 0L0 -21L14 -8Z',j%2?trim:hue);path('M0 0L14 -8L7 1Z',chalk,ink,1.1)
       }
       dot(0,0,4,gold)
      })
     }
     cart(0,2,.92,teal);actor(24,8,'duck');break;
    case 20: // Three exceptionally well-balanced ducks
     actor(-58,-5,one(['juggle','clown','camera']),.92);actor(52,-2,visitor);
     for(let i=-1;i<=1;i++){
      const k=i?.77:1.16;sh(i*33,3,16,3);ball(i*33,-16*k,k);actor(i*33,-33*k,'duck',1.13,i===1)
     }
     actor(0,-59,'duck',.82,true);ray(18,-80,.7);break;
    case 21: // A hopscotch tournament
     actor(-56,-24,kid,1.08);actor(50,-22,visitor,.92);actor(-56,3,'dog');
     for(let j=0;j<6;j++)for(let i=-(j%2);i<=j%2;i+=2){
      const u=i*12+j*6-16,v=1-j*10;
      line([u-11,v,u+11,v,u+16,v-10,u-6,v-10],chalk,2,[teal,pinks,blue,gold,red,hue][j]);
      dot(u+2,v-5,2.3,chalk,null)
     }
     actor(-7,-13,'skater',1.12);actor(38,5,'duck');break;
    case 22: // A gust gets into the mailbox
     actor(-55,-5,'bike',.92);actor(-9,1,guide,.91);actor(59,2,'dog',1.09,true);
     rod([33,-4,33,-55],brown,6);
     b(13,-60,43,27,blue,ink,2,8);b(11,-60,20,27,ink,ink,2,8);
     rod([41,-45,41,-71,51,-71],red,4);
     for(let j=0;j<5;j++)at(20-j*14,-49-Math.sin(j*.85)*33,.86,()=>{
      c.rotate(j*.73);b(-11,-6,22,13,chalk,ink,1.5);line([-10,-5,0,2,10,-5],blue,1.4);dot(0,2,2,red)
     });break;
    case 23: // Cat rescue at the park
     rod([27,-1,23,-57,42,-74],brown,8);rod([23,-31,1,-58],brown,5);
     shrub(4,-55,.51);shrub(46,-60,.64);shrub(26,-73,.61);
     for(let u of [-47,-29])rod([u,0,u+36,-68],gold,3);
     for(let j=1;j<=6;j++)rod([-47+j*5,-9*j,-29+j*5,-9*j],cream,2.5);
     actor(-57,-2,'fire',.98);actor(55,1,visitor,.94);
     actor(9,-56,'cat',1.1,true);actor(6,4,'dog');ray(-11,-77,.81);break;
   }
  })
 }

 // The same blocks of color turn up on the midway, in the park, and on Main Street.
 // Each silhouette has a second read up close: a giant cone, kettle lid, pennant…
 function disguise(x,y,family,seed){
  const dice=rand(Math.imul(seed^0x7a13,2654435761)),kind=Math.floor(dice()*8),alt=dice()<.5;
  const milk='#fffdf3',silver='#b5c6ce',glass='#254562',black='#242632',navy='#132955',
    lemon='#ffed26',tomato='#d6162a',sky='#93d8ea',copper='#ba7247';
  const [top,body,ribbon,piping]=({
   yellow:['#383849',lemon,black,milk],
   red:[alt?'#ae0d24':tomato,alt?'#b8081d':'#d62030',milk,'#ffda80'],
   white:[milk,milk,alt?navy:'#126dc2',alt?gold:sky],
   dark:[alt?'#1c3362':'#373748',alt?navy:'#252635',alt?'#091936':'#151828',alt?milk:gold],
   air:[milk,alt?navy:milk,alt?milk:tomato,alt?sky:navy]
  })[family];
  const accent=family==='yellow'?lemon:family==='air'&&alt?navy:ribbon===milk?milk:body===milk?ribbon:gold;
  const dot=(u,v,d,f,s=ink,q=1.4)=>e(u,v,d,d,f,s,q);
  const rod=(p,f,d=3)=>{line(p,ink,d+2.6);line(p,f,d)};
  const guest=(u,v,k,t)=>who(u,v,k,t,(dice()*1e7)|0);
  const rim=(u,v,d)=>{dot(u,v,d,black);dot(u,v,d*.66,silver);dot(u,v,d*.4,milk);dot(u,v,d*.17,ink)};
  function panel(u,v,a,h){
   at(u,v,1,()=>{
    b(0,0,a,h,body,ink,1.9,3);
    line([1,1,a-1,1,a-1,h*.44,a*.29,h*.44,a*.13,h*.15,1,h*.15],null,0,top);
    const p=[0,h*.17,a*.14,h*.17,a*.27,h*.44,a,h*.44];
    line(p,piping,h*.26);line(p,ribbon,h*.16);
    if(family==='yellow')line([a*.29,h*.68,a-2,h*.68],lemon,h*.32);
    line([3,h-3,a-3,h-3],'#11192b42',3);
    b(0,0,a,h,null,ink,1.7,3);
    for(let z of [4,a-4])dot(z,h-5,1.5,silver,ink,1)
   })
  }
  function canopy(u,v,k){
   at(u,v,k,()=>{
    for(let j=-4;j<4;j++){
     const f=j%2?top:accent;
     line([j*12,-19,j*15,0,j*15+15,0,j*12+12,-19],ink,1.3,f);
     b(j*15,0,15,10,f,ink,1.4,[0,0,6,6])
    }
    b(-50,-21,100,4,body,ink,1.4,2)
   })
  }
  function pennant(u,v){
   rod([u,v,u,v-47],silver,2);
   line([u+1,v-46,u+25,v-38,u+1,v-30],ink,1.5,body);
   line([u+4,v-43,u+4,v-33],ribbon,3)
  }
  function creamCone(u,v,k){
   at(u,v,k,()=>{
    path('M-11 -22H11L1 0Z','#f4b759');
    line([-6,-17,4,-10,0,-6,-3,-11,6,-17],copper,1.6);
    dot(-6,-22,8,alt?'#8eddb2':'#ff9b9a');dot(6,-22,8,alt?'#f799aa':'#9e663c');
    dot(0,-32,9,milk);dot(1,-41,3.6,tomato);line([-4,-34,-1,-37],gold,1.5)
   })
  }
  function fruit(u,v,k){
   at(u,v,k,()=>{
    e(0,0,13,9,lemon);line([-7,-3,-2,-5,3,-5],milk,2);
    path('M4 -8Q10 -17 17 -13Q12 -5 4 -8Z',teal,ink,1.4)
   })
  }
  function drink(u,v){
   line([u-5,v-13,u+6,v-13,u+4,v,u-4,v],ink,1.4,lemon);
   line([u,v-9,u+2,v-19,u+6,v-21],tomato,1.6);e(u-3,v-13,3,4,milk,ink,1)
  }
  at(x,y,1,()=>{
   if(dice()<.5)c.scale(-1,1);
   sh(0,0,60,6);
   switch(kind){
    case 0: // The fresh-squeezed lemonade trailer
     rod([-65,-13,-54,-13,-52,-6],silver,3);
     path('M-53 -13V-41Q-53 -66 -30 -66H34Q51 -66 51 -47V-13Z',top);
     if(family==='yellow')path('M-52 -40L-31 -32H-53Z',lemon,null);
     b(-9,-58,51,29,glass,ink,2,5);
     for(let u of [-4,33])line([u,-55,u+5,-49],sky,2);
     guest(17,-22,.51,'chef');panel(-53,-34,104,23);
     canopy(16,-58,.5);drink(2,-34);drink(33,-34);b(-13,-35,58,5,milk,ink,1.5,2);
     fruit(-32,-48,1);fruit(-29,-65,1.19);
     rim(-18,-10,10);rim(6,-10,10);b(49,-23,6,8,red,ink,1.4,2);break;
    case 1: // The ice cream van has a curved cab and a scoop on its roof.
     path('M-61 -12V-37Q-61 -54 -43 -55H19Q34 -55 43 -35L58 -30Q65 -27 63 -13Z',top);
     b(-51,-48,52,21,glass,ink,1.6,4);
     for(let i=0;i<3;i++)creamCone(i*15-40,-27,.41);
     path('M9 -33V-48H21Q30 -48 36 -33Z',glass);
     line([18,-44,13,-39,13,-36],sky,2.4);
     panel(-61,-30,124,19);b(-54,-31,61,4,silver,ink,1.4,2);
     line([6,-49,6,-15,30,-15,36,-31],ink,1.3);b(11,-29,7,3,ink);
     b(55,-26,8,7,gold,ink,1.2,2);b(47,-16,19,5,silver,ink,1.4,2);
     rim(-36,-11,11);rim(37,-11,11);
     at(-24,-54,.93,()=>{c.rotate(-.27);creamCone(0,0,1)});
     b(-37,-58,27,5,accent,ink,1.5,2);break;
    case 2: // Covered picnic table, with one uninvited guest
     for(let u of [-41,41]){
      rod([u,-2,u,-62],silver,3);rod([u-8,-1,u+6,-26],black,4);rod([u+8,-1,u-6,-26],black,4)
     }
     guest(-18,-16,.77,alt?'kid':'snow');guest(23,-16,.78,'kid');
     panel(-54,-31,108,22);b(-57,-33,114,5,top,ink,1.7,2);
     drink(-38,-33);drink(36,-33);
     e(5,-36,14,4,milk);e(5,-39,11,5,'#df9945');line([-1,-40,1,-36,6,-41,8,-37],copper,1.4);
     canopy(0,-66,1);guest(-30,4,.86,alt?'cat':'dog');break;
    case 3: // A scale model of the village water tower rides in the parade.
     for(let u of [-40,40])rim(u,-9,9);
     for(let s of [-1,1]){
      rod([s*19,-30,s*14,-66],silver,3);line([s*19,-32,-s*15,-63],ink,2)
     }
     path('M-23 -79Q-11 -101 16 -88Q23 -85 23 -79V-62Q3 -49 -23 -62Z',body);
     e(0,-79,23,4,top);b(-24,-67,48,6,ribbon,piping,1.4,2);dot(0,-92,2.6,tomato);
     guest(-41,-24,.72,'band');guest(41,-21,.82,'dancer');
     panel(-59,-29,118,19);
     for(let i=-3;i<=3;i++)dot(i*16,-28,4.5,i%2?accent:top);
     guest(1,-28,.74,'duck');break;
    case 4: // Lawn chairs, a fan's pennant and a picnic cooler
     for(let i of [-1,1])at(i*34,0,1,()=>{
      c.rotate(i*.075);
      rod([-19,-1,17,-25],silver,3);rod([19,-1,-17,-25],silver,3);
      rod([-19,-25,-22,-57,22,-57,19,-25],silver,3);
      panel(-20,-56,40,28);b(-23,-27,46,7,top,ink,1.7,2);
      for(let u of [-17,17])line([u,-53,u,-32],accent,2)
     });
     pennant(-50,-30);guest(36,-25,.9,alt?'cat':'dog');
     panel(-24,-27,48,27);b(-26,-31,52,7,top,ink,2,2);
     rod([-10,-16,-10,-11,10,-11,10,-16],silver,2);drink(-12,-31);break;
    case 5: // Barbecue smoker, complete with a rack of corn
     rod([-59,-12,52,-12],silver,5);
     for(let i of [-1,1]){rod([i*25,-13,i*25,-34],black,5);rim(i*33,-9,9)}
     b(-43,-74,12,46,black,ink,1.7,3);b(-47,-77,20,6,silver,ink,1.5,2);
     for(let j=0;j<3;j++)e(-39-j*8,-82-j*3,5+j*2,4+j,'#fffaeee0',ink,1);
     path('M-43 -34Q-43 -59 -24 -59H20Q40 -59 40 -34Z',top);
     panel(-41,-40,81,20);line([-42,-41,41,-41],silver,2.7);
     rod([-8,-51,-8,-55,8,-55,8,-51],silver,2);dot(-22,-49,5,milk);line([-22,-49,-19,-51],red,1.4);
     b(37,-33,28,5,body,ink,1.6,2);
     for(let u of [46,58]){e(u,-39,5,9,gold);line([u-3,-42,u+3,-42,u-3,-39,u+2,-39],copper,1.2)}
     break;
    case 6: // The bike helmet fitting booth
     for(let u of [-48,48]){rod([u,-2,u,-68],silver,3);b(u-7,-5,14,5,black,ink,1.5,2)}
     b(-46,-68,92,41,top);b(-43,-59,86,34,glass);
     guest(0,-15,.76,'guest');
     for(let j of [-2,-1,1,2])at(j*21,-30,.89,()=>{
      const f=j%2?body:accent;
      path('M-11 0Q-10 -15 0 -15Q12 -15 12 -2L4 -6H-1L-4 1Z',f,ink,1.9);
      line([-6,-3,0,1,7,-4],silver,1.9);line([-5,-10,1,-11],ink,1.6)
     });
     panel(-52,-29,104,27);b(-55,-32,110,6,milk,ink,1.7,2);
     canopy(0,-64,.95);break;
    case 7: // A little biplane ride, complete with a four-legged pilot
     for(let i of [-1,1]){rod([i*12,-29,i*31,-7],silver,4);rim(i*31,-7,7)}
     path('M-57 -37Q-72 -74 -52 -68L-35 -50H38Q50 -49 50 -29Q38 -16 -4 -23L-49 -32Z',body);
     path('M-57 -37L-48 -33L-49 -52L-56 -62L-62 -61Z',top);
     line([-56,-40,2,-35,15,-38,43,-38],piping,9);
     line([-56,-40,2,-35,15,-38,43,-38],ribbon,6);
     b(34,-52,14,29,top,ink,1.9,4);
     e(55,-37,4,30,black);dot(53,-37,7,silver);dot(55,-37,3,gold);
     guest(-6,-46,.85,alt?'dog':'cat');
     for(let u of [-23,20])rod([u,-38,u-3,-73],silver,3);
     b(-38,-78,75,8,top,ink,1.9,4);b(-33,-35,66,8,body,ink,1.9,4);
     line([-28,-32,29,-32],ribbon,2.2);break
   }
  })
 }

 const jobs=[],trucks=[];let oi=0,pc=0;
 const queue=(x,y,draw)=>jobs.push({x,y,draw});
 set();skyline();if(w>=1&&w<=3)townGround();streets();if(w>=7)weather();branches();welcome();
 // The hand-set lots describe the neighborhoods. Their edges are shared:
 // vehicles and people congregate by a sidewalk, stall, or bit of shade.
 cells.forEach((row,j)=>[...row].forEach((type,i)=>{
  if(type==='_')return;
  const slot=j*8+i,wide=type==='S',original='abcdef*'.includes(type),hasRig=original||level.extras.includes(slot);
  const seed=(n*24847+slot*57571)^Math.imul(n+slot+5,710741);
  random=rand(seed);random();random();
  const cx=170+i*340,cy=345+j*234,sign=random()<.5?-1:1;
  const x=Math.round(cx+(wide?170:0)+(hasRig?-sign*r(35,81):r(-43,43)));
  const y=Math.round(cy+(hasRig?r(-56,4):r(-48,50)));
  const k=r(.82,1.05);
  if(!original&&'SBQMINAK'.includes(type)){
   const a=wide?328:145;
   b(x-a,y-96,a*2,141,wide?dark:stone,'#52423c36',1.8,19)
  }
  if(hasRig){
   const index=level.hides.indexOf(slot),correct=index>=0,id=correct?wanted[index]:others[oi++],im=images[id];
   const cover=correct?level.marks[index]:pick('abcdef');
   let width=2*Math.round((133-1.6*w+r(-6,6))/2);
   if(Atlas.family(id)==='air'||id==='sccad-ambubus')width=160;
   const height=Math.round(width*im.height/im.width);
   // Keep another vehicle's foreground out of the identifying patch. The
   // candidate nearest the composition's preferred spot wins, every visit.
   let ax,ay,px=cx+sign*r(26,109),py=cy+r(-76,81),best=Infinity;
   for(let a=0;a<52;a++){
    const xx=Math.round(Math.max(width/2+6,Math.min(W-width/2-6,a?cx+r(-103,103):px)));
    const yy=Math.round(Math.min(H-20,a?cy+r(-80,88):py));
    const dist=Math.hypot(xx-px,yy-py);
    if(dist>=best||trucks.some(t=>Math.abs(t.anchorX-xx)<(t.width+width)/2+115&&Math.abs(t.anchorY-yy)<Math.max(t.height,height)+123))continue;
    ax=xx;ay=yy;best=dist;if(!dist)break
   }
   if(ax==null){ax=cx;ay=cy}
   trucks.push({slot,id,im,correct,cover,x:ax-width/2,y:ay-height,width,height,anchorX:ax,anchorY:ay,cue:rigCues[id],seed});
  }
  const s=Math.floor(random()*1e7);
  // A search vehicle has exactly the same surroundings as a comparison rig.
  // Avoid the old giveaway of a gray box and two painted parking lines.
  const prop=original?pick(['G','T','K','P','E','P','V','D','I','X','M','C','T','P','E','G']):type;
  queue(x,y,()=>{random=rand(s);at(0,0,k*(original?.88:1),()=>extraEvent(prop))});
  const base=y+r(28,93),m=Math.floor(r(4,8))+Math.floor(w/4);
  for(let h=0;h<m;h++){
   const kind=h===0&&i%3===0?story:pick(crowd),s=Math.floor(r(1,1e6)),dx=r(-162,162)+(wide?r(-125,125):0),u=r(.67,1.02);
   queue(x+dx,base+r(-29,37),()=>who(0,0,u,kind,s));
  }
  if((i*7+j+n)%2===0)queue(x-129,y+49,()=>curbProp(0,0,(i+3*j+n)%4));
  if(random()<.64){const side=pick([-1,1]);queue(x+side*(wide?290:137),y+22,()=>shrub(0,0,.95))}
  if(random()<.29)queue(x+129,y+41,()=>{b(-3,-128,6,128,ink);b(-12,-151,24,26,night?gold:chalk,ink,2,5);b(-16,-154,32,6,ink);e(0,-160,5,6,ink)});
  // Repeat the target palettes in ordinary objects. The same treatment
  // surrounds bystanders, comparison vehicles and search vehicles alike.
  const noise=rand(seed^0xa5b9);
  if(noise()<.71){
   const family=Atlas.family(wanted[Math.floor(noise()*wanted.length)]);
   const u=cx+(noise()-.5)*264,v=cy+(noise()-.5)*205;
   queue(u,v,()=>disguise(0,0,family,seed));
  }
  // Small overlapping scenes break up the rows and the open road verges.
  const add=(u,v,z)=>{
   const kind=Math.floor(random()*24),key=seed+z*719;
   queue(u,v,()=>bustle(0,0,kind,key));
  };
  add(cx+r(-138,125),Math.min(H-8,cy+r(43,141)),1);
  if((slot+n)%3!==0)add(cx+r(-165,155),cy+r(-115,-23),2);
  if(random()<.55){
   const model=pick(extra),color=pick(['#fff523','#f8e52c','#eee6c9','#f1463e',chalk,'#52b9df']);
   const a=r(127,184),h=images[model].height*a/images[model].width,motors=random()<.59;
   queue(cx+r(-127,145),cy+r(-90,111),()=>{
    if(motors){sh(0,-4,a*.48,7);c.drawImage(images[model],-a/2,-h,a,h)}
    else car(0,0,.72,color)
   })
  }
 }));

 neighborhoodSigns();
 jobs.sort((a,b)=>a.y-b.y);for(const j of jobs)at(j.x,j.y,1,j.draw);
 if(night||rain){b(0,0,W,H,night?'#15214632':'#3345611a',null)}
 if(night)for(let j=0;j<6;j++)for(let i=0;i<8;i++){
  if(!'BHMNK!O^>'.includes(cells[j][i]))continue;
  const x=i*340+170,y=345+j*234;
  for(let k=0;k<7;k++){const a=x-100+k*33,b=y+25+17*Math.sin(k+.7);e(a,b,10,4,'#ffae4963',null);e(a,b,4,2,'#fff395',null)}
 }
 if(snowy||rain)for(let i=0;i<980;i++){const x=r(0,W),y=r(0,H);if(snowy)e(x,y,2,2,'#fff9',null);else line([x,y,x-6,y+12],'#eefbff94',1.6)}
 // Print grain is fixed to the page as the reader moves the magnifying glass.
 const tile=make(140,140),tc=tile.getContext('2d'),grain=tc.createImageData(140,140);
 for(let j=0;j<grain.data.length;j+=4){let a=random()<.5?255:0;grain.data.set([a,a,a,Math.floor(random()*14)],j)}
 tc.putImageData(grain,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,H);
 // Occlusion is built from two movable pieces of scenery. A stall can
 // hide the cab, for example, with the crowd in front hiding the wheels.
 // Fit them to the silhouette, leaving this model's own ID cue legible.
 const part=make(464,450),low=make(560,384),silhouette=make(180,150);
 const panel=canvas=>canvas.getContext('2d',{willReadFrequently:true});
 const sidePaint=panel(part),bottomPaint=panel(low),body=panel(silhouette);
 function clear(ctx,x,y){
  c=ctx;c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);
  c.scale(2,2);c.translate(x,y);set()
 }
 function foliage(){
  shrub(-32,1,.89);shrub(5,-4,1.28);shrub(35,1,.79);
  if(!snowy)flowers(-7,-11,.87);
 }
 function coverArt(t){
  const col=pick([red,teal,blue,gold,pinks,'#eee642','#ed6940']);
  switch(t.cover){
   case 'a':
    tree(0,0,r(.71,.94),snowy||w===3);foliage();who(-37,11,.83,pick(crowd));break;
   case 'b':
    for(let j=0;j<7;j++)who((j%4)*34-53+6*(j>>2),-18+Math.floor(j/4)*25+r(-5,5),r(.83,1.03),j===2?'balloon':pick(['fire','umbrella','guest','band','kid','medic','camera','chef']));
    break;
   case 'c':
    at(0,1,r(.66,.88),()=>{if(random()<.52)ticketBooth();else tent(pick(['POPCORN','ICE CREAM','PUP TREATS','TICKETS','TACOS','PIZZA','LEMONADE']),col,1)});
    if(random()<.5)who(35,12,.86,'kid');else shrub(-32,7,.71);
    break;
   case 'd':{
    if(random()<.36)car(0,0,r(.7,.93),col);
    else{
     const v=images[pick(extra.slice(0,15))],a=r(160,192);sh(0,-2,a*.46,8);
     c.drawImage(v,-a/2,-a*v.height/v.width,a,a*v.height/v.width)
    }
    who(-31,8,.92,pick(['fire','kid','medic','bike']));break
   }
   case 'e':
    shrub(-8,-20,1.17);foliage();who(28,6,.91,pick(['dog','kid','cat','guest']));
    if(random()<.67){b(-53,-17,102,17,'#af6641');flowers(-2,-19,.97)}
    break;
   case 'f':
    // A balloon seller, with a cart full of balloons and a queue.
    for(let j=0;j<8;j++){
     let x=-40+24*(j%4)+r(-4,4),y=-89+(j>>2)*27+r(-8,7);
     line([x,y,-5,-33],ink,1);e(x,y,16,20,pick(colors));e(x-6,y-7,3,6,'#fffd',null)
    }
    b(-55,-42,111,36,col,ink,2,5);b(-59,-43,119,7,chalk);
    for(const x of [-39,37]){e(x,-5,10,10,ink);e(x,-5,6,6,chalk)}
    who(40,9,.94,'balloon');who(-41,6,.97,'kid')
  }
 }
 function rail(a,h){
  const x=a*r(.34,.66);
  switch(Math.floor(r(0,7))){
   case 0:
    for(let j=-1;j<=1;j++)shrub(x+j*46,r(-4,1),r(.76,1.07));
    flowers(x,-18,.89);break;
   case 1:
    b(x-76,-33,152,11,'#b47a56');b(x-76,-15,152,9,'#ad6741');
    for(let j=-4;j<=4;j++)b(x+17*j-6,-48,12,48,chalk,ink,1.3,4);
    who(x-28,7,.88,'dog');break;
   case 2:
    for(const u of [x-39,x+29]){
     b(u-33,-33,66,33,'#a96448');b(u-36,-34,72,7,'#d39063');
     line([u-27,-7,u+27,-25,u-27,-25,u+27,-7],'#f3b56e',3);flowers(u,-40,.74)
    }
    break;
   case 3:
    for(let j=-2;j<=2;j++)who(x+j*28,r(-5,7),r(.68,.9),pick(['medic','kid','guest','fire','wheelchair','camera']));
    break;
   case 4:
    car(x,0,.68,pick([gold,teal,red,blue,'#f1f6e4','#d64230']));break;
   case 5:
    who(x-37,0,.9,pick(['bike','skater','band']));who(x+31,3,.96,'bike');who(x-5,5,.89,'dog');break;
   default:
    if(snowy){
     for(let j=-2;j<=2;j++){e(x+j*33,-7,29,30+r(-5,7),'#c4dbf4');e(x+j*33,-20,29,20,'#f8ffff',null)}
    }else{
     for(let i of [-57,55]){line([x+i,-41,x+i-9,0,x+i+11,0,x+i,-41],ink,4)}
     b(x-73,-43,146,26,chalk,ink,2,2);
     for(let j=-63;j<67;j+=20)line([x+j,-21,x+j+10,-39],'#f06c31',9);
    }
  }
 }
 // The target order mirrors the cards, independent of screen position.
 const order=t=>t.correct?level.hides.indexOf(t.slot):wanted.length;
 trucks.sort((a,b)=>order(a)-order(b));
 for(const t of trucks){
  random=rand(t.seed^0x6509);
  const {width:a,height:h,cue}=t;
  const dir=cue[0]+cue[2]<1?1:-1;
  const overY=h+Math.round(r(3,14)),edge=dir<0?0:a;
  clear(sidePaint,116,188);coverArt(t);
  const tall=sidePaint.getImageData(0,0,part.width,part.height).data;
  clear(bottomPaint,58,164);rail(a,h);
  const short=bottomPaint.getImageData(0,0,low.width,low.height).data;
  body.clearRect(0,0,a,h);body.drawImage(t.im,0,0,a,h);
  const raw=body.getImageData(0,0,a,h).data;
  const sample=[],opaque=[],mark=new Uint8Array(a*h);
  let total=0,core=0;
  for(let y=0;y<h;y++)for(let x=0;x<a;x++){
   const p=y*a+x;if(raw[p*4+3]<132)continue;
   opaque.push(p);total++;
   if((x+.5)/a>=cue[0]&&(x+.5)/a<=cue[2]&&(y+.5)/h>=cue[1]&&(y+.5)/h<=cue[3]){mark[p]=1;core++}
   if(!(x%3)&&!(y%3))sample.push(p)
  }
  // Work in source coordinates. Avoid transparent parts of the illustrated
  // vehicle and reject cover that reaches the number or distinctive stripe.
  const tallRows=Array.from({length:h},(_,y)=>(y+188-overY)*part.width*8+3);
  const lowRows=Array.from({length:h},(_,y)=>(y+164-h)*low.width*8+3);
  const floor=Math.max(.289*total,1040);
  const goal=Math.max(.298,.39-.011*w+r(-.014,.014),1100/total);
  const pref=r(.14,.4)*a;
  let best=Infinity,left=0,down=0;
  const step=3;
  const nx=1+Math.ceil((a*.86+63)/step),ny=1+Math.ceil((72+h*.30)/step);
  const side=new Uint8Array(nx*sample.length),bottom=new Uint8Array(ny*sample.length);
  for(let j=0;j<sample.length;j++){
   let p=sample[j],x=p%a,y=(p/a)|0;
   for(let i=0;i<nx;i++){
    const u=x+116-edge+dir*(i*step-63);
    if(u>=0&&u<232&&tall[tallRows[y]+8*u]>=88)side[i*sample.length+j]=1
   }
   for(let i=0;i<ny;i++){
    const v=i*step-Math.round(.30*h);
    if(short[lowRows[y]+8*(x+58-v*low.width)]>=88)bottom[i*sample.length+j]=1
   }
  }
  const guard=[];
  for(let p=0;p<mark.length;p++){
   if(mark[p])guard.push(p);
   else if(t.id==='r-f550'&&p%a>=a*.59&&p%a<=a*.73&&p/a<h*.17&&raw[p*4+3]>=132)guard.push(p)
  }
  // Check every protected pixel, including small numbers and roof lights,
  // even though the estimate of total cover uses a coarser sampling grid.
  const allowedX=[],allowedY=[];
  for(let i=0;i<nx;i++){
   const offset=116-edge+dir*(i*step-63);
   if(!guard.some(p=>{
    const u=p%a+offset;
    return u>=0&&u<232&&tall[tallRows[(p/a)|0]+8*u]>=44
   }))allowedX.push(i)
  }
  for(let j=0;j<ny;j++){
   const offset=58-(j*step-Math.round(.30*h))*low.width;
   if(!guard.some(p=>short[lowRows[(p/a)|0]+8*(p%a+offset)]>=44))allowedY.push(j)
  }
  for(const i of allowedX)for(const j of allowedY){
   let visible=0;
   for(let m=0,si=i*sample.length,bi=j*sample.length;m<sample.length;m++){
    if(!(side[m+si]|bottom[m+bi]))visible++
   }
   const inward=i*step-63,dy=j*step-Math.round(.30*h);
   const cost=Math.abs(visible/sample.length-goal)+Math.abs(inward-pref)*.00036+Math.abs(dy-24)*.00022;
   if(cost>=best)continue;
   // Thin pickets or balloon strings can fall between sample points.
   // Count the whole silhouette before committing to a tight placement.
   if(visible/sample.length<floor/total+.08){
    let open=0;
    for(const p of opaque){
     const y=(p/a)|0,x=p%a,u=x+116-edge+dir*inward;
     if(u>=0&&u<232&&tall[tallRows[y]+8*u]>=88)continue;
     if(short[lowRows[y]+8*(x+58-dy*low.width)]>=88)continue;
     if(++open>=floor)break;
    }
    if(open<floor)continue;
   }
   best=cost;left=edge-dir*inward;down=dy;
  }
  if(!allowedY.length)down=90;
  if(!allowedX.length)left=edge+dir*90;
  // Store only the actual foreground bounds. Scenery and the rig are drawn
  // separately, so zooming uses the original resolution of the lettering.
  const x1=Math.min(-78,left-106),x2=Math.max(a+78,left+106);
  const top=Math.min(overY-167,h+down-102,h-83);
  const layer=make((x2-x1)*2,(h+Math.max(38,down+18)-top)*2);
  clear(panel(layer),-x1,-top);
  c.drawImage(part,left-116,overY-188,232,225);
  c.drawImage(low,-58,h+down-164,280,192);
  let fg=c.getImageData(-x1*2,-top*2,a*2,h*2).data;
  const clearAt=p=>fg[8*(((p/a)|0)*2*a+p%a)+3]<96;
  if(opaque.filter(clearAt).length/total>goal+.026){
   // Centered markings occasionally need a second edge. A street planter
   // hides the other end without covering the number in the middle.
   const frame=c;clear(sidePaint,116,188);
   shrub(0,-26,1);shrub(-15,-4,.73);shrub(15,-5,.8);
   b(-33,-19,66,22,'#c57b4d',ink,2,3);flowers(0,-23,.73);
   const trim=c.getImageData(0,0,part.width,part.height).data;
   let reach=null,score=Infinity;
   for(let x=-30;x<a+30;x+=2){
    if(x>a*.43&&x<a*.57)continue;
    const covered=p=>{
     const u=p%a+116-x;
     return u>=0&&u<232&&trim[(Math.floor(p/a)+188-h-5)*8*part.width+8*u+3]>64
    };
    if(guard.some(covered))continue;
    let count=0;
    for(const p of opaque)if(clearAt(p)&&!covered(p))count++;
    if(count<floor)continue;
    const cost=Math.abs(count/total-goal);
    if(cost<score){score=cost;reach=x}
   }
   c=frame;
   if(reach!=null){
    c.drawImage(part,reach-116,h+5-188,232,225);
    fg=c.getImageData(-x1*2,-top*2,a*2,h*2).data;
   }
  }

  // The rotor and tail can extend above a planter. Frame an exposed
  // silhouette with a vertical fair banner beside the protected detail.
  if(opaque.filter(clearAt).length>total*.49){
   const hist=new Uint16Array(a);
   let lo=a,hi=0,visible=0;
   for(const p of guard){lo=Math.min(lo,p%a);hi=Math.max(hi,p%a)}
   for(const p of opaque)if(clearAt(p)){hist[p%a]++;visible++}
   let x0=0,rightEdge=a;
   while(visible>goal*total){
    const L=x0<lo-3,R=rightEdge>hi+4;
    if(!L&&!R)break;
    const right=!L||(R&&rightEdge-hi>lo-x0);
    const cut=right?hist[rightEdge-1]:hist[x0];
    if(visible-cut<floor+40)break;
    visible-=cut;
    if(right)rightEdge--;else x0++;
   }
   function pennant(x,width){
    b(x+width/2-3,-17,6,h+26,ink);
    b(x,-13,width,h+14,teal,ink,2,3);
    for(let i=0;i<3;i++)line([x+3,1+i*10,x+width/2,7+i*10,x+width-3,1+i*10],i===1?gold:chalk,4);
    e(x+width/2,-18,4,4,gold);
   }
   if(x0>0)pennant(-9,x0+9);
   if(rightEdge<a)pennant(rightEdge,a+9-rightEdge);
   fg=c.getImageData(-x1*2,-top*2,a*2,h*2).data;
  }
  let count=0,clearCue=0;
  const hit=new Uint8Array(a*h);
  for(let y=0;y<h;y++)for(let x=0;x<a;x++){
   const p=y*a+x;
   if(raw[p*4+3]<132||fg[8*(y*2*a+x)+3]>=96)continue;
   hit[p]=1;count++;if(mark[p])clearCue++;
  }
  Object.assign(t,{view:layer,left:t.x+x1,top:t.y+top,ratio:count/total,core:clearCue/core,hit})
 }
 return {bg,trucks};
}
function draw(ctx,page){
 ctx.drawImage(page.bg,0,0,W,H);
 for(const t of page.trucks){
  ctx.fillStyle='#302b3b41';ctx.beginPath();ctx.ellipse(t.anchorX,t.anchorY-1,t.width*.47,5,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(t.im,t.x,t.y,t.width,t.height);
  ctx.drawImage(t.view,t.left,t.top,t.view.width/2,t.view.height/2)
 }
}
return {W,H,paint,draw,bitmap};
})();
