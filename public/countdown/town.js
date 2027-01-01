(function () {
  'use strict';
  const village = document.getElementById('village');
  const narrow = matchMedia('(max-aspect-ratio:4/5)');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const street = document.getElementById('street').getContext('2d');
  const fx = document.getElementById('sky').getContext('2d');
  const wishes = document.getElementById('wishes');
  const TAU = Math.PI*2, pi = Math.PI;
  const clamp = n => Math.max(0,Math.min(1,n));
  const seed = (i,k=0) => {const z = Math.sin(i*1234.87+0.94+k*217.23)*15685.346; return z-Math.floor(z)};
  let W,H,box,rx,ry,tall,scale,dirty = true, count;
  const resize = () => {dirty=true};
  function measure() {
    W = document.documentElement.clientWidth;
    H = document.documentElement.clientHeight;
    box = village.getBoundingClientRect();
    tall = narrow.matches;
    rx = box.width/(tall ? 941 : 1672);
    ry = box.height/(tall ? 1672 : 941);
    scale = tall ? Math.min(ry*1.38,rx*1.52) : Math.min(rx*1.2,ry*1.07);
    count = Math.min(550,Math.ceil(130+W*H/5800));
    for (const ctx of [street,fx]) {
      const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3300000/(W*H)));
      ctx.canvas.width = Math.round(W*ratio);
      ctx.canvas.height = Math.round(H*ratio);
      ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
    }
    dirty=false;
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(village);
  window.addEventListener('resize',resize);
  village.addEventListener('load',resize);
  const stars = Array.from({length:550},(_,i)=>[seed(i),seed(i,1)*.777,seed(i,2)*TAU,seed(i,3),seed(i,4)]);
  const flake = Array.from({length:240},(_,i)=>[seed(i,5),seed(i,6),seed(i,7)*TAU,seed(i,8),seed(i,9)]);
  const sparkle = new Path2D('M0 -1Q.08 -.12 .62 0 Q.08 .12 0 1 Q-.08 .12 -.62 0 Q-.08 -.12 0 -1');
  const glows = new Map();
  function glow(g,x,y,r,c,a) {
    if(a<.005) return;
    if(!glows.has(c)){
      const el = document.createElement('canvas');el.width=el.height=80;
      const p=el.getContext('2d'),grad=p.createRadialGradient(40,40,0,40,40,40);
      grad.addColorStop(0,'#ffffea'); grad.addColorStop(.14,c+'d4');grad.addColorStop(.36,c+'62');grad.addColorStop(.67,c+'19');grad.addColorStop(1,c+'00');
      p.fillStyle=grad;p.fillRect(0,0,80,80);glows.set(c,el);
    }
    g.globalAlpha=clamp(a);g.drawImage(glows.get(c),x-r,y-r,2*r,2*r);
  }
  function wink(g,x,y,size,c,a) {
    glow(g,x,y,size*1.78,c,a*.36);
    g.save();g.translate(x,y);g.scale(size,size);g.fillStyle=c;g.globalAlpha=a;g.fill(sparkle);g.restore();
  }
  function night(g,t) {
    g.save();
    const short = Math.min(W,H);
    const factor = Math.min(1.7,Math.max(.8,short/890));
    const height = box.top + box.height*(tall?.80:.72);
    for(let i=0;i<count;i++) {
      const [u,v,phase,size,speed] = stars[i], x=u*W, y=v*height/.777;
      let a = .22+.75*Math.pow(.5+.5*Math.sin(phase+t*(.48+speed*.9)),2);
      if((u>.21&&u<.79&&y/H>.16&&y/H<.54)) a*=.42;
      if(i%21===0) {
        wink(g,x,y,(2.8+size*4.1)*factor,i%2?'#fff2c2':'#d5e9ff',a);
      } else {
        g.globalAlpha=a;g.fillStyle=i%6?'#dfefff':'#ffe392';
        g.beginPath();g.arc(x,y,(.38+size*.87)*factor,0,TAU);g.fill();
      }
    }
    const glints = tall ? [[.11,.22,6],[.78,.49,7],[.9,.17,6],[.26,.54,8],[.55,.13,5]] :
      [[.116,.28,8],[.279,.16,6],[.696,.137,8],[.754,.488,9],[.316,.57,7],[.065,.452,5],[.938,.396,5],[.41,.1,5]];
    glints.forEach(([u,v,r],j)=>wink(g,u*W,v*H,r*factor,'#ffe19a',.66+.32*Math.sin(t*1.4+j*3)));
    if(!still.matches) {
      const beat = t%17, age=beat-3, j=Math.floor(t/17);
      if (age>=0 && age<1.65){
        const x=(.31+seed(j)*.59)*W-age*short*.28, y=short*(.035+age*.136);
        const l=short*.185,a=Math.sin(age*pi/1.65);
        const tail=g.createLinearGradient(x,y,x+l,y-l*.48);tail.addColorStop(0,'#fff6d5');tail.addColorStop(1,'#8bbfff00');
        g.globalAlpha=a;g.fillStyle=tail;g.beginPath();g.moveTo(x,y-1);g.lineTo(x+l,y-l*.48);g.lineTo(x,y+1);g.fill();
        glow(g,x,y,6,'#ffecc2',a);
      }
    }
    // A softly lit crescent above the clock tower.
    const mx=W*(tall?.831:W<=H?.89:.862),my=H*(tall?.157:W<=H?.193:.235);
    const mr=short*(tall?.037:.030);
    glow(g,mx,my,mr*3.9,'#ffcf79',.28);
    g.translate(mx,my);g.scale(mr,mr);g.rotate(-.32);g.globalAlpha=.98;
    const fill=g.createLinearGradient(-1,-1,.6,1);fill.addColorStop(0,'#fffcea');fill.addColorStop(1,'#ffe1a1');
    g.fillStyle=fill;g.beginPath();g.arc(0,0,1,-pi*.47,pi*.89,true);
    g.arc(0,0,1,pi*.89,pi*.14,true);
    g.bezierCurveTo(.055,.82,-.64,-.35,.094,-.996);g.fill();
    g.restore();
  }
  const lightsW = [[34,768],[335,760],[667,770],[861,767],[1122,770],[984,706]];
  const lightsP = [[32,1434],[244,1432],[650,1438],[919,1431],[557,1385]];
  function town(g,t,now) {
    g.save();g.translate(box.left,box.top);g.scale(rx,ry);
    g.globalCompositeOperation='lighter';
    const lights=tall?lightsP:lightsW, [treeX,treeY]=lights[5]||lights[4];
    for(const [x,y] of lights) glow(g,x,y,42,'#ffab3d',.28+Math.sin(t*1.6+x)*.055);
    for(let i=0;i<52;i++){
      const h=seed(i,10), dx=(seed(i,11)-.5)*h*(tall?117:85);
      glow(g,treeX+dx,treeY+h*(tall?132:126),3+seed(i,12)*7,'#ffbb48',.2+Math.pow(Math.sin(t*1.1+i*4),6)*.8);
    }
    wink(g,treeX,treeY,12+2*Math.sin(t*2),'#ffdd76',.93);
    const beacon=still.matches?.4:Math.pow(Math.max(0,Math.sin(2.45*t)),4);
    glow(g,tall?149:246,tall?1095:424,10,'#ff3414',beacon*.75);
    const start=tall?35:52, end=tall?457:645;
    for(let i=0;i<42;i++){
      const x=start+(end-start)*i/41;
      const y=tall?(i<19?1365:1377):(x<235?678:x<357?729:711);
      glow(g,x,y,5,'#ffc658',.18+.46*Math.pow(.5+.5*Math.cos(t*2-i*.38),5));
    }
    g.globalCompositeOperation='source-over';
    const windows = tall ? [[67,1405],[102,1404],[186,1406],[301,1417],[398,1416],[429,1417]] :
      [[73,744],[142,743],[177,744],[391,751],[490,751],[531,756],[601,756],[793,761],[760,761],[1178,761]];
    for (const [x,y] of windows) {
      g.globalAlpha=.60*clamp((Math.sin(t*.068+x*21)-.76)*18);
      g.fillStyle='#040b2d';g.fillRect(x-6,y-11,12,24);
    }
    const smoke = tall ? [[428,1359]] : [[822,700],[1218,720]];
    for(const [ax,ay] of smoke) {
      for(let j=0;j<9;j++){
        const p=(t*.115+j/9)%1;g.fillStyle='#ffe8e4';g.globalAlpha=.048*Math.sin(pi*p);
        g.beginPath();g.ellipse(ax+42*p*p+5*Math.sin(5*p+t*.81),ay-p*88,4+21*p,5+13*p,0,0,TAU);g.fill();
      }
    }
    // The hands in the tower reflect Central time as well.
    g.translate(tall?788:1424,tall?1264:602);
    g.scale(tall?1.04:1,tall?1.04:1);
    g.globalAlpha=.99;g.beginPath();g.arc(0,0,12.3,0,TAU);g.fillStyle='#ffdb79';g.fill();
    g.strokeStyle='#6c3018';g.lineCap='round';
    for (let i=0;i<12;i++) {
      g.rotate(pi/6);g.lineWidth=1;g.beginPath();g.moveTo(0,-11.4);g.lineTo(0,-10.25);g.stroke();
    }
    const mins=(now/60000)%60, hour=window.centralHour||0;
    for(const [angle,length] of [[(hour+mins/60)*TAU/12,6.5],[mins*TAU/60,9]]) {
      g.lineWidth=1.65;g.beginPath();g.moveTo(0,0);g.lineTo(length*Math.sin(angle),-length*Math.cos(angle));g.stroke();
    }
    g.restore();
    drawTraffic(g,W,H,box.top+(tall?1594:889)*ry,scale,t,still.matches);
  }
  function snow(g,t) {
    g.save();g.fillStyle='#e9f6ff';
    for(let i=0;i<Math.min(240,count*.49);i++){
      const [u,v,phase,z,speed]=flake[i];
      const y=(v*(H+12)+t*(6+24*speed))%(H+12)-6;
      const x=(W+u*W+Math.sin(phase+t*.48)*9+4*t)%(W+10)-5;
      g.globalAlpha=(.17+.56*z)*(.75+.24*Math.sin(t*.89+phase))*clamp((y/H-.15)*2.3);
      g.beginPath();g.arc(x,y,(.55+1.12*z)*Math.max(.72,scale),0,TAU);g.fill();
    }
    g.restore();
  }
  function ribbons(g,t,duration) {
    g.save();
    const opacity = clamp(t*.91)*clamp((duration-t)*1.1);
    const colors=['#ffd775','#ff6585','#8cf2ff','#fff2c0','#78ffcc','#ff99e1'];
    for(let i=0;i<(W>730?146:75);i++) {
      const x=(seed(i,16)*W + Math.sin(i+t*.73)*W*.055);
      const y=(seed(i,17)*(H+30)+t*(.048+.082*seed(i,18))*H)%(H+30)-15;
      const r=Math.max(.7,Math.min(W,H)/970)*(3+seed(i,19)*4);
      if(Math.abs(x-W*.5)<Math.max(.16*W,.145*H)&&y>.33*H)continue;
      g.save();g.translate(x,y);g.rotate(t*1.6+i);g.scale(Math.sin(t*3.4+i)*r,r);
      g.globalAlpha=opacity*(x/W>.24&&x/W<.76?.45:.87);g.fillStyle=colors[i%6];
      g.fillRect(-.4,-1,.8,2);g.restore();
    }
    g.restore();
  }
  const places=[[.162,.565,-9],[.832,.63,8],[.829,.548,7],[.168,.62,-7],[.24,.53,-5],[.75,.585,6]];
  const notes = places.map(([x,y],i)=>{
    const e=document.createElement('span');e.className='wish';e.textContent='Happy New Year!';
    e.style.left=x*100+'%';e.style.top=y*100+'%';e.style.color=['#ffe092','#b3f6ff','#ffcee1'][i%3];
    wishes.appendChild(e);return e;
  });
  function cheers(t,duration) {
    if(t==null || still.matches){wishes.hidden=true;return}
    wishes.hidden=false;
    notes.forEach((e,i)=>{
      const p=(t+11-i*1.79)%11/4.25;
      const alpha=p>1?0:Math.sin(p*pi)*.92*clamp(t/2)*clamp((duration-t)/2);
      e.style.opacity=alpha;
      e.style.left=100*(W/H<.92 ? (places[i][0]<.5?.153:.847) : places[i][0])+'%';
      if(alpha>0)e.style.transform='translate(-50%,-50%) translateY('+(-p*25)+'px) rotate('+places[i][2]+'deg) scale('+(.9+p*.16)+')';
    });
  }
  function shieldTower(g){
    const box=window.tankMask||{roof:.36,rim:.387,radius:.0933*H/W,deck:.64};
    const x=W*.5,r=box.radius*W,top=box.roof*H,lip=box.rim*H+H*.004,bottom=box.deck*H;
    g.beginPath();g.rect(0,0,W,H);
    g.moveTo(x,top);g.lineTo(x+r*1.075,lip);g.lineTo(x+r,lip+.005*H);
    g.lineTo(x+r,bottom);g.quadraticCurveTo(x,bottom+r*1.93,x-r,bottom);
    g.lineTo(x-r,lip+.005*H);g.lineTo(x-r*1.075,lip);g.closePath();g.clip('evenodd');
  }
  let last=-1e4, lastTown=-1e4, prior='';
  window.renderScene = function(ms,now,state) {
    if(!street||!fx) return;
    const show=state.phase==='show', accent=state.phase==='milestone' && state.elapsed<4;
    const interval=still.matches?950:show||accent?15:32;
    if(!dirty && prior===state.phase && ms-last<interval) return;
    if(dirty){measure();lastTown=-1e4}
    if(!(W>0&&H>0)) return;
    const t=still.matches?0:ms/1000;
    if (!window.inFlight && ms-lastTown >= (still.matches?10000:32)){
      street.clearRect(0,0,W,H);
      night(street,t);
      town(street,t,now);
      if(!still.matches) snow(street,t);
      lastTown=ms;
    }
    if(show||accent||prior==='show'||prior==='milestone'){
      fx.clearRect(0,0,W,H);
      if(show){
        fx.save();
        shieldTower(fx);
        drawPyro(fx,W,H,state.elapsed,state.duration,still.matches);
        fx.restore();
        if(!still.matches)ribbons(fx,state.elapsed,state.duration);
      }else if(accent) drawAccent(fx,W,H,state.elapsed,still.matches);
      cheers(show?state.elapsed:null,state.duration);
    }
    last=ms;prior=state.phase;
  };
})();
