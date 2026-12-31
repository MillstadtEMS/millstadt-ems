import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { currentAdmin } from "@/lib/admin/auth";
import { isSameOriginRequest, noStoreJson } from "@/lib/security/http";
import { readFinancialVisibility, saveFinancialVisibility, visibilityTag } from "@/lib/financial-visibility";

export const dynamic = "force-dynamic";
const unavailable = () => noStoreJson({ error: "Could not verify the setting. Reload to check it." }, { status: 503 });

export async function GET() {
  const admin = await currentAdmin();
  if (!admin || admin.mustChangePassword) return noStoreJson({ error: "Administrator required" }, { status: 403 });
  try {
    return noStoreJson({ visible: await readFinancialVisibility() });
  } catch { return unavailable(); }
}

export async function POST(request: NextRequest) {
  const admin = await currentAdmin();
  if (!admin || admin.mustChangePassword || !isSameOriginRequest(request))
    return noStoreJson({ error: "Administrator required" }, { status: 403 });
  if (process.env.VERCEL_ENV === "preview")
    return noStoreJson({ error: "Update visibility on the live admin site." }, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return noStoreJson({ error: "JSON required" }, { status: 415 });
  const body = await request.json().catch(() => null);
  if (typeof body?.visible !== "boolean" || Object.keys(body).length !== 1)
    return noStoreJson({ error: "Choose on or off." }, { status: 400 });
  try {
    await saveFinancialVisibility(body.visible, admin.id);
    if (process.env.VERCEL_ENV === "production") revalidateTag(visibilityTag, { expire: 0 });
    return noStoreJson({ visible: await readFinancialVisibility() });
  } catch { return unavailable(); }
}
