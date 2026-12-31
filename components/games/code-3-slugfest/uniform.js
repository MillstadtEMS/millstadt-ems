// A single wraparound atlas per athlete. Lettering, the actual agency PNG
// and stitching all follow the same surface and skin weights as the fabric.
// Coordinates are in a 1024 x 512 work area, reduced for distant defenders.
const digits = [
  'M10 0H50L60 10V90L50 100H10L0 90V10Z M18 17V83H42V17Z',
  'M9 12L26 0H40V84H53V100H7V84H21V23L9 29Z',
  'M0 10L10 0H50L60 10V43L18 73V83H43V73H60V100H0V63L42 33V17H18V30H0Z',
  'M0 10L10 0H50L60 10V42L52 50L60 58V90L50 100H10L0 90V72H18V83H42V58H20V42H42V17H18V28H0Z',
  'M0 53L30 0H52V60H61V77H52V100H34V77H0Z M15 60H34V26Z',
  'M1 0H59V17H19V39H50L60 49V90L50 100H10L0 90V74H18V83H42V56H1Z',
  'M0 10L10 0H50L60 10V26H42V17H18V40H50L60 50V90L50 100H10L0 90Z M18 56V83H42V56Z',
  'M0 0H60V17L29 100H9L40 17H17V29H0Z',
  'M0 10L10 0H50L60 10V42L52 50L60 58V90L50 100H10L0 90V58L8 50L0 42Z M18 17V42H42V17Z M18 58V83H42V58Z',
  'M0 10L10 0H50L60 10V90L50 100H10L0 90V74H18V83H42V60H10L0 50Z M18 17V44H42V17Z'
];

function numerals(c, number, x, y, height, fill, trim, edge) {
  const text = String(number);
  c.save();
  c.translate(x,y);
  c.scale(height/100, height/100);
  c.translate(-30-38*(text.length-1),-50);
  c.lineJoin = 'round';
  for (const digit of text) {
    const path = new Path2D(digits[digit]);
    c.strokeStyle=edge; c.lineWidth=10; c.stroke(path);
    c.strokeStyle=trim; c.lineWidth=6; c.stroke(path);
    c.strokeStyle=edge; c.lineWidth=2.5; c.stroke(path);
    c.fillStyle=fill; c.fill(path,'evenodd');
    c.setLineDash([1.7,1.1]);
    c.strokeStyle='#ffffff82'; c.lineWidth=.6; c.stroke(path);
    c.setLineDash([]);
    c.translate(76,0);
  }
  c.restore();
}

function nameTape(c, name, color, outline) {
  if (!name) return;
  c.save();
  c.translate(572,77);
  c.font='bold 39px "Arial Narrow",Arial,sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillStyle=color;
  c.strokeStyle=outline;
  c.lineWidth=3;
  const letters=Array.from(name.toUpperCase());
  const widths=letters.map(letter=>c.measureText(letter).width+2);
  const width=widths.reduce((a,b)=>a+b);
  const scale=Math.min(1,245/width);
  let distance= -width*scale/2;
  for (let i=0;i<letters.length;i++) {
    const advance=widths[i]*scale, x=distance+advance/2;
    c.save();
    c.translate(x, x*x*.0012);
    c.rotate(Math.atan(x*.0024));
    c.scale(scale,1);
    c.strokeText(letters[i],0,0);
    c.fillText(letters[i],0,0);
    c.restore();
    distance+=advance;
  }
  c.restore();
}

// A tiny interlock knit, reused by every kit without allocating more GPU maps.
let knit;
function weave(c) {
  if (!knit) {
    knit=document.createElement('canvas');
    knit.width=knit.height=8;
    const thread=knit.getContext('2d');
    for (let i=0;i<8;i+=4) {
      thread.fillStyle='#ffffff12'; thread.fillRect(i,0,2,3); thread.fillRect(i+2,4,2,3);
      thread.fillStyle='#0001'; thread.fillRect(i+2,0,2,3); thread.fillRect(i,4,2,3);
    }
  }
  c.fillStyle=c.createPattern(knit,'repeat');
  c.fillRect(0,0,768,512);
  c.fillRect(768,0,256,340);
}

export function sew(c, kit, logo, number) {
  const {shirt,cap,trim,pants,ink,style}=kit;
  const dark=ink==='#ffffff', edge=dark?'#111319':'#fffcf5';
  const alternate=style==='alternate', road=style==='away';
  const stripe=kit.accent||ink;
  const sleeve=alternate?cap:shirt;
  const band=alternate?shirt:trim;
  const width=logo?.naturalWidth??logo?.width;
  const height=logo?.naturalHeight??logo?.height;
  function rect(color,x,y,w,h) {
    c.fillStyle=color; c.fillRect(x,y,w,h);
  }
  function seam(color,w,path) {
    c.strokeStyle=color; c.lineWidth=w; c.stroke(new Path2D(path));
  }
  // Outline transparent embroidery on bright fabrics using its own alpha.
  // Keep every pixel of the source logo and its original proportions.
  function insignia(x,y,size,light) {
    const scale=size/Math.max(width,height);
    const w=width*scale,h=height*scale;
    const thread=size*(light ? .018 : .01)*c.canvas.width/1024;
    c.save();
    c.shadowColor=light?'#0a0a0c':'#adb0b6ad';
    c.shadowBlur=thread*.57;
    // Shadow offsets are in device pixels, even when painting the small LOD.
    // The off-canvas draws contribute only an edging around the silhouette.
    for (let i=0;i<6;i++) {
      c.shadowOffsetX=c.canvas.width+thread*Math.cos(i*Math.PI/3);
      c.shadowOffsetY=thread*Math.sin(i*Math.PI/3);
      c.drawImage(logo,x-w/2-1024,y-h/2,w,h);
    }
    c.restore();
    c.drawImage(logo,x-w/2,y-h/2,w,h);
  }

  c.save();
  c.scale(c.canvas.width/1024,c.canvas.height/512);
  c.lineJoin='round';
  rect('#fff',0,0,1024,512);
  rect(shirt,0,0,768,396);
  rect(cap,768,0,256,178);
  rect(sleeve,768,178,256,162);
  rect(pants,0,396,768,116);
  if (road) {
    c.globalAlpha=.43;
    for (let x=8;x<768;x+=23.5) rect(cap,x,0,1.8,396);
    for (let x=771;x<1024;x+=16) rect(cap,x,178,1.4,158);
    c.globalAlpha=1;
  }
  // Side gussets between the two shirt panels, with paired inset piping.
  for (const x of [8,384,760]) {
    for (const s of [-1,1]) {
      if (x===8&&s<0||x===760&&s>0) continue;
      c.save();
      c.translate(x,0); c.scale(s,1);
      const side='M39 79 C23 173 13 224 24 395';
      c.fillStyle=alternate?cap:'#0002';
      c.fill(new Path2D(side+' H0 V79Z'));
      seam(band,5,side);
      seam('#0005',1,side);
      c.translate(6,0); c.setLineDash([3,2]); seam('#ffffff70',1,side);
      c.restore();
    }
  }
  // Fold the neck binding down into a V, then carry the parallel stitched
  // edges down the button placket. The piping passes beneath the lettering.
  rect(shirt,180,49,32,346);
  seam('#0005',6,'M212 52V395');
  seam(trim,4,'M206 55V395 M185 55V395');
  c.setLineDash([3,2]);
  seam(ink,1,'M181 54V395 M211 54V395');
  c.setLineDash([]);
  const neck='M83 0 Q149 26 196 65 Q243 26 309 0';
  c.fillStyle=cap; c.fill(new Path2D(neck+'Z'));
  seam(trim,11,neck);
  seam(stripe,2,neck);
  seam(trim,9,'M446 0 Q572 70 698 0');
  for (const x of [196,572]) {
    for (const s of [-1,1]) {
      c.save();
      c.translate(x,0); c.scale(s,1);
      seam(trim,7,'M91 9Q119 54 173 96');
      seam('#fff6',2,'M103 9Q122 48 179 90');
      c.restore();
    }
  }
  // Shadows and topstitching in the fabric gathered above the belt.
  for (let i=0;i<4;i++) {
    c.save();
    c.translate(196+(i>>1)*376,0);
    c.scale(i%2?1:-1,1);
    seam('#0003',6,'M21 371Q80 361 146 304 M64 372Q108 340 149 346');
    seam('#ffffff20',3,'M21 366Q80 356 146 299 M64 367Q108 335 149 341');
    c.restore();
  }
  // Double-knit sleeve cuffs and the outside stripe on each trouser leg.
  rect('#0003',768,286,256,38);
  rect(band,768,288,256,6);
  rect(band,768,299,256,17);
  rect(alternate?stripe:shirt,768,303,256,3);
  rect('#ffffff50',768,318,256,2);
  for (const x of [196,572]) {
    rect(cap,x-14,396,28,116);
    rect(trim,x-8,396,16,116);
    rect(pants,x-2,396,4,116);
  }
  for (const y of [76,274,322,364]) {
    c.beginPath(); c.arc(196,y,6,0,2*Math.PI);
    c.fillStyle='#0008'; c.fill();
    c.beginPath(); c.arc(195,y-1,4.8,0,2*Math.PI);
    c.fillStyle=dark?'#b7b3aa':'#eeebdf'; c.fill();
    rect('#0009',192,y-2,2,2); rect('#0009',196,y-2,2,2);
  }
  if (width && height) {
    insignia(196,170,239,!dark);
    insignia(896,95,154,false);
    insignia(896,247,61,!dark && !alternate);
  } else {
    numerals(c,number,196,182,143,ink,trim,edge);
    numerals(c,number,896,94,83,'#fff',trim,'#151619');
  }
  nameTape(c,kit.name?.length>17?kit.short:kit.name,ink,edge);
  numerals(c,number,572,202,163,ink,trim,edge);
  if (c.canvas.width>=512) weave(c);
  c.restore();
}
