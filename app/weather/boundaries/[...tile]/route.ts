// Iowa Mesonet redirects its county/state images to iem.weather.im.
// Only these static boundaries use this cache. Browser cookies, headers
// and query strings are never sent to the map service.
const origin = "https://iem.weather.im/c/tile.py/1.0.0";
const magic = [137, 80, 78, 71, 13, 10, 26, 10];
const failure = (status: number) => new Response(null, {
  status, headers: { "Cache-Control": "no-store" },
});

export async function GET(_request: Request, context: { params: Promise<{ tile: string[] }> }) {
  const { tile } = await context.params;
  const [layer, zoom, column, file] = tile;
  if (tile.length !== 4 || !["uscounties", "usstates"].includes(layer) ||
      !/^(?:[0-9]|1[0-2])$/.test(zoom) || !/^(?:0|[1-9]\d{0,3})$/.test(column) ||
      !/^(?:0|[1-9]\d{0,3})\.png$/.test(file)) return failure(404);
  const extent = 2 ** Number(zoom);
  if (Number(column) >= extent || Number(file.slice(0, -4)) >= extent) return failure(404);

  try {
    const image = await fetch(`${origin}/${layer}/${zoom}/${column}/${file}`, {
      headers: { Accept: "image/png" },
      credentials: "omit", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(9000),
    });
    if (!image.ok || image.headers.get("content-type")?.split(";")[0] !== "image/png" ||
        Number(image.headers.get("content-length")) > 512_000) return failure(502);
    const bytes = new Uint8Array(await image.arrayBuffer());
    if (bytes.length > 512_000 || !magic.every((byte, i) => bytes[i] === byte)) return failure(502);
    // Match the provider's two-week lifetime for static maps only.
    return new Response(bytes, { headers: {
      "Content-Type": "image/png",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=1209600, s-maxage=1209600",
    } });
  } catch {
    return failure(502);
  }
}
