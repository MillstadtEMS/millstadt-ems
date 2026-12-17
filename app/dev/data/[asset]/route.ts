import type { NextRequest } from "next/server";
import { currentBuild } from "../../channel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Serve only the encrypted files named by the signed channel. The browser
// can keep its same-origin policy and checks the digest and GCM tag itself.
export async function GET(req: NextRequest, context: { params: Promise<{ asset: string }> }) {
  const { asset } = await context.params;
  const digest = req.nextUrl.searchParams.get("v");
  if (!/^(flight|game|bay|turn|tour|map)\.bin$/.test(asset) || !digest || !/^[a-f0-9]{64}$/.test(digest)) {
    return new Response(null, { status: 404 });
  }
  const { base, release } = await currentBuild();
  const expected = asset === "flight.bin" ? release.flight :
    asset === "game.bin" ? release.game : release.exercises?.[asset.slice(0, -4)];
  if (expected !== digest) {
    return new Response(null, { status: 409, headers: { "Cache-Control": "no-store" } });
  }
  try {
    // Do not forward visitor headers, cookies or credentials to the file host.
    // A session opened before promotion still uses /dev/data after the
    // matching immutable files become local. Keep that verified URL usable.
    const root = base === "/street-shift-dev" ? "https://www.millstadtems.org" + base : base;
    const source = await fetch(root + "/" + asset + "?v=" + expected, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(25000),
    });
    if (source.status !== 200 || !source.body) throw Error();
    return new Response(source.body, {
      headers: {
        "Content-Type": "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cross-Origin-Resource-Policy": "same-origin",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  } catch {
    return new Response(null, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
