// Both canvases start with the same painting. The second WebP is a source
// sheet only: its unmasked pixels never reach the screen. Repaint on a find,
// not on a continuous animation loop. Release the old scene on navigation.
function image(src) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}
export async function loadPicture(level) {
  const { scene } = level;
  const [base, sheet, { default: masks, vehicle }] = await Promise.all([
    image("art/" + scene + ".webp"),
    image("art/" + scene + "-oops.webp"),
    level.items[0].path
      ? { default: level.items, vehicle: level.vehicle }
      : import("./art/" + scene + ".js"),
  ]);
  const rig = vehicle && (await image(vehicle.src));
  const parts = masks.map((mask) => ({
    ...mask,
    shape: new Path2D(mask.path),
  }));
  const layer = document.createElement("canvas");
  layer.width = base.naturalWidth;
  layer.height = base.naturalHeight;
  const sx = layer.width / 900,
    sy = layer.height / 600;
  const brush = layer.getContext("2d");

  function paint(canvas, found, ready) {
    if (canvas.width !== layer.width) {
      canvas.width = layer.width;
      canvas.height = layer.height;
    }
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.drawImage(base, 0, 0);
    if (rig) {
      ctx.save();
      ctx.scale(sx, sy);
      if (vehicle.paint) vehicle.paint(ctx, rig);
      else {
        const [x, y, w, h] = vehicle.box;
        ctx.save();
        ctx.filter = "blur(4px)";
        ctx.fillStyle = "#161b2b9c";
        ctx.beginPath();
        ctx.ellipse(
          x + 0.47 * w,
          y + 0.866 * h,
          0.48 * w,
          0.115 * h,
          -0.1,
          0,
          2 * Math.PI,
        );
        ctx.fill();
        ctx.restore();
        ctx.drawImage(rig, x, y, w, h);
      }
      ctx.restore();
    }
    if (ready) return;
    brush.setTransform(sx, 0, 0, sy, 0, 0);
    brush.clearRect(0, 0, 900, 600);
    parts.forEach(({ shape, pose = [0, 0, 1, 1] }, i) => {
      if (found.has(i)) return;
      brush.save();
      // A narrow antialiased edge blends each patch into the shared base.
      brush.filter = "blur(2px)";
      brush.fill(shape);
      brush.filter = "none";
      brush.globalCompositeOperation = "source-in";
      brush.drawImage(sheet, pose[0], pose[1], 900 * pose[2], 600 * pose[3]);
      brush.restore();
      ctx.drawImage(layer, 0, 0);
      brush.clearRect(0, 0, 900, 600);
    });
  }
  return { parts, paint };
}
