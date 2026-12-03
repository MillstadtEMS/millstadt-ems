import type { NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { protectResponse } from "@/lib/ten-eight-portal/policy";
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
  if (!portal.length || (portal.length === 1 && portal[0] === "dispatch")) {
    const dispatch = portal[0] === "dispatch";
    if (request.method === "GET" || request.method === "HEAD") {
      const destination = "https://flux911.com/teneight" + (dispatch ? "/dispatch" : "");
      const response = protectResponse(new Response(null, { status: 302, headers: { Location: destination } }));
      response.headers.set("Referrer-Policy", "no-referrer");
      return response;
    }
    // An already-open sign-in form still submits its work email to this origin.
    return staffEntry(request, dispatch, loginAllowance);
  }
  return handlePortalRequest(request, portal, {loginAllowance});
}
export { handle as GET, handle as POST, handle as HEAD };
