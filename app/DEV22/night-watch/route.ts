import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

// Generated WebGL export. No private binary archives or real call records.
export async function GET() {
  const html = await readFile(join(process.cwd(), "app/DEV22/night-watch/play.html"), "utf8");
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      "Cache-Control": "no-cache",
    },
  });
}
