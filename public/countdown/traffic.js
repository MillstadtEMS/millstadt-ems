// Main Street. Art coordinates are in pixels at 1600 × 900.
// All positions are functions of time so suspension never queues up a rush of cars.
(function () {
  'use strict';
  const tau = 2 * Math.PI;
  const ink = '#0c142e';
  const sprites = new Map();
  const mod = (x, d) => ((x % d) + d) % d;
  function path(g, d, fill, line, thickness) {
    const p = new Path2D(d);
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (line) { g.strokeStyle = line; g.lineWidth = thickness || 1; g.stroke(p); }
  }
  function oval(g, x, y, a, b, color) {
    g.fillStyle = color;
    g.beginPath(); g.ellipse(x, y, a, b, 0, 0, tau); g.fill();
  }
  function fade(g, y0, y1, ...colors) {
    const f = g.createLinearGradient(0, y0, 0, y1);
    colors.forEach((c, i) => f.addColorStop(i / (colors.length - 1), c));
    return f;
  }
  function glow(g, x, y, w, h, color) {
    g.save(); g.translate(x, y); g.scale(w, h);
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    f.addColorStop(0, color + 'e8'); f.addColorStop(.18, color + '91');
    f.addColorStop(.44, color + '3e'); f.addColorStop(.8, color + '0b');
    f.addColorStop(1, color + '00');
    g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore();
  }
  function tire(g, x, size) {
    g.save(); g.translate(x, -size); g.scale(size, size);
    oval(g, 0, -.05, 1.07, 1.08, '#060b1b');
    oval(g, 0, -.04, .87, .86, fade(g, -1, 1, '#343450', '#0f1730'));
    oval(g, 0, 0, .60, .60, fade(g, -.60, .60, '#f7d4ad', '#888397', '#313557', '#8192b2'));
    oval(g, 0, 0, .39, .39, '#242c46');
    oval(g, 0, 0, .24, .24, '#b9aec1');
    g.restore();
  }
  function lamp(g, rear, front, y) {
    const beam = g.createLinearGradient(front, -y, front+86, 0);
    beam.addColorStop(0, '#fff8c9a6'); beam.addColorStop(.45, '#ffc67425');
    beam.addColorStop(1, '#ffe7ab00');
    path(g, 'M'+front+' '+(-y-1.7)+'l88 2v27l-88 -26Z', beam);
    g.save(); g.globalAlpha = .46;
    glow(g, front+36, 2.5, 75, 6, '#ffc981');
    glow(g, rear-3, 1, 30, 4, '#ff6635');
    g.restore();
    for (const [x,c] of [[front,'#ffca69'],[rear,'#ff331f']]) {
      const w = x === front ? 24 : 13;
      glow(g, x, -y, w, w*.78, c);
      glow(g, x, -y, w*1.7, 1.5, c);
      oval(g, x, -y, 1.9, 1.55, x === front ? '#ffffec' : '#ffb17f');
      g.save(); g.globalAlpha = .29;
      glow(g, x, 6, 5, 11, c);
      for (let n=0; n<6; n++) oval(g, x+Math.sin(n*3)*1.9, 3+n*1.85, 2.2+n%3, .33, c);
      g.restore();
    }
  }
  const shades = [
    ['#ffae7b','#d95a44','#852e38','#391e39'], // cranberry
    ['#c7e7ff','#728fa9','#32436e','#141836'], // blue
    ['#fff3cb','#d5bac0','#888098','#3d3b5d'], // ivory
    ['#91d6c2','#336573','#193851','#0c1b36'], // pine
    ['#ffcf78','#de893e','#ac4929','#49203b'], // copper
    ['#9eaccc','#354369','#1e2849','#10162f']
  ];
  function automobile(g, id) {
    const truck = id===3 || id===4, wagon = id===2 || id===5;
    const [shine, upper, mid, lower] = shades[id];
    const glass = fade(g,-28,-15,'#6378a1','#25335b','#131e3c','#4b3d58');
    const metal = fade(g,-29,-6, shine,upper,upper,mid,lower);
    const low = truck ? -10 : -7;
    const shell = truck
      ? 'M-43 -8L-43 -19L-13 -19L-11 -31Q-5 -33 11 -32L21 -21L39 -19Q43 -18 43 -13L43 -8L37 -6H-40Z'
      : wagon ? 'M-38 -8L-38 -18L-33 -27Q-32 -30 -24 -30L8 -30Q12 -30 22 -19L36 -16Q39 -15 39 -8L34 -6H-34Z'
      : 'M-37 -8L-36 -16L-25 -19L-15 -26Q-9 -28 6 -27L20 -18Q34 -17 36 -13L37 -8L34 -6H-34Z';
    path(g, shell,metal,ink,1.35);
    path(g, truck ? 'M-10 -20L-9 -30L10 -30L18 -20Z'
      : wagon ? 'M-32 -19L-30 -28L8 -28L18 -19Z'
      : 'M-21 -18L-13 -25L5 -25L16 -18Z',glass,ink,.9);
    // Warm street lights sweep over the windscreen.
    path(g,truck ? 'M8 -29L11 -29L18 -20H13Z' : wagon ?
      'M4 -27H8L17 -19H14ZM-26 -27H-19L-25 -20H-29Z' :
      'M1 -24H5L14 -18H11ZM-12 -24H-8L-13 -19H-17Z','#ffe9be50');
    path(g,truck ? 'M-3 -30V-19M-13 -18V-8M14 -19V-8M-9 -30H10' : wagon ?
      'M-17 -28V-19M-2 -28V-19M-17 -18V-7M-3 -18V-7M14 -18V-7' :
      'M-4 -25V-18M-3 -17V-7M14 -17V-7',null,'#141c329e',.95);
    path(g, truck ? 'M-41 -19H-14M-11 -31Q-8 -33 10 -32L21 -21L39 -19'
      : wagon ? 'M-32 -29Q-12 -31 8 -29L21 -18L35 -16'
      : 'M-26 -19L-14 -26Q-8 -28 6 -27L20 -18L33 -16',null,'#ffe6c89e',1.05);
    path(g, 'M-34 -16L33 -16M-15 -8H16',null,shine,.57);
    g.fillStyle='#d7c8bd'; g.fillRect(-1.4,-15,3.6,.9);
    if (!truck) g.fillRect(-16,-15,3.3,.9);
    oval(g,15,-18,2.35,1.35,lower);
    const axle = truck ? 27 : 23, tail = truck ? -42 : wagon ? -37 : -35,
      head = truck ? 42 : wagon ? 37 : 35;
    g.fillStyle='#182038'; g.fillRect(tail-2,low-1,head-tail+4,2.3);
    g.fillStyle='#aaa4b5'; g.fillRect(tail-2,low-1,7,1.5); g.fillRect(head-6,low-1,8,1.5);
    g.fillStyle='#ff4a32'; g.fillRect(tail-.7,low-6,3,4);
    g.fillStyle='#fff4bc'; g.fillRect(head-3,low-6,4.3,3.3);
    tire(g,-axle, truck?7.2:6); tire(g,axle,truck?7.2:6);
    lamp(g,tail,head,truck?14:11.5);
  }
  function medic(g) {
    // Millstadt 3935, E-series cab with the high-visibility swept box stripe.
    const steel = fade(g,-41,-6,'#9d9eac','#64657a','#383950','#232639'),
      yellow = fade(g,-34,-6,'#fffe9b','#e2ed37','#abae1f'),
      windowColor = fade(g,-28,-17,'#7a87a0','#222b46','#101832');
    path(g,'M-51 -7V-41H14V-29H25L34 -19L48 -17Q51 -16 51 -13V-7Z',steel,ink,1.6);
    path(g,'M-51 -40L-24 -17H50L51 -7H-51Z',yellow);
    path(g,'M-51 -40L-24 -17H50M-51 -41H14V-7M14 -29H25L34 -19L48 -17M-55 -6H53',null,'#ffefd6',1.1);
    path(g,'M-49 -34H-36V-7H-49ZM-13 -40H1V-7H-13ZM2 -34H12V-7H2ZM15 -28V-7H28V-17',null,'#1f2136',.55);
    path(g,'M-11 -32H-1V-22H-11ZM16 -27H24L31 -19H16Z',windowColor,ink,.8);
    path(g,'M-11 -31H-6L-10 -23H-11ZM19 -27H23L19 -19H16Z','#a3bfe548');
    path(g,'M28 -23H32V-18H28ZM-35 -7H-8V-4H-35Z',ink);
    path(g,'M-22 -33l4 -4m0 4l-4 -4',null,'#f3f4dd',.75);
    // The little municipal tank and the Star of Life are on the side doors.
    path(g,'M-48 -25L-43 -29L-38 -25V-19Q-43 -15 -48 -19Z','#c7cbd6','#2b334c',.65);
    path(g,'M-46 -19L-47 -8L-39 -18L-38 -8L-46 -18M-43 -18V-8',null,'#29334f',.85);
    for(const [x,y,size] of [[7,-27,4],[22,-12,3.2]]) {
      g.save();g.translate(x,y);
      for (let n=0;n<3;n++) {
        g.fillStyle='#182b52';g.fillRect(-1.05,-size,2.1,size*2);g.rotate(Math.PI/3);
      }
      g.fillStyle='#f9f7b8';g.fillRect(-.3,-size*.7,.6,size*1.4);g.restore();
    }
    g.textAlign='center';g.fillStyle='#fff9e7';g.font='bold 4.5px Georgia, serif';
    g.fillText('Millstadt',-24,-30,19);
    g.font='900 6.5px Arial, sans-serif';g.fillText('EMS',-23,-24,17);
    g.fillStyle=ink;g.font='bold 3.6px Arial, sans-serif';g.fillText('3935',-6,-11);
    g.fillStyle='#ffb949';
    for (const x of [-48,-29,0,11]) g.fillRect(x-1.5,-40,3,1.8);
    g.fillStyle='#fff8c1';g.fillRect(47,-15,4,3.8);
    tire(g,-25,6.2);tire(g,37,6.2);
    lamp(g,-51,50,13.5);
  }
  function paintVehicle(id) {
    const canvas=document.createElement('canvas');
    canvas.width=780; canvas.height=264;
    const g=canvas.getContext('2d');
    g.scale(3,3);g.translate(90,65);g.lineJoin='round';g.lineCap='round';
    const w=id===6?56:id===3||id===4?46:40;
    oval(g,0,-1,w+4,4,'#050c22a8'); oval(g,0,-2,w,2.7,'#081027');
    if(id===6) medic(g);else automobile(g,id);
    return canvas;
  }
  function beacon(g,t,quiet) {
    for (const [x,offset,color] of [[-48,0,'#ff3124'],[11,.47,'#ff392a'],[-29,.47,'#ffe4cc'],[0,0,'#ffe4cc']]) {
      const wave=Math.cos((t+offset)*tau);
      g.save();g.globalAlpha=quiet?.44:.14+.86*Math.pow((1+wave)*.5,5);
      glow(g,x,-39,18,16,color);glow(g,x,-39,29,1.3,color);
      oval(g,x,-39,1.75,.88,'#fff9db');
      g.globalAlpha*=.36;glow(g,x,4,15,6,color);g.restore();
    }
  }
  function walker(g,x,y,k,phase,coat,hat,leash) {
    g.save();g.translate(x,y);g.scale(k,k);
    const step=Math.sin(phase)*3.7,bob=-Math.abs(Math.cos(phase))*.8;
    g.lineCap='round';g.lineJoin='round';
    for(const side of [-1,1]) {
      const toe=step*side, lift=Math.max(0, Math.cos(phase)*side)*1.6;
      const knee=toe*.52+lift*.85;
      path(g,'M0 -11L'+knee+' -5L'+toe+' '+(-1-lift)+'h1.8',null,side>0?'#25213a':ink,2.45);
    }
    g.translate(0,bob);
    path(g,'M-3 -17Q0 -20 3 -17L4.7 -8Q0 -6 -4.4 -8Z',coat,'#202340',.7);
    oval(g,1,-20,2.9,3.65,'#e0a476');oval(g,3.7,-20,.95,.65,'#e0a476');
    path(g,'M-2.6 -19Q-4 -26 1 -25Q4 -25 4.4 -21Q.6 -21 -2.6 -19Z',hat,ink,.65);
    oval(g,-.65,-25,1.5,1.5,hat);
    path(g,'M-2.8 -17.5L3.1 -17.7M-1 -17L-6 -14',null,hat,1.9);
    const wrist=leash?4.8:-step;
    path(g,'M-.8 -16L-.5 -12L'+wrist+' '+(leash?-13:-10),null,'#171c3299',2.45);
    oval(g,wrist,leash?-13:-10,1.37,1.37,ink);g.restore();
  }
  function dog(g,phase) {
    g.save();g.translate(23,-.5);
    path(g,'M-18 -12Q-10 -3 -2 -5',null,'#532c30',.7);
    for(const s of [-1,1]) {
      const dx=Math.sin(phase*1.65)*1.6*s;
      path(g,'M-4 -4l'+dx+' 4M3 -4l'+(-dx)+' 4',null,'#351e2a',1.3);
    }
    oval(g,-.5,-4.5,5.6,2.55,'#814429');
    path(g,'M-5 -5Q-9 '+(-10+Math.sin(phase*2))+' -8 -10M2 -5L5 -8H8',null,'#70402b',2.05);
    oval(g,5,-8,2.4,2.15,'#964c2b');oval(g,4,-8,1.1,1.7,'#351e2a');
    path(g,'M2 -8L5 -6',null,'#df4a2a',1.25);
    g.restore();
  }
  // Periodic intervals preserve spacing, including when a lane wraps.
  const lanes=[
    {direction:-1, speed:109, size:.87, y:-6, period:4140,
      entries:[[0,1],[560,3],[1430,0],[2110,2],[2610,5],[3550,4]]},
    {direction:1, speed:121, size:1, y:19, period:5100,
      entries:[[0,6],[650,5],[1300,2],[2080,4],[2580,1],[3410,0],[3910,3],[4630,2]]}
  ];
  window.drawTraffic=function(g,W,H,roadY,scale,t,quiet) {
    if (!(W>0 && H>0 && scale>0)) return;
    if (quiet) t=0;
    const span=W/scale, reference=Math.min(span,1600);
    g.save();g.translate(W/2,roadY);g.scale(scale,scale);
    const walkPeriod=2280;
    for (const side of [-1,1]) {
      const center=mod((t*21.5-reference*.28)*side + span/2+65,walkPeriod)-span/2-65;
      for(let x=center;x<span/2+65;x+=walkPeriod) {
        g.save();g.translate(x,-37);g.scale(side,1);
        const cycle=t*5.5;
        if(side===1) {
          walker(g,0,0,1.04,cycle,'#ab4842','#e1a241',true);
          dog(g,cycle);
        } else {
          walker(g,-11,-1,1.1,cycle,'#2f4b62','#bb3e31',false);
          walker(g,0,0,.82,cycle*1.22,'#d18436','#c9c4a4',false);
        }
        g.restore();
      }
    }
    for (const lane of lanes) {
      const {direction,speed,size,y,period,entries}=lane;
      const offset=direction*(t*speed+reference*(direction===1?.1:.24));
      for (const [start,id] of entries) {
        const first=mod(offset+start+span/2+150,period)-span/2-150;
        for(let x=first;x<span/2+150;x+=period) {
          if (!sprites.has(id)) sprites.set(id,paintVehicle(id));
          g.save();g.translate(x,y);g.scale(direction*size,size);
          g.drawImage(sprites.get(id),-90,-65,260,88);
          if (id===6) beacon(g,t,quiet);
          g.restore();
        }
      }
    }
    g.restore();
  };
}());
