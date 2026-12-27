import { healthAlerts } from "@/lib/health-alerts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (new URL(request.url).search) {
    return Response.json({ error: "Search the loaded reports on your device." }, {
      status: 400, headers: { "Cache-Control": "no-store" },
    });
  }
  const board = await healthAlerts();
  const ttl = board.feeds.some(f => f.state === "unavailable") ? 120 : 600;
  return Response.json(board, { headers: {
    "Cache-Control": "public, max-age=0, must-revalidate",
    "Vercel-CDN-Cache-Control": "public, max-age=" + ttl,
    "X-Content-Type-Options": "nosniff",
  } });
}
