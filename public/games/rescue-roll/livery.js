// Millstadt vehicle wraps, painted once in longitude/latitude space.
// The seam runs through the centre of the back, opposite the main insignia.
const ink = '#0a1118', white = '#fffef5', lime = '#f1f518', gold = '#ffd279';

function shape(c, d, color, ...edges) {
  const path = typeof d === 'string' ? new Path2D(d) : d;
  if (color) {
    c.fillStyle = color;
    c.fill(path);
  }
  for (const [width, stroke] of edges) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(path);
  }
}

function type(c, text, x, y, width, height, color, slope = 0, edge = '') {
  c.save();
  c.translate(x, y);
  c.font = '900 100px "Arial Black", Arial, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.transform(1, 0, -slope, 1, 0, 0);
  const cap = c.measureText('H').actualBoundingBoxAscent || 72;
  c.scale(width / c.measureText(text).width, height / cap);
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = 12;
    c.strokeText(text, 0, cap / 2);
  }
  c.fillStyle = color;
  c.fillText(text, 0, cap / 2);
  c.restore();
}

function onBack(c, draw) {
  for (const x of [-512, 512]) {
    c.save();
    c.translate(x, 0);
    draw(c);
    c.restore();
  }
}

function tower(c, x) {
  c.save();
  c.translate(x, 0);
  const steel = c.createLinearGradient(-46, 0, 46, 0);
  steel.addColorStop(0, '#7e858c');
  steel.addColorStop(.4, '#fff');
  steel.addColorStop(1, '#999fa5');
  shape(c, 'M-36 153L36 9M36 153L-36 9M0 153V10M-36 153V-16H36V153', null, [5, ink]);
  shape(c, 'M-40 -29V-82Q0 -146 40 -82V-29Q40 -10 0 19Q-40 -10 -40 -29Z', steel, [5, ink]);
  shape(c, 'M-45 -78Q0 -99 45 -78M-42 -29Q0 -48 42 -29M0 -115V-123', null, [4, ink]);
  type(c, 'VILLAGE OF', 0, -70, 49, 8, ink);
  type(c, 'Millstadt', 0, -54, 68, 16, ink, .12);
  c.restore();
}

function medic(c) {
  c.fillStyle = '#3a3c40';
  c.fillRect(-512, -256, 1024, 512);
  // The dark cab belt kicks up behind the module doors.
  shape(c, 'M-513 -133H-253L-94 26H94L253 -133H513V257H-513Z', lime);
  shape(c, 'M-513 -146H-257L-98 13H98L257 -146H513', null,
    [24, '#202329'], [5, '#74787d'], [3, ink]);
  tower(c, -269);
  tower(c, 269);
  onBack(c, ctx => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-158, -192, 316, 384);
    ctx.clip();
    ctx.fillStyle = '#363a40';
    ctx.fillRect(-158, -192, 316, 384);
    for (let y = -380; y < 204; y += 79) {
      shape(ctx, 'M-164 ' + (y + 164) + 'L0 ' + y + 'L164 ' + (y + 164), null, [28, lime]);
    }
    ctx.restore();
    shape(ctx, 'M-113 -67H113L132 0L113 67H-113L-132 0Z', ink, [7, ink], [3, white]);
    type(ctx, 'MILLSTADT', 0, -37, 181, 23, white);
    type(ctx, 'EMS', 0, 17, 174, 59, white, 0, lime);
  });
  type(c, 'MILLSTADT', 0, -123, 198, 20, white, .12, ink);
  type(c, '3935', 0, 117, 146, 35, ink);
  // Black Star of Life with reflective edging and a raised white staff.
  c.translate(0, -7);
  const star = new Path2D();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const dx = Math.cos(a), dy = Math.sin(a);
    for (const [x, y] of [[-31, -87], [31, -87], [31, -54]]) {
      star.lineTo(x * dx - y * dy, x * dy + y * dx);
    }
  }
  star.closePath();
  shape(c, star, ink, [20, ink], [7, lime]);
  shape(c, 'M0 -66V65', null, [10, white]);
  shape(c, 'M8 -54C-27 -66 -28 -34 -2 -23C29 -10 22 7 0 14Q-22 22 -1 36Q9 43 2 53',
    null, [17, ink], [8, white]);
  shape(c, 'M0 -58Q10 -63 17 -52Q13 -46 1 -50Z', white);
}

function engine(c) {
  c.fillStyle = '#cb1723';
  c.fillRect(-512, -256, 1024, 512);
  c.fillStyle = white;
  c.fillRect(-512, -256, 1024, 119);
  // White cab cap, gold leaf trim and the pumper's stepped locker stripe.
  shape(c, 'M-512 -132H512', null, [10, '#721620'], [4, gold]);
  const line = 'M-512 -44H-224L-145 49H145L224 -44H512';
  shape(c, line, null, [43, '#971921'], [38, gold], [31, '#a51722'], [24, white]);
  onBack(c, ctx => {
    // The small flag panel follows the flag-painted grille.
    shape(ctx, 'M-129 -89H129V54H-129Z', white, [10, ink], [6, '#b5bec3']);
    ctx.fillStyle = '#b81528';
    for (let y = -85; y <= 40; y += 21) ctx.fillRect(-125, y, 250, 10);
    ctx.fillStyle = '#1f3963';
    ctx.fillRect(-125, -85, 108, 73);
    ctx.fillStyle = white;
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 6 - i % 2; j++) ctx.fillRect(-118 + 18 * j + i % 2 * 9, -82 + i * 8, 4, 4);
    }
    type(ctx, '3910', 0, 100, 168, 52, gold, 0, ink);
  });
  for (const x of [-268, 268]) type(c, 'F.P.D.', x, 26, 131, 40, gold, 0, ink);
  type(c, 'MILLSTADT', 0, -111, 190, 21, gold, 0, ink);
  // Four curved lobes of the fire service cross.
  const cross = new Path2D();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    const pt = (x, y) => [x * dx - y * dy, x * dy + y * dx];
    cross.lineTo(...pt(-39, -39));
    cross.lineTo(...pt(-59, -73));
    cross.quadraticCurveTo(...pt(0, -110), ...pt(59, -73));
    cross.lineTo(...pt(39, -39));
  }
  cross.closePath();
  shape(c, cross, '#a10f1d', [17, '#441620'], [10, gold], [4, white]);
  type(c, 'FIRE', 0, -57, 74, 22, white);
  type(c, '3910', -2, 4, 152, 48, '#50101d', 0, '#50101d');
  type(c, '3910', 0, 0, 152, 48, gold, 0, ink);
  type(c, 'F.P.D.', 0, 57, 72, 19, white);
}

function patrol(c) {
  c.fillStyle = '#101722';
  c.fillRect(-512, -256, 1024, 512);
  const silver = '#e3e9ee';
  // Split red and blue warning lights, silver pinstripes and door graphics.
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const color = side === 1 ? '#207cf7' : '#ef2035';
    shape(c, 'M0 -79H88L124 -44H386L423 -79H512M0 79H88L124 44H386L423 79H512',
      null, [10, '#415166'], [5, silver]);
    shape(c, 'M0 -66H86L136 -30H382L430 -66H512V-52H430L382 -17H136L86 -52H0Z', color);
    shape(c, 'M0 66H86L136 30H382L430 66H512V52H430L382 17H136L86 52H0Z', color);
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 4 === 0 ? white : color;
      c.fillRect(118 + i * 22, -12, 19, 24);
      c.fillStyle = '#ffffff66';
      c.fillRect(118 + i * 22, -9, 19, 6);
    }
    c.restore();
  }
  const badge = ctx => {
    shape(ctx, 'M-91 -82Q0 -141 91 -82L76 66Q56 92 0 112Q-56 92 -76 66Z',
      silver, [22, ink], [13, '#9caab8'], [6, '#f7fcff']);
    shape(ctx, 'M-80 -76Q0 -126 80 -76L65 61Q48 82 0 99Q-48 82 -65 61Z', null, [5, '#314158']);
    type(ctx, 'MILLSTADT', 0, -73, 134, 17, '#162230', .13);
    const star = new Path2D();
    for (let i = 0; i < 12; i++) {
      const r = i % 2 === 0 ? 51 : 25;
      star.lineTo(Math.sin(i * Math.PI / 6) * r, -10 - Math.cos(i * Math.PI / 6) * r);
    }
    star.closePath();
    shape(ctx, star, '#1e334b');
    ctx.fillStyle = silver;
    ctx.beginPath();
    ctx.arc(0, -10, 14, 0, 2 * Math.PI);
    ctx.fill();
    shape(ctx, 'M-123 24H136L119 81H-140Z', ink, [4, silver]);
    type(ctx, 'POLICE', -2, 53, 224, 40, white, .27);
  };
  badge(c);
  onBack(c, ctx => {
    ctx.fillStyle = ink;
    ctx.fillRect(-122, -90, 244, 180);
    type(ctx, 'MILLSTADT', -36, -52, 158, 22, white, .22);
    type(ctx, 'POLICE', 0, 0, 274, 58, white, .27, ink);
    type(ctx, 'TO PROTECT AND SERVE', 0, 54, 230, 15, silver, .22);
  });
}

export function ballTexture(index) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext('2d', { alpha: false });
  c.translate(512, 256);
  c.lineJoin = c.lineCap = 'round';
  [medic, engine, patrol][index](c);
  return canvas;
}
