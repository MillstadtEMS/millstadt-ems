import { checklist } from "@/lib/inventory/m3935";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: {params: Promise<{asset: string[]}>}) {
  const {asset} = await context.params;
  const valid = asset.length <= 2 && asset.every(part => /^[A-Za-z0-9_.-]+$/.test(part));
  return checklist(request, valid ? "viewer/" + asset.join("/") : "");
}
