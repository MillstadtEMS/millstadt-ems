import { aircraftSource, regionalHelicopters } from "@/lib/weather/helicopters";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // The only public resource is the same regional snapshot for everyone.
  if (new URL(request.url).search) {
    return Response.json({ error: "Use the fixed regional map without parameters." }, {
      status: 400, headers: { "Cache-Control": "no-store" },
    });
  }
  const { data, expires } = await regionalHelicopters();
  const seconds = Math.max(0, Math.ceil((expires - Date.now()) / 1000));
  return Response.json({ ...data, source: aircraftSource }, {
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": "public, max-age=" + seconds,
      "X-Content-Type-Options": "nosniff",
      Link: '<' + aircraftSource.licenseUrl + '>; rel="license"',
      ...(data.state === "limited" && { "Retry-After": new Date(expires).toUTCString() }),
    },
  });
}
