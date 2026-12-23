import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Static, independent of dispatch, account state and the signed /dev channel.
export const dynamic = "force-static";

export async function GET() {
  const html = await readFile(join(process.cwd(), "app/DEV22/index.html"), "utf8");
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      "Cache-Control": "no-cache",
    },
  });
}
