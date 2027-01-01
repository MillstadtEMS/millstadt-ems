// Local patches for the helmet, crosswalk, pulled-over car, rear seat belt and ball chase.
// Unrelated details of the two paintings never participate in the puzzle.
const masks = [
  {
    path: "M69 332 Q73 309 96 310 L138 312 L135 354 L122 379 L94 372 L87 357 L67 349 Z",
    pin: [104, 338],
  },
  {
    path: "M760 134 L792 134 L797 152 L806 152 L821 146 L831 152 L820 180 L797 188 L800 217 L809 229 L807 265 L737 268 L738 240 L726 237 L729 221 L750 216 L743 203 L745 185 L756 181 Z",
    pin: [786, 184],
  },
  {
    path: "M37 224 L43 193 L92 179 L112 156 L156 149 L204 152 L231 171 L263 177 L264 218 L265 232 L269 261 L265 296 L27 296 L33 253 Z",
    pin: [150, 227],
  },
  {
    path: "M321 463 L343 478 L380 500 L404 538 L399 543 L340 543 L347 525 L333 498 L323 489 Z",
    pin: [362, 506],
  },
  {
    path: "M737 357 L786 353 L792 396 L809 415 L804 435 L791 443 L800 499 L799 528 L800 568 L746 575 L731 556 L727 534 L691 521 L708 509 L702 486 L711 454 L704 433 L723 398 L739 391 Z",
    pin: [758, 458],
  },
];
export default masks;

// Reuse the site's original, left-facing Medic 3935 cutout in both pictures.
// Lights use a steady painted glow so the scene never flashes.
export const vehicle = {
  src: "/images/millstadt-ems/medic-3935.webp",
  paint(ctx, truck) {
    ctx.save();
    ctx.translate(287, 144);
    ctx.scale(316 / truck.width, 316 / truck.width);
    ctx.fillStyle = "#21223299";
    ctx.filter = "blur(4px)";
    ctx.beginPath();
    ctx.moveTo(-2, 388);
    ctx.lineTo(390, 456);
    ctx.lineTo(765, 375);
    ctx.lineTo(584, 320);
    ctx.lineTo(65, 339);
    ctx.fill();
    ctx.filter = "none";
    ctx.drawImage(truck, 0, 0);
    const lights = [
      [227, 71],
      [257, 68],
      [287, 65],
      [320, 62],
      [352, 59],
      [386, 56],
      [421, 53],
      [485, 51],
      [554, 61],
      [693, 83],
      [736, 91],
    ];
    ctx.globalCompositeOperation = "screen";
    for (const [i, [x, y]] of lights.entries()) {
      const red = i % 2 === 0 || i > 6;
      const glow = ctx.createRadialGradient(x, y, 4, x, y, red ? 50 : 29);
      glow.addColorStop(0, "white");
      glow.addColorStop(0.3, red ? "#ff2424" : "#fffecf");
      glow.addColorStop(1, red ? "#ff000000" : "#ffffee00");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 50, y - 50, 100, 100);
    }
    ctx.restore();
  },
};
