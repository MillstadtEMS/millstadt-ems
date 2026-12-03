import type { NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { staffEntry } from "@/lib/ten-eight-portal/staff-entry";
import { handlePortalRequest } from "@/lib/ten-eight-portal/handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 30;
type Context = { params: Promise<{ portal?: string[] }> };
async function handle(request: NextRequest, context: Context) {
  const { portal = [] } = await context.params;
  const loginAllowance = () =>
      checkRateLimit(request, "ten-eight-portal-login", {
        limit: 6,
        windowMs: 10 * 60 * 1000,
        blockMs: 15 * 60 * 1000,
      });
  if (!portal.length || (portal.length === 1 && portal[0] === "dispatch"))
    return staffEntry(request, portal[0] === "dispatch", loginAllowance);
  return handlePortalRequest(request, portal, {loginAllowance});
}
export { handle as GET, handle as POST, handle as HEAD };
