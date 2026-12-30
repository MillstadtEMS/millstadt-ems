// Original vector sprites. World coordinates, including pulse paths, wrap at each edge.
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const cyan = '#51f5ff', gold = '#ffda39', white = '#edfcff', pink = '#ff609a';
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function make(canvas) {
    const c = canvas.getContext('2d', {alpha:false});
    const sky = document.createElement('canvas');
    let fx = [], unit, t, w, h, px, py;

    function resize(g) {
      w = g.width; h = g.height;
      const d = Math.min(devicePixelRatio || 1, 2, 2350 / Math.max(canvas.clientWidth,canvas.clientHeight));
      canvas.width = sky.width = Math.round(canvas.clientWidth*d);
      canvas.height = sky.height = Math.round(canvas.clientHeight*d);
      px = canvas.width / w; py = canvas.height / h;
      unit = Math.min(px,py);
      const b = sky.getContext('2d');
      b.scale(px,py);
      b.fillStyle = '#02071a'; b.fillRect(0,0,w,h);
      let seed = 828298;
      const rng = () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
      // Fine fields of gas and distant stars live on one cached texture.
      for (let n=0;n<65;n++) {
        const x=rng()*w, y=h*(.83-.7*x/w)+(rng()-.5)*h*.45;
        const r=40+rng()*h*.42;
        const grad=b.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,n%2?'#1862bc19':'#7134c51e');
        grad.addColorStop(1,'#05182d00'); b.fillStyle=grad;
        b.fillRect(x-r,y-r,2*r,2*r);
      }
      for (let i=0;i<w*h/760;i++) {
        const x=rng()*w,y=rng()*h;
        b.fillStyle=['#fefeff','#81e3ff','#7a94ff','#eabfff'][i%4];
        b.globalAlpha=.15+rng()*.68;
        const r=.2+rng()**4*1.1;
        b.beginPath();b.arc(x,y,r,0,TAU);b.fill();
        if(i%47===0) {
          b.fillRect(x-.4,y-3,.8,6); b.fillRect(x-3,y-.4,6,.8);
        }
      }
      b.globalAlpha=1;
      const R=Math.max(w,h)*.5,x=w*.98,y=h+R*.8;
      const grad=b.createRadialGradient(x,y,0,x,y,R*1.1);
      for(const [f,col] of [[0,'#07112d'],[.8,'#071535'],[.89,'#0b325e'],[.907,'#297899'],[.91,'#3196c777'],[1,'#0e98ff00']]) grad.addColorStop(f,col);
      b.fillStyle=grad;b.fillRect(0,0,w,h);
      fx=[];
    }
    function line(points,stroke,fill='',size=1.7) {
      c.beginPath(); c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      if(fill){c.closePath(); c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}
    }
    function circle(x,y,r,stroke,fill='',size=1.5,a=0,b=TAU) {
      c.beginPath();c.arc(x,y,r,a,b);
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}
    }
    function glow(color,r=7){c.shadowColor=color;c.shadowBlur=r*unit}
    function label(text,x,y,color,size=12) {
      c.font=size+'px Block, sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=color;c.fillText(text,x,y);
    }
    function cross(x,y,r,color){
      line([x-r,y,x+r,y],color,'',r*.61);
      line([x,y-r,x,y+r],color,'',r*.61);
    }
    function rock(o) {
      let a=o.id*47.123;
      const rand=()=>{a+=37.59;return Math.abs(Math.sin(a)*2941)%1};
      const col = ['#b99aff','#ff9066','#71bcff','#ff79ac'][o.id%4];
      const p=[],n=o.r<24?7:10;
      for(let i=0;i<n;i++) {
        const theta=TAU*(i+.45*rand())/n, r=o.r*(.8+.27*rand());
        p.push(r*Math.cos(theta),r*Math.sin(theta));
      }
      glow(col);line(p,col,'#111632',1.9);c.shadowBlur=0;
      let v=[o.r*(rand()-.3)*.6,o.r*(rand()-.6)*.5];
      for(let i=0;i<n;i++){
        const j=i*2,k=(j+2)%p.length;
        const u=[p[j],p[j+1]],w=[p[k],p[k+1]];
        line([...u,...w,...v],col+'43',col+['15','30','08','25'][i%4],.85);
      }
      line(p.slice(10,16),white,'',1.1);
    }
    function junk(o){
      const r=o.r/32;
      c.scale(r,r);
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        line([5,0,15,0],'#ffc067','',4);
        glow('#ffacd3',4);
        line([13,-12,31,-12,31,12,13,12],'#ffac73','#391f53');
        c.shadowBlur=0;
        for(let i=17;i<31;i+=5)line([i,-12,i,12],'#ff9976','',.8);
        line([13,0,31,0],'#ffa259','',1);
        c.restore();
      }
      line([-8,-12,8,-12,8,12,-8,12],'#ffbe65','#532540',2);
      line([0,-12,0,-26],'#ffc566');
      circle(0,-26,2,'','#ff806d');
      circle(0,0,4,'#ff806d','#ffcd6f');
      line([-8,13,-4,18,4,18,8,13],'#ffc566');
    }
    function station(o) {
      const r=o.r;
      glow('#27f2c7',6);
      circle(0,0,r,'#4effc6','#041e32a0',1);
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        circle(0,0,r-5,'#41ffc6','',3,.16,1.41);
        line([r+6,-5,r,-1,r+6,4], '#c2ffeb');
      }
      circle(0,0,r-13,'#207c89','#092140',6);
      for(let i=0;i<12;i++){
        c.rotate(TAU/12);
        line([r-16,-3,r-8,-3,r-8,3,r-16,3],'#86e7ff','#184469',1.4);
      }
      c.shadowBlur=0;
      circle(0,0,24,'#4ccbd8','#07152d',2);
      cross(0,-5,8,'#62ffba');
      label('39',0,11,white,11);
      label('DOCK',0,r+18,'#75ffcd',12);
    }
    function buddy(){
      c.rotate(.22*Math.sin(t*2));
      glow('#34f6ff');
      circle(0,0,22,cyan,'#0f789f50');
      circle(0,0,18,white,'',1.8,3.55,4.4);
      c.shadowBlur=0;
      line([-4,9,-6,15, -5,15,-3,8,4,8,6,15],white,'',4);
      line([-3,4,-10,6,-14,2],white,'',3.7);
      line([4,3,11,2,13,-4-Math.sin(t*6)*2],white,'',3.7);
      line([-5,1,5,1,5,10,-5,10],white,'#bddef9');
      cross(0,6,2.3,'#1e549f');
      circle(0,-5,9,white,'#e7f4ff');
      circle(1,-5,6.6,'#18223c','#ffaf35');
      circle(3,-6,4,'','#593028');
      line([-3,-7,0,-9],white,'',2.1);
    }
    function ambulance(p,index,count) {
      const trim=index?pink:cyan;
      if (p.invincible>0||p.shield>0){
        const color=p.shield>0?cyan:'#91b9ff';
        glow(color);circle(0,0,31+Math.sin(t*4),color,color+'19',1.4);
        circle(0,0,27,color,'',2,t,t+1.4);
      }
      if(p.repair>0) {cross(0,0,14,'#59ffb8');return}
      c.save();c.rotate(p.a);
      const length=p.thrust?17+Math.sin(30*t)*4:5;
      for(const s of [-1,1]){
        c.save();c.scale(1,s);
        glow(trim);line([-14,6,-17-length,10,-14,13],trim,white,1.4);
        line([-14,8,-20,17,-6,15,6,8],trim,'#194369');
        c.restore();
      }
      glow(gold,5);
      line([-16,-10,5,-10,16,-7,22,0,16,7,5,10,-16,10],gold,'#192338',2.3);
      c.shadowBlur=0;
      line([-13,-8,0,-8,0,8,-13,8],'',gold);
      cross(-6,0,4,'#071534');
      line([7,-7,14,-4,17,0,14,4,7,7],white,'#237fa9',1.1);
      line([11,-5,13,-1],trim,'',2);
      glow(white,5);
      line([18,-4,21,0,18,4],white,'',2);
      const bright=reduced||Math.sin(t*9)>0;
      glow('#ff213e');line([3,-8,3,-1],bright?'#ff263e':'#ff94a2','',4);
      glow('#1c7fff');line([3,1,3,8],bright?'#3387ff':'#c1fcff','',4);
      c.restore(); c.shadowBlur=0;
      if(count>1) label('P'+(index+1),0,-38,trim,12);
      for(let i=0;i<p.carrying;i++)circle((i-(p.carrying-1)/2)*10,25,3,white,trim);
    }
    function place(o,draw) {
      const b=(o.r||20)+21;
      const dx=o.x<b?w:o.x>w-b?-w:0,dy=o.y<b?h:o.y>h-b?-h:0;
      function copy(x,y){
        c.save();c.translate(x,y);draw(o);c.restore();
      }
      copy(o.x,o.y);
      if(dx)copy(o.x+dx,o.y);
      if(dy)copy(o.x,o.y+dy);
      if(dx&&dy)copy(o.x+dx,o.y+dy);
    }
    function event(type,x,y,points) {
      if(type==='pulse'||type==='finish'||type==='over'||type==='ready')return;
      const color=type==='repair'?pink:type==='dock'?'#69ffac':type==='rescue'?cyan:gold;
      const text=type==='repair'?'REPAIRS':type==='rescue'?'RESCUED +'+points:type==='dock'?'DOCKED +'+points:points?'+'+points:'';
      fx.push({type,x,y,text,color,start:t});
      if(fx.length>36)fx.shift();
    }
    function draw(g) {
      t=g.time;
      c.setTransform(1,0,0,1,0,0);
      c.drawImage(sky,0,0);c.scale(px,py);
      c.lineJoin='round';c.lineCap='round';
      place(g.station,station);
      for(const o of g.debris)place(o,()=>{c.rotate(o.a);if(o.kind==='junk')junk(o);else rock(o)});
      for(const a of g.astronauts)place(a,buddy);
      for(const p of g.pulses)place(p,()=>{
        const color=p.player===1?pink:cyan;
        glow(color);circle(0,0,p.r,color,'#e6ffff',2);
        line([0,0,-p.vx*.025,-p.vy*.025],color+'99','',3);
      });
      g.players.forEach((p,i)=>place(p,()=>ambulance(p,i,g.players.length)));
      fx=fx.filter(f=>t-f.start<1);
      for(const f of fx){
        const age=t-f.start;
        c.save();c.translate(f.x,f.y);
        c.globalAlpha=Math.max(0,1-1.9*age);
        if(!reduced)for(let i=0;i<11;i++){
          c.rotate(TAU/11);
          const d=7+age*(66+i%4*37);
          line([d,0,d+6,0],f.color,'',2.3);
        }
        c.globalAlpha=Math.min(1,(1-age)*3);
        label(f.text,0,-17-age*40,f.color,14);
        c.restore();
      }
    }
    return {resize,draw,event};
  }
  globalThis.SpacePaint={make};
})();
