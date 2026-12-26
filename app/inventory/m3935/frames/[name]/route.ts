import { checklist } from "@/lib/inventory/m3935";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request, context: {params: Promise<{name:string}>}) {
  return checklist(request, "frames/" + (await context.params).name);
}
